import {
  Accordion, Badge, Button, Card, Checkbox, Dialog, DialogClose, EmptyState, ErrorState, Field, Input, Menu, Popover, Section, Select, Skeleton, StatRow,
  Switch, Tabs, Term, Textarea, TextLink, Tooltip, useConfirm, useToast, type Density,
} from 'avlu-kit'
import { Copy, Inbox, Pencil, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'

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
            {colors.map((c) => <li key={c}><div className="h-16 rounded-xl border border-line" style={{ background: `var(--avlu-${c})` }} /><p className="mt-1.5 text-caption text-ink-2">{c}</p></li>)}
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
