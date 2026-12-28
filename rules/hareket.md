# Hareket kuralları

Hareket bir şeyi açıklar: ne açıldı, ne değişti, nereden geldi. Açıklamıyorsa kaldır.

## Hangi durumda ne

| Durum | Süre | Araç |
|---|---|---|
| Basma, küçük geri bildirim | `duration-fast` (100 ms) | Bileşende hazır |
| Üzerine gelme, renk, menü | `duration-base` (150 ms) | `transition-colors` |
| Bir parçanın yer değiştirmesi | `duration-move` (250 ms) | Kenar çubuğu, `Accordion` |
| Pencere, panel, bildirim açılışı | `duration-enter` (300 ms) | Bileşende hazır |
| Hepsinin kapanışı | `duration-exit` (200 ms) | `data-ending-style:duration-exit` |
| Ürünün durum değiştirmesi | `duration-stage` (600 ms) | `StickyScroll` ya da kullanıcı kontrolü |
| Bölümün belirmesi | Kaydırmaya bağlı | `Reveal` |

- Süreyi sayıyla yazma (`duration-200`): token'lar hareketi azaltma tercihini duyar, sayı duymaz.
- Kapanış açılıştan kısadır: kullanıcı işini bitirmiştir, bekletme.
- Klavye kısayoluyla ve günde onlarca kez yapılan iş hareketsizdir (sekme değiştirme, satır seçme).
- Panel açılıp kapanırken içindeki metin yeniden satır kırmaz: genişliği değil, yeri canlandır.
- Eğri: `ease-avlu`. Sıçrayan (bounce) eğri yok.
- Yalnız `opacity`, `translate`, `scale`, `rotate` ve renk canlandırılır. Genişlik ve yükseklik yalnız `Accordion`, ilerleme çubuğu ve kenar çubuğu gibi yer değiştiren parçada. `transition-all` yazma.
- `Reveal` sayfada en çok iki üç kez. İlk ekrana hiç konmaz; betik çalışmazsa içerik yine görünür.
- Kendi kendine dönen, sonsuz animasyon yok (yükleniyor göstergesi dışında).
- Sayfa girişi yalnız saydamlıktır (`avlu-page`); kayan sayfa içindeki pencereyi yerinden oynatır.
- Pencereyi `{open && <Dialog />}` diye söküp takma, `open` ver: sökülen pencerenin kapanışı oynamaz.
- Hata, alanı bir kez titretir (`avlu-shake`) ve metni kalır. Titreme tek başına bir şey söylemez.

## Kaydırma

- Kaydırma hızına ve yönüne dokunma; kaydırmayı ele geçiren kütüphane ekleme.
- `StickyScroll` 2-4 adım. Bütün metin sayfada durur, yalnız görsel değişir.
- Sürekli değişim gerekiyorsa `useScrollProgress` `--progress` değişkenini yazar; React'i her karede yeniden çizdirme.
- Yana kayan şerit dikey tekeri yutmaz: imleç üstündeyken sayfa aşağı kaymaya devam eder.

## Hareketi azalt

Hareketi iki yer azaltır: cihazın ayarı ve uygulamadaki tercih (`useAppearance` → `motion`). İkisinde de bileşenler anında geçiş yapar, `Reveal` hiç çalışmaz.
Yazdığın her yeni animasyona `motion-reduce:animate-none` ekle ve öyle dene. JavaScript ile başlattığın harekette önce `prefersReducedMotion()` sor.
Kendiliğinden oynayan video durur, yerine kapak görseli kalır.
Sunucuda çizilen sayfada ilk çizim saate, rastgele sayıya, pencere genişliğine ya da hareket tercihine bakmaz; yoksa React sayfayı baştan çizer ve içerik sıçrar.

Önce CSS kullan. CSS yetmiyorsa (sürükleme, öğelerin yer değiştirmesi) `motion` kütüphanesini öner; kullanıcı onaylamadan ekleme.
