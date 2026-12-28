import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 1366, height: 900 } })

test('pencere: odak içeride kalır, Esc kapatır, odak düğmeye döner', async ({ page }) => {
  await page.goto('/?sayfa=katalog&yalin')
  const trigger = page.getByRole('button', { name: 'Pencere aç' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Adresi düzenle' })
  await expect(dialog).toBeVisible()
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate((d) => d.contains(document.activeElement) || document.activeElement?.hasAttribute('data-base-ui-focus-guard'))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('onay: odak Vazgeç düğmesinde başlar; onaylanınca işlem yapılır', async ({ page }) => {
  await page.goto('/?sayfa=katalog&yalin')
  await page.getByRole('button', { name: 'Onay iste' }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog.getByRole('button', { name: 'Vazgeç' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Adres silindi')).toHaveCount(0)
  await page.getByRole('button', { name: 'Onay iste' }).click()
  await dialog.getByRole('button', { name: 'Adresi sil' }).click()
  await expect(page.getByText('Adres silindi').first()).toBeVisible()
})

test('sekmeler ok tuşlarıyla, seçim ve menü klavyeyle çalışır', async ({ page }) => {
  await page.goto('/?sayfa=katalog&yalin')
  await page.getByRole('tab', { name: 'Özet' }).click()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Ölçüler' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByText('45 × 45 × 50 cm.')).toBeVisible()

  const select = page.getByRole('combobox', { name: 'Şehir' }).first()
  await select.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('option', { name: 'İzmir' })).toBeVisible()
  await page.getByRole('option', { name: 'İzmir' }).click()
  await expect(select).toContainText('İzmir')

  await page.getByRole('button', { name: 'Menü aç' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('menuitem', { name: 'Kopyala' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Menü aç' })).toBeFocused()
})

test('tablo: Türkçe harf duyarsız arama, sıralama, silme', async ({ page }) => {
  await page.goto('/?sayfa=panel&yalin')
  await page.getByRole('searchbox', { name: 'Tabloda ara' }).fill('sahin istanbul')
  const rows = page.locator('#siparisler tbody tr')
  await expect(rows.first()).toContainText('Şahin Mobilya')
  for (const text of await rows.allTextContents()) expect(text).toContain('Şahin')
  await page.getByRole('searchbox', { name: 'Tabloda ara' }).fill('')
  await page.getByRole('button', { name: 'Tutar sütununa göre sırala' }).click()
  await expect(page.getByRole('columnheader', { name: 'Tutar' })).toHaveAttribute('aria-sort', 'ascending')
  await expect(rows.first()).toContainText('₺640')
  await page.getByRole('button', { name: 'Tutar sütununa göre sırala' }).click()
  await page.getByRole('button', { name: 'Tutar sütununa göre sırala' }).click()

  await page.getByRole('button', { name: 'S-1064 işlemleri' }).click()
  await page.getByRole('menuitem', { name: 'Sil' }).click()
  await expect(page.getByText('63 satır')).toBeVisible()
  await page.getByRole('button', { name: 'Geri al' }).click()
  await expect(page.getByText('64 satır')).toBeVisible()
})

test('Ctrl+K arar ve kaydı yan panelde açar', async ({ page }) => {
  await page.goto('/?sayfa=panel&yalin')
  await page.getByRole('heading', { name: 'Genel bakış' }).waitFor()
  await page.keyboard.press('Control+k')
  await page.keyboard.type('s-1060')
  await expect(page.getByRole('option')).toHaveCount(1)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('complementary').filter({ hasText: 'S-1060' })).toBeVisible()
  // Son açılan, yazmadan en üstte durur; yazınca türüne göre gruplanır.
  await page.keyboard.press('Control+k')
  await expect(page.getByRole('group', { name: 'Son açılanlar' }).getByRole('option')).toHaveText([/S-1060/])
  await page.keyboard.type('ayar')
  await expect(page.getByRole('group', { name: 'Sayfalar' }).getByRole('option', { name: 'Ayarlar' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Son açılanlar' })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.keyboard.type('zzz')
  await page.keyboard.press('Control+k')
  await expect(page.getByRole('combobox', { name: /ara/ })).toHaveValue('') // kapanınca yazılan silinir
})

test('form: boş gönderilince ne yapılacağını söyler, doluyken ekler', async ({ page }) => {
  await page.goto('/?sayfa=panel&yalin')
  await page.getByRole('button', { name: 'Sipariş ekle' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Sipariş ekle' }).click()
  await expect(dialog.getByText('Müşteri adını yaz.')).toBeVisible()
  await dialog.getByRole('textbox', { name: /Müşteri/ }).fill('Lale Kafe')
  await dialog.getByRole('button', { name: 'Sipariş ekle' }).click()
  await expect(page.locator('#siparisler tbody tr').first()).toContainText('Lale Kafe')
})

test('telefonda menü tam ekran açılır ve bağlantı seçilince kapanır', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  await page.goto('/?sayfa=urun&yalin')
  await page.getByRole('button', { name: 'Menü' }).tap()
  const link = page.getByRole('dialog').getByRole('link', { name: 'Modeller' })
  await expect(link).toBeVisible()
  await link.tap()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Hangisi sana göre?' })).toBeInViewport()
  await context.close()
})
