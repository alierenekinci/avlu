# Sürüm notları

## 0.3.0 (29 Aralık 2026)

Gerçek bir üründe uzun uğraşla verilen tasarım kararları kite taşındı. Ne neden eklendi: [plan](docs/plan-0.3.md).

**Yeni**

- **Kurulan siteyi denetleyen testler.** `npx avlu-kit test` sayfalarını bulur ve Playwright testini yazar. Her sayfa 11 ekran boyunda, iki temada ölçülür: taşma, kesilen yazı, örtüşme, dokunma alanı, kontrast, başlık sırası, kırık bağlantı ve daha fazlası. Kendi testinde `expectClean(page)`.
- **`avlu-write-tests` skill'i:** sitenin kendi akışlarını, boş, hata ve uzun metin durumlarını sınayan testleri yazar.
- **Uygulama ekranı:** `RecordList`, `NavTabs`, `Notifications`, `AccountMenu`, `Tour`, `SettingRow` ve `useAutosave`, `Composer`, `FileDrop`, `TaskProgress`, `Tree`, `MonthCalendar`, grafikler, `Avatar`, `Tag`, `StatusBadge`, `Meter`, `PageSkeleton`, `ErrorBoundary`.
- **Tanıtım sitesi:** açılan üst menü, duyuru çubuğu, çerez izni, tarayıcı çerçevesi, ürün klibi, kart ızgarası, numaralı akış, iletişim formu, içindekilerli yazı.
- **Sekiz yeni örnek sayfa:** liste, kayıt ayrıntısı, ayarlar, giriş, kurulum, yazışma, yazı, iletişim.
- **Kullanıcı tercihleri:** tema (sistem, açık, koyu), hazır vurgu renkleri, yazı boyutu, hareketi azaltma (`useAppearance`, `appearanceScript`).
- **Kod denetimi:** `npx avlu-kit check` ölçek dışı yazı, renk, köşe, süre ve elle yazılmış kontrolleri dosya ve satırıyla bulur. Eski projede `--baseline`.
- **Yazım:** `useFormat` para, tarih, boyut ve süreyi her yerde aynı yazar; `useErrorText` durum kodunu cümleye çevirir; `useUndo` silineni geri alır.
- **Token'lar:** süreler, köşe ölçeği, başlık fontu, grafik renkleri, güvenli alan. `avlu-kit/strict.css` Tailwind'in kendi ölçeğini kapatır.
- **Kurallar:** uygulama ekranı, telefon, tanıtım sitesi ve test dosyaları.

**Düzelen**

- Menü daraltılmışken Ctrl/⌘ + K çalışmıyordu.
- `Field` içindeki `Segmented` seçenekleri ekran okuyucuda hep aynı adla okunuyordu.
- Karşılaştırma tablosu telefonda ekranın yarısını satır adına ayırıyordu.
- Uzun ve boşluksuz adlar bazı sayfaları birkaç piksel taşırıyordu.

**Yükseltirken**

1. `npm i avlu-kit@latest`, sonra `npx avlu-kit init`: skill ve kurallar yenilenir.
2. Tailwind CSS 4.1 ya da üstü gerekir.
3. Sınıf verilmemiş yazı artık 17 px'tir (sıkı yoğunlukta 15 px); önceden tarayıcının 16 px'iydi.
4. `AppShell` 700-1023 px arasında çekmece yerine simge şeridi gösterir.

Projene kopyaladığın bölümler değişmez. Yenisini almak için `npx avlu-kit add <ad> --force`.

## 0.2.0 (npm'de yayınlanmadı)

Bulma ve karşılaştırma parçaları: `ChipGroup`, `HeatMatrix`, `Combobox`, `Slider`, `MediaItem`, `RangeTrack`, `SpecList`, `FilterPanel`, `VideoEmbed`.

## 0.1.0

İlk sürüm.
