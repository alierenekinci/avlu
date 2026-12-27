/** Bileşenlerin kendi yazdığı metinler. AvluProvider ile tümü ya da bir kısmı değiştirilir. */
export interface AvluLabels {
  close: string
  menu: string
  skipToContent: string
  loading: string
  retry: string
  errorTitle: string
  required: string
  select: string
  searchTable: string
  rows: (n: number) => string
  rowsFiltered: (shown: number, total: number) => string
  noMatch: string
  showMore: (n: number) => string
  details: string
  sortBy: (column: string) => string
  collapseSidebar: string
  expandSidebar: string
  openPanel: string
  closePanel: string
  search: string
  noResults: string
  cancel: string
  notifications: string
  clearAll: string
  removeFilter: (name: string) => string
  previousPrice: string
  playVideo: string
  openList: string
  activeFilters: string
}

export const tr: AvluLabels = {
  close: 'Kapat',
  menu: 'Menü',
  skipToContent: 'İçeriğe geç',
  loading: 'Yükleniyor',
  retry: 'Tekrar dene',
  errorTitle: 'Bu bölüm yüklenemedi',
  required: 'zorunlu',
  select: 'Seç',
  searchTable: 'Tabloda ara',
  rows: (n) => `${n.toLocaleString('tr-TR')} satır`,
  rowsFiltered: (s, t) => `${s.toLocaleString('tr-TR')} / ${t.toLocaleString('tr-TR')} satır`,
  noMatch: 'Aramayla eşleşen satır yok.',
  showMore: (n) => `${n.toLocaleString('tr-TR')} satır daha göster`,
  details: 'ayrıntısı',
  sortBy: (c) => `${c} sütununa göre sırala`,
  collapseSidebar: 'Kenar çubuğunu daralt',
  expandSidebar: 'Kenar çubuğunu genişlet',
  openPanel: 'Paneli aç',
  closePanel: 'Paneli kapat',
  search: 'Ara',
  noResults: 'Sonuç yok.',
  cancel: 'Vazgeç',
  notifications: 'Bildirimler',
  clearAll: 'Tümünü kaldır',
  removeFilter: (n) => `${n} süzgecini kaldır`,
  previousPrice: 'Önceki fiyat',
  playVideo: 'Videoyu oynat',
  openList: 'Listeyi aç',
  activeFilters: 'Etkin süzgeçler',
}

export const en: AvluLabels = {
  close: 'Close',
  menu: 'Menu',
  skipToContent: 'Skip to content',
  loading: 'Loading',
  retry: 'Try again',
  errorTitle: 'This section could not load',
  required: 'required',
  select: 'Select',
  searchTable: 'Search table',
  rows: (n) => `${n.toLocaleString('en')} rows`,
  rowsFiltered: (s, t) => `${s.toLocaleString('en')} of ${t.toLocaleString('en')} rows`,
  noMatch: 'No rows match your search.',
  showMore: (n) => `Show ${n.toLocaleString('en')} more rows`,
  details: 'details',
  sortBy: (c) => `Sort by ${c}`,
  collapseSidebar: 'Collapse sidebar',
  expandSidebar: 'Expand sidebar',
  openPanel: 'Open panel',
  closePanel: 'Close panel',
  search: 'Search',
  noResults: 'No results.',
  cancel: 'Cancel',
  notifications: 'Notifications',
  clearAll: 'Clear all',
  removeFilter: (n) => `Remove ${n} filter`,
  previousPrice: 'Previous price',
  playVideo: 'Play video',
  openList: 'Open list',
  activeFilters: 'Active filters',
}
