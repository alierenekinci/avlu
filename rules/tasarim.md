# Tasarım kuralları

Amaç: ürünün kendisini öne çıkaran, sakin ve ferah sayfalar. Kurallar ölçülebilir; "ferah olsun" yerine sayı verir.

Ayrıntılar: [ekran.md](ekran.md) (uygulama ekranı), [hareket.md](hareket.md) (animasyon), [metin.md](metin.md) (yazım).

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

`AppShell` sıkı yoğunluğu kendisi açar. Dokunmatik ekranda iki yoğunlukta da kontrol 44 px olur.

## 3. Yazı

- Yalnız 8 adım: `text-display`, `text-title-1`, `text-title-2`, `text-title-3`, `text-lead`, `text-body`, `text-small`, `text-caption`. Köşeli parantezle boyut yazma.
- `display` sayfada bir kez ve en çok iki kısa sözcük. Bölüm başlığı `title-1`, alt başlık `title-2`, kart başlığı `title-3`.
- Ağırlık: başlık 600, vurgu 500, metin 400. Daha kalını yok.
- Satır en çok 75 karakter (`max-w-read`). Başlık en çok 3 satır.
- İkincil metin `text-ink-2`. Daha soluk ton yok: kontrast 4,5:1 altına iner.
- Rakam sütunlarında `tabular-nums`.

## 4. Renk

- Renkler yalnız token'lardan. `bg-gray-100`, `#fff`, `text-white` yazma.
- Vurgu rengi tıklanan şeyi gösterir. Süs için kullanma; bir ekranda tek dolgulu (`solid`) düğme olsun.
- Derinliği zemin tonu verir: `ground` → `sunken` → `surface`. Gölge yalnız yüzen parçada (menü, pencere, bildirim).
- Koyu sahne: `<Section theme="dark">`. Sayfada en çok iki kez, bir anlamı varsa.
- Durum rengi (ok, warn, danger) tek başına anlam taşımaz; yanında metin olur.

## 5. Düzen

- Genişlik: `max-w-page` (1120 px) içerik, `max-w-wide` (1440 px) görsel, `max-w-read` (672 px) metin.
- Kenar payı `px-gutter`, bölüm boşluğu `py-section`. Elle bölüm boşluğu verme.
- Varsayılan hizalama sola. Ortalama yalnız `ProductHero` gibi tek öğeli sahnede.
- Art arda iki bölüm aynı düzende olmasın.
- Hepsi aynı boyda kart dizisi yapma. Biri önemliyse `BentoGrid` ile büyüt, hepsi eşitse çizgili liste kullan.
- Kart içine kart koyma.
- İç içe köşede iç yarıçap = dış yarıçap − aradaki boşluk, en az 4 px. İkisi aynı olursa köşe kalın görünür.

## 6. Mobil ve masaüstü

- 360 px'ten başla, 1920 px'e kadar dene. Sayfa hiçbir genişlikte yana kaymaz; geniş tablo yalnız kendi içinde kayar.
- Birden çok yerde kullanılan parça ekrana değil kendi genişliğine bakar: `@container` ve `@xl:`.
- Hiçbir işlev yalnız hover'a bağlı olmaz. Önemli bilgi `Tooltip` içinde durmaz; `Term` ya da görünür metin kullan.
- Dokunma alanı en az 44 px.
- Tam yükseklik `svh` ile verilir, `vh` ile değil.
- Yana kayan şerit kaydığını belli eder: `avlu-fade-x` sınıfı görünmeyen ucu soldurur.

## 7. Yapma listesi

Bunlar sayfayı "yapay zekâ yapmış" gibi gösterir:

- Başlık üstünde küçük BÜYÜK HARFLİ etiket
- Başlıkta tek sözcüğü renkli ya da italik yapmak
- Sıra olmayan içeriğe 01 / 02 / 03
- Mor-mavi geçişli zemin, parlayan kenar, cam efektli kart
- Her bölüme aşağıdan yukarı beliren animasyon
- Üç eşit özellik kartı, her birinde yuvarlak içinde simge
- Uydurma sayı, uydurma müşteri yorumu, uydurma logo

## 8. Font

`--font-sans` Apple cihazlarda sistem fontunu, diğerlerinde Inter'i kullanır. SF Pro dosyasını projeye koyma: lisansı web'e gömmeye izin vermiyor.
Marka fontu varsa projenin CSS'inde `@theme { --font-sans: … }` ile değiştir.

## 9. Denetim

Kodda aranabilen kurallar otomatik denetlenir: `npx avlu-kit check`. Bilerek uymadığın satırın üstüne nedenini yaz:

```tsx
{/* avlu-izin: ürünün kendi ışık rengi */}
<span className="bg-[#ffc987]" />
```

Tailwind'de olmayan bir sınıf (`text-title`, `rounded-panl`) hata vermez, sessizce hiçbir şey yapmaz. Token adını ezberden yazma.
