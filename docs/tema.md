# Tema ve marka

Bütün renkler, köşeler ve ölçüler CSS değişkenidir. Projenin CSS dosyasında, avlu import'undan sonra ez.

## Marka rengi

Vurgu renginin iki teması birlikte verilir; koyu temada koyu vurgu rengi okunmaz.

```css
@import 'tailwindcss';
@import 'avlu-kit/styles.css';
@import 'avlu-kit/fonts.css';

:root {
  --avlu-light-accent: #7a2e4d;
  --avlu-light-accent-hover: #5f213a;
  --avlu-light-accent-ink: #ffffff;
  --avlu-light-accent-soft: #f6e8ee;

  --avlu-dark-accent: #e79ab8;
  --avlu-dark-accent-hover: #f0b7cc;
  --avlu-dark-accent-ink: #2b0d1a;
  --avlu-dark-accent-soft: #42182a;
}
```

`accent` üzerindeki `accent-ink` ve zemindeki `accent` en az 4,5:1 kontrast ister. `npx avlu-kit test` ile yazılan testler bunu iki temada ölçer.

0.2'deki `--avlu-accent` değişkenini `:root` ve `.dark` içinde ezen projeler çalışmaya devam eder.

**Hazır renkler:** `blue`, `plum`, `olive`, `rust`, `graphite`. Hepsi iki temada denetlenmiştir.

```html
<html data-accent="blue">
```

## Zemin, köşe, ölçü

| Değişken | Ne |
|---|---|
| `--avlu-ground`, `--avlu-surface`, `--avlu-sunken` | Zemin, kutu, çukur |
| `--avlu-ink`, `--avlu-ink-2`, `--avlu-line`, `--avlu-line-strong` | Yazı ve çizgi |
| `--avlu-radius-button`, `-field`, `-popup`, `-panel`, `-dialog`, `-card` | Köşeler |
| `--avlu-control`, `--avlu-control-sm` | Düğme ve alan yüksekliği |
| `--avlu-text-body`, `-small`, `-lead`, `-title-3` … `-display` | Yazı adımları |

Zemin ve yazı rengini değiştiriyorsan koyu tema için de ver: `.dark, [data-theme='dark'] { … }`.

## Açık, koyu, sistem

`<html class="dark">` bütün sayfayı, `data-theme="dark"` yalnız o bölümü koyu yapar.

```tsx
import { appearanceScript, ThemeButton, useAppearance } from 'avlu-kit'

// 1. <head> içine: sayfa çizilmeden temayı uygular, beyaz parlama olmaz
<script dangerouslySetInnerHTML={{ __html: appearanceScript }} />

// 2. Üst çubuğa
<ThemeButton />

// 3. Ayar ekranına: tema, vurgu rengi, yazı boyutu, hareket
const { theme, setAppearance } = useAppearance()
setAppearance({ theme: 'system' })
```

Next.js'te `<html suppressHydrationWarning>` yaz: betik, React'ten önce sınıf ekler.
Vite'ta aynı betiği `index.html` içine elle koy; örneği [playground/index.html](../playground/index.html) dosyasındadır.

Tercihler tarayıcıda saklanır (`avlu:appearance`) ve `<html>` üzerine yazılır: `data-accent`, `data-text-size`, `data-motion="reduce"`.

## Yoğunluk

```tsx
<AvluProvider density="compact">   // bütün uygulama
```

`AppShell` sıkı yoğunluğu kendisi açar. Tek bir alan için `data-density="compact"` yaz.

## Font

```css
@theme {
  --font-sans: 'Marka Fontu', system-ui, sans-serif;
  --font-heading: 'Marka Başlık', Georgia, serif;   /* yalnız başlıklar */
}
```

Inter'i kullanmayacaksan `avlu-kit/fonts.css` satırını sil. Font dosyasını kendi sunucundan ver.

## Sıkı mod

Yeni projede Tailwind'in kendi renk, yazı, köşe ve gölge ölçeğini kapatabilirsin. `bg-gray-100` ya da `text-sm` yazılırsa hiç derlenmez.

```css
@import 'tailwindcss';
@import 'avlu-kit/strict.css';
@import 'avlu-kit/styles.css';
```

Eski projede önce `npx avlu-kit check` temiz olmalı; yoksa taşınmamış ekranlar renksiz kalır.

## Dil

```tsx
import { AvluProvider, en } from 'avlu-kit'

<AvluProvider labels={en} locale="en">
```

Para birimi `currency="EUR"` ile değişir (varsayılan TRY).
Tek metni değiştirmek için `labels={{ retry: 'Yeniden yükle' }}`.
