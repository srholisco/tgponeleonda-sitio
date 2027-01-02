// Corre en el deploy (y en las pruebas): conecta a las cuentas cada juego de <public>/juegos/.
// No cambia el repo: solo la copia que se sube a Neocities. Así los HTML se pueden reemplazar tal cual.
const fs = require('fs'), path = require('path');
const dir = path.join(process.argv[2] || 'public', 'juegos');

// Un juego es un HTML suelto (juegos/nombre.html) o una carpeta con su index.html (juegos/nombre/index.html).
const games = [];
for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
  if (f.isFile() && f.name.endsWith('.html')) games.push({ file: f.name, full: path.join(dir, f.name), id: path.basename(f.name, '.html'), up: '../' });
  else if (f.isDirectory() && fs.existsSync(path.join(dir, f.name, 'index.html'))) games.push({ file: f.name + '/index.html', full: path.join(dir, f.name, 'index.html'), id: f.name, up: '../../' });
}

for (const { file, full, id, up } of games) {
  let html = fs.readFileSync(full, 'utf8');
  // Sin <meta charset> al principio, el navegador rompe las tildes. Va después del doctype/head si los hay.
  if (!/<meta[^>]+charset/i.test(html.slice(0, 1024))) {
    const start = /^\uFEFF?(\s*<!doctype[^>]*>)?(\s*<html[^>]*>)?(\s*<head[^>]*>)?/i.exec(html)[0].length;
    html = html.slice(0, start) + '<meta charset="utf-8">' + html.slice(start);
    fs.writeFileSync(full, html);
    console.log('charset agregado:', file);
  }
  if (html.includes('tgp-juego.js')) continue;

  let add = '';
  if (!html.includes('tgp-config.js')) add += `<script charset="utf-8" src="${up}tgp-config.js"></script>`;
  if (!html.includes('tgp-cuentas.js')) add += `<script charset="utf-8" src="${up}tgp-cuentas.js"></script>`;
  // Si el juego ya manda sus puntajes (como TGPETRIS), no se mandan de nuevo.
  const own = html.includes('TGP.submitScore') ? ' data-propio' : '';
  add += `<script charset="utf-8" src="${up}tgp-juego.js" data-juego="${id}"${own}></script>\n`;

  // Antes del primer script del juego; si ya incluía tgp-cuentas.js, justo después.
  const inc = /<script[^>]*tgp-cuentas\.js[^>]*><\/script>/.exec(html);
  let at = inc ? inc.index + inc[0].length : html.search(/<script[\s>]/i);
  if (at < 0) at = html.search(/<\/body>/i);
  if (at < 0) at = html.length;
  fs.writeFileSync(full, html.slice(0, at) + add + html.slice(at));
  console.log('conectado:', file, own ? '(puntajes propios)' : '');
}

// TGPECES: la portada pide juegos.json siempre fresco; con ?v=<contenido> abre la versión nueva aunque el navegador tenga guardada una vieja
// (Neocities no manda Cache-Control). Solo en la copia que se sube.
const lista = path.join(process.argv[2] || 'public', 'juegos.json'), pez = path.join(dir, 'tgpeces.html');
if (fs.existsSync(lista) && fs.existsSync(pez)) {
  const v = require('crypto').createHash('sha1').update(fs.readFileSync(pez)).digest('hex').slice(0, 8);
  const j = fs.readFileSync(lista, 'utf8'), n = j.replace(/"src":\s*"juegos\/tgpeces\.html[^"]*"/, '"src":"juegos/tgpeces.html?v=' + v + '"');
  if (n === j) console.log('AVISO: no se encontró TGPECES en juegos.json');
  JSON.parse(n); fs.writeFileSync(lista, n); console.log('versión en juegos.json: tgpeces', v);
}
