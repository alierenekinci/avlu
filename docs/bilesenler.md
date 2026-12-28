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
| `Menu`, `RowActions` | İşlem listesi; satırın "⋯" menüsü | Silen öğe en sonda, `separated` ile ayrı |
| `useToast` | İşlem sonucu | Hata kendiliğinden kapanmaz |
| `useUndo` | Geri alınabilir işlem | Sonucu hemen göster; asıl iş `commit` içinde |
| `CopyButton` | Kopyalama | Sonucu düğme gösterir, ayrıca bildirim çıkarma |
| `Banner` | Sayfa üstü duyuru | Tek eylem; işlem sonucu için `useToast` |
| `CodeInput` | Tek kullanımlık kod | `Field` içinde; son hanede `onComplete` |
| `Steps` | Sıralı işin neresindeyiz | Sıra yoksa kullanma |
| `Kbd` | Klavye kısayolu ipucu | `keys="mod+k"`; dokunmatikte görünmez |
| `Card`, `Panel` | Gruplama | Kart içine kart koyma |
| `DataTable` | Arama, sıralama, ayrıntı satırı | Bütün satırları tarayıcıda tutar; binlerce kayıtta sunucuda sayfala |
| `Badge`, `StatRow` | Durum ve ölçü | Değer `undefined` iskelet, `null` "—" olur |
| `Skeleton`, `EmptyState`, `ErrorState` | Durum ekranları | İskelet 300 ms sonra belirir |

## Bulma ve karşılaştırma

Çok kayıtlı bir listeyi süzmek, karşılaştırmak ve seçmek için. Birlikte kullanımı: katalogdaki "Bulma ve karşılaştırma".

| Bileşen | Ne için | Dikkat |
|---|---|---|
| `ChipGroup` | Süzgeç seçenekleri, yanında sonuç sayısı | `count: 0` olan gizlenir; tek seçim için `multiple={false}` |
| `ActiveFilters` | Seçilmiş süzgeçleri kaldırma | Listenin hemen üstüne koy |
| `Segmented` | 2-4 seçenekten biri | İçerik değiştiriyorsa `Tabs` |
| `HeatMatrix` | İki boyutta dağılım ve seçim | Sayı da yazar; anlam yalnız renkte değil |
| `Combobox` | Uzun listeden arayarak ekleme | Seçince alan boşalır |
| `SearchField` | Listeyi süzen arama | Sunucuda aranıyorsa `delay={250}`; sonuç sayısı `status` |
| `Slider`, `RangeSlider` | Yaklaşık değer, iki uçlu aralık | `format` ile birimi yaz |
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
| `PageHeader`, `Breadcrumbs` | Ekran başlığı ve eylemleri; alt sayfada konum |
| `Toolbar` | Liste üstü: arama, süzgeç, görünüm, eylem |
| `SidePanel` | Seçilen kaydın ayrıntısı; `resizeKey` verilince genişliği ayarlanır ve hatırlanır |
| `Sheet` | Kenardan gelen panel; uzun ayrıntı için `size="lg"`, altta eylem için `footer` |
| `FilterPanel` | Süzgeçler: geniş ekranda yerinde, telefonda tam ekran |
| `Rail` | Telefonda kayan, genişte ızgara olan şerit |
| `ActionBar` | Ekranın altında seçim özeti |
| `CommandSearch` | Ctrl/⌘ + K ile arama |

## Hareket

`Reveal`, `useScrollProgress`. Kurallar: [hareket.md](../rules/hareket.md).

## Yazım ve yardımcılar

`useFormat()` para, sayı, yüzde ve tarihi bütün uygulamada aynı yazar. Değer yoksa "—" döner. Sunucu bileşeninde `createFormat('tr-TR', 'TRY')`.

| | Sonuç |
|---|---|
| `format.money(1250)` | ₺1.250 |
| `format.moneyShort(1250000)` | ₺1,3 milyon |
| `format.percent(0.15)` | %15 |
| `format.date('2026-11-30')` | 30 Kasım |
| `format.relative(d)` | bugün, dün, 3 gün önce |

`AvluProvider` (metin, dil, para birimi), `tr` ve `en` (hazır metinler), `useLabels`, `useLocale`, `useDensity`, `useMedia`, `cn`, `fold` (Türkçe harf duyarsız karşılaştırma), `buttonVariants`.

## Sık kullanılanlar

Geri alınabilen silme:

```tsx
const undoable = useUndo()

function remove(order) {
  hide(order.id)
  undoable({ title: `${order.id} silindi`, undo: () => show(order.id), commit: () => api.remove(order.id) })
}
```

Geri alınamayan silme:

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
