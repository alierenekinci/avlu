'use client'
import { Button, ChipGroup, Field, Textarea, useLabels, useStored } from 'avlu-kit'
import { ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { useState } from 'react'

export interface FeedbackProps {
  /** "Bu yazı işine yaradı mı?" */
  question: string
  /** Olumsuzda seçilebilen nedenler */
  reasons: string[]
  onSend: (answer: { useful: boolean; reasons: string[] }) => void
  labels?: { yes: string; no: string; why: string; send: string; thanks: string }
}

const defaults: NonNullable<FeedbackProps['labels']> = { yes: 'İşime yaradı', no: 'İşime yaramadı', why: 'Neden?', send: 'Gönder', thanks: 'Teşekkürler, not aldık.' }

/** Yerinde geri bildirim. Olumluda tek dokunuş yeter; olumsuzda nedeni sorar ama zorunlu tutmaz. */
export function Feedback({ question, reasons, onSend, labels: l = defaults }: FeedbackProps) {
  const t = useLabels()
  const [state, setState] = useState<'ask' | 'why' | 'done'>('ask')
  const [picked, setPicked] = useState<string[]>([])
  const send = (useful: boolean) => { onSend({ useful, reasons: picked }); setState('done') }
  return (
    <div className="border-y border-line py-4 print:hidden">
      <p role="status" className="sr-only">{state === 'done' ? l.thanks : ''}</p>
      {state === 'done' ? <p className="flex min-h-control-sm items-center text-small" aria-hidden>{l.thanks}</p> : (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="text-small font-medium">{question}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => send(true)}><ThumbsUp aria-hidden />{l.yes}</Button>
            <Button variant="outline" size="sm" aria-expanded={state === 'why'} onClick={() => setState('why')}><ThumbsDown aria-hidden />{l.no}</Button>
          </div>
        </div>
      )}
      {state === 'why' && (
        <div className="mt-4 space-y-3">
          <ChipGroup legend={l.why} value={picked} onValueChange={setPicked} items={reasons.map((value) => ({ value, label: value }))} />
          <div className="flex gap-2"><Button size="sm" variant="soft" onClick={() => send(false)}>{l.send}</Button><Button size="sm" variant="plain" onClick={() => setState('ask')}>{t.cancel}</Button></div>
        </div>
      )}
    </div>
  )
}

export interface ScoreQuestionProps {
  /** Aynı soru bir kez sorulur; yanıtlayan ya da kapatan yeniden görmez */
  id: string
  /** "Defter'i bir atölyeye önerir misin?" */
  question: string
  /** 0 ve 10'un anlamı */
  low?: string
  high?: string
  onSend: (answer: { score: number; note: string }) => void
  labels?: { note: string; send: string; thanks: string }
}

const scoreLabels: NonNullable<ScoreQuestionProps['labels']> = { note: 'Bu puanın nedeni (isteğe bağlı)', send: 'Gönder', thanks: 'Teşekkürler, not aldık.' }

/** 0-10 arası tek soru. Kullanıcı bir süre kullandıktan sonra ve işinin arasında değil, sonunda göster. */
export function ScoreQuestion({ id, question, low = 'Hiç önermem', high = 'Kesinlikle öneririm', onSend, labels: l = scoreLabels }: ScoreQuestionProps) {
  const t = useLabels()
  const [closed, setClosed, ready] = useStored(`avlu:score:${id}`, false)
  const [score, setScore] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  if (!ready || (closed && !sent)) return null
  if (sent) return <p role="status" className="rounded-panel border border-line p-panel text-small">{l.thanks}</p>
  return (
    <section aria-label={question} className="max-w-xl rounded-panel border border-line bg-surface p-panel print:hidden">
      <div className="flex items-start justify-between gap-3">
        <p className="py-1 text-small font-medium">{question}</p>
        <Button variant="plain" size="icon-sm" className="-mt-1 -mr-2 text-ink-2" aria-label={t.close} onClick={() => setClosed(true)}><X aria-hidden /></Button>
      </div>
      <div className="@container mt-3">
        <div role="group" aria-label={question} className="grid grid-cols-4 gap-1.5 @min-[17rem]:grid-cols-6 @md:grid-cols-11">
          {Array.from({ length: 11 }, (_, n) => (
            <Button key={n} variant={score === n ? 'solid' : 'soft'} size="sm" className="px-0 tabular-nums" aria-pressed={score === n} onClick={() => setScore(n)}>{n}</Button>
          ))}
        </div>
      </div>
      <p className="mt-2 flex justify-between gap-4 text-caption text-ink-2"><span>0: {low}</span><span className="text-right">10: {high}</span></p>
      {score !== null && (
        <div className="mt-4 space-y-3">
          <Field label={l.note}><Textarea rows={2} autoSize value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          <Button size="sm" onClick={() => { onSend({ score, note: note.trim() }); setSent(true); setClosed(true) }}>{l.send}</Button>
        </div>
      )}
    </section>
  )
}
