import { useNuxtApp, useRuntimeConfig } from '#app'
import { waitFor } from '@testing-library/vue'
import { afterEach, expect, it, vi } from 'vitest'
import initializeLogger from '~/plugins/posthog-logger.client'
import { Catalog } from '#shared/logger'

const sdk = vi.hoisted(() => ({
  captureException: vi.fn<(error: Error, properties: { source: string }) => void>(),
  captureLog: vi.fn(),
  init: vi.fn(),
}))
vi.mock('posthog-js', () => ({ default: sdk }))

const disabledConfig = { posthogKey: '', posthogHost: '' }
const enabledConfig = { posthogKey: 'test-project', posthogHost: 'https://posthog.example.test' }
const initialUrl = window.location.href

afterEach(() => {
  Object.assign(useRuntimeConfig().public, disabledConfig)
  window.history.replaceState(null, '', initialUrl)
  vi.restoreAllMocks()
  vi.resetAllMocks()
})

it('does not initialize the telemetry SDK without a project key and host', async () => {
  const nuxt = useNuxtApp()
  expect(useRuntimeConfig().public).toMatchObject(disabledConfig)

  expect(await initializeLogger(nuxt)).toBeUndefined()

  Object.assign(useRuntimeConfig().public, { posthogKey: enabledConfig.posthogKey })
  expect(await initializeLogger(nuxt)).toBeUndefined()
  expect(sdk.init).not.toHaveBeenCalled()
})

it('sends sanitized catalog logs and reports a repeated browser exception only once', async () => {
  const nuxt = useNuxtApp()
  Object.assign(useRuntimeConfig().public, enabledConfig)
  sdk.init.mockReturnValue(sdk)
  vi.spyOn(nuxt, 'hook').mockReturnValue(() => {})
  const addEventListener = vi.spyOn(window, 'addEventListener').mockImplementation(() => {})
  window.history.replaceState(null, '', '/?q=private-search#private-fragment')

  const logger = (await initializeLogger(nuxt))?.provide?.catalogLog
  expect(logger).toBeDefined()
  logger?.info(Catalog.Request, { status: 200, duration_ms: 12 })
  await waitFor(() => expect(sdk.captureLog).toHaveBeenCalledWith({
    level: 'info',
    body: Catalog.Request,
    attributes: { status: 200, duration_ms: 12, 'url.full': window.location.origin + window.location.pathname },
  }))

  const browserError = addEventListener.mock.calls.find(([name]) => name === 'error')?.[1]
  const browserRejection = addEventListener.mock.calls.find(([name]) => name === 'unhandledrejection')?.[1]
  if (typeof browserError !== 'function' || typeof browserRejection !== 'function') {
    throw new Error('Expected listeners for browser failures')
  }

  const error = new Error('Sensitive details')
  browserError(new ErrorEvent('error', { error }))
  browserError(new ErrorEvent('error', { error }))
  browserRejection(Object.assign(new Event('unhandledrejection'), { reason: 'Sensitive rejection details' }))

  await waitFor(() => expect(sdk.captureException).toHaveBeenCalledTimes(2))
  expect(sdk.captureException.mock.calls.map(([failure, properties]) => [failure.message, properties.source]))
    .toEqual([['Unexpected browser error', 'window'], ['Unexpected browser error', 'promise']])
})

it('keeps the catalog usable if the telemetry SDK cannot initialize', async () => {
  const nuxt = useNuxtApp()
  Object.assign(useRuntimeConfig().public, enabledConfig)
  sdk.init.mockImplementation(() => { throw new Error('Telemetry unavailable') })
  vi.spyOn(nuxt, 'hook').mockReturnValue(() => {})
  vi.spyOn(window, 'addEventListener').mockImplementation(() => {})
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {})

  const logger = (await initializeLogger(nuxt))?.provide?.catalogLog
  expect(() => logger?.warn(Catalog.InvalidPriceRange)).not.toThrow()
  await waitFor(() => expect(warning).toHaveBeenCalledWith('PostHog telemetry could not be initialized.'))
  expect(sdk.captureLog).not.toHaveBeenCalled()
})
