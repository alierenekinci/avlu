'use client'
import { useEffect, useRef, type RefObject } from 'react'

const heights = new Map<object, number>()

/**
 * Ekranın altına yapışan parça yüksekliğini bildirir; bildirimler onun üstünde durur, altında kalmaz.
 * Açıkken `--avlu-dock` en yüksek parçanın boyudur.
 */
export function useDock<E extends HTMLElement>(): RefObject<E | null> {
  const ref = useRef<E>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const key = {}
    const write = () => document.documentElement.style.setProperty('--avlu-dock', `${Math.max(0, ...heights.values())}px`)
    const observer = new ResizeObserver(() => { heights.set(key, el.offsetHeight); write() })
    observer.observe(el)
    return () => { observer.disconnect(); heights.delete(key); write() }
  }, [])
  return ref
}
