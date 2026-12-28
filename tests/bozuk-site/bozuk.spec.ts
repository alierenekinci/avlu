import { siteTests } from '../../src/test/index.ts'

siteTests({
  themes: ['light'],
  pages: [
    { name: 'Bozuk', path: '/' },
    { name: 'Bir', path: '/bir', app: true },
    { name: 'İki', path: '/iki', app: true },
  ],
})
