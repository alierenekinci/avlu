# Tema ve marka rengi

Bütün renkler CSS değişkenidir. Projenin CSS dosyasında, avlu import'undan sonra ez:

```css
@import 'tailwindcss';
@import 'avlu-kit/styles.css';
@import 'avlu-kit/fonts.css';

:root {
  --avlu-accent: #7a2e4d;
  --avlu-accent-hover: #5f213a;
  --avlu-accent-ink: #ffffff;
  --avlu-accent-soft: #f6e8ee;
}

.dark,
[data-theme='dark'] {
  --avlu-accent: #e79ab8;
  --avlu-accent-hover: #f0b7cc;
  --avlu-accent-ink: #2b0d1a;
  --avlu-accent-soft: #42182a;
}
```

İki temayı da ver; koyu temada koyu vurgu rengi okunmaz. `accent` üzerindeki `accent-ink` ve zemindeki `accent` en az 4,5:1 kontrast ister.

## Koyu tema

`<html class="dark">` bütün sayfayı, `data-theme="dark"` yalnız o bölümü koyu yapar.
avlu tema düğmesi vermez ve sistem tercihini kendiliğinden izlemez; sınıfı uygulaman ekler.

## Yoğunluk

```tsx
<AvluProvider density="compact">   // bütün uygulama
```

`AppShell` sıkı yoğunluğu kendisi açar. Tek bir alan için `data-density="compact"` yaz.

## Font

```css
@theme {
  --font-sans: 'Marka Fontu', system-ui, sans-serif;
}
```

Inter'i kullanmayacaksan `avlu-kit/fonts.css` satırını sil.

## Dil

```tsx
import { AvluProvider, en } from 'avlu-kit'

<AvluProvider labels={en} locale="en">
```

Para birimi `currency="EUR"` ile değişir (varsayılan TRY).
Tek metni değiştirmek için `labels={{ retry: 'Yeniden yükle' }}`.
