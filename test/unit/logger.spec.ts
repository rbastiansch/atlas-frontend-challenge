import { describe, expect, it, vi } from 'vitest'
import { Catalog, Database, LogLevel, Nitro, createLogger, safeException } from '#shared/logger'
import type { LogAttributes } from '#shared/logger'

describe('catalog logger', () => {
  it('keeps severity and structured attributes when forwarding a log', () => {
    const write = vi.fn<(severity: string, event: string, attributes?: LogAttributes) => void>()
    const logger = createLogger(write)

    logger.info(Catalog.ApiResponse, { status: 200 })
    logger.warn(Database.IdleClientError)
    logger.error(Nitro.Error, { status: 503 })

    expect(write.mock.calls).toEqual([
      [LogLevel.Info, Catalog.ApiResponse, { status: 200 }],
      [LogLevel.Warn, Database.IdleClientError, undefined],
      [LogLevel.Error, Nitro.Error, { status: 503 }],
    ])
  })

  it('redacts request details while preserving useful stack frames', () => {
    const error = new Error('Private search')
    error.stack = [
      'Error: Private search',
      '    at list (https://example.test/catalog.js?q=private:4:2)',
      '    at fetchPage (https://example.test/service.js#private:8:1)',
    ].join('\n')

    const sanitized = safeException(error, 'Catalog request failed')

    expect(sanitized.message).toBe('Catalog request failed')
    expect(sanitized.stack).toContain('https://example.test/catalog.js:4:2')
    expect(sanitized.stack).toContain('https://example.test/service.js:8:1')
    expect(sanitized.stack).not.toMatch(/private/i)
    expect(error.message).toBe('Private search')
  })
})
