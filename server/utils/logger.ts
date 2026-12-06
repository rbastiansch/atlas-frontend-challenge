import { PostHog } from 'posthog-node'
import { createLogger } from '../../shared/logger.ts'

let posthog: PostHog | undefined

export function getPostHogServer() {
  const key = process.env.NUXT_PUBLIC_POSTHOG_KEY
  const host = process.env.NUXT_PUBLIC_POSTHOG_HOST
  if (!key || !host) return

  posthog ??= new PostHog(key, {
    host,
    requestTimeout: 2_000,
    fetchRetryCount: 0,
    logs: {
      serviceName: 'hirelocal-nitro',
      environment: process.env.VERCEL_ENV,
    },
  })
  return posthog
}

export const logServer = createLogger((level, body, attributes) => {
  const client = getPostHogServer()
  if (!client) return

  client.captureLog({ level, body, attributes })
  return client.flush().catch(() => {
    console.warn('PostHog telemetry could not be sent.')
  })
})
