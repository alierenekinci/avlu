#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { scan } from './rules.mjs'

const kit = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cwd = process.cwd()
const args = process.argv.slice(2)
const command = args.shift()
const option = (name) => {
  const i = args.indexOf(`--${name}`)
  if (i < 0) return undefined
  const [, value] = args.splice(i, 2)
  if (!value || value.startsWith('--')) fail(`--${name} için bir değer yaz.`)
  return value
}
const flag = (name) => {
  const i = args.indexOf(`--${name}`)
  if (i < 0) return false
  args.splice(i, 1)
  return true
}
const read = (p) => readFileSync(p, 'utf8')
const say = (s) => console.log(s)
const fail = (s) => { console.error(s); process.exit(1) }
const registry = JSON.parse(read(join(kit, 'registry/registry.json')))

const IMPORT = /@import\s+(['"])tailwindcss\1[^;]*;/
const SKIP = new Set(['node_modules', 'dist', 'build', 'out', 'coverage'])

function findCss(dir = cwd, depth = 0) {
  if (depth > 5) return undefined
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP.has(e.name)) continue
    const p = join(dir, e.name)
    if (e.isDirectory()) {
      const found = findCss(p, depth + 1)
      if (found) return found
    } else if (e.name.endsWith('.css') && IMPORT.test(read(p))) return p
  }
}

/** Kurallar ve skill'ler avlu'nun dosyalarıdır: her init'te yenilenir. Projenin kendi skill'lerine dokunulmaz. */
function syncClaude() {
  const target = join(cwd, '.claude')
  for (const name of readdirSync(join(kit, 'skills'))) {
    rmSync(join(target, 'skills', name), { recursive: true, force: true })
    cpSync(join(kit, 'skills', name), join(target, 'skills', name), { recursive: true })
  }
  rmSync(join(target, 'avlu'), { recursive: true, force: true })
  cpSync(join(kit, 'rules'), join(target, 'avlu'), { recursive: true })

  const file = join(cwd, 'CLAUDE.md')
  const start = '<!-- avlu:başla -->'
  const end = '<!-- avlu:bitir -->'
  const block = `${start}
## Arayüz: avlu

Bu proje arayüzde avlu kitini kullanır. Arayüz yazmadan önce \`.claude/avlu/tasarim.md\` dosyasını oku; ayrıca uygulama ekranı için \`ekran.md\`, tanıtım sayfası için \`tanitim.md\`, telefon için \`mobil.md\` (aynı klasörde).

- Bileşenler \`avlu-kit\` paketinden gelir; düğme, alan, pencere ve tabloyu yeniden yazma.
- Hazır bölümler: \`npx avlu-kit list\`, eklemek için \`npx avlu-kit add <ad>\`. Kopyalanan dosyalar projenindir, değiştirilebilir.
- Renk ve yazı boyutu yalnız token'lardan (\`text-ink-2\`, \`text-title-1\`). \`text-[13px]\`, \`bg-gray-100\`, \`duration-200\` yazma.
- Bitirmeden \`npx avlu-kit check\` çalıştır. \`avlu.spec.ts\` varsa yeni sayfayı listesine ekle ve \`npx playwright test\` çalıştır; yoksa \`npx avlu-kit test\` yazar.
- Yeni sayfa için \`avlu-build-page\`, denetim için \`avlu-design-review\`, test için \`avlu-write-tests\` skill'ini kullan.
${end}`
  const old = existsSync(file) ? read(file) : ''
  const from = old.indexOf(start)
  const to = old.indexOf(end)
  const next = from >= 0 && to > from ? old.slice(0, from) + block + old.slice(to + end.length) : `${old.trimEnd()}${old.trim() ? '\n\n' : ''}${block}\n`
  writeFileSync(file, next)
}

function init() {
  const given = option('css')
  const css = given ? resolve(cwd, given) : findCss()
  if (!css || !existsSync(css)) {
    fail(`İçinde @import 'tailwindcss' olan CSS dosyası bulunamadı.\nTailwind CSS 4'ü kur ya da dosyayı göster: npx avlu-kit init --css src/index.css`)
  }
  const text = read(css)
  if (/@import\s+['"]avlu-kit\/styles\.css['"]/.test(text)) {
    say(`✓ ${relative(cwd, css)} zaten hazır`)
  } else {
    if (!IMPORT.test(text)) fail(`${relative(cwd, css)} içinde @import 'tailwindcss' satırı yok.`)
    writeFileSync(css, text.replace(IMPORT, (m) => `${m}\n@import 'avlu-kit/styles.css';\n@import 'avlu-kit/fonts.css';`))
    say(`✓ ${relative(cwd, css)} dosyasına avlu stilleri eklendi`)
  }
  syncClaude()
  say("✓ Claude skill'leri ve tasarım kuralları .claude/ altına kopyalandı, CLAUDE.md güncellendi")
  say(`
Son adım: uygulamanın köküne AvluProvider ekle.
  import { AvluProvider } from 'avlu-kit'
  <AvluProvider>…</AvluProvider>

Bölümleri görmek için: npx avlu-kit list
Sayfalar hazır olunca testleri yazdır: npx avlu-kit test`)
}

const locate = (name) => {
  for (const kind of ['sections', 'pages']) if (registry[kind][name]) return join(kit, 'registry', kind, `${name}.tsx`)
}

/** Dosyanın göreli import'larını izler; bir sayfa eklenince bölümleri de gelir. */
function withDependencies(file, seen = new Set()) {
  if (seen.has(file)) return seen
  seen.add(file)
  for (const [, spec] of read(file).matchAll(/from '(\.[^']+)'/g)) {
    const base = resolve(dirname(file), spec)
    const found = ['.tsx', '.ts'].map((x) => base + x).find(existsSync)
    if (!found) fail(`Kit bozuk: ${relative(kit, file)} içindeki ${spec} bulunamadı.`)
    withDependencies(found, seen)
  }
  return seen
}

function add() {
  const force = flag('force')
  const dir = resolve(cwd, option('dir') ?? (existsSync(join(cwd, 'src')) ? 'src/components/avlu' : 'components/avlu'))
  if (!args.length) fail('Ne ekleneceğini yaz: npx avlu-kit add hero pricing\nTam liste: npx avlu-kit list')
  const unknown = args.filter((a) => !locate(a))
  if (unknown.length) fail(`Bulunamadı: ${unknown.join(', ')}\nTam liste: npx avlu-kit list`)
  const files = new Set()
  for (const name of args) withDependencies(locate(name), files)
  let icons = false
  for (const file of files) {
    const target = join(dir, relative(join(kit, 'registry'), file))
    const text = read(file)
    icons ||= text.includes("from 'lucide-react'")
    if (existsSync(target) && !force) {
      say(`– ${relative(cwd, target)} var, dokunulmadı`)
      continue
    }
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, text)
    say(`✓ ${relative(cwd, target)}`)
  }
  if (icons) {
    const pkg = existsSync(join(cwd, 'package.json')) ? JSON.parse(read(join(cwd, 'package.json'))) : {}
    if (!pkg.dependencies?.['lucide-react']) say('\nBu parça simge kullanıyor. Kur: npm i lucide-react')
  }
}

function list() {
  for (const [kind, title] of [['sections', 'Bölümler'], ['pages', 'Örnek sayfalar']]) {
    say(`\n${title}`)
    for (const [name, text] of Object.entries(registry[kind])) say(`  ${name.padEnd(15)} ${text}`)
  }
  say('\nEklemek için: npx avlu-kit add <ad>')
}

/** Kuralları kodda arar. Eski projede `--baseline` bugünkü sayıyı kaydeder: sonra yalnız yeni ihlal hata sayılır. */
function check() {
  const baseline = flag('baseline')
  const force = flag('force')
  const dirs = args.length ? args : ['src', 'app', 'components', 'pages'].filter((d) => existsSync(join(cwd, d)))
  if (!dirs.length) fail('Denetlenecek klasörü yaz: npx avlu-kit check arayuz')
  const files = []
  const walk = (p) => {
    if (statSync(p).isFile()) { if (/\.[jt]sx$/.test(p)) files.push(p); return }
    for (const e of readdirSync(p, { withFileTypes: true })) if (!e.name.startsWith('.') && !SKIP.has(e.name)) walk(join(p, e.name))
  }
  for (const d of dirs) {
    if (!existsSync(resolve(cwd, d))) fail(`Klasör yok: ${d}`)
    walk(resolve(cwd, d))
  }
  const store = join(cwd, 'avlu-check.json')
  const known = existsSync(store) ? JSON.parse(read(store)) : null
  const scanned = new Set()
  const found = {}
  for (const file of new Set(files)) {
    const name = relative(cwd, file).split(sep).join('/')
    scanned.add(name)
    for (const f of scan(read(file))) ((found[name] ??= {})[f.rule] ??= []).push(f)
  }
  const extra = Object.entries(found).flatMap(([name, rules]) => Object.entries(rules).filter(([rule, list]) => list.length > (known?.[name]?.[rule] ?? 0)).map(([rule, list]) => ({ name, rule, list })))
  if (baseline) {
    if (known && extra.length && !force) fail(`Kayıt yalnız azalır. Yeni ihlal var: ${extra.map((e) => `${e.name} (${e.rule})`).join(', ')}\nYine de kaydetmek için: npx avlu-kit check --baseline --force`)
    const rest = Object.fromEntries(Object.entries(known ?? {}).filter(([name]) => !scanned.has(name) && existsSync(join(cwd, name))))
    const next = { ...rest, ...Object.fromEntries(Object.entries(found).map(([name, rules]) => [name, Object.fromEntries(Object.entries(rules).map(([rule, list]) => [rule, list.length]))])) }
    writeFileSync(store, `${JSON.stringify(Object.fromEntries(Object.entries(next).sort(([a], [b]) => (a < b ? -1 : 1))), null, 2)}\n`)
    say('✓ Bugünkü durum avlu-check.json dosyasına yazıldı. Bundan sonra yalnız yeni ihlal hata sayılır.')
    return
  }
  for (const { name, list } of extra) for (const f of list) say(`${name}:${f.line}  ${f.say}\n    ${f.text}`)
  if (extra.length) {
    say(`\n${extra.reduce((n, e) => n + e.list.length, 0)} ihlal. Bilerek yapıldıysa üst satıra yaz: // avlu-izin: nedeni`)
    process.exitCode = 1
    return
  }
  const waiting = Object.values(found).flatMap(Object.values).reduce((n, l) => n + l.length, 0)
  say(`✓ ${scanned.size} dosya kurallara uyuyor${waiting ? ` (önceden kayıtlı ${waiting} ihlal bekliyor)` : ''}`)
}

/** Uygulama ekranı mı: dosyada ya da onun projeden aldığı parçalarda AppShell veya PageHeader var mı? Rota dosyası çoğu zaman tek satırdır. */
function isApp(file, depth = 0, seen = new Set()) {
  if (seen.has(file)) return false
  seen.add(file)
  const text = read(file)
  if (/<(?:AppShell|PageHeader)\b/.test(text)) return true
  if (depth === 3) return false
  return [...text.matchAll(/from\s+['"]((?:\.{1,2}|@)\/[^'"]+)['"]/g)].some(([, from]) => {
    const bases = from.startsWith('@/') ? [join(cwd, from.slice(2)), join(cwd, 'src', from.slice(2))] : [resolve(dirname(file), from)]
    const found = bases.flatMap((b) => ['', '.tsx', '.jsx', '/index.tsx', '/index.jsx'].map((x) => b + x)).find((f) => /\.[jt]sx$/.test(f) && existsSync(f))
    return found !== undefined && isApp(found, depth + 1, seen)
  })
}

/** Projedeki sayfaları bulur: Next.js (app ve pages), Astro. Diğerlerinde yalnız "/" yazılır, gerisini kullanıcı ekler. */
function findPages() {
  const root = ['app', 'src/app', 'src/pages', 'pages'].find((d) => existsSync(join(cwd, d)) && readdirSync(join(cwd, d), { recursive: true }).some((f) => /(?:^|[\\/])page\.[jt]sx$|\.astro$|^index\.[jt]sx$/.test(f)))
  if (!root) return [{ path: '/', name: 'Ana sayfa', app: false }]
  const appRouter = /(^|\/)app$/.test(root)
  const files = readdirSync(join(cwd, root), { recursive: true }).map((f) => f.split(sep).join('/')).filter((f) => (appRouter ? /(?:^|\/)page\.[jt]sx$/.test(f) : /\.(?:astro|[jt]sx)$/.test(f) && !/(?:^|\/)(?:_|api\/|404|500)/.test(f)))
  const pages = files.map((f) => {
    const parts = f.replace(/\.[^.]+$/, '').split('/')
    if (appRouter || parts.at(-1) === 'index') parts.pop()
    if (parts.some((p) => /^[@(]\.|^@/.test(p))) return null // paralel ve araya giren rotalar kendi başına sayfa değildir
    const path = '/' + parts.filter((p) => !/^\(.*\)$/.test(p)).join('/')
    const layouts = appRouter ? parts.flatMap((_, i) => ['tsx', 'jsx'].map((x) => join(cwd, root, ...parts.slice(0, i + 1), `layout.${x}`))).filter(existsSync) : []
    return { path, name: path === '/' ? 'Ana sayfa' : path.slice(1), app: [join(cwd, root, f), ...layouts].some((x) => isApp(x)) }
  }).filter(Boolean)
  return pages.sort((a, b) => (a.path < b.path ? -1 : 1))
}

/** Kurulan site için görünüm ve yapı testleri. Var olan dosyaya dokunmaz. */
function test() {
  const pkg = existsSync(join(cwd, 'package.json')) ? JSON.parse(read(join(cwd, 'package.json'))) : fail('package.json bulunamadı. Komutu projenin kökünde çalıştır.')
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }
  const config = ['ts', 'mts', 'js', 'mjs', 'cjs'].map((x) => join(cwd, `playwright.config.${x}`)).find(existsSync)
  const dir = (config && /testDir:\s*['"]([^'"]+)['"]/.exec(read(config))?.[1]) || 'tests'
  const file = join(cwd, dir, 'avlu.spec.ts')
  if (existsSync(file)) say(`– ${relative(cwd, file)} var, dokunulmadı`)
  else {
    const pages = findPages()
    const line = (p) => `{ name: '${p.name}', path: '${p.path}'${p.app ? ', app: true' : ''} },`
    const fixed = pages.filter((p) => !p.path.includes('['))
    const dynamic = pages.filter((p) => p.path.includes('['))
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, `import { siteTests } from 'avlu-kit/test'

/** Görünüm ve yapı denetimi. Yeni sayfa ekleyince buraya da yaz. Neyin denetlendiği: .claude/avlu/test.md */
siteTests({
  // Koyu tema yoksa: themes: ['light']. Bilerek yapılan bir şey varsa: skip: { kaydirma: 'harita kendi içinde kayar' }
  pages: [
${fixed.map((p) => `    ${line(p)}`).join('\n')}${dynamic.length ? `\n    // Adresinde kayıt numarası olan sayfalar: gerçek bir örnek adres yazıp açıklamayı kaldır.\n${dynamic.map((p) => `    // ${line(p)}`).join('\n')}` : ''}
  ],
})
`)
    say(`✓ ${relative(cwd, file)} (${fixed.length} sayfa${dynamic.length ? `, ${dynamic.length} sayfa örnek adres bekliyor` : ''})`)
  }
  if (config) say(`– ${relative(cwd, config)} var, dokunulmadı`)
  else {
    const [command, port] = deps.next ? ['npm run build && npx next start --port 3123', 3123] : deps.vite || deps.astro ? [`npm run build && npx ${deps.astro ? 'astro' : 'vite'} preview --port 4173`, 4173] : ['npm start', 3000]
    writeFileSync(join(cwd, 'playwright.config.ts'), `import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '${dir}',
  fullyParallel: true,
  use: { baseURL: 'http://localhost:${port}', locale: 'tr-TR' },
  // Yayınlanacak derleme sınanır; geliştirme sunucusu yavaştır ve ilk açılışta içeriği kaydırır.
  webServer: { command: '${command}', url: 'http://localhost:${port}', reuseExistingServer: !process.env.CI, timeout: 180_000 },
})
`)
    say('✓ playwright.config.ts')
  }
  const missing = ['@playwright/test', '@axe-core/playwright'].filter((d) => !deps[d])
  if (missing.length) say(`\nTestler iki geliştirme paketi ister:\n  npm i -D ${missing.join(' ')}\n  npx playwright install chromium`)
  say(`\nÇalıştır: npx playwright test ${relative(cwd, file)}`)
  say("Sitenin kendi akışlarını da sınamak için Claude'a \"testleri yaz\" de; avlu-write-tests skill'i devreye girer.")
}

const help = `avlu: React ve Tailwind CSS için tasarım kiti

  npx avlu-kit init [--css <dosya>]           Stilleri, skill'leri ve kuralları projeye bağlar. Güncelleme sonrası yeniden çalıştır.
  npx avlu-kit list                           Bölümleri ve örnek sayfaları listeler
  npx avlu-kit add <ad…> [--dir <klasör>]     Bölümü projeye kopyalar. Var olan dosyaya dokunmaz; ezmek için --force
  npx avlu-kit check [klasör…]                Tasarım kurallarını kodda arar. Eski projede önce --baseline ile bugünkü durumu kaydet
  npx avlu-kit test                           Siteye görünüm ve yapı testlerini yazar (Playwright). Var olan dosyaya dokunmaz`

if (command === 'init') init()
else if (command === 'add') add()
else if (command === 'list') list()
else if (command === 'check') check()
else if (command === 'test') test()
else if (!command || command === 'help' || command === '--help') say(help)
else fail(`Bilinmeyen komut: ${command}\n\n${help}`)
