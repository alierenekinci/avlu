import { compile } from '@tailwindcss/node'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const files = ['src', 'registry', 'playground'].flatMap((d) => readdirSync(root + d, { recursive: true }).filter((f) => /\.tsx$/.test(f)).map((f) => `${d}/${f}`))
/** Tailwind sınıfına benzeyen sözcükler; metindeki sözcükler karışmasın diye bilinen önekler ya da bilinen bir koşul (`sm:`, `hover:`) aranır */
const prefix = /^!?-?(?:bg|text|border|rounded|shadow|font|duration|ease|gap|size|w|h|p[xytrbl]?|m[xytrbl]?|min-[wh]|max-[wh]|inset-[xy]|translate-[xy]|divide-[xy]|grid-cols|overflow-[xy]|line-clamp|mask-[a-z]+|outline-offset)-[^\s]+$/
const variant = /^(?:(?:sm|md|lg|xl|2xl|max-(?:sm|md|lg|xl)|hover|focus|focus-visible|focus-within|disabled|enabled|first|last|before|after|placeholder|starting|print|rail|motion-(?:reduce|safe)|pointer-(?:coarse|fine)|(?:data|aria|group|peer|has|not)-[^\s:]+|@[^\s:]+|\[&[^\]]*\]):)+[^\s:]+$/
const words = (text) => [...text.matchAll(/(['"`])((?:(?!\1)[^\\\n])*)\1/g)].flatMap((m) => m[2].split(/\s+/)).filter((w) => (prefix.test(w) || variant.test(w)) && !/[;=${}]|=>/.test(w))
/** Sınıf olmayan ama öyle görünen metinler */
const notClass = new Set(['text-size', 'text-ink-2.'])
/** CSS.escape karşılığı: yalnız burada geçen harfler için yeter */
const escape = (s) => s.replace(/[^\w-]/g, (c) => (c.charCodeAt(0) > 127 ? c : `\\${c}`))

async function build(css, candidates) {
  const compiler = await compile(css, { base: root, onDependency() {} })
  const out = compiler.build(candidates)
  return (c) => out.includes(`.${escape(c)}`) && new RegExp(`\\.${escape(c).replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')}(?![\\w-])`).test(out)
}

const plain = "@import 'tailwindcss';\n@import './styles/avlu.css';"
const strict = "@import 'tailwindcss';\n@import './styles/strict.css';\n@import './styles/avlu.css';"
const used = [...new Set(files.flatMap((f) => words(readFileSync(root + f, 'utf8'))))].filter((w) => !notClass.has(w))

test('kitte yazılan her sınıfın CSS karşılığı var', async () => {
  assert.ok(used.length > 500, `az sınıf bulundu: ${used.length}`)
  const has = await build(plain, used)
  assert.deepEqual(used.filter((c) => !has(c)), [])
})

test("strict.css Tailwind'in kendi ölçeğini kapatır, kit çalışmaya devam eder", async () => {
  const banned = ['bg-gray-100', 'text-white', 'text-sm', 'text-2xl', 'rounded-xl', 'rounded-3xl', 'shadow-lg', 'border-red-500']
  const open = await build(plain, banned)
  assert.deepEqual(banned.filter((c) => !open(c)), [], 'örnekler geçerli Tailwind sınıfı olmalı')
  const has = await build(strict, [...used, ...banned])
  assert.deepEqual(banned.filter(has), [])
  assert.deepEqual(used.filter((c) => !has(c)), [])
})
