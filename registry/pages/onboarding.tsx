'use client'
import { Button, cn, Field, IconTile, Input, Progress, Segmented, Select, TextLink } from 'avlu-kit'
import { FileUp, PencilLine } from 'lucide-react'
import { useRef, useState } from 'react'

/** Yeni hesabın ilk dakikası: 3 kısa adım. Her adım tek soru sorar, geri dönünce yazılanlar durur. */

type Start = 'excel' | 'elle'

const total = 3

export function OnboardingPage() {
  const heading = useRef<HTMLHeadingElement>(null)
  const [step, setStep] = useState(1)
  const [back, setBack] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [team, setTeam] = useState<'1' | '2-5' | '6'>('1')
  const [city, setCity] = useState<string>('izmir')
  const [start, setStart] = useState<Start>('excel')
  const go = (n: number) => {
    setBack(n < step)
    setStep(n)
    requestAnimationFrame(() => heading.current?.focus())
  }
  const next = () => {
    if (step === 1 && !name.trim()) { setError('Atölyenin adını yaz. Sonra ayarlardan değiştirebilirsin.'); document.querySelector<HTMLElement>('[name=atolye]')?.focus(); return }
    if (step === total) window.location.assign(start === 'excel' ? '/musteriler' : '/genel-bakis')
    else go(step + 1)
  }
  const title = ['Atölyenin adı ne?', 'Kaç kişi çalışıyorsunuz?', 'Nereden başlayalım?'][step - 1]
  const choice = (value: Start, icon: React.ReactNode, label: string, text: string) => (
    <label className={cn('flex cursor-pointer items-start gap-4 rounded-panel border p-panel transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent', start === value ? 'border-accent bg-accent-soft' : 'border-line-strong hover:bg-sunken')}>
      <input type="radio" name="baslangic" value={value} checked={start === value} onChange={() => setStart(value)} className="sr-only" />
      <IconTile tone={start === value ? 'accent' : 'neutral'}>{icon}</IconTile>
      <span><span className="block text-body font-semibold">{label}</span><span className="mt-0.5 block text-small text-ink-2">{text}</span></span>
    </label>
  )
  return (
    <main className="mx-auto flex min-h-svh max-w-xl flex-col px-gutter pt-[max(1.5rem,var(--avlu-safe-top))] pb-[max(1.5rem,var(--avlu-safe-bottom))]">
      <Progress label="Kurulum" value={step} max={total} segments={total} detail={`Adım ${step} / ${total}`} />
      <div key={step} className={cn('flex-1 pt-[clamp(2.5rem,12svh,7rem)] transition-[opacity,translate] duration-move ease-avlu starting:opacity-0', back ? 'starting:-translate-x-6' : 'starting:translate-x-6')}>
        <h1 ref={heading} tabIndex={-1} className="text-title-2 font-semibold outline-none">{title}</h1>
        {step === 1 && (
          <div className="mt-8 space-y-5">
            <Field label="Atölye adı" description="Müşteriye giden mesajlarda görünür." error={error}><Input name="atolye" autoComplete="organization" value={name} onChange={(e) => { setName(e.target.value); setError('') }} /></Field>
            <Field label="Şehir"><Select value={city} onValueChange={setCity} options={[{ value: 'izmir', label: 'İzmir' }, { value: 'bursa', label: 'Bursa' }, { value: 'ankara', label: 'Ankara' }, { value: 'diger', label: 'Başka bir şehir' }]} /></Field>
          </div>
        )}
        {step === 2 && <Segmented className="mt-8" label="Çalışan sayısı" value={team} onValueChange={setTeam} items={[{ value: '1', label: 'Yalnız ben' }, { value: '2-5', label: '2-5 kişi' }, { value: '6', label: '6 ve üstü' }]} />}
        {step === 3 && (
          <fieldset className="mt-8 grid gap-3">
            <legend className="sr-only">Başlangıç</legend>
            {choice('excel', <FileUp />, "Excel'den yükle", 'Müşteri ve sipariş listen varsa birkaç dakikada hazır olur.')}
            {choice('elle', <PencilLine />, 'Boş başla', 'İlk siparişini kendin girersin.')}
          </fieldset>
        )}
      </div>
      <div className="flex items-center justify-between gap-4 pt-8">
        {step > 1 ? <Button variant="soft" onClick={() => go(step - 1)}>Geri</Button> : <TextLink href="/giris" className="inline-flex min-h-11 items-center text-small">Hesabım var</TextLink>}
        <Button onClick={next}>{step === total ? 'Defteri aç' : 'Devam et'}</Button>
      </div>
    </main>
  )
}

export default OnboardingPage
