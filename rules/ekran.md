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

## 2. Menü

- Üç kademe: telefonda çekmece, 700 px'ten sonra simge şeridi, 1024 px'ten sonra tam menü. `AppShell` yapar.
- Yan panel açılınca menü şeride iner, kapanınca döner. Kullanıcının seçimi değişmez.
- Aynı anda tek satır etkindir (`aria-current="page"`). Alt sayfadayken üst satır etkin kalır.
- Rozet yalnız kullanıcıdan iş bekleyen sayıdır. Şeritte sayı yerine nokta görünür.
- Sayfa değişince içerik başa döner: `pageKey`.
- Sığmayan sekme alt satıra inmez, "⋯" içine girer (`NavTabs`).
- Her yere tek arama vardır: `CommandSearch`. Boşken son açılanlar üstte durur (`recentKey`), sonuçlar türüne göre gruplanır.
- Sayfa bağlantısı gerçek bağlantıdır (`href`): yeni sekmede açılır, üzerine gelince önceden yüklenir.

## 3. Hangi seçim, hangi parça

| İş | Parça |
|---|---|
| Sayfanın bölümünü değiştirmek | `Tabs variant="line"` |
| Komşu sayfaya geçmek | `NavTabs` |
| Aynı veriyi süzmek | `ChipGroup`; 6'dan çok seçenekte `Select` |
| Aynı veriyi başka biçimde görmek | `Segmented` |
| Bir ayarı açıp kapatmak | `Switch` |
| Kaydı incelemek | `SidePanel`: liste yerinde kalır |
| Kaydı baştan sona düzenlemek | Kendi sayfası, üstünde `Breadcrumbs` |
| 1-4 alanlık kısa iş | `Dialog` |
| Adı öne çıkan kayıtlar | `RecordList` |
| Sütunları karşılaştırılan kayıtlar | `DataTable` |

Sayı, seçeneğin içinde parantezsiz durur: "Kargoda 12".

## 4. Bekleme, boşluk, hata

Dördü birbirinden ayrı görünür. En sık yapılan hata, alınamayan veriyi boş ya da 0 göstermektir.

| Durum | Göster |
|---|---|
| Bekleniyor | `Skeleton`, gelecek içeriğin yüksekliğinde. `StatRow` değeri `undefined` |
| Alınamadı | `ErrorState` ve tekrar dene. `StatRow` değeri `null` |
| Hiç kayıt yok | `EmptyState`: tek cümle, ilk adımı atan tek düğme |
| Süzgeçten sonuç çıkmadı | `EmptyState`: süzgeci temizleyen düğme |

- 300 ms'den kısa bekleme gösterilmez; `Skeleton` ve `Button loading` bunu kendisi yapar.
- Bütün sayfa bekleniyorsa `PageSkeleton`: başlık yazılıdır, yalnız içerik beklenir. Tek başına "Yükleniyor…" yazma.
- Yenileme sırasında eski veri ekranda kalır, iskelete dönülmez.
- Hata metni durum kodu değil cümledir: `useErrorText()`. Çizim hatası yalnız o bölümü düşürür: `ErrorBoundary`.

## 5. Uzun süren iş

- 3 saniyeyi aşan işte ne yapıldığını yaz: "Faturalar hazırlanıyor" (`TaskProgress`). Geçen süre görünür.
- Yüzdeyi yalnız ölçüyorsan yaz. Ölçülmüyorsa `value={null}`.
- Durdurma düğmesi gönderme düğmesinden ayrıdır; ikisi aynı yerde yer değiştirmez.
- Kullanıcı sayfadan ayrılabiliyorsa bunu söyle ve bitince bildir.
- Yüklenen dosyanın ilerlemesi ve hatası kendi satırında kalır (`FileList`). Biri olmadıysa diğerleri durmaz.

## 6. Eylemler

- **Geri alınabiliyorsa sorma, yap ve geri aldır:** `useUndo`. Geri alınamıyorsa sor: `useConfirm`. İkisi birden olmaz.
- Çok pahalı silme basılı tutularak onaylanır: `useConfirm({ hold: true })`.
- Onay penceresinde odak "Vazgeç" üstündedir. Silen düğme ne sildiğini yazar.
- Satırın bir iki sık eylemi görünür, kalanı `RowActions` içindedir. Silen öğe en sonda ve ayrıdır.
- Aynı işin biçimleri (PDF, Excel) ayrı düğme olmaz; "İndir" düğmesinin menüsündedir.
- Seçim başlayınca toplu eylemler listenin üstünde çıkar, satırlar yerinden oynamaz.
- Sonucu en yakın yerde göster: kopyalama düğmenin üstünde, alan hatası alanın altında, kaydın silindiği bildirimde.
- Hata metni düzeltilene kadar kalır ve yazılanı silmez.
- Pasif düğmenin nedeni yanında yazar. Formda düğmeyi pasif yapma: basılınca eksik alanı göster ve oraya odaklan.
- Kaydedilmemiş yazı varken çıkılıyorsa sor. Taslak saklanıyorsa sorma.

## 7. Ayar ekranı

- Solda bölümler, sağda seçili bölüm. Telefonda önce liste, sonra bölüm.
- Satır: solda ad ve tek cümle, sağda tek kontrol (`SettingRow`).
- Ayar değişince kaydolur (`useAutosave`), "Kaydet" düğmesi yoktur. Olmazsa eski değere döner, nedeni satırda kalır.
- Adres bölümü taşır: bağlantı gönderilen kişi aynı bölümü açar. Satıra bağlantı için `SettingRow id`; gelinen satır bir an renklenir.
- Çalışmayan ya da plana dahil olmayan ayar pasif gösterilmez; ya nedenini yaz ya da kaldır.

## 8. Hesap, sınır, ilk kullanım

- Hesap menüsünde kim olduğun, planın ve kullandığın miktar durur (`AccountMenu`).
- Kota %80'de uyarır, dolunca kırmızı olur (`Meter`). Dolduğunda çıkan pencere ne olduğunu, ne zaman yenileneceğini ve "Daha sonra" seçeneğini yazar (`limit-dialog`).
- İlk kullanımda sırayla: boş ekranın tek düğmesi, sonra başlangıç listesi (`setup-checklist`), en son tur (`Tour`). Üçü birden açılmaz.
- Tur ve yenilikler penceresi bir kez çıkar, Esc ile kapanır, bir daha açılacağı yer hesap menüsüdür.
- 0-10 sorusu (`feedback` → `ScoreQuestion`) bir iş bitince ve bir kez sorulur, işin ortasında sorulmaz.
- Aynı bildirim iki kez çıkmaz. Kaçırılmaması gereken bilgi bildirimde değil, `Notifications` ya da `Banner` içindedir.

## 9. Grafik

- Soru yoksa grafik yok: başlık soruyu yanıtlar ("Satış üç haftadır artıyor").
- Tek sayı için grafik çizme, `StatRow` kullan. Karşılaştırma çubuk, zaman çizgi, en çok 5 parçalı bütün halka.
- Eksen sıfırdan başlar (çubuk) ve yuvarlak sayılarla artar. İki ayrı birim tek grafikte olmaz.
- Çubuk süzgeç olabilir (`onSelect`): seçilmeyenler solar, liste süzülür.
- Ölçülmemiş değer sıfır değildir: `null`.

## 10. Klavye ve odak

- Pencere kapanınca odak onu açan düğmeye döner; silinen satırdan sonra listede kalır.
- Esc önce en içteki şeyi kapatır: dolu arama, sonra pencere.
- Hazır kısayollar: Ctrl/⌘ + K arama, Ctrl/⌘ + B menü. Yenisini `useShortcut` ile ekle: yazı alanında çalışmaz.
- Kısayol yalnız sık iş için ve `Kbd` ile görünür. Dokunmatikte ipucu çizilmez.

## 11. Dar pencere

- En çok kırılan yer telefon değil, 1024-1440 px dizüstüdür: kenar çubuğu ve yan panel birlikte açıkken dene.
- Yan panel açıkken asıl içeriğe en az 520 px kalır; sığmıyorsa panel üstte açılır (`SidePanel` bunu yapar).
- Yüzen düğme (yardım, geri bildirim) asıl sütunun içinde durur; yan panele, alt çubuğa ve son satıra binmez.
- Yüzlerce kaydı birden çizme: `DataTable step` ya da sunucuda sayfalama.
- Araç çubuğu daralınca düğmeler alt satıra iner ya da menüye girer; üst üste binmez, kesilmez.
- Satırın adı en son kısalır. Önce ikincil bilgi gizlenir (`hideBelow`).
