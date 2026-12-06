export function parseCatalogPrice(value?: string) {
  if (value === undefined || !/^\d+(?:\.\d{1,2})?$/.test(value)) return undefined

  const price = Number(value)
  return Number.isFinite(price) ? price : undefined
}

export function isValidCatalogPriceRange(minPrice?: number, maxPrice?: number) {
  return minPrice === undefined || maxPrice === undefined || minPrice <= maxPrice
}
