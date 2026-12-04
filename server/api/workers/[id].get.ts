import { createError, defineEventHandler, getRouterParam } from 'h3'
import { getWorker } from '../../utils/workers'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const worker = id === undefined ? undefined : await getWorker(id)

  if (!worker) {
    throw createError({ statusCode: 404, statusMessage: 'Worker not found' })
  }

  return worker
})
