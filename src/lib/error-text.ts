import type { AvluLabels } from './labels.ts'

const byStatus: Record<number, keyof AvluLabels['errors']> = {
  400: 'invalid', 401: 'signedOut', 403: 'forbidden', 404: 'missing', 408: 'timeout', 409: 'conflict', 410: 'missing', 413: 'tooLarge', 422: 'invalid', 429: 'tooMany', 504: 'timeout',
}

/** Durum kodunu ya da yakalanan hatayı, ne olduğunu ve ne yapılacağını söyleyen cümleye çevirir. */
export function errorText(error: unknown, errors: AvluLabels['errors']): string {
  const status = typeof error === 'number' ? error : (error as { status?: unknown } | null)?.status
  if (typeof status === 'number' && status > 0) return errors[byStatus[status] ?? (status >= 500 ? 'server' : 'unknown')]
  const name = (error as { name?: unknown } | null)?.name
  if (name === 'AbortError' || name === 'TimeoutError') return errors.timeout
  // fetch, bağlantı kurulamayınca durum kodu vermez, TypeError fırlatır.
  if (name === 'TypeError' || (typeof navigator !== 'undefined' && navigator.onLine === false)) return errors.offline
  return errors.unknown
}
