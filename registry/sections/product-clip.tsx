'use client'
import { Button, prefersReducedMotion } from 'avlu-kit'
import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export interface ProductClipProps {
  /** Sessiz, kısa (en çok 15 sn.) kayıt. En yaygın olan mp4'ü mutlaka ver */
  sources: { src: string; type: string }[]
  poster: string
  /** Videoda ne olduğu: "Sipariş sürüklenerek Kargoda sütununa taşınıyor" */
  description: string
  width: number
  height: number
  labels?: { play: string; pause: string }
}

/**
 * Sessiz ürün klibi. Ekrana girince oynar, çıkınca durur; ziyaretçi her zaman durdurabilir.
 * Hareketi azaltan kişide kendiliğinden oynamaz, kapak görseli durur. Metin içinde anlatılmayan bilgiyi videoya bırakma.
 */
export function ProductClip({ sources, poster, description, width, height, labels: t = { play: 'Oynat', pause: 'Durdur' } }: ProductClipProps) {
  const video = useRef<HTMLVideoElement>(null)
  const stopped = useRef(false)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const el = video.current
    if (!el || prefersReducedMotion()) return
    const observer = new IntersectionObserver(([e]) => {
      if (e!.isIntersecting && !stopped.current) void el.play().catch(() => {}) // güç tasarrufunda tarayıcı izin vermeyebilir
      else el.pause()
    }, { threshold: 0.2 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const toggle = () => {
    const el = video.current
    if (!el) return
    stopped.current = !el.paused
    if (el.paused) void el.play().catch(() => {})
    else el.pause()
  }
  return (
    <div className="relative overflow-hidden rounded-popup bg-sunken">
      <video ref={video} muted loop playsInline preload="none" poster={poster} width={width} height={height} aria-label={description} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="block h-auto w-full">
        {sources.map((s) => <source key={s.src} {...s} />)}
      </video>
      <Button variant="soft" size="icon-sm" className="absolute right-3 bottom-3" aria-label={`${playing ? t.pause : t.play}: ${description}`} onClick={toggle}>{playing ? <Pause aria-hidden /> : <Play aria-hidden />}</Button>
    </div>
  )
}
