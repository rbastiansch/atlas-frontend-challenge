import { createLogger, safeException } from '#shared/logger'

export default defineNuxtPlugin((nuxtApp) => {
  const { posthogKey, posthogHost } = useRuntimeConfig().public
  if (!posthogKey || !posthogHost) return
  const { posthogEnvironment } = useAppConfig()
  const environment = typeof posthogEnvironment === 'string' ? posthogEnvironment : undefined

  const posthog = import('posthog-js').then(({ default: client }) => client.init(posthogKey, {
    api_host: posthogHost,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_feature_flags: true,
    person_profiles: 'never',
    persistence: 'memory',
    capture_exceptions: false,
    property_denylist: ['$current_url', '$referrer', '$initial_current_url', '$initial_referrer'],
    logs: { serviceName: 'hirelocal-browser', environment },
  })).catch(() => {
    console.warn('PostHog telemetry could not be initialized.')
  })

  const seenErrors = new WeakSet<Error>()
  function capture(error: Error, source: string) {
    if (seenErrors.has(error)) return
    seenErrors.add(error)
    void posthog.then(client => client?.captureException(safeException(error, 'Unexpected browser error'), { source }))
  }

  nuxtApp.hook('vue:error', error => capture(
    error instanceof Error ? error : new Error('Non-Error exception'),
    'vue',
  ))
  nuxtApp.hook('app:error', error => capture(
    error instanceof Error ? error : new Error('Non-Error exception'),
    'nuxt',
  ))
  window.addEventListener('error', event => capture(
    event.error instanceof Error ? event.error : new Error('Browser error'),
    'window',
  ))
  window.addEventListener('unhandledrejection', event => capture(
    event.reason instanceof Error ? event.reason : new Error('Unhandled rejection'),
    'promise',
  ))

  return {
    provide: {
      catalogLog: createLogger((level, body, attributes) => {
        void posthog.then(client => client?.captureLog({
          level,
          body,
          attributes: { ...attributes, 'url.full': window.location.origin + window.location.pathname },
        }))
      }),
    },
  }
})
