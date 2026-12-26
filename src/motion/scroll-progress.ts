'use client'
import { useEffect, useRef, type RefObject } from 'react'

/** Öğenin kaydırma ilerlemesini (0-1) CSS değişkeni olarak yazar: `--progress`. React yeniden çizmez. */
export function useScrollProgress<E extends HTMLElement>(onChange?: (progress: number) => void): RefObject<E | null> {
  const ref = useRef<E>(null)
  const callback = useRef(onChange)
  useEffect(() => { callback.current = onChange })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const travel = r.height - window.innerHeight
      const p = travel <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / travel))
      el.style.setProperty('--progress', p.toFixed(4))
      callback.current?.(p)
    }
    const request = () => { frame ||= requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [])
  return ref
}
