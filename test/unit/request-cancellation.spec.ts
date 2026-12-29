import { expect, it } from 'vitest'
import { isRequestCancellation } from '#project/app/utils/request-cancellation'

it('identifies an error from an aborted request signal', () => {
  const controller = new AbortController()
  controller.abort()

  expect(isRequestCancellation(new Error('Request failed'), controller.signal)).toBe(true)
})

it('identifies an AbortError even when the signal is unavailable', () => {
  const error = new Error('Request aborted')
  error.name = 'AbortError'

  expect(isRequestCancellation(error)).toBe(true)
})

it('keeps a genuine network error reportable', () => {
  expect(isRequestCancellation(new Error('Network failure'))).toBe(false)
})
