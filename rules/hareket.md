# Hareket kuralları

Hareket bir şeyi açıklar: ne açıldı, ne değişti, nereden geldi. Açıklamıyorsa kaldır.

## Hangi durumda ne

| Durum | Araç | Açılış | Kapanış |
|---|---|---|---|
| Basma, üzerine gelme | `transition-colors` | 150 ms | 150 ms |
| Menü, balon, seçim | Bileşende hazır | 150 ms | 100 ms |
| Pencere, kenar paneli, bildirim | Bileşende hazır | 300 ms | 200 ms |
| Ürünün durum değiştirmesi | `StickyScroll` ya da kullanıcı kontrolü | 500-700 ms | |
| Bölümün belirmesi | `Reveal` | Kaydırmaya bağlı | |

- Kapanış açılıştan kısadır: kullanıcı işini bitirmiştir, bekletme. `data-ending-style:duration-200`.
- Klavye kısayoluyla ve günde onlarca kez yapılan iş hareketsizdir (sekme değiştirme, satır seçme).
- Panel açılıp kapanırken içindeki metin yeniden satır kırmaz: genişliği değil, yeri canlandır.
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
