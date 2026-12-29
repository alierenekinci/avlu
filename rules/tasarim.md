# Tasarım kuralları

Amaç: ürünün kendisini öne çıkaran, sakin ve ferah sayfalar. Kurallar ölçülebilir; "ferah olsun" yerine sayı verir.

Ayrıntılar: [ekran.md](ekran.md) (uygulama ekranı), [tanitim.md](tanitim.md) (tanıtım sitesi), [mobil.md](mobil.md) (telefon), [hareket.md](hareket.md) (animasyon), [metin.md](metin.md) (yazım), [test.md](test.md) (denetim).

## 1. Önce karar ver

Sayfayı yazmadan önce tek cümleyle yanıtla:

1. Kim bakıyor, bu sayfada tek ne yapacak?
2. Akılda kalacak **tek an** ne? (Kandil örneğinde: ziyaretçi lambayı kendisi kısıyor.) Cesareti oraya harca, gerisini sakin tut.
3. Ürünü ne gösterecek? Gerçek ekran, fotoğraf ya da canlı örnek. Yoksa kullanıcıdan iste; süs görseli uydurma.

## 2. İki yoğunluk

| | Rahat (varsayılan) | Sıkı (`data-density="compact"`) |
|---|---|---|
| Nerede | Tanıtım, fiyat, içerik | Panel, liste, form ekranı |
| Kontrol | 44 px, yuvarlak düğme | 36 px, 8 px köşe |
| Gövde yazı | 17 px | 15 px |
| Bölüm arası | `Section` (80-160 px) | `space-y-5` |

`AppShell` sıkı yoğunluğu kendisi açar. Dokunmatik ekranda iki yoğunlukta da kontrol 44 px olur. Pencere daralınca yoğunluk değişmez, yalnız yerleşim değişir.

## 3. Yazı

- Yalnız 8 adım: `text-display`, `text-title-1`, `text-title-2`, `text-title-3`, `text-lead`, `text-body`, `text-small`, `text-caption`. Köşeli parantezle boyut yazma.
- `display` sayfada bir kez ve en çok iki kısa sözcük. Bölüm başlığı `title-1`, alt başlık `title-2`, kart başlığı `title-3`.
- Ağırlık: başlık 600, vurgu 500, metin 400. Daha kalını yok.
- Satır en çok 75 karakter (`max-w-read`). Başlık en çok 3 satır.
- İkincil metin `text-ink-2`. Daha soluk ton yok: kontrast 4,5:1 altına iner.
- Rakam sütunlarında `tabular-nums`. Sipariş no, kod, adres gibi harfi harfine okunan değer `font-mono`.
- Yazı duran kutuya sabit yükseklik verme (`min-h-` ver): kullanıcı yazıyı büyütebilir, çeviri uzayabilir.

## 4. Renk

- Renkler yalnız token'lardan. `bg-gray-100`, `#fff`, `text-white` yazma.
- Vurgu rengi tıklanan şeyi gösterir. Süs için kullanma; bir ekranda tek dolgulu (`solid`) düğme olsun.
- Derinliği zemin tonu verir: `ground` → `sunken` → `surface`. Gölge yalnız yüzen parçada (menü, pencere, bildirim).
- Koyu sahne: `<Section theme="dark">`. Sayfada en çok iki kez, bir anlamı varsa.
- Durum rengi (ok, warn, danger) tek başına anlam taşımaz; yanında metin olur. Bu renkler marka ya da grafik rengi olarak kullanılmaz.
- `chart-1` … `chart-5` yalnız grafikte ve hep bu sırayla. Altıncı seri yok: "Diğer" altında topla.
- Metin içindeki bağlantının altı çizilidir; yalnız renkle ayrılmaz.

## 5. Köşe

Küçük parçanın köşesi küçük, büyüğünki büyüktür. Ara değer yazma.

| Sınıf | Nerede |
|---|---|
| `rounded-sm`, `rounded-md` | Onay kutusu, satır içi kod, küçük işaret |
| `rounded-lg` | Küçük simge kutusu, küçük görsel, liste satırı |
| `rounded-button`, `rounded-field` | Düğme; alan ve seçim kutusu |
| `rounded-popup` | Menü, balon, bildirim |
| `rounded-panel` | Kutu, kart, tablo |
| `rounded-dialog` | Pencere |
| `rounded-card` | Tanıtım sayfasındaki büyük kart ve ekran görüntüsü |
| `rounded-full` | Çip, avatar, durum noktası |

İç içe köşede iç yarıçap = dış yarıçap − aradaki boşluk, en az 4 px. İkisi aynı olursa köşe kalın görünür.

## 6. Simge

- Tek takım: `lucide-react`. Çizgi her boyda 1,5 px görünür; kit ayarlar, `strokeWidth` yazma.
- Boy: metin yanında `size-4`, düğmede `size-5`. Kutu içinde `IconTile`: 28, 40 ya da 56 px.
- İki farklı iş aynı simgeyi kullanmaz. Emoji simge yerine geçmez.
- Yanında adı yoksa düğmeye `aria-label` ver.

## 7. Düzen

- Genişlik: `max-w-page` (1120 px) içerik, `max-w-wide` (1440 px) görsel, `max-w-read` metin (en çok 672 px; küçük yazıda ve dar fontta kendiliğinden daralır).
- Kenar payı `px-gutter`, bölüm boşluğu `py-section`, başlık altı `mb-heading`, iki sütun arası `gap-columns`. Elle bölüm boşluğu verme.
- Varsayılan hizalama sola. Bölüm başlıkları aynı sol kenardan başlar. Ortalama yalnız `ProductHero` gibi tek öğeli sahnede.
- Art arda iki bölüm aynı düzende olmasın.
- Hepsi aynı boyda kart dizisi yapma. Biri önemliyse `BentoGrid` ile büyüt, hepsi eşitse `card-grid` ya da çizgili liste kullan. Üç sütunlu ızgarada iki kart kalırsa boşluk bırakma, iki sütun yap (`card-grid` bunu yapar).
- Kart içine kart koyma.
- Izgara sütununu `minmax(0,1fr)` ile daraltılabilir yaz; yoksa uzun bir dosya adı sayfayı taşırır.

## 8. Genişlikler

- 344 px'ten başla, 1920 px'e kadar dene. Sayfa hiçbir genişlikte yana kaymaz; geniş tablo yalnız kendi içinde kayar.
- Birden çok yerde kullanılan parça ekrana değil kendi genişliğine bakar: `@container` ve `@xl:`.
- Hiçbir işlev yalnız hover'a bağlı olmaz. Önemli bilgi `Tooltip` içinde durmaz; `Term` ya da görünür metin kullan.
- Tam yükseklik `svh` ile verilir, `vh` ile değil.
- Kayan alan kaydığını belli eder: yana `avlu-fade-x`, aşağı `avlu-fade-y`.

## 9. Kullanıcının tercihleri

- Tema üç seçeneklidir: sistem, açık, koyu. Varsayılan sistemdir (`useAppearance`).
- Koyu tema açığın tersi değildir; ikisi ayrı seçilir ve ayrı denenir. Ürün görseli ve kâğıt `bg-media` üstünde durur.
- Kâğıda her zaman açık tema basılır; menü ve düğmeler basılmaz (`print:hidden`).
- Tercih ekranında her seçenek hemen etkisini gösterir, "Kaydet" düğmesi yoktur.

## 10. Yapma listesi

Bunlar sayfayı "yapay zekâ yapmış" gibi gösterir:

- Başlık üstünde küçük BÜYÜK HARFLİ etiket
- Başlıkta tek sözcüğü renkli ya da italik yapmak
- Sıra olmayan içeriğe 01 / 02 / 03
- Mor-mavi geçişli zemin, parlayan kenar, cam efektli kart
- Her bölüme aşağıdan yukarı beliren animasyon
- Üç eşit özellik kartı, her birinde yuvarlak içinde simge
- Uydurma sayı, uydurma müşteri yorumu, uydurma logo

## 11. Font

`--font-sans` Apple cihazlarda sistem fontunu, diğerlerinde Inter'i kullanır. SF Pro dosyasını projeye koyma: lisansı web'e gömmeye izin vermiyor.
Marka fontu varsa projenin CSS'inde `@theme { --font-sans: … }` ile, yalnız başlıklar için `--font-heading` ile değiştir. Sayı ve tablo başlık fontuyla yazılmaz.

## 12. Denetim

Kodda aranabilen kuralları `npx avlu-kit check`, ekranda ölçülebilenleri `npx avlu-kit test` ile yazılan testler denetler ([test.md](test.md)).
Bilerek uymadığın satırın üstüne nedenini yaz:

```tsx
{/* avlu-izin: ürünün kendi ışık rengi */}
<span className="bg-[#ffc987]" />
```

Tailwind'de olmayan bir sınıf (`text-title`, `rounded-panl`) hata vermez, sessizce hiçbir şey yapmaz. Token adını ezberden yazma.
