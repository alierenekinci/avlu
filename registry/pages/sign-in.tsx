'use client'
import { Button, cn, CodeInput, Divider, Field, Input, PasswordInput, TextLink, useErrorText } from 'avlu-kit'
import { ChevronLeft } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

/** Gerçek uygulamada sunucuya sorar. Denemek için parola "avlu", kod 123456. */
const wait = () => new Promise((done) => setTimeout(done, 500))

function Alert({ children }: { children: ReactNode }) {
  return <p role="alert" className="avlu-shake rounded-field bg-danger-soft px-4 py-3 text-small text-ink">{children}</p>
}

/**
 * Giriş ekranı: e-posta ve parola, ardından tek kullanımlık kod. Kart iki adımda da aynı boydadır, düğme yer değiştirmez.
 * Hangi bilginin yanlış olduğu söylenmez; hesabın var olup olmadığı dışarıya sızmaz.
 */
export function SignInPage() {
  const errorText = useErrorText()
  const form = useRef<HTMLFormElement>(null)
  const [step, setStep] = useState<'account' | 'code'>('account')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [missing, setMissing] = useState<{ email?: string; password?: string }>({})

  // Dokunmatikte kendiliğinden odak klavyeyi açar ve düğmeyi örter; yalnız fareli cihazda odaklan.
  useEffect(() => { if (window.matchMedia('(pointer: fine)').matches) form.current?.querySelector('input')?.focus() }, [step])

  const run = async (work: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try { await work() } catch (e) { setError(errorText(e)) } finally { setBusy(false) }
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const password = String(new FormData(e.currentTarget).get('password') ?? '')
    const found = { ...(!email.trim() && { email: 'E-posta adresini yaz.' }), ...(!password && { password: 'Parolanı yaz.' }) }
    setMissing(found)
    if (found.email || found.password) { form.current?.querySelector<HTMLElement>(found.email ? '[name=email]' : '[name=password]')?.focus(); return }
    void run(async () => {
      await wait()
      if (password === 'avlu') setStep('code')
      else setError('E-posta ya da parola yanlış. Kontrol edip tekrar dene.')
    })
  }
  const check = (value: string) => void run(async () => {
    await wait()
    if (value === '123456') window.location.assign('/genel-bakis')
    else setError('Kod yanlış ya da süresi dolmuş. Uygulamadaki yeni kodu yaz.')
  })

  return (
    <main className="grid min-h-svh place-items-center bg-sunken px-gutter py-10">
      <div className="w-full max-w-md">
        <a href="/" className="mb-6 flex min-h-11 w-fit items-center rounded-sm text-lead font-semibold">Defter</a>
        <div className="flex min-h-[30rem] flex-col rounded-panel bg-surface p-7 sm:p-9">
          {step === 'account' ? (
            <>
              <h1 className="text-title-3 font-semibold">Hesabına giriş yap</h1>
              <form ref={form} noValidate onSubmit={submit} className="mt-6 space-y-5">
                {error && <Alert key={error}>{error}</Alert>}
                <Field label="E-posta" error={missing.email}><Input name="email" type="email" autoComplete="username" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); setMissing({}) }} /></Field>
                <Field label="Parola" error={missing.password}><PasswordInput name="password" onChange={() => { setMissing({}); setError('') }} /></Field>
                <Button type="submit" loading={busy} className="w-full">Giriş yap</Button>
              </form>
              <p className="mt-3 text-center"><TextLink href="/parola" className="inline-flex min-h-11 items-center text-small">Parolamı unuttum</TextLink></p>
              <Divider label="ya da" className="my-4" />
              <Button variant="outline" className="w-full" onClick={() => setStep('code')}>E-postama kod gönder</Button>
            </>
          ) : (
            <>
              <Button variant="plain" size="sm" className="mb-3 -ml-3 w-fit" onClick={() => { setStep('account'); setError(''); setCode('') }}><ChevronLeft aria-hidden />Geri</Button>
              <h1 className="text-title-3 font-semibold">Kodu yaz</h1>
              <p className="mt-2 text-body text-ink-2">6 haneli kodu {email ? <span className="font-medium text-ink">{email}</span> : 'e-posta'} adresine gönderdik.</p>
              <form ref={form} className={cn('mt-6 space-y-5', busy && 'pointer-events-none opacity-60')} onSubmit={(e) => e.preventDefault()}>
                <Field label="Doğrulama kodu" error={error}><CodeInput value={code} onValueChange={(v) => { setCode(v); setError('') }} onComplete={check} /></Field>
              </form>
              <p className="mt-auto pt-6 text-small text-ink-2">Kod gelmediyse istenmeyen klasörüne bak.</p>
            </>
          )}
        </div>
        <p className="mt-6 text-center text-small text-ink-2">Hesabın yok mu? <TextLink href="/kurulum">Ücretsiz dene</TextLink></p>
      </div>
    </main>
  )
}

export default SignInPage
