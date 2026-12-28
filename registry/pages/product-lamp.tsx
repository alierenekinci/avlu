import { cn } from 'avlu-kit'
import { useId } from 'react'

/** Işık renkleri: sıcaktan gün ışığına. */
export const LIGHT = { mum: '#ffab52', aksam: '#ffc987', gunduz: '#fff1dc' }

export const FINISH = {
  kirec: { name: 'Kireç', light: '#f4f1ea', mid: '#d6d2c8', dark: '#8d8a82' },
  zeytin: { name: 'Zeytin', light: '#a3a878', mid: '#6d7348', dark: '#353a20' },
  nar: { name: 'Nar', light: '#d2645a', mid: '#9a2f2c', dark: '#4b1214' },
  gece: { name: 'Gece', light: '#5c6b7a', mid: '#2c3743', dark: '#0f151b' },
}
export type Finish = keyof typeof FINISH

/**
 * Kandil: kubbe başlıklı masa lambası. `level` 0-1 parlaklık, `color` ışığın rengi.
 * `room` açıkken başlık karanlıkta kalır ve yalnız kendi ışığıyla görünür.
 */
export function Lamp({ level = 1, color = LIGHT.aksam, finish = 'kirec', room, className, label }: {
  level?: number
  color?: string
  finish?: Finish
  room?: boolean
  className?: string
  /** Verilmezse süs sayılır ve ekran okuyucuya söylenmez */
  label?: string
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const f = FINISH[finish]
  const u = (n: string) => `url(#${n}${id})`
  const fade = { transition: 'opacity .5s' }
  return (
    <svg viewBox="0 0 400 520" className={cn('block overflow-visible', className)} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={f.dark} /><stop offset=".22" stopColor={f.mid} /><stop offset=".42" stopColor={f.light} />
          <stop offset=".7" stopColor={f.mid} /><stop offset="1" stopColor={f.dark} />
        </linearGradient>
        <radialGradient id={`d${id}`} cx=".36" cy=".16" r=".95">
          <stop offset="0" stopColor={f.light} /><stop offset=".22" stopColor={f.light} stopOpacity=".9" /><stop offset=".55" stopColor={f.mid} /><stop offset="1" stopColor={f.dark} />
        </radialGradient>
        <linearGradient id={`v${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".32" /><stop offset=".4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id={`s${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={f.dark} /><stop offset=".4" stopColor={f.light} /><stop offset="1" stopColor={f.dark} />
        </linearGradient>
        <linearGradient id={`w${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".95" /><stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`c${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".5" /><stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`p${id}`}>
          <stop offset="0" stopColor={color} stopOpacity=".85" /><stop offset=".55" stopColor={color} stopOpacity=".28" /><stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`e${id}`}>
          <stop offset="0" stopColor="#fff" /><stop offset=".55" stopColor={color} /><stop offset="1" stopColor={color} stopOpacity=".7" />
        </radialGradient>
        <filter id={`b${id}`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>

      {/* Masadaki ışık havuzu ve gölge */}
      <ellipse cx="200" cy="494" rx="330" ry="40" fill={u('p')} opacity={level} style={fade} />
      <ellipse cx="200" cy="500" rx="98" ry="9" fill="#000" opacity={room ? 0.5 : 0.2} />
      {/* Huzme */}
      <path d="M78 196 L322 196 L470 494 L-70 494Z" fill={u('c')} opacity={level * (room ? 0.75 : 0.3)} filter={u('b')} style={fade} />

      {/* Gövde ve taban */}
      <rect x="191" y="196" width="18" height="280" fill={u('s')} />
      <path d="M118 488 C118 470 160 466 200 466 C240 466 282 470 282 488 C282 497 118 497 118 488Z" fill={u('g')} />
      <path d="M118 488 C118 470 160 466 200 466 C240 466 282 470 282 488 C282 497 118 497 118 488Z" fill={u('v')} />
      {room && (
        <g style={fade} opacity={1 - level * 0.72}>
          <rect x="191" y="196" width="18" height="280" fill="#05080a" opacity=".8" />
          <path d="M118 488 C118 470 160 466 200 466 C240 466 282 470 282 488 C282 497 118 497 118 488Z" fill="#05080a" opacity=".75" />
        </g>
      )}
      <rect x="191" y="196" width="18" height="190" fill={u('w')} opacity={level * 0.75} style={fade} />
      <ellipse cx="200" cy="475" rx="66" ry="6" fill={color} opacity={level * 0.5} style={fade} />

      {/* Başlığın iç yüzü */}
      <ellipse cx="200" cy="194" rx="142" ry="17" fill="#1a1712" />
      <ellipse cx="200" cy="194" rx="142" ry="17" fill={u('e')} opacity={level} style={fade} />
      {/* Başlık */}
      <path d="M56 190 C56 92 122 34 200 34 C278 34 344 92 344 190 C344 199 278 186 200 186 C122 186 56 199 56 190Z" fill={f.mid} />
      <path d="M56 190 C56 92 122 34 200 34 C278 34 344 92 344 190 C344 199 278 186 200 186 C122 186 56 199 56 190Z" fill={u('d')} />
      <path d="M56 190 C56 92 122 34 200 34 C278 34 344 92 344 190 C344 199 278 186 200 186 C122 186 56 199 56 190Z" fill={u('v')} />
      {room && <path d="M56 190 C56 92 122 34 200 34 C278 34 344 92 344 190 C344 199 278 186 200 186 C122 186 56 199 56 190Z" fill="#05080a" opacity={0.78 - level * 0.4} style={fade} />}
      <path d="M58 192 C62 197 122 187 200 187 C278 187 338 197 342 192" fill="none" stroke={color} strokeWidth="2.5" opacity={level} style={fade} />
      <circle cx="200" cy="32" r="7" fill={u('s')} />
    </svg>
  )
}

/** Lambanın durduğu oda. Parlaklık arttıkça duvar aydınlanır. */
export function Room({ level, color, dusk = 0, table = 'h-[16%]', children, className }: {
  level: number
  color: string
  /** 0 gece, 1 gün ışığı */
  dusk?: number
  /** Masanın yüksekliği (sınıf) */
  table?: string
  children: React.ReactNode
  className?: string
}) {
  const fade = 'absolute inset-0 transition-opacity duration-stage'
  return (
    <div className={cn('absolute inset-0 overflow-hidden', className)}>
      <div className={fade} style={{ opacity: dusk, background: 'linear-gradient(#5b6f7d, #c79a78 84%, #6b4a38 84.2%, #4a3328)' }} />
      <div className={fade} style={{ opacity: level * 0.75, background: `radial-gradient(58% 62% at 50% 64%, color-mix(in oklab, ${color} 46%, transparent), transparent 72%)` }} />
      {/* avlu-izin: çizimin gölgesi, iki temada da aynı */}
      <div className={cn('absolute inset-x-0 bottom-0 bg-[#000]/35', table)} />
      {children}
    </div>
  )
}
