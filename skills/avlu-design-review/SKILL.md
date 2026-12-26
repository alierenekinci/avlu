---
name: avlu-design-review
description: Bir sayfayı ya da ekranı avlu tasarım kurallarına göre denetler, bulguları önem sırasıyla yazar. Kullanıcı "tasarımı incele", "nasıl görünüyor", "neden kötü duruyor", "mobilde bak" dediğinde ve yeni bir sayfa bittiğinde kullan.
---

# Tasarım denetimi

`.claude/avlu/` altındaki üç kural dosyasını oku. Sayfaya mümkünse tarayıcıda 390 ve 1280 px'te, açık ve koyu temada bak. Bakamıyorsan yalnız koddan denetlediğini söyle.

## Koddan tara

Aşağıdaki komutlar arayüz klasöründe çalışır (`src` yerine projenin klasörünü yaz):

```bash
grep -rnE 'text-\[[0-9.]+(px|rem)' src --include=*.tsx          # ölçek dışı yazı
grep -rnE '(bg|text|border)-(gray|slate|zinc|neutral|white|black)' src --include=*.tsx   # token dışı renk
grep -rnE '<(button|input|select)\b' src --include=*.tsx        # kit yerine ham öğe
grep -rnE 'mousedown|pointerdown' src --include=*.tsx           # elle yazılmış dışarı tıklama
grep -rnE 'uppercase|tracking-wide' src --include=*.tsx         # büyük harfli etiket
```

Her sonuç hata değildir; bağlamına bak.

## Gözle bak

1. **İlk ekran:** Beş saniyede ne satıldığı ve ne yapılacağı belli mi? Tek ana düğme var mı?
2. **Hiyerarşi:** Gözünü kıs. En büyük şey en önemli şey mi?
3. **Ritim:** Art arda aynı düzen var mı? Boş kalan kutu var mı?
4. **Metin:** Başlıklar yalnız okunduğunda hikâyeyi anlatıyor mu? Uydurma sayı var mı?
5. **Mobil:** Yana kayma, kesilen metin, 44 px altı düğme, hover'a bağlı işlev?
6. **Durumlar:** Boş, yükleniyor, hata, uzun metin?
7. **Yapma listesi:** `tasarim.md` 7. bölüm.

## Yaz

Bulguları önem sırasıyla ver: **Engel** (kullanılamıyor), **Önemli** (yanıltıyor ya da çirkin), **İnce ayar**.
Her biri: nerede (dosya:satır), ne, nasıl düzelir. En çok 10 bulgu. İyi olan bir şeyi de söyle ki düzeltirken bozulmasın.
Kullanıcı yalnız inceleme istediyse kodu değiştirme.
