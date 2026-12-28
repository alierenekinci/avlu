---
name: avlu-build-page
description: Bir brief'ten avlu kitiyle sayfa kurar (tanıtım, ürün, fiyat sayfası ya da uygulama ekranı). Kullanıcı "sayfa yap", "landing", "ana sayfa", "ürün sayfası", "panel" ya da "ekran tasarla" dediğinde kullan.
---

# Sayfa kur

Önce `.claude/avlu/tasarim.md` ve `.claude/avlu/metin.md` dosyalarını oku. Uygulama ekranıysa `.claude/avlu/ekran.md` dosyasını da oku; sıra ve durum kuralları oradadır.

## 1. Brief'i tamamla

Şunlar belli değilse kullanıcıya **tek seferde** sor: ürün ne, kim için, sayfanın tek işi ne, elde hangi görseller var.
Sayı, müşteri yorumu, fiyat ve logo uydurma. Eksikse yerini `[fiyat]` gibi açıkça işaretle ve sonda listele.

## 2. Yapıyı seç

| Sayfa | Başlangıç | Örnek |
|---|---|---|
| Fiziksel ürün | `product-hero`, `sticky-scroll`, `bento-grid`, `compare` | `npx avlu-kit add product` |
| Yazılım, hizmet | `hero`, `feature-row`, `bento-grid`, `faq` | `npx avlu-kit add saas` |
| Fiyat | `pricing`, `compare`, `faq` | `npx avlu-kit add pricing-page` |
| Uygulama ekranı | `AppShell`, `PageHeader`, `Toolbar`, `DataTable`, `SidePanel` | `npx avlu-kit add dashboard` |

`npx avlu-kit list` bütün bölümleri gösterir. İhtiyacın olanı `npx avlu-kit add <ad>` ile ekle, dosyadaki prop açıklamalarını oku.
Örnek sayfa düzen fikri içindir; metnini, rengini ve bölüm sırasını olduğu gibi taşıma.

## 3. Planı söyle

Kod yazmadan üç satır yaz: akılda kalacak tek an, bölüm sırası ve her bölümün söyleyeceği tek cümle.
Bir bölümün cümlesi yoksa o bölümü çıkar. 5-8 bölüm yeter.

## 4. Yaz

- Bileşenler `avlu-kit` paketinden, bölümler projeye kopyalanan dosyalardan.
- Marka rengi: projenin CSS'inde `--avlu-accent`, `--avlu-accent-hover`, `--avlu-accent-ink`, `--avlu-accent-soft` değerlerini açık ve koyu tema için ayrı ver.
- Next.js'te bağlantı: `<Button render={<Link href="…" />}>`.
- Kopyalanan bölümü değiştirmek serbest; `node_modules/avlu-kit` içini değiştirme.

## 5. Denetle

`npx avlu-kit check`, tip denetimi ve derlemeyi çalıştır. Tarayıcı aracın varsa 390 ve 1280 px'te bak; yoksa bakmadığını söyle.
Sonra `avlu-design-review` skill'indeki listeyi uygula ve bulduklarını düzelt.
