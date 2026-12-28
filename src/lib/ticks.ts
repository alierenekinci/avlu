/** Eksen yuvarlak sayılarla artar: 1, 2, 2,5 ya da 5'in 10 katları. 0'dan başlar, en büyük değeri kapsar. */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0, 1]
  const raw = max / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= raw * 0.999)!
  const digits = Math.max(0, 1 - Math.floor(Math.log10(step)))
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, i) => Number((i * step).toFixed(digits)))
}
