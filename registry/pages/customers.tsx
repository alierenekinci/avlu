'use client'
import { Avatar, Badge, Button, ChipGroup, Dialog, DialogClose, EmptyState, Field, fold, Hint, Input, PageHeader, RecordList, RowActions, SearchField, Select, Toolbar, useFormat, useToast, useUndo } from 'avlu-kit'
import { Download, FileUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { AppFrame } from './app-frame'
import { customers as initial, type Customer } from './customers-data'

/** Örnek liste ekranı: arama, süzgeç, sıralama, toplu eylem, boş durumlar. Veriler kurgusaldır. */

type Sort = 'son' | 'ciro' | 'ad'

const sorters: Record<Sort, (a: Customer, b: Customer) => number> = {
  son: (a, b) => b.last.localeCompare(a.last),
  ciro: (a, b) => b.total - a.total,
  ad: (a, b) => a.name.localeCompare(b.name, 'tr'),
}

function NewCustomer({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (name: string, city: string) => void }) {
  const [error, setError] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name')).trim()
    if (!name) { setError('Müşterinin adını yaz.'); e.currentTarget.querySelector('input')?.focus(); return }
    onCreate(name, String(data.get('city')).trim())
    onOpenChange(false)
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => { onOpenChange(o); setError('') }}
      title="Müşteri ekle"
      footer={<><DialogClose render={<Button variant="soft" />}>Vazgeç</DialogClose><Button type="submit" form="yeni-musteri">Müşteri ekle</Button></>}
    >
      <form id="yeni-musteri" noValidate onSubmit={submit} className="space-y-4">
        <Field label="Ad ya da kurum" required error={error}><Input name="name" autoComplete="organization" onChange={() => setError('')} /></Field>
        <Field label="Şehir" description="Kargo süresi buna göre hesaplanır."><Input name="city" autoComplete="address-level2" /></Field>
      </form>
    </Dialog>
  )
}

export function CustomersPage() {
  const format = useFormat()
  const toast = useToast()
  const undoable = useUndo()
  const [customers, setCustomers] = useState(initial)
  const [query, setQuery] = useState('')
  const [only, setOnly] = useState<string[]>([])
  const [sort, setSort] = useState<Sort>('son')
  const [picked, setPicked] = useState<string[]>([])
  const [adding, setAdding] = useState(false)

  const groups = [
    { value: 'geciken', label: 'Geciken işi olan', test: (c: Customer) => c.late > 0 },
    { value: 'buyuk', label: '100 bin ₺ üstü', test: (c: Customer) => c.total >= 100_000 },
  ]
  const rows = customers
    .filter((c) => fold(`${c.name} ${c.city}`).includes(fold(query)) && groups.every((g) => !only.includes(g.value) || g.test(c)))
    .sort(sorters[sort])
  const clear = () => { setQuery(''); setOnly([]) }
  const remove = (ids: string[]) => {
    const before = customers
    setCustomers(customers.filter((c) => !ids.includes(c.id)))
    setPicked([])
    // Gerçek uygulamada sunucudan silme `commit` içinde yapılır.
    undoable({ title: ids.length === 1 ? `${before.find((c) => c.id === ids[0])?.name} silindi` : `${ids.length} müşteri silindi`, undo: () => setCustomers(before) })
  }

  return (
    <AppFrame page="musteriler">
      <div className="space-y-5">
        <PageHeader
          title="Müşteriler"
          actions={<Button onClick={() => setAdding(true)}><Plus aria-hidden />Müşteri ekle</Button>}
          secondary={[{ label: 'Dışa aktar', icon: <Download aria-hidden />, onSelect: () => toast({ title: 'musteriler.xlsx indirildi', tone: 'ok' }) }]}
        />
        <Toolbar
          search={<SearchField label="Müşteri ya da şehir ara" value={query} onValueChange={setQuery} status={`${rows.length} müşteri`} />}
          filterCount={only.length + (sort === 'son' ? 0 : 1)}
          filters={
            <>
              <ChipGroup hideLegend legend="Süzgeçler" value={only} onValueChange={setOnly} items={groups.map((g) => ({ value: g.value, label: g.label, count: customers.filter(g.test).length }))} />
              <Select aria-label="Sıralama" className="h-control-sm w-52" value={sort} onValueChange={setSort} options={[{ value: 'son', label: 'Son teslime göre' }, { value: 'ciro', label: 'Ciroya göre' }, { value: 'ad', label: 'Ada göre' }]} />
            </>
          }
        />
        {rows.length > 0 ? (
          <RecordList
            label="Müşteriler"
            items={rows.map((c) => ({
              id: c.id,
              title: c.name,
              description: `${c.city || 'Şehir girilmemiş'}, ${c.orders.length} sipariş`,
              leading: <Avatar name={c.name} />,
              href: `/musteriler/${c.id}`,
              meta: <>{c.late > 0 && <Badge tone="danger">{c.late} geciken</Badge>}<span>{c.last ? format.date(c.last) : 'Teslim yok'}</span><span className="font-medium text-ink @md:w-24 @md:text-right">{format.money(c.total)}</span></>,
              actions: <RowActions name={c.name} items={[{ label: 'Düzenle', icon: <Pencil aria-hidden />, href: `/musteriler/${c.id}` }, { label: 'Müşteriyi sil', icon: <Trash2 aria-hidden />, danger: true, onSelect: () => remove([c.id]) }]} />,
            }))}
            selected={picked}
            onSelectedChange={setPicked}
            bulkActions={<Button size="sm" variant="soft" onClick={() => remove(picked)}><Trash2 aria-hidden />Sil</Button>}
          />
        ) : customers.length === 0 ? (
          <EmptyState title="Henüz müşteri yok" action={<Button onClick={() => setAdding(true)}>Müşteri ekle</Button>}>İlk siparişini girerken de ekleyebilirsin.</EmptyState>
        ) : (
          <EmptyState title="Eşleşen müşteri yok" action={<Button variant="soft" onClick={clear}>Süzgeçleri temizle</Button>}>Adın bir bölümünü yazman yeter.</EmptyState>
        )}
        {customers.length <= 12 && (
          <Hint id="musteri-ice-aktar" icon={<FileUp />} action={<Button size="sm" variant="outline" onClick={() => toast({ title: 'Excel dosyanı seç' })}>Excel'den yükle</Button>}>Müşteri listen Excel'de duruyorsa tek seferde ekleyebilirsin.</Hint>
        )}
      </div>
      <NewCustomer
        open={adding}
        onOpenChange={setAdding}
        onCreate={(name, city) => {
          setCustomers([{ id: `yeni-${customers.length}`, name, city, orders: [], total: 0, late: 0, last: '' }, ...customers])
          clear()
          setSort('ad')
          toast({ title: `${name} eklendi`, tone: 'ok' })
        }}
      />
    </AppFrame>
  )
}

export default CustomersPage
