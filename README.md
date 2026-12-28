# avlu

React ve Tailwind CSS için tasarım kiti: bileşenler, sayfa bölümleri, tasarım kuralları ve Claude skill'leri.
Apple'ın ürün sayfalarındaki gibi sakin ve ferah tanıtım sayfaları ile sık kullanılan uygulama ekranlarını aynı parçalarla kurar.

## Gerekenler

React 19, Tailwind CSS 4, Node.js 20.19 ya da üstü. Vite ve Next.js ile çalışır.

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

Tasarım kurallarını kodda denetle:

```bash
npx avlu-kit check                # hata varsa dosya ve satırı yazar
npx avlu-kit check --baseline     # eski projede: bugünküleri kaydet, sonra yalnız yenisini hata say
```

Claude Code ile: "Bu marka için tanıtım sayfası yap" demen yeterli; `avlu-build-page` skill'i devreye girer.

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

## Geliştirme

```bash
npm install
npm run dev            # önizleme sitesi
npm run check          # tip, kontrast, erişilebilirlik ve klavye testleri
npm run test:install   # paketi boş Vite ve Next.js projelerine kurup derler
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
