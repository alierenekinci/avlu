import {
  AccountMenu, Avatar, AvatarStack, BarChart, Button, Composer, CopyField, DataTable, Divider, DonutChart, ErrorBoundary, Field, FileDrop, FileList, HoldButton, Hint, IconTile, Input, LineChart, Meter,
  MonthCalendar, NavTabs, Notifications, PageSkeleton, PasswordInput, PasswordStrength, Progress, ProgressRing, Prose, RecordList, RowActions, Segmented, Select, SettingGroup, SettingRow, ShowMore, Spinner,
  StatRow, StatusBadge, Switch, Tag, TaskProgress, ThemeButton, Tour, Tree, useAppearance, useAutosave, useConfirm, useErrorText, useFormat, useStored, useToast, useUndo, type FileItem, type TaskStep,
} from 'avlu-kit'
import { Archive, Building2, Download, FileText, Folder, LogOut, Package, Palette, Pencil, Settings, Trash2, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CardGrid } from '../registry/sections/card-grid'
import { ScoreQuestion } from '../registry/sections/feedback'
import { LimitDialog } from '../registry/sections/limit-dialog'
import { ProductClip } from '../registry/sections/product-clip'
import { WhatsNew } from '../registry/sections/whats-new'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Tercihler <html> üzerine yazılır; bu yüzden bütün önizleme sitesi birlikte değişir. */
export function Preferences() {
  const { theme, accent, textSize, motion, setAppearance } = useAppearance()
  const city = useAutosave<string>('izmir', async (v) => { await wait(500); if (v === 'ankara') throw new TypeError('Failed to fetch') })
  const [saved, setSaved] = useState('Defter Atölye')
  const name = useAutosave(saved, async (v: string) => { await wait(500); setSaved(v) })
  return (
    <div className="space-y-10">
      <SettingGroup title="Görünüm" description="Bu tarayıcıda hatırlanır.">
        <SettingRow id="tema" label="Tema"><Segmented label="Tema" value={theme} onValueChange={(v) => setAppearance({ theme: v })} items={[{ value: 'system', label: 'Sistem' }, { value: 'light', label: 'Açık' }, { value: 'dark', label: 'Koyu' }]} /></SettingRow>
        <SettingRow label="Vurgu rengi" description="Hazır renkler iki temada da okunur."><Select className="w-44" value={accent || 'kit'} onValueChange={(v) => setAppearance({ accent: v === 'kit' ? '' : v })} options={[{ value: 'kit', label: 'Çam' }, { value: 'blue', label: 'Mavi' }, { value: 'plum', label: 'Erik' }, { value: 'olive', label: 'Zeytin' }, { value: 'rust', label: 'Kiremit' }, { value: 'graphite', label: 'Grafit' }]} /></SettingRow>
        <SettingRow label="Yazı boyutu"><Segmented label="Yazı boyutu" value={textSize} onValueChange={(v) => setAppearance({ textSize: v })} items={[{ value: 'small', label: 'Küçük' }, { value: 'normal', label: 'Normal' }, { value: 'large', label: 'Büyük' }]} /></SettingRow>
        <SettingRow label="Hareketi azalt" description="Cihaz ayarın açıksa zaten azaltılır."><Switch checked={motion === 'reduce'} onCheckedChange={(on) => setAppearance({ motion: on ? 'reduce' : 'system' })} /></SettingRow>
      </SettingGroup>
      <SettingGroup title="Anında kaydedilen ayar" description="Ankara'yı seçince kayıt başarısız olur ve önceki değere döner.">
        <SettingRow label="Atölye adı" {...name.row}><Input className="w-60" value={name.value} onChange={(e) => name.draft(e.target.value)} onBlur={name.commit} /></SettingRow>
        <SettingRow label="Şehir" {...city.row}><Select className="w-44" value={city.value} onValueChange={city.set} options={[{ value: 'izmir', label: 'İzmir' }, { value: 'bursa', label: 'Bursa' }, { value: 'ankara', label: 'Ankara' }]} /></SettingRow>
      </SettingGroup>
    </div>
  )
}

const plan = ['Dosya okunuyor', 'Müşteriler eşleniyor', 'Siparişler yazılıyor', 'Toplamlar denetleniyor']

export function Waiting() {
  const [run, setRun] = useState<{ at: number; since: number } | null>(null)
  useEffect(() => {
    if (!run) return
    const timer = setTimeout(() => setRun(run.at === plan.length - 1 ? null : { ...run, at: run.at + 1 }), 2200)
    return () => clearTimeout(timer)
  }, [run])
  const steps: TaskStep[] = plan.map((label, i) => ({ label, state: !run || i > run.at ? 'waiting' : i < run.at ? 'done' : 'running', detail: i === 1 && run && run.at > 1 ? '64 müşteri, 3 yeni' : undefined }))
  return (
    <div className="space-y-8">
      <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
        <Progress label="Yükleniyor" value={64} />
        <Progress label="Sunucuda hazırlanıyor" value={null} detail="süre bilinmiyor" />
        <Progress label="Kurulum" value={2} max={5} segments={5} detail="Adım 2 / 5" />
        <Spinner label="Bağlanıyor" />
        <Meter label="Müşteri" value={42} max={50} detail="42 / 50" note="1 Ocak'ta yenilenir" />
        <Meter label="Depolama" value={50} max={50} detail="5 / 5 GB" note="Yeni dosya eklenemiyor. Yer aç ya da planı yükselt." />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <ProgressRing label="Kurulum" value={2} max={5}>2/5</ProgressRing>
        <ProgressRing label="Doluluk" value={84} size="lg">%84</ProgressRing>
        <ProgressRing label="Okunan" value={30} size="sm" />
      </div>
      {run
        ? <TaskProgress title="Siparişler içe aktarılıyor" status={plan[run.at]!} startedAt={run.since} value={(run.at + 0.5) / plan.length} steps={steps} onStop={() => setRun(null)} />
        : <Button variant="soft" onClick={() => setRun({ at: 0, since: Date.now() })}>İçe aktarmayı başlat</Button>}
    </div>
  )
}

export function People() {
  const [tags, setTags] = useState(['Mobilya', 'Toptan', 'Uzun süreli müşteri'])
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-5">
        <Avatar name="Ayşe Nur Çınar" size="lg" label="Ayşe Nur Çınar" />
        <Avatar name="Işık Kafe" label="Işık Kafe" />
        <Avatar label="Adı girilmemiş kişi" />
        <AvatarStack label="Ayşe Nur Çınar, Mert Şahin, Lale Özgür ve 3 kişi daha" people={['Ayşe Nur Çınar', 'Mert Şahin', 'Lale Özgür', 'Can Işık', 'Ece Ünal', 'Ali Yıldız'].map((name) => ({ name }))} />
        <IconTile size="sm"><FileText /></IconTile>
        <IconTile tone="accent"><Package /></IconTile>
        <IconTile size="lg" tone="ok"><Truck /></IconTile>
      </div>
      <div className="flex flex-wrap gap-2">{(['draft', 'waiting', 'running', 'partial', 'done', 'error'] as const).map((s) => <StatusBadge key={s} status={s} />)}<StatusBadge status="done">Ödendi</StatusBadge></div>
      <div className="flex flex-wrap gap-2">
        <Tag icon={<Building2 aria-hidden />}>Atölye</Tag>
        {tags.map((x) => <Tag key={x} removeLabel={`${x} etiketini kaldır`} onRemove={() => setTags(tags.filter((y) => y !== x))}>{x}</Tag>)}
      </div>
      <Divider label="ya da" className="max-w-sm" />
    </div>
  )
}

export function Security() {
  const toast = useToast()
  const [confirm, confirmDialog] = useConfirm()
  const [password, setPassword] = useState('')
  return (
    <div className="space-y-6">
      <div className="max-w-sm">
        <Field label="Yeni parola" description="En az 8 karakter."><PasswordInput autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <PasswordStrength className="mt-2" value={password} />
      </div>
      <div className="flex flex-wrap gap-3">
        <HoldButton onConfirm={() => toast({ title: 'Taslaklar silindi', tone: 'ok' })}>Taslakları sil</HoldButton>
        <Button variant="soft" onClick={async () => { if (await confirm({ title: 'Hesap silinsin mi?', description: '64 sipariş ve bütün müşteriler silinir. Bu işlem geri alınamaz.', action: 'Hesabı sil', danger: true, hold: true })) toast({ title: 'Hesap silindi', tone: 'ok' }) }}>Hesabı sil</Button>
      </div>
      {confirmDialog}
    </div>
  )
}

export function Files() {
  const [draft, setDraft] = useStored('avlu:katalog:taslak', '')
  const [sent, setSent] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [attached, setAttached] = useState<FileItem[]>([])
  const [files, setFiles] = useState<FileItem[]>([
    { id: 'a', name: 'Aralık faturaları.xlsx', size: 1_240_000, status: 'uploading', progress: 0.62 },
    { id: 'b', name: 'Şahin Mobilya sözleşme.pdf', size: 380_000, status: 'processing' },
    { id: 'c', name: 'Teslim tutanağı.jpg', size: 2_900_000, status: 'done' },
    { id: 'd', name: 'Eski kayıtlar.csv', size: 90_000, status: 'error', error: 'Dosyada sütun başlığı yok. İlk satıra adları yazıp yeniden yükle.' },
  ])
  const add = (list: File[], set: typeof setFiles) => set((all) => [...all, ...list.map((f) => ({ id: `${f.name}-${f.size}-${all.length}`, name: f.name, size: f.size, status: 'done' as const }))])
  const send = () => {
    setSent([...sent, draft || attached.map((f) => f.name).join(', ')])
    setDraft('')
    setAttached([])
    setBusy(true)
    setTimeout(() => setBusy(false), 2500)
  }
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="min-w-0 space-y-5">
        <FileDrop accept=".pdf,.xlsx,.csv,image/*" maxSize={5 * 1024 * 1024} hint="PDF, Excel, CSV ya da görsel, en çok 5 MB" onFiles={(f) => add(f, setFiles)} />
        <FileList label="Yüklenen dosyalar" items={files} onRemove={(id) => setFiles(files.filter((f) => f.id !== id))} onRetry={(id) => setFiles(files.map((f) => (f.id === id ? { ...f, status: 'uploading', progress: 0.1, error: undefined } : f)))} />
      </div>
      <div className="min-w-0 space-y-4">
        {sent.map((m, i) => <p key={i} className="ml-auto w-fit max-w-[85%] rounded-panel bg-accent-soft px-4 py-2 text-body whitespace-pre-wrap">{m}</p>)}
        <Composer label="Mesajın" placeholder="Bir not yaz ya da dosya bırak" value={draft} onValueChange={setDraft} onSend={send} busy={busy} onStop={() => setBusy(false)} files={attached} onFiles={(f) => add(f, setAttached)} onRemoveFile={(id) => setAttached(attached.filter((f) => f.id !== id))} />
      </div>
    </div>
  )
}

const customers = [
  { id: 'sahin', name: 'Şahin Mobilya', city: 'Bursa', total: 1_250_000, orders: 41, status: 'done' as const },
  { id: 'isik', name: 'Işık Kafe', city: 'İzmir', total: 125_400, orders: 12, status: 'running' as const },
  { id: 'cinar', name: 'Çınar Kitabevi ve Kırtasiye Ürünleri Sanayi Ticaret', city: 'Eskişehir', total: 1_200, orders: 1, status: 'waiting' as const },
]

export function Records() {
  const format = useFormat()
  const undoable = useUndo()
  const [rows, setRows] = useState(customers)
  const [picked, setPicked] = useState<string[]>([])
  const [keys, setKeys] = useState<(string | number)[]>([])
  const [folder, setFolder] = useState('2026')
  const remove = (ids: string[]) => {
    const before = rows
    setRows(rows.filter((r) => !ids.includes(r.id)))
    setPicked([])
    undoable({ title: ids.length === 1 ? `${before.find((r) => r.id === ids[0])?.name} silindi` : `${ids.length} müşteri silindi`, undo: () => setRows(before) })
  }
  return (
    <div className="space-y-10">
      <RecordList
        label="Müşteriler"
        items={rows.map((r, i) => ({
          id: r.id, title: r.name, description: `${r.city}, ${r.orders} sipariş`, leading: <Avatar name={r.name} />, unread: i === 1, href: '#kayit',
          meta: <><span>{format.moneyShort(r.total)}</span><StatusBadge status={r.status} /></>,
          actions: <RowActions name={r.name} items={[{ label: 'Sil', icon: <Trash2 aria-hidden />, danger: true, onSelect: () => remove([r.id]) }, { label: 'Düzenle', icon: <Pencil aria-hidden /> }, { label: 'Taşı', icon: <Folder aria-hidden />, items: [{ label: 'Toptan' }, { label: 'Perakende' }] }, { label: 'Sabitle', checked: i === 0 }]} />,
        }))}
        selected={picked}
        onSelectedChange={setPicked}
        bulkActions={<Button size="sm" variant="soft" onClick={() => remove(picked)}><Trash2 aria-hidden />Sil</Button>}
      />
      <DataTable
        label="Müşteri tablosu"
        narrow="cards"
        rows={customers}
        rowKey={(r) => r.id}
        rowName={(r) => r.name}
        selected={keys}
        onSelectedChange={setKeys}
        bulkActions={<Button size="sm" variant="soft"><Download aria-hidden />Dışa aktar</Button>}
        columns={[
          { id: 'ad', header: 'Müşteri', cell: (r) => r.name, sortValue: (r) => r.name },
          { id: 'sehir', header: 'Şehir', hideBelow: 'lg', cell: (r) => r.city },
          { id: 'siparis', header: 'Sipariş', align: 'end', cell: (r) => format.number(r.orders), sortValue: (r) => r.orders },
          { id: 'ciro', header: 'Ciro', align: 'end', cell: (r) => format.money(r.total), sortValue: (r) => r.total },
        ]}
      />
      <Tree
        label="Klasörler"
        className="max-w-sm"
        selected={folder}
        onSelect={setFolder}
        defaultOpen={['faturalar']}
        items={[
          { id: 'faturalar', label: 'Faturalar', icon: <Folder aria-hidden />, hint: 128, children: [{ id: '2026', label: '2026', hint: 96 }, { id: '2025', label: '2025', hint: 32, children: [{ id: '2025-12', label: 'Aralık', hint: 9 }] }] },
          { id: 'sozlesmeler', label: 'Sözleşmeler', icon: <Folder aria-hidden />, hint: 14, children: [{ id: 'sahin-s', label: 'Şahin Mobilya' }] },
          { id: 'arsiv', label: 'Arşiv', icon: <Archive aria-hidden /> },
        ]}
      />
    </div>
  )
}

const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']
const income = [84, 92, 118, 104, 131, 140, 96, null, 152, 168, 149, 187]

export function Charts() {
  const format = useFormat()
  const [month, setMonth] = useState<number | null>(null)
  const thousand = (n: number) => `${format.number(n)} bin ₺`
  return (
    <div className="grid gap-x-12 gap-y-12 lg:grid-cols-2">
      <div className="min-w-0"><h3 className="mb-4 text-small font-semibold">Aylık ciro</h3><BarChart label="Aylık ciro" data={income.map((value, i) => ({ label: months[i]!, value }))} format={thousand} axisFormat={(n) => format.number(n)} selected={month} onSelect={(i) => setMonth(i === month ? null : i)} /></div>
      <div className="min-w-0"><h3 className="mb-4 text-small font-semibold">Gelir ve gider, bin ₺</h3><LineChart label="Gelir ve gider" labels={months} format={thousand} axisFormat={(n) => format.number(n)} series={[{ name: 'Gelir', values: income }, { name: 'Gider', values: [70, 74, 80, 88, 90, 97, 99, 92, 101, 110, 108, 121] }]} /></div>
      <div className="min-w-0"><h3 className="mb-4 text-small font-semibold">Ürünlere göre satış</h3><DonutChart label="Ürünlere göre satış" data={[{ label: 'Meşe sehpa', value: 124 }, { label: 'Ceviz raf', value: 88 }, { label: 'Bar taburesi', value: 61 }, { label: 'Askılık', value: 40 }, { label: 'Servis tahtası', value: 22 }, { label: 'Sandalye', value: 9 }]} /></div>
      <StatRow className="self-start" items={[{ label: 'Bekleyen', value: 12, onSelect: () => {}, pressed: true }, { label: 'Geciken', value: 3, tone: 'danger', change: 'Önce bunlara bak', onSelect: () => {} }]} />
    </div>
  )
}

const today = new Date()
const at = (n: number) => { const d = new Date(today.getFullYear(), today.getMonth(), n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export function Planner() {
  const [month, setMonth] = useState(today)
  const [day, setDay] = useState<string | null>(null)
  const [tour, setTour] = useState(false)
  const [list, setList] = useState([
    { id: '1', title: 'S-1064 teslim edildi', text: 'Şahin Mobilya, 4 meşe sehpa', date: today, unread: true },
    { id: '2', title: 'Stok azaldı: ceviz raf', text: '3 tane kaldı', date: new Date(today.getTime() - 864e5), unread: true },
    { id: '3', title: 'Aralık özeti hazır', date: new Date(today.getTime() - 5 * 864e5), unread: false },
  ])
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <NavTabs className="flex-1 basis-56" label="Sipariş sayfaları" items={[{ label: 'Siparişler', count: 64, current: true, href: '#takvim' }, { label: 'İadeler', count: 3, href: '#takvim' }, { label: 'Kargo', href: '#takvim' }, { label: 'Faturalar', href: '#takvim' }, { label: 'Fiyat listeleri', href: '#takvim' }]} />
        <div className="flex items-center gap-1" data-tur="arac">
          <Notifications items={list.map((n) => ({ ...n, onSelect: () => setList(list.map((x) => (x.id === n.id ? { ...x, unread: false } : x))) }))} onReadAll={() => setList(list.map((n) => ({ ...n, unread: false })))} onMore={() => {}} />
          <ThemeButton />
        </div>
      </div>
      <div className="max-w-62">
        <AccountMenu name="Ayşe Nur Çınar" detail="Atölye planı" email="ayse@example.com" usage={<Meter label="Müşteri" value={42} max={50} detail="42 / 50" />} items={[{ label: 'Ayarlar', icon: <Settings aria-hidden />, href: '#takvim' }, { label: 'Görünüm', icon: <Palette aria-hidden />, href: '#tercih' }, { label: 'Çıkış yap', icon: <LogOut aria-hidden /> }]} />
      </div>
      <div data-tur="takvim">
        <MonthCalendar
          label="Teslim takvimi"
          month={month}
          onMonthChange={setMonth}
          selected={day}
          onSelect={setDay}
          holiday={(d) => (d.endsWith('-01') ? 'Tatil' : undefined)}
          entries={[{ date: at(4), label: 'Şahin Mobilya' }, { date: at(9), label: 'Işık Kafe', tone: 'ok' }, { date: at(9), label: 'Çınar Kitabevi', tone: 'warn' }, { date: at(17), label: 'Güneş Otel' }, { date: at(17), label: 'İnci Butik' }, { date: at(17), label: 'Ada Pansiyon', tone: 'danger' }, { date: at(17), label: 'Özgür Yapı' }]}
        />
      </div>
      <Button variant="soft" onClick={() => setTour(true)}>Turu başlat</Button>
      <Tour id="katalog" open={tour} onOpenChange={setTour} steps={[{ target: '[data-tur="arac"]', title: 'Bildirimler burada', text: 'Teslimler ve stok uyarıları zilin içinde toplanır.' }, { target: '[data-tur="yok"]', title: 'Görünmez', text: 'Ekranda olmayan adım atlanır.' }, { target: '[data-tur="takvim"]', title: 'Teslim takvimi', text: 'Güne basınca o günün teslimleri açılır.' }]} />
    </div>
  )
}

function Broken({ now }: { now: boolean }) {
  if (now) throw new Error('örnek')
  return <p className="text-small">Bu bölüm çalışıyor.</p>
}

export function Writing() {
  const errorText = useErrorText()
  const [broken, setBroken] = useState(false)
  return (
    <div className="space-y-8">
      <Hint id="katalog-ice-aktar" icon={<Download aria-hidden />} action={<Button size="sm" variant="outline">İçe aktar</Button>}>Elindeki müşteri listesini tek seferde ekleyebilirsin.</Hint>
      <ShowMore lines={3} className="max-w-read text-body text-ink-2">Atölye 2009'da iki tezgâhla açıldı. İlk yıl yalnız onarım yaptık; sonra gelen her sandalye bize neyin çabuk kırıldığını öğretti. Bugün çizdiğimiz her parça o listeden doğdu: birleşimler görünür, vidalar değişir, ayaklar ayrı satılır. Bir ürünü atmak yerine onarmak hâlâ asıl işimiz ve satışların beşte biri yedek parça.</ShowMore>
      <div className="grid gap-5 sm:grid-cols-2">
        <CopyField label="Mağaza bağlantısı" value="https://defter.example.com/magaza/cinar-atolye" />
        <CopyField label="API anahtarı" mono value="dft_test_8f2c1b7a90" />
      </div>
      <Prose>
        <h2 id="bakim">Meşe nasıl bakılır?</h2>
        <p>Nemli bezle sil, hemen kurula. <a href="#yazisayfasi">Yağ seçimi</a> rengi değiştirir.</p>
        <ul><li>Yılda bir kez keten yağı</li><li>Kalorifere en az 50 cm uzaklık</li></ul>
        <table><thead><tr><th>Yağ</th><th>Kuruma</th></tr></thead><tbody><tr><td>Keten</td><td>24 saat</td></tr><tr><td>Tung</td><td>48 saat</td></tr></tbody></table>
      </Prose>
      <ErrorBoundary title="Bu bölüm açılamadı"><Broken now={broken} /></ErrorBoundary>
      <Button variant="soft" onClick={() => setBroken(!broken)}>{broken ? 'Bölümü düzelt' : 'Bölümü boz'}</Button>
      <p className="text-small text-ink-2">429 kodu kullanıcıya şöyle yazılır: {errorText(429)}</p>
      <div className="rounded-panel border border-line p-panel"><PageSkeleton kind="table" rows={3} /></div>
    </div>
  )
}

export function Sections() {
  const toast = useToast()
  const [limit, setLimit] = useState(false)
  const [version, setVersion] = useState('')
  return (
    <div className="space-y-8">
      <ProductClip sources={[{ src: 'klip.mp4', type: 'video/mp4' }]} poster="klip.jpg" width={1120} height={700} description="Geciken siparişler süzülüyor, biri açılıp teslim edildi olarak işaretleniyor" />
      <CardGrid items={[{ title: 'Kaporayı ne zaman istemeli?', text: 'Malzemeyi almadan önce mi, kesimden sonra mı?', href: '/yazilar', meta: '3 dk. okuma' }, { title: 'Vernik odası olmayan atölye', text: 'Kuruma süresini iki güne indiren düzen.', href: '/yazilar', meta: '6 dk. okuma' }]} />
      <div className="flex flex-wrap gap-3">
        <Button variant="soft" onClick={() => setLimit(true)}>Sınır penceresi</Button>
        <Button variant="soft" onClick={() => setVersion(String(Date.now()))}>Yenilik penceresi</Button>
      </div>
      <ScoreQuestion id="katalog" question="avlu'yu bir arkadaşına önerir misin?" onSend={() => {}} />
      <LimitDialog
        open={limit}
        onOpenChange={setLimit}
        title="Müşteri sınırına ulaştın"
        usage={{ label: 'Müşteri', value: 50, max: 50, detail: '50 / 50', note: "Sınır 1 Ocak'ta yenilenmez; plana bağlıdır." }}
        change={{ now: 'Tek tezgâh: 50 müşteri', next: 'Atölye: sınırsız' }}
        price="Atölye planı ayda 490 ₺ + KDV"
        action={{ label: 'Atölye planına geç', onSelect: () => { setLimit(false); toast({ title: 'Plan sayfası açılıyor' }) } }}
      />
      {version && <WhatsNew version={version} title="Aralık'ta gelenler" action="Anladım" items={[{ title: 'Kargo mesajı kendiliğinden gidiyor', text: 'Siparişi kargoya verdiğinde müşterine haber veriyoruz.' }, { title: 'Müşteri listesinde toplu işlem', text: 'Satırları seçip birlikte silebilir ya da dışa aktarabilirsin.' }]} />}
    </div>
  )
}
