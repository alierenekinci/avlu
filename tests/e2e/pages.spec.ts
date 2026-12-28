import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = ['katalog', 'urun', 'yazilim', 'fiyat', 'panel']
const widths = [360, 390, 768, 1024, 1280, 1920]

for (const page of pages) {
  test(`${page}: hiçbir genişlikte yana taşmaz, konsol temiz`, async ({ browser }) => {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: 844 }, hasTouch: width < 800, isMobile: width < 800 })
      const p = await context.newPage()
      const errors: string[] = []
      p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
      p.on('pageerror', (e) => errors.push(e.message))
      await p.goto(`/?sayfa=${page}&yalin`)
      await p.locator('h1').first().waitFor()
      expect(await p.evaluate(() => document.documentElement.scrollWidth), `${width} px`).toBeLessThanOrEqual(width)
      expect(errors).toEqual([])
      await context.close()
    }
  })

  for (const theme of ['light', 'dark']) {
    for (const width of [390, 1280]) {
      test(`${page}: axe temiz (${theme}, ${width})`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' })
        const p = await context.newPage()
        if (theme === 'dark') await p.addInitScript(() => localStorage.setItem('avlu:theme', 'dark'))
        await p.goto(`/?sayfa=${page}&yalin`)
        await p.locator('h1').first().waitFor()
        const { violations } = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
        expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ') + ' ' + (n.any[0]?.message ?? '')).join(' | ')}`)).toEqual([])
        await context.close()
      })
    }
  }
}

test('dokunmatikte düğmeler en az 44 px', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const p = await context.newPage()
  for (const page of pages) {
    await p.goto(`/?sayfa=${page}&yalin`)
    await p.locator('h1').first().waitFor()
    const small = await p.evaluate(() => [...document.querySelectorAll('button, [role=tab], input:not([type=radio]):not([type=checkbox]), select')]
      .filter((e) => (e as HTMLElement).checkVisibility() && !e.closest('p, dt, label, figure, [data-index]')) // [data-index]: RangeSlider'ın gizli alanı; dokunulan şerit 44 px
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height < 43.5 })
      .map((e) => `${e.textContent?.slice(0, 30) || e.getAttribute('aria-label')} ${Math.round(e.getBoundingClientRect().height)}`))
    expect(small, page).toEqual([])
  }
  await context.close()
})
