export type CheckId =
  | 'tasma' | 'ekran-disi' | 'kesik-metin' | 'ust-uste' | 'dokunma' | 'yazi-boyu' | 'giris-alani'
  | 'yazi-olcegi' | 'kose' | 'renk' | 'satir' | 'kaydirma' | 'koyu' | 'gizli-icerik' | 'sonsuz-hareket'
  | 'baslik' | 'bolge' | 'belge' | 'tek-dugme' | 'etkin-menu' | 'kart' | 'ekran-sirasi' | 'hiza' | 'baglanti' | 'gorsel' | 'sinif' | 'izin'

export interface Finding {
  check: CheckId | (string & {})
  /** Öğeyi bulmak için kısa tarif: `button "Kaydet"` */
  where: string
  /** Ne olduğu ve ne olması gerektiği */
  say: string
}

export interface MeasureOptions {
  checks: CheckId[]
  /** Uygulama ekranı mı, tanıtım sayfası mı */
  app: boolean
  touch: boolean
  /** Her denetimden en çok kaç bulgu yazılsın */
  limit: number
  /** Projenin kendi renk değişkenleri: `['--marka-sari']` */
  colors: string[]
}

/**
 * Sayfanın içinde çalışır (`page.evaluate`), bu yüzden dışarıdan hiçbir şey kullanmaz.
 * Bilerek uyulmayan yer DOM'da işaretlenir: `data-avlu-izin="kose renk: ürünün kendi çizimi"`. Nedeni yazılmamış izin sayılmaz.
 */
export function measure({ checks, app, touch, limit, colors }: MeasureOptions): Finding[] {
  const found: Finding[] = []
  const counts = new Map<string, number>()
  const root = document.documentElement
  const vw = root.clientWidth
  const all = <E extends HTMLElement = HTMLElement>(selector: string, from: ParentNode = document) => [...from.querySelectorAll<E>(selector)]
  const text = (el: Element) => (el.getAttribute('aria-label') ?? el.textContent ?? '').replace(/\s+/g, ' ').trim()
  const where = (el: Element) => {
    const name = el.id ? `#${el.id}` : el.getAttribute('role') ? `${el.localName}[role=${el.getAttribute('role')}]` : el.localName
    const t = text(el).slice(0, 48)
    if (t) return `${name} “${t}”`
    const parent = el.closest('[id], [aria-label], section, main, nav, header, footer')
    return `${name}${parent && parent !== el ? ` (${parent.localName}${parent.id ? `#${parent.id}` : ''} içinde)` : ''}`
  }
  const allowed = (el: Element, check: string) => {
    for (let e: Element | null = el.closest('[data-avlu-izin]'); e; e = e.parentElement?.closest('[data-avlu-izin]') ?? null) {
      const [ids = '', reason] = e.getAttribute('data-avlu-izin')!.split(':')
      if (reason?.trim() && ids.trim().split(/\s+/).includes(check)) return true
    }
    return false
  }
  const report = (check: CheckId, el: Element | null, say: string) => {
    if (el && allowed(el, check)) return
    const n = (counts.get(check) ?? 0) + 1
    counts.set(check, n)
    if (n <= limit) found.push({ check, where: el ? where(el) : 'sayfa', say })
  }
  const on = (check: CheckId) => checks.includes(check)
  const visible = (el: Element) => {
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) return false
    const r = el.getBoundingClientRect()
    return r.width > 1 && r.height > 1
  }
  const hidden = (el: Element) => el.closest('[aria-hidden=true], [inert], [hidden]') !== null
  const style = getComputedStyle
  const ownText = (el: Element) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue!.trim() !== '')
  /** Öğeyi yana kaydırılabilen bir kap taşıyorsa taşması beklenir (tablo, sekme şeridi). */
  const scroller = (el: Element) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(style(p).overflowX)) return p; return null }
  const scope = document.querySelector('main') ?? document.body
  const controls = all('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=menuitem], [role=checkbox], [role=switch], [role=radio], [role=slider]')
    .filter((e) => visible(e) && !hidden(e) && !(e as HTMLButtonElement).disabled)
  /** Metin taşıyan en küçük öğeler */
  const leaves = all('body *').filter((e) => ownText(e) && !e.closest('svg, script, style, noscript, template') && visible(e))
  /** Yalnız ekran okuyucu için gizlenmiş metin (sr-only) */
  const offscreen = (el: Element) => { for (let p: Element | null = el, i = 0; p && i < 4; p = p.parentElement, i++) { const s = style(p); if (s.position === 'absolute' && (p.getBoundingClientRect().width <= 1.5 || s.clipPath === 'inset(50%)')) return true } return false }

  if (on('izin')) for (const e of all('[data-avlu-izin]')) if (!/^[a-z -]+:\s*\S/.test(e.dataset.avluIzin!)) found.push({ check: 'izin', where: where(e), say: 'data-avlu-izin nedeni yazılmamış. "kose: ürünün kendi çizimi" gibi yaz.' })

  if (on('tasma') && root.scrollWidth > vw + 1) {
    const guilty = all('body *').filter((e) => e.getBoundingClientRect().right > vw + 1 && visible(e) && !scroller(e))
    const deepest = guilty.filter((e) => !guilty.some((x) => x !== e && e.contains(x)))
    report('tasma', deepest[0] ?? null, `Sayfa ${root.scrollWidth - vw} px yana taşıyor.`)
  }

  if (on('ekran-disi')) {
    for (const e of new Set([...controls, ...leaves])) {
      if (hidden(e) || offscreen(e) || scroller(e)) continue
      const r = e.getBoundingClientRect()
      if (r.right > vw + 1 || r.left < -1) report('ekran-disi', e, `Ekranın dışında kalıyor (${Math.round(r.right > vw ? r.right - vw : -r.left)} px).`)
    }
  }

  if (on('kesik-metin')) {
    for (const e of leaves) {
      if (hidden(e) || offscreen(e)) continue
      const label = e.closest('button, [role=tab], th, label, h1')
      if (style(e).textOverflow === 'ellipsis' || style(e).webkitLineClamp !== 'none') {
        // Kayıt adı kısalabilir; düğme, sekme ve sayfa başlığı kısalamaz.
        if (label && e.scrollWidth > e.clientWidth + 1 && !label.closest('li, td, [role=option], [role=menuitem], [role=gridcell]')) report('kesik-metin', label, 'Yazısı "…" ile kesiliyor.')
        continue
      }
      const range = document.createRange()
      range.selectNodeContents(e)
      const t = range.getBoundingClientRect()
      for (let p: Element | null = e, i = 0; p && p !== document.body && i < 4; p = p.parentElement, i++) {
        const s = style(p)
        if (s.maskImage !== 'none') break // solarak kesilen metin (ShowMore, kayan şerit) kesildiğini belli eder
        if (/auto|scroll/.test(s.overflowX + s.overflowY)) break
        if (!/hidden|clip/.test(s.overflowX + s.overflowY)) continue
        const b = p.getBoundingClientRect()
        const cutX = /hidden|clip/.test(s.overflowX) && (t.right > b.right + 2 || t.left < b.left - 2)
        const cutY = /hidden|clip/.test(s.overflowY) && t.bottom > b.bottom + 4
        if (cutX || cutY) { report('kesik-metin', e, `Yazı kutusundan taşıp kesiliyor (${cutX ? 'yanda' : 'altta'}).`); break }
      }
    }
  }

  const at = (x: number, y: number) => document.elementFromPoint(x, y)
  /** Bu noktaya dokununca öğenin kendisi mi çalışır: içi ya da etiketi */
  const own = (e: Element, hit: Element | null) => hit !== null && (e.contains(hit) || (hit.closest('label')?.contains(e) ?? false) || [...((e as HTMLInputElement).labels ?? [])].some((l) => l.contains(hit)))
  if (on('ust-uste')) {
    const from = [window.scrollX, window.scrollY] as const
    for (const e of controls) {
      if (offscreen(e) || e.closest('[data-index]')) continue
      e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
      const r = e.getClientRects()[0]!
      const [x, y] = [r.left + r.width / 2, r.top + r.height / 2]
      if (x < 0 || x > vw || y < 0 || y > window.innerHeight) continue
      const hit = at(x, y)
      if (hit && !own(e, hit) && !hit.contains(e)) report('ust-uste', e, `Üstünü başka bir öğe örtüyor: ${where(hit)}.`)
    }
    window.scrollTo({ left: from[0], top: from[1], behavior: 'instant' })
  }

  if (on('dokunma') && touch) {
    const from = [window.scrollX, window.scrollY] as const
    for (const e of controls) {
      if (offscreen(e) || e.closest('[data-index]') || e.localName === 'summary' && !text(e)) continue
      const inline = e.localName === 'a' && style(e).display === 'inline'
      // Cümle içindeki bağlantı satır yüksekliğindedir (WCAG 2.5.8 bunu ayrı tutar).
      if (inline && e.parentElement && text(e.parentElement).length > text(e).length + 3) continue
      const target = (e as HTMLInputElement).labels?.[0] && /checkbox|radio/.test((e as HTMLInputElement).type || e.getAttribute('role') || '') ? (e as HTMLInputElement).labels![0]! : (e.closest('label') ?? e)
      const r = target.getBoundingClientRect()
      // Grafikteki çubuk yan yana sığmak zorundadır; boyu uzundur ve değeri tabloda da yazar.
      if (r.height >= 43.5 && r.width >= (e.closest('figure') ? 18 : 43.5)) continue
      // Görünen boy küçük olabilir; önemli olan parmağın değdiği alan (avlu-hit).
      e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
      const b = e.getBoundingClientRect()
      const [x, y] = [b.left + b.width / 2, b.top + b.height / 2]
      // Satırın tamamına yayılan bağlantıda metin ortada durmaz: iki yöne ayrı bakılır, toplam ölçülür.
      const reach = (dx: number, dy: number) => { let n = 0; while (n < 44 && own(e, at(x + dx * (n + 2), y + dy * (n + 2)))) n += 2; return n }
      const wide = r.width >= 43.5 || reach(-1, 0) + reach(1, 0) >= 40
      const tall = r.height >= 43.5 || reach(0, -1) + reach(0, 1) >= 40
      if (!wide || !tall) report('dokunma', e, `Dokunma alanı ${Math.round(r.width)} × ${Math.round(r.height)} px; en az 44 × 44 olmalı.`)
    }
    window.scrollTo({ left: from[0], top: from[1], behavior: 'instant' })
  }

  if (on('sinif')) {
    // Tailwind bilmediği sınıfı sessizce geçer. Sayfadaki sınıfların CSS karşılığı var mı diye bakılır.
    const known = new Set<string>()
    let readable = true
    const walk = (rules: CSSRuleList) => {
      for (const r of rules) {
        if (r instanceof CSSStyleRule) for (const m of r.selectorText.matchAll(/\.((?:\\[\da-f]{1,6}\s?|\\.|[\w-]|[^\x00-\x7f])+)/g)) known.add(m[1]!)
        if ('cssRules' in r) walk((r as CSSGroupingRule).cssRules)
      }
    }
    for (const s of document.styleSheets) try { walk(s.cssRules) } catch { readable = false } // başka adresten gelen CSS okunamaz
    const utility = /^(?:[^\s:]+:)*!?-?(?:bg|text|border|rounded|shadow|font|duration|ease|gap|size|w|h|p[xytrbl]?|m[xytrbl]?|min-[wh]|max-[wh])-[^\s]+$/
    // Tailwind sınıfına benzeyen ama başka yerin sözleşmesi olan adlar: hCaptcha ve microformats
    const foreign = /^(?:h-(?:captcha|card|entry|feed)|p-(?:name|summary|author|note|category))$/
    if (readable) for (const e of all('body [class]')) for (const c of e.classList) if (utility.test(c) && !foreign.test(c) && !known.has(CSS.escape(c))) report('sinif', e, `“${c}” sınıfının CSS karşılığı yok; hiçbir şey yapmıyor. Yazımına bak.`)
  }

  if (on('yazi-boyu')) for (const e of leaves) { const size = parseFloat(style(e).fontSize); if (size < 11.9 && !hidden(e) && !offscreen(e)) report('yazi-boyu', e, `Yazı ${size.toFixed(1)} px; en az 12 olmalı.`) }

  if (on('giris-alani') && touch) {
    for (const e of all('input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=hidden]), textarea, select')) {
      if (visible(e) && !offscreen(e) && parseFloat(style(e).fontSize) < 16) report('giris-alani', e, `Yazısı ${style(e).fontSize}. 16 px'in altında iPhone sayfayı büyütüp kaydırır.`)
    }
  }

  /** Token'ların bu sayfadaki gerçek değerleri; iki tema ve iki yoğunluk için ayrı okunur. */
  const probe = (attribute: string, values: string[], property: 'fontSize' | 'borderRadius' | 'backgroundColor', css: (name: string) => string, names: string[]) => {
    const result = new Set<string>()
    for (const v of values) {
      const box = document.createElement('div')
      box.setAttribute(attribute, v)
      const el = document.createElement('i')
      box.append(el)
      document.body.append(box)
      for (const n of names) { el.style[property] = ''; el.style[property] = css(n); const got = style(el)[property]; if (el.style[property]) result.add(got) }
      box.remove()
    }
    return result
  }
  const free = 'svg, canvas, video, iframe, .avlu-prose, code, sup, sub'

  if (on('yazi-olcegi')) {
    const steps = ['caption', 'small', 'body', 'lead', 'title-3', 'title-2', 'title-1', 'display']
    const sizes = [...probe('data-density', ['comfortable', 'compact'], 'fontSize', (n) => (/title|display/.test(n) ? `var(--avlu-text-${n})` : `calc(var(--avlu-text-${n}) * var(--avlu-text-scale))`), steps)].map(parseFloat)
    for (const e of leaves) {
      if (e.closest(free) || hidden(e) || offscreen(e)) continue
      const size = parseFloat(style(e).fontSize)
      if (touch && size === 16) continue // giriş alanları dokunmatikte 16 px'tir (giris-alani)
      if (!sizes.some((s) => Math.abs(s - size) < 0.2)) report('yazi-olcegi', e, `Yazı ${size.toFixed(1)} px, 8 adımlık ölçekte yok.`)
    }
  }

  if (on('kose')) {
    const steps = ['field', 'panel', 'popup', 'dialog', 'card', 'button']
    const radii = [0, 4, 6, 8, ...[...probe('data-density', ['comfortable', 'compact'], 'borderRadius', (n) => (n.startsWith('--') ? `calc(var(${n}) - 0.25rem)` : `var(--avlu-radius-${n})`), [...steps, '--avlu-radius-button'])].map(parseFloat)]
    for (const e of all('body *')) {
      if (e.closest(free)) continue
      const s = style(e)
      const painted = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth) > 0 || s.overflowX !== 'visible'
      if (!painted || !visible(e)) continue
      const box = e.getBoundingClientRect()
      for (const r of new Set([s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomLeftRadius, s.borderBottomRightRadius].map(parseFloat))) {
        if (r >= Math.min(box.width, box.height) / 2 - 0.5 || radii.some((x) => Math.abs(x - r) < 0.3)) continue
        report('kose', e, `Köşesi ${r.toFixed(1)} px, ölçekte yok.`)
        break
      }
    }
  }

  if (on('renk')) {
    const names = ['ground', 'surface', 'sunken', 'line', 'line-strong', 'ink', 'ink-2', 'accent', 'accent-hover', 'accent-ink', 'accent-soft', 'ok', 'ok-soft', 'warn', 'warn-soft', 'warn-fill', 'danger', 'danger-soft', 'media', 'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']
    const palette = probe('data-theme', ['light', 'dark'], 'backgroundColor', (n) => `var(${n})`, [...names.map((n) => `--avlu-${n}`), ...colors])
    // Yarı saydam ve karıştırılmış renk (bg-ink/85) token'dan türer; yalnız düz renk denetlenir.
    const solid = (c: string) => /^rgb\(/.test(c)
    for (const e of all('body *')) {
      if (e.closest(free) || e.matches('option, img') || !visible(e) || offscreen(e)) continue
      const s = style(e)
      if (solid(s.backgroundColor) && !palette.has(s.backgroundColor)) report('renk', e, `Zemini ${s.backgroundColor}, token değil.`)
      else if (ownText(e) && solid(s.color) && !palette.has(s.color)) report('renk', e, `Yazı rengi ${s.color}, token değil.`)
    }
  }

  if (on('satir')) {
    for (const e of all('p, li, dd, blockquote')) {
      if (!ownText(e) || !visible(e) || hidden(e)) continue
      // Ortalama yanıltır: kısa kalan son satır, uzun satırları gizler. En geniş satıra kaç karakter sığdığı sayılır.
      const lines: { middle: number; half: number; width: number }[] = []
      let chars = 0
      const nodes = document.createTreeWalker(e, NodeFilter.SHOW_TEXT)
      for (let n = nodes.nextNode(); n; n = nodes.nextNode()) {
        const range = document.createRange()
        range.selectNodeContents(n)
        const rects = [...range.getClientRects()].filter((r) => r.width > 1)
        if (rects.length > 0) chars += n.nodeValue!.replace(/\s+/g, ' ').length
        for (const r of rects) {
          // Aynı satırdaki küçük yazılı parça (kod, üst simge) ayrı satır sayılmaz.
          const middle = r.top + r.height / 2
          const line = lines.find((l) => Math.abs(l.middle - middle) < l.half)
          if (line) line.width += r.width
          else lines.push({ middle, half: r.height / 2, width: r.width })
        }
      }
      const widths = lines.map((l) => l.width)
      const longest = Math.round(Math.max(0, ...widths) / (widths.reduce((x, y) => x + y, 0) / chars))
      if (lines.length > 1 && longest > 90) report('satir', e, `Satırda yaklaşık ${longest} karakter var; en çok 75 olsun (max-w-read).`)
    }
  }

  if (on('kaydirma')) {
    const boxes = all('body *').filter((e) => /auto|scroll/.test(style(e).overflowY) && e.scrollHeight > e.clientHeight + 4 && visible(e))
    for (const e of boxes) { const outer = boxes.find((x) => x !== e && x.contains(e)); if (outer && !e.matches('textarea')) report('kaydirma', e, `Kayan ${where(outer)} içinde ikinci bir kayan alan. Tekerlek hangisini kaydıracağını şaşırır.`) }
  }

  const luminance = (c: string) => {
    const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+))?/.exec(c)
    if (!m || (m[4] !== undefined && +m[4] < 0.9)) return null
    const [r, g, b] = [m[1], m[2], m[3]].map((x) => +x! / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  if (on('koyu')) {
    const ground = luminance(style(document.body).backgroundColor) ?? luminance(style(root).backgroundColor)
    if (ground === null || ground > 0.2) report('koyu', null, 'Koyu tema açık ama sayfanın zemini açık renkte kalmış.')
    else {
      for (const e of all('body *')) {
        if (e.closest('[data-theme=light], svg, img, video, iframe') || !visible(e)) continue
        const r = e.getBoundingClientRect()
        const l = luminance(style(e).backgroundColor)
        if (l !== null && l > 0.7 && r.width * r.height > vw * window.innerHeight * 0.12) report('koyu', e, 'Koyu temada büyük bir alan açık renkte kalmış.')
      }
    }
  }

  if (on('gizli-icerik')) {
    for (const e of all('h1, h2, h3, p, li, a, button', scope)) {
      if (!ownText(e) || hidden(e) || e.closest('details:not([open]), [role=tabpanel][hidden], [data-closed], [data-starting-style]')) continue
      let opacity = 1
      for (let p: Element | null = e; p; p = p.parentElement) opacity *= +style(p).opacity
      const r = e.getBoundingClientRect()
      if (opacity < 0.1 && r.width > 1 && r.height > 1) report('gizli-icerik', e, 'Hareket kapalıyken görünmüyor; belirme animasyonu içeriği gizli bırakmış.')
    }
  }

  if (on('sonsuz-hareket')) {
    for (const a of document.getAnimations()) {
      const el = (a.effect as KeyframeEffect | null)?.target
      if (!el || a.playState !== 'running' || a.effect!.getComputedTiming().iterations !== Infinity || !(a.timeline instanceof DocumentTimeline)) continue
      report('sonsuz-hareket', el, 'Hareket kapalıyken dönmeye devam ediyor.')
    }
  }

  if (on('baslik')) {
    const list = all('h1, h2, h3, h4, h5, h6').filter((e) => visible(e) && !hidden(e) && !e.closest('[role=dialog], [role=alertdialog]'))
    const first = list.filter((e) => e.localName === 'h1')
    if (first.length !== 1) report('baslik', first[1] ?? null, first.length === 0 ? 'Sayfada h1 yok.' : `Sayfada ${first.length} tane h1 var; bir tane olmalı.`)
    let level = 0
    for (const e of list) { const n = +e.localName[1]!; if (level > 0 && n > level + 1) report('baslik', e, `h${level} başlığından sonra h${n} geliyor; ara basamak atlanmış.`); level = n }
  }

  if (on('bolge')) {
    const mains = all('main, [role=main]').filter(visible)
    if (mains.length !== 1) report('bolge', mains[1] ?? null, mains.length === 0 ? 'Sayfada main yok.' : `Sayfada ${mains.length} tane main var.`)
    const navs = all('nav, [role=navigation]').filter((e) => visible(e) && !hidden(e))
    if (navs.length > 1) for (const e of navs) if (!e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')) report('bolge', e, 'Birden çok nav var; her birine aria-label ver.')
    for (const e of all('main, header, footer')) if (e.parentElement?.closest('main') && e.localName === 'main') report('bolge', e, 'main içinde main var.')
  }

  if (on('belge')) {
    if (!root.lang) report('belge', null, '<html lang="tr"> yok. Ekran okuyucu yanlış dilde okur, büyük harf dönüşümü bozulur.')
    if (document.title.trim().length < 3) report('belge', null, '<title> boş.')
    const viewport = document.querySelector<HTMLMetaElement>('meta[name=viewport]')?.content ?? ''
    if (!viewport.includes('width=device-width')) report('belge', null, 'viewport etiketi yok; telefonda sayfa küçücük görünür.')
    if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/.test(viewport)) report('belge', null, 'viewport yakınlaştırmayı kapatıyor. Az gören kullanıcı okuyamaz.')
    const description = document.querySelector<HTMLMetaElement>('meta[name=description]')?.content.trim() ?? ''
    if (!app && description.length < 20) report('belge', null, `meta description ${description ? 'çok kısa' : 'yok'}. Arama sonucunda rastgele bir cümle görünür.`)
  }

  const accent = (el: Element) => { const i = document.createElement('i'); i.style.backgroundColor = 'var(--avlu-accent)'; el.append(i); const c = style(i).backgroundColor; i.remove(); return c }
  if (on('tek-dugme')) {
    const solid = controls.filter((e) => e.matches('a, button') && scope.contains(e) && text(e).length > 1 && !e.closest('[role=dialog], [role=tablist], [role=group], td, li') && e.getBoundingClientRect().height > 26 && style(e).backgroundColor === accent(e.parentElement!))
    const groups = new Map<Element, HTMLElement[]>()
    for (const e of solid) { const g = (app ? null : e.closest('section')) ?? scope; groups.set(g, [...(groups.get(g) ?? []), e]) }
    for (const list of groups.values()) if (list.length > 1) report('tek-dugme', list[1]!, `${app ? 'Ekranda' : 'Bölümde'} ${list.length} dolgulu düğme var (${list.map((e) => `“${text(e).slice(0, 24)}”`).join(', ')}). Asıl eylem tek olsun, ötekiler outline ya da soft.`)
  }

  if (on('etkin-menu')) {
    for (const nav of all('nav').filter((e) => visible(e))) {
      const list = all('[aria-current=page]', nav).filter(visible)
      if (list.length > 1) report('etkin-menu', list[1]!, `Aynı menüde ${list.length} öğe etkin görünüyor.`)
    }
  }

  if (on('kart')) {
    const card = (e: Element) => {
      const s = style(e)
      const r = e.getBoundingClientRect()
      return r.width > 160 && r.height > 72 && parseFloat(s.borderTopLeftRadius) >= 10 && parseFloat(s.borderBottomRightRadius) >= 10
        && [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].every((w) => parseFloat(w) > 0) && !e.matches('input, textarea, button, select, a, label, [role=radiogroup], [role=group], [role=grid]')
    }
    const cards = all('*', scope).filter((e) => visible(e) && card(e))
    for (const e of cards) if (cards.some((x) => x !== e && x.contains(e))) report('kart', e, 'Kart içinde kart var. İçteki yerine çizgi ya da boşluk kullan.')
  }

  if (on('ekran-sirasi') && app) {
    const order = ['banner', 'header', 'tabs', 'toolbar']
    const names: Record<string, string> = { banner: 'Banner', header: 'PageHeader', tabs: 'Tabs', toolbar: 'Toolbar' }
    const parts = all('[data-avlu-part]', scope).filter((e) => visible(e) && !e.parentElement?.closest('[data-avlu-part], section, [role=dialog], aside, form, [role=tabpanel]'))
    let last = { rank: -1, name: '' }
    for (const e of parts) {
      const rank = order.indexOf(e.dataset.avluPart!)
      if (rank < 0) continue
      if (rank < last.rank) report('ekran-sirasi', e, `${names[order[rank]!]} ${last.name} altında duruyor. Sıra: duyuru, başlık, sekme, araç çubuğu, içerik.`)
      else last = { rank, name: names[order[rank]!]! }
    }
    const h1 = all('h1', scope).find(visible)
    const data = all('table, [role=grid]', scope).find((e) => visible(e))
    if (h1 && data && data.getBoundingClientRect().top < h1.getBoundingClientRect().top) report('ekran-sirasi', data, 'Tablo ekran başlığından önce geliyor.')
  }

  if (on('hiza')) {
    // Tanıtım sayfasında bölüm başlıkları ortak bir sol kenarda durur. Biraz kaymış olan hatadır; çok uzaktaki başka sütundur.
    const boxed = (e: Element) => { for (let p = e.parentElement; p && p !== scope; p = p.parentElement) { const s = style(p); if (parseFloat(s.borderTopLeftRadius) >= 8 && (parseFloat(s.borderTopWidth) > 0 || s.backgroundColor !== 'rgba(0, 0, 0, 0)')) return true } return false }
    const heads = all('h1, h2', scope).filter((e) => visible(e) && !hidden(e) && !offscreen(e) && style(e).textAlign !== 'center' && !e.closest('li, [role=dialog], .avlu-prose, aside') && !boxed(e))
    const lefts = heads.map((e) => Math.round(e.getBoundingClientRect().left))
    const common = lefts.toSorted((a, b) => lefts.filter((x) => x === b).length - lefts.filter((x) => x === a).length)[0]
    if (common !== undefined && lefts.length > 2) heads.forEach((e, i) => { const d = Math.abs(lefts[i]! - common); if (d > 2 && d < 64) report('hiza', e, `Başlık diğerlerinden ${d} px kaymış.`) })
  }

  if (on('baglanti')) {
    for (const e of all<HTMLAnchorElement>('a')) {
      const href = e.getAttribute('href')
      if (href === null) { if (visible(e) && !e.closest('[aria-disabled=true]')) report('baglanti', e, 'Bağlantının adresi yok.'); continue }
      if (/^\s*(#|javascript:.*)?\s*$/.test(href)) report('baglanti', e, `Adresi “${href}”; hiçbir yere gitmiyor.`)
      else if (href.startsWith('#') && href !== '#top' && !document.getElementById(decodeURIComponent(href.slice(1)))) report('baglanti', e, `${href} bu sayfada yok.`)
    }
  }

  if (on('gorsel')) {
    for (const e of all<HTMLImageElement>('img')) {
      if (e.complete && e.naturalWidth === 0 && e.currentSrc) report('gorsel', e, `Görsel açılmıyor: ${e.currentSrc.slice(0, 120)}`)
      if (!e.hasAttribute('alt')) report('gorsel', e, 'alt yok. Süsse alt="" yaz, bilgi taşıyorsa ne gösterdiğini.')
    }
  }

  for (const [check, n] of counts) if (n > limit) found.push({ check, where: 'sayfa', say: `… ve ${n - limit} tane daha.` })
  return found
}
