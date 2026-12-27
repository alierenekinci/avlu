# Bileşenler

Canlı örnekler için `npm run dev`. Bütün prop'ların açıklaması editörde görünür.

## Temel

| Bileşen | Ne için | Dikkat |
|---|---|---|
| `Button` | Eylem | Ekranda tek `solid`. Bağlantı için `render={<a href="…" />}` |
| `TextLink` | Metin içi ya da tek başına bağlantı | `variant="standalone"` ok işaretini kendisi koyar |
| `Field`, `Input`, `Textarea` | Form alanı | `error` verilince alan hatalı sayılır |
| `Select` | 5 ve üstü seçenek | `Field` dışındaysa `aria-label` ver |
| `Checkbox` | Formla birlikte kaydedilen seçim | |
| `Switch` | Anında etki eden ayar | |
| `Tabs` | Aynı yerde görünüm değiştirme | 2-4 seçenek `segmented`, fazlası `line` |
| `Accordion` | Soru-cevap | Kapalı içerik sayfada aranabilir |
| `Dialog`, `DialogClose` | Kısa iş | Telefonda alttan açılır |
| `useConfirm` | Geri alınamaz işlem | `confirmDialog` çıktıya konmalı |
| `Popover`, `Term`, `Tooltip` | Ek bilgi | `Tooltip` dokunmatikte görünmez |
| `Menu` | İşlem listesi | |
| `useToast` | İşlem sonucu | Hata kendiliğinden kapanmaz |
| `Card`, `Panel` | Gruplama | Kart içine kart koyma |
| `DataTable` | Arama, sıralama, ayrıntı satırı | Bütün satırları tarayıcıda tutar; binlerce kayıtta sunucuda sayfala |
| `Badge`, `StatRow` | Durum ve ölçü | |
| `Skeleton`, `EmptyState`, `ErrorState` | Durum ekranları | |

## Bulma ve karşılaştırma

Çok kayıtlı bir listeyi süzmek, karşılaştırmak ve seçmek için. Birlikte kullanımı: katalogdaki "Bulma ve karşılaştırma".

| Bileşen | Ne için | Dikkat |
|---|---|---|
| `ChipGroup` | Süzgeç seçenekleri, yanında sonuç sayısı | `count: 0` olan gizlenir; tek seçim için `multiple={false}` |
| `ActiveFilters` | Seçilmiş süzgeçleri kaldırma | Listenin hemen üstüne koy |
| `Segmented` | 2-4 seçenekten biri | İçerik değiştiriyorsa `Tabs` |
| `HeatMatrix` | İki boyutta dağılım ve seçim | Sayı da yazar; anlam yalnız renkte değil |
| `Combobox` | Uzun listeden arayarak ekleme | Seçince alan boşalır |
| `Slider` | Yaklaşık değer | `format` ile birimi yaz |
| `MediaItem`, `MediaFrame` | Görselli kayıt | `fallback` zorunlu: kırık görsel kalmaz |
| `Price` | Fiyat, önceki fiyat, indirim | Önceki fiyat gerçek olmalı |
| `RangeTrack` | Aralıkların kapsamı ve boşluklar | `scale="log"` büyük aralıkta |
| `Sparkline` | Satır içi eğilim | Yanına en düşük ve en yükseği yaz |
| `SpecList` | Teknik özellikler | `note` terimi açıklar |
| `ToggleButton` | Listeye ekle, takip et | |
| `VideoEmbed` | YouTube videosu | Oynatılana kadar yalnız kapak görseli yüklenir |

Çok sütunlu tabloda `DataTable` için `pinned` ver: ilk sütun ve başlık yerinde kalır.

## Düzen

| Bileşen | Ne için |
|---|---|
| `Section`, `SectionHeading` | Tanıtım sayfasının ritmi |
| `AppShell` | Kenar çubuğu, telefon menüsü, içerik, yan panel |
| `Sidebar` | Yalnız menü listesi |
| `PageHeader` | Ekran başlığı ve eylemleri |
| `SidePanel` | Seçilen kaydın ayrıntısı |
| `Sheet` | Kenardan gelen panel; uzun ayrıntı için `size="lg"`, altta eylem için `footer` |
| `FilterPanel` | Süzgeçler: geniş ekranda yerinde, telefonda tam ekran |
| `Rail` | Telefonda kayan, genişte ızgara olan şerit |
| `ActionBar` | Ekranın altında seçim özeti |
| `CommandSearch` | Ctrl/⌘ + K ile arama |

## Hareket

`Reveal`, `useScrollProgress`. Kurallar: [hareket.md](../rules/hareket.md).

## Sık kullanılanlar

```tsx
const toast = useToast()
const [confirm, confirmDialog] = useConfirm()

async function remove() {
  if (!(await confirm({ title: 'Sipariş silinsin mi?', action: 'Siparişi sil', danger: true }))) return
  await api.remove(id)
  toast({ title: 'Sipariş silindi', tone: 'ok' })
}

return <><Button variant="danger" onClick={remove}>Siparişi sil</Button>{confirmDialog}</>
```

```tsx
<DataTable
  label="Siparişler"
  rows={orders}
  rowKey={(o) => o.id}
  columns={[
    { id: 'no', header: 'Sipariş', cell: (o) => o.id, sortValue: (o) => o.id },
    { id: 'tutar', header: 'Tutar', align: 'end', hideBelow: 'md', cell: (o) => money(o.total), sortValue: (o) => o.total },
  ]}
/>
```

Next.js'te sütun tanımı fonksiyon içerdiği için `DataTable` kullanan dosyanın başında `'use client'` olmalı.
