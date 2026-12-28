# Metin kuralları

- Kullanıcının gördüğü şeyi adıyla söyle: "Bildirimler", "Webhook ayarları" değil.
- Düğme ne yapacağını söyler: "Siparişi sil". "Tamam", "Gönder", "Buraya tıkla" yok.
- Fiil kipi tek olsun. Kit "sen" der: "Kaydet", "Adresini yaz". Projen "siz" diyorsa hepsi "Kaydedin" olur (`labels` ile); ikisi karışmaz.
- Aynı iş her yerde aynı adla geçer: düğme "Sipariş ekle" ise pencere başlığı "Sipariş ekle", bildirim "S-1065 eklendi".
- Başlık bir şey iddia eder: "Gece, mum kadar kalır". "Özelliklerimiz" bir şey söylemez.
- Türkçede yalnız ilk harf büyük: "Sipariş ekle", "Sipariş Ekle" değil.
- Boş ekran ilk adımı gösterir: "Henüz sipariş yok" + "Sipariş ekle".
- Sayı koyuyorsan nasıl ölçüldüğünü yaz. Bilmiyorsan sayı koyma, kullanıcıya sor.

## Hata

- Ne olduğunu ve ne yapılacağını söyler: "Sunucu yanıt vermedi. Bağlantını kontrol edip tekrar dene."
- "HTTP 500", "undefined", JSON ve yığın izi kullanıcıya gösterilmez. `useErrorText()` durum kodunu cümleye çevirir.
- Suçlamaz ve özür dilemez. "Geçersiz giriş" yerine "Telefon 10 haneli olmalı".
- Yazılan ne kaybolduysa söyle, kaybolmadıysa onu da söyle: "Yazdıkların duruyor."

## Durum

İşin durumu bütün ekranlarda aynı beş sözcüktür: Taslak, Sürüyor, Yarım kaldı, Tamamlandı, Hata (`StatusBadge`).
Bekleme yazısı ne yapıldığını söyler: "Dosya okunuyor", "Lütfen bekleyin" değil. Yazı okunacak kadar durur, titreşmez (`TaskProgress`).

## Biçim

Sayı, para, tarih ve boyut yalnız `useFormat()` ile yazılır.

- ₺1.250, %15, 1,5 MB. Kısaltma açık yazılır: "₺125 bin", "125 B" değil.
- Yakın tarih "bugün", "dün"; bir haftadan eskisi "30 Kasım". Gün farkı takvim gününe göre sayılır, 24 saate göre değil.
- Kart, kimlik ve hesap numarası baştan ve sondan okunur, ortası gizlenir: `format.mask`.
- Tamamı BÜYÜK yazılmış ad düzeltilir: `titleCase`.
- Türkçe büyük/küçük harf: `toLocaleLowerCase('tr-TR')`. CSS `uppercase` kullanacaksan `<html lang="tr">` olmalı.

## Kanıtsız söz

"En iyi", "%100 güvenli", "asla", "anında", "yapay zekâ destekli" yazma; ne yaptığını yaz. "İstediğin an bırak" ve "kart istemez" yalnız gerçekten öyleyse.
Teknik sözcüğü karşılığıyla değiştir: "senkronizasyon" yerine "eşitleme", "render" yerine "çizim".
