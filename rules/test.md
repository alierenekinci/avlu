# Test kuralları

Güzel görünen bir ekran, uzun bir adla ya da 1152 px'lik bir dizüstünde bozulabilir. Gözle bakınca kaçan bu hataları testler arar.

```bash
npx avlu-kit test        # tests/avlu.spec.ts dosyasını yazar (bir kez)
npx playwright test      # bütün testler
```

## 1. Kitin yazdığı denetimler

`tests/avlu.spec.ts` içindeki her sayfa aşağıdakilerden geçer. Yeni sayfa ekleyince listeye yaz; listede olmayan sayfa denetlenmez.

**Görünüm** (telefondan masaüstüne 11 ekran, açık ve koyu tema)

| Denetim | Ne arar |
|---|---|
| `tasma`, `ekran-disi` | Yana taşan sayfa, ekranın dışında kalan yazı ya da düğme |
| `kesik-metin` | Kutusunda kesilen yazı, adı "…" olan düğme ve sekme |
| `ust-uste` | Üstünü başka bir öğenin örttüğü düğme |
| `dokunma` | Parmakla dokunulan alan 44 px'ten küçük |
| `yazi-boyu`, `giris-alani` | 12 px'ten küçük yazı; telefonda 16 px'ten küçük giriş alanı |
| `yazi-olcegi`, `kose`, `renk` | Token'lardan gelmeyen boyut, köşe ve renk |
| `satir`, `kaydirma` | Bir satırda 90'dan çok karakter, iç içe kayan alan |
| `erisim` | Kontrast, ad, etiket (axe, WCAG 2.2 AA) |
| `koyu` | Koyu temada açık kalmış alan |
| `uzun-metin` | Uzun ad, boşluksuz ad ve büyük yazıyla taşma |
| `kayma` | Açılırken yerinden oynayan içerik |
| `gizli-icerik`, `sonsuz-hareket` | Hareket kapalıyken görünmeyen ya da dönmeye devam eden öğe |

**Yapı**

| Denetim | Ne arar |
|---|---|
| `baslik`, `bolge`, `belge` | Tek `h1`, atlamayan başlık sırası, tek `main`, adlı `nav`, `lang`, başlık, açıklama |
| `tek-dugme` | Bir ekranda ya da bölümde birden çok dolgulu düğme |
| `ekran-sirasi`, `ayni-yer` | Ekranın sırası; başlık ve menünün her ekranda aynı yeri (`app: true`) |
| `etkin-menu`, `kart`, `hiza` | Birden çok etkin menü satırı, iç içe kart, kaymış bölüm başlığı |
| `baglanti`, `gorsel`, `konsol` | Boş ya da kırık bağlantı, kırık görsel, konsol hatası |
| `sinif` | Yazım hatası olduğu için hiçbir şey yapmayan sınıf |
| `dis-istek` | İzin sorulmadan başka adresten gelen betik, stil ve yazı fontu |
| `sayfa-basligi` | İki sayfada aynı sekme başlığı |
| `odak`, `pencere` | Görünmeyen odak; açılmayan, Esc ile kapanmayan ya da odağı geri vermeyen pencere |

## 2. Bulgu çıkınca

Önce düzelt. Bulgu, öğeyi ve hangi ekranda çıktığını yazar.

Bilerek yapıldıysa nedenini yaz:

- Bir öğe için: `data-avlu-izin="renk kose: ürünün kendi çizimi"`. Yalnız yazılan denetimleri, o öğe ve içi için susturur.
- Bir sayfa için: `{ name: 'Harita', path: '/harita', skip: { kaydirma: 'harita kendi içinde kayar' } }`

Nedeni olmayan izin kabul edilmez. "Test geçsin diye" bir neden değildir.

## 3. Sitenin kendi testleri

Kit, sayfanın düzgün durduğunu bilir; ne iş yaptığını bilmez. Onu sen yazarsın. Her ekran için:

1. **Asıl iş** baştan sona: ara, süz, ekle, sil ve geri al.
2. **Dört durum:** yükleniyor, boş, alınamadı, süzgeçten sonuç çıkmadı. Dördü ekranda birbirinden ayrı görünmeli.
3. **Uzun veri:** en uzun gerçek ad, en büyük tutar.
4. **Yalnız klavye** ve **telefon** ile aynı iş.

O anki hâli kitin ölçümünden de geçir:

```ts
import { expect, test } from '@playwright/test'
import { expectClean } from 'avlu-kit/test'

test('sipariş alınamayınca neden yazar, tekrar denenir', async ({ page }) => {
  await page.route('**/api/orders', (r) => r.fulfill({ status: 500 }))
  await page.goto('/siparisler')
  await expect(page.getByRole('alert')).toContainText('tekrar dene')
  await expectClean(page, { app: true }) // hata hâlinde de taşma, kesilme, örtüşme yok
})
```

- Öğeyi kullanıcının gördüğü adla bul: `getByRole('button', { name: 'Sipariş ekle' })`. Sınıf adı ve `data-testid` son çaredir.
- Süre bekleme (`waitForTimeout`) yerine sonucu bekle.
- Görünümü ekran görüntüsüyle karşılaştırmak istersen `siteTests({ screenshots: true, … })`. Görüntüler işletim sistemine göre değişir; tek makinede ya da CI'da üret.

## 4. Testi sına

Yazdığın test, sayfa bozukken kırmızı olmalı. Bitirmeden bir kez boz: silme düğmesinin işini kaldır, hata metnini sil, bir kutuya sabit genişlik ver. Kırmızı olmuyorsa test hiçbir şey denetlemiyordur.
