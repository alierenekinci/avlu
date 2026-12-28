import assert from 'node:assert/strict'
import test from 'node:test'
import { createFormat } from '../../src/lib/format.ts'

const f = createFormat()
const now = new Date(2026, 11, 29, 0, 10)

test('para ve sayı', () => {
  assert.equal(f.money(1250), '₺1.250')
  assert.equal(f.money(1250.5), '₺1.250,50')
  assert.equal(f.percent(0.15), '%15')
  assert.equal(f.money(0), '₺0')
  for (const x of [f.money(null), f.number(undefined), f.moneyShort(NaN), f.date(''), f.relative('bozuk')]) assert.equal(x, '—')
})

test('kısa para: küçük tutar yuvarlanmaz, birim açık yazılır', () => {
  assert.equal(f.moneyShort(1200), '₺1.200')
  assert.equal(f.moneyShort(99_999), '₺99.999')
  assert.equal(f.moneyShort(125_000), '₺125 bin')
  assert.equal(f.moneyShort(999_900), '₺1 milyon')
  assert.equal(f.moneyShort(-1_250_000), '−₺1,3 milyon')
  assert.equal(createFormat('en', 'USD').moneyShort(1_250_000), '$1.3 million')
})

test('tarih yerel gündür, uzak tarih yılıyla yazılır', () => {
  assert.equal(f.date('2026-11-30', { now }), '30 Kasım')
  assert.equal(f.date('2025-11-30', { now }), '30 Kasım 2025')
  assert.equal(f.relative('2026-12-29', { now }), 'bugün')
  assert.equal(f.relative(new Date(2026, 11, 28, 23, 55), { now }), 'dün')
  assert.equal(f.relative('2026-12-27', { now }), '2 gün önce')
  assert.equal(f.relative('2027-01-20', { now }), '20 Ocak 2027')
})
