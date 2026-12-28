import { siteTests } from '../../src/test/index.ts'

/** Kitin örnek sayfaları, kurulan sitelere yazdığı testlerin aynısından geçer. */
const at = (key: string) => `/?sayfa=${key}&yalin`

siteTests({
  pages: [
    { name: 'katalog', path: at('katalog'), skip: { 'tek-dugme': 'bütün düğme biçimleri yan yana gösterilir', kart: 'bileşenler tek tek gösterilir', baslik: 'PageHeader örneği kendi h1 başlığını taşır' } },
    { name: 'ürün', path: at('urun') },
    { name: 'yazılım', path: at('yazilim') },
    { name: 'fiyat', path: at('fiyat') },
    { name: 'yazı', path: at('yazi') },
    { name: 'iletişim', path: at('iletisim') },
    { name: 'giriş', path: at('giris') },
    { name: 'kurulum', path: at('kurulum') },
    { name: 'panel', path: at('panel'), app: true },
    { name: 'liste', path: at('liste'), app: true },
    { name: 'kayıt', path: at('kayit'), app: true },
    { name: 'yazışma', path: at('mesaj'), app: true },
    { name: 'ayarlar', path: at('ayarlar'), app: true },
  ],
})
