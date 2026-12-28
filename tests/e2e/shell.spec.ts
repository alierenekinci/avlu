import { expect, test, type Page } from '@playwright/test'

/** Uygulama iskeleti: menü kademeleri, yan panel, kısayol, bildirim, hesap, tur. */
const open = async (page: Page, key: string, width: number, height = 900) => {
  await page.setViewportSize({ width, height })
  await page.goto(`/?sayfa=${key}&yalin`)
  await page.locator('main h1').first().waitFor()
}
const menu = (page: Page) => page.locator('aside').filter({ has: page.getByRole('navigation', { name: 'Ana menü' }) })
const width = async (page: Page) => Math.round((await menu(page).boundingBox())?.width ?? 0)

test('menü üç kademelidir: çekmece, simge şeridi, tam menü', async ({ page, browser }) => {
  await open(page, 'liste', 390)
  await expect(menu(page)).toBeHidden()
  await page.getByRole('button', { name: 'Menü' }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'Müşteriler' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()

  await page.setViewportSize({ width: 744, height: 1133 })
  expect(await width(page)).toBe(68)
  await expect(menu(page).getByRole('link', { name: 'Siparişler' })).toBeVisible() // simge şeridinde de adı var

  await page.setViewportSize({ width: 1280, height: 720 })
  await expect.poll(() => width(page)).toBe(248)

  const phone = await browser.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true })
  const p = await phone.newPage()
  await open(p, 'liste', 852, 393)
  await expect(menu(p)).toBeHidden() // yatay telefon geniştir ama kısadır
  await phone.close()
})

test('yan panel açılınca menü şeride iner, kapanınca döner, tercih değişmez', async ({ page }) => {
  await open(page, 'panel', 1280)
  expect(await width(page)).toBe(248)
  await page.getByRole('button', { name: 'S-1064', exact: true }).click()
  await expect.poll(() => width(page)).toBe(68)
  await page.getByRole('button', { name: 'Paneli kapat' }).click()
  await expect.poll(() => width(page)).toBe(248)
  expect(await page.evaluate(() => localStorage.getItem('avlu:sidebar'))).toBeNull()
})

test('Ctrl+B menüyü daraltır, hatırlanır; yazı alanındayken çalışmaz', async ({ page }) => {
  await open(page, 'liste', 1280)
  await page.keyboard.press('Control+b')
  await expect.poll(() => width(page)).toBe(68)
  await page.reload()
  await page.locator('main h1').waitFor()
  expect(await width(page)).toBe(68)
  await page.getByRole('searchbox').focus()
  await page.keyboard.press('Control+b')
  await page.waitForTimeout(400)
  expect(await width(page)).toBe(68)
  await page.getByRole('button', { name: 'Kenar çubuğunu genişlet' }).click()
  await expect.poll(() => width(page)).toBe(248)
})

test('bildirimler: okunmamış sayısı adında yazar, okundu sayılınca kalkar', async ({ page }) => {
  await open(page, 'liste', 1280)
  await page.getByRole('button', { name: 'Bildirimler, 2 okunmamış' }).click()
  const list = page.getByRole('dialog', { name: 'Bildirimler' })
  await expect(list.getByRole('button', { name: /S-1062 teslim edildi.*okunmadı/ })).toBeVisible()
  await list.getByRole('button', { name: 'Tümünü okundu say' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Bildirimler', exact: true })).toBeFocused()
})

test('hesap menüsü: plan ve kullanım görünür, Esc odağı geri verir', async ({ page }) => {
  await open(page, 'liste', 1280)
  const trigger = page.getByRole('button', { name: /Ayşe Nur Çınar/ })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const account = page.getByRole('dialog', { name: 'Ayşe Nur Çınar' })
  await expect(account.getByText('ayse@example.com')).toBeVisible()
  await expect(account.getByRole('meter', { name: 'Kullanıcı' })).toHaveAttribute('aria-valuenow', '5')
  await expect(account.getByRole('link').last()).toHaveText('Çıkış yap')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})

test('tur: olmayan adımı atlar, oklarla gezilir, Esc ile biter', async ({ page }) => {
  await open(page, 'katalog', 1280)
  await page.getByRole('button', { name: 'Turu başlat' }).click()
  await expect(page.getByRole('dialog', { name: 'Bildirimler burada' }).getByText('1 / 2')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('dialog', { name: 'Teslim takvimi' })).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('dialog', { name: 'Bildirimler burada' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByText('1 / 2')).toBeHidden()
})

test('sekme şeridi: sığmayan sayfa "Diğer" içine girer, bulunulan sayfa görünür kalır', async ({ page }) => {
  await open(page, 'katalog', 390, 844)
  const tabs = page.getByRole('navigation', { name: 'Sipariş sayfaları' })
  await expect(tabs.getByRole('link', { name: 'Siparişler' })).toBeVisible()
  await tabs.getByRole('button', { name: 'Diğer' }).click()
  await expect(page.getByRole('menuitem', { name: 'Fiyat listeleri' })).toBeVisible()
})

test('ayarlar: telefonda önce bölümler, sonra bölüm; arama bütün bölümlerde', async ({ page }) => {
  await open(page, 'ayarlar', 390, 844)
  await expect(page.getByRole('switch')).toHaveCount(0)
  await page.getByRole('button', { name: 'Bildirimler', exact: true }).last().click()
  await expect(page.getByRole('switch', { name: 'Aylık özet' })).toBeVisible()
  await page.getByRole('button', { name: 'Bütün ayarlar' }).click()
  await expect(page.getByRole('switch')).toHaveCount(0)
  await page.getByRole('searchbox', { name: 'Ayarlarda ara' }).fill('sifre')
  await expect(page.getByText('Yeni parola')).toBeVisible()
})
