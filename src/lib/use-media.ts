'use client'
import { useSyncExternalStore } from 'react'

/** Sunucuda ve ilk çizimde false döner. Yalnız düzen CSS ile çözülemiyorsa kullan. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', notify)
      return () => m.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}
