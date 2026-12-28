import { expect, test, type BrowserContext, type BrowserContextOptions, type Page } from '@playwright/test'
import { measure, type CheckId, type Finding } from './measure.ts'

export interface Size {
  width: number
  height: number
  touch?: boolean
}

/** Gerçek cihazlar ve Windows'ta %125-150 ölçekli dizüstüler. En çok kaçırılan bozulmalar 1024-1280 arasında çıkar. */
export const SIZES: Record<string, Size> = {
  'katlanır telefon': { width: 344, height: 882, touch: true },
  'küçük telefon': { width: 360, height: 740, touch: true },
  telefon: { width: 390, height: 844, touch: true },
  'büyük telefon': { width: 412, height: 915, touch: true },
  'yatay telefon': { width: 852, height: 393, touch: true },
  tablet: { width: 744, height: 1133, touch: true },
  'yatay tablet': { width: 1024, height: 768, touch: true },
  'dizüstü %125': { width: 1152, height: 720 },
  'dizüstü %150': { width: 1280, height: 720 },
  dizüstü: { width: 1440, height: 900 },
  masaüstü: { width: 1920, height: 1080 },
}

/** Tarayıcı içinde ölçülmeyen, testin kendisinin yaptığı denetimler */
export type SiteCheckId = CheckId | 'erisim' | 'konsol' | 'dis-istek' | 'uzun-metin' | 'kayma' | 'odak' | 'pencere' | 'sayfa-basligi' | 'ayni-yer'

/** Atlanan denetim ve nedeni. Nedeni yazmak zorunludur. */
export type Skip = Partial<Record<SiteCheckId, string>>

export interface SitePage {
  /** Testin adında görünür: "Siparişler" */
  name: string
  path: string
  /** Uygulama ekranı mı? Ekran sırası ve başlığın yeri de denetlenir */
  app?: boolean
  /** Sayfa hazır olunca görünen öğe. Verilmezse `h1` */
  ready?: string
  /** Denetimden önce yapılacaklar: giriş, sekme açma, süzgeç seçme */
  prepare?: (page: Page) => Promise<unknown>
  skip?: Skip
}

export interface SiteOptions {
  pages: SitePage[]
  sizes?: Record<string, Size>
  /** Sitenin koyu teması yoksa `['light']` */
  themes?: ('light' | 'dark')[]
  /** Bütün sayfalarda atlananlar */
  skip?: Skip
  /** Projenin kendi renk değişkenleri: `['--marka-sari']` */
  colors?: string[]
  /** Aynı sitedeki bağlantılar tek tek açılıp denetlensin mi. Varsayılan: evet */
  links?: boolean
  /** Ekran görüntüsünü öncekiyle karşılaştırır. İlk çalıştırmada `--update-snapshots` ile kaydet */
  screenshots?: boolean
}

export const FIT: CheckId[] = ['tasma', 'ekran-disi', 'kesik-metin', 'ust-uste', 'dokunma', 'yazi-boyu', 'giris-alani', 'izin']
export const LOOK: CheckId[] = ['yazi-olcegi', 'kose', 'renk', 'satir', 'kaydirma']
export const STRUCTURE: CheckId[] = ['baslik', 'bolge', 'belge', 'tek-dugme', 'etkin-menu', 'kart', 'ekran-sirasi', 'hiza', 'baglanti', 'gorsel', 'sinif']

/** Açık sayfayı olduğu hâliyle ölçer. Kendi testinde bir pencere, süzgeç ya da hata durumu açıkken çağır. */
export async function audit(page: Page, { checks = [...FIT, ...LOOK, ...STRUCTURE], app = false, limit = 6, colors = [] }: { checks?: CheckId[]; app?: boolean; limit?: number; colors?: string[] } = {}): Promise<Finding[]> {
  const touch = await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches)
  return page.evaluate(measure, { checks, app, limit, colors, touch })
}

/** Bulgu varsa testi düşürür ve hepsini yazar: `await expectClean(page)`. */
export async function expectClean(page: Page, options?: Parameters<typeof audit>[1]) {
  report((await audit(page, options)).map((f) => ({ ...f, at: '' })))
}

type Located = Finding & { at: string }

/** Aynı bulgu birçok genişlikte çıkar; tek satırda toplanır. */
function report(findings: Located[]) {
  const lines = new Map<string, Set<string>>()
  for (const f of findings) {
    const key = `[${f.check}] ${f.where}: ${f.say}`
    lines.set(key, (lines.get(key) ?? new Set()).add(f.at))
  }
  const text = [...lines].map(([line, at]) => `${line}${[...at].filter(Boolean).length ? `  (${[...at].join(', ')})` : ''}`).join('\n')
  expect(text, 'avlu denetimi. Bilerek yapıldıysa sayfaya skip ya da öğeye data-avlu-izin="denetim: neden" yaz.').toBe('')
}

const context = (size: Size, theme: 'light' | 'dark' = 'light'): BrowserContextOptions => ({
  viewport: { width: size.width, height: size.height },
  hasTouch: size.touch ?? false,
  isMobile: size.touch ?? false,
  colorScheme: theme,
  // Kaydırınca beliren içerik de ölçülsün; hareketin kendisi ayrı denetlenir.
  reducedMotion: 'reduce',
})

async function open(c: BrowserContext, p: SitePage, theme: 'light' | 'dark' = 'light') {
  const page = await c.newPage()
  await page.addInitScript((t) => { try { localStorage.setItem('avlu:appearance', JSON.stringify({ theme: t })) } catch { /* depolama kapalı olabilir */ } }, theme)
  await page.goto(p.path)
  await page.locator(p.ready ?? 'h1').first().waitFor()
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {}) // canlı bağlantı tutan sayfa hiç sessizleşmez
  await p.prepare?.(page)
  await page.evaluate(async (dark) => {
    document.documentElement.classList.toggle('dark', dark)
    await document.fonts.ready
    await Promise.race([Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity && a.timeline instanceof DocumentTimeline).map((a) => a.finished.catch(() => {}))), new Promise((done) => setTimeout(done, 1500))])
  }, theme === 'dark')
  return page
}

/** Telefonu çevirmek ya da pencereyi daraltmak gibi: sayfa yeniden yüklenmez, düzen uyum sağlar. */
async function resize(page: Page, size: Size) {
  await page.setViewportSize({ width: size.width, height: size.height })
  await page.evaluate(() => new Promise((done) => { window.scrollTo(0, 0); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 80))) }))
}

/** Kullanıcı verisi gibi duran her yere uzun metin yazar; `null` eski hâline döndürür. Düğme, sekme, rozet ve sayılara dokunmaz: onlar sabit kümedir. */
function stress(extra: string | null) {
  const store = window as unknown as { avluTexts?: [Node, string][] }
  for (const [node, text] of store.avluTexts ?? []) node.nodeValue = text
  store.avluTexts = []
  if (extra === null) return
  const main = document.querySelector('main') ?? document.body
  for (const el of main.querySelectorAll<HTMLElement>('h1, h2, h3, p, td, li, dd, span, li a, td a')) {
    const node = el.childNodes.length === 1 && el.firstChild!.nodeType === 3 ? el.firstChild! : null
    const text = node?.nodeValue?.trim() ?? ''
    // Sayı, tarih ve ölçüyle başlayan yazı uzamaz; daralmayacağı söylenmiş (shrink-0) yazı da sabit bir durum adıdır.
    if (!node || text.length < 2 || !/^\p{L}{2}/u.test(text)) continue
    if (el.closest('button, [role=tab], [role=tablist], [role=grid], label, summary, nav, svg, figure, kbd, code, [aria-hidden=true], [role=status], [role=slider], [role=img]')) continue
    const s = getComputedStyle(el)
    if (el.localName === 'span' && (s.flexShrink === '0' || s.whiteSpace === 'nowrap') && s.textOverflow !== 'ellipsis') continue
    const chip = parseFloat(s.borderTopLeftRadius) > 8 || (el.parentElement && parseFloat(getComputedStyle(el.parentElement).borderTopLeftRadius) >= el.parentElement.offsetHeight / 2 && el.parentElement.offsetHeight < 40)
    if (chip || el.offsetWidth <= 1) continue
    store.avluTexts.push([node, node.nodeValue!])
    node.nodeValue = `${text} ${extra}`
  }
}

/**
 * Kurulan sitenin görünüm ve yapı testleri. Sayfa listesini ver, gerisini kit yazar:
 *   siteTests({ pages: [{ name: 'Ana sayfa', path: '/' }, { name: 'Siparişler', path: '/siparisler', app: true }] })
 */
export function siteTests({ pages, sizes = SIZES, themes = ['light', 'dark'], skip = {}, colors = [], links = true, screenshots = false }: SiteOptions) {
  for (const s of [skip, ...pages.map((p) => p.skip ?? {})]) for (const [id, reason] of Object.entries(s)) if (!reason?.trim()) throw new Error(`“${id}” denetimi atlanmış ama nedeni yazılmamış.`)
  const off = (p: SitePage) => ({ ...skip, ...p.skip })
  const keep = <T extends string>(p: SitePage, ids: T[]) => ids.filter((id) => !(id in off(p)))
  const wide = sizes['dizüstü %150'] ?? Object.values(sizes).find((s) => !s.touch) ?? { width: 1280, height: 720 }
  const small = sizes.telefon ?? Object.values(sizes).find((s) => s.touch) ?? { width: 390, height: 844, touch: true }
  const checked = new Map<string, Promise<number>>()

  for (const p of pages) {
    const run = (page: Page, checks: CheckId[]) => audit(page, { checks: keep(p, checks), app: p.app ?? false, colors })

    test.describe(p.name, () => {
      test('görünüm: her cihazda sığar, kesilmez, örtülmez', async ({ browser }) => {
        test.setTimeout(120_000)
        const all: Located[] = []
        for (const touch of [true, false]) {
          const group = Object.entries(sizes).filter(([, s]) => (s.touch ?? false) === touch)
          if (group.length === 0) continue
          const c = await browser.newContext(context(group[0]![1]))
          const page = await open(c, p)
          for (const [name, size] of group) {
            await resize(page, size)
            all.push(...(await run(page, FIT)).map((f) => ({ ...f, at: `${name} ${size.width}` })))
          }
          await c.close()
        }
        report(all)
      })

      for (const theme of themes) {
        test(`ölçek, renk ve kontrast (${theme === 'dark' ? 'koyu' : 'açık'})`, async ({ browser }) => {
          const all: Located[] = []
          for (const size of [small, wide]) {
            const c = await browser.newContext(context(size, theme))
            const page = await open(c, p, theme)
            const at = String(size.width)
            all.push(...(await run(page, theme === 'dark' ? [...LOOK, 'koyu'] : LOOK)).map((f) => ({ ...f, at })))
            if (!('erisim' in off(p))) {
              const { default: AxeBuilder } = await import('@axe-core/playwright')
              // Son kural axe'de deneysel sayılır ama WCAG 2.5.3'tür: ekranda "Koyu" yazıp "Tema" okunan düğmeyi yalnız o bulur.
              const { violations } = await new AxeBuilder({ page }).options({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, rules: { 'label-content-name-mismatch': { enabled: true } } }).analyze()
              for (const v of violations) for (const n of v.nodes.slice(0, 4)) all.push({ check: 'erisim', where: n.target.join(' '), say: `${v.id}: ${n.any[0]?.message ?? v.help}`, at })
            }
            await c.close()
          }
          report(all)
        })
      }

      test('yapı: başlıklar, bölgeler, tek ana eylem, bağlantılar', async ({ browser }) => {
        const c = await browser.newContext(context(wide))
        const all: Located[] = []
        c.on('weberror', (e) => all.push({ check: 'konsol', where: 'sayfa', say: e.error().message, at: '' }))
        // "Failed to load resource" hangi dosya olduğunu söylemez; adres konumda yazar.
        c.on('console', (m) => { if (m.type() === 'error') all.push({ check: 'konsol', where: 'sayfa', say: `${m.text().slice(0, 300)}${m.text().startsWith('Failed to load') ? ` ${m.location().url}` : ''}`, at: '' }) })
        const outside = new Map<string, string>()
        c.on('request', (r) => {
          const kind = { script: 'betik', stylesheet: 'stil', font: 'yazı fontu' }[r.resourceType()]
          const from = r.frame().url()
          if (kind && r.frame().parentFrame() === null && from.startsWith('http') && new URL(r.url()).origin !== new URL(from).origin && r.url().startsWith('http')) outside.set(`${new URL(r.url()).host} (${kind})`, kind)
        })
        const page = await open(c, p)
        if (!('dis-istek' in off(p))) for (const [host, kind] of outside) all.push({ check: 'dis-istek', where: host, say: `Ziyaretçi izin vermeden başka adresten ${kind} yükleniyor. Kendi sunucundan ver; ölçüm betiğiyse izin gelince yükle.`, at: '' })
        all.push(...(await run(page, STRUCTURE)).map((f) => ({ ...f, at: '' })))
        if (links && !('baglanti' in off(p))) {
          const urls = await page.evaluate(() => [...new Set([...document.querySelectorAll<HTMLAnchorElement>('a[href]')].filter((a) => a.origin === location.origin && !a.hasAttribute('download')).map((a) => a.href.split('#')[0]!))])
          for (const url of urls.slice(0, 60)) {
            if (!checked.has(url)) checked.set(url, page.request.get(url).then((r) => r.status(), () => 0))
            const status = await checked.get(url)!
            if (status >= 400 || status === 0) all.push({ check: 'baglanti', where: new URL(url).pathname, say: status ? `${status} dönüyor.` : 'Açılmıyor.', at: '' })
          }
        }
        report('konsol' in off(p) ? all.filter((f) => f.check !== 'konsol') : all)
        await c.close()
      })

      test('uzun metin ve büyük yazı düzeni bozmaz', async ({ browser }) => {
        test.skip('uzun-metin' in off(p), off(p)['uzun-metin'])
        const all: Located[] = []
        for (const size of [small, wide]) {
          const c = await browser.newContext(context(size))
          const page = await open(c, p)
          for (const [kind, extra] of [['uzun metin', 've arkasından gelen, satıra sığmayacak kadar uzun yazılmış bir açıklama daha'], ['boşluksuz metin', 'ÇokUzunVeBoşluksuzYazılmışBirMüşteriYaDaDosyaAdı_2026']] as const) {
            await page.evaluate(stress, extra)
            all.push(...(await run(page, ['tasma', 'ekran-disi', 'ust-uste'])).map((f) => ({ ...f, at: `${kind}, ${size.width}` })))
          }
          await page.evaluate(stress, null)
          await page.evaluate(() => { document.documentElement.dataset.textSize = 'large' })
          all.push(...(await run(page, ['tasma', 'ekran-disi', 'ust-uste', 'kesik-metin'])).map((f) => ({ ...f, at: `büyük yazı, ${size.width}` })))
          await c.close()
        }
        report(all)
      })

      test('klavye: odak görünür, pencere kapanınca geri döner', async ({ browser }) => {
        const c = await browser.newContext(context(wide))
        const page = await open(c, p)
        const all: Located[] = []
        const add = (check: SiteCheckId, where: string, say: string) => { if (!(check in off(p))) all.push({ check, where, say, at: '' }) }
        await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); window.scrollTo(0, 0) })
        for (let i = 0; i < 40; i++) {
          await page.keyboard.press('Tab')
          const stop = await page.evaluate(() => {
            const e = document.activeElement as HTMLElement | null
            if (!e || e === document.body) return null
            const r = e.getBoundingClientRect()
            const ring = (el: Element | null, pseudo?: string) => { if (!el) return false; const s = getComputedStyle(el, pseudo); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 }
            const parents = [e, e.parentElement, e.parentElement?.parentElement, e.closest('label')].filter((x) => x != null)
            const box = r.width > 1 ? r : (e.closest('label') ?? e.parentElement!).getBoundingClientRect()
            return {
              where: `${e.getAttribute('role') ?? e.localName} “${(e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 40)}”`,
              ring: parents.some((x) => ring(x)) || ring(e, '::after') || ring(e, '::before') || getComputedStyle(e).boxShadow !== 'none',
              seen: e.hasAttribute('data-base-ui-focus-guard') || (box.width > 1 && box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth),
              guard: e.hasAttribute('data-base-ui-focus-guard'),
            }
          })
          if (!stop) break
          if (stop.guard) continue
          if (!stop.seen) add('odak', stop.where, 'Klavyeyle gelinince ekranda görünmüyor.')
          else if (!stop.ring) add('odak', stop.where, 'Klavyeyle gelinince odak çizgisi görünmüyor. outline-none yazıldıysa yerine focus-visible: biçimi koy.')
        }
        const triggers = page.locator('[aria-haspopup=dialog]:visible:enabled')
        for (let i = 0; i < Math.min(6, await triggers.count()); i++) {
          const trigger = triggers.nth(i)
          const name = `düğme “${((await trigger.getAttribute('aria-label')) ?? (await trigger.textContent()) ?? '').trim().slice(0, 40)}”`
          await trigger.focus()
          await page.keyboard.press('Enter')
          const dialog = page.locator('[role=dialog]:visible, [role=alertdialog]:visible').last()
          if (!(await dialog.waitFor({ timeout: 2000 }).then(() => true, () => false))) { add('pencere', name, 'Enter ile açılmıyor.'); continue }
          await page.waitForTimeout(50)
          if (!(await dialog.evaluate((d) => d.contains(document.activeElement)))) add('pencere', name, 'Pencere açılınca odak içine geçmiyor.')
          await page.keyboard.press('Escape')
          if (!(await dialog.waitFor({ state: 'hidden', timeout: 2000 }).then(() => true, () => false))) { add('pencere', name, 'Esc ile kapanmıyor.'); break }
          if (!(await trigger.evaluate((t) => t === document.activeElement || t.contains(document.activeElement)))) add('pencere', name, 'Kapanınca odak açan düğmeye dönmüyor.')
        }
        report(all)
        await c.close()
      })

      test('açılış: içerik kaymaz, hareket kapalıyken her şey görünür', async ({ browser }) => {
        const all: Located[] = []
        for (const size of [small, wide]) {
          const c = await browser.newContext({ ...context(size), reducedMotion: 'no-preference' })
          await c.addInitScript(() => {
            const w = window as unknown as { avluShift: { total: number; worst: string } }
            w.avluShift = { total: 0, worst: '' }
            let top = 0
            new PerformanceObserver((list) => {
              for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean; sources?: { node?: Element | null }[] })[]) {
                if (e.hadRecentInput) continue
                w.avluShift.total += e.value
                if (e.value > top) { top = e.value; const n = e.sources?.[0]?.node; w.avluShift.worst = n ? `${n.localName ?? ''} “${(n.textContent ?? '').trim().slice(0, 40)}”` : '' }
              }
            }).observe({ type: 'layout-shift', buffered: true })
          })
          const page = await open(c, p)
          await page.waitForTimeout(400)
          const shift = await page.evaluate(() => (window as unknown as { avluShift: { total: number; worst: string } }).avluShift)
          if (shift.total > 0.1 && !('kayma' in off(p))) all.push({ check: 'kayma', where: shift.worst || 'sayfa', say: `Açılırken içerik kayıyor (${shift.total.toFixed(2)}; en çok 0.10). İskeletin boyu gelen içerikle aynı olmalı, görsele width ve height yaz.`, at: String(size.width) })
          await page.emulateMedia({ reducedMotion: 'reduce' })
          await page.waitForTimeout(100)
          all.push(...(await run(page, ['gizli-icerik', 'sonsuz-hareket'])).map((f) => ({ ...f, at: String(size.width) })))
          await c.close()
        }
        report(all)
      })

      if (screenshots) {
        for (const theme of themes) for (const [name, size] of [['telefon', small], ['masaustu', wide]] as const) {
          test(`ekran görüntüsü (${theme === 'dark' ? 'koyu' : 'açık'}, ${name})`, async ({ browser }) => {
            const c = await browser.newContext(context(size, theme))
            const page = await open(c, p, theme)
            await expect(page).toHaveScreenshot(`${p.name}-${name}-${theme}.png`, { fullPage: true, animations: 'disabled', maxDiffPixelRatio: 0.01 })
            await c.close()
          })
        }
      }
    })
  }

  test('sayfalar birbiriyle tutarlı: ayrı başlık, aynı yerleşim', async ({ browser }) => {
    test.setTimeout(120_000)
    const all: Located[] = []
    const titles = new Map<string, string>()
    for (const size of [wide, { width: 1024, height: 768 }]) {
      const c = await browser.newContext(context(size))
      const places: { name: string; title: number; menu: number | null }[] = []
      for (const p of pages) {
        const page = await open(c, p)
        const title = await page.title()
        if (size === wide && !('sayfa-basligi' in off(p))) {
          if (titles.has(title)) all.push({ check: 'sayfa-basligi', where: p.name, say: `Sekme başlığı “${titles.get(title)}” ile aynı: “${title}”. Geçmişte ve sekmelerde ayırt edilemez.`, at: '' })
          else titles.set(title, p.name)
        }
        if (p.app && !('ayni-yer' in off(p))) {
          places.push({ name: p.name, ...(await page.evaluate(() => {
            const h1 = [...document.querySelectorAll('main h1')].find((e) => e.checkVisibility())
            const menu = [...document.querySelectorAll('nav [aria-current=page]')].find((e) => e.checkVisibility() && !e.closest('main'))?.closest('nav')
            return { title: Math.round(h1?.getBoundingClientRect().left ?? -1), menu: menu ? Math.round(menu.getBoundingClientRect().top) : null }
          })) })
        }
        await page.close()
      }
      const first = places[0]
      for (const x of places.slice(1)) {
        if (Math.abs(x.title - first!.title) > 1) all.push({ check: 'ayni-yer', where: x.name, say: `Ekran başlığı “${first!.name}” ekranına göre ${Math.abs(x.title - first!.title)} px yatay kaymış. Genişliği AppShell versin.`, at: String(size.width) })
        if (x.menu !== null && first!.menu !== null && Math.abs(x.menu - first!.menu) > 1) all.push({ check: 'ayni-yer', where: x.name, say: `Menü “${first!.name}” ekranına göre ${Math.abs(x.menu - first!.menu)} px dikey kaymış.`, at: String(size.width) })
      }
      await c.close()
    }
    report(all)
  })
}
