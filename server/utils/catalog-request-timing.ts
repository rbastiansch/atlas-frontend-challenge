import type { H3Event } from 'h3'
import { elapsedMs } from '#shared/logger'
import type { LogAttributes } from '#shared/logger'

type CatalogRequestTiming = {
  route: string
  startedAt: number
  receivedAt: string
  attributes?: LogAttributes
  database?: { offsetMs: number, durationMs: number }
}

export const catalogRequestTimings = new WeakMap<H3Event, CatalogRequestTiming>()

export function recordCatalogAttributes(event: H3Event, attributes: LogAttributes) {
  const timing = catalogRequestTimings.get(event)
  if (timing) timing.attributes = { ...timing.attributes, ...attributes }
}

export async function measureCatalogDatabase<Result>(event: H3Event, query: () => Promise<Result>) {
  const timing = catalogRequestTimings.get(event)
  if (!timing) return query()

  const offsetMs = elapsedMs(timing.startedAt)
  const startedAt = performance.now()
  try {
    return await query()
  } finally {
    timing.database = { offsetMs, durationMs: elapsedMs(startedAt) }
  }
}
