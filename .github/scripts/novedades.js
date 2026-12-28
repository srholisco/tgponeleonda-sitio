#!/usr/bin/env node
/* Genera public/actualizaciones-auto.json con las novedades que se pueden leer solas del historial:
   - juegos/herramientas que se sincronizan desde otro repo (TGPECES, TGPETRIS, TGPHOTOSINTESIS) en este repo
   - Francis y los Chuchos, desde los commits de su propio repo (carpeta pasada como 2º argumento)
   Las novedades escritas a mano (con ilustración propia) están en POSTS de public/actualizaciones.html.
   Uso: node .github/scripts/novedades.js public [carpeta-del-repo-de-francis] */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const out = path.join(process.argv[2] || 'public', 'actualizaciones-auto.json');
const fyc = process.argv[3];
function git(args, cwd) { try { return execFileSync('git', args, { encoding: 'utf8', cwd, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return ''; } }
function ver(sha, file) { const s = git(['show', sha + ':' + file]); const m = s.match(/tgpeces-version:\s*(v\d+)/); return m ? m[1] : null; }
const SYNC = [
  { re: /^TGPECES: actualizado desde el repo/, file: 'public/juegos/tgpeces.html', area: 'TGPECES', g: 'tgpeces', l: 'juegos/tgpeces.html', version: true },
  { re: /^TGPETRIS: actualizado desde el repo/, file: 'public/juegos/tgpetris.html', area: 'TGPETRIS', g: 'tgpetris', l: 'juegos/tgpetris.html' },
  { re: /^TGPHOTOSINTESIS: actualizado desde el repo/, file: 'public/tgphotosintesis.html', area: 'TGPHOTOSINTESIS', i: 'foto', l: 'tgphotosintesis.html', tool: true }
];
const posts = [];
const log = git(['log', '-n', '600', '--format=%H|%ad|%s', '--date=short']).split('\n').filter(Boolean).map(l => { const a = l.split('|'); return { sha: a[0], d: a[1], s: a.slice(2).join('|') }; });
for (const S of SYNC) {
  const byDay = {};
  log.filter(c => S.re.test(c.s)).forEach(c => (byDay[c.d] = byDay[c.d] || []).push(c));
  Object.keys(byDay).sort().reverse().slice(0, 12).forEach(d => {
    const cs = byDay[d], last = cs[0], first = cs[cs.length - 1];
    let h = S.area + ' se actualizó', p = cs.length === 1 ? 'Hubo una actualización.' : 'Hubo ' + cs.length + ' actualizaciones ese día.';
    if (S.version) {
      const a = ver(first.sha + '^', S.file), b = ver(last.sha, S.file);
      if (b) { h = S.area + ' ahora está en ' + b; if (a && a !== b) p = 'Pasó de ' + a + ' a ' + b + (cs.length > 1 ? ' (' + cs.length + ' actualizaciones ese día).' : '.'); }
    }
    const o = { d, t: S.tool ? 'h' : 'j', a: S.area, h, p, l: S.l, auto: 1 };
    if (S.g) o.g = [S.g]; if (S.i) o.i = S.i; posts.push(o);
  });
}
if (fyc && fs.existsSync(fyc)) {
  git(['log', '-n', '25', '--no-merges', '--format=%ad|%s', '--date=short'], fyc).split('\n').filter(Boolean).forEach(l => {
    const i = l.indexOf('|'), d = l.slice(0, i), s = l.slice(i + 1).trim();
    if (!s || /^(merge|wip|fix typo)/i.test(s)) return;
    posts.push({ d, t: 'j', a: 'Francis y los Chuchos', h: s.length > 90 ? s.slice(0, 87) + '…' : s, p: 'Cambio nuevo en el juego.', g: ['francis-y-los-chuchos'], l: 'juegos/francis-y-los-chuchos/index.html', auto: 1 });
  });
}
posts.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
fs.writeFileSync(out, JSON.stringify(posts.slice(0, 60)));
console.log('novedades: ' + posts.length + ' entradas automáticas -> ' + out);
