import { spawnSync } from 'node:child_process'
import { expect, test } from '@playwright/test'

/** audit.spec.ts sayfa içi ölçümleri sınar; burada testin kendisinin yaptığı denetimler bozuk bir siteye karşı çalışır. */
test('bozuk site: testin kendi yaptığı her denetim kırmızı olur', () => {
  test.setTimeout(180_000)
  const { stdout, status } = spawnSync('npx', ['playwright', 'test', '-c', 'tests/bozuk-site/playwright.config.ts', '--reporter=line'], { encoding: 'utf8' })
  expect(status, stdout.slice(-2000)).toBe(1)
  for (const found of [
    '[erisim] main > p: color-contrast',
    'label-content-name-mismatch',
    '[konsol] sayfa: sayfa hatası',
    '[dis-istek] 127.0.0.1:4332 (betik)',
    '[baglanti] /olmayan-sayfa: 404 dönüyor.',
    'uzun metin, 390',
    '[kayma]',
    '[odak] button “Tema”',
    '[pencere] düğme “Pencere aç”',
    '[sayfa-basligi]',
    '[ayni-yer] İki: Ekran başlığı “Bir” ekranına göre 32 px yatay kaymış.',
  ]) expect(stdout, found).toContain(found)
})
