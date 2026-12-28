'use client'
import { Badge, BarChart, Button, Meter, Reveal, Section, SectionHeading, StatRow, TextLink } from 'avlu-kit'
import { Boxes, ClipboardList, FileUp, MessagesSquare } from 'lucide-react'
import { AnnouncementBar } from '../sections/announcement-bar'
import { BentoGrid } from '../sections/bento-grid'
import { BrowserFrame } from '../sections/browser-frame'
import { ConsentBanner } from '../sections/consent-banner'
import { Cta } from '../sections/cta'
import { Faq } from '../sections/faq'
import { FeatureRow } from '../sections/feature-row'
import { Footer } from '../sections/footer'
import { Hero } from '../sections/hero'
import { Navbar } from '../sections/navbar'
import { day, money, orders, STATUS, weekly, type Order } from './orders-data'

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

const Revenue = ({ weeks }: { weeks: number }) => (
  <BarChart label="Haftalık ciro" table={false} data={weekly.slice(-weeks).map((value, i) => ({ label: i === weeks - 1 ? 'Bu hafta' : `−${weeks - 1 - i}`, name: i === weeks - 1 ? 'Bu hafta' : `${weeks - 1 - i} hafta önce`, value }))} format={(n) => `${n} bin ₺`} axisFormat={String} />
)

/** Ürünün gerçek parçalarıyla kurulmuş küçük ekran: görsel eskimez, her genişliğe uyar. */
function Preview() {
  return (
    <div data-density="compact" className="overflow-hidden rounded-t-card bg-sunken px-3 pt-3 *:rounded-b-none *:border-b-0 md:px-6 md:pt-6">
      <BrowserFrame address="defter.example.com">
        <div className="space-y-3 p-4 md:p-6">
          <StatRow items={[{ label: 'Bu haftaki ciro', value: '148 bin TL', change: 'Geçen haftadan %15 fazla', tone: 'ok' }, { label: 'Hazırlanan', value: 19 }, { label: 'Kargoda', value: 18 }, { label: 'Geciken', value: 9, tone: 'danger', change: 'Önce bunlara bak' }]} />
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="min-w-0 rounded-panel border border-line bg-surface p-panel"><Revenue weeks={8} /></div>
            <div className="min-w-0 rounded-panel border border-line bg-surface px-panel py-1"><OrderList rows={orders.slice(0, 4)} /></div>
          </div>
        </div>
      </BrowserFrame>
    </div>
  )
}

export function SaasPage() {
  return (
    <>
      <AnnouncementBar id="mesajlar-2026" link={{ label: 'Nasıl çalıştığını gör', href: '#mesaj' }}>Yeni: müşteriye kargo mesajı kendiliğinden gidiyor.</AnnouncementBar>
      <Navbar
        brand="Defter"
        links={[
          { label: 'Özellikler', groups: [{ links: [
            { label: 'Sipariş takibi', text: 'Hangi iş gecikiyor, hangisi hazır', icon: <ClipboardList aria-hidden />, href: '#ozellikler' },
            { label: 'Malzeme uyarısı', text: 'Bitmeden haber verir', icon: <Boxes aria-hidden />, href: '#ozellikler' },
            { label: 'Kargo mesajı', text: 'Müşteri aramadan öğrenir', icon: <MessagesSquare aria-hidden />, href: '#mesaj' },
            { label: "Excel'den geçiş", text: 'Eski kayıtların bir öğleden sonrada', icon: <FileUp aria-hidden />, href: '#nasil' },
          ] }] },
          { label: 'Fiyat', href: '/fiyat' },
          { label: 'Yazılar', href: '/yazilar' },
          { label: 'İletişim', href: '/iletisim' },
        ]}
        secondary={{ label: 'Giriş yap', href: '/giris' }}
        action={{ label: 'Ücretsiz dene', href: '#dene' }}
      />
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
              { span: 3, title: 'Geciken iş en üstte', text: 'Teslim tarihi geçen sipariş kendiliğinden yukarı çıkar.', visual: <div className="mx-7 mb-7 rounded-popup bg-surface px-5 py-1 md:mx-8 md:mb-8"><OrderList rows={late} /></div> },
              { span: 3, tone: 'ink', title: 'Malzeme bitmeden haber verir', text: 'Eldeki siparişlere göre ne kadar malzeme gerektiğini hesaplar.', visual: (
                <div className="space-y-5 px-7 pb-8 md:px-8">
                  <Meter label="Meşe, 30 mm" value={22} max={100} detail="%78 kaldı" />
                  <Meter label="Ceviz, 20 mm" value={59} max={100} detail="%41 kaldı" />
                  <Meter label="Mat vernik" value={88} max={100} detail="%12 kaldı" note="Eldeki siparişlere 3 gün yeter." />
                </div>
              ) },
              { span: 6, tone: 'accent', title: 'Müşteri aramadan öğrenir', text: 'Sipariş kargoya verildiğinde müşteriye kısa mesaj gider. Telefonla “bizim iş ne oldu?” sorusu azalır.', visual: (
                <div id="mesaj" className="flex justify-end px-7 pb-8 md:px-8">
                  <p className="max-w-sm rounded-dialog rounded-br-md bg-surface px-5 py-3.5 text-body text-ink">Merhaba, 2 adet meşe sehpanız bugün kargoya verildi. Çarşamba elinizde olur.</p>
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
              visual={<div className="rounded-panel border border-line bg-surface p-panel"><Revenue weeks={12} /></div>}
            />
          </Reveal>
        </Section>

        <Cta
          id="dene"
          title="Yarın sabah defterin açık olsun"
          text="30 gün ücretsiz. Kart istemez, süre bitince siparişlerini Excel olarak indirebilirsin."
          actions={<><Button render={<a href="/kurulum" />}>30 gün ücretsiz dene</Button><TextLink variant="standalone" href="#sorular">Önce sorularım var</TextLink></>}
        />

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
        groups={[{ title: 'Ürün', links: [{ label: 'Özellikler', href: '#ozellikler' }, { label: 'Fiyat', href: '/fiyat' }] }, { title: 'Destek', links: [{ label: 'Sorular', href: '#sorular' }, { label: 'İletişim', href: '/iletisim' }] }]}
        legal="Defter, avlu için hazırlanmış kurgusal bir örnektir."
      />
      <ConsentBanner
        text="Sitenin çalışması için gereken çerezler hep açık. Hangi sayfaların işe yaradığını görmek için ölçüm çerezi kullanabilir miyiz?"
        categories={[{ id: 'olcum', label: 'Ölçüm', text: 'Hangi sayfaların okunduğunu sayar. Kim olduğun kaydedilmez.' }]}
      />
    </>
  )
}

export default SaasPage
