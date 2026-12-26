# Metin kuralları

- Kullanıcının gördüğü şeyi adıyla söyle: "Bildirimler", "Webhook ayarları" değil.
- Düğme ne yapacağını söyler: "Siparişi sil". "Tamam", "Gönder", "Buraya tıkla" yok.
- Aynı iş her yerde aynı adla geçer: düğme "Sipariş ekle" ise pencere başlığı "Sipariş ekle", bildirim "S-1065 eklendi".
- Başlık bir şey iddia eder: "Gece, mum kadar kalır". "Özelliklerimiz" bir şey söylemez.
- Türkçede yalnız ilk harf büyük: "Sipariş ekle", "Sipariş Ekle" değil.
- Hata ne olduğunu ve ne yapılacağını söyler: "Sunucu yanıt vermedi. Bağlantını kontrol edip tekrar dene."
- Boş ekran ilk adımı gösterir: "Henüz sipariş yok" + "Sipariş ekle".
- Sayı koyuyorsan nasıl ölçüldüğünü yaz. Bilmiyorsan sayı koyma, kullanıcıya sor.
- Türkçe sayı ve tarih: `Intl.NumberFormat('tr-TR')`, `Intl.DateTimeFormat('tr-TR')`. Yüzde işareti önde: %15.
- Türkçe büyük/küçük harf: `toLocaleLowerCase('tr-TR')`. CSS `uppercase` kullanacaksan `<html lang="tr">` olmalı.
