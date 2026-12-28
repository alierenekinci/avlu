import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { RULES, scan } from '../../bin/rules.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const read = (f) => readFileSync(root + f, 'utf8')
const files = ['src', 'registry'].flatMap((d) => readdirSync(root + d, { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => `${d}/${f}`))
const code = (f) => read(f).replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm, '')
const exported = [...read('src/index.ts').matchAll(/export \{([^}]+)\}/g)].flatMap((m) => m[1].split(',').map((s) => s.trim())).filter((s) => s && !s.startsWith('type '))

test('kit kendi kurallarına uyar', () => {
  assert.deepEqual(files.flatMap((f) => scan(read(f)).map((x) => `${f}:${x.line} ${x.rule}: ${x.text}`)), [])
})

/** Her kural bozuk örneği yakalamalı, doğru örneği geçirmeli; yoksa sessizce hiçbir şey denetlemiyor olabilir. */
const examples = {
  'yazi-boyutu': [['text-[13px]', 'md:text-[1.2rem]', 'text-[clamp(1rem,2vw,3rem)]'], ['text-small', 'pointer-coarse:text-[1rem]', 'text-[color:var(--x)]']],
  'tailwind-olcegi': [['text-sm', 'md:text-2xl'], ['text-small', 'text-left', 'context-sm']],
  renk: [['bg-gray-100', 'hover:text-white', 'bg-[#fff]', 'border-red-500/20'], ['bg-surface', 'text-ink-2', 'bg-(--marka)', 'from-ground']],
  kose: [['rounded-xl', 'md:rounded-t-2xl', 'rounded-[14px]', 'rounded-bl-[1rem]'], ['rounded-lg', 'rounded-popup', 'rounded-full', 'rounded-t-dialog']],
  golge: [['shadow-lg'], ['shadow-float', 'shadow-sm']],
  agirlik: [['font-bold', 'md:font-black', 'font-light'], ['font-semibold', 'font-medium', 'font-mono']],
  vh: [['h-screen', 'min-h-[80vh]', 'top-[14vh]'], ['h-svh', 'max-h-[88dvh]', 'h-[250svh]']],
  hareket: [['animate-spin', 'animate-[salla_1s]'], ['animate-spin motion-reduce:animate-none', 'animate-none']],
  sure: [['duration-200', 'data-open:duration-[450ms]'], ['duration-base', 'duration-stage']],
  'toplu-gecis': [['transition-all', 'md:transition-all'], ['transition-colors', 'transition-[opacity,translate]']],
  'bos-baglanti': [['<a href="#">', "href='javascript:void(0)'"], ['<a href="#satin-al">', 'href="/"']],
  'otomatik-odak': [['<Input autoFocus />', '<input autoFocus={true}>'], ['<Input autoFocus={false} />', 'initialFocus={ref}']],
  'duz-bekleme': [['<p>Yükleniyor…</p>', '<span> Loading... </span>'], ['label="Yükleniyor"', '<p>Yükleniyor diye bir durum</p>']],
  'ham-hata': [['<p>{error.message}</p>', '{query.error?.message}', '{e.message}'], ['{errorText(error)}', '{errors.message}', 'console.error(err.message)']],
  'buyuk-harf': [['uppercase', 'tracking-wider'], ['tracking-tight', 'lowercase']],
  'tarayici-penceresi': [["window.confirm('Silinsin mi?')", "alert('Oldu')"], ["confirm({ title: 'Silinsin mi?' })", 'window.matchMedia(q)']],
  'elle-kontrol': [['<div role="tab">', "document.addEventListener('mousedown', kapat)"], ['<div role="status">', "addEventListener('keydown', f)"]],
  'dilsiz-bicim': [['n.toLocaleString()', 'd.toLocaleDateString( )'], ["n.toLocaleString('tr-TR')"]],
}
for (const { id } of RULES) {
  test(`kural bozuk örneği yakalar: ${id}`, () => {
    const [bad, good] = examples[id]
    for (const s of bad) assert.ok(scan(s).some((x) => x.rule === id), `yakalanmadı: ${s}`)
    for (const s of good) assert.ok(!scan(s).some((x) => x.rule === id), `yanlış alarm: ${s}`)
  })
}

test('izin nedeniyle birlikte geçerlidir, yorum satırı denetlenmez', () => {
  assert.equal(scan('// avlu-izin: ekran çiziminin kendi rengi\nbg-[#fff]').length, 0)
  assert.equal(scan('// avlu-izin:\nbg-[#fff]').length, 1)
  assert.equal(scan('// avlu-izin: tek satır\nbg-[#fff]\nbg-[#fff]').length, 1)
  assert.equal(scan('/* bg-[#fff]\n text-[13px] */\ntext-small').length, 0)
})

test('cn, CSS içindeki bütün yazı ve köşe adlarını tanır', async () => {
  const css = read('styles/avlu.css')
  const cn = read('src/lib/cn.ts')
  for (const [key, prefix] of [['text', 'text'], ['radius', 'radius']]) {
    const names = [...css.matchAll(new RegExp(`^\\s*--${prefix}-([\\w-]+?):`, 'gm'))].map((m) => m[1]).filter((n) => !n.includes('--'))
    const known = ['sm', 'md', 'lg', ...[...new RegExp(`${key}: \\[([^\\]]+)\\]`).exec(cn)[1].matchAll(/'([^']+)'/g)].map((m) => m[1])]
    assert.ok(names.length > 2)
    assert.deepEqual(names.filter((n) => !known.includes(n)), [], key)
  }
})

test('sunucuda çizilen sayfanın okuyabileceği değerler istemci dosyasında durmaz', () => {
  // 'use client' dosyasından gelen sabit ve işlev, Next.js sunucu bileşeninde kullanılamaz; yalnız bileşen ve kanca kullanılır.
  const plain = [...read('src/index.ts').matchAll(/export \{([^}]+)\} from '\.\/([^']+)'/g)].flatMap(([, names, file]) => names.split(',').map((s) => s.trim()).filter((n) => /^[a-z]/.test(n) && !/^(?:type |use[A-Z])/.test(n)).map((n) => [n, file]))
  assert.ok(plain.length > 5)
  assert.deepEqual(plain.filter(([n, file]) => n !== 'prefersReducedMotion' && /^'use client'/m.test(read(`src/${file}`).slice(0, 200))), [])
})

test('dışa açılan her parça belgede geçer, her bileşen önizlemede kullanılır', () => {
  const docs = read('docs/bilesenler.md')
  assert.deepEqual(exported.filter((n) => !new RegExp(`\\b${n}\\b`).test(docs)), [])
  const shown = ['playground', 'registry'].flatMap((d) => readdirSync(root + d, { recursive: true }).filter((f) => f.endsWith('.tsx')).map((f) => read(`${d}/${f}`))).join('\n')
  // Sidebar, AppShell içinde çizilir; VideoEmbed dış ağdan görsel ister.
  const components = exported.filter((n) => /^[A-Z]/.test(n) && !['Sidebar', 'VideoEmbed'].includes(n))
  assert.deepEqual(components.filter((n) => !new RegExp(`<${n}\\b`).test(shown)), [])
})

test('registry yalnız izinli paketleri import eder', () => {
  for (const f of files.filter((f) => f.startsWith('registry/'))) {
    for (const [, spec] of read(f).matchAll(/from '([^']+)'/g)) assert.match(spec, /^(avlu-kit|react|lucide-react|\.\.?\/[^']*)$/, f)
  }
})

/** Metinler labels.ts içinde durur; yoksa İngilizce projede Türkçe sözcük kalır. */
const fixedText = (s) => [...s.matchAll(/>\s*(\p{L}[\p{L} ]{2,})\s*<\/|(?:aria-label|title|placeholder|alt)="([^"]*\p{L}[^"]*)"/gu)].map((m) => m[1] ?? m[2])
test('bileşenlerde sabit metin yok', () => {
  assert.deepEqual(fixedText('<b>Kapat</b><i aria-label="Sil" />'), ['Kapat', 'Sil'])
  for (const f of files.filter((f) => /^src\/.*\.tsx$/.test(f))) assert.deepEqual(fixedText(code(f)), [], f)
})
