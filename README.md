# avlu

React ve Tailwind CSS için tasarım kiti: bileşenler, sayfa bölümleri, tasarım kuralları ve Claude skill'leri.
Apple'ın ürün sayfalarındaki gibi sakin ve ferah tanıtım sayfaları ile sık kullanılan uygulama ekranlarını aynı parçalarla kurar.

## Gerekenler

React 19, Tailwind CSS 4, Node.js 20.19 ya da üstü. Vite ve Next.js ile çalışır.

## Kurulum

```bash
npm i github:alierenekinci/avlu
npx avlu init
```

Repo özel olduğu için GitHub erişimi olan bir hesapla çalıştır. `init` şunları yapar:

- Tailwind CSS dosyana avlu stillerini ekler
- Claude skill'lerini ve tasarım kurallarını `.claude/` altına kopyalar
- `CLAUDE.md` dosyana kısa bir bölüm ekler, geri kalanına dokunmaz

Sonra uygulamanın kökünü sar:

```tsx
import { AvluProvider } from 'avlu'

<AvluProvider>{children}</AvluProvider>
```

## Kullanım

```tsx
import { Button, Field, Input, useToast } from 'avlu'
```

Sayfa bölümleri pakette değil, projende durur ki serbestçe değiştirebilesin:

```bash
npx avlu list                 # bütün bölümler ve örnek sayfalar
npx avlu add hero pricing     # src/components/avlu/sections/ altına kopyalar
npx avlu add product          # örnek sayfayı bütün bölümleriyle ekler
```

Claude Code ile: "Bu marka için tanıtım sayfası yap" demen yeterli; `avlu-build-page` skill'i devreye girer.

## Güncelleme

```bash
npm i github:alierenekinci/avlu
npx avlu init                 # skill ve kuralları yeniler
```

Projene kopyaladığın bölümler değişmez.

## Belgeler

- [Bileşenler](docs/bilesenler.md)
- [Tema ve marka rengi](docs/tema.md)
- [Tasarım kuralları](rules/tasarim.md)

## Geliştirme

```bash
npm install
npm run dev            # önizleme sitesi
npm run check          # tip, kontrast, erişilebilirlik ve klavye testleri
npm run test:install   # paketi boş Vite ve Next.js projelerine kurup derler
```

Testler Chromium ister: `npx playwright install chromium`. Kurulu bir tarayıcı için `CHROMIUM_PATH` değişkenini ver.
