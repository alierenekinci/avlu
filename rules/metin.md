# Metin kuralları

- Kullanıcının gördüğü şeyi adıyla söyle: "Bildirimler", "Webhook ayarları" değil.
- Düğme ne yapacağını söyler: "Siparişi sil". "Tamam", "Gönder", "Buraya tıkla" yok.
- Fiil kipi tek olsun. Kit "sen" der: "Kaydet", "Adresini yaz". Projen "siz" diyorsa hepsi "Kaydedin" olur (`labels` ile); ikisi karışmaz.
- Aynı iş her yerde aynı adla geçer: düğme "Sipariş ekle" ise pencere başlığı "Sipariş ekle", bildirim "S-1065 eklendi".
- Başlık bir şey iddia eder: "Gece, mum kadar kalır". "Özelliklerimiz" bir şey söylemez.
- Türkçede yalnız ilk harf büyük: "Sipariş ekle", "Sipariş Ekle" değil.
- Hata ne olduğunu ve ne yapılacağını söyler: "Sunucu yanıt vermedi. Bağlantını kontrol edip tekrar dene."
- Boş ekran ilk adımı gösterir: "Henüz sipariş yok" + "Sipariş ekle".
- Sayı koyuyorsan nasıl ölçüldüğünü yaz. Bilmiyorsan sayı koyma, kullanıcıya sor.
- Sayı, para ve tarih yalnız `useFormat()` ile yazılır: ₺1.250, %15, 30 Kasım, dün. Kısaltma açık yazılır: "₺125 bin", "125 B" değil.
- Türkçe büyük/küçük harf: `toLocaleLowerCase('tr-TR')`. CSS `uppercase` kullanacaksan `<html lang="tr">` olmalı.
