'use client'
import { Prose, Section, TableOfContents, TextLink } from 'avlu-kit'
import { CardGrid } from '../sections/card-grid'
import { Feedback } from '../sections/feedback'
import { Footer } from '../sections/footer'
import { Navbar } from '../sections/navbar'

/** Örnek yazı sayfası. Yazı ve sayılar örnektir. */

const contents = [
  { id: 'neden', label: 'Teslimler neden kayar?' },
  { id: 'hesap', label: 'Süreyi hesaplamak' },
  { id: 'soylemek', label: 'Gecikmeyi söylemek' },
  { id: 'liste', label: 'Kontrol listesi' },
]

export function ArticlePage() {
  return (
    <>
      <Navbar brand="Defter" links={[{ label: 'Özellikler', href: '/#ozellikler' }, { label: 'Fiyat', href: '/fiyat' }, { label: 'Yazılar', href: '/yazilar' }]} action={{ label: 'Ücretsiz dene', href: '/kurulum' }} />
      <main id="top">
        <Section className="pt-[clamp(3rem,2rem+4vw,6rem)] pb-0"><article>
          <header className="max-w-[46rem]">
            <h1 className="text-title-1 font-semibold">Teslim tarihini tutturmanın yolu, daha geç bir tarih vermek değil</h1>
            <p className="mt-5 text-lead text-ink-2">Küçük bir atölyede gecikmelerin çoğu tezgâhta değil, sipariş alınırken başlar.</p>
            <p className="mt-6 text-small text-ink-2">Ayşe Nur Çınar, 12 Aralık 2026. 4&nbsp;dakikalık okuma.</p>
          </header>
          <div className="mt-heading grid gap-x-columns gap-y-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
            <TableOfContents items={contents} className="lg:sticky lg:top-24 lg:self-start" />
            <div className="min-w-0">
              <Prose>
                <h2 id="neden">Teslimler neden kayar?</h2>
                <p>Müşteri “ne zaman hazır olur?” diye sorduğunda aklımıza işin kendisi gelir: kesim, montaj, vernik. Oysa takvimi bozan şey aradaki beklemelerdir. Vernik kururken tezgâh boş durmaz, başka bir iş girer; o iş uzayınca kurumuş parça bekler.</p>
                <blockquote>Bir sipariş, ona harcanan süreden değil, onun beklediği süreden gecikir.</blockquote>
                <h2 id="hesap">Süreyi hesaplamak</h2>
                <p>Her iş türü için iki sayı tut: <strong>çalışma</strong> ve <strong>bekleme</strong>. Tarihi ikisinin toplamıyla ver.</p>
                <table>
                  <thead><tr><th>İş</th><th>Çalışma</th><th>Bekleme</th><th>Söylenecek süre</th></tr></thead>
                  <tbody>
                    <tr><td>Askılık</td><td>1 gün</td><td>1 gün</td><td>3 gün</td></tr>
                    <tr><td>Ceviz raf</td><td>2 gün</td><td>3 gün</td><td>6 gün</td></tr>
                    <tr><td>Meşe sehpa</td><td>3 gün</td><td>4 gün</td><td>8 gün</td></tr>
                  </tbody>
                </table>
                <p>Toplama bir gün eklemek yeter. Daha fazlasını eklersen müşteri başka yere gider, sen de tarihe inanmayı bırakırsın.</p>
                <h2 id="soylemek">Gecikmeyi söylemek</h2>
                <p>Gecikecek iş belli olduğu gün müşteriye yaz. Üç şey söyle:</p>
                <ol><li>Ne oldu</li><li>Yeni tarih</li><li>Bu tarihi neden tutturacağın</li></ol>
                <p>Teslim günü haber vermek özür gibi durur, üç gün önce haber vermek plan gibi. Mesaj örnekleri için <TextLink href="/yazilar/mesaj-ornekleri">hazır metinlere</TextLink> bak.</p>
                <h2 id="liste">Kontrol listesi</h2>
                <ul><li>Malzeme elde mi, yoksa gelecek mi?</li><li>Bekleme süresi tarihin içinde mi?</li><li>Aynı gün kurumaya giren kaç iş var?</li></ul>
              </Prose>
              <div className="mt-12 max-w-[40rem]"><Feedback question="Bu yazı işine yaradı mı?" reasons={['Çok genel', 'Örnek eksik', 'Konu başka']} onSend={() => { /* sunucuya yaz */ }} /></div>
            </div>
          </div>
        </article></Section>
        <Section>
          <h2 className="mb-heading text-title-2 font-semibold">Sıradaki okuma</h2>
          <CardGrid items={[
            { title: 'Kaporayı ne zaman istemeli?', text: 'Malzemeyi almadan önce mi, kesimden sonra mı?', href: '/yazilar/kapora', meta: '3 dk. okuma' },
            { title: 'Vernik odası olmayan atölye', text: 'Kuruma süresini iki güne indiren düzen.', href: '/yazilar/vernik', meta: '6 dk. okuma' },
            { title: 'Fiyat listesi nasıl yazılır?', text: 'Müşterinin sormadan anlayacağı tek sayfa.', href: '/yazilar/fiyat-listesi', meta: '5 dk. okuma' },
          ]} />
        </Section>
      </main>
      <Footer brand="Defter" groups={[{ title: 'Ürün', links: [{ label: 'Özellikler', href: '/#ozellikler' }, { label: 'Fiyat', href: '/fiyat' }] }, { title: 'Destek', links: [{ label: 'İletişim', href: '/iletisim' }] }]} legal="Defter, avlu için hazırlanmış kurgusal bir örnektir." />
    </>
  )
}

export default ArticlePage
