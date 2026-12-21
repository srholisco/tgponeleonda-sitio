// Revisa la sintaxis de los scripts del sitio y de los juegos: node .github/scripts/revisar.js public
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = process.argv[2] || 'public';
const files = [...fs.readdirSync(root).filter(f => /\.(html|js)$/.test(f)), ...fs.readdirSync(path.join(root, 'juegos')).filter(f => f.endsWith('.html')).map(f => 'juegos/' + f)];
for (const file of files) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  const blocks = file.endsWith('.js') ? [['', text]] : [...text.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map(m => [m[1], m[2]]);
  const errors = [];
  for (const [attrs, code] of blocks) {
    if (!code.trim() || /type=["'](application|module)/.test(attrs)) continue;
    try { new vm.Script(code); } catch (e) { errors.push(e.message); }
  }
  console.log(file, errors.length ? errors.join('; ') : 'ok');
  if (errors.length) process.exitCode = 1;
}
