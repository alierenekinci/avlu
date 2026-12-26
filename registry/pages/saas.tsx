'use client'
import { Badge, Button, Reveal, Section, SectionHeading, StatRow, TextLink } from 'avlu-kit'
import { BentoGrid } from '../sections/bento-grid'
import { Faq } from '../sections/faq'
import { FeatureRow } from '../sections/feature-row'
import { Footer } from '../sections/footer'
import { Hero } from '../sections/hero'
import { Navbar } from '../sections/navbar'
import { day, money, orders, STATUS, weekly, type Order } from './orders-data'
import { RevenueChart } from './revenue-chart'

/** Örnek yazılım ana sayfası. Defter kurgusal bir üründür. */

function OrderList({ rows }: { rows: Order[] }) {
  return (
    <ul className="divide-y divide-line">
      {rows.map((o) => (
        <li key={o.id} className="flex items-center justify-between gap-4 py-3">
          <span className="min-w-0">
            <span className="block truncate text-small font-medium">{o.customer}</span>
            <span className="block truncate text-caption text-ink-2">{o.quantity} × {o.item}, {day(o.due)}</span>
          </span>
          <Badge tone={STATUS[o.status].tone}>{STATUS[o.status].label}</Badge>
        </li>
      ))}
    </ul>
  )
}

/** Gecikenler önce, sonra hazırlananlar. */
const late = [...orders.filter((o) => o.status === 'gecikti').slice(0, 2), ...orders.filter((o) => o.status === 'hazirlaniyor').slice(0, 1)]

/** Ürünün gerçek parçalarıyla kurulmuş küçük ekran: görsel eskimez, her genişliğe uyar. */
function Preview() {
  return (
    <div data-density="compact" className="overflow-hidden rounded-t-[1.75rem] bg-sunken px-3 pt-3 md:px-6 md:pt-6">
      <div className="space-y-3 rounded-t-2xl border border-b-0 border-line bg-ground p-4 md:p-6">
        <StatRow items={[{ label: 'Bu haftaki ciro', value: '148 bin TL', change: 'Geçen haftadan %15 fazla', tone: 'ok' }, { label: 'Hazırlanan', value: 19 }, { label: 'Kargoda', value: 18 }, { label: 'Geciken', value: 9, tone: 'danger', change: 'Önce bunlara bak' }]} />
        <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-panel border border-line bg-surface p-panel"><RevenueChart data={weekly.slice(-8)} /></div>
          <div className="rounded-panel border border-line bg-surface px-panel py-1"><OrderList rows={orders.slice(0, 4)} /></div>
        </div>
      </div>
    </div>
  )
}

const nav = [{ label: 'Özellikler', href: '#ozellikler' }, { label: 'Nasıl çalışır', href: '#nasil' }, { label: 'Sorular', href: '#sorular' }]

export function SaasPage() {
  return (
    <>
      <Navbar brand="Defter" links={nav} action={{ label: 'Ücretsiz dene', href: '#dene' }} />
      <main>
        <Hero
          title="Siparişler defterde değil, gözünün önünde"
          lead="Defter, küçük atölyeler için sipariş ve stok takibi. Hangi iş gecikiyor, hangi malzeme bitiyor, sabah kahvesinde görürsün."
          actions={
            <>
              <Button render={<a href="#dene" />}>30 gün ücretsiz dene</Button>
              <Button variant="soft" render={<a href="#nasil" />}>Nasıl çalışır?</Button>
            </>
          }
          visual={<Preview />}
        />

        <Section id="ozellikler">
          <SectionHeading title="Atölyenin günü nasıl geçiyorsa öyle" lead="Muhasebe programı değil. Tezgâhtan telefonla bakılan, iki dokunuşla güncellenen bir liste." />
          <BentoGrid
            items={[
              { span: 3, title: 'Geciken iş en üstte', text: 'Teslim tarihi geçen sipariş kendiliğinden yukarı çıkar.', visual: <div className="mx-7 mb-7 rounded-2xl bg-surface px-5 py-1 md:mx-8 md:mb-8"><OrderList rows={late} /></div> },
              { span: 3, tone: 'ink', title: 'Malzeme bitmeden haber verir', text: 'Eldeki siparişlere göre ne kadar malzeme gerektiğini hesaplar.', visual: (
                <ul className="space-y-5 px-7 pb-8 text-small md:px-8">
                  {([['Meşe, 30 mm', 78], ['Ceviz, 20 mm', 41], ['Mat vernik', 12]] as const).map(([name, left]) => (
                    <li key={name}>
                      <div className="flex justify-between"><span>{name}</span><span className={left < 20 ? 'text-warn' : 'text-ink-2'}>%{left} kaldı</span></div>
                      <div className="mt-2 h-2 rounded-full bg-line" aria-hidden><div className={`h-full rounded-full ${left < 20 ? 'bg-warn' : 'bg-accent'}`} style={{ width: `${left}%` }} /></div>
                    </li>
                  ))}
                </ul>
              ) },
              { span: 6, tone: 'accent', title: 'Müşteri aramadan öğrenir', text: 'Sipariş kargoya verildiğinde müşteriye kısa mesaj gider. Telefonla “bizim iş ne oldu?” sorusu azalır.', visual: (
                <div className="flex justify-end px-7 pb-8 md:px-8">
                  <p className="max-w-sm rounded-3xl rounded-br-md bg-surface px-5 py-3.5 text-body text-ink">Merhaba, 2 adet meşe sehpanız bugün kargoya verildi. Çarşamba elinizde olur.</p>
                </div>
              ) },
            ]}
          />
        </Section>

        <Section id="nasil" tone="sunken" innerClassName="space-y-section">
          <FeatureRow
            title="Kâğıttan geçmek bir öğleden sonra sürer"
            text="Açık siparişlerini Excel'den yükle ya da fotoğrafını çek. Defter satırları tanır, sen onaylarsın."
            points={['Eski siparişler arşivde kalır', 'Yükleme sırasında tezgâh durmaz']}
            visual={
              <div className="rounded-panel border border-line bg-surface p-panel">
                <p className="text-small font-medium">siparisler-aralik.xlsx</p>
                <p className="text-caption text-ink-2">64 satır okundu, 2 satır onayını bekliyor</p>
                <div className="mt-3"><OrderList rows={orders.slice(6, 9)} /></div>
              </div>
            }
          />
          <Reveal>
            <FeatureRow
              flip
              title="Ay sonunda sürpriz yok"
              text="Teslim edilen işlerin tutarı her gün toplanır. Hangi ürünün kazandırdığını ay bitmeden görürsün."
              visual={<div className="rounded-panel border border-line bg-surface p-panel"><RevenueChart data={weekly} /></div>}
            />
          </Reveal>
        </Section>

        <Section id="dene" theme="dark">
          <div className="max-w-[44rem]">
            <h2 className="text-title-1 font-semibold">Yarın sabah defterin açık olsun</h2>
            <p className="mt-5 text-lead text-ink-2">30 gün ücretsiz. Kart istemez, süre bitince siparişlerini Excel olarak indirebilirsin.</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Button>Hesap aç</Button>
              <TextLink variant="standalone" href="#sorular">Önce sorularım var</TextLink>
            </div>
          </div>
        </Section>

        <Section id="sorular">
          <Faq
            title="Sık sorulanlar"
            items={[
              { id: 'telefon', title: 'Telefondan kullanabilir miyim?', content: 'Evet. Aynı ekranlar telefonda da çalışır; uygulama indirmen gerekmez.' },
              { id: 'internet', title: 'İnternet kesilirse ne olur?', content: 'Son açtığın liste ekranda kalır. Yaptığın değişiklikler bağlantı gelince kaydedilir.' },
              { id: 'fatura', title: 'Fatura kesiyor mu?', content: `Hayır. Defter siparişi takip eder; fatura için kullandığın programa Excel aktarımı yaparsın. Örneğin ${money(4200)} tutarındaki bir sehpa siparişi tek satır olarak aktarılır.` },
            ]}
          />
        </Section>
      </main>
      <Footer
        brand="Defter"
        groups={[{ title: 'Ürün', links: nav.slice(0, 2) }, { title: 'Destek', links: [{ label: 'Sorular', href: '#sorular' }] }]}
        legal="Defter, avlu için hazırlanmış kurgusal bir örnektir."
      />
    </>
  )
}

export default SaasPage
