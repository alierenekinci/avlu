import { expect, test, type Page } from '@playwright/test'
import { audit, type CheckId } from '../../src/test/index.ts'

/**
 * Ölçüm aletinin kendisi sınanır: her denetim bozuk örneği yakalamalı, doğrusunu geçirmeli.
 * Yoksa bir gün sessizce hiçbir şey ölçmez ve bütün siteler "temiz" görünür.
 */
const box = 'border:1px solid var(--avlu-line);border-radius:var(--avlu-radius-panel);padding:16px;width:300px;height:140px'
const solid = 'background:var(--avlu-accent);color:var(--avlu-accent-ink);height:44px;padding:0 16px;border-radius:999px'
const long = 'Bu paragraf çok geniş bir kutuda duruyor ve göz satır sonundan bir sonraki satırın başına dönerken yerini kaybediyor. '.repeat(4)

interface Example { bad: string; good: string; touch?: boolean; dark?: boolean; app?: boolean; width?: number }

const examples: Record<CheckId, Example> = {
  tasma: { bad: '<div style="width:1500px;height:20px">Geniş</div>', good: '<div style="overflow-x:auto"><div style="width:1500px">Geniş</div></div>' },
  'ekran-disi': { bad: '<div style="overflow-x:clip"><button style="margin-left:1400px;width:90px;height:44px">Kaydet</button></div>', good: '<div style="overflow-x:auto"><button style="margin-left:1400px;width:90px;height:44px">Kaydet</button></div>' },
  'kesik-metin': { bad: '<div style="width:80px;overflow:hidden;white-space:nowrap">Uzun bir ürün adı burada</div>', good: '<ul><li style="width:80px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">Uzun bir ürün adı burada</li></ul>' },
  'ust-uste': { bad: '<div style="position:relative"><button style="width:100px;height:44px">Sil</button><div style="position:absolute;inset:0;background:var(--avlu-surface)">Örtü</div></div>', good: '<button style="width:100px;height:44px">Sil</button>' },
  dokunma: { bad: '<button style="width:28px;height:28px" aria-label="Kapat">x</button>', good: '<p style="padding:40px"><button class="avlu-hit" style="width:28px;height:28px" aria-label="Kapat">x</button></p>', touch: true },
  'yazi-boyu': { bad: '<p style="font-size:10px">Dipnot</p>', good: '<p style="font-size:13px">Dipnot</p>' },
  'giris-alani': { bad: '<input aria-label="Ad" style="font-size:14px;height:44px;width:200px">', good: '<input aria-label="Ad" style="font-size:16px;height:44px;width:200px">', touch: true },
  'yazi-olcegi': { bad: '<p style="font-size:19.5px">Ara boy</p>', good: '<p style="font-size:calc(var(--avlu-text-small) * var(--avlu-text-scale))">Küçük</p>' },
  kose: { bad: `<div style="${box};border-radius:13px">Kutu</div>`, good: `<div style="${box}">Kutu</div>` },
  renk: { bad: '<p style="color:rgb(120, 120, 120)">Soluk</p>', good: '<p style="color:var(--avlu-ink-2)">İkincil</p>' },
  satir: { bad: `<p style="font-size:13px;width:1180px">${long}</p>`, good: `<p style="font-size:13px;width:480px">${long}</p>` },
  kaydirma: { bad: '<div style="height:200px;overflow-y:auto"><div style="height:120px;overflow-y:auto"><div style="height:400px">İç</div></div><div style="height:300px">Dış</div></div>', good: '<div style="height:200px;overflow-y:auto"><div style="height:400px">Tek</div></div>' },
  koyu: { bad: '<div style="background:#ffffff;height:500px">Açık kalmış</div>', good: '<div style="background:var(--avlu-surface);height:500px">Koyu</div>', dark: true },
  'gizli-icerik': { bad: '<p style="opacity:0">Belirmeyen metin</p>', good: '<p>Görünen metin</p>' },
  'sonsuz-hareket': { bad: '<style>@keyframes don{to{rotate:360deg}}</style><i style="display:block;width:20px;height:20px;animation:don 1s linear infinite"></i>', good: '<i style="display:block;width:20px;height:20px"></i>' },
  baslik: { bad: '<h1>Bir</h1><h3>Atlanan basamak</h3>', good: '<h1>Bir</h1><h2>İki</h2><h3>Üç</h3>' },
  bolge: { bad: '<nav><a href="/a">A</a></nav><nav><a href="/b">B</a></nav>', good: '<nav aria-label="Ana"><a href="/a">A</a></nav><nav aria-label="Alt"><a href="/b">B</a></nav>' },
  belge: { bad: '<script type="x"></script>', good: '' },
  'tek-dugme': { bad: `<button style="${solid}">Kaydet</button><button style="${solid}">Gönder</button>`, good: `<button style="${solid}">Kaydet</button><button style="height:44px">Vazgeç</button>`, app: true },
  'etkin-menu': { bad: '<nav aria-label="Ana"><a href="/a" aria-current="page">A</a><a href="/b" aria-current="page">B</a></nav>', good: '<nav aria-label="Ana"><a href="/a" aria-current="page">A</a><a href="/b">B</a></nav>' },
  kart: { bad: `<div style="${box}"><div style="${box};width:220px;height:90px">İçteki</div></div>`, good: `<div style="${box}"><hr>İçerik</div>` },
  'ekran-sirasi': { bad: '<div data-avlu-part="toolbar" style="height:40px">Ara</div><header data-avlu-part="header"><h1>Siparişler</h1></header>', good: '<header data-avlu-part="header"><h1>Siparişler</h1></header><div data-avlu-part="toolbar" style="height:40px">Ara</div>', app: true },
  hiza: { bad: '<h1>Bir</h1><h2>İki</h2><h2 style="margin-left:24px">Kaymış</h2>', good: '<h1>Bir</h1><h2>İki</h2><h2 style="margin-left:400px">Başka sütun</h2>' },
  baglanti: { bad: '<a href="#">Yer tutucu</a> <a href="#yok">Olmayan yer</a>', good: '<a href="#var">Var</a><p id="var">Burada</p>' },
  gorsel: { bad: '<img src="/yok-boyle-bir-gorsel.png" alt="Kırık" width="40" height="40">', good: '<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="" width="40" height="40">' },
  sinif: { bad: '<p class="text-title rounded-panl">Ad</p>', good: '<p class="rounded-panel text-title-3 hover:bg-sunken [&_svg]:size-5">Ad</p>' },
  izin: { bad: '<p data-avlu-izin="kose">Nedensiz</p>', good: '<p data-avlu-izin="kose: ürünün kendi çizimi">Nedenli</p>' },
}

const codeLine = (rest: string) => `<p style="font-size:15px;width:1200px">Bir şey değişince önce <code style="font-size:12px">npm run check</code> ${rest}</p>`
const narrow = 'width:100px;margin:40px;font-size:14px;line-height:1.4'

/** Bir kez gözden kaçmış ince örnekler */
const missed: [CheckId, string, Example][] = [
  // Ortalama alınınca kısa son satır, 108 karakterlik ilk satırı gizliyordu.
  ['satir', 'kısa son satır', { bad: `<p style="font-size:15px;width:800px">${long.slice(0, 130)}</p>`, good: `<p class="max-w-read" style="font-size:15px">${long.slice(0, 130)}</p>` }],
  ['satir', 'max-w-read küçük yazıda da yeter', { bad: `<p style="font-size:13px;width:42rem">${long}</p>`, good: `<p class="max-w-read text-small">${long}</p>` }],
  // Satırlar 6 px'lik dilimlere yuvarlanırken küçük yazılı kod, yerine göre ayrı satır sayılıyordu.
  ['satir', 'cümle içinde küçük kod', { bad: codeLine(long), good: Array.from({ length: 12 }, (_, i) => `<div style="padding-top:${i / 2}px">${codeLine('çalışır, sonra paket kurulup örnek sayfalar açılır ve tek tek bakılır.')}</div>`).join('') }],
  // Bağlantı iki satıra bölünüp ikincisi kısa kalınca dokunma alanı boşa düşüyor, 18 px kalıyordu.
  ['dokunma', 'iki satıra bölünen bağlantı', { bad: `<div style="${narrow}"><a href="#x">Tüm siparişleri gör</a></div>`, good: `<div style="${narrow}"><a class="avlu-hit" href="#x">Tüm siparişleri gör</a></div>`, touch: true }],
]

async function show(page: Page, html: string, e: Example) {
  await page.evaluate(([html, dark]) => {
    document.documentElement.classList.toggle('dark', dark === 'evet')
    document.body.innerHTML = `<main style="min-height:300px">${html}</main>`
  }, [html, e.dark ? 'evet' : ''] as const)
  await page.waitForTimeout(60)
}

const cases = [...(Object.entries(examples) as [CheckId, Example][]).map(([id, e]) => [id, '', e] as const), ...missed]
for (const [id, name, e] of cases) {
  test(`${id}${name && ` (${name})`}: bozuğu yakalar, doğruyu geçirir`, async ({ browser }) => {
    const context = await browser.newContext(e.touch ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    await page.goto('/?sayfa=giris&yalin')
    await page.locator('h1').waitFor()
    const run = () => audit(page, { checks: [id], app: e.app ?? false })
    if (id === 'belge') {
      expect(await run()).toEqual([])
      await page.evaluate(() => { document.documentElement.removeAttribute('lang'); document.querySelector('meta[name=viewport]')!.setAttribute('content', 'width=device-width, maximum-scale=1'); document.querySelector('meta[name=description]')!.remove() })
      expect((await run()).map((f) => f.say.slice(0, 12))).toHaveLength(3)
      return
    }
    await show(page, e.bad, e)
    if (id === 'gorsel') await page.waitForFunction(() => document.querySelector('img')!.complete)
    expect((await run()).map((f) => f.check), 'bozuk örnek yakalanmadı').toContain(id)
    await show(page, e.good, e)
    expect(await run(), 'doğru örnekte yanlış alarm').toEqual([])
    await context.close()
  })
}

test('data-avlu-izin nedeniyle birlikte yalnız yazılan denetimi susturur', async ({ page }) => {
  await page.goto('/?sayfa=giris&yalin')
  await page.locator('h1').waitFor()
  const card = (allow: string) => `<div data-avlu-izin="${allow}"><div style="${box};border-radius:13px;color:rgb(120, 120, 120)">Kutu</div></div>`
  const run = async (allow: string) => { await show(page, card(allow), { bad: '', good: '' }); return (await audit(page, { checks: ['kose', 'renk'] })).map((f) => f.check) }
  expect(await run('kose: ürünün kendi çizimi')).toEqual(['renk'])
  expect(await run('kose renk: ürünün kendi çizimi')).toEqual([])
  expect(await run('kose renk')).toEqual(['kose', 'renk'])
})
