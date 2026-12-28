/** 0-4. Uzunluğa ve çeşitliliğe bakar; art arda ve tekrar eden karakterler sayılmaz. Asıl denetim sunucuda yapılır. */
export function passwordScore(password: string): 0 | 1 | 2 | 3 | 4 {
  const chars = [...password]
  const plain = chars.filter((c, i) => {
    const step = c.codePointAt(0)! - (chars[i - 1]?.codePointAt(0) ?? -9)
    return Math.abs(step) > 1
  }).length
  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\d]/u].filter((r) => r.test(password)).length
  if (chars.length < 8 || plain < 5) return 0
  const points = (plain >= 8 ? 1 : 0) + (plain >= 12 ? 1 : 0) + (plain >= 16 ? 1 : 0) + (kinds >= 3 ? 1 : 0)
  return Math.min(4, points) as 0 | 1 | 2 | 3 | 4
}
