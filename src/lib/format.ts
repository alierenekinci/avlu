export type DateInput = Date | string | number | null | undefined

/** "2026-11-30" yerel gün olarak okunur; `new Date()` onu UTC sayar ve batıdaki saat dilimlerinde bir gün geri kaydırır. */
function toDate(input: DateInput): Date | null {
  if (input == null || input === '') return null
  const day = typeof input === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim()) : null
  const date = day ? new Date(+day[1]!, +day[2]! - 1, +day[3]!) : new Date(input)
  return Number.isNaN(date.getTime()) ? null : date
}

const dayNumber = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5

/** Değer yoksa hepsi "—" yazar; 0 yalnız gerçekten sıfırsa görünür. */
export function createFormat(locale = 'tr-TR', currency = 'TRY') {
  const none = '—'
  const given = (n: number | null | undefined): n is number => n != null && Number.isFinite(n)
  const number = (n: number | null | undefined, options?: Intl.NumberFormatOptions) =>
    given(n) ? new Intl.NumberFormat(locale, options).format(n) : none
  const date = (input: DateInput, { time = false, now = new Date() }: { time?: boolean; now?: Date } = {}) => {
    const d = toDate(input)
    if (!d) return none
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric',
      ...(time && { hour: '2-digit', minute: '2-digit' }),
    }).format(d)
  }
  return {
    number,
    /** 0.15 → "%15" */
    percent: (n: number | null | undefined, digits = 0) => number(n, { style: 'percent', maximumFractionDigits: digits }),
    /** 1250 → "₺1.250". Kuruş yalnız varsa yazılır. */
    money: (n: number | null | undefined) =>
      number(n, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: given(n) && !Number.isInteger(n) ? 2 : 0, maximumFractionDigits: 2 }),
    /** Dar yer için: 1.250.000 → "₺1,3 milyon". 100.000'in altı tam yazılır, çünkü yuvarlama yanıltır. */
    moneyShort: (n: number | null | undefined) => {
      if (!given(n)) return none
      const style = { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 } as const
      if (Math.abs(n) < 100_000) return number(n, style)
      const parts = new Intl.NumberFormat(locale, style).formatToParts(n)
      const size = Math.abs(n) < 1e6 ? Math.round(Math.abs(n) / 1000) * 1000 : Math.abs(n)
      const amount = number(size, { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 1 })
      const symbol = parts.find((p) => p.type === 'currency')!.value
      const first = parts.findIndex((p) => p.type === 'currency') < parts.findIndex((p) => p.type === 'integer')
      return `${n < 0 ? '−' : ''}${first ? `${symbol}${amount}` : `${amount} ${symbol}`}`
    },
    /** "30 Kasım"; başka yıldaysa "30 Kasım 2025". */
    date,
    /** Bir hafta içinde "bugün", "dün", "3 gün önce"; daha uzağı tarih. */
    relative: (input: DateInput, { now = new Date() }: { now?: Date } = {}) => {
      const d = toDate(input)
      if (!d) return none
      const days = dayNumber(d) - dayNumber(now)
      return Math.abs(days) <= 7 ? new Intl.RelativeTimeFormat(locale, { numeric: Math.abs(days) <= 1 ? 'auto' : 'always' }).format(days, 'day') : date(d, { now })
    },
  }
}

export type AvluFormat = ReturnType<typeof createFormat>
