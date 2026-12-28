'use client'
import { Section, SectionHeading } from 'avlu-kit'
import { ContactForm } from '../sections/contact-form'
import { Flow } from '../sections/flow'
import { Footer } from '../sections/footer'
import { Navbar } from '../sections/navbar'

/** Örnek iletişim sayfası: solda ne olacağı, sağda form. Defter kurgusaldır. */
export function ContactPage() {
  return (
    <>
      <Navbar brand="Defter" links={[{ label: 'Özellikler', href: '/#ozellikler' }, { label: 'Fiyat', href: '/fiyat' }, { label: 'Yazılar', href: '/yazilar' }]} action={{ label: 'Ücretsiz dene', href: '/kurulum' }} />
      <main id="top">
        <Section className="pt-[clamp(3rem,2rem+4vw,6rem)]" innerClassName="grid gap-x-columns gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div>
            <h1 className="text-title-1 font-semibold">Atölyeni anlat, uyup uymadığını söyleyelim</h1>
            <p className="mt-5 max-w-[30em] text-lead text-ink-2">Defter'in sana uymadığını düşünürsek onu da söyleriz.</p>
            <dl className="mt-8 max-w-[26rem] text-small">
              {[['Yanıt', 'Hafta içi aynı gün'], ['Telefon', '0500 000 00 00'], ['Adres', 'Çınar Sokak 4, İzmir']].map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-t border-line py-3"><dt className="text-ink-2">{k}</dt><dd className="font-medium">{v}</dd></div>)}
            </dl>
          </div>
          {/* Gerçek uygulamada onSend sunucuya gönderir ve yanıt başarısızsa hata fırlatır. */}
          <ContactForm topics={['Defter bana uyar mı?', 'Eski kayıtlarımı taşımak', 'Fiyat ve fatura', 'Başka bir konu']} email="destek@example.com" onSend={() => new Promise((done) => setTimeout(done, 600))} />
        </Section>
        <Section tone="sunken" blend>
          <SectionHeading title="Yazdıktan sonra ne olur?" />
          <Flow steps={[
            { title: 'Okuruz', text: 'Mesajını bir kişi okur, hazır yanıt gitmez.' },
            { title: 'Konuşuruz', text: 'Gerekirse 20 dakikalık bir görüşme öneririz. Ekranını paylaşman yeter.' },
            { title: 'Denersin', text: 'Kendi siparişlerinle 30 gün kullanırsın. Uymazsa listeni Excel olarak alırsın.' },
          ]} />
        </Section>
      </main>
      <Footer brand="Defter" groups={[{ title: 'Ürün', links: [{ label: 'Özellikler', href: '/#ozellikler' }, { label: 'Fiyat', href: '/fiyat' }] }, { title: 'Destek', links: [{ label: 'Yazılar', href: '/yazilar' }] }]} legal="Defter, avlu için hazırlanmış kurgusal bir örnektir." />
    </>
  )
}

export default ContactPage
