# avlu: çalışma kuralları

React 19 ve Tailwind CSS 4 için tasarım kiti. Arayüz metinleri ve belgeler Türkçe, kod adları İngilizce.

## Yapı

- `styles/avlu.css`: token'ların ve Tailwind eşlemesinin tek kaynağı
- `src/`: npm paketi (`avlu-kit`; `avlu` adını npm kabul etmiyor). `primitives/`, `layout/`, `motion/`, `lib/`. Dışa açılan her şey `src/index.ts` içinde
- `src/test/`: `avlu-kit/test`; kurulan siteyi denetleyen testler. `measure.ts` sayfanın içinde çalışır, dışarıdan bir şey kullanmaz
- `registry/`: `avlu-kit add` ile projelere kopyalanan bölümler ve örnek sayfalar; liste `registry/registry.json`
- `rules/`, `skills/`: `avlu-kit init` ile projelere kopyalanır
- `playground/`: önizleme sitesi (`npm run dev`)
- `bin/avlu.mjs`: komut satırı aracı, bağımlılığı yok

## Kurallar

- Arayüz yazmadan önce `rules/tasarim.md` dosyasını oku; kitin kendisi de ona uyar.
- `src/` içinde göreli import'lar uzantılı yazılır (`./button.tsx`); derleme `.js` yapar.
- `registry/` yalnız `avlu-kit`, `react`, `lucide-react` ve kendi dosyalarını import eder; uzantı yazılmaz.
- Davranış Base UI'dan gelir. API'yi `node_modules/@base-ui/react/docs/` altından oku.
- Bileşende sabit metin yok: `src/lib/labels.ts` (tr ve en birlikte).
- Yeni bölüm: dosya + `registry.json` satırı + bir örnek sayfada ya da katalogda kullanım.
- Yeni bileşen: `src/index.ts`, `docs/bilesenler.md` ve `playground/catalog.tsx` birlikte; test üçünü de arar.
- Koddan aranabilen yeni kural `bin/rules.mjs` içine, bozuk ve doğru örneği `tests/unit/rules.test.mjs` içine.
- Ekranda ölçülebilen yeni kural `src/test/measure.ts` içine, bozuk ve doğru örneği `tests/e2e/audit.spec.ts` içine, açıklaması `rules/test.md` içine.
- Yeni örnek sayfa `tests/e2e/site.spec.ts` listesine girer. Bulguyu düzelt; `skip` ve `data-avlu-izin` nedeniyle yazılır.
- Yeni bağımlılık eklemeden önce sor.
- Bitmeden `npm run check` temiz geçer. Paketleme ya da `bin/` değiştiyse `npm run test:install` de.
