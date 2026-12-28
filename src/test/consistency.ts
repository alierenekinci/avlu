import { test } from '@playwright/test'
import { context, open, report, type Located, type SitePage, type Size, type Skip } from './shared.ts'

/**
 * Bu test bilerek ayrı dosyadadır. Bir test dosyasındaki bütün testler tek bir paket dosyasında tanımlanırsa Playwright onları
 * o dosyanın sayar ve `npx playwright test tests/avlu.spec.ts` "test bulunamadı" der. İki dosyadan gelince saymaz.
 */
export function consistencyTest(pages: SitePage[], off: (p: SitePage) => Skip, wide: Size) {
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
