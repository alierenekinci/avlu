'use client'
import {
  Badge, BarChart, Button, CopyButton, DataTable, Dialog, DialogClose, EmptyState, Field, Input, PageHeader, Panel, RowActions, Select, SidePanel, StatRow,
  Switch, Tabs, Term, useToast, useUndo, type Column,
} from 'avlu-kit'
import { ClipboardList, Download, Plus, Trash2, Truck } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { SetupChecklist } from '../sections/setup-checklist'
import { AppFrame } from './app-frame'
import { day, money, orders as initial, STATUS, weekly, type Order, type OrderStatus } from './orders-data'

/** Örnek uygulama ekranı: küçük bir atölyenin sipariş paneli. Veriler kurgusaldır. */

type Filter = 'hepsi' | OrderStatus

const weekName = (i: number, short = false) => { const ago = weekly.length - 1 - i; return ago === 0 ? 'Bu hafta' : short ? `−${ago}` : `${ago} hafta önce` }

function NewOrder({ onCreate }: { onCreate: (customer: string, item: string) => void }) {
  const [open, setOpen] = useState(false)
  const [customer, setCustomer] = useState('')
  const [item, setItem] = useState<string>('Meşe sehpa')
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!customer.trim()) { setError('Müşteri adını yaz.'); return }
    onCreate(customer.trim(), item)
    setOpen(false)
    setCustomer('')
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => { setOpen(o); setError('') }}
      trigger={<Button><Plus aria-hidden />Sipariş ekle</Button>}
      title="Sipariş ekle"
      description="Adet ve fiyatı sipariş açıldıktan sonra girebilirsin."
      footer={
        <>
          <DialogClose render={<Button variant="soft" />}>Vazgeç</DialogClose>
          <Button type="submit" form="yeni-siparis">Sipariş ekle</Button>
        </>
      }
    >
      <form id="yeni-siparis" noValidate onSubmit={submit} className="space-y-4">
        <Field label="Müşteri" required error={error}>
          <Input value={customer} autoComplete="organization" onChange={(e) => { setCustomer(e.target.value); setError('') }} />
        </Field>
        <Field label="Ürün">
          <Select value={item} onValueChange={setItem} options={['Meşe sehpa', 'Ceviz raf', 'Bar taburesi', 'Askılık'].map((v) => ({ value: v, label: v }))} />
        </Field>
      </form>
    </Dialog>
  )
}

export function DashboardPage() {
  const toast = useToast()
  const undoable = useUndo()
  const [orders, setOrders] = useState(initial)
  const [filter, setFilter] = useState<Filter>('hepsi')
  const [selected, setSelected] = useState<Order | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)

  const count = (s: OrderStatus) => orders.filter((o) => o.status === s).length
  const rows = useMemo(() => (filter === 'hepsi' ? orders : orders.filter((o) => o.status === filter)), [orders, filter])
  const show = (o: Order) => { setSelected(o); setPanelOpen(true) }
  const setStatus = (o: Order, status: OrderStatus) => {
    setOrders((all) => all.map((x) => (x.id === o.id ? { ...x, status } : x)))
    setSelected((s) => (s?.id === o.id ? { ...s, status } : s))
    toast({ title: `${o.id}: ${STATUS[status].label.toLocaleLowerCase('tr-TR')}`, tone: 'ok' })
  }
  const remove = (o: Order) => {
    const at = orders.indexOf(o)
    setOrders((all) => all.filter((x) => x.id !== o.id))
    setPanelOpen(false)
    // Gerçek uygulamada sunucudan silme `commit` içinde yapılır.
    undoable({ title: `${o.id} silindi`, undo: () => setOrders((all) => [...all.slice(0, at), o, ...all.slice(at)]) })
  }

  const columns: Column<Order>[] = [
    { id: 'no', header: 'Sipariş', sortValue: (o) => o.id, cell: (o) => <button type="button" onClick={() => show(o)} className="cursor-pointer rounded-sm font-medium text-accent hover:underline hover:underline-offset-4 pointer-coarse:min-h-11">{o.id}</button> },
    { id: 'musteri', header: 'Müşteri', sortValue: (o) => o.customer, cell: (o) => o.customer },
    { id: 'urun', header: 'Ürün', hideBelow: 'lg', cell: (o) => `${o.quantity} × ${o.item}` },
    { id: 'sehir', header: 'Şehir', hideBelow: 'lg', sortValue: (o) => o.city, cell: (o) => <span className="text-ink-2">{o.city}</span> },
    { id: 'teslim', header: 'Teslim', hideBelow: 'md', align: 'end', sortValue: (o) => o.due, cell: (o) => day(o.due) },
    { id: 'tutar', header: 'Tutar', hideBelow: 'md', align: 'end', sortValue: (o) => o.total, cell: (o) => money(o.total) },
    { id: 'durum', header: 'Durum', cell: (o) => <Badge tone={STATUS[o.status].tone}>{STATUS[o.status].label}</Badge> },
    {
      id: 'islem', header: '', align: 'end', cell: (o) => (
        <RowActions
          name={o.id}
          items={[
            { label: 'Kargoya ver', icon: <Truck aria-hidden />, disabled: o.status === 'kargoda' || o.status === 'teslim', onSelect: () => setStatus(o, 'kargoda') },
            { label: 'Sil', icon: <Trash2 aria-hidden />, danger: true, separated: true, onSelect: () => remove(o) },
          ]}
        />
      ),
    },
  ]

  return (
    <AppFrame
      page="genel"
      orders={count('hazirlaniyor')}
      commands={orders.map((o) => ({ id: o.id, label: `${o.id} ${o.customer}`, hint: o.item, keywords: o.city, group: 'Siparişler', icon: <ClipboardList aria-hidden />, onSelect: () => show(o) }))}
      panel={
        <SidePanel open={panelOpen && selected !== null} onOpenChange={setPanelOpen} title={selected?.id} resizeKey="siparis">
          {selected && (
            <div className="space-y-5 text-small">
              <div className="flex items-center justify-between">
                <Badge tone={STATUS[selected.status].tone}>{STATUS[selected.status].label}</Badge>
                <CopyButton value={selected.id}>Numarayı kopyala</CopyButton>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
                {[['Müşteri', selected.customer], ['Şehir', selected.city], ['Ürün', `${selected.quantity} × ${selected.item}`], ['Teslim', day(selected.due)], ['Tutar', money(selected.total)]].map(([k, v]) => (
                  <div key={k} className="contents"><dt className="text-ink-2">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
                ))}
              </dl>
              <div className="border-y border-line py-1"><Switch defaultChecked>Müşteriye haber ver</Switch></div>
              <div className="flex flex-col gap-2">
                <Button disabled={selected.status === 'teslim'} onClick={() => setStatus(selected, 'teslim')}>Teslim edildi olarak işaretle</Button>
                <Button variant="soft" className="text-danger" onClick={() => remove(selected)}>Siparişi sil</Button>
              </div>
            </div>
          )}
        </SidePanel>
      }
    >
      <div className="space-y-5">
        <PageHeader
          title="Genel bakış"
          description="26 Aralık 2026, Cumartesi"
          secondary={[{ label: 'Dışa aktar', icon: <Download aria-hidden />, onSelect: () => toast({ title: 'siparisler.xlsx indirildi', tone: 'ok' }) }]}
          actions={<NewOrder onCreate={(customer, item) => {
            const id = `S-${1065 + orders.length - initial.length}`
            setOrders((all) => [{ id, customer, city: '–', item, quantity: 1, total: 0, status: 'hazirlaniyor', due: '2027-01-08' }, ...all])
            setFilter('hepsi')
            toast({ title: `${id} eklendi`, tone: 'ok' })
          }} />}
        />
        <SetupChecklist
          id="ilk-hafta"
          title="Kurulumu tamamla"
          tasks={[
            { id: 'siparis', title: 'Siparişlerini yükle', done: true },
            { id: 'malzeme', title: 'Malzemelerini gir', text: 'Bitmeden haber verebilmemiz için.', done: false, href: '/ayarlar' },
            { id: 'ekip', title: 'Ekibini çağır', text: 'Tezgâhtakiler telefondan günceller.', done: false, href: '/ayarlar' },
          ]}
        />
        <StatRow
          items={[
            { label: 'Bu haftaki ciro', value: '148 bin TL', change: 'Geçen haftadan %15 fazla', tone: 'ok' },
            { label: 'Hazırlanan sipariş', value: count('hazirlaniyor') },
            { label: 'Kargodaki sipariş', value: count('kargoda') },
            { label: <Term definition="Teslim tarihi geçtiği halde kargoya verilmemiş siparişler.">Geciken sipariş</Term>, value: count('gecikti'), change: 'Önce bunlara bak', tone: 'danger', pressed: filter === 'gecikti', onSelect: () => setFilter(filter === 'gecikti' ? 'hepsi' : 'gecikti') },
          ]}
        />
        <Panel title="Haftalık ciro" note="Teslim edilen siparişlerin KDV hariç toplamı, son 12 hafta.">
          <BarChart label="Haftalık ciro" data={weekly.map((value, i) => ({ label: weekName(i, true), name: weekName(i), value }))} format={(n) => `${n} bin ₺`} axisFormat={String} />
        </Panel>
        <div id="siparisler">
          <Panel
            flush
            title="Siparişler"
            actions={
              <Tabs<Filter>
                label="Duruma göre süz"
                value={filter}
                onValueChange={setFilter}
                className="max-w-full"
                items={[
                  { value: 'hepsi', label: 'Hepsi' },
                  { value: 'hazirlaniyor', label: 'Hazırlanan' },
                  { value: 'kargoda', label: 'Kargoda' },
                  { value: 'gecikti', label: 'Geciken' },
                ]}
              />
            }
          >
            <DataTable
              key={filter}
              label="Siparişler"
              columns={columns}
              rows={rows}
              rowKey={(o) => o.id}
              step={12}
              empty={<EmptyState title="Bu durumda sipariş yok">Başka bir durum seç ya da yeni sipariş ekle.</EmptyState>}
            />
          </Panel>
        </div>
      </div>
    </AppFrame>
  )
}

export default DashboardPage
