import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const css = readFileSync(new URL('../../styles/avlu.css', import.meta.url), 'utf8')
const block = (selector) => {
  const start = css.indexOf(selector)
  assert.ok(start >= 0, `blok yok: ${selector}`)
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start))
  return Object.fromEntries([...body.matchAll(/--avlu-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]))
}
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

const text = [
  ...['ground', 'surface', 'sunken'].flatMap((bg) => ['ink', 'ink-2', 'accent', 'danger'].map((fg) => [fg, bg])),
  ['ok', 'surface'], ['warn', 'surface'], ['accent-ink', 'accent'], ['accent-ink', 'accent-hover'], ['ground', 'danger'], ['ground', 'ink'],
  ...['accent-soft', 'ok-soft', 'warn-soft'].map((bg) => ['ink', bg]), ['accent', 'accent-soft'], ['ok', 'ok-soft'], ['warn', 'warn-soft'], ['danger', 'danger-soft'], ['ink', 'danger-soft'],
]
/** Form kenarı, düğme çizgisi ve grafik serisi: metin değil, 3:1 yeter */
const lines = [['line-strong', 'ground'], ['line-strong', 'surface'], ['warn-fill', 'surface'], ['warn-fill', 'warn-soft'], ...[1, 2, 3, 4, 5].map((n) => [`chart-${n}`, 'surface'])]

const defaults = block(':root {\n  --avlu-light-accent')
const accents = ['', ...[...css.matchAll(/data-accent='(\w+)'/g)].map((m) => m[1])]
assert.ok(accents.length >= 6)

for (const [name, selector, key] of [['açık', ':root,', 'light'], ['koyu', '.dark,', 'dark']]) {
  for (const accent of accents) {
    test(`${name} tema${accent && `, ${accent} vurgu`}: WCAG AA`, () => {
      const pair = { ...defaults, ...(accent && block(`:root[data-accent='${accent}']`)) }
      const c = { ...block(selector), ...Object.fromEntries(Object.entries(pair).filter(([k]) => k.startsWith(`${key}-`)).map(([k, v]) => [k.slice(key.length + 1), v])) }
      for (const [pairs, min] of [[text, 4.5], [lines, 3]]) {
        for (const [fg, bg] of pairs) {
          assert.ok(c[fg] && c[bg], `token yok: ${fg} / ${bg}`)
          const r = ratio(c[fg], c[bg])
          assert.ok(r >= min, `${fg} / ${bg}: ${r.toFixed(2)} < ${min}`)
        }
      }
    })
  }
}

test('açık ve koyu tema aynı token adlarını taşır', () => {
  const names = (selector) => [...css.slice(css.indexOf('{', css.indexOf(selector)), css.indexOf('}', css.indexOf(selector))).matchAll(/--avlu-([\w-]+):/g)].map((m) => m[1]).sort()
  // Zemini beyaz çekilmiş görsel iki temada da beyazda durur; koyu temada yeniden yazılmaz.
  assert.deepEqual(names('.dark,'), names(':root,').filter((n) => n !== 'media'))
})
