import assert from 'node:assert/strict'
import test from 'node:test'
import { errorText } from '../../src/lib/error-text.ts'
import { accepts } from '../../src/lib/file-drop.ts'
import { createFormat } from '../../src/lib/format.ts'
import { en, tr } from '../../src/lib/labels.ts'
import { passwordScore } from '../../src/lib/password-score.ts'
import { fold, initials, titleCase } from '../../src/lib/text.ts'
import { niceTicks } from '../../src/lib/ticks.ts'

const f = createFormat()
const now = new Date(2026, 11, 29, 0, 10) // salı

test('boyut: en az 1 KB, 10 MB altında tek ondalık', () => {
  assert.equal(f.bytes(200), '1 kB')
  assert.equal(f.bytes(1_536_000), '1,5 MB')
  assert.equal(f.bytes(48 * 1024 * 1024), '48 MB')
  assert.equal(f.bytes(5 * 1024 ** 3), '5 GB')
  assert.equal(f.bytes(null), '—')
})

test('süre: en büyük iki birim', () => {
  assert.equal(f.duration(0), '0 sn.')
  assert.equal(f.duration(80_000), '1 dk. 20 sn.')
  assert.equal(f.duration(2 * 3_600_000 + 5 * 60_000 + 9_000), '2 sa. 5 dk.')
  assert.equal(f.duration(undefined), '—')
})

test('maske: başı ve sonu kalır, kısa metin tamamen gizlenir', () => {
  assert.equal(f.mask('TR330006100519'), 'TR3•••••••••19')
  assert.equal(f.mask('4321', { start: 0, end: 4 }), '••••')
  assert.equal(f.mask('5312345678', { start: 0, end: 4 }), '••••••5678')
  assert.equal(f.mask(''), '—')
})

test('dönem: takvim gününe ve pazartesi başlayan haftaya göre', () => {
  const p = (d) => f.period(d, { now })
  assert.equal(p('2026-12-29'), 'Bugün')
  assert.equal(p(new Date(2026, 11, 28, 23, 59)), 'Dün') // 11 dakika önce, ama dün
  assert.equal(p('2026-12-31'), 'Bu hafta')
  assert.equal(p('2026-12-25'), 'Geçen hafta')
  assert.equal(p('2026-12-10'), 'Bu ay')
  assert.equal(p('2026-11-30'), 'Kasım')
  assert.equal(p('2025-11-30'), 'Kasım 2025')
})

test('ad: Türkçe harfler, baş harfler, aksansız arama', () => {
  assert.equal(titleCase('ŞAHİN MOBİLYA VE IŞIK LTD.'), 'Şahin Mobilya ve Işık Ltd.')
  assert.equal(titleCase('iPhone Kılıfı'), 'iPhone Kılıfı')
  assert.equal(titleCase('2026'), '2026')
  assert.equal(initials('Ayşe Nur Çınar'), 'AÇ')
  assert.equal(initials('ışık'), 'I')
  assert.equal(initials('   '), '')
  assert.equal(fold('IŞIK İzmir'), 'isik izmir')
})

test('hata: durum kodu ve bağlantı hatası cümleye döner, ham metin sızmaz', () => {
  assert.equal(errorText(401, tr.errors), tr.errors.signedOut)
  assert.equal(errorText({ status: 503 }, tr.errors), tr.errors.server)
  assert.equal(errorText({ status: 418 }, tr.errors), tr.errors.unknown)
  assert.equal(errorText(new TypeError('Failed to fetch'), tr.errors), tr.errors.offline)
  assert.equal(errorText(Object.assign(new Error('x'), { name: 'AbortError' }), en.errors), en.errors.timeout)
  assert.equal(errorText('{"code":"E_FAIL"}', tr.errors), tr.errors.unknown)
})

test('eksen: yuvarlak adım, en büyük değeri kapsar, 0 ile başlar', () => {
  assert.deepEqual(niceTicks(187), [0, 50, 100, 150, 200])
  assert.deepEqual(niceTicks(1), [0, 0.25, 0.5, 0.75, 1])
  assert.deepEqual(niceTicks(0), [0, 1])
  for (const max of [3, 7, 12, 99, 101, 5400, 0.07]) {
    const ticks = niceTicks(max)
    assert.ok(ticks.at(-1) >= max && ticks[0] === 0 && ticks.length <= 6, `${max}: ${ticks}`)
  }
})

test('parola gücü: uzunluk çeşitten önemli, sıralı ve kısa parola zayıf', () => {
  assert.equal(passwordScore('Aa1!'), 0)
  assert.equal(passwordScore('12345678'), 0)
  assert.equal(passwordScore('aaaaaaaaaaaa'), 0)
  assert.ok(passwordScore('kedi masa bulut yedi') >= 3)
  assert.ok(passwordScore('Ceviz-Raf-2026!') > passwordScore('cevizraf'))
})

test('dosya türü: uzantı, tür ailesi ve tam tür', () => {
  const file = (name, type) => ({ name, type })
  assert.ok(accepts(file('Fatura.PDF', ''), '.pdf,image/*'))
  assert.ok(accepts(file('a.jpg', 'image/jpeg'), '.pdf, image/*'))
  assert.ok(!accepts(file('a.exe', 'application/x-msdownload'), '.pdf,image/*'))
  assert.ok(accepts(file('a.exe', '')))
})
