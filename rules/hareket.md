# Hareket kuralları

Hareket bir şeyi açıklar: ne açıldı, ne değişti, nereden geldi. Açıklamıyorsa kaldır.

## Hangi durumda ne

| Durum | Araç | Süre |
|---|---|---|
| Basma, üzerine gelme | `transition-colors` | 150 ms |
| Menü, balon, seçim | Bileşende hazır | 150 ms |
| Pencere, kenar paneli | Bileşende hazır | 250-300 ms |
| Ürünün durum değiştirmesi | `StickyScroll` ya da kullanıcı kontrolü | 500-700 ms |
| Bölümün belirmesi | `Reveal` | Kaydırmaya bağlı |

- Eğri: `ease-avlu`. Sıçrayan (bounce) eğri yok.
- Yalnız `opacity`, `translate`, `scale`, `rotate` ve renk canlandırılır. Genişlik ve yükseklik yalnız `Accordion` ve kenar çubuğu gibi yer değiştiren parçada.
- `Reveal` sayfada en çok iki üç kez. İlk ekrana hiç konmaz.
- Kendi kendine dönen, sonsuz animasyon yok (yükleniyor göstergesi dışında).

## Kaydırma

- Kaydırma hızına ve yönüne dokunma; kaydırmayı ele geçiren kütüphane ekleme.
- `StickyScroll` 2-4 adım. Bütün metin sayfada durur, yalnız görsel değişir.
- Sürekli değişim gerekiyorsa `useScrollProgress` `--progress` değişkenini yazar; React'i her karede yeniden çizdirme.

## Hareketi azalt

Kullanıcı cihazında hareketi azalttıysa bileşenler anında geçiş yapar, `Reveal` hiç çalışmaz.
Yazdığın her yeni animasyona `motion-reduce:transition-none` ya da `motion-reduce:animate-none` ekle ve öyle dene.

Önce CSS kullan. CSS yetmiyorsa (sürükleme, öğelerin yer değiştirmesi) `motion` kütüphanesini öner; kullanıcı onaylamadan ekleme.
