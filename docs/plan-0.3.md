# avlu 0.3 planı

Durum: 0.3.0 ile tamamlandı. Yapılırken değişenler en altta.

Amaç: gerçek bir üründe uzun uğraşla verilen tasarım kararlarını kite taşımak. Kitle kurulan yeni site bu kararları baştan almasın, gözden kaçanı da test yakalasın.

Her satır aynı dört soruyu yanıtlar: karar ne, kitte bugün ne var, ne eklenecek, nasıl denetlenecek. Denetlenemeyen karar kural dosyasına nedeniyle yazılır.

**Denetim sütunu:** `birim` kitin birim testi · `kod` `npx avlu-kit check` · `site` kurulan sitede çalışan görünüm ve yapı testi · `göz` insan bakar.

## 1. Token'lar ve temel stil

| Karar | Bugün | Eklenecek | Denetim |
|---|---|---|---|
| Süreler tek yerden gelir, kapanış açılıştan kısadır | Süreler elle yazılı | `duration-fast/base/exit/move/enter/stage` | birim |
| Kullanıcı hareketi sistem ayarından bağımsız azaltabilir | Yalnız sistem ayarı | `data-motion="reduce"`; bütün süreler tek yerden sıfırlanır | site |
| Başlık fontu gövdeden ayrı seçilebilir | Tek font | `--font-heading`, `--font-mono` | göz |
| Küçük parça küçük köşe, büyük parça büyük köşe | 3 adım, gerisi elle | `rounded-popup/dialog/card`; küçükte `sm/md/lg` | kod |
| Simge çizgisi her boyda 1,5 px görünür | Boya göre 1,3-2 px | Ölçeklenmeyen çizgi, `IconTile` 28/40/56 | göz |
| Vurgu rengi hazır seçeneklerden seçilir, ikisi de AA | Elle 8 değer | `data-accent`: 5 renk, açık ve koyu | birim |
| Kullanıcı yazıyı büyütebilir | Yok | `data-text-size` | site |
| Tema: sistem, açık, koyu; ilk çizimde yanıp sönmez | Uygulamaya bırakılmış | `useAppearance`, `appearanceScript` | site |
| Tema değişimi tek nefeste olur | Yok | Kısa süreli geçiş, hareket azsa yok | göz |
| Yerel alanlar da kit gibi görünür | Yarısı | `accent-color`, dosya düğmesi, kaydırma çubuğu, seçim rengi | göz |
| Yazdırınca koyu tema kâğıda çıkmaz | Yok | Baskıda açık tema, menüler gizli | birim |
| Çentikli telefonda içerik köşeye girmez | Altta var | Dört kenar için `--avlu-safe-*` | site |
| Görünen boy küçük kalır, dokunma alanı 44 px olur | Kontrol büyür | `avlu-hit` | site |
| Dikey kayan listede görünmeyen uç solar | Yalnız yatay | `avlu-fade-y` | göz |
| Başlık ile içerik arası her bölümde aynıdır | Elle `clamp` | `mb-heading`, `gap-columns` | site |
| Bölüm zeminleri keskin çizgiyle ayrılmaz (isteğe bağlı) | Yok | `Section blend` | göz |
| Yanlış sınıf hiç derlenmez (isteğe bağlı) | `check` uyarır | `avlu-kit/strict.css`: Tailwind'in kendi renk ve yazı ölçeği kapanır | birim |
| Uzun ya da boşluksuz metin düzeni bozmaz | Yer yer | Kökte sözcük kırma, ızgaralarda `minmax(0,1fr)` | site |

## 2. Temel bileşenler

| Karar | Eklenecek |
|---|---|
| Ölçülmeyen ilerleme yüzdeyle gösterilmez | `Progress` (`value={null}` akan şerit, `segments` parçalı), `ProgressRing`, `Spinner` |
| Kota %80'de uyarır, dolunca kırmızı olur | `Meter` |
| Uzun iş ne yaptığını, ne kadar sürdüğünü söyler | `TaskProgress`: durum, geçen süre, adımlar; yazı en az 900 ms kalır |
| Durum adları her ekranda aynıdır | `StatusBadge`: taslak, sürüyor, yarım kaldı, tamamlandı, hata |
| Etiket ile durum karışmaz | `Tag` (kaldırılabilir), `Divider` (yazılı) |
| Kişi: fotoğraf, yoksa baş harf, o da yoksa simge | `Avatar`, `AvatarStack` |
| Geri alınamayan silme basılı tutularak onaylanır | `HoldButton`, `useConfirm({ hold: true })` |
| Silen düğme masaüstünde solda, odak "Vazgeç"te | `useConfirm` düzeni |
| Alttan açılan pencere tutamaçtan çekilince kapanır | `Dialog`, `Sheet`; `Dialog size="lg"` |
| Parola gösterilebilir, gücü sözcükle söylenir | `PasswordInput`, `PasswordStrength` |
| Yazdıkça büyüyen alan | `Textarea autoSize` |
| Enter gönderir, Shift+Enter satır açar, yarım harf gönderilmez | `Composer`: taslak, ek, yapıştırılan görsel, ayrı "Durdur" |
| Yüklemede ilerleme kartta, hata kartta kalır | `FileDrop`, `FileList` |
| Liste satırında ad en son kısalır, sağ sütun telefonda alta iner | `RecordList`: seçim, toplu eylem |
| Tablo telefonda karta dönebilir | `DataTable narrow="cards"`, seçim, toplu eylem |
| İç içe liste klavyeyle gezilir | `Tree` |
| Uzun metin solarak kesilir, "Devamını göster" ile açılır | `ShowMore` |
| İpucu bir kez kapatılınca geri gelmez | `Hint` |
| Kopyalanacak değer kendi kutusunda durur | `CopyField` |
| Ayar anında kaydolur, olmazsa eski değere döner | `SettingRow`, `SettingGroup`, `useAutosave` |
| Sayfalar arası sekme haptır, sığmayan "⋯" içine girer | `NavTabs` |
| İskelet gelecek sayfaya benzer, başlık yazılıdır | `PageSkeleton` |
| Grafik klavyeyle okunur, eksen yuvarlak sayıyla artar, tablo hâli vardır | `BarChart`, `LineChart`, `DonutChart`; doğrulanmış seri renkleri |
| Ay görünümü haftanın ilk gününe uyar, telefonda nokta gösterir | `MonthCalendar` |
| Bildirim listesi: okunmamış nokta, "tümünü okundu say" | `Notifications` |
| Hesap menüsü: kim, hangi plan, ne kadar kullandı | `AccountMenu` |
| İlk kullanım turu bir kez açılır, görünmeyen adımı atlar | `Tour` |
| Alt menü telefonda aynı listede açılır; silen öğe kendiliğinden sona gider | `Menu` |
| Ölçü kutusu süzgeç olabilir | `StatRow` öğesinde `onSelect` |
| Aynı bildirim iki kez çıkmaz, alt çubuğun üstünde durur | `useToast` |

**Yardımcılar:** `useAnnounce` (tek canlı bölge), `useErrorText` (durum kodundan insan cümlesi), `useShortcut` (yazı alanında çalışmaz), `useStored`, `format.bytes`, `format.mask`, `titleCase`.

Denetim: her bileşenin tr ve en metni, belgesi ve katalog örneği `birim`; klavye ve odak `site`.

## 3. Uygulama iskeleti

| Karar | Bugün | Eklenecek |
|---|---|---|
| Üç kademe: telefonda çekmece, tablette simge şeridi, genişte tam menü | Tek eşik (1024) | 700 ve 1024 eşikleri; yatay telefon çekmecede kalır |
| Yan panel açılınca menü şeride iner, kapanınca döner; tercih değişmez | Yok | `AppShell` |
| Şeritte adlar gecikmesiz ve sağda; sayı yerine nokta | Gecikmeli, sayı | `Sidebar` |
| Aynı anda tek etkin menü satırı | Denetimsiz | `site` testi |
| Ctrl/⌘ + B menüyü daraltır, yazarken çalışmaz | Yok | `useShortcut` |
| Menü kaydığında ucu solar | Yok | `avlu-fade-y` |
| Sayfa değişince içerik başa döner | Yok | `pageKey` |
| Üst çubuk: konum, arama, bildirim, hesap | Yok | `topbar` |
| Telefonda birincil düğme öne geçer, ikinciller "⋯" içine girer | Hepsi sarar | `PageHeader menu` |
| Telefonda süzgeçler tek düğmenin arkasında | Yok | `Toolbar` |

## 4. Hazır bölümler ve sayfalar

**Tanıtım:** duyuru çubuğu (kimliğiyle hatırlanır), çerez izni (kabul ve ret eşit), çok sütunlu üst menü, tarayıcı çerçevesi, sessiz ürün klibi, kart ızgarası (kart sayısına uyar), numaralı akış, çağrı bölümü, iletişim formu, içindekilerli yazı sayfası.
**Uygulama:** giriş, kurulum adımları, ayarlar, liste, kayıt ayrıntısı, yazışma, sınır penceresi, geri bildirim, başlangıç listesi, yenilikler.

Var olanlarda: `gallery` ilerleme çizgisi, `compare` telefonda satır adı değerlerin üstünde, `pricing` onay işaretli özellikler.

## 5. Kurulan siteyi denetleyen testler

Kit yalnız kendini değil, onunla kurulan siteyi de sınar. `npx avlu-kit test` projeye Playwright testi yazar; ölçümler paketin `avlu-kit/test` parçasından gelir.

**Görünüm**

| Ne ölçülür | Neden |
|---|---|
| Sayfa ve kaplar yana taşmıyor | En sık görülen bozulma |
| Metin kesilmiyor, kontroller üst üste binmiyor, ekran dışına çıkmıyor | Dizüstü genişliğinde kaçar |
| Dokunma alanı 44 px, yazı en az 12 px, giriş alanı telefonda 16 px | iOS küçük alanı büyütüp sayfayı kaydırır |
| Yazı boyutu, köşe ve renk token'lardan | Koyu temada bozulan ilk şey |
| Satır en çok 95 karakter, iç içe en çok bir kaydırma | Okunurluk |
| Kontrast iki temada AA, koyu tema gerçekten koyu | Sınıf var ama renk değişmiyor olabilir |
| Yüklenirken içerik kaymıyor | İskelet boyu yanlışsa |
| Uzun ve boşluksuz metinle düzen ayakta | Örnek veri hep kısa olur |
| Hareket azken içerik görünür | Beliren öğe gizli kalabilir |
| Ekran görüntüsü öncekiyle aynı (isteğe bağlı) | Bilmeden yapılan değişiklik |

**Yapı**

| Ne ölçülür | Neden |
|---|---|
| Tek `h1`, atlamayan başlık sırası, tek `main`, adlı `nav` | Ekran okuyucu ve arama motoru |
| `lang`, başlık, açıklama, `viewport` | |
| Her alanın ve simge düğmesinin adı var | |
| Ekranda tek dolgulu düğme, tek etkin menü satırı, kart içinde kart yok | Kit kuralları |
| Sıra: duyuru, başlık, sekme, araç çubuğu, içerik | Her ekranda aynı yer |
| Başlıklar bütün ekranlarda aynı sol kenarda | Ekran değişince yerinden oynar |
| Kırık bağlantı, kırık görsel, konsol hatası yok | |
| Odak görünüyor, pencere kapanınca geri dönüyor | |

**Cihazlar:** 344, 360, 390, 412, 744, 1024, 1152, 1280×720, 1440, 1920 ve yatay telefon.

**Test yazdırma:** `avlu-write-tests` skill'i kurulan sitenin kendi akışları için de test yazar: her ekranın ana işi, boş, hata ve uzun metin durumu. Yazılan her test, bilerek bozulmuş sayfada kırmızı olduğu görülmeden bitmiş sayılmaz.

**Kitin kendisi:** aynı testler kitin örnek sayfalarında çalışır. Ayrıca her ölçüm için bozuk bir sayfa vardır; ölçüm onu yakalamazsa kitin testi kırılır.

## 6. Bilerek dışarıda kalanlar

Marka, logo, maskot, ürün metinleri ve işe özgü araçlar (belge düzenleyici, sesli komut, sektör hesapları) kite girmez. Aynı görünüm token'larla kurulur: [tema.md](tema.md).

## Aşamalar

1. Token'lar ve temel stil ✓
2. Temel bileşenler ✓
3. Uygulama iskeleti ✓
4. Hazır bölümler ve sayfalar ✓
5. Site testleri, komut ve skill ✓
6. Kurallar, belgeler, sürüm ✓

## Yapılırken eklenenler

Testler kitin kendisinde de kusur buldu; bunlar plana sonradan girdi.

| Bulunan | Yapılan |
|---|---|
| Boşluksuz uzun ad telefonda sayfayı taşırıyordu | Izgara sütunu ve metin kökte daraltılabilir |
| Karşılaştırma tablosunun sabit sütunu telefonda ekranın yarısını kaplıyordu | Satır adı değerlerin üstüne çıkar, yana kaydırma kalktı |
| Kısa adlı sekme ve üst menü bağlantısı 44 px'ten küçüktü | Dokunmatikte genişler |
| Ayar satırındaki seçenekler ekran okuyucuda aynı adla okunuyordu | Her seçenek kendi adıyla okunur; `erisim` denetimi görünen adı okunan adla karşılaştırır |
| Menü daralınca arama kısayolu çalışmıyordu | Kısayol, düğmesi görünen aramayı açar |
| Başlık, açıklaması olmayan ekranda birkaç piksel aşağıda duruyordu | Ad her ekranda aynı yükseklikte |
| Yazdırırken menü kâğıda çıkıyordu | Menü yalnız ekranda çizilir |
| Yazım hatası olan sınıf sessizce geçiyordu | `sinif` denetimi |
| Başka adresten yüklenen betik ve font görünmüyordu | `dis-istek` denetimi |
