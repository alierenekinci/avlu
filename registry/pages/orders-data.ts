/** Örnek sipariş verisi (kurgusal). Tohumlu üretilir: her açılışta aynı liste gelir. */
export type OrderStatus = 'hazirlaniyor' | 'kargoda' | 'teslim' | 'gecikti'

export interface Order {
  id: string
  customer: string
  city: string
  item: string
  quantity: number
  total: number
  status: OrderStatus
  due: string
}

const customers = ['Şahin Mobilya', 'Işık Kafe', 'Çınar Kitabevi', 'Güneş Otel', 'Özgür Yapı', 'İnci Butik', 'Deniz Lokantası', 'Ada Pansiyon', 'Yıldız Kırtasiye', 'Ümit Eczanesi']
const cities = ['İstanbul', 'İzmir', 'Ankara', 'Bursa', 'Eskişehir', 'Muğla', 'Antalya']
const items: [string, number][] = [['Meşe sehpa', 4200], ['Ceviz raf', 1850], ['Bar taburesi', 2600], ['Servis tahtası', 640], ['Askılık', 980], ['Sandalye', 3100]]
const statuses: OrderStatus[] = ['hazirlaniyor', 'kargoda', 'teslim', 'teslim', 'kargoda', 'gecikti', 'hazirlaniyor']

export const STATUS: Record<OrderStatus, { label: string; tone: 'neutral' | 'accent' | 'ok' | 'danger' }> = {
  hazirlaniyor: { label: 'Hazırlanıyor', tone: 'neutral' },
  kargoda: { label: 'Kargoda', tone: 'accent' },
  teslim: { label: 'Teslim edildi', tone: 'ok' },
  gecikti: { label: 'Gecikti', tone: 'danger' },
}

export const orders: Order[] = Array.from({ length: 64 }, (_, i) => {
  const [item, price] = items[(i * 5 + 1) % items.length]!
  const quantity = ((i + Math.floor(i / 6)) % 6) + 1
  return {
    id: `S-${1064 - i}`,
    customer: customers[(i * 3) % customers.length]!,
    city: cities[(i * 4) % cities.length]!,
    item,
    quantity,
    total: price * quantity,
    status: statuses[(i * 3) % statuses.length]!,
    due: `2026-${String(12 - Math.floor(i / 28)).padStart(2, '0')}-${String(28 - (i % 28)).padStart(2, '0')}`,
  }
})

/** Son 12 haftanın cirosu, bin TL */
export const weekly = [84, 91, 78, 102, 96, 118, 109, 127, 121, 134, 129, 148]

export const money = (n: number) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n)
export const day = (iso: string) => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso))
