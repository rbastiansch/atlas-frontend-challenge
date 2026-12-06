import { describe, expect, it } from 'vitest'
import { getCatalogQuery } from '#project/app/utils/catalog-query'
import { getInitials } from '#project/app/utils/string'
import { isValidCatalogPriceRange, parseCatalogPrice } from '#shared/catalog-price'

describe('catalog prices', () => {
  it.each([
    ['0', 0],
    ['0120', 120],
    ['99.5', 99.5],
    ['99.50', 99.5],
  ])('parses %s as %d', (input, price) => {
    expect(parseCatalogPrice(input)).toBe(price)
  })

  it.each([undefined, '', '-1', '1,20', '1.234', 'Infinity', '9'.repeat(400)])(
    'rejects an invalid or non-finite price (%s)',
    (input) => {
      expect(parseCatalogPrice(input)).toBeUndefined()
    },
  )

  it('supports both open bounds and equal prices', () => {
    expect(isValidCatalogPriceRange(undefined, undefined)).toBe(true)
    expect(isValidCatalogPriceRange(undefined, 100)).toBe(true)
    expect(isValidCatalogPriceRange(100, undefined)).toBe(true)
    expect(isValidCatalogPriceRange(100, 100)).toBe(true)
    expect(isValidCatalogPriceRange(101, 100)).toBe(false)
  })
})

describe('catalog links', () => {
  it('keeps recognized filters when returning from a profile', () => {
    const query = Object.freeze({
      q: 'eletricista',
      sort: 'price-desc',
      minPrice: '0',
      maxPrice: '120.00',
      offset: '12',
    })

    expect(getCatalogQuery(query)).toEqual({
      q: 'eletricista',
      sort: 'price-desc',
      minPrice: '0',
      maxPrice: '120',
    })
  })

  it('omits repeated, blank and inverted filters', () => {
    expect(getCatalogQuery({
      q: ['ana', 'bia'],
      sort: ' ',
      minPrice: '120',
      maxPrice: '0',
    })).toEqual({})
    expect(getCatalogQuery({ q: null, minPrice: ['10', '20'], maxPrice: '30' })).toEqual({ maxPrice: '30' })
    expect(getCatalogQuery({ minPrice: '0' })).toEqual({ minPrice: '0' })
  })
})

describe('employee avatar fallback', () => {
  it.each([
    ['  Álvaro   Lima Santos  ', 'ÁL'],
    ['ana', 'A'],
    ['   ', ''],
  ])('derives initials from %j', (name, initials) => {
    expect(getInitials(name)).toBe(initials)
  })
})
