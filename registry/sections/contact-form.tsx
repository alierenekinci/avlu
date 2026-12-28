'use client'
import { Button, Field, Input, Select, Textarea, TextLink, useErrorText } from 'avlu-kit'
import { CircleCheck } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'

export interface ContactMessage {
  name: string
  email: string
  topic: string
  message: string
}

export interface ContactFormProps {
  topics: string[]
  /** Gönderir; olmazsa hata fırlatır (durum kodu taşıyan hata cümleye çevrilir) */
  onSend: (message: ContactMessage) => Promise<unknown>
  /** Form çalışmazsa kullanılacak adres */
  email: string
  labels?: typeof defaults
}

const defaults = {
  name: 'Ad soyad',
  email: 'E-posta',
  topic: 'Konu',
  message: 'Mesajın',
  send: 'Mesajı gönder',
  missingName: 'Adını yaz.',
  missingEmail: 'Yanıtı göndereceğimiz e-posta adresini yaz.',
  wrongEmail: 'Adres eksik görünüyor. ornek@site.com gibi olmalı.',
  missingMessage: 'Nasıl yardımcı olabileceğimizi bir iki cümleyle yaz.',
  sentTitle: 'Mesajın bize ulaştı',
  sentText: (email: string) => `Yanıtı ${email} adresine göndereceğiz.`,
  fallback: 'Form çalışmıyorsa',
  fallbackLink: 'e-posta gönder',
}

/** İletişim formu. Eksik alan varsa ilkine odaklanır; hata yazılanı silmez; sonuç formun yerinde görünür. */
export function ContactForm({ topics, onSend, email, labels: t = defaults }: ContactFormProps) {
  const errorText = useErrorText()
  const form = useRef<HTMLFormElement>(null)
  const [topic, setTopic] = useState(topics[0] ?? '')
  const [errors, setErrors] = useState<Partial<Record<keyof ContactMessage, string>>>({})
  const [state, setState] = useState<{ sending?: boolean; failed?: string; sent?: string }>({})
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '').trim()
    const message = { name: get('name'), email: get('email'), topic, message: get('message') }
    const found = {
      ...(!message.name && { name: t.missingName }),
      ...(!message.email ? { email: t.missingEmail } : !/^\S+@\S+\.\S+$/.test(message.email) && { email: t.wrongEmail }),
      ...(!message.message && { message: t.missingMessage }),
    }
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) { form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return }
    setState({ sending: true })
    try {
      await onSend(message)
      setState({ sent: message.email })
    } catch (error) {
      setState({ failed: errorText(error) })
    }
  }
  if (state.sent) {
    return (
      <div role="status" className="flex gap-4 rounded-panel bg-ok-soft p-panel">
        <CircleCheck className="avlu-pop mt-0.5 size-6 shrink-0 text-ok" aria-hidden />
        <div><p className="text-body font-semibold">{t.sentTitle}</p><p className="mt-1 text-body">{t.sentText(state.sent)}</p></div>
      </div>
    )
  }
  const clear = (k: keyof ContactMessage) => () => { if (errors[k]) setErrors({ ...errors, [k]: undefined }) }
  return (
    <form ref={form} noValidate onSubmit={(e) => void submit(e)} className="grid content-start gap-5 sm:grid-cols-2">
      <Field label={t.name} error={errors.name}><Input name="name" autoComplete="name" onChange={clear('name')} /></Field>
      <Field label={t.email} error={errors.email}><Input name="email" type="email" autoComplete="email" inputMode="email" onChange={clear('email')} /></Field>
      <Field label={t.topic} className="sm:col-span-2"><Select value={topic} onValueChange={setTopic} options={topics.map((v) => ({ value: v, label: v }))} /></Field>
      <Field label={t.message} error={errors.message} className="sm:col-span-2"><Textarea name="message" autoSize rows={5} onChange={clear('message')} /></Field>
      <div className="sm:col-span-2">
        {state.failed && <p role="alert" className="mb-4 text-small font-medium text-danger">{state.failed}</p>}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button type="submit" loading={state.sending}>{t.send}</Button>
          <p className="text-small text-ink-2">{t.fallback} <TextLink href={`mailto:${email}`}>{t.fallbackLink}</TextLink>.</p>
        </div>
      </div>
    </form>
  )
}
