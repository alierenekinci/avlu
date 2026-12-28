'use client'
import { useCallback } from 'react'
import { errorText } from './error-text.ts'
import { useLabels } from './provider.tsx'

/**
 *   const errorText = useErrorText()
 *   catch (e) { setError(errorText(e)) }        // "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene."
 * Sunucunun ham iletisini ("HTTP 500", JSON) kullanıcıya gösterme.
 */
export function useErrorText() {
  const { errors } = useLabels()
  return useCallback((error: unknown) => errorText(error, errors), [errors])
}
