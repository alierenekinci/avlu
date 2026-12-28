# Uygulama ekranı kuralları

Liste, ayrıntı, form ve ayar ekranları için. Kullanıcı bu ekranlara her gün gelir: aradığını hep aynı yerde bulmalı.

## 1. Sıra

Her ekran yukarıdan aşağı aynı sırayla kurulur. İhtiyaç olmayan satır atlanır, yeri değişmez.

1. `Banner`: yalnız kullanıcının bir şey yapması gerekiyorsa
2. `PageHeader`: ad, en çok bir cümle, sağda en çok bir dolgulu düğme. Ad menüdekiyle aynıdır
3. `Tabs variant="line"`: sayfanın bölümleri
4. `Toolbar`: arama, süzgeçler, görünüm; ikincil eylemler sağda
5. İçerik

Sayfada tek `h1` vardır, o da `PageHeader` içindedir. Sayfa genişliğini `AppShell` verir; ekran kendi genişliğini koymaz, dar form solda durur. Böylece ekran değişince başlık yerinden oynamaz.

## 2. Hangi seçim, hangi parça

| İş | Parça |
|---|---|
| Sayfanın bölümünü değiştirmek | `Tabs variant="line"` |
| Aynı veriyi süzmek | `ChipGroup`; 6'dan çok seçenekte `Select` |
| Aynı veriyi başka biçimde görmek | `Segmented` |
| Bir ayarı açıp kapatmak | `Switch` |
| Kaydı incelemek | `SidePanel`: liste yerinde kalır |
| Kaydı baştan sona düzenlemek | Kendi sayfası, üstünde `Breadcrumbs` |
| 1-4 alanlık kısa iş | `Dialog` |

Sayı, seçeneğin içinde parantezsiz durur: "Kargoda 12".

## 3. Bekleme, boşluk, hata

Dördü birbirinden ayrı görünür. En sık yapılan hata, alınamayan veriyi boş ya da 0 göstermektir.

| Durum | Göster |
|---|---|
| Bekleniyor | `Skeleton`, gelecek içeriğin yüksekliğinde. `StatRow` değeri `undefined` |
| Alınamadı | `ErrorState` ve tekrar dene. `StatRow` değeri `null` |
| Hiç kayıt yok | `EmptyState`: tek cümle, ilk adımı atan tek düğme |
| Süzgeçten sonuç çıkmadı | `EmptyState`: süzgeci temizleyen düğme |

- 300 ms'den kısa bekleme gösterilmez; `Skeleton` ve `Button loading` bunu kendisi yapar.
- 3 saniyeyi aşan işte ne yapıldığını yaz: "Faturalar hazırlanıyor". Yüzdeyi bilmiyorsan uydurma.
- Yenileme sırasında eski veri ekranda kalır, iskelete dönülmez.

## 4. Eylemler

- **Geri alınabiliyorsa sorma, yap ve geri aldır:** `useUndo`. Geri alınamıyorsa sor: `useConfirm`. İkisi birden olmaz.
- Satırın bir iki sık eylemi görünür, kalanı `RowActions` içindedir. Silen öğe en sonda ve ayrıdır.
- Sonucu en yakın yerde göster: kopyalama düğmenin üstünde, alan hatası alanın altında, kaydın silindiği bildirimde.
- Hata metni düzeltilene kadar kalır ve yazılanı silmez.
- Pasif düğmenin nedeni yanında yazar. Formda düğmeyi pasif yapma: basılınca eksik alanı göster ve oraya odaklan.

## 5. Klavye ve odak

- Pencere kapanınca odak onu açan düğmeye döner; silinen satırdan sonra listede kalır.
- Esc önce en içteki şeyi kapatır: dolu arama, sonra pencere.
- Kısayol yalnız sık iş için ve `Kbd` ile görünür. Dokunmatikte ipucu çizilmez.

## 6. Dar pencere

- En çok kırılan yer telefon değil, 1024-1440 px dizüstüdür: kenar çubuğu ve yan panel birlikte açıkken dene.
- Yan panel açıkken asıl içeriğe en az 520 px kalır; sığmıyorsa panel üstte açılır (`SidePanel` bunu yapar).
- Araç çubuğu daralınca düğmeler alt satıra iner ya da menüye girer; üst üste binmez, kesilmez.
- Satırın adı en son kısalır. Önce ikincil bilgi gizlenir (`hideBelow`).
