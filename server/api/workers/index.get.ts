import { createError, defineEventHandler, getRequestURL } from 'h3'
import { getWorkersPage } from '../../utils/workers'

const allowedSorts = new Set(['', 'price-asc', 'price-desc'])

function getSingleQueryValue(url: URL, key: string): string | undefined {
  const values = url.searchParams.getAll(key)

  if (values.length > 1) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid query parameters' })
  }

  return values[0]
}

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event)
  const q = getSingleQueryValue(url, 'q') ?? ''
  const sort = getSingleQueryValue(url, 'sort') ?? ''
  const rawOffset = getSingleQueryValue(url, 'offset')
  const offset = rawOffset === undefined ? 0 : Number(rawOffset)

  if (
    !allowedSorts.has(sort)
    || (rawOffset !== undefined && !/^\d+$/.test(rawOffset))
    || !Number.isSafeInteger(offset)
    || offset < 0
  ) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid query parameters' })
  }

  return getWorkersPage(q, sort, offset)
})
