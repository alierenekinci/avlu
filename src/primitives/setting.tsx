'use client'
import { Field as Base } from '@base-ui/react/field'
import { Check } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useErrorText } from '../lib/errors.ts'
import { useLabels } from '../lib/provider.tsx'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

/** Ayar ekranının bir bölümü. Kart değil, başlık ve çizgili satırlar. */
export function SettingGroup({ title, description, id, children, className }: {
  title: ReactNode
  description?: ReactNode
  id?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={cn('min-w-0', className)}>
      <h2 className="text-body font-semibold">{title}</h2>
      {description && <p className="mt-0.5 max-w-read text-small text-ink-2">{description}</p>}
      <div className="mt-3 divide-y divide-line border-y border-line">{children}</div>
    </section>
  )
}

/**
 * Bir ayar: adı solda, kontrolü sağda; sığmayan kontrol alta iner, `Switch` hep sağda kalır. İçine tek kontrol koy (`Switch`, `Select`, `Input`);
 * etiketi ve açıklamayı satır bağlar. Kayıt sonucu satırın kendisinde görünür, ayrıca bildirim çıkmaz.
 */
export function SettingRow({ label, description, id, status = 'idle', error, children, className }: {
  label: ReactNode
  description?: ReactNode
  /** Bağlantıyla açılabilsin diye: `/ayarlar#tema` satırı ortaya getirir ve bir an renklendirir */
  id?: string
  status?: SaveStatus
  error?: ReactNode
  children: ReactNode
  className?: string
}) {
  const t = useLabels()
  return (
    <Base.Root id={id} invalid={error ? true : undefined} className={cn(id && 'avlu-target', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2.5 py-3.5">
        <div className="min-w-0 flex-1 basis-48">
          <Base.Label className="text-small font-medium">{label}</Base.Label>
          {description && <Base.Description className="max-w-read text-caption text-ink-2">{description}</Base.Description>}
          <Base.Error match={error ? true : undefined} role="alert" className="mt-1 text-caption font-medium text-danger">{error || undefined}</Base.Error>
        </div>
        <div className="flex max-w-full shrink-0 items-center gap-3">
          <span role="status" className="flex items-center gap-1 text-caption text-ink-2 max-sm:order-last">
            {status === 'saved' && <><Check className="avlu-pop size-4 text-ok" aria-hidden />{t.saved}</>}
            {status === 'saving' && <span className="avlu-late">{t.saving}…</span>}
          </span>
          {children}
        </div>
      </div>
    </Base.Root>
  )
}

/**
 * Anında kaydedilen ayar. Yeni değer hemen görünür; kayıt başarısızsa eski değere döner ve nedeni kalır.
 *   const city = useAutosave(settings.city, (v) => api.save({ city: v }))
 *   <SettingRow label="Şehir" {...city.row}><Select value={city.value} onValueChange={city.set} … /></SettingRow>
 * Yazı alanında her harfte kaydetme: `onChange` → `draft`, `onBlur` → `commit`. Orada yazılan geri alınmaz, yalnız neden yazılır.
 */
export function useAutosave<T>(saved: T, save: (value: T) => Promise<unknown>) {
  const t = useLabels()
  const errorText = useErrorText()
  const [value, setValue] = useState(saved)
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [error, setError] = useState('')
  const last = useRef(saved)
  const turn = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  // Ayar başka yerden değişti (öteki sekme, yenileme): kullanıcı o an yazmıyorsa göster.
  useEffect(() => { if (saved !== last.current) { setValue((v) => (v === last.current ? saved : v)); last.current = saved } }, [saved])
  const run = useCallback(async (next: T, keep: boolean) => {
    const mine = ++turn.current // art arda değişiklikte yalnız sonuncunun yanıtı sayılır
    clearTimeout(timer.current)
    setValue(next)
    setError('')
    if (Object.is(next, last.current)) { setStatus('idle'); return }
    setStatus('saving')
    try {
      await save(next)
      if (mine !== turn.current) return
      last.current = next
      setStatus('saved')
      timer.current = setTimeout(() => setStatus('idle'), 2000)
    } catch (e) {
      if (mine !== turn.current) return
      if (!keep) setValue(last.current)
      setStatus('error')
      setError(`${keep ? t.notSaved : t.saveFailed} ${errorText(e)}`)
    }
  }, [save, t, errorText])
  return {
    value,
    set: (next: T) => void run(next, false),
    draft: setValue,
    commit: () => void run(value, true),
    row: { status, error },
  }
}
