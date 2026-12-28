'use client'
import { Button, Card, Section, SectionHeading, TextLink } from 'avlu-kit'
import { useState } from 'react'
import { BentoGrid } from '../sections/bento-grid'
import { Compare } from '../sections/compare'
import { Faq } from '../sections/faq'
import { Footer } from '../sections/footer'
import { Gallery } from '../sections/gallery'
import { Navbar } from '../sections/navbar'
import { ProductHero } from '../sections/product-hero'
import { Stats } from '../sections/stats'
import { StickyScroll } from '../sections/sticky-scroll'
import { FINISH, Lamp, LIGHT, Room, type Finish } from './product-lamp'

/** Örnek ürün sayfası. Kandil kurgusal bir üründür; bütün değerler örnektir. */

const scenes = [
  { level: 0.35, color: LIGHT.gunduz, dusk: 0.9 },
  { level: 0.85, color: LIGHT.aksam, dusk: 0.35 },
  { level: 0.45, color: LIGHT.mum, dusk: 0 },
]

function Opening() {
  const [level, setLevel] = useState(70)
  return (
    <ProductHero
      theme="dark"
      name="Kandil"
      tagline="Kablosuz masa lambası. Akşam yemeğinden son sayfaya kadar tek şarjla yanar."
      actions={
        <>
          <Button render={<a href="#satin-al" />}>Satın al</Button>
          <TextLink variant="standalone" href="#isik">Işığını gör</TextLink>
        </>
      }
      visual={
        <Room level={level / 100} color={LIGHT.aksam} table="h-32">
          <Lamp room level={level / 100} finish="nar" className="absolute bottom-20 left-1/2 h-[calc(100%-5rem)] max-h-[40rem] -translate-x-1/2" label="Yanan kubbe başlıklı, nar rengi masa lambası" />
        </Room>
      }
      controls={
        <label data-avlu-izin="renk: lamba ışığının rengi" className="mx-auto flex max-w-sm items-center gap-4 text-small text-ink">
          <span className="shrink-0">Işığı ayarla</span>
          {/* avlu-izin: lamba ışığının rengi */}
          <input type="range" min={0} max={100} value={level} onChange={(e) => setLevel(+e.target.value)} className="h-11 w-full cursor-pointer accent-[#ffc987]" />
          <output className="w-12 text-right tabular-nums">%{level}</output>
        </label>
      }
    />
  )
}

function Finishes() {
  const [finish, setFinish] = useState<Finish>('kirec')
  return (
    <Section id="renkler" tone="sunken">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div className="order-2 md:order-1">
          <SectionHeading title="Dört renk, mat boya" lead="Başlık ve gövde aynı renkte boyanır. Mat yüzey parmak izini göstermez." className="mb-8" />
          <fieldset>
            <legend className="text-small text-ink-2">Renk: <span className="font-medium text-ink">{FINISH[finish].name}</span></legend>
            <div className="mt-3 flex gap-3">
              {(Object.keys(FINISH) as Finish[]).map((k) => (
                <label key={k} className="relative grid size-12 cursor-pointer place-items-center rounded-full outline-offset-2 has-checked:outline-2 has-checked:outline-ink has-focus-visible:outline-2 has-focus-visible:outline-accent">
                  <input type="radio" name="renk" value={k} checked={finish === k} onChange={() => setFinish(k)} aria-label={FINISH[k].name} className="absolute inset-0 cursor-pointer opacity-0" />
                  <span className="size-10 rounded-full border border-ink/15" style={{ background: `linear-gradient(135deg, ${FINISH[k].light}, ${FINISH[k].mid})` }} />
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="order-1 md:order-2">
          <Lamp finish={finish} level={0.5} color={LIGHT.gunduz} className="mx-auto h-[min(60svh,32rem)]" label={`${FINISH[finish].name} renginde Kandil`} />
        </div>
      </div>
    </Section>
  )
}

function Battery() {
  return (
    <div className="px-7 pb-8 md:px-8">
      <div data-avlu-izin="renk kose: lamba ışığının rengi, pil dilimleri" className="flex h-16 items-stretch gap-1 rounded-popup border border-line-strong p-1.5">
        {/* avlu-izin: lamba ışığının rengi */}
        {Array.from({ length: 12 }, (_, i) => <span key={i} className="flex-1 rounded-[0.4rem] bg-[#ffc987]" style={{ opacity: 1 - i * 0.065 }} />)}
      </div>
      <p className="mt-3 flex justify-between text-small text-ink-2"><span>18.00</span><span>06.00</span></p>
    </div>
  )
}

export function ProductPage() {
  return (
    <>
      <Navbar
        theme="dark"
        brand="Kandil"
        links={[{ label: 'Işık', href: '#isik' }, { label: 'Renkler', href: '#renkler' }, { label: 'Modeller', href: '#modeller' }, { label: 'Sorular', href: '#sorular' }]}
        action={{ label: 'Satın al', href: '#satin-al' }}
      />
      <main>
        <Opening />

        <div id="isik" data-theme="dark" className="bg-ground">
          <StickyScroll
            theme="dark"
            steps={[
              { title: 'Öğleden sonra, masayı aydınlatır', text: 'Gün ışığına yakın beyaz. Yazı okurken renkler olduğu gibi görünür.' },
              { title: 'Akşam, sofraya iner', text: 'Işık kendiliğinden sıcaklaşır. Başlık ışığı aşağıda tutar, karşındakinin gözüne gelmez.' },
              { title: 'Gece, mum kadar kalır', text: 'Son kademe bir mum kadar parlaktır. Koridoru bulmaya yeter, uykunu kaçırmaz.' },
            ]}
            visual={(step) => {
              const s = scenes[step] ?? scenes[0]!
              return (
                <Room level={s.level} color={s.color} dusk={s.dusk}>
                  <Lamp room={s.dusk < 0.5} level={s.level} color={s.color} finish="kirec" className="absolute bottom-[4%] left-1/2 h-[88%] max-h-[44rem] -translate-x-1/2" />
                </Room>
              )
            }}
          />
        </div>

        <Finishes />

        <Section>
          <SectionHeading title="Taşımak için yapıldı" lead="Masadan balkona, balkondan yatak odasına. Fişi aramadan." />
          <BentoGrid
            items={[
              { span: 4, tone: 'ink', title: 'On iki saat ışık', text: 'Yarım parlaklıkta akşam altıdan sabah altıya kadar yanar.', visual: <Battery /> },
              { span: 2, title: '900 gram', text: 'Gövdesinden tek elle kavranır.', visual: <Lamp level={0} finish="zeytin" className="mx-auto h-52 translate-y-4" /> },
              { span: 2, tone: 'accent', title: 'USB-C ile şarj', text: 'Telefonunun kablosu yeter. Boştan tam doluya:', visual: <p className="px-7 pb-7 text-title-1 font-semibold md:px-8">3 saat</p> },
              { span: 4, title: 'Dokununca kısılır', text: 'Tepedeki düğmeye basılı tut, ışık yavaşça iner. Bıraktığın yeri hatırlar.', visual: (
                <div className="flex items-end justify-around px-3 md:px-6">
                  {[0.15, 0.45, 0.75, 1].map((l) => <Lamp key={l} level={l} finish="kirec" color={LIGHT.aksam} className="h-26 md:h-44" />)}
                </div>
              ) },
            ]}
          />
        </Section>

        <Gallery
          title="Evin her köşesinde"
          label="Kandil'in kullanıldığı yerler"
          items={[
            { caption: 'Başucunda: mum kademesi, gözü yormadan.', visual: <Scene level={0.4} color={LIGHT.mum} finish="gece" /> },
            { caption: 'Sofrada: ışık tabağa düşer, yüze değil.', visual: <Scene level={0.9} color={LIGHT.aksam} finish="nar" /> },
            { caption: 'Çalışma masasında: gün ışığına yakın beyaz.', visual: <Scene level={0.8} color={LIGHT.gunduz} finish="kirec" dusk={0.5} /> },
            { caption: 'Balkonda: serpintiye dayanır, yağmurda içeri al.', visual: <Scene level={0.7} color={LIGHT.aksam} finish="zeytin" dusk={0.2} /> },
          ]}
        />

        <Section size="page" tone="sunken">
          <SectionHeading title="Ölçülen değerler" />
          <Stats
            items={[
              { value: '12 saat', text: 'Yarım parlaklıkta, sıcak beyazda kesintisiz yanma süresi' },
              { value: '320 lümen', text: 'En yüksek kademede toplam ışık; bir okuma lambasına yeter' },
              { value: '5 yıl', text: 'Batarya dahil garanti. Batarya tek vidayla değişir' },
            ]}
          />
        </Section>

        <Section id="modeller">
          <SectionHeading title="Hangisi sana göre?" />
          <Compare
            label="Kandil modelleri"
            columns={[
              { name: 'Kandil', note: '3.450 TL', action: <Button size="sm" render={<a href="#satin-al" />}>Kandil al</Button> },
              { name: 'Kandil Mini', note: '2.250 TL', action: <Button size="sm" variant="outline" render={<a href="#satin-al" />}>Mini al</Button> },
            ]}
            rows={[
              { label: 'Yükseklik', values: ['34 cm', '21 cm'] },
              { label: 'Yanma süresi', values: ['12 saat', '8 saat'] },
              { label: 'En yüksek ışık', values: ['320 lümen', '180 lümen'] },
              { label: 'Kendiliğinden sıcaklaşma', values: [true, false] },
              { label: 'Değişen batarya', values: [true, true] },
            ]}
          />
        </Section>

        <Section id="satin-al" tone="sunken" className="pt-0" innerClassName="pt-section">
          <Card tone="surface" className="grid items-center gap-8 rounded-card p-8 md:grid-cols-[1fr_auto] md:p-12">
            <div>
              <h2 className="text-title-2 font-semibold">Kandil, 3.450 TL</h2>
              <p className="mt-3 max-w-[32em] text-lead text-ink-2">Üç iş gününde kargoda. Beğenmezsen 30 gün içinde ücretsiz geri gönder.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button>Sepete ekle</Button>
                <Button variant="outline" render={<a href="#renkler" />}>Rengini seç</Button>
              </div>
            </div>
            <Lamp level={0.6} finish="nar" className="mx-auto h-64" />
          </Card>
        </Section>

        <Section id="sorular">
          <Faq
            title="Merak edilenler"
            items={[
              { id: 'sarj', title: 'Şarj olurken yanar mı?', content: 'Evet. Kabloya bağlıyken de her kademede kullanabilirsin; dolması biraz uzar.' },
              { id: 'disari', title: 'Dışarıda bırakabilir miyim?', content: 'Serpintiye dayanır ama yağmura uygun değil. Gece balkonda kalabilir, yağmurda içeri al.' },
              { id: 'batarya', title: 'Batarya eskiyince ne olur?', content: 'Tabandaki tek vidayı söküp bataryayı kendin değiştirirsin. İlk beş yıl garanti kapsamında ücretsiz göndeririz.' },
            ]}
          />
        </Section>
      </main>
      <Footer
        brand="Kandil"
        groups={[
          { title: 'Ürün', links: [{ label: 'Modeller', href: '#modeller' }, { label: 'Renkler', href: '#renkler' }] },
          { title: 'Destek', links: [{ label: 'Sorular', href: '#sorular' }, { label: 'İade', href: '#satin-al' }] },
        ]}
        notes={<p>Yanma süresi yarım parlaklıkta, 25 °C oda sıcaklığında ölçülen örnek değerdir.</p>}
        legal="Kandil, avlu için hazırlanmış kurgusal bir örnektir."
      />
    </>
  )
}

function Scene({ level, color, finish, dusk }: { level: number; color: string; finish: Finish; dusk?: number }) {
  return (
    <div data-theme="dark" className="relative size-full bg-ground">
      <Room level={level} color={color} dusk={dusk}>
        <Lamp room={!dusk} level={level} color={color} finish={finish} className="absolute bottom-[5%] left-1/2 h-[80%] -translate-x-1/2" />
      </Room>
    </div>
  )
}

export default ProductPage
