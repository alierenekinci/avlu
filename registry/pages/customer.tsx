'use client'
import { Badge, Breadcrumbs, Button, Composer, DataTable, EmptyState, FileDrop, FileList, PageHeader, SpecList, StatRow, Tabs, Tag, useConfirm, useFormat, useStored, useToast, useUndo, type FileItem } from 'avlu-kit'
import { Archive, MessageSquare, Pencil, Phone, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { AppFrame } from './app-frame'
import { customers } from './customers-data'
import { STATUS } from './orders-data'

/** Örnek ayrıntı ekranı: konum, başlık, ölçüler, bölümler. Veriler kurgusaldır. */

type Section = 'ozet' | 'siparisler' | 'dosyalar' | 'notlar'

function Notes() {
  const format = useFormat()
  const [draft, setDraft] = useStored('defter:musteri-notu', '')
  const [notes, setNotes] = useState([{ text: 'Teslimatı arka kapıdan istiyor. Aramadan önce mesaj at.', date: '2026-12-18' }])
  return (
    <div className="max-w-read space-y-5">
      <Composer label="Not" placeholder="Bu müşteriyle ilgili bir not yaz" value={draft} onValueChange={setDraft} onSend={() => { setNotes([{ text: draft.trim(), date: new Date().toISOString() }, ...notes]); setDraft('') }} />
      <ul className="divide-y divide-line border-y border-line">
        {notes.map((n, i) => <li key={i} className="py-3.5"><p className="text-body whitespace-pre-wrap">{n.text}</p><p className="mt-1 text-caption text-ink-2">Ayşe, {format.relative(n.date)}</p></li>)}
      </ul>
    </div>
  )
}

function Files() {
  const [files, setFiles] = useState<FileItem[]>([{ id: 'sozlesme', name: 'Çerçeve sözleşme.pdf', size: 384_000, status: 'done' }])
  return (
    <div className="max-w-read space-y-5">
      <FileDrop accept=".pdf,image/*" maxSize={20 * 1024 * 1024} hint="PDF ya da fotoğraf, en çok 20 MB" onFiles={(list) => setFiles([...files, ...list.map((f) => ({ id: `${f.name}-${files.length}`, name: f.name, size: f.size, status: 'done' as const }))])} />
      <FileList label="Müşteri dosyaları" items={files} onRemove={(id) => setFiles(files.filter((f) => f.id !== id))} />
    </div>
  )
}

export function CustomerPage({ id = 'sahin-mobilya' }: { id?: string }) {
  const format = useFormat()
  const toast = useToast()
  const undoable = useUndo()
  const [confirm, confirmDialog] = useConfirm()
  const [section, setSection] = useState<Section>('ozet')
  const [archived, setArchived] = useState(false)
  const customer = customers.find((c) => c.id === id)

  if (!customer) {
    return (
      <AppFrame page="musteriler">
        <PageHeader title="Müşteri" />
        <EmptyState title="Müşteri bulunamadı" action={<Button render={<a href="/musteriler" />}>Müşterilere dön</Button>}>Silinmiş ya da başka bir kayıtla birleştirilmiş olabilir.</EmptyState>
      </AppFrame>
    )
  }

  const archive = () => { setArchived(true); undoable({ title: `${customer.name} arşivlendi`, undo: () => setArchived(false) }) }
  const remove = async () => {
    if (await confirm({ title: `${customer.name} silinsin mi?`, description: `${customer.orders.length} sipariş kaydı da silinir. Bu işlem geri alınamaz.`, action: 'Müşteriyi sil', danger: true, hold: true })) toast({ title: `${customer.name} silindi`, tone: 'ok' })
  }

  return (
    <AppFrame page="musteriler">
      <div className="space-y-5">
        <PageHeader
          breadcrumbs={<Breadcrumbs items={[{ label: 'Müşteriler', href: '/musteriler' }, { label: customer.name }]} />}
          title={customer.name}
          description={`${customer.city}, 2021'den beri müşteri`}
          actions={<Button onClick={() => toast({ title: 'Yeni sipariş açıldı', tone: 'ok' })}><Plus aria-hidden />Sipariş ekle</Button>}
          secondary={[{ label: 'Mesaj yaz', icon: <MessageSquare aria-hidden />, href: '/mesajlar' }]}
          menu={[{ label: 'Düzenle', icon: <Pencil aria-hidden /> }, { label: 'Arşivle', icon: <Archive aria-hidden />, disabled: archived, onSelect: archive }, { label: 'Müşteriyi sil', icon: <Trash2 aria-hidden />, danger: true, onSelect: () => void remove() }]}
        />
        <div className="flex flex-wrap gap-2">
          {archived && <Badge>Arşivde</Badge>}
          {customer.late > 0 && <Badge tone="danger">{customer.late} geciken sipariş</Badge>}
          <Tag>Toptan</Tag><Tag icon={<Phone aria-hidden />}>Önce mesaj</Tag>
        </div>
        <Tabs<Section>
          variant="line"
          label="Müşteri bölümleri"
          value={section}
          onValueChange={setSection}
          items={[
            { value: 'ozet', label: 'Özet', content: (
              <div className="space-y-6">
                <StatRow items={[
                  { label: 'Toplam ciro', value: format.money(customer.total) },
                  { label: 'Sipariş', value: customer.orders.length, onSelect: () => setSection('siparisler') },
                  { label: 'Geciken', value: customer.late, tone: 'danger', change: customer.late ? 'Önce bunları tamamla' : undefined },
                  { label: 'Son teslim', value: format.date(customer.last) },
                ]} />
                <SpecList items={[{ term: 'Yetkili', value: 'Kemal Şahin' }, { term: 'Telefon', value: '0500 000 00 00' }, { term: 'E-posta', value: 'kemal@example.com' }, { term: 'Vergi no', value: format.mask('1234567890', { start: 2, end: 2 }), note: 'Tamamını yalnız yönetici görür.' }, { term: 'Ödeme', value: '30 gün vade' }, { term: 'Kargo', value: 'Kendi aracıyla alıyor' }]} />
              </div>
            ) },
            { value: 'siparisler', label: 'Siparişler', count: customer.orders.length, content: (
              <DataTable
                label={`${customer.name} siparişleri`}
                narrow="cards"
                rows={customer.orders}
                rowKey={(o) => o.id}
                columns={[
                  { id: 'no', header: 'Sipariş', cell: (o) => o.id, sortValue: (o) => o.id },
                  { id: 'urun', header: 'Ürün', cell: (o) => `${o.quantity} × ${o.item}` },
                  { id: 'teslim', header: 'Teslim', align: 'end', cell: (o) => format.date(o.due), sortValue: (o) => o.due },
                  { id: 'tutar', header: 'Tutar', align: 'end', cell: (o) => format.money(o.total), sortValue: (o) => o.total },
                  { id: 'durum', header: 'Durum', cell: (o) => <Badge tone={STATUS[o.status].tone}>{STATUS[o.status].label}</Badge> },
                ]}
              />
            ) },
            { value: 'dosyalar', label: 'Dosyalar', content: <Files /> },
            { value: 'notlar', label: 'Notlar', content: <Notes /> },
          ]}
        />
      </div>
      {confirmDialog}
    </AppFrame>
  )
}

export default CustomerPage
