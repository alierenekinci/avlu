import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const css = readFileSync(new URL('../../styles/avlu.css', import.meta.url), 'utf8')
const block = (selector) => {
  const start = css.indexOf(selector)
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
/** Form kenarı ve düğme çizgisi: metin değil, 3:1 yeter */
const lines = [['line-strong', 'ground'], ['line-strong', 'surface']]

for (const [name, selector] of [['açık', ':root,'], ['koyu', '.dark,']]) {
  test(`${name} tema WCAG AA kontrastını geçer`, () => {
    const c = block(selector)
    for (const [pairs, min] of [[text, 4.5], [lines, 3]]) {
      for (const [fg, bg] of pairs) {
        assert.ok(c[fg] && c[bg], `token yok: ${fg} / ${bg}`)
        const r = ratio(c[fg], c[bg])
        assert.ok(r >= min, `${fg} / ${bg}: ${r.toFixed(2)} < ${min}`)
      }
    }
  })
}
