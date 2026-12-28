/** Bilerek bozulmuş küçük site. Site testleri buradaki her kusuru bulmalı; bulmuyorsa hiçbir sitede bulmuyordur. */
import { createServer } from 'node:http'

const page = (title, body) => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Bilerek bozulmuş deneme sayfası"><title>${title}</title><style>body{margin:0;font:17px/1.5 sans-serif}main{padding:16px}button{min-height:44px;min-width:44px}</style></head><body>${body}</body></html>`

const landing = page('Aynı başlık', `
<main>
  <h1>Bozuk sayfa</h1>
  <p style="color:#aaa">Soluk yazı okunmuyor.</p>
  <button aria-label="Tema" style="outline:none">Koyu</button>
  <button id="ac" aria-haspopup="dialog">Pencere aç</button>
  <div id="pencere" role="dialog" aria-label="Kapanmayan pencere" hidden><button>İçerideki düğme</button></div>
  <div style="display:grid;grid-template-columns:auto auto"><p style="white-space:nowrap">Şahin Mobilya</p><p>Bursa</p></div>
  <a href="/olmayan-sayfa">Olmayan sayfa</a>
</main>
<script src="http://127.0.0.1:4332/olcum.js"></script>
<script>
  console.error('sayfa hatası')
  document.querySelector('#ac').onclick = () => { document.querySelector('#pencere').hidden = false }
  setTimeout(() => document.querySelector('h1').insertAdjacentHTML('beforebegin', '<div style="height:360px">Geç gelen duyuru</div>'), 250)
</script>`)

const app = (left) => page('Aynı başlık', `<main style="padding-left:${left}px"><h1>Ekran</h1></main>`)

const pages = { '/': landing, '/bir': app(16), '/iki': app(48) }
createServer((req, res) => {
  const body = pages[req.url]
  res.writeHead(body ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }).end(body ?? 'yok')
}).listen(4331, '127.0.0.1')
createServer((_, res) => res.writeHead(200, { 'content-type': 'text/javascript' }).end('')).listen(4332, '127.0.0.1')
