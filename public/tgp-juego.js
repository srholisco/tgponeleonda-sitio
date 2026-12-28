/* TGPONELE ONDA · conecta un juego a las cuentas SIN tocar su código.
   El deploy lo agrega solo a cada HTML de juegos/ (ver .github/scripts/conectar.js):
     <script src="../tgp-juego.js" data-juego="nombre-del-archivo"></script>
   Lee los récords que el juego ya guarda en localStorage: mientras no cambie esas claves, se puede
   reemplazar el HTML por una versión nueva y sigue conectado.
   data-propio: el juego ya manda sus puntajes y tiene su pestaña Online (TGPETRIS); acá solo se guarda la partida. */
(function () {
  'use strict';
  var T = window.TGP, tag = document.currentScript;
  if (!T || !tag) return;
  var id = tag.getAttribute('data-juego'), own = tag.hasAttribute('data-propio');

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function json(k) { try { return JSON.parse(get(k)) || {}; } catch (e) { return {}; } }
  function num(k) { return +get(k) || 0; }
  function top(list) { return list && list[0] ? +list[0].s || 0 : 0; }

  /* Francis y los Chuchos: un ranking por nivel (15 del juego base y 9 de mods). La clave es la del nivel en fyc_save.best. */
  var FYC_MODOS = {
    0: 'La esquina', 1: 'El depósito', 2: 'Boliche Hueso', 3: 'La fábrica', 4: 'La guarida del Rey',
    5: 'El edificio', 6: 'El almacén', 7: 'La terminal', 8: 'El rascacielos', 9: 'El ático',
    10: 'El puerto', 11: 'Casino Dóberman', 12: 'El laboratorio', 13: 'La perrera', 14: 'La mansión',
    'magia:0': 'Magia · El bosque encantado', 'magia:1': 'Magia · La torre de brujos', 'magia:2': 'Magia · El cónclave arcano',
    'peces:0': 'Peces · El acuario ilegal', 'peces:1': 'Peces · La pescadería del puerto', 'peces:2': 'Peces · El atunero',
    'piratas:0': 'Piratas · El navío fantasma', 'piratas:1': 'Piratas · La isla calavera', 'piratas:2': 'Piratas · El infierno'
  };

  /* Coop online (2 cuentas): el juego manda estos puntajes solo, con modo 'c:<nivel>' y extra.partner. Acá únicamente se muestran en el ranking. */
  var FYC_COOP = {};
  for (var kc in FYC_MODOS) FYC_COOP['c:' + kc] = 'Coop online · ' + FYC_MODOS[kc];

  /* Voltereta Vital: niveles superados y mejor tiempo de cada uno. En los tiempos se sube 6000000 - centésimas (más alto = más rápido). */
  var VV = [ // 10 por mundo, en el orden del juego
    'Azoteas', 'La Torre', 'La Fábrica', 'El Derrumbe', 'A Contramano', 'El Descenso', 'El Anillo', 'El Archipiélago', 'La Serpiente', 'El Colapso Final',
    'Escarcha', 'Ventisca', 'El Toro', 'Las Prensas', 'El Alud', 'Tres Llaves', 'Torre de Viento', 'La Contracorriente', 'La Grieta', 'La Avalancha',
    'Despegue', 'Intermitente', 'Aserradero', 'Blindaje', 'La Mira', 'Lluvia de Escombros', 'Estación Laberinto', 'Gravedad Cero', 'El Núcleo', 'Voltereta Final'];
  var VV_MODOS = { '': 'Niveles superados' };
  var VV_COOP = {}; // los sube el propio juego al terminar un nivel en online (también como tiempo invertido)
  VV.forEach(function (n, i) { VV_MODOS['t' + i] = 'Mejor tiempo · ' + n; VV_COOP['c:' + i] = 'Coop online · ' + n; });
  function tiempo(score) { var c = 6000000 - score, s = (c % 6000) / 100; return Math.floor(c / 6000) + ':' + (s < 10 ? '0' : '') + s.toFixed(2).replace('.', ','); }

  /* claves: lo que se guarda en la cuenta. puntajes(): {modo: récord}. paso: subir recién cada tantos puntos. */
  var JUEGOS = {
    moonbloom: { claves: ['moonbloom1'], modos: { '': 'Pedidos entregados' }, paso: 5, puntajes: function () { return { '': json('moonbloom1').orders_done }; } },
    boltrush: { claves: ['boltrush1'], modos: { '': 'Nivel superado' }, puntajes: function () { return { '': json('boltrush1').best }; } },
    cumbiastack: { claves: ['best_cumbiastack'], modos: { '': 'Bloques' }, puntajes: function () { return { '': num('best_cumbiastack') }; } },
    palomaloca: { claves: ['best_palomaloca'], modos: { '': 'Huecos' }, puntajes: function () { return { '': num('best_palomaloca') }; } },
    ritmo: { claves: ['tg_b0', 'tg_b1', 'tg_b2'], modos: { '0': 'Tema 1', '1': 'Tema 2', '2': 'Tema 3' }, puntajes: function () { return { '0': num('tg_b0'), '1': num('tg_b1'), '2': num('tg_b2') }; } },
    kiosco: { claves: ['tg_kd', 'tg_kn'], modos: { dia: 'Turno normal', noche: 'Turno noche' }, puntajes: function () { return { dia: num('tg_kd'), noche: num('tg_kn') }; } },
    'pan-catacumba': { claves: ['pan-catacumba-v1'], modos: { '': 'Niveles superados' }, puntajes: function () { return { '': (json('pan-catacumba-v1').best || []).filter(function (x) { return x != null; }).length }; } },
    'francis-y-los-chuchos': { claves: ['fyc_save'], modos: FYC_MODOS, modosCoop: FYC_COOP, puntajes: function () { var b = json('fyc_save').best || {}, o = {}; for (var k in FYC_MODOS) o[k] = b[k] && b[k].score; return o; } },
    'voltereta-vital': { claves: ['saltovector'], modos: VV_MODOS, modosCoop: VV_COOP, tiempos: true, puntajes: function () {
      var b = json('saltovector').bests || [], o = { '': 0 };
      VV.forEach(function (n, i) { if (b[i] > 0) { o['']++; o['t' + i] = 6000000 - Math.round(b[i] * 100); } });
      return o;
    } },
    tgpetris: { claves: ['tgpetris.v1'], modos: { coop: 'Coop', solo: 'Solo' }, puntajes: function () { var s = json('tgpetris.v1'); return { coop: Math.max(+s.best || 0, top(s.hs)), solo: Math.max(+s.best1 || 0, top(s.hs1)) }; } }
  };
  var G = JUEGOS[id];
  if (!G) return; // juego nuevo sin configurar: igual tiene cuentas (window.TGP)

  T.sync(id, G.claves); // tiene que correr antes de que el juego lea sus datos
  if (own || !T.enabled) return;

  var sending = false;
  async function upload() {
    if (sending || !T.user || !T.profile) return;
    var uid = T.user.id, meta = json('tgp.sync.' + id);
    // Esperar a que la partida de la cuenta esté resuelta, para no subir récords de otra persona.
    if (meta.uid !== uid || !meta.checked || get('tgp.pendiente.' + id)) return;
    sending = true;
    try {
      var key = 'tgp.env.' + id, sent = json(key);
      if (sent.uid !== uid) sent = { uid: uid, v: {} };
      var now = G.puntajes();
      for (var mode in now) {
        var score = Math.floor(+now[mode] || 0);
        if (G.paso) score -= score % G.paso;
        if (score > (sent.v[mode] || 0) && await T.submitScore(id, mode, score)) {
          sent.v[mode] = score;
          try { localStorage.setItem(key, JSON.stringify(sent)); } catch (e) {}
        }
      }
    } finally { sending = false; }
  }
  setInterval(upload, 3000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') upload(); });

  /* ---------- botón Online y ranking dentro del juego ---------- */
  function el(t, props) { var e = document.createElement(t); for (var k in props) { if (k === 'text') e.textContent = props[k]; else e.setAttribute(k, props[k]); } return e; }
  function ui() {
    var style = el('style', { text:
      '#tgpTop{position:fixed;left:2px;bottom:2px;z-index:99990;width:28px;height:28px;padding:0;border:1px solid #fff4;border-radius:50%;background:#000a;font:14px system-ui,sans-serif;cursor:pointer;opacity:.85}' +
      '#tgpRank{position:fixed;inset:0;z-index:99991;background:#000c;display:flex;align-items:center;justify-content:center;font:14px system-ui,sans-serif;color:#fff}#tgpRank[hidden]{display:none}' +
      '#tgpRank>div{background:#16161d;border:1px solid #fff3;border-radius:14px;padding:16px;width:min(320px,90vw);max-height:86vh;overflow:auto}#tgpRank h2{margin:0 0 4px;font-size:18px}#tgpRank h3{margin:12px 0 4px;font-size:13px;color:#c6f23a}' +
      '#tgpRank ol{margin:0;padding-left:24px}#tgpRank li{margin:3px 0}#tgpRank a{color:#fff;text-decoration:none}#tgpRank li span{float:right;font-weight:800}#tgpRank p{margin:6px 0;opacity:.7}#tgpRank button{margin-top:12px;border:0;border-radius:8px;padding:8px 14px;background:#6c5ce7;color:#fff;font-weight:600;cursor:pointer}' });
    var btn = el('button', { id: 'tgpTop', type: 'button', text: '🏆', title: 'Ranking online', 'aria-label': 'Ranking online' });
    var panel = el('div', { id: 'tgpRank', hidden: '' }), box = el('div', {});
    panel.appendChild(box);
    document.head.appendChild(style);
    document.body.append(btn, panel);
    // Que tocar el botón o el panel no mueva nada en el juego.
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown', 'keyup'].forEach(function (type) {
      [btn, panel].forEach(function (n) { n.addEventListener(type, function (e) { e.stopPropagation(); }); });
    });
    function close() { panel.hidden = true; }
    panel.addEventListener('click', function (e) { if (e.target === panel) close(); });
    btn.addEventListener('click', async function () {
      btn.blur(); panel.hidden = false;
      box.replaceChildren(el('p', { text: 'Cargando…' }));
      await upload();
      var modes = Object.keys(G.modos), coopModes = Object.keys(G.modosCoop || {});
      var tables = await Promise.all(modes.concat(coopModes).map(function (m) { return T.topScores(id, m, 100); }));
      box.replaceChildren(el('h2', { text: '🏆 Ranking online' }));
      if (!T.user) box.appendChild(el('p', { text: 'Para aparecer, ingresá con tu cuenta en la página principal.' }));
      modes.forEach(function (m, i) {
        var seen = {}, list = tables[i].filter(function (f) { return !seen[f.username] && (seen[f.username] = true); }).slice(0, 10);
        box.appendChild(el('h3', { text: G.modos[m] }));
        if (!list.length) return box.appendChild(el('p', { text: 'Todavía no hay puntajes.' }));
        var ol = el('ol', {});
        list.forEach(function (f) {
          var li = el('li', {}), a = el('a', { href: new URL('./#u/' +encodeURIComponent(f.username), tag.src).href, target: '_blank', rel: 'noopener', text: f.avatar + ' ' + f.username });
          li.append(a, el('span', { text: G.tiempos && m ? tiempo(f.score) : Number(f.score).toLocaleString('es-AR') }));
          ol.appendChild(li);
        });
        box.appendChild(ol);
      });
      if (coopModes.length) {
        box.appendChild(el('h2', { text: 'COOP ONLINE' }));
        coopModes.forEach(function (m, i) {
          var seen = {}, list = tables[modes.length + i].filter(function (f) {
            var x = f.extra || {}, k = [f.username, x.partner || ''].concat(Array.isArray(x.others) ? x.others.map(function (o) { return (o && o.n) || ''; }) : []).sort().join('+');
            return !seen[k] && (seen[k] = true);
          }).slice(0, 10);
          box.appendChild(el('h3', { text: G.modosCoop[m] }));
          if (!list.length) return box.appendChild(el('p', { text: 'Todavía no hay puntajes.' }));
          var ol = el('ol', {});
          list.forEach(function (f) {
            var li = el('li', {}), pr = f.extra && f.extra.partner;
            li.appendChild(el('a', { href: new URL('./#u/' + encodeURIComponent(f.username), tag.src).href, target: '_blank', rel: 'noopener', text: f.avatar + ' ' + f.username }));
            if (pr) {
              li.append(' + ', el('a', { href: new URL('./#u/' + encodeURIComponent(pr), tag.src).href, target: '_blank', rel: 'noopener', text: ((f.extra.pav || '') + ' ' + pr).trim() }));
            }
            if (f.extra && Array.isArray(f.extra.others)) f.extra.others.forEach(function (o) {
              if (!o || !o.n) return;
              li.append(' + ', el('a', { href: new URL('./#u/' + encodeURIComponent(o.n), tag.src).href, target: '_blank', rel: 'noopener', text: ((o.a || '') + ' ' + o.n).trim() }));
            });
            li.appendChild(el('span', { text: G.tiempos ? tiempo(f.score) : Number(f.score).toLocaleString('es-AR') }));
            ol.appendChild(li);
          });
          box.appendChild(ol);
        });
      }
      var x = el('button', { type: 'button', text: 'Cerrar' }); x.onclick = close; box.appendChild(x);
    });
  }
  if (document.body) ui(); else document.addEventListener('DOMContentLoaded', ui);
})();
