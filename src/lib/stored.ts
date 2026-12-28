'use client'
import { useCallback, useMemo, useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
/** Depolama kapalıysa (gizli pencere, kurum ayarı) değer sekme açık kaldıkça bellekte durur. */
const memory = new Map<string, string>()

const read = (key: string) => {
  try { return localStorage.getItem(key) ?? memory.get(key) ?? null } catch { return memory.get(key) ?? null }
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  window.addEventListener('storage', notify)
  return () => { listeners.delete(notify); window.removeEventListener('storage', notify) }
}

/**
 * Tarayıcıda hatırlanan küçük tercih: `const [view, setView] = useStored('siparis:gorunum', 'kart')`.
 * Üçüncü değer sunucuda çizilirken `false` olur: "kapatıldı mı" gibi sorularda yanıt gelmeden bir şey gösterme.
 */
export function useStored<T>(key: string, initial: T): [value: T, set: (value: T) => void, ready: boolean] {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => undefined)
  const value = useMemo(() => {
    if (raw == null) return initial
    try { return JSON.parse(raw) as T } catch { return typeof initial === 'string' ? (raw as T) : initial }
    // İlk değer çoğu zaman her çizimde yeni nesnedir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw])
  const set = useCallback((next: T) => {
    const text = JSON.stringify(next)
    memory.set(key, text)
    try { localStorage.setItem(key, text) } catch { /* bellekteki değer yeter */ }
    for (const l of listeners) l()
  }, [key])
  return [value, set, raw !== undefined]
}
