import { orders, type Order } from './orders-data'

/** Müşteriler siparişlerden türetilir; böylece liste, ayrıntı ve panel aynı sayıları gösterir. */
export interface Customer {
  id: string
  name: string
  city: string
  orders: Order[]
  total: number
  late: number
  /** Son teslim tarihi */
  last: string
}

const slug = (s: string) => s.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-')

export const customers: Customer[] = [...new Set(orders.map((o) => o.customer))].map((name) => {
  const own = orders.filter((o) => o.customer === name)
  return {
    id: slug(name),
    name,
    city: own[0]!.city,
    orders: own,
    total: own.reduce((n, o) => n + o.total, 0),
    late: own.filter((o) => o.status === 'gecikti').length,
    last: own.map((o) => o.due).sort().at(-1)!,
  }
})
