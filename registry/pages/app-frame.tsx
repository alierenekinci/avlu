'use client'
import { AccountMenu, AppShell, CommandSearch, Meter, Notifications, ThemeButton, type CommandItem, type NotificationItem } from 'avlu-kit'
import { ClipboardList, LayoutDashboard, LogOut, MessagesSquare, Settings, Users } from 'lucide-react'
import { useState, type ReactNode } from 'react'

const now = Date.now()

const links = [
  { page: 'genel', label: 'Genel bakış', icon: <LayoutDashboard aria-hidden />, href: '/genel-bakis' },
  { page: 'siparisler', label: 'Siparişler', icon: <ClipboardList aria-hidden />, href: '/genel-bakis#siparisler' },
  { page: 'musteriler', label: 'Müşteriler', icon: <Users aria-hidden />, href: '/musteriler' },
  { page: 'mesajlar', label: 'Mesajlar', icon: <MessagesSquare aria-hidden />, href: '/mesajlar' },
  { page: 'ayarlar', label: 'Ayarlar', icon: <Settings aria-hidden />, href: '/ayarlar' },
]

/** Örnek uygulamanın ortak çerçevesi (Defter, kurgusal). Menü, hesap ve bildirim tek yerde; ekranlar yalnız içeriğini yazar. */
export function AppFrame({ page, orders = 19, commands = [], panel, children }: {
  /** Menüde etkin görünen öğe */
  page: 'genel' | 'siparisler' | 'musteriler' | 'mesajlar' | 'ayarlar'
  orders?: number
  /** Bu ekranda aranabilen kayıtlar; sayfalar her ekranda aranır */
  commands?: CommandItem[]
  panel?: ReactNode
  children: ReactNode
}) {
  const [list, setList] = useState<NotificationItem[]>([
    { id: '1', title: 'S-1062 teslim edildi', text: 'Çınar Kitabevi, 2 ceviz raf', date: now, unread: true },
    { id: '2', title: 'Malzeme azaldı: mat vernik', text: 'Eldeki siparişlere 3 gün yeter', date: now - 864e5, unread: true },
    { id: '3', title: 'Kasım özeti hazır', date: now - 5 * 864e5 },
  ])
  const read = (id?: string) => setList((all) => all.map((n) => (!id || n.id === id ? { ...n, unread: false } : n)))
  return (
    <AppShell
      brand="Defter"
      brandMark={<span className="grid size-8 place-items-center rounded-field bg-accent text-small font-semibold text-accent-ink" aria-hidden>D</span>}
      navLabel="Ana menü"
      nav={[
        { items: links.slice(0, 4).map((l) => ({ label: l.label, icon: l.icon, href: l.href, current: l.page === page, badge: l.page === 'siparisler' ? orders : undefined })) },
        { label: 'Hesap', items: links.slice(4).map((l) => ({ label: l.label, icon: l.icon, href: l.href, current: l.page === page })) },
      ]}
      search={(narrow) => (
        <CommandSearch
          narrow={narrow}
          recentKey="defter"
          placeholder="Sayfa, sipariş ya da müşteri ara"
          items={[...links.map((l) => ({ id: l.page, label: l.label, icon: l.icon, group: 'Sayfalar', onSelect: () => window.location.assign(l.href) })), ...commands]}
        />
      )}
      topbar={<><Notifications items={list.map((n) => ({ ...n, onSelect: () => read(n.id) }))} onReadAll={() => read()} /><ThemeButton /></>}
      footer={(narrow) => (
        <AccountMenu
          narrow={narrow}
          name="Ayşe Nur Çınar"
          detail="Atölye planı"
          email="ayse@example.com"
          usage={<Meter label="Kullanıcı" value={5} max={8} detail="5 / 8" />}
          items={[{ label: 'Ayarlar', icon: <Settings aria-hidden />, href: '/ayarlar' }, { label: 'Çıkış yap', icon: <LogOut aria-hidden />, href: '/giris' }]}
        />
      )}
      panel={panel}
    >
      {children}
    </AppShell>
  )
}
