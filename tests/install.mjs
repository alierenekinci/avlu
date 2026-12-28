/** Paketi `npm pack` ile hazırlar, boş Vite ve Next.js projelerine kurar; init, add, check ve test komutlarını orada dener. */
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const temp = mkdtempSync(join(tmpdir(), 'avlu-'))
const run = (cwd, command, ...args) => execFileSync(command, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' })
const check = (ok, text) => { if (!ok) throw new Error(text); console.log(`✓ ${text}`) }

run(root, 'npm', 'pack', '--pack-destination', temp, '--silent')
const tarball = join(temp, readdirSync(temp).find((f) => f.endsWith('.tgz')))
const pages = Object.keys(JSON.parse(readFileSync(join(root, 'registry/registry.json'), 'utf8')).pages)
const write = (dir, files) => {
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(dir, name, '..'), { recursive: true })
    writeFileSync(join(dir, name), text)
  }
}
const css = (dir) => readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(dir, f), 'utf8')).join('')

const vite = join(temp, 'vite')
write(vite, {
  'package.json': '{"name":"deneme","private":true,"type":"module"}',
  'index.html': '<div id="root"></div><script type="module" src="/src/main.tsx"></script>',
  'vite.config.js': "import t from '@tailwindcss/vite'\nimport r from '@vitejs/plugin-react'\nexport default { plugins: [r(), t()] }\n",
  'src/index.css': "@import 'tailwindcss';\n\n.benim { color: red }\n",
  'CLAUDE.md': '# Benim kurallarım\n',
  'src/main.tsx': `import './index.css'\nimport { AvluProvider } from 'avlu-kit'\nimport { createRoot } from 'react-dom/client'\n${pages.map((p, i) => `import P${i} from './components/avlu/pages/${p}'`).join('\n')}\ncreateRoot(document.getElementById('root')!).render(<AvluProvider>{[${pages.map((_, i) => `P${i}`)}].map((P, i) => <P key={i} />)}</AvluProvider>)\n`,
  'tsconfig.json': '{"compilerOptions":{"strict":true,"jsx":"react-jsx","module":"esnext","moduleResolution":"bundler","target":"es2022","lib":["es2023","dom","dom.iterable"],"noEmit":true,"skipLibCheck":false,"types":["vite/client"]},"include":["src"]}',
})
run(vite, 'npm', 'i', '--silent', tarball, 'react', 'react-dom', 'lucide-react', 'vite', '@vitejs/plugin-react', 'tailwindcss', '@tailwindcss/vite', 'typescript', '@types/react', '@types/react-dom')
run(vite, 'npx', 'avlu-kit', 'init')
run(vite, 'npx', 'avlu-kit', 'init')
const sheet = readFileSync(join(vite, 'src/index.css'), 'utf8')
check(sheet.split('avlu-kit/styles.css').length === 2 && sheet.includes('.benim'), 'init iki kez çalışınca CSS tek kez değişir, kullanıcının kuralı durur')
const claude = readFileSync(join(vite, 'CLAUDE.md'), 'utf8')
check(claude.startsWith('# Benim kurallarım') && claude.split('avlu:başla').length === 2, 'CLAUDE.md korunur, avlu bölümü tek kez eklenir')
check(readdirSync(join(vite, '.claude/skills')).length === readdirSync(join(root, 'skills')).length && readdirSync(join(vite, '.claude/avlu')).length === readdirSync(join(root, 'rules')).length, 'bütün skill ve kurallar .claude altında')
run(vite, 'npx', 'avlu-kit', 'add', ...pages)
const hero = join(vite, 'src/components/avlu/sections/hero.tsx')
writeFileSync(hero, readFileSync(hero, 'utf8') + '// benim değişikliğim\n')
run(vite, 'npx', 'avlu-kit', 'add', 'hero')
check(readFileSync(hero, 'utf8').includes('benim değişikliğim'), 'add değiştirilmiş dosyayı ezmez')
check(run(vite, 'npx', 'avlu-kit', 'check').includes('kurallara uyuyor'), 'check: kopyalanan sayfalar kurallara uyar')
write(vite, { 'src/eski.tsx': 'export const Eski = () => <p className="text-[13px]">Eski</p>\n' })
const broken = () => { try { execFileSync('npx', ['avlu-kit', 'check'], { cwd: vite, encoding: 'utf8' }); return '' } catch (e) { return e.stdout } }
check(broken().includes('src/eski.tsx:1'), 'check: ihlali dosya ve satırıyla yazar, hata koduyla çıkar')
run(vite, 'npx', 'avlu-kit', 'check', '--baseline')
check(broken() === '', 'check --baseline: önceki ihlal bekler')
writeFileSync(join(vite, 'src/eski.tsx'), 'export const Eski = () => <p className="text-[13px]"><b className="text-[11px]">Eski</b>\n</p>\nexport const Yeni = () => <p className="text-[12px]">Yeni</p>\n')
check(broken().includes('text-[12px]'), 'check: kayıttan sonra eklenen ihlal yakalanır')
run(vite, 'npx', 'tsc')
run(vite, 'npx', 'vite', 'build')
const viteCss = css(join(vite, 'dist'))
check(viteCss.includes('.h-control') && viteCss.includes('.data-highlighted\\:bg-sunken'), 'Vite: derlenir, paket içindeki sınıflar üretilir')

const next = join(temp, 'next')
write(next, {
  'package.json': '{"name":"deneme-next","private":true,"scripts":{"build":"next build"}}',
  'postcss.config.mjs': "export default { plugins: { '@tailwindcss/postcss': {} } }\n",
  'app/globals.css': "@import 'tailwindcss';\n",
  'app/layout.tsx': "import './globals.css'\nimport { appearanceScript, AvluProvider } from 'avlu-kit'\nexport default function Layout({ children }: { children: React.ReactNode }) {\n  return <html lang=\"tr\" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: appearanceScript }} /></head><body><AvluProvider>{children}</AvluProvider></body></html>\n}\n",
  ...Object.fromEntries(pages.map((p) => [`app/${p}/page.tsx`, `import Page from '../../components/avlu/pages/${p}'\nexport const metadata = { title: '${p}', description: 'Kurulum denemesi için örnek sayfa' }\nexport default function Route() { return <Page /> }\n`])),
  'app/page.tsx': "import { Button, buttonVariants, createFormat, Section, SectionHeading } from 'avlu-kit'\nimport Link from 'next/link'\nexport const metadata = { title: 'Ana sayfa', description: 'Kurulum denemesi için örnek sayfa' }\nexport default function Home() {\n  return <main><Section><SectionHeading as=\"h1\" title=\"Merhaba\">{createFormat('tr-TR', 'TRY').money(1250)}</SectionHeading><div className=\"flex gap-3\"><Button render={<Link href=\"/saas\" />}>Örnek</Button><Link href=\"/product\" className={buttonVariants({ variant: 'outline' })}>Ürün</Link></div></Section></main>\n}\n",
  'app/kayit/[id]/page.tsx': "export default function Page() { return <main><h1>Kayıt</h1></main> }\n",
  // Örnek sayfaların birbirine verdiği adresler bu denemede yok; hepsini karşılayan bir sayfa olmazsa bağlantı denetimi haklı olarak düşer.
  'app/[...yol]/page.tsx': "export default function Page() { return <main><h1>Sayfa</h1></main> }\n",
})
run(next, 'npm', 'i', '--silent', tarball, 'react', 'react-dom', 'next', 'lucide-react', 'tailwindcss', '@tailwindcss/postcss', 'typescript', '@types/react', '@types/react-dom', '@types/node')
run(next, 'npx', 'avlu-kit', 'init')
run(next, 'npx', 'avlu-kit', 'add', ...pages)
run(next, 'npx', 'next', 'build')
check(css(join(next, '.next')).includes('.h-control'), 'Next.js: sunucuda çizilerek derlenir')
check(readFileSync(join(next, '.next/server/app/index.html'), 'utf8').includes('avlu:appearance'), 'Next.js: tema betiği sunucuda çizilen <head> içinde')

run(next, 'npx', 'avlu-kit', 'test')
const spec = readFileSync(join(next, 'tests/avlu.spec.ts'), 'utf8')
check(pages.every((p) => spec.includes(`path: '/${p}'`)) && spec.includes("{ name: 'dashboard', path: '/dashboard' }") === false && spec.includes("// { name: 'kayit/[id]'"), 'test: bütün sayfaları bulur, uygulama ekranını ve örnek adres isteyeni ayırır')
writeFileSync(join(next, 'tests/avlu.spec.ts'), `${spec}\n// benim eklediğim\n`)
run(next, 'npx', 'avlu-kit', 'test')
check(readFileSync(join(next, 'tests/avlu.spec.ts'), 'utf8').includes('benim eklediğim'), 'test: var olan dosyaya dokunmaz')
run(next, 'npm', 'i', '--silent', '-D', '@playwright/test', '@axe-core/playwright')
const config = join(next, 'playwright.config.ts')
if (process.env.CHROMIUM_PATH) writeFileSync(config, readFileSync(config, 'utf8').replace('use: {', `use: { launchOptions: { executablePath: '${process.env.CHROMIUM_PATH}' },`))
else run(next, 'npx', 'playwright', 'install', 'chromium')
const site = (...args) => { try { return execFileSync('npx', ['playwright', 'test', '--reporter=line', ...args], { cwd: next, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }) } catch (e) { return `KIRMIZI\n${e.stdout}` } }
// Dosya adıyla çalıştırılır: kullanıcıya söylenen komut budur ve testler pakette tanımlandığı için bir kez hiç test bulmamıştı.
const clean = site('tests/avlu.spec.ts', '-g', 'görünüm|yapı|tutarlı|Ana sayfa')
if (clean.startsWith('KIRMIZI')) console.log(clean)
check(!clean.startsWith('KIRMIZI'), 'test: örnek sayfalar kurulan projede de görünüm ve yapı testinden geçer')
const home = join(next, 'app/page.tsx')
writeFileSync(home, readFileSync(home, 'utf8').replace('<div className="flex gap-3">', '<div className="flex w-[900px] justify-between gap-3 text-title">'))
const spoiled = site('tests/avlu.spec.ts', '-g', 'Ana sayfa.*(görünüm|yapı)')
check(spoiled.startsWith('KIRMIZI') && spoiled.includes('[ekran-disi] a “Ürün”') && spoiled.includes('“text-title” sınıfının CSS karşılığı yok'), 'test: sayfa bozulunca kırmızı olur, nedenini yazar')
console.log(`Tamam: ${temp}`)
