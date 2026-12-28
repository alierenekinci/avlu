---
name: avlu-add-component
description: avlu kurallarına uygun yeni bir React bileşeni ekler ya da var olanı genişletir. Kullanıcı kitte olmayan bir parça (tarih seçici, takvim, yükleme alanı gibi) istediğinde kullan.
---

# Bileşen ekle

## 1. Gerçekten gerekli mi?

Önce `node_modules/avlu-kit/dist/index.d.ts` dosyasındaki listeye bak. Var olan bir bileşen `className` ya da prop ile işi görüyorsa onu kullan.

## 2. Davranışı hazır al

Klavye, odak ve ekran okuyucu davranışını elle yazma. Sırayla dene:

1. Tarayıcının kendi öğesi (`<details>`, `<input type="date">`, `<dialog>`)
2. `@base-ui/react`: `node_modules/@base-ui/react/docs/react/components/` altındaki belgeyi oku, API'yi ezberden yazma. Doğrudan kullanacaksan projenin bağımlılıklarına ekle.
3. İkisi de yoksa kullanıcıya bir kütüphane öner ve onay al.

"Dışarı tıklayınca kapan" kodu yazıyorsan yanlış yoldasın: Popover, Menu ya da Dialog kullan.

## 3. Yaz

- Dosya: `src/components/<ad>.tsx`. Bileşen adı İngilizce, arayüz metni projenin dilinde.
- Renk ve boyut token'lardan. Kontrol yüksekliği `h-control`, köşe `rounded-field` ya da `rounded-button`.
- Sınıf birleştirme `cn()` ile; dışarıdan gelen `className` en sonda.
- Durum yalnız renkle anlatılmaz.
- Kapanış hareketi açılıştan kısa, `motion-reduce:` karşılığı var.
- Bileşen kendi dış boşluğunu (margin) vermez.
- Birden çok yerde kullanılacaksa `@container` ile kendi genişliğine uyar.
- Etkileşim varsa dosyanın başında `'use client'`.

## 4. Kontrol

- `npx avlu-kit check` temiz.
- Yalnız klavyeyle kullan: Tab, Enter, Esc, oklar. Odak görünür ve kaybolmaz.
- Açık ve koyu tema, rahat ve sıkı yoğunluk, 360 px.
- Uzun metin, boş veri, hata ve yükleniyor durumu.
