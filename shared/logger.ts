export const LogLevel = {
  Info: 'info',
  Warn: 'warn',
  Error: 'error',
} as const

export const Catalog = {
  ApiResponse: 'catalog.api.response',
  FiltersChanged: 'catalog.filters_changed',
  FiltersCleared: 'catalog.filters_cleared',
  InvalidPriceRange: 'catalog.invalid_price_range',
  Request: 'catalog.request',
  RequestFailed: 'catalog.request_failed',
  Retry: 'catalog.retry',
  SearchCompleted: 'catalog.search_completed',
  UrlSyncFailed: 'catalog.url_sync_failed',
} as const

export const Database = {
  IdleClientError: 'database.idle_client_error',
} as const

export const Nitro = {
  Error: 'nitro.error',
} as const

export const CatalogRequest = {
  List: 'employee_list',
  NextPage: 'employee_next_page',
  Profile: 'employee_profile',
} as const

type LogLevel = typeof LogLevel[keyof typeof LogLevel]

export type CatalogRequest = typeof CatalogRequest[keyof typeof CatalogRequest]

export type LogAttributes = Record<string, string | number | boolean>

export function elapsedMs(startedAt: number) {
  return Math.round(performance.now() - startedAt)
}

type LogEvent = typeof Catalog[keyof typeof Catalog]
  | typeof Database[keyof typeof Database]
  | typeof Nitro[keyof typeof Nitro]

export function createLogger<Result>(write: (level: LogLevel, event: LogEvent, attributes?: LogAttributes) => Result) {
  return {
    info: (event: LogEvent, attributes?: LogAttributes) => write(LogLevel.Info, event, attributes),
    warn: (event: LogEvent, attributes?: LogAttributes) => write(LogLevel.Warn, event, attributes),
    error: (event: LogEvent, attributes?: LogAttributes) => write(LogLevel.Error, event, attributes),
  }
}

export function safeException(error: Error, message: string) {
  const sanitized = new Error(message)
  const frames = error.stack?.split('\n')
    .filter(line => /^\s*at\s/.test(line))
    .map(line => line.replace(/[?#][^\s)]*?(?=:\d+:\d+(?:\)|$)|[\s)]|$)/g, ''))
  if (frames?.length) sanitized.stack = [`Error: ${message}`, ...frames].join('\n')
  return sanitized
}
