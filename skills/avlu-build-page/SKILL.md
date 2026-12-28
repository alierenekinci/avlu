---
name: avlu-build-page
description: Bir brief'ten avlu kitiyle sayfa kurar (tanıtım, ürün, fiyat sayfası ya da uygulama ekranı). Kullanıcı "sayfa yap", "landing", "ana sayfa", "ürün sayfası", "panel" ya da "ekran tasarla" dediğinde kullan.
---

# Sayfa kur

Önce `.claude/avlu/tasarim.md` ve `.claude/avlu/metin.md` dosyalarını oku. Sonra sayfanın türüne göre `.claude/avlu/tanitim.md` (tanıtım sitesi) ya da `.claude/avlu/ekran.md` (uygulama ekranı). Telefon ayrıntıları `.claude/avlu/mobil.md` içindedir.

## 1. Brief'i tamamla

Şunlar belli değilse kullanıcıya **tek seferde** sor: ürün ne, kim için, sayfanın tek işi ne, elde hangi görseller var.
Sayı, müşteri yorumu, fiyat ve logo uydurma. Eksikse yerini `[fiyat]` gibi açıkça işaretle ve sonda listele.

## 2. Yapıyı seç

| Sayfa | Başlangıç | Örnek |
|---|---|---|
| Fiziksel ürün | `product-hero`, `sticky-scroll`, `bento-grid`, `compare` | `npx avlu-kit add product` |
| Yazılım, hizmet | `hero`, `feature-row`, `bento-grid`, `faq` | `npx avlu-kit add saas` |
| Fiyat | `pricing`, `compare`, `faq` | `npx avlu-kit add pricing-page` |
| Yazı, rehber | `Prose`, `TableOfContents`, `card-grid` | `npx avlu-kit add article` |
| İletişim, demo isteği | `contact-form` | `npx avlu-kit add contact` |
| Giriş, kayıt | `PasswordInput`, `CodeInput` | `npx avlu-kit add sign-in` |
| İlk kurulum | `Steps`, sonra `setup-checklist` | `npx avlu-kit add onboarding` |
| Özet ekranı | `StatRow`, `BarChart`, `LineChart` | `npx avlu-kit add dashboard` |
| Liste ekranı | `Toolbar`, `RecordList` ya da `DataTable`, `SidePanel` | `npx avlu-kit add customers` |
| Kayıt ayrıntısı | `Breadcrumbs`, `Tabs`, `SpecList`, `FileList` | `npx avlu-kit add customer` |
| Yazışma | `Composer`, `TaskProgress` | `npx avlu-kit add messages` |
| Ayarlar | `SettingRow`, `useAutosave` | `npx avlu-kit add settings` |

`npx avlu-kit list` bütün bölümleri gösterir. İhtiyacın olanı `npx avlu-kit add <ad>` ile ekle, dosyadaki prop açıklamalarını oku.
Örnek sayfa düzen fikri içindir; metnini, rengini ve bölüm sırasını olduğu gibi taşıma.

## 3. Planı söyle

Kod yazmadan üç satır yaz: akılda kalacak tek an, bölüm sırası ve her bölümün söyleyeceği tek cümle.
Bir bölümün cümlesi yoksa o bölümü çıkar. 5-8 bölüm yeter.

## 4. Yaz

- Bileşenler `avlu-kit` paketinden, bölümler projeye kopyalanan dosyalardan.
- Marka rengi: projenin CSS'inde `--avlu-light-accent` ve `--avlu-dark-accent` ile `-hover`, `-ink`, `-soft` eşlerini ver (toplam sekiz değer). Hazır renk yetiyorsa `<html data-accent="blue">`.
- Uygulama ekranında dört durumu da yaz: yükleniyor, boş, alınamadı, sonuç yok.
- Next.js'te bağlantı: `<Button render={<Link href="…" />}>`.
- Kopyalanan bölümü değiştirmek serbest; `node_modules/avlu-kit` içini değiştirme.

## 5. Denetle

1. `npx avlu-kit check`, tip denetimi ve derlemeyi çalıştır.
2. Yeni sayfayı `tests/avlu.spec.ts` listesine ekle ve `npx playwright test tests/avlu.spec.ts` çalıştır. Dosya yoksa `npx avlu-kit test` yazar; test paketlerini kurmadan önce kullanıcıya söyle.
3. Tarayıcı aracın varsa 390 ve 1280 px'te, iki temada bak; yoksa bakmadığını söyle.
4. `avlu-design-review` skill'indeki listeyi uygula ve bulduklarını düzelt.
5. Ekranın kendi işi varsa (ekleme, silme, süzme) `avlu-write-tests` skill'iyle testini yaz.
