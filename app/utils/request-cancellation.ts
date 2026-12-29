export function isRequestCancellation(error: Error, signal?: AbortSignal) {
  return signal?.aborted === true || error.name === 'AbortError'
}
