import type { Worker } from '../../app/types/worker'
import { getPool } from './database'

export const WORKER_PAGE_SIZE = 12

interface WorkerRow {
  id: string
  name: string
  profession: string
  initials: string
  profile_img: string
  price: string | number
  description: string
  services: string[]
}

interface WorkerPageRow {
  total: string | number
  items: WorkerRow[]
}

function toWorker(row: WorkerRow): Worker {
  return {
    id: row.id,
    name: row.name,
    profession: row.profession,
    price: Number(row.price),
    initials: row.initials,
    profile_img: row.profile_img,
    description: row.description,
    services: row.services,
  }
}

export async function getWorkersPage(q: string, sort: string, offset: number): Promise<{ items: Worker[]; total: number; nextOffset: number | null }> {
  const escapedQuery = q.replace(/[!%_]/g, '!$&')
  const searchPattern = `%${escapedQuery}%`
  const result = await getPool().query<WorkerPageRow>(
    `
      WITH matched AS MATERIALIZED (
        SELECT id, name, profession, initials, profile_img, price, description, services, catalog_order
        FROM workers
        WHERE $1 = ''
          OR unaccent(lower(name)) LIKE unaccent(lower($2)) ESCAPE '!'
          OR unaccent(lower(profession)) LIKE unaccent(lower($2)) ESCAPE '!'
      ), totals AS (
        SELECT count(*)::integer AS total
        FROM matched
      ), page AS (
        SELECT id, name, profession, initials, profile_img, price, description, services,
          row_number() OVER (
            ORDER BY
              CASE WHEN $3 = 'price-asc' THEN price END ASC,
              CASE WHEN $3 = 'price-desc' THEN price END DESC,
              CASE WHEN $3 = '' THEN catalog_order END ASC,
              id COLLATE "C" ASC
          ) AS page_order
        FROM matched
        ORDER BY
          CASE WHEN $3 = 'price-asc' THEN price END ASC,
          CASE WHEN $3 = 'price-desc' THEN price END DESC,
          CASE WHEN $3 = '' THEN catalog_order END ASC,
          id COLLATE "C" ASC
        LIMIT $4 OFFSET $5
      )
      SELECT totals.total,
        COALESCE(
          json_agg(to_jsonb(page) ORDER BY page.page_order)
            FILTER (WHERE page.id IS NOT NULL),
          '[]'::json
        ) AS items
      FROM totals
      LEFT JOIN page ON true
      GROUP BY totals.total
    `,
    [q, searchPattern, sort, WORKER_PAGE_SIZE, offset],
  )

  const page = result.rows[0]
  const total = Number(page?.total ?? 0)
  const items = (page?.items ?? []).map(toWorker)

  return {
    items,
    total,
    nextOffset: offset + WORKER_PAGE_SIZE < total ? offset + WORKER_PAGE_SIZE : null,
  }
}

export async function getWorker(id: string): Promise<Worker | undefined> {
  const result = await getPool().query<WorkerRow>(
    `
      SELECT id, name, profession, initials, profile_img, price, description, services
      FROM workers
      WHERE id = $1
    `,
    [id],
  )

  const row = result.rows[0]
  return row ? toWorker(row) : undefined
}
