'use client'
import { Button, ChipGroup, useLabels } from 'avlu-kit'
import { ThumbsDown, ThumbsUp } from 'lucide-react'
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
