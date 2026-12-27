import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 1366, height: 900 } })
test.beforeEach(async ({ page }) => { await page.goto('/?sayfa=katalog&yalin') })

test('ısı haritası: kutu, satır ve sütun seçilir, tekrar basınca kalkar', async ({ page }) => {
  const cell = page.getByRole('button', { name: 'Mutfak, 1.000-3.000 TL: 18 adet, sandalye' })
  await cell.click()
  await expect(cell).toHaveAttribute('aria-pressed', 'true')
  await cell.click()
  await expect(cell).toHaveAttribute('aria-pressed', 'false')
  const row = page.getByRole('button', { name: '3.000 üstü TL', exact: true })
  await row.focus()
  await page.keyboard.press('Enter')
  await expect(row).toHaveAttribute('aria-pressed', 'true')
})

test('süzgeçler: seçilir, etkin listede görünür ve kaldırılır', async ({ page }) => {
  await page.getByRole('button', { name: 'Salon 22' }).click()
  await page.getByRole('button', { name: 'Mutfak süzgecini kaldır' }).click()
  await expect(page.getByRole('button', { name: /^Mutfak 30/ })).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByRole('button', { name: 'Salon süzgecini kaldır' })).toBeVisible()
})

test('Segmented ok tuşlarıyla gezilir', async ({ page }) => {
  await page.getByRole('radio', { name: 'Kart' }).click()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Liste' })).toBeChecked()
})

test('Combobox: Türkçe harf duyarsız arar, ekler ve boşalır', async ({ page }) => {
  const box = page.getByRole('combobox', { name: 'Elindekiler' })
  await box.click()
  await box.fill('cinar')
  await expect(page.getByRole('option')).toHaveCount(1)
  await page.keyboard.press('Enter')
  await expect(page.getByText('Eklendi: Çınar sehpa')).toBeVisible()
  await expect(box).toHaveValue('')
  await box.fill('isikli')
  await page.getByRole('option', { name: 'Işıklı raf' }).click()
  await expect(page.getByText('Eklendi: Çınar sehpa, Işıklı raf')).toBeVisible()
  await expect(box).toHaveValue('')
})

test('kaydırıcı değeri birimiyle söyler', async ({ page }) => {
  const slider = page.getByRole('slider', { name: 'Bütçe' })
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await expect(slider).toHaveAttribute('aria-valuetext', '3.100 TL')
})

test('görünen metin, ekran okuyucu adında geçer', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).withRules(['label-content-name-mismatch']).analyze()
  expect(violations.flatMap((v) => v.nodes.map((n) => n.html))).toEqual([])
})
