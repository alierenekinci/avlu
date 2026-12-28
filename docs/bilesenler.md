# Bileşenler

Canlı örnekler için `npm run dev`. Bütün prop'ların açıklaması editörde görünür.

## Temel

| Bileşen | Ne için | Dikkat |
|---|---|---|
| `Button` | Eylem | Ekranda tek `solid`. Bağlantı için `render={<a href="…" />}` |
| `HoldButton` | Geri alınamayan iş | Basılı tutulur; çoğu zaman `useConfirm({ hold: true })` yeter |
| `TextLink` | Metin içi ya da tek başına bağlantı | `variant="standalone"` ok işaretini kendisi koyar |
| `Tabs` | Aynı yerde görünüm değiştirme | 2-4 seçenek `segmented`, fazlası `line` |
| `Accordion` | Soru-cevap | Kapalı içerik sayfada aranabilir |
| `Dialog`, `DialogClose` | Kısa iş | Telefonda alttan açılır, tutamaçtan çekilince kapanır; geniş form için `size="lg"` |
| `useConfirm` | Geri alınamaz işlem | `confirmDialog` çıktıya konmalı |
| `Popover`, `Term`, `Tooltip` | Ek bilgi | `Tooltip` dokunmatikte görünmez |
| `Menu`, `RowActions` | İşlem listesi; satırın "⋯" menüsü | `danger` öğe kendiliğinden sona gider. `items` alt menü, `checked` aç/kapat |
| `useToast` | İşlem sonucu | Hata kendiliğinden kapanmaz; aynı bildirim iki kez çıkmaz |
| `useUndo` | Geri alınabilir işlem | Sonucu hemen göster; asıl iş `commit` içinde |
| `CopyButton`, `CopyField` | Kopyalama | Sonucu düğme gösterir, ayrıca bildirim çıkarma |
| `Banner` | Sayfa üstü duyuru | Tek eylem; işlem sonucu için `useToast` |
| `Hint` | Bir kez kapatılan ipucu | `id` ile hatırlanır |
| `Kbd` | Klavye kısayolu ipucu | `keys="mod+k"`; dokunmatikte görünmez |
| `Card`, `Panel` | Gruplama | Kart içine kart koyma |
| `Divider` | Çizgi, ortasında yazı | "ya da" |
| `ThemeButton` | Açık ve koyu tema | "Sistem" seçeneği ayar ekranında: `useAppearance` |

## Form ve ayar

| Bileşen | Ne için | Dikkat |
|---|---|---|
| `Field`, `Input`, `Textarea` | Form alanı | `error` verilince alan hatalı sayılır. `autoSize` yazdıkça büyütür |
| `Select` | 5 ve üstü seçenek | `Field` dışındaysa `aria-label` ver |
| `Checkbox` | Formla birlikte kaydedilen seçim | |
| `Switch` | Anında etki eden ayar | `SettingRow` içinde boş bırakılır |
| `SettingGroup`, `SettingRow` | Ayar ekranı | Satır başına tek kontrol. `id` verilen satır bağlantıyla açılır |
| `useAutosave` | Anında kaydedilen ayar | Olmazsa eski değere döner, nedeni satırda kalır |
| `PasswordInput`, `PasswordStrength` | Parola | Yeni parolada `autoComplete="new-password"` |
| `CodeInput` | Tek kullanımlık kod | `Field` içinde; son hanede `onComplete` |
| `FileDrop`, `FileList` | Dosya yükleme | Uymayan dosyanın nedenini kendisi yazar; ilerleme ve hata satırda kalır |
| `Composer` | Yazışma kutusu | Enter gönderir; taslağı `useStored` ile sakla |
| `Steps` | Sıralı işin neresindeyiz | Sıra yoksa kullanma |

## Bekleme ve ilerleme

| Bileşen | Ne için | Dikkat |
|---|---|---|
| `Skeleton`, `PageSkeleton` | Gelecek içeriğin yeri | 300 ms sonra belirir. `kind` gelecek içeriğe uymalı |
| `Spinner` | Yeri belli olmayan kısa bekleme | |
| `Progress` | Ne kadar kaldı | Ölçülmüyorsa `value={null}`; yüzde uydurma |
| `ProgressRing` | Küçük halka | Ortasına en çok üç karakter |
| `Meter` | Kota ve doluluk | %80'de uyarır, dolunca kırmızı olur |
| `TaskProgress` | Saniyeler süren iş | Ne yapıldığını ve geçen süreyi yazar |
| `EmptyState`, `ErrorState` | Boş ve hatalı bölüm | |
| `ErrorBoundary` | Çizim hatası | Yalnız o bölüm hata gösterir |

## Kayıt

| Bileşen | Ne için | Dikkat |
|---|---|---|
| `RecordList` | Kayıt listesi | Ad en son kısalır. `selected` verilince toplu eylem |
| `DataTable` | Arama, sıralama, seçme, ayrıntı satırı | Bütün satırları tarayıcıda tutar; binlerce kayıtta sunucuda sayfala. Telefonda kart için `narrow="cards"` |
| `Tree` | İç içe liste | Oklarla gezilir |
| `Avatar`, `AvatarStack` | Kişi ve kurum | Yanında adı yoksa `label` ver |
| `IconTile` | Simge kutusu | Üç boy: 28, 40, 56 px |
| `Badge`, `StatusBadge`, `Tag` | Ölçü, durum, etiket | İşin durumu hep `StatusBadge`; takılan ad `Tag` |
| `StatRow` | Yan yana ölçüler | `undefined` iskelet, `null` "—". `onSelect` verilince listeyi süzer |
| `ShowMore` | Uzun metni kesme | Sığıyorsa düğme çıkmaz |
| `MonthCalendar` | Ay görünümü | Dar yerde nokta; seçilen günün listesini altına sen koy |

## Grafik

| Bileşen | Ne için | Dikkat |
|---|---|---|
| `BarChart` | Tek ölçünün karşılaştırması | `onSelect` ile listeyi süzer |
| `LineChart` | Zamanla değişim | En çok 5 seri, tek birim |
| `DonutChart` | Bütünün parçaları | En çok 5 dilim, fazlası "Diğer" |
| `Sparkline` | Satır içi eğilim | Yanına en düşük ve en yükseği yaz |

Ölçülmemiş değer `null` verilir: çubuk çizilmez, çizgi orada kopar. Seri renkleri `chart-1` … `chart-5` sırayla gelir; süzünce sırası değişmesin.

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
| `SpecList` | Teknik özellikler | `note` terimi açıklar |
| `ToggleButton` | Listeye ekle, takip et | |
| `VideoEmbed` | YouTube videosu | Oynatılana kadar yalnız kapak görseli yüklenir |

Çok sütunlu tabloda `DataTable` için `pinned` ver: ilk sütun ve başlık yerinde kalır.

## Düzen

| Bileşen | Ne için |
|---|---|
| `Section`, `SectionHeading` | Tanıtım sayfasının ritmi. `blend` zemini yumuşak karıştırır |
| `AppShell` | Telefonda çekmece, tablette simge şeridi, genişte tam menü; Ctrl/⌘ + B daraltır |
| `Sidebar` | Yalnız menü listesi |
| `AccountMenu`, `Notifications` | Hesap satırı ve bildirim zili; `AppShell` içinde `footer` ve `topbar` |
| `PageHeader`, `Breadcrumbs` | Ekran başlığı, alt sayfada konum. `secondary` telefonda "⋯" içine girer |
| `NavMenu` | Tanıtım sitesinin açılan üst menüsü; telefonu `navbar` bölümü çözer |
| `NavTabs` | Komşu sayfalar arası geçiş; sığmayan "⋯" içinde |
| `Toolbar` | Liste üstü: arama, süzgeç, görünüm, eylem. `filterCount` verilince dar yerde süzgeçler katlanır |
| `SidePanel` | Seçilen kaydın ayrıntısı; `resizeKey` verilince genişliği ayarlanır ve hatırlanır |
| `Sheet` | Kenardan gelen panel; uzun ayrıntı için `size="lg"`, altta eylem için `footer` |
| `FilterPanel` | Süzgeçler: geniş ekranda yerinde, telefonda tam ekran |
| `Rail` | Telefonda kayan, genişte ızgara olan şerit |
| `ActionBar` | Ekranın altında seçim özeti; bildirimler üstünde durur |
| `CommandSearch` | Ctrl/⌘ + K ile arama. `recentKey` son açılanları hatırlar, `group` sonuçları böler, sunucuda arama için `onQueryChange` ve `loading` |
| `Tour` | İlk kullanım turu; bir kez açılır |
| `Prose`, `TableOfContents` | Yazı sayfası ve içindekiler |

## Hareket

`Reveal`, `useScrollProgress`. Kurallar: [hareket.md](../rules/hareket.md).

## Yazım

`useFormat()` para, sayı, yüzde ve tarihi bütün uygulamada aynı yazar. Değer yoksa "—" döner. Sunucu bileşeninde `createFormat('tr-TR', 'TRY')`.

| | Sonuç |
|---|---|
| `format.money(1250)` | ₺1.250 |
| `format.moneyShort(1250000)` | ₺1,3 milyon |
| `format.percent(0.15)` | %15 |
| `format.date('2026-11-30')` | 30 Kasım |
| `format.relative(d)` | bugün, dün, 3 gün önce |
| `format.period(d)` | Bugün, Bu hafta, Geçen hafta, Kasım |
| `format.duration(80000)` | 1 dk. 20 sn. |
| `format.bytes(1536000)` | 1,5 MB |
| `format.mask('TR330006100519')` | TR3•••••••••19 |

`titleCase` tamamı büyük yazılmış adı düzeltir. `fold` Türkçe harf duyarsız karşılaştırır.

## Yardımcılar

| | Ne yapar |
|---|---|
| `AvluProvider` | Metin, dil, para birimi, bildirim alanı |
| `useAppearance`, `appearanceScript` | Tema, vurgu rengi, yazı boyutu, hareket tercihi: [tema.md](tema.md) |
| `useErrorText` | Durum kodunu ya da hatayı anlaşılır cümleye çevirir |
| `useStored` | Tarayıcıda hatırlanan küçük tercih |
| `useShortcut` | Klavye kısayolu; yazı alanında çalışmaz |
| `useAnnounce` | Sonucu ekran okuyucuya söyler |
| `useFileDrop` | Bir alanı ya da bütün sayfayı dosya bırakılabilir yapar |
| `useDock` | Alta yapışan kendi çubuğunu bildirimlere duyurur |
| `prefersReducedMotion` | JavaScript ile hareket başlatmadan önce sor |

Ayrıca: `tr` ve `en` (hazır metinler), `useLabels`, `useLocale`, `useDensity`, `useMedia`, `cn`, `buttonVariants`.

## Test

`avlu-kit/test` parçası Playwright ister (`@playwright/test`, `@axe-core/playwright`). `npx avlu-kit test` ilk dosyayı yazar.

| | Ne yapar |
|---|---|
| `siteTests({ pages })` | Listedeki her sayfa için görünüm ve yapı testlerini tanımlar. `sizes`, `themes`, `skip`, `colors`, `links`, `screenshots` ile ayarlanır |
| `expectClean(page)` | Kendi testinde o anki hâli ölçer: açık pencere, hata durumu, dolu form |
| `audit(page)` | Aynı ölçümü yapar, bulguları dizi olarak döner |

Neyin ölçüldüğü ve izin verme: [test.md](../rules/test.md).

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

Anında kaydedilen ayar:

```tsx
const mail = useAutosave(settings.mail, (on) => api.save({ mail: on }))

<SettingRow label="E-posta bildirimi" {...mail.row}>
  <Switch checked={mail.value} onCheckedChange={mail.set} />
</SettingRow>
```

Yüklenemeyen veri:

```tsx
const errorText = useErrorText()

if (query.error) return <ErrorState onRetry={query.refetch}>{errorText(query.error)}</ErrorState>
```

Tablo:

```tsx
<DataTable
  label="Siparişler"
  rows={orders}
  rowKey={(o) => o.id}
  columns={[
    { id: 'no', header: 'Sipariş', cell: (o) => o.id, sortValue: (o) => o.id },
    { id: 'tutar', header: 'Tutar', align: 'end', hideBelow: 'md', cell: (o) => format.money(o.total), sortValue: (o) => o.total },
  ]}
/>
```

Next.js'te sütun tanımı fonksiyon içerdiği için `DataTable` kullanan dosyanın başında `'use client'` olmalı.
