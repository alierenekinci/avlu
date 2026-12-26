#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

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

Bu proje arayüzde avlu kitini kullanır. Arayüz yazmadan önce \`.claude/avlu/tasarim.md\` dosyasını oku.

- Bileşenler \`avlu-kit\` paketinden gelir; düğme, alan, pencere ve tabloyu yeniden yazma.
- Hazır bölümler: \`npx avlu-kit list\`, eklemek için \`npx avlu-kit add <ad>\`. Kopyalanan dosyalar projenindir, değiştirilebilir.
- Renk ve yazı boyutu yalnız token'lardan (\`text-ink-2\`, \`text-title-1\`). \`text-[13px]\` ve \`bg-gray-100\` yazma.
- Yeni sayfa için \`avlu-build-page\`, denetim için \`avlu-design-review\` skill'ini kullan.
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

Bölümleri görmek için: npx avlu-kit list`)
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

const help = `avlu: React ve Tailwind CSS için tasarım kiti

  npx avlu-kit init [--css <dosya>]           Stilleri, skill'leri ve kuralları projeye bağlar. Güncelleme sonrası yeniden çalıştır.
  npx avlu-kit list                           Bölümleri ve örnek sayfaları listeler
  npx avlu-kit add <ad…> [--dir <klasör>]     Bölümü projeye kopyalar. Var olan dosyaya dokunmaz; ezmek için --force`

if (command === 'init') init()
else if (command === 'add') add()
else if (command === 'list') list()
else if (!command || command === 'help' || command === '--help') say(help)
else fail(`Bilinmeyen komut: ${command}\n\n${help}`)
