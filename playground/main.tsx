import { AvluProvider, Button, ThemeButton } from 'avlu-kit'
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArticlePage } from '../registry/pages/article'
import { ContactPage } from '../registry/pages/contact'
import { CustomerPage } from '../registry/pages/customer'
import { CustomersPage } from '../registry/pages/customers'
import { DashboardPage } from '../registry/pages/dashboard'
import { MessagesPage } from '../registry/pages/messages'
import { OnboardingPage } from '../registry/pages/onboarding'
import { PricingPage } from '../registry/pages/pricing-page'
import { ProductPage } from '../registry/pages/product'
import { SaasPage } from '../registry/pages/saas'
import { SettingsPage } from '../registry/pages/settings'
import { SignInPage } from '../registry/pages/sign-in'
import { Catalog } from './catalog'
import './main.css'

/** Sayfa `?sayfa=` ile seçilir. `path`: örnek sayfaların kendi içindeki bağlantı; önizlemede sayfa yenilenmeden açılır. */
const pages = {
  katalog: { title: 'Bileşenler', page: Catalog, path: '/bilesenler' },
  urun: { title: 'Ürün tanıtımı', page: ProductPage, path: '/kandil' },
  yazilim: { title: 'Yazılım ana sayfası', page: SaasPage, path: '/' },
  fiyat: { title: 'Fiyatlandırma', page: PricingPage, path: '/fiyat' },
  yazi: { title: 'Yazı', page: ArticlePage, path: '/yazilar' },
  iletisim: { title: 'İletişim', page: ContactPage, path: '/iletisim' },
  giris: { title: 'Giriş', page: SignInPage, path: '/giris' },
  kurulum: { title: 'Kurulum', page: OnboardingPage, path: '/kurulum' },
  panel: { title: 'Veri paneli', page: DashboardPage, path: '/genel-bakis' },
  liste: { title: 'Liste', page: CustomersPage, path: '/musteriler' },
  kayit: { title: 'Kayıt ayrıntısı', page: CustomerPage, path: '/musteriler/' },
  mesaj: { title: 'Yazışma', page: MessagesPage, path: '/mesajlar' },
  ayarlar: { title: 'Ayarlar', page: SettingsPage, path: '/ayarlar' },
}

type Key = keyof typeof pages

function App() {
  const params = new URLSearchParams(location.search)
  const [key, setKey] = useState((params.get('sayfa') ?? 'urun') as Key)
  const [record, setRecord] = useState<string | undefined>(params.get('kayit') ?? undefined)
  const { page: Page, title } = pages[key] ?? pages.urun
  const open = (k: Key, hash = '') => {
    setKey(k)
    try { history.replaceState(null, '', `?sayfa=${k}${params.has('yalin') ? '&yalin' : ''}${hash}`) } catch { /* gömülü önizlemede adres değişmeyebilir */ }
    requestAnimationFrame(() => { const target = hash && document.querySelector(hash); if (target) target.scrollIntoView(); else scrollTo(0, 0) })
  }
  useEffect(() => { document.title = `${title}, avlu` }, [title])
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a[href^="/"]') : null
      if (!link || e.metaKey || e.ctrlKey) return
      const { pathname, hash } = new URL(link.getAttribute('href')!, location.href)
      const list = Object.entries(pages) as [Key, { path: string }][]
      const found = list.find(([, p]) => p.path === pathname) ?? list.findLast(([, p]) => p.path !== '/' && pathname.startsWith(p.path))
      if (!found) return
      e.preventDefault()
      setRecord(found[0] === 'kayit' ? pathname.split('/').pop() : undefined)
      open(found[0], hash)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  })
  return (
    <AvluProvider>
      {!params.has('yalin') && (
        <nav aria-label="Örnekler" data-density="compact" className="flex items-center gap-1 overflow-x-auto border-b border-line bg-ground px-3 py-1.5">
          <span className="mr-2 text-body font-semibold">avlu</span>
          {(Object.entries(pages) as [Key, { title: string }][]).map(([k, p]) => (
            <Button key={k} size="sm" variant={k === key ? 'soft' : 'plain'} aria-current={k === key ? 'page' : undefined} onClick={() => open(k)}>{p.title}</Button>
          ))}
          <span className="ml-auto"><ThemeButton /></span>
        </nav>
      )}
      {key === 'kayit' ? <CustomerPage key={record} id={record} /> : <Page key={key} />}
    </AvluProvider>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
