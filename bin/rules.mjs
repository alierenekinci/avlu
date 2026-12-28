/** avlu'nun koddan denetlenebilen kuralları. `npx avlu-kit check` ve kitin kendi testleri aynı listeyi kullanır. */
const before = String.raw`(?<![\w-])`
const color = 'bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|divide|accent|caret|placeholder|shadow'

export const RULES = [
  { id: 'yazi-boyutu', re: new RegExp(String.raw`${before}(?<!pointer-coarse:)text-\[(?:length:)?(?:[\d.]+(?:px|rem|em)|clamp|calc|min|max)`), say: 'Ölçek dışı yazı boyutu. text-caption … text-display kullan.' },
  { id: 'tailwind-olcegi', re: new RegExp(`${before}text-(?:xs|sm|base|lg|xl|[2-9]xl)(?![\\w-])`), say: "Tailwind'in kendi yazı ölçeği. text-small, text-body, text-title-3 gibi avlu adımını kullan." },
  { id: 'renk', re: new RegExp(`${before}(?:${color})-(?:(?:gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}|white|black|\\[(?:#|rgb|hsl|oklch))`), say: 'Token dışı renk; koyu temada bozulur. bg-surface, text-ink-2, border-line gibi token kullan.' },
  { id: 'golge', re: new RegExp(`${before}shadow-(?:md|lg|xl|2xl)(?![\\w-])`), say: 'Gölge yalnız yüzen parçada ve shadow-float ile.' },
  { id: 'kose', re: new RegExp(`${before}rounded(?:-[tblrse]{1,2})?-(?:\\[|(?:xl|[2-4]xl)(?![\\w-]))`), say: 'Ölçek dışı köşe. rounded-lg, rounded-field, rounded-popup, rounded-panel ya da rounded-card kullan.' },
  { id: 'agirlik', re: new RegExp(`${before}font-(?:bold|extrabold|black|light|extralight|thin)(?![\\w-])`), say: 'Başlık 600, vurgu 500, metin 400. font-semibold ya da font-medium kullan.' },
  { id: 'vh', re: new RegExp(`${before}(?:min-|max-)?h-screen(?![\\w-])|\\dvh(?!\\w)`), say: 'vh telefonda adres çubuğunun altında kalır. svh ya da dvh kullan.' },
  { id: 'hareket', re: /(?<![\w-])animate-(?!none)[\w[](?!.*motion-reduce:)/, say: 'Hareketi azaltan kullanıcı için motion-reduce:animate-none ekle.' },
  { id: 'sure', re: new RegExp(`${before}duration-(?:\\d|\\[)`), say: 'Elle yazılan süre, hareketi azaltma tercihini duymaz. duration-base, duration-move, duration-enter gibi token kullan.' },
  { id: 'toplu-gecis', re: new RegExp(`${before}transition-all(?![\\w-])`), say: 'Genişlik ve yükseklik de canlanır, metin yeniden satır kırar. transition-colors ya da transition-[opacity,translate] yaz.' },
  { id: 'buyuk-harf', re: new RegExp(`${before}(?:uppercase|tracking-wide(?:r|st)?)(?![\\w-])`), say: 'Büyük harfli etiket yerine normal yazı kullan.' },
  { id: 'tarayici-penceresi', re: /\bwindow\.(?:confirm|alert|prompt)\(|(?<![\w.])alert\(/, say: 'Tarayıcı penceresi yerine useConfirm ya da useToast kullan.' },
  { id: 'elle-kontrol', re: /(?<!\[)role=["'](?:tab|tablist|radio|menu|menuitem|dialog|alertdialog|combobox|slider)["']|addEventListener\(["'](?:mousedown|pointerdown)["']/, say: 'Klavye ve odak davranışı elle yazılmış. Tabs, Segmented, Menu, Dialog ya da Popover kullan.' },
  { id: 'bos-baglanti', re: /href=["'](?:#|javascript:[^"']*)["']/, say: 'Bir yere gitmeyen bağlantı. Eylemse Button, sayfaysa gerçek adres yaz.' },
  { id: 'otomatik-odak', re: /\bautoFocus\b(?!=\{false\})/, say: 'Telefonda açılır açılmaz klavyeyi çıkarır, düğmeyi örter. Pencere içinde gerek yok; sayfada yalnız fareli cihazda odaklan.' },
  { id: 'duz-bekleme', re: />\s*(?:Yükleniyor|Loading)(?:\.{3}|…)?\s*</, say: 'Gelecek içeriğin yerini tut: Skeleton ya da PageSkeleton.' },
  { id: 'ham-hata', re: /\{\s*(?:\w+\??\.)*(?:error|err|hata|e)\??\.message\s*\}/, say: 'Ham hata metni kullanıcıya bir şey söylemez. useErrorText() kullan.' },
  { id: 'dilsiz-bicim', re: /\.toLocale(?:Date|Time)?String\(\s*\)/, say: 'Biçim tarayıcının diline göre değişir. useFormat() kullan.' },
]

/** Yorumları boşlukla değiştirir; satır numaraları kaymaz. */
const strip = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[\s;{}(),])\/\/[^\n]*/g, '$1')

/** İzin: aynı satırda ya da bir üst satırda `avlu-izin: neden` yorumu. Nedeni yazılmamış izin sayılmaz. */
export function scan(text) {
  const raw = text.split('\n')
  const allowed = (i) => /avlu-izin:\s*[\p{L}\d]/u.test(raw[i] ?? '')
  return strip(text).split('\n').flatMap((line, i) =>
    allowed(i) || allowed(i - 1) ? [] : RULES.filter((r) => r.re.test(line)).map((r) => ({ rule: r.id, say: r.say, line: i + 1, text: raw[i].trim().slice(0, 100) })))
}
