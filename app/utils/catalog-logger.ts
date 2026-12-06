export function getCatalogLogger() {
  return import.meta.client ? tryUseNuxtApp()?.$catalogLog : undefined
}
