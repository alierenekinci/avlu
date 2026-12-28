'use client'
import { ArrowUp, Paperclip, Square } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useFileDrop } from '../lib/file-drop.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from './button.tsx'
import { useAutoSize } from './field.tsx'
import { useFileCheck, type FileItem } from './files.tsx'
import { Tag } from './tag.tsx'

/**
 * Yazışma kutusu: yorum, destek, asistan. Enter gönderir, Shift+Enter satır açar; dokunmatikte Enter satır açar.
 * Yazılanı kaybetmemek için `value` değerini `useStored` ile tut. Gönderim başarısızsa metni geri koy.
 */
export function Composer({ label, placeholder, value, onValueChange, onSend, busy, onStop, files, onFiles, onRemoveFile, accept, maxSize, tools, className }: {
  /** Ekran okuyucu adı: "Mesajın" */
  label: string
  placeholder?: string
  value: string
  onValueChange: (value: string) => void
  onSend: () => void
  /** Yanıt geliyor: gönderme beklemeye geçer; `onStop` varsa yanında "Durdur" çıkar. Aynı yerde yer değiştirmezler: çift basış yanıtı durdurmasın */
  busy?: boolean
  onStop?: () => void
  files?: FileItem[]
  /** Verilirse ataş düğmesi çıkar; dosya bırakma ve görsel yapıştırma da çalışır */
  onFiles?: (files: File[]) => void
  onRemoveFile?: (id: string) => void
  accept?: string
  maxSize?: number
  /** Altta solda: model seçimi, araç düğmesi */
  tools?: ReactNode
  className?: string
}) {
  const t = useLabels()
  const { ref, resize } = useAutoSize(true, value)
  const picker = useRef<HTMLInputElement>(null)
  const check = useFileCheck({ accept, maxSize })
  const [problems, setProblems] = useState<string[]>([])
  const waiting = files?.some((f) => f.status === 'uploading' || f.status === 'processing')
  const ready = !busy && !waiting && (value.trim() !== '' || files?.some((f) => f.status === 'done'))
  const add = (list: File[]) => {
    if (!onFiles || list.length === 0) return
    const { ok, problems: found } = check(list)
    setProblems(found)
    if (ok.length) onFiles(ok)
  }
  const { over, dropProps } = useFileDrop(add)
  const send = () => {
    if (!ready) return
    onSend()
    // Düğme beklemeye geçince odak boşa düşer; klavyeyle yazan kaldığı yerden sürdürür.
    if (window.matchMedia('(pointer: fine)').matches) ref.current?.focus()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    // isComposing: Japonca gibi dillerde Enter, yazılan sözcüğü onaylar; 229 eski Safari'nin aynı durumdaki kodudur.
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229) return
    if (window.matchMedia('(pointer: coarse)').matches) return
    e.preventDefault()
    send()
  }
  return (
    <div className={cn('min-w-0', className)}>
      <div
        {...(onFiles ? dropProps : {})}
        className={cn('relative rounded-panel border border-line-strong bg-surface p-2 focus-within:border-accent focus-within:outline-1 focus-within:outline-accent', over && 'border-accent bg-accent-soft')}
      >
        {files && files.length > 0 && (
          <ul className="flex flex-wrap gap-1.5 px-1 pt-1 pb-2">
            {files.map((f) => (
              <li key={f.id} className="min-w-0 max-w-64">
                <Tag icon={<Paperclip aria-hidden />} onRemove={onRemoveFile && (() => onRemoveFile(f.id))} removeLabel={t.removeFile(f.name)} className={cn('w-full', f.status === 'error' && 'border-danger text-danger')}>
                  {f.name}
                  {f.status !== 'done' && <span className="text-ink-2"> ({f.status === 'error' ? t.fileFailed : f.status === 'processing' ? t.fileProcessing : t.loading})</span>}
                </Tag>
              </li>
            ))}
          </ul>
        )}
        <textarea
          ref={ref}
          rows={1}
          aria-label={label}
          placeholder={placeholder}
          value={value}
          enterKeyHint="send"
          onChange={(e) => { onValueChange(e.target.value); resize() }}
          onKeyDown={onKeyDown}
          onPaste={(e) => { const list = [...e.clipboardData.files]; if (onFiles && list.length) { e.preventDefault(); add(list) } }}
          className="block field-sizing-content max-h-[40svh] min-h-11 w-full resize-none bg-transparent px-2 py-2.5 text-body text-ink outline-none placeholder:text-ink-2 pointer-coarse:text-[1rem]"
        />
        <div className="flex items-center gap-1">
          {onFiles && (
            <>
              <Button variant="plain" size="icon-sm" className="text-ink-2" aria-label={t.addFile} onClick={() => picker.current?.click()}><Paperclip aria-hidden /></Button>
              <input ref={picker} type="file" multiple accept={accept} className="hidden" tabIndex={-1} aria-hidden onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = '' }} />
            </>
          )}
          <div className="flex min-w-0 flex-1 items-center gap-1">{tools}</div>
          {busy && onStop && <Button variant="soft" size="icon-sm" aria-label={t.stop} onClick={onStop}><Square className="fill-current" aria-hidden /></Button>}
          <Button size="icon-sm" aria-label={t.send} disabled={!ready} onClick={send}><ArrowUp aria-hidden /></Button>
        </div>
      </div>
      {problems.length > 0 && <ul role="alert" className="mt-2 space-y-0.5 text-caption font-medium text-danger">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
    </div>
  )
}
