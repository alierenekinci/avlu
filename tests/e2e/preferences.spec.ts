import { expect, test, type Page } from '@playwright/test'

/** Kullanıcının görünüm tercihleri: <html> üzerine yazılır, hatırlanır, sayfa çizilmeden uygulanır. */
test.use({ viewport: { width: 1280, height: 800 } })
const settings = async (page: Page) => { await page.goto('/?sayfa=ayarlar&yalin'); await page.getByRole('radio', { name: 'Koyu' }).waitFor() }
const html = (page: Page) => page.evaluate(() => ({ dark: document.documentElement.classList.contains('dark'), ...document.documentElement.dataset }))
const css = (page: Page, selector: string, property: string) => page.locator(selector).first().evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), property)

test('tema: varsayılan cihazı izler, seçilen hatırlanır', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await settings(page)
  expect((await html(page)).dark).toBe(true)
  await page.emulateMedia({ colorScheme: 'light' })
  await expect.poll(async () => (await html(page)).dark).toBe(false)
  await page.getByRole('radio', { name: 'Koyu' }).click()
  await expect.poll(async () => (await html(page)).dark).toBe(true)
  await page.reload()
  await expect.poll(async () => (await html(page)).dark).toBe(true)
})

test('tercih sayfa çizilmeden uygulanır: uygulama betiği gelmese de tema doğrudur', async ({ page }) => {
  await settings(page)
  await page.evaluate(() => localStorage.setItem('avlu:appearance', JSON.stringify({ theme: 'dark', accent: 'plum', textSize: 'large', motion: 'reduce' })))
  await page.route('**/*.js', (r) => r.abort())
  await page.goto('/?sayfa=ayarlar&yalin', { waitUntil: 'domcontentloaded' })
  expect(await html(page)).toMatchObject({ dark: true, accent: 'plum', textSize: 'large', motion: 'reduce' })
})

test('yazı boyutu ve vurgu rengi bütün sayfayı değiştirir', async ({ page }) => {
  await settings(page)
  const before = parseFloat(await css(page, 'main p, main span', 'font-size'))
  await page.getByRole('radio', { name: 'Büyük' }).click()
  await expect.poll(async () => parseFloat(await css(page, 'main p, main span', 'font-size'))).toBeGreaterThan(before)
  const accent = await css(page, 'body', '--avlu-accent')
  await page.getByRole('combobox', { name: 'Vurgu rengi' }).click()
  await page.getByRole('option', { name: 'Erik' }).click()
  await expect.poll(() => css(page, 'body', '--avlu-accent')).not.toBe(accent)
})

test('hareketi azalt: cihaz ayarı kapalıyken de bütün geçişler anında biter', async ({ page }) => {
  await settings(page)
  const slowest = () => page.evaluate(() => Math.max(...[...document.querySelectorAll('*')].flatMap((e) => getComputedStyle(e).transitionDuration.split(',').map(parseFloat))))
  expect(await slowest()).toBeGreaterThan(0.1)
  await page.getByRole('switch', { name: 'Hareketi azalt' }).click()
  await expect.poll(slowest).toBeLessThan(0.01)
})

test('kâğıda açık tema basılır, menü ve düğmeler basılmaz', async ({ page }) => {
  await page.goto('/?sayfa=panel&yalin')
  await page.locator('main h1').waitFor()
  await page.evaluate(() => document.documentElement.classList.add('dark'))
  const ground = () => css(page, 'body', 'background-color')
  const dark = await ground()
  await page.emulateMedia({ media: 'print' })
  expect(await ground()).not.toBe(dark)
  await expect(page.getByRole('navigation', { name: 'Ana menü' })).toBeHidden()
  await expect(page.locator('main h1')).toBeVisible()
})
