'use client'
import { Button, cn, ErrorBoundary, fold, Input, Meter, PageHeader, PasswordInput, SearchField, Segmented, Select, SettingGroup, SettingRow, Switch, useAppearance, useAutosave, useConfirm, useToast } from 'avlu-kit'
import { Bell, ChevronRight, CreditCard, Hammer, Palette, ShieldCheck } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { AppFrame } from './app-frame'

/** Örnek ayar ekranı. Ayarlar anında kaydolur; Kaydet düğmesi yoktur. Telefonda önce bölüm listesi, sonra bölüm açılır. */

/** Gerçek uygulamada sunucuya yazar; olmazsa hata fırlatır. */
const save = () => new Promise((done) => setTimeout(done, 400))

function Toggle({ label, description, initial }: { label: string; description?: string; initial: boolean }) {
  const [saved, setSaved] = useState(initial)
  const setting = useAutosave(saved, async (on: boolean) => { await save(); setSaved(on) })
  return <SettingRow label={label} description={description} {...setting.row}><Switch checked={setting.value} onCheckedChange={setting.set} /></SettingRow>
}

function Text({ label, description, initial }: { label: string; description?: string; initial: string }) {
  const [saved, setSaved] = useState(initial)
  const setting = useAutosave(saved, async (text: string) => { await save(); setSaved(text) })
  return <SettingRow label={label} description={description} {...setting.row}><Input className="w-64 max-w-full" value={setting.value} onChange={(e) => setting.draft(e.target.value)} onBlur={setting.commit} /></SettingRow>
}

function Theme() {
  const { theme, setAppearance } = useAppearance()
  return <SettingRow label="Tema" description="Sistem, cihazının gece ayarını izler."><Segmented label="Tema" value={theme} onValueChange={(v) => setAppearance({ theme: v })} items={[{ value: 'system', label: 'Sistem' }, { value: 'light', label: 'Açık' }, { value: 'dark', label: 'Koyu' }]} /></SettingRow>
}

function Accent() {
  const { accent, setAppearance } = useAppearance()
  return <SettingRow label="Vurgu rengi"><Select className="w-40" value={accent || 'kit'} onValueChange={(v) => setAppearance({ accent: v === 'kit' ? '' : v })} options={[{ value: 'kit', label: 'Çam' }, { value: 'blue', label: 'Mavi' }, { value: 'plum', label: 'Erik' }, { value: 'olive', label: 'Zeytin' }, { value: 'rust', label: 'Kiremit' }, { value: 'graphite', label: 'Grafit' }]} /></SettingRow>
}

function TextSize() {
  const { textSize, setAppearance } = useAppearance()
  return <SettingRow label="Yazı boyutu"><Segmented label="Yazı boyutu" value={textSize} onValueChange={(v) => setAppearance({ textSize: v })} items={[{ value: 'small', label: 'Küçük' }, { value: 'normal', label: 'Normal' }, { value: 'large', label: 'Büyük' }]} /></SettingRow>
}

function Motion() {
  const { motion, setAppearance } = useAppearance()
  return <SettingRow label="Hareketi azalt" description="Cihaz ayarın açıksa zaten azaltılır."><Switch checked={motion === 'reduce'} onCheckedChange={(on) => setAppearance({ motion: on ? 'reduce' : 'system' })} /></SettingRow>
}

function DeleteAccount() {
  const toast = useToast()
  const [confirm, confirmDialog] = useConfirm()
  const remove = async () => { if (await confirm({ title: 'Atölye hesabı silinsin mi?', description: 'Bütün siparişler ve müşteriler silinir. Bu işlem geri alınamaz.', action: 'Hesabı sil', danger: true, hold: true })) toast({ title: 'Hesap silindi', tone: 'ok' }) }
  return <SettingRow label="Hesabı sil" description="Önce siparişlerini Excel olarak indir."><Button size="sm" variant="outline" className="text-danger" onClick={() => void remove()}>Hesabı sil</Button>{confirmDialog}</SettingRow>
}

/** `words`: aramada bulunması için eş anlamlılar. */
const sections: { id: string; title: string; icon: ReactNode; rows: { words: string; row: ReactNode }[] }[] = [
  { id: 'gorunum', title: 'Görünüm', icon: <Palette />, rows: [
    { words: 'tema koyu açık gece', row: <Theme /> }, { words: 'vurgu rengi', row: <Accent /> }, { words: 'yazı boyutu punto', row: <TextSize /> }, { words: 'hareket animasyon', row: <Motion /> },
  ] },
  { id: 'atolye', title: 'Atölye', icon: <Hammer />, rows: [
    { words: 'atölye adı işletme', row: <Text label="Atölye adı" description="Müşteriye giden mesajlarda görünür." initial="Çınar Atölye" /> },
    { words: 'şehir', row: <Text label="Şehir" initial="İzmir" /> },
    { words: 'cumartesi çalışma günü', row: <Toggle label="Cumartesi çalışıyoruz" description="Teslim tarihleri buna göre hesaplanır." initial /> },
  ] },
  { id: 'bildirim', title: 'Bildirimler', icon: <Bell />, rows: [
    { words: 'geciken sipariş e-posta', row: <Toggle label="Geciken siparişler" description="Her sabah 08.30'da e-posta." initial /> },
    { words: 'malzeme stok', row: <Toggle label="Azalan malzeme" initial /> },
    { words: 'aylık özet rapor', row: <Toggle label="Aylık özet" initial={false} /> },
  ] },
  { id: 'plan', title: 'Plan ve kullanım', icon: <CreditCard />, rows: [
    { words: 'plan kullanım kota kullanıcı', row: <div className="py-4"><Meter label="Kullanıcı" value={7} max={8} detail="7 / 8" note="Atölye planı, 1 Ocak'ta yenilenir." /></div> },
    { words: 'plan yükselt fiyat', row: <SettingRow label="Plan" description="Atölye, ayda 490 ₺"><Button size="sm" variant="outline" render={<a href="/fiyat" />}>Planları gör</Button></SettingRow> },
  ] },
  { id: 'guvenlik', title: 'Güvenlik', icon: <ShieldCheck />, rows: [
    { words: 'parola şifre', row: <SettingRow label="Yeni parola" description="Değişince öteki cihazlarda oturum kapanır."><PasswordInput className="w-64 max-w-full" autoComplete="new-password" /></SettingRow> },
    { words: 'iki adımlı doğrulama kod', row: <Toggle label="Girişte kod iste" description="Telefonundaki uygulamadan 6 haneli kod." initial={false} /> },
    { words: 'hesap sil kapat', row: <DeleteAccount /> },
  ] },
]

export function SettingsPage() {
  const [open, setOpen] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const current = sections.find((s) => s.id === open) ?? sections[0]!
  const found = sections.map((s) => ({ ...s, rows: s.rows.filter((r) => fold(`${s.title} ${r.words}`).includes(fold(query.trim()))) })).filter((s) => s.rows.length)
  const shown = query.trim() ? found : [current]
  const list = query.trim() === '' && open === null
  return (
    <AppFrame page="ayarlar">
      <div className="space-y-5">
        <PageHeader title="Ayarlar" breadcrumbs={open && !query && <div className="lg:hidden"><Button variant="plain" size="sm" className="-ml-3" onClick={() => setOpen(null)}><ChevronRight className="rotate-180" aria-hidden />Bütün ayarlar</Button></div>} />
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[15rem_minmax(0,44rem)]">
          <div className="min-w-0 space-y-4">
            <SearchField label="Ayarlarda ara" value={query} onValueChange={setQuery} />
            <nav aria-label="Ayar bölümleri" className={cn((!list || query) && 'max-lg:hidden')}>
              <ul className="max-lg:divide-y max-lg:divide-line max-lg:border-y max-lg:border-line lg:space-y-0.5">
                {sections.map((s) => {
                  const on = !query && s.id === current.id
                  return (
                    <li key={s.id}>
                      <button type="button" aria-current={on ? 'true' : undefined} onClick={() => { setOpen(s.id); setQuery('') }} className={cn('flex min-h-11 w-full cursor-pointer items-center gap-3 text-left text-small lg:h-control lg:min-h-0 lg:rounded-field lg:px-3 [&_svg]:size-4.5 [&_svg]:shrink-0', on ? 'lg:bg-accent-soft lg:font-medium lg:text-accent' : 'text-ink lg:text-ink-2 lg:hover:bg-sunken lg:hover:text-ink')}>
                        <span aria-hidden>{s.icon}</span><span className="flex-1">{s.title}</span><ChevronRight className="text-ink-2 lg:hidden" aria-hidden />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>
          <div className={cn('min-w-0 space-y-8', list && 'max-lg:hidden')}>
            {shown.map((s) => <ErrorBoundary key={s.id}><SettingGroup title={s.title}>{s.rows.map((r) => <div key={r.words}>{r.row}</div>)}</SettingGroup></ErrorBoundary>)}
            {shown.length === 0 && <p className="text-small text-ink-2">“{query}” ile eşleşen ayar yok.</p>}
          </div>
        </div>
      </div>
    </AppFrame>
  )
}

export default SettingsPage
