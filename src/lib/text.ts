import { isValidElement, type ReactNode } from 'react'

/** Dile duyarlı, aksansız karşılaştırma: "sahin" → "Şahin", "IZMIR" → "İzmir". */
export const fold = (s: string, locale = 'tr-TR') =>
  s.toLocaleLowerCase(locale).replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '')

/** Bir React düğümünün ekranda görünen metni. */
export function nodeText(n: ReactNode): string {
  if (n == null || typeof n === 'boolean') return ''
  if (typeof n === 'string' || typeof n === 'number') return String(n)
  if (Array.isArray(n)) return n.map(nodeText).join(' ')
  if (isValidElement(n)) return nodeText((n.props as { children?: ReactNode }).children)
  return ''
}
