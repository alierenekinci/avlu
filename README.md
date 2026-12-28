# avlu

React ve Tailwind CSS için tasarım kiti: bileşenler, sayfa bölümleri, tasarım kuralları ve Claude skill'leri.
Apple'ın ürün sayfalarındaki gibi sakin ve ferah tanıtım sayfaları ile sık kullanılan uygulama ekranlarını aynı parçalarla kurar.

## Gerekenler

React 19, Tailwind CSS 4.1 ya da üstü, Node.js 20.19 ya da üstü. Vite ve Next.js ile çalışır.

## Kurulum

```bash
npm i avlu-kit
npx avlu-kit init
```

`init` şunları yapar:

- Tailwind CSS dosyana avlu stillerini ekler
- Claude skill'lerini ve tasarım kurallarını `.claude/` altına kopyalar
- `CLAUDE.md` dosyana kısa bir bölüm ekler, geri kalanına dokunmaz

Sonra uygulamanın kökünü sar:

```tsx
import { AvluProvider } from 'avlu-kit'

<AvluProvider>{children}</AvluProvider>
```

## Kullanım

```tsx
import { Button, Field, Input, useToast } from 'avlu-kit'
```

Sayfa bölümleri pakette değil, projende durur ki serbestçe değiştirebilesin:

```bash
npx avlu-kit list                 # bütün bölümler ve örnek sayfalar
npx avlu-kit add hero pricing     # src/components/avlu/sections/ altına kopyalar
npx avlu-kit add product          # örnek sayfayı bütün bölümleriyle ekler
```

## Denetim

Tasarım kurallarını kodda denetle:

```bash
npx avlu-kit check                # hata varsa dosya ve satırı yazar
npx avlu-kit check --baseline     # eski projede: bugünküleri kaydet, sonra yalnız yenisini hata say
```

Kurduğun siteyi tarayıcıda denetle:

```bash
npx avlu-kit test                 # sayfalarını bulur, tests/avlu.spec.ts dosyasını yazar
npx playwright test               # her sayfayı 11 ekran boyunda, açık ve koyu temada ölçer
```

Taşan sayfa, kesilen yazı, örtülen düğme, küçük dokunma alanı, düşük kontrast, bozuk başlık sırası, kırık bağlantı ve benzerleri testi düşürür. Neyin ölçüldüğü ve nasıl izin verildiği: [Test kuralları](rules/test.md).

## Claude Code ile

| Sen dersin | Devreye giren skill |
|---|---|
| "Bu marka için tanıtım sayfası yap" | `avlu-build-page` |
| "Bu ekranın testlerini yaz" | `avlu-write-tests` |
| "Tasarımı incele" | `avlu-design-review` |
| "Bu ekranı avlu'ya geçir" | `avlu-migrate-ui` |
| "Kitte olmayan bir takvim lazım" | `avlu-add-component` |
| "Kaydırdıkça ürün değişsin" | `avlu-motion` |

## Güncelleme

```bash
npm i avlu-kit@latest
npx avlu-kit init                 # skill ve kuralları yeniler
```

Projene kopyaladığın bölümler değişmez.

## Belgeler

- [Bileşenler](docs/bilesenler.md)
- [Tema ve marka rengi](docs/tema.md)
- [Tasarım kuralları](rules/tasarim.md)
- [Uygulama ekranı kuralları](rules/ekran.md)
- [Tanıtım sitesi kuralları](rules/tanitim.md)
- [Telefon kuralları](rules/mobil.md)
- [Hareket](rules/hareket.md), [metin](rules/metin.md)
- [Test kuralları](rules/test.md)

## Geliştirme

```bash
npm install
npm run dev            # önizleme sitesi
npm run check          # tip ve birim testleri, klavye, 13 örnek sayfanın görünüm ve yapı testleri
npm run test:install   # paketi boş Vite ve Next.js projelerine kurar, derler, yazılan testleri çalıştırır
```

Testler Chromium ister: `npx playwright install chromium`. Kurulu bir tarayıcı için `CHROMIUM_PATH` değişkenini ver.

## Yeni sürüm

```bash
npm version minor      # patch, minor ya da major; etiketi de atar
git push --follow-tags
```

`v*` etiketi gelince GitHub Actions testleri çalıştırır ve npm'e yükler. Parola ya da anahtar saklanmaz (npm trusted publishing).

## Lisans

[Apache 2.0](LICENSE). Örnek sayfalardaki Kandil ve Defter kurgusaldır.
