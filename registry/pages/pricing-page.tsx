'use client'
import { Button, Section, SectionHeading, TextLink } from 'avlu-kit'
import { Compare } from '../sections/compare'
import { Faq } from '../sections/faq'
import { Footer } from '../sections/footer'
import { Navbar } from '../sections/navbar'
import { Pricing } from '../sections/pricing'

/** Örnek fiyat sayfası. Defter kurgusal bir üründür; fiyatlar örnektir. */
export function PricingPage() {
  return (
    <>
      <Navbar brand="Defter" links={[{ label: 'Planlar', href: '#planlar' }, { label: 'Karşılaştır', href: '#karsilastir' }, { label: 'Sorular', href: '#sorular' }]} secondary={{ label: 'Giriş yap', href: '/giris' }} action={{ label: 'Ücretsiz dene', href: '/kurulum' }} />
      <main id="top">
        <Section id="planlar" className="pt-[clamp(3.5rem,2rem+5vw,7rem)]">
          <SectionHeading as="h1" title="Tezgâh sayına göre öde" lead="Her planda sipariş sayısı sınırsız. İstediğin ay plan değiştirir ya da bırakırsın." className="mb-9" />
          <Pricing
            level={2}
            plans={[
              { name: 'Tek tezgâh', text: 'Kendi başına çalışan ustalar için.', monthly: 0, yearly: 0, features: ['1 kullanıcı', 'Sipariş ve teslim takibi', 'Excel aktarımı'], action: { label: 'Ücretsiz başla', href: '/kurulum' } },
              { name: 'Atölye', text: 'Birkaç kişilik ekipler ve düzenli siparişler için.', monthly: 490, yearly: 390, recommended: true, features: ['8 kullanıcı', 'Malzeme takibi ve uyarı', 'Müşteriye kısa mesaj', 'Aylık kazanç raporu'], action: { label: '30 gün ücretsiz dene', href: '/kurulum' } },
              { name: 'İmalathane', text: 'Birden çok üretim yeri olanlar için.', monthly: 1290, yearly: 1050, features: ['Sınırsız kullanıcı', 'Birden çok depo', 'Yetki ve onay adımları', 'Telefonla destek'], action: { label: 'Bizimle görüş', href: '/iletisim' } },
            ]}
          />
        </Section>
        <Section id="karsilastir">
          <SectionHeading title="Planların farkı" />
          <Compare
            label="Plan karşılaştırması"
            columns={[{ name: 'Tek tezgâh' }, { name: 'Atölye' }, { name: 'İmalathane' }]}
            rows={[
              { label: 'Kullanıcı', values: ['1', '8', 'Sınırsız'] },
              { label: 'Sipariş', values: ['Sınırsız', 'Sınırsız', 'Sınırsız'] },
              { label: 'Malzeme uyarısı', values: [false, true, true] },
              { label: 'Müşteriye kısa mesaj', values: [false, 'Ayda 500', 'Ayda 5.000'] },
              { label: 'Birden çok depo', values: [false, false, true] },
              { label: 'Destek', values: ['E-posta', 'E-posta', 'Telefon'] },
            ]}
          />
        </Section>
        <Section id="sorular" tone="sunken">
          <Faq
            title="Ödeme soruları"
            aside={<>Aradığın burada yoksa <TextLink href="mailto:destek@example.com">bize yaz</TextLink>.</>}
            items={[
              { id: 'degistir', title: 'Planı ay ortasında değiştirirsem?', content: 'Kalan günler yeni planın fiyatından düşülür. Ek ücret çıkmaz.' },
              { id: 'birak', title: 'Bırakırsam verilerim ne olur?', content: 'Siparişlerini Excel olarak indirirsin. Hesabın 90 gün daha açık kalır, sonra silinir.' },
              { id: 'kdv', title: 'Fiyatlara KDV dahil mi?', content: 'Hayır. KDV ödeme adımında ayrıca gösterilir.' },
            ]}
          />
        </Section>
        <Section>
          <div className="flex flex-wrap items-center justify-between gap-6">
            <h2 className="max-w-[16em] text-title-2 font-semibold">Hangi planın uyduğundan emin değilsen ücretsiz olanla başla</h2>
            <Button render={<a href="/kurulum" />}>Ücretsiz başla</Button>
          </div>
        </Section>
      </main>
      <Footer brand="Defter" groups={[{ title: 'Ürün', links: [{ label: 'Planlar', href: '#planlar' }, { label: 'Karşılaştır', href: '#karsilastir' }] }]} legal="Defter, avlu için hazırlanmış kurgusal bir örnektir." />
    </>
  )
}

export default PricingPage
