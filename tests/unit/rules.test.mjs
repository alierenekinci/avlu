import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const files = ['src', 'registry'].flatMap((d) => readdirSync(root + d, { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => `${d}/${f}`))

/** Ölçek dışı yazı boyutu yok. İzinli iki istisna: iOS yakınlaştırmasını önleyen 1rem ve hero başlığı. */
test('elle yazılmış yazı boyutu yok', () => {
  for (const f of files) {
    const found = [...readFileSync(root + f, 'utf8').matchAll(/(?<!pointer-coarse:)text-\[[^\]]*(?:px|rem|em)[^\]]*\]/g)].map((m) => m[0])
    if (f === 'registry/sections/hero.tsx') continue
    assert.deepEqual(found, [], f)
  }
})

test('bileşen paketinde sabit renk yok', () => {
  for (const f of files.filter((f) => f.startsWith('src/'))) {
    assert.doesNotMatch(readFileSync(root + f, 'utf8'), /#[0-9a-f]{6}\b|\b(?:bg|text|border)-(?:gray|slate|zinc|neutral|blue|red|green|white|black)\b/i, f)
  }
})
