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

## Düzen

| Bileşen | Ne için |
|---|---|
| `Section`, `SectionHeading` | Tanıtım sayfasının ritmi |
| `AppShell` | Kenar çubuğu, telefon menüsü, içerik, yan panel |
| `Sidebar` | Yalnız menü listesi |
| `PageHeader` | Ekran başlığı ve eylemleri |
| `SidePanel` | Seçilen kaydın ayrıntısı |
| `Sheet` | Kenardan gelen panel |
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
