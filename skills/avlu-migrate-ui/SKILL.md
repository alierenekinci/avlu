---
name: avlu-migrate-ui
description: Var olan bir React ekranını avlu kitine taşır, davranışı değiştirmeden. Kullanıcı "bu ekranı avlu'ya geçir", "eski arayüzü taşı", "shadcn'den geç" ya da "bileşenleri kitle değiştir" dediğinde kullan.
---

# Ekran taşı

Bir seferde **tek ekran**. İşlev, metin ve adresler aynı kalır; yeni özellik ekleme.

## 1. Hazırlık

- Ayrı dalda çalış. Projenin kendi CLAUDE.md kuralları önce gelir.
- React 19 ve Tailwind CSS 4 gerekir. Eskiyse dur, yükseltmeyi ayrı iş olarak öner.
- Ekranın testlerini çalıştır ve sonucu not et. Mümkünse önceki halin 390 ve 1280 px görüntüsünü al.
- `npx avlu-kit init` çalıştır. Projede aynı adlı token'lar varsa (`--color-accent`, `--color-surface`, `--color-ink`, `--color-line` gibi) taşınmamış ekranların rengi değişir: çakışanları bul, kullanıcıya göster ve nasıl ilerleneceğini sor.

- `npx avlu-kit check --baseline` çalıştır: taşınmamış ekranların ihlali kaydedilir, yeni yazılan denetlenir.

## 2. Eşle

| Eski | avlu |
|---|---|
| `<button className="…">` | `Button` |
| `<input>`, etiket, hata metni | `Field` + `Input` |
| Elle yazılmış açılır liste, dışarı tıklama kodu | `Menu`, `Popover`, `Select` |
| `window.confirm`, özel onay penceresi | `useConfirm` |
| Silme onayı, geri alınabilen işte | `useUndo` |
| Satır sonundaki "…" menüsü | `RowActions` |
| Liste üstündeki arama kutusu | `Toolbar` + `SearchField` |
| `toLocaleString`, elle para ve tarih yazımı | `useFormat` |
| Tablo + arama + sıralama | `DataTable` |
| Üst çubuk, kenar çubuğu | `AppShell` |
| Gri kutu, "Yükleniyor…" | `Skeleton`, `PageSkeleton`, `EmptyState`, `ErrorState` |
| Dönen halka, yüzde çubuğu | `Spinner`, `Progress`, `TaskProgress` |
| `{error.message}` | `useErrorText` |
| Baş harfli daire | `Avatar` |
| Renkli durum yazısı | `StatusBadge`; serbest etiket `Tag` |
| Ayar satırı ve "Kaydet" düğmesi | `SettingRow` + `useAutosave` |
| Dosya sürükleme alanı | `FileDrop` + `FileList` |
| Mesaj yazma kutusu | `Composer` |
| Tema düğmesi, `localStorage` tema kodu | `useAppearance`, `ThemeButton` |
| `text-[13px]`, `text-[12.5px]` | `text-small`, `text-caption` |
| Soluk gri metin | `text-ink-2` |
| `duration-200`, `transition-all` | `duration-base`, `transition-colors` |
| `font-bold` | `font-semibold` |

Radix'ten geçerken: `asChild` yerine `render={<Bileşen />}`, `data-[state=open]` yerine `data-open`.
Karşılığı olmayan özel parçayı zorlama; olduğu gibi bırak ve listele.

## 3. Bitir

- Aynı testler geçiyor. Kırılan test davranış değişikliği gösteriyorsa testi değil kodu düzelt.
- `npx avlu-kit check` temiz; sayı azaldıysa `npx avlu-kit check --baseline` ile kaydı düşür.
- Taşınan ekranı `tests/avlu.spec.ts` listesine ekle ve çalıştır (yoksa `npx avlu-kit test`). Taşınmamış ekranları ekleme; bulguları eski koddan gelir.
- Klavye kısayolları ve adres parametreleri çalışıyor.
- Artık kullanılmayan bileşeni silmeden önce başka yerde kullanılmadığını doğrula.
- Kullanıcıya yaz: neler değişti, neler bilerek bırakıldı, önceki ve sonraki görüntü.
