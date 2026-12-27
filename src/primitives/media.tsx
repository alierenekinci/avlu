'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { Play } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'

/** Görsel çerçevesi. Görsel yoksa ya da açılmazsa `fallback` (çizim, simge) görünür; kırık görsel hiç kalmaz. */
export function MediaFrame({ src, alt, fallback, fit = 'contain', eager, title, className }: {
  src?: string | null
  alt: string
  fallback: ReactNode
  fit?: 'contain' | 'cover'
  /** İlk ekrandaki görselde true */
  eager?: boolean
  title?: string
  className?: string
}) {
  const [failed, setFailed] = useState<string | null>(null)
  // Sunucuda çizilen sayfada hata, React bağlanmadan önce oluşmuş olabilir.
  const check = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth === 0 && img.currentSrc) setFailed(src ?? null)
  }, [src])
  const show = src && failed !== src
  return (
    <span className={cn('relative block shrink-0 overflow-hidden rounded-field', show && fit === 'contain' ? 'bg-media' : 'bg-sunken', className)}>
      {show ? (
        <img
          ref={check}
          src={src}
          alt={alt}
          title={title}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(src)}
          className={cn('absolute inset-0 size-full', fit === 'contain' ? 'object-contain p-1.5' : 'object-cover')}
        />
      ) : fallback}
    </span>
  )
}

export interface MediaItemProps extends Omit<useRender.ComponentProps<'a'>, 'title' | 'media'> {
  media: ReactNode
  /** Neden burada olduğunu söyleyen kısa ad: "Portre", "Daha ucuz" */
  reason?: ReactNode
  title: ReactNode
  text?: ReactNode
  /** Fiyat, tarih gibi son satır */
  meta?: ReactNode
}

/** Görselli küçük kayıt: öneri, arama sonucu, ilgili içerik. Tamamı tek bağlantı ya da düğmedir. */
export function MediaItem({ render, media, reason, title, text, meta, className, ...props }: MediaItemProps) {
  return useRender({
    render,
    defaultTagName: 'a',
    props: mergeProps<'a'>(
      {
        className: cn('flex w-full cursor-pointer items-start gap-3.5 rounded-panel border border-line bg-surface p-3.5 text-left text-ink transition-colors hover:border-accent', className),
        children: (
          <>
            {media}
            <span className="min-w-0 flex-1">
              {reason && <span className="block text-caption font-medium text-accent">{reason}</span>}
              <span className="block text-body leading-snug font-semibold">{title}</span>
              {text && <span className="mt-0.5 block text-small text-ink-2">{text}</span>}
              {meta && <span className="mt-1.5 block">{meta}</span>}
            </span>
          </>
        ),
      },
      props,
    ),
  })
}

/** YouTube videosu. Oynatılana kadar yalnız kapak görseli yüklenir; izleyici çerezi gelmez. */
export function VideoEmbed({ id, title, className }: { id: string; title: string; className?: string }) {
  const t = useLabels()
  const [playing, setPlaying] = useState(false)
  return (
    <div data-theme="dark" className={cn('relative aspect-video overflow-hidden rounded-panel bg-sunken', className)}>
      {playing ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="absolute inset-0 size-full border-0" />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`${title}: ${t.playVideo}`} className="group absolute inset-0 cursor-pointer focus-visible:-outline-offset-4">
          <img src={`https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-full object-cover opacity-80 transition-opacity group-hover:opacity-100" />
          <span className="absolute top-1/2 left-1/2 inline-flex h-11 -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-surface px-5 text-small font-medium whitespace-nowrap text-ink">
            <Play className="size-4 fill-current" aria-hidden />{t.playVideo}
          </span>
        </button>
      )}
    </div>
  )
}
