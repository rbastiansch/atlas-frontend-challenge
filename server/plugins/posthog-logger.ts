import { getRequestURL, getResponseStatus } from 'h3'
import type { H3Event } from 'h3'
import { randomUUID } from 'node:crypto'
import { Catalog, LogLevel, Nitro, elapsedMs, safeException } from '#shared/logger'
import type { LogAttributes } from '#shared/logger'
import { getPostHogServer, logServer } from '#project/server/utils/logger'
import { catalogRequestTimings } from '#project/server/utils/catalog-request-timing'

export default defineNitroPlugin((nitro) => {
  const client = getPostHogServer()
  if (!client) return

  function logCatalogResponse(event: H3Event) {
    const timing = catalogRequestTimings.get(event)
    if (!timing) return

    const status = getResponseStatus(event)
    const attributes: LogAttributes = {
      ...timing.attributes,
      route: timing.route,
      status,
      request_received_at: timing.receivedAt,
      response_sent_at: new Date().toISOString(),
      duration_ms: elapsedMs(timing.startedAt),
    }
    if (timing.database) {
      attributes.database_start_offset_ms = timing.database.offsetMs
      attributes.database_duration_ms = timing.database.durationMs
    }

    const level = status >= 500 ? LogLevel.Error : status >= 400 ? LogLevel.Warn : LogLevel.Info
    const pending = logServer[level](Catalog.ApiResponse, attributes)
    if (pending) event.waitUntil(pending)
  }

  nitro.hooks.hook('request', (event) => {
    const pathname = getRequestURL(event).pathname
    const route = pathname === '/api/employees'
      ? '/api/employees'
      : /^\/api\/employees\/[^/]+$/.test(pathname) ? '/api/employees/:id' : undefined
    if (!route) return

    catalogRequestTimings.set(event, { route, startedAt: performance.now(), receivedAt: new Date().toISOString() })
    event.node.res.once('finish', () => logCatalogResponse(event))
  })

  nitro.hooks.hook('error', async (error) => {
    const status = 'statusCode' in error && typeof error.statusCode === 'number' ? error.statusCode : 500
    if (status < 500) return

    client.captureException(safeException(error, 'Unexpected Nitro error'), randomUUID(), {
      status,
      $process_person_profile: false,
    })
    await logServer.error(Nitro.Error, { status })
  })

  nitro.hooks.hook('close', () => client.shutdown())
})
