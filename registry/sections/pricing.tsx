'use client'
import { Button, cn, Tabs, useLocale } from 'avlu-kit'
import { useState, type ReactNode } from 'react'

export interface Plan {
  name: string
  text: ReactNode
  /** Aylık ödemede aylık fiyat */
  monthly: number
  /** Yıllık ödemede aylık karşılığı */
  yearly: number
  features: ReactNode[]
  action: { label: string; href: string }
  /** Tek bir plan önerilir */
  recommended?: boolean
}

export interface PricingProps {
  plans: Plan[]
  currency?: string
  /** Plan adlarının başlık basamağı. Sayfa başlığının hemen altındaysa 2 */
  level?: 2 | 3
  labels?: { period: string; monthly: string; yearly: string; perMonth: string; billedMonthly: string; billedYearly: (total: string) => string; free: string }
}

const defaults: NonNullable<PricingProps['labels']> = {
  period: 'Ödeme dönemi',
  monthly: 'Aylık',
  yearly: 'Yıllık',
  perMonth: '/ ay',
  billedMonthly: 'Her ay faturalanır',
  billedYearly: (total) => `Yılda bir ${total} faturalanır`,
  free: 'Kart bilgisi istenmez',
}

/** Planlar. Yıllık seçilince gerçekten ödenecek toplam da yazar. */
export function Pricing({ plans, currency = 'TRY', level = 3, labels: t = defaults }: PricingProps) {
  const Heading = level === 2 ? 'h2' : 'h3'
  const locale = useLocale()
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('yearly')
  const money = (n: number) => new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(n)
  return (
    <div>
      <Tabs<'monthly' | 'yearly'> label={t.period} value={period} onValueChange={setPeriod} items={[{ value: 'monthly', label: t.monthly }, { value: 'yearly', label: t.yearly }]} />
      <ul className="mt-8 grid gap-4 lg:grid-cols-3">
        {plans.map((p) => (
          <li key={p.name} data-theme={p.recommended ? 'dark' : undefined} className={cn('flex flex-col rounded-card p-7 md:p-9', p.recommended ? 'bg-surface' : 'bg-sunken')}>
            <Heading className="text-title-3 font-semibold">{p.name}</Heading>
            <p className="mt-1.5 text-body text-ink-2 lg:min-h-[3.1em]">{p.text}</p>
            <p className="mt-7 flex items-baseline gap-1.5">
              <span className="text-title-2 font-semibold tabular-nums">{money(p[period])}</span>
              <span className="text-body text-ink-2">{t.perMonth}</span>
            </p>
            <p className="mt-1 text-small text-ink-2" aria-live="polite">{p[period] === 0 ? t.free : period === 'monthly' ? t.billedMonthly : t.billedYearly(money(p.yearly * 12))}</p>
            <Button className="mt-7 w-full" variant={p.recommended ? 'solid' : 'outline'} render={<a href={p.action.href} />}>{p.action.label}</Button>
            <ul className="mt-8">
              {p.features.map((f, i) => <li key={i} className="border-t border-line py-3 text-body">{f}</li>)}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}
