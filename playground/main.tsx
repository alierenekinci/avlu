import { AvluProvider, Button } from 'avlu-kit'
import { Moon, Sun } from 'lucide-react'
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { DashboardPage } from '../registry/pages/dashboard'
import { PricingPage } from '../registry/pages/pricing-page'
import { ProductPage } from '../registry/pages/product'
import { SaasPage } from '../registry/pages/saas'
import { Catalog } from './catalog'
import './main.css'

/** Sayfa `?sayfa=` ile seçilir; `#` örnek sayfaların kendi bağlantılarına kalır. */
const pages = {
  katalog: { title: 'Bileşenler', page: Catalog },
  urun: { title: 'Ürün tanıtımı', page: ProductPage },
  yazilim: { title: 'Yazılım ana sayfası', page: SaasPage },
  fiyat: { title: 'Fiyatlandırma', page: PricingPage },
  panel: { title: 'Veri paneli', page: DashboardPage },
}

function ThemeButton() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try { localStorage.setItem('avlu:theme', dark ? 'dark' : 'light') } catch { /* depolama kapalı olabilir */ }
  }, [dark])
  return <Button variant="plain" size="icon-sm" aria-label={dark ? 'Açık temaya geç' : 'Koyu temaya geç'} onClick={() => setDark(!dark)}>{dark ? <Sun aria-hidden /> : <Moon aria-hidden />}</Button>
}

function App() {
  const params = new URLSearchParams(location.search)
  const [key, setKey] = useState((params.get('sayfa') ?? 'urun') as keyof typeof pages)
  const { page: Page, title } = pages[key] ?? pages.urun
  const open = (k: keyof typeof pages) => {
    setKey(k)
    scrollTo(0, 0)
    try { history.replaceState(null, '', `?sayfa=${k}`) } catch { /* gömülü önizlemede adres değişmeyebilir */ }
  }
  useEffect(() => { document.title = `${title}, avlu` }, [title])
  return (
    <AvluProvider>
      {!params.has('yalin') && (
        <nav aria-label="Örnekler" data-density="compact" className="flex items-center gap-1 overflow-x-auto border-b border-line bg-ground px-3 py-1.5">
          <span className="mr-2 text-body font-semibold">avlu</span>
          {(Object.entries(pages) as [keyof typeof pages, { title: string }][]).map(([k, p]) => (
            <Button key={k} size="sm" variant={k === key ? 'soft' : 'plain'} aria-current={k === key ? 'page' : undefined} onClick={() => open(k)}>{p.title}</Button>
          ))}
          <span className="ml-auto"><ThemeButton /></span>
        </nav>
      )}
      <Page key={key} />
    </AvluProvider>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
