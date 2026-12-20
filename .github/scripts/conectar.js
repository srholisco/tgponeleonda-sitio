// Corre en el deploy (y en las pruebas): conecta a las cuentas cada juego de <public>/juegos/.
// No cambia el repo: solo la copia que se sube a Neocities. Así los HTML se pueden reemplazar tal cual.
const fs = require('fs'), path = require('path');
const dir = path.join(process.argv[2] || 'public', 'juegos');

for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.html'))) {
  const full = path.join(dir, file);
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
  if (!html.includes('tgp-config.js')) add += '<script charset="utf-8" src="../tgp-config.js"></script>';
  if (!html.includes('tgp-cuentas.js')) add += '<script charset="utf-8" src="../tgp-cuentas.js"></script>';
  // Si el juego ya manda sus puntajes (como TGPETRIS), no se mandan de nuevo.
  const own = html.includes('TGP.submitScore') ? ' data-propio' : '';
  add += `<script charset="utf-8" src="../tgp-juego.js" data-juego="${path.basename(file, '.html')}"${own}></script>\n`;

  // Antes del primer script del juego; si ya incluía tgp-cuentas.js, justo después.
  const inc = /<script[^>]*tgp-cuentas\.js[^>]*><\/script>/.exec(html);
  let at = inc ? inc.index + inc[0].length : html.search(/<script[\s>]/i);
  if (at < 0) at = html.search(/<\/body>/i);
  if (at < 0) at = html.length;
  fs.writeFileSync(full, html.slice(0, at) + add + html.slice(at));
  console.log('conectado:', file, own ? '(puntajes propios)' : '');
}
