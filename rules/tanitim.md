# Tanıtım sitesi kuralları

Ana sayfa, ürün, fiyat, yazı ve iletişim sayfaları için. Görünüş kuralları [tasarim.md](tasarim.md) içinde.

## Sayfanın akışı

1. **Açılış:** ne olduğu, kime olduğu, ürünün kendisi. İki düğme: asıl eylem ve "nasıl çalışır".
2. **Kanıt:** ürün gerçek ekranıyla ya da çalışan bir parçasıyla gösterilir (`BrowserFrame`, `ProductClip`).
3. **Anlatım:** her bölüm tek şey söyler. Bölümün cümlesi yoksa bölüm yoktur.
4. **Sorular:** gerçekten sorulanlar; cevap ilk cümlededir.
5. **Çağrı:** baştaki düğmeyle aynı iş, aynı ad. Yeni vaat eklenmez.

Üst menüde en çok 5 öğe olur. Açılan panelde her bağlantının altında ne işe yaradığı yazar. Panel tıklamayla ve klavyeyle de açılır, imleç oraya giderken kapanmaz (`NavMenu`).

## Dürüst içerik

- Ölçmediğin sayıyı, almadığın yorumu, çalışmadığın markanın logosunu koyma.
- "En iyi", "lider", "devrim" yazma. Yerine ne yaptığını yaz.
- "İstediğin an bırak", "kart istemez" yalnız gerçekten öyleyse yazılır; koşulu varsa koşulu da yanında durur.
- Fiyatın yanında dönem, para birimi ve KDV durumu yazar. Yıllık seçilince ödenecek toplam görünür.

## Kesintiler

- **Duyuru çubuğu** aynı anda bir tanedir, tek cümledir, kapatılınca o duyuru bir daha çıkmaz (`announcement-bar`).
- **Çerez izni** sayfayı kilitlemez ve içeriği örtmez. Kabul ve ret aynı boy ve renktedir, hiçbir kutu önceden işaretli değildir. İzin gelmeden ölçüm betiği yüklenmez (`consent-banner`).
- Kendiliğinden açılan pencere, çıkarken durduran pencere ve sahte geri sayım yok.

## Form

- Yalnız yanıt vermek için gereken alanlar. Telefon numarası zorunlu değildir.
- Eksik alan varsa ilkine odaklanılır; hata alanın altındadır ve yazılanı silmez.
- Sonuç formun yerinde görünür: ne oldu, sıradaki adım ne, ne zaman. Form çalışmazsa kullanılacak adres yanında durur (`contact-form`).

## Görsel ve video

- Görselde `width` ve `height` yazar; yoksa sayfa açılırken kayar. İlk ekrandaki görsel hemen, gerisi yaklaşınca yüklenir.
- Ürün klibi sessizdir, 15 saniyeyi geçmez, ekrana girince oynar, çıkınca durur, her zaman durdurulabilir. Hareketi azaltan kişide kapak görseli durur.
- Yazı fontu ve betik kendi sunucundan gelir. Dış adres sayfayı yavaşlatır ve ziyaretçiyi başkasına bildirir.

## Yazı sayfası

- Satır en çok 75 karakter, gövde 17 px, satır aralığı 1,65 (`Prose`).
- Üç ve daha çok başlık varsa içindekiler: geniş ekranda yanda durur, telefonda yazının üstünde kapalıdır (`TableOfContents`).
- Bölüme gidince başlık üst çubuğun altında kalmaz.

## Arama motoru ve paylaşım

Her sayfada kendi `<title>`, `description`, tek `h1`, `lang` ve kanonik adres vardır. Paylaşım görseli ürünün kendisini gösterir.
