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
  recent: string
  searching: string
  /** Arama penceresinin altındaki klavye ipucu */
  commandKeys: string
  cancel: string
  notifications: string
  clearAll: string
  removeFilter: (name: string) => string
  previousPrice: string
  playVideo: string
  openList: string
  activeFilters: string
  dismiss: string
  breadcrumb: string
  stepDone: string
  stepCurrent: string
  stepError: string
  minimum: string
  maximum: string
  digit: (n: number, total: number) => string
  clearSearch: string
  copy: string
  copied: string
  copyFailed: string
  undo: string
  rowActions: (name: string) => string
  unavailable: string
  resizePanel: string
  switchToDark: string
  switchToLight: string
  showAll: string
  showLess: string
  filters: string
  more: string
  moreActions: string
  other: string
  selectAll: string
  selectRow: (name: string) => string
  selected: (n: number) => string
  clearSelection: string
  /** StatusBadge ve TaskProgress */
  statusDraft: string
  statusWaiting: string
  statusRunning: string
  statusPartial: string
  statusDone: string
  statusError: string
  statusSkipped: string
  stepsDone: (n: number) => string
  stop: string
  holdToConfirm: string
  pressAgain: string
  saving: string
  saved: string
  saveFailed: string
  notSaved: string
  showPassword: string
  hidePassword: string
  passwordStrength: string
  /** Çok zayıftan güçlüye 5 basamak */
  strengths: [string, string, string, string, string]
  send: string
  addFile: string
  dropFiles: string
  dropHere: string
  removeFile: (name: string) => string
  fileCount: (n: number) => string
  fileReady: string
  fileProcessing: string
  fileFailed: string
  fileTooLarge: (name: string, limit: string) => string
  fileNotAccepted: (name: string) => string
  notificationsUnread: (n: number) => string
  unread: string
  markAllRead: string
  noNotifications: string
  showOlder: string
  account: string
  previousMonth: string
  nextMonth: string
  today: string
  moreItems: (n: number) => string
  next: string
  back: string
  finish: string
  tour: string
  showTable: string
  total: string
  contents: string
  /** useErrorText: durum koduna göre ne olduğu ve ne yapılacağı */
  errors: Record<'offline' | 'timeout' | 'signedOut' | 'forbidden' | 'missing' | 'conflict' | 'tooLarge' | 'invalid' | 'tooMany' | 'server' | 'unknown', string>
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
  recent: 'Son açılanlar',
  searching: 'Aranıyor',
  commandKeys: '↑ ↓ gez, ↵ aç, Esc kapat',
  cancel: 'Vazgeç',
  notifications: 'Bildirimler',
  clearAll: 'Tümünü kaldır',
  removeFilter: (n) => `${n} süzgecini kaldır`,
  previousPrice: 'Önceki fiyat',
  playVideo: 'Videoyu oynat',
  openList: 'Listeyi aç',
  activeFilters: 'Etkin süzgeçler',
  dismiss: 'Bu bildirimi kapat',
  breadcrumb: 'Konum',
  stepDone: 'tamamlandı',
  stepCurrent: 'şu anki adım',
  stepError: 'düzeltilmeli',
  minimum: 'en az',
  maximum: 'en çok',
  digit: (n, t) => `${t} haneden ${n}.`,
  clearSearch: 'Aramayı temizle',
  copy: 'Kopyala',
  copied: 'Kopyalandı',
  copyFailed: 'Kopyalanamadı. Metni seçip elle kopyala.',
  undo: 'Geri al',
  rowActions: (n) => `${n} işlemleri`,
  unavailable: 'alınamadı',
  resizePanel: 'Panel genişliği',
  switchToDark: 'Koyu temaya geç',
  switchToLight: 'Açık temaya geç',
  showAll: 'Devamını göster',
  showLess: 'Daha az göster',
  filters: 'Süzgeçler',
  more: 'Diğer',
  moreActions: 'Diğer işlemler',
  other: 'Diğer',
  selectAll: 'Tümünü seç',
  selectRow: (n) => `${n}: seç`,
  selected: (n) => `${n.toLocaleString('tr-TR')} seçili`,
  clearSelection: 'Seçimi kaldır',
  statusDraft: 'Taslak',
  statusWaiting: 'Bekliyor',
  statusRunning: 'Sürüyor',
  statusPartial: 'Yarım kaldı',
  statusDone: 'Tamamlandı',
  statusError: 'Hata',
  statusSkipped: 'Atlandı',
  stepsDone: (n) => `${n} adım tamamlandı`,
  stop: 'Durdur',
  holdToConfirm: 'basılı tut',
  pressAgain: 'onaylamak için yeniden bas',
  saving: 'Kaydediliyor',
  saved: 'Kaydedildi',
  saveFailed: 'Kaydedilemedi, önceki değere dönüldü.',
  notSaved: 'Kaydedilemedi.',
  showPassword: 'Parolayı göster',
  hidePassword: 'Parolayı gizle',
  passwordStrength: 'Parola gücü',
  strengths: ['Çok zayıf', 'Zayıf', 'Orta', 'İyi', 'Güçlü'],
  send: 'Gönder',
  addFile: 'Dosya ekle',
  dropFiles: 'Dosya seç ya da buraya sürükle',
  dropHere: 'Buraya bırak',
  removeFile: (n) => `${n} dosyasını kaldır`,
  fileCount: (n) => `${n.toLocaleString('tr-TR')} dosya`,
  fileReady: 'Hazır',
  fileProcessing: 'İşleniyor',
  fileFailed: 'Yüklenemedi',
  fileTooLarge: (n, l) => `${n} çok büyük. En çok ${l} olabilir.`,
  fileNotAccepted: (n) => `${n} bu alana eklenemiyor. Dosya türünü kontrol et.`,
  notificationsUnread: (n) => `Bildirimler, ${n} okunmamış`,
  unread: 'okunmadı',
  markAllRead: 'Tümünü okundu say',
  noNotifications: 'Yeni bildirim yok.',
  showOlder: 'Daha eskileri göster',
  account: 'Hesap',
  previousMonth: 'Önceki ay',
  nextMonth: 'Sonraki ay',
  today: 'Bugün',
  moreItems: (n) => `${n} tane daha`,
  next: 'İleri',
  back: 'Geri',
  finish: 'Bitir',
  tour: 'Tanıtım turu',
  showTable: 'Tablo olarak göster',
  total: 'Toplam',
  contents: 'İçindekiler',
  errors: {
    offline: 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.',
    timeout: 'Yanıt gelmedi. Biraz sonra tekrar dene.',
    signedOut: 'Oturumun kapanmış. Yeniden giriş yap.',
    forbidden: 'Bunu yapmaya yetkin yok. Hesap yöneticine sor.',
    missing: 'Aradığın kayıt bulunamadı. Silinmiş ya da taşınmış olabilir.',
    conflict: 'Bu kayıt sen çalışırken değişti. Sayfayı yenileyip tekrar dene.',
    tooLarge: 'Dosya çok büyük. Daha küçük bir dosya seç.',
    invalid: 'Bilgilerde bir sorun var. Alanları kontrol edip tekrar dene.',
    tooMany: 'Çok sık denendi. Bir dakika bekleyip tekrar dene.',
    server: 'Sunucuda bir sorun var. Biraz sonra tekrar dene.',
    unknown: 'İşlem tamamlanamadı. Tekrar dene.',
  },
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
  recent: 'Recent',
  searching: 'Searching',
  commandKeys: '↑ ↓ to move, ↵ to open, Esc to close',
  cancel: 'Cancel',
  notifications: 'Notifications',
  clearAll: 'Clear all',
  removeFilter: (n) => `Remove ${n} filter`,
  previousPrice: 'Previous price',
  playVideo: 'Play video',
  openList: 'Open list',
  activeFilters: 'Active filters',
  dismiss: 'Dismiss this message',
  breadcrumb: 'Breadcrumb',
  stepDone: 'completed',
  stepCurrent: 'current step',
  stepError: 'needs attention',
  minimum: 'minimum',
  maximum: 'maximum',
  digit: (n, t) => `Digit ${n} of ${t}`,
  clearSearch: 'Clear search',
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'Could not copy. Select the text and copy it yourself.',
  undo: 'Undo',
  rowActions: (n) => `${n} actions`,
  unavailable: 'not available',
  resizePanel: 'Panel width',
  switchToDark: 'Switch to dark theme',
  switchToLight: 'Switch to light theme',
  showAll: 'Show more',
  showLess: 'Show less',
  filters: 'Filters',
  more: 'More',
  moreActions: 'More actions',
  other: 'Other',
  selectAll: 'Select all',
  selectRow: (n) => `Select ${n}`,
  selected: (n) => `${n.toLocaleString('en')} selected`,
  clearSelection: 'Clear selection',
  statusDraft: 'Draft',
  statusWaiting: 'Waiting',
  statusRunning: 'In progress',
  statusPartial: 'Stopped early',
  statusDone: 'Done',
  statusError: 'Error',
  statusSkipped: 'Skipped',
  stepsDone: (n) => `${n} steps completed`,
  stop: 'Stop',
  holdToConfirm: 'press and hold',
  pressAgain: 'press again to confirm',
  saving: 'Saving',
  saved: 'Saved',
  saveFailed: 'Could not save, went back to the previous value.',
  notSaved: 'Could not save.',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  passwordStrength: 'Password strength',
  strengths: ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'],
  send: 'Send',
  addFile: 'Add file',
  dropFiles: 'Choose a file or drag it here',
  dropHere: 'Drop here',
  removeFile: (n) => `Remove ${n}`,
  fileCount: (n) => `${n.toLocaleString('en')} files`,
  fileReady: 'Ready',
  fileProcessing: 'Processing',
  fileFailed: 'Upload failed',
  fileTooLarge: (n, l) => `${n} is too large. The limit is ${l}.`,
  fileNotAccepted: (n) => `${n} cannot be added here. Check the file type.`,
  notificationsUnread: (n) => `Notifications, ${n} unread`,
  unread: 'unread',
  markAllRead: 'Mark all as read',
  noNotifications: 'No new notifications.',
  showOlder: 'Show older',
  account: 'Account',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  today: 'Today',
  moreItems: (n) => `${n} more`,
  next: 'Next',
  back: 'Back',
  finish: 'Finish',
  tour: 'Tour',
  showTable: 'Show as table',
  total: 'Total',
  contents: 'Contents',
  errors: {
    offline: 'Could not connect. Check your internet connection and try again.',
    timeout: 'No response. Try again in a moment.',
    signedOut: 'You are signed out. Sign in again.',
    forbidden: 'You are not allowed to do this. Ask your account admin.',
    missing: 'This record was not found. It may have been deleted or moved.',
    conflict: 'This record changed while you were working. Refresh the page and try again.',
    tooLarge: 'The file is too large. Choose a smaller one.',
    invalid: 'Something in the form is not right. Check the fields and try again.',
    tooMany: 'Too many attempts. Wait a minute and try again.',
    server: 'There is a problem on the server. Try again in a moment.',
    unknown: 'This could not be completed. Try again.',
  },
}
