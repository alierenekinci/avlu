import { expect, test, type Page } from '@playwright/test'

test.use({ viewport: { width: 1366, height: 900 } })
const catalog = (page: Page) => page.goto('/?sayfa=katalog&yalin')

test('arama: Esc ve çarpı temizler, sonuç sayısı değişir', async ({ page }) => {
  await catalog(page)
  const box = page.getByRole('searchbox', { name: 'Müşteri ara' })
  await box.fill('cinar')
  await expect(page.getByText('1 müşteri', { exact: true })).toBeVisible()
  await box.press('Escape')
  await expect(box).toHaveValue('')
  await expect(page.getByText('3 müşteri', { exact: true })).toBeVisible()
  await box.fill('isik')
  await page.getByRole('button', { name: 'Aramayı temizle' }).click()
  await expect(box).toBeFocused()
  await expect(box).toHaveValue('')
})

test('geri al: silinen kayıt aynı yere döner', async ({ page }) => {
  await catalog(page)
  const names = page.locator('#ekran ul li p:first-child')
  await page.locator('#ekran').getByRole('button', { name: 'Işık Kafe işlemleri' }).click()
  await page.getByRole('menuitem', { name: 'Müşteriyi sil' }).click()
  await expect(names).toHaveText(['Şahin Mobilya', 'Çınar Kitabevi'])
  await page.getByRole('button', { name: 'Geri al' }).click()
  await expect(names).toHaveText(['Şahin Mobilya', 'Işık Kafe', 'Çınar Kitabevi'])
  await expect(page.getByRole('button', { name: 'Geri al' })).toBeHidden()
})

test('kod alanı: yapıştırılan kod dağılır, yanlışta kod kalır', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await catalog(page)
  const first = page.getByRole('textbox', { name: 'Doğrulama kodu' })
  await first.focus()
  await page.keyboard.type('654321')
  await expect(page.getByText('Kod yanlış.')).toBeVisible()
  await expect(first).toHaveValue('6')
  await page.evaluate(() => navigator.clipboard.writeText('123456'))
  await first.focus()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.press('ControlOrMeta+v')
  await expect(page.getByRole('textbox', { name: '6 haneden 6.' })).toHaveValue('6')
  await expect(page.getByText('Kod yanlış.')).toBeHidden()
})

test('aralık: iki uç ayrı adla ve birimle söylenir, birbirini geçmez', async ({ page }) => {
  await catalog(page)
  const low = page.getByRole('slider', { name: 'Fiyat aralığı, en az' })
  await low.focus()
  await page.keyboard.press('ArrowRight')
  await expect(low).toHaveAttribute('aria-valuetext', '₺1.100')
  await page.keyboard.press('End')
  await expect(low).toHaveAttribute('aria-valuetext', '₺4.000')
})

test('kopyala: metin panoya gider, sonuç duyurulur', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await catalog(page)
  await page.getByRole('button', { name: 'Bağlantıyı kopyala' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Kopyalandı' })).toBeAttached()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('defter.example.com/musteriler')
})

test('yükleniyor: düğme genişliği değişmez, tekrar basılamaz', async ({ page }) => {
  await catalog(page)
  const button = page.getByRole('button', { name: 'Müşteri ekle' })
  const before = (await button.boundingBox())!.width
  await button.click()
  await expect(button).toBeDisabled()
  expect((await button.boundingBox())!.width).toBe(before)
})

test('yan panel: klavye ve fareyle genişler, genişlik hatırlanır', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 })
  await page.goto('/?sayfa=panel&yalin')
  await page.getByRole('button', { name: 'S-1064', exact: true }).click()
  const handle = page.getByRole('separator', { name: 'Panel genişliği' })
  await handle.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(handle).toHaveAttribute('aria-valuenow', '368')
  const box = (await handle.boundingBox())!
  await page.mouse.move(box.x + 6, 400)
  await page.mouse.down()
  await page.mouse.move(box.x - 94, 400, { steps: 4 })
  await page.mouse.up()
  const width = Number(await handle.getAttribute('aria-valuenow'))
  expect(width).toBeGreaterThan(440)
  await page.reload()
  await page.getByRole('button', { name: 'S-1064', exact: true }).click()
  await expect(handle).toHaveAttribute('aria-valuenow', String(width))
  await handle.dblclick()
  await expect(handle).toHaveAttribute('aria-valuenow', '352')
})
