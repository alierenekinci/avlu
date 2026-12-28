---
name: avlu-write-tests
description: avlu ile kurulan sitenin görünüm, yapı ve akış testlerini yazar, çalıştırır, bulguları düzeltir. Kullanıcı "testleri yaz", "siteyi denetle", "mobilde bozuluyor mu", "görünüm testi" dediğinde ve yeni bir sayfa ya da ekran bittiğinde kullan.
---

# Site testlerini yaz

Önce `.claude/avlu/test.md` dosyasını oku. Projenin kendi CLAUDE.md kuralları önce gelir; örneğin sahte veri yasaksa gerçek kayıtla yaz.

## 1. Kur

```bash
npx avlu-kit test
```

`tests/avlu.spec.ts` ve gerekiyorsa `playwright.config.ts` yazılır. İki geliştirme paketi ister (`@playwright/test`, `@axe-core/playwright`); projede yoksa kullanıcıya söyleyip kur.

## 2. Sayfa listesini tamamla

Komut yalnız dosyadan bulduğu sayfaları yazar. Sen şunları ekle:

- Kodla tanımlı rotalar (React Router, TanStack Router) ve adresinde kayıt numarası olan sayfalar için gerçek bir örnek adres.
- Uygulama ekranına `app: true`.
- Giriş isteyen sayfa: Playwright `storageState` ya da `prepare: async (page) => { … }`.
- Aynı adreste duran önemli hâller ayrı satır olur: açık süzgeç, dolu form, ikinci sekme.

## 3. Çalıştır ve düzelt

```bash
npx playwright test tests/avlu.spec.ts
```

Bulguları nedenine göre grupla; aynı kusur çok yerde çıkar. Sayfayı düzelt, testi gevşetme. `skip` ve `data-avlu-izin` yalnız bilinçli tasarım kararı için ve nedeniyle yazılır; sonunda kullanıcıya listele.

Kusur kitin kendi bileşenindeyse projede yama yapma, kullanıcıya söyle.

## 4. Sitenin kendi testlerini yaz

Her ekran için ayrı dosya: `tests/<ekran>.spec.ts`. Önce ekranın işini tek cümleyle yaz, sonra:

| Ne | Örnek |
|---|---|
| Asıl iş | Sipariş eklenir, listede görünür, silinir, geri alınır |
| Yükleniyor | Yanıt geciktirilir; iskelet görünür, gelince yer oynamaz |
| Boş | İlk adımı atan tek düğme vardır |
| Alınamadı | Neden yazar, tekrar dene çalışır; 0 ya da boş liste görünmez |
| Sonuç yok | Süzgeci temizleyen düğme çalışır |
| Uzun veri | En uzun gerçek ad, en büyük tutar |
| Klavye | İş yalnız klavyeyle biter, odak kaybolmaz |
| Telefon | 390 px ve dokunmayla aynı iş biter |

Her durumda sonuna `await expectClean(page, { app: true })` ekle: o hâlin taşma, kesilme ve örtüşme denetimi.

```ts
import { devices, expect, test } from '@playwright/test'
import { expectClean } from 'avlu-kit/test'

test.describe('telefon', () => {
  test.use({ ...devices['Pixel 7'] })
  test('sipariş silinir ve geri alınır', async ({ page }) => {
    await page.goto('/siparisler')
    await page.getByRole('button', { name: 'S-1064 işlemleri' }).tap()
    await page.getByRole('menuitem', { name: 'Sil' }).tap()
    await expect(page.getByText('S-1064 silindi')).toBeVisible()
    await expectClean(page, { app: true })
    await page.getByRole('button', { name: 'Geri al' }).tap()
    await expect(page.getByRole('link', { name: 'S-1064' })).toBeVisible()
  })
})
```

Sunucuyu `page.route` ile taklit et. Metinleri sayfadan oku, ezberden yazma.

## 5. Testi sına

Her yeni test için sayfayı bir kez bilerek boz (tıklama işini kaldır, hata metnini sil, kutuya `w-[900px]` ver), testin kırmızı olduğunu gör, geri al. Kırmızı olmayan testi düzelt ya da sil. Geri aldığını `git diff` ile doğrula.

## 6. Yaz

Kullanıcıya kısa bir özet: kaç sayfa ve kaç test, düzeltilen kusurlar, bilerek bırakılanlar ve nedenleri, hangi testin nasıl sınandığı. Çalıştırmadığın testi "geçti" diye yazma.
