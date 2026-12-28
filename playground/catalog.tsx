import {
  Accordion, ActionBar, ActiveFilters, Badge, Banner, Breadcrumbs, Button, Card, Checkbox, ChipGroup, CodeInput, Combobox, CopyButton, Dialog, DialogClose, EmptyState, ErrorState, Field, FilterPanel, HeatMatrix, Input, Kbd, MediaFrame, MediaItem, Menu, PageHeader,
  Popover, Price, Rail, RangeSlider, RangeTrack, RowActions, SearchField, Section, Segmented, Select, Skeleton, Slider, Sparkline, SpecList, StatRow, Steps,
  Switch, Tabs, Term, Textarea, TextLink, ToggleButton, Toolbar, Tooltip, fold, useConfirm, useFormat, useToast, useUndo, type Density, type MatrixSelection,
} from 'avlu-kit'
import { Armchair, Copy, Inbox, LayoutGrid, Plus, List, Pencil, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Charts, Files, People, Planner, Preferences, Records, Sections, Security, Waiting, Writing } from './catalog-more'

const colors = ['ground', 'surface', 'sunken', 'line', 'line-strong', 'ink', 'ink-2', 'accent', 'accent-soft', 'ok', 'warn', 'danger']
const scale = {
  display: 'text-display font-semibold', 'title-1': 'text-title-1 font-semibold', 'title-2': 'text-title-2 font-semibold', 'title-3': 'text-title-3 font-semibold',
  lead: 'text-lead', body: 'text-body', small: 'text-small', caption: 'text-caption',
}

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="grid gap-x-10 gap-y-5 border-t border-line py-10 md:grid-cols-[11rem_minmax(0,1fr)]">
      <h2 className="text-body font-semibold">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

const rooms = ['Salon', 'Mutfak', 'Çalışma odası', 'Balkon']
const budgets = ['1.000 altı', '1.000-3.000', '3.000 üstü']
const stock = [[4, 9, 2, null], [12, 18, 7, 5], [6, 3, 11, null]]

/** Bir arama sayfasının parçaları birlikte: süzgeç, dağılım, sonuç, seçim. */
function Finder() {
  const [room, setRoom] = useState<string[]>(['Mutfak'])
  const [cell, setCell] = useState<MatrixSelection>({ row: null, column: null })
  const [view, setView] = useState<'kart' | 'liste'>('kart')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [budget, setBudget] = useState(3000)
  const [saved, setSaved] = useState(false)
  const [added, setAdded] = useState<string[]>([])
  const filters = room.map((r) => ({ id: r, label: r, onRemove: () => setRoom(room.filter((x) => x !== r)) }))
  return (
    <>
      <div className="grid gap-8 lg:grid-cols-2">
        <HeatMatrix
          label="Oda ve bütçeye göre sandalye sayısı"
          corner="Bütçe"
          columns={rooms.map((label) => ({ label, hint: 'oda' }))}
          rows={budgets.map((label) => ({ label, name: `${label} TL` }))}
          cells={stock.map((r) => r.map((value) => (value === null ? null : { value, note: 'adet', description: 'sandalye' })))}
          selection={cell}
          onSelectionChange={setCell}
        />
        <div className="min-w-0 space-y-5">
          <Button variant="outline" className="lg:hidden" onClick={() => setFiltersOpen(true)}>Süzgeçler</Button>
          <FilterPanel title="Süzgeçler" open={filtersOpen} onOpenChange={setFiltersOpen} resultLabel="Sandalyeleri göster" clearLabel="Temizle" onClear={() => setRoom([])}>
            <ChipGroup legend="Oda" value={room} onValueChange={setRoom} items={rooms.map((value, i) => ({ value, label: value, count: [22, 30, 20, 5][i] }))} />
          </FilterPanel>
          <ActiveFilters items={filters} onClear={() => setRoom([])} />
          <Segmented label="Görünüm" value={view} onValueChange={setView} items={[{ value: 'kart', label: 'Kart', icon: <LayoutGrid aria-hidden /> }, { value: 'liste', label: 'Liste', icon: <List aria-hidden /> }]} />
          <Slider label="Bütçe" value={budget} onValueChange={setBudget} min={500} max={6000} step={100} format={(n) => `${n.toLocaleString('tr-TR')} TL`} />
          <Combobox label="Elindekiler" placeholder="Ürün ara" onSelect={(v) => setAdded((a) => [...new Set([...a, v])])} groups={[{ label: 'Masalar', items: [{ value: 'Meşe masa', label: 'Meşe masa' }, { value: 'Çınar sehpa', label: 'Çınar sehpa', hint: 'küçük' }] }, { label: 'Raflar', items: [{ value: 'Işıklı raf', label: 'Işıklı raf' }] }]} />
          {added.length > 0 && <p className="text-small">Eklendi: {added.join(', ')}</p>}
        </div>
      </div>
      <Rail aria-label="Öneriler" className="mt-8">
        {['Bar taburesi', 'Meşe sandalye'].map((title, i) => (
          <li key={title}>
            <MediaItem
              href="#bulucu"
              className="h-full"
              media={<MediaFrame alt={title} className="size-18" fallback={<Armchair className="absolute inset-0 m-auto size-8 text-ink-2" aria-hidden />} />}
              reason={i ? 'Uzun oturma' : 'Dar mutfak'}
              title={title}
              text={i ? 'Sırtlığı yüksek, kolçaksız.' : 'Tezgâhın altına girer.'}
              meta={<Price size="sm" value={i ? '3.100 TL' : '2.300 TL'} previous={i ? undefined : '2.600 TL'} discount={i ? undefined : '%12 indirim'} />}
            />
          </li>
        ))}
      </Rail>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <RangeTrack label="Masa yükseklikleri" min={60} max={110} ticks={[60, 70, 80, 90, 100, 110]} ranges={[{ from: 72, to: 76, label: 'Yemek masası, 72-76 cm' }, { from: 90, to: 90, label: 'Tezgâh, 90 cm' }]} />
        <div className="flex items-center gap-3 text-small text-ink-2"><Sparkline values={[2600, 2600, 2500, 2550, 2300]} />en düşük 2.300 TL, en yüksek 2.600 TL</div>
      </div>
      <SpecList className="mt-8" items={[{ term: 'Oturma yüksekliği', value: '65 cm', note: '90 cm tezgâh için uygun.' }, { term: 'Ağırlık', value: '4,2 kg' }, { term: 'Malzeme', value: 'Meşe' }]} />
      <ActionBar className="mt-8">
        <span className="text-small">1 ürün seçili</span>
        <ToggleButton size="sm" pressed={saved} onPressedChange={setSaved} pressedLabel="Listemde">Listeme ekle</ToggleButton>
      </ActionBar>
    </>
  )
}

const people = [
  { name: 'Şahin Mobilya', seen: 0, total: 1_250_000 },
  { name: 'Işık Kafe', seen: 1, total: 125_400 },
  { name: 'Çınar Kitabevi', seen: 4, total: 1_200 },
]
const ago = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d }

/** Bir uygulama ekranının parçaları birlikte. Sıra kuralı: rules/ekran.md */
function Screen() {
  const format = useFormat()
  const undoable = useUndo()
  const [banner, setBanner] = useState(true)
  const [query, setQuery] = useState('')
  const [range, setRange] = useState<[number, number]>([1000, 4000])
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [rows, setRows] = useState(people)
  const visible = rows.filter((p) => fold(p.name).includes(fold(query)))
  const remove = (name: string) => {
    const before = rows
    setRows(rows.filter((p) => p.name !== name))
    undoable({ title: `${name} silindi`, undo: () => setRows(before) })
  }
  return (
    <div className="space-y-6">
      {banner && <Banner tone="warn" title="Ücretsiz planda 3 müşteri kaldı" action={<Button size="sm" variant="outline">Planları gör</Button>} onDismiss={() => setBanner(false)}>Sınır dolunca yeni müşteri eklenemez.</Banner>}
      <PageHeader
        breadcrumbs={<Breadcrumbs items={[{ label: 'Defter', href: '#ekran' }, { label: 'Müşteriler', href: '#ekran' }, { label: 'Kayıtlı müşteriler' }]} />}
        title="Kayıtlı müşteriler"
        description="Son bir yılda sipariş verenler."
        actions={<Button loading={saving} onClick={() => { setSaving(true); setTimeout(() => setSaving(false), 2000) }}><Plus aria-hidden />Müşteri ekle</Button>}
      />
      <Toolbar
        search={<SearchField label="Müşteri ara" value={query} onValueChange={setQuery} status={`${visible.length} müşteri`} />}
        actions={<><CopyButton value="defter.example.com/musteriler" variant="soft">Bağlantıyı kopyala</CopyButton><Kbd keys="mod+k" /></>}
      />
      {visible.length === 0 ? <EmptyState title="Eşleşen müşteri yok" action={<Button size="sm" variant="soft" onClick={() => setQuery('')}>Aramayı temizle</Button>} /> : (
        <ul className="border-y border-line">
          {visible.map((p) => (
            <li key={p.name} className="flex items-center gap-4 border-b border-line py-2 last:border-0">
              <div className="min-w-0 flex-1"><p className="truncate text-small font-medium">{p.name}</p><p className="text-caption text-ink-2">Son sipariş: {format.relative(ago(p.seen))}</p></div>
              <span className="text-small tabular-nums">{format.moneyShort(p.total)}</span>
              <RowActions name={p.name} items={[{ label: 'Düzenle', icon: <Pencil aria-hidden /> }, { label: 'Müşteriyi sil', icon: <Trash2 aria-hidden />, danger: true, separated: true, onSelect: () => remove(p.name) }]} />
            </li>
          ))}
        </ul>
      )}
      <StatRow items={[{ label: 'Bekleniyor', value: undefined }, { label: 'Alınamadı', value: null, change: 'Kargo servisi yanıt vermedi' }, { label: 'Sıfır', value: 0 }, { label: 'Ciro', value: format.moneyShort(1_376_600) }]} />
      <Steps label="Mağaza kurulumu" current={step} items={[{ label: 'Bilgiler' }, { label: 'Ödeme', description: 'IBAN ve vergi no' }, { label: 'Kargo' }, { label: 'Yayın' }]} />
      <div className="flex gap-2"><Button size="sm" variant="soft" disabled={step === 0} onClick={() => setStep(step - 1)}>Önceki adım</Button><Button size="sm" variant="soft" disabled={step === 4} onClick={() => setStep(step + 1)}>Sonraki adım</Button></div>
      <div className="grid gap-6 sm:grid-cols-2">
        <RangeSlider label="Fiyat aralığı" value={range} onValueChange={setRange} min={0} max={6000} step={100} format={format.money} />
        <Field label="Doğrulama kodu" description="Denemek için 123456 yaz." error={codeError}>
          <CodeInput value={code} onValueChange={(v) => { setCode(v); setCodeError('') }} onComplete={(v) => setCodeError(v === '123456' ? '' : 'Kod yanlış. Mesajdaki kodu yeniden kontrol et.')} />
        </Field>
      </div>
    </div>
  )
}

export function Catalog() {
  const toast = useToast()
  const [confirm, confirmDialog] = useConfirm()
  const [density, setDensity] = useState<Density>('comfortable')
  return (
    <main data-density={density}>
      <Section className="pt-16" innerClassName="">
        <h1 className="text-title-1 font-semibold">Bileşenler</h1>
        <p className="mt-4 max-w-read text-lead text-ink-2">Rahat yoğunluk tanıtım sayfaları, sıkı yoğunluk uygulama ekranları içindir. Bileşenler aynı, ölçüler değişir.</p>
        <Tabs<Density> className="mt-7 mb-14" label="Yoğunluk" value={density} onValueChange={setDensity} items={[{ value: 'comfortable', label: 'Rahat' }, { value: 'compact', label: 'Sıkı' }]} />

        <Block id="renk" title="Renkler">
          <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {colors.map((c) => <li key={c}><div className="h-16 rounded-field border border-line" style={{ background: `var(--avlu-${c})` }} /><p className="mt-1.5 text-caption text-ink-2">{c}</p></li>)}
          </ul>
        </Block>
        <Block id="yazi" title="Yazı ölçeği">
          <ul className="space-y-5">
            {Object.entries(scale).map(([s, className]) => (
              <li key={s} className="flex items-baseline gap-6 overflow-hidden">
                <span className="w-16 shrink-0 text-caption text-ink-2">{s}</span>
                <span className={`truncate pb-[0.12em] ${className}`}>Işığı avluya açılan ev</span>
              </li>
            ))}
          </ul>
        </Block>
        <Block id="dugme" title="Düğme ve bağlantı">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Kaydet</Button>
            <Button variant="ink">Satın al</Button>
            <Button variant="soft">Vazgeç</Button>
            <Button variant="outline">Ayrıntılar</Button>
            <Button variant="plain">Atla</Button>
            <Button variant="danger">Sil</Button>
            <Button loading>Kaydediliyor</Button>
            <Button disabled>Kapalı</Button>
            <Button size="sm" variant="soft">Küçük</Button>
            <Tooltip content="Düzenle"><Button size="icon" variant="soft" aria-label="Düzenle"><Pencil aria-hidden /></Button></Tooltip>
          </div>
          <p className="mt-6 text-body">Metin içinde <TextLink href="#dugme">bağlantı</TextLink> ve <Term definition="Üzerine gelince, dokununca ya da klavyeyle açılan kısa açıklama.">açıklamalı terim</Term>.</p>
          <TextLink variant="standalone" href="#form">Formlara geç</TextLink>
        </Block>
        <Block id="form" title="Form">
          <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
            <Field label="Ad soyad" required><Input autoComplete="name" /></Field>
            <Field label="E-posta" error="Adreste @ işareti eksik."><Input type="email" defaultValue="ayse.example.com" /></Field>
            <Field label="Şehir"><Select placeholder="Şehir seç" options={[{ value: 'ist', label: 'İstanbul' }, { value: 'izm', label: 'İzmir' }, { value: 'ank', label: 'Ankara' }]} /></Field>
            <Field label="Telefon" description="Yalnız teslimat günü ararız."><Input type="tel" autoComplete="tel" /></Field>
            <Field label="Not" className="sm:col-span-2"><Textarea rows={3} /></Field>
            <div><Checkbox defaultChecked>Koşulları okudum</Checkbox><Checkbox description="Ayda bir, istediğin zaman çıkarsın">E-posta listesine ekle</Checkbox></div>
            <div><Switch defaultChecked>Bildirimler</Switch><Switch description="Pil ömrünü uzatır">Hareketi azalt</Switch></div>
          </div>
        </Block>
        <Block id="sekme" title="Sekmeler">
          <Tabs variant="line" label="Ürün bilgisi" items={[{ value: 'ozet', label: 'Özet', content: 'Meşe gövde, mat vernik.' }, { value: 'olcu', label: 'Ölçüler', count: 3, content: '45 × 45 × 50 cm.' }, { value: 'bakim', label: 'Bakım', content: 'Nemli bezle sil, yılda bir yağla.' }]} />
        </Block>
        <Block id="akordeon" title="Açılır bölüm">
          <Accordion defaultOpen={['a']} items={[{ id: 'a', title: 'Kargo ne kadar sürer?', content: 'Üç iş günü.' }, { id: 'b', title: 'İade edebilir miyim?', content: '30 gün içinde ücretsiz.' }]} />
        </Block>
        <Block id="pencere" title="Pencere ve balonlar">
          <div className="flex flex-wrap gap-3">
            <Dialog
              trigger={<Button variant="soft">Pencere aç</Button>}
              title="Adresi düzenle"
              description="Yeni adres bir sonraki siparişte kullanılır."
              footer={<><DialogClose render={<Button variant="soft" />}>Vazgeç</DialogClose><DialogClose render={<Button />}>Adresi kaydet</DialogClose></>}
            >
              <Field label="Adres"><Input defaultValue="Çınar Sokak 4" /></Field>
            </Dialog>
            <Button variant="soft" onClick={async () => { if (await confirm({ title: 'Adres silinsin mi?', description: 'Bu işlem geri alınamaz.', action: 'Adresi sil', danger: true })) toast({ title: 'Adres silindi', tone: 'ok' }) }}>Onay iste</Button>
            <Popover title="Teslimat" trigger={<Button variant="soft">Balon aç</Button>}>Hafta içi 09.00 ile 18.00 arasında gelir.</Popover>
            <Menu align="start" trigger={<Button variant="soft">Menü aç</Button>} items={[{ label: 'Kopyala', icon: <Copy aria-hidden /> }, { label: 'Yeniden adlandır', icon: <Pencil aria-hidden /> }, { label: 'Sil', icon: <Trash2 aria-hidden />, danger: true, separated: true }]} />
            <Button variant="soft" onClick={() => toast({ title: 'Değişiklikler kaydedildi', tone: 'ok' })}>Bildirim göster</Button>
          </div>
        </Block>
        <Block id="ekran" title="Uygulama ekranı"><Screen /></Block>
        <Block id="kayit" title="Kayıtlar"><Records /></Block>
        <Block id="bekleme" title="İlerleme ve kota"><Waiting /></Block>
        <Block id="kisi" title="Kişi, etiket, durum"><People /></Block>
        <Block id="grafik" title="Grafikler"><Charts /></Block>
        <Block id="dosya" title="Dosya ve yazışma"><Files /></Block>
        <Block id="takvim" title="Takvim, bildirim, hesap"><Planner /></Block>
        <Block id="tercih" title="Ayarlar"><Preferences /></Block>
        <Block id="guvenlik" title="Parola ve onay"><Security /></Block>
        <Block id="yazisayfasi" title="Yazı ve ipuçları"><Writing /></Block>
        <Block id="bolum" title="Hazır bölümler"><Sections /></Block>
        <Block id="bulucu" title="Bulma ve karşılaştırma"><Finder /></Block>
        <Block id="durum" title="Durumlar">
          <div className="flex flex-wrap gap-2"><Badge>Taslak</Badge><Badge tone="accent">Kargoda</Badge><Badge tone="ok">Teslim edildi</Badge><Badge tone="warn">Bekliyor</Badge><Badge tone="danger">Gecikti</Badge></div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Skeleton rows={3} />
            <Card tone="sunken" className="p-0"><EmptyState icon={<Inbox />} title="Henüz sipariş yok" action={<Button size="sm">Sipariş ekle</Button>}>İlk siparişini ekleyince burada görünür.</EmptyState></Card>
          </div>
          <ErrorState className="mt-4" onRetry={() => toast({ title: 'Yeniden denendi' })}>Sunucu yanıt vermedi. Bağlantını kontrol edip tekrar dene.</ErrorState>
          <StatRow className="mt-4" items={[{ label: 'Ciro', value: '148 bin TL', change: '%15 fazla', tone: 'ok' }, { label: 'Sipariş', value: 64 }, { label: 'Geciken', value: 9, tone: 'danger', change: 'Önce bunlara bak' }]} />
        </Block>
      </Section>
      {confirmDialog}
    </main>
  )
}
