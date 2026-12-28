---
name: avlu-design-review
description: Bir sayfayı ya da ekranı avlu tasarım kurallarına göre denetler, bulguları önem sırasıyla yazar. Kullanıcı "tasarımı incele", "nasıl görünüyor", "neden kötü duruyor", "mobilde bak" dediğinde ve yeni bir sayfa bittiğinde kullan.
---

# Tasarım denetimi

`.claude/avlu/` altındaki kural dosyalarını oku (`ekran.md` yalnız uygulama ekranı, `tanitim.md` yalnız tanıtım sitesi için). Sayfaya mümkünse tarayıcıda 390 ve 1280 px'te, açık ve koyu temada bak. Bakamıyorsan yalnız koddan denetlediğini söyle.

## Koddan tara

```bash
npx avlu-kit check src                                   # ölçek, renk, süre, vh, hareket, elle yazılmış kontrol
npx playwright test tests/avlu.spec.ts                   # taşma, örtüşme, dokunma, kontrast, yapı (yoksa: npx avlu-kit test)
grep -rnE '<(button|input|select)\b' src --include=*.tsx  # kit yerine ham öğe
```

`avlu-izin:` yorumlarının, `data-avlu-izin` özniteliklerinin ve testteki `skip` satırlarının nedenini de oku; geçerli değilse bulgu yaz.
Testin ölçtüğünü yeniden elle arama; gözünü aşağıdaki sorulara ayır.
Her sonuç hata değildir; bağlamına bak.

## Gözle bak

1. **İlk ekran:** Beş saniyede ne satıldığı ve ne yapılacağı belli mi? Tek ana düğme var mı?
2. **Hiyerarşi:** Gözünü kıs. En büyük şey en önemli şey mi?
3. **Ritim:** Art arda aynı düzen var mı? Boş kalan kutu var mı?
4. **Metin:** Başlıklar yalnız okunduğunda hikâyeyi anlatıyor mu? Uydurma sayı var mı?
5. **Mobil:** Yana kayma, kesilen metin, 44 px altı düğme, hover'a bağlı işlev?
6. **Durumlar:** Boş, yükleniyor, hata, uzun metin? Alınamayan veri boş ya da 0 görünüyor mu?
7. **Kesinti:** Kendiliğinden açılan pencere, içeriği örten çerez bandı, üst üste duyuru var mı?
8. **Yapma listesi:** `tasarim.md` 10. bölüm.

## Yaz

Bulguları önem sırasıyla ver: **Engel** (kullanılamıyor), **Önemli** (yanıltıyor ya da çirkin), **İnce ayar**.
Her biri: nerede (dosya:satır), ne, nasıl düzelir. En çok 10 bulgu. İyi olan bir şeyi de söyle ki düzeltirken bozulmasın.
Kullanıcı yalnız inceleme istediyse kodu değiştirme.
