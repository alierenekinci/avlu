import { expect, type BrowserContext, type BrowserContextOptions, type Page } from '@playwright/test'
import type { CheckId, Finding } from './measure.ts'

export interface Size {
  width: number
  height: number
  touch?: boolean
}

/** Gerçek cihazlar ve Windows'ta %125-150 ölçekli dizüstüler. En çok kaçırılan bozulmalar 1024-1280 arasında çıkar. */
export const SIZES: Record<string, Size> = {
  'katlanır telefon': { width: 344, height: 882, touch: true },
  'küçük telefon': { width: 360, height: 740, touch: true },
  telefon: { width: 390, height: 844, touch: true },
  'büyük telefon': { width: 412, height: 915, touch: true },
  'yatay telefon': { width: 852, height: 393, touch: true },
  tablet: { width: 744, height: 1133, touch: true },
  'yatay tablet': { width: 1024, height: 768, touch: true },
  'dizüstü %125': { width: 1152, height: 720 },
  'dizüstü %150': { width: 1280, height: 720 },
  dizüstü: { width: 1440, height: 900 },
  masaüstü: { width: 1920, height: 1080 },
}

/** Tarayıcı içinde ölçülmeyen, testin kendisinin yaptığı denetimler */
export type SiteCheckId = CheckId | 'erisim' | 'konsol' | 'dis-istek' | 'uzun-metin' | 'kayma' | 'odak' | 'pencere' | 'sayfa-basligi' | 'ayni-yer'

/** Atlanan denetim ve nedeni. Nedeni yazmak zorunludur. */
export type Skip = Partial<Record<SiteCheckId, string>>

export interface SitePage {
  /** Testin adında görünür: "Siparişler" */
  name: string
  path: string
  /** Uygulama ekranı mı? Ekran sırası ve başlığın yeri de denetlenir */
  app?: boolean
  /** Sayfa hazır olunca görünen öğe. Verilmezse `h1` */
  ready?: string
  /** Denetimden önce yapılacaklar: giriş, sekme açma, süzgeç seçme */
  prepare?: (page: Page) => Promise<unknown>
  skip?: Skip
}

export interface SiteOptions {
  pages: SitePage[]
  sizes?: Record<string, Size>
  /** Sitenin koyu teması yoksa `['light']` */
  themes?: ('light' | 'dark')[]
  /** Bütün sayfalarda atlananlar */
  skip?: Skip
  /** Projenin kendi renk değişkenleri: `['--marka-sari']` */
  colors?: string[]
  /** Aynı sitedeki bağlantılar tek tek açılıp denetlensin mi. Varsayılan: evet */
  links?: boolean
  /** Ekran görüntüsünü öncekiyle karşılaştırır. İlk çalıştırmada `--update-snapshots` ile kaydet */
  screenshots?: boolean
}

export type Located = Finding & { at: string }

/** Aynı bulgu birçok genişlikte çıkar; tek satırda toplanır. */
export function report(findings: Located[]) {
  const lines = new Map<string, Set<string>>()
  for (const f of findings) {
    const key = `[${f.check}] ${f.where}: ${f.say}`
    lines.set(key, (lines.get(key) ?? new Set()).add(f.at))
  }
  const text = [...lines].map(([line, at]) => `${line}${[...at].filter(Boolean).length ? `  (${[...at].join(', ')})` : ''}`).join('\n')
  expect(text, 'avlu denetimi. Bilerek yapıldıysa sayfaya skip ya da öğeye data-avlu-izin="denetim: neden" yaz.').toBe('')
}

export const context = (size: Size, theme: 'light' | 'dark' = 'light'): BrowserContextOptions => ({
  viewport: { width: size.width, height: size.height },
  hasTouch: size.touch ?? false,
  isMobile: size.touch ?? false,
  colorScheme: theme,
  // Kaydırınca beliren içerik de ölçülsün; hareketin kendisi ayrı denetlenir.
  reducedMotion: 'reduce',
})

export async function open(c: BrowserContext, p: SitePage, theme: 'light' | 'dark' = 'light') {
  const page = await c.newPage()
  await page.addInitScript((t) => { try { localStorage.setItem('avlu:appearance', JSON.stringify({ theme: t })) } catch { /* depolama kapalı olabilir */ } }, theme)
  await page.goto(p.path)
  await page.locator(p.ready ?? 'h1').first().waitFor()
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {}) // canlı bağlantı tutan sayfa hiç sessizleşmez
  await p.prepare?.(page)
  await page.evaluate(async (dark) => {
    document.documentElement.classList.toggle('dark', dark)
    await document.fonts.ready
    await Promise.race([Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity && a.timeline instanceof DocumentTimeline).map((a) => a.finished.catch(() => {}))), new Promise((done) => setTimeout(done, 1500))])
  }, theme === 'dark')
  return page
}
