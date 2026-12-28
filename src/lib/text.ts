import { isValidElement, type ReactNode } from 'react'

/** Dile duyarlı, aksansız karşılaştırma: "sahin" → "Şahin", "IZMIR" → "İzmir". */
export const fold = (s: string, locale = 'tr-TR') =>
  s.toLocaleLowerCase(locale).replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '')

const small = new Set(['ve', 'ile', 'veya', 'ya', 'da', 'de', 'için', 'and', 'or', 'of', 'the'])

/** Tamamı büyük yazılmış adı düzeltir: "ŞAHİN MOBİLYA VE IŞIK" → "Şahin Mobilya ve Işık". Karışık yazılmışsa dokunmaz. */
export function titleCase(s: string, locale = 'tr-TR') {
  if (s !== s.toLocaleUpperCase(locale) || s === s.toLocaleLowerCase(locale)) return s
  return s.toLocaleLowerCase(locale).split(/(\s+)/).map((w, i) => (i > 0 && small.has(w) ? w : w.replace(/\p{L}/u, (c) => c.toLocaleUpperCase(locale)))).join('')
}

/** "Ayşe Nur Çınar" → "AÇ" */
export function initials(name: string, locale = 'tr-TR') {
  const words = name.trim().split(/\s+/).filter((w) => /^\p{L}/u.test(w))
  return [words[0], words.length > 1 ? words.at(-1) : undefined].map((w) => w?.[0]?.toLocaleUpperCase(locale) ?? '').join('')
}

/** Bir React düğümünün ekranda görünen metni. */
export function nodeText(n: ReactNode): string {
  if (n == null || typeof n === 'boolean') return ''
  if (typeof n === 'string' || typeof n === 'number') return String(n)
  if (Array.isArray(n)) return n.map(nodeText).join(' ')
  if (isValidElement(n)) return nodeText((n.props as { children?: ReactNode }).children)
  return ''
}
