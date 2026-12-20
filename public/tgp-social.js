/* TGPONELE ONDA · buscador, perfiles, amigos y mensajes. Solo lo carga el index, después de tgp-cuentas.js.
   Necesita supabase/social.sql; si todavía no se corrió, no muestra nada.
   Todo texto escrito por usuarios se inserta con textContent (nunca como HTML). */
(function () {
  'use strict';
  var T = window.TGP, slot = document.getElementById('tgpSocial');
  if (!T || !T.enabled || !slot) return;

  var AVATARS = ['🎮', '🐱', '🐸', '🦊', '🐙', '👾', '🍕', '🚀', '🌙', '⚡', '🍄', '🎲', '🎧', '🎤', '🎹', '🔥', '💀', '👑', '🐶', '🦁', '🐼', '🐲', '🌵', '⚽'];
  var COLS = 'id,username,avatar,bio,color,fav_game,created_at';
  var sb, me = null, games = [], rels = [], unread = {}, tab = 'amigos', chatWith = null, searchSeq = 0, viewSeq = 0;

  function el(tag, props, kids) {
    var e = document.createElement(tag);
    for (var k in props || {}) {
      if (k === 'text') e.textContent = props[k];
      else if (k.slice(0, 2) === 'on') e[k] = props[k];
      else e.setAttribute(k, props[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function color(p) { return /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#6c5ce7'; }
  function av(p) { var a = el('span', { class: 'so-av', text: p.avatar || '🎮' }); a.style.borderColor = color(p); return a; }
  function gameName(id) { var g = games.find(function (x) { return x.id === id; }); return g ? g.nombre : id; }
  function q(r) { if (r.error) throw r.error; return r.data; }

  var style = el('style', { text:
    '#tgpSocial{display:flex;gap:8px;align-items:center;position:relative}#tgpSocial input{width:150px;padding:8px 12px;border-radius:999px;border:1px solid var(--line);background:var(--panel);color:var(--text);font:400 13px Inter,system-ui,sans-serif}' +
    '.so-res{position:absolute;top:calc(100% + 6px);left:0;width:250px;max-height:320px;overflow:auto;background:var(--panel);border:1px solid var(--line);border-radius:12px;z-index:20;padding:6px}.so-res[hidden]{display:none}' +
    '.so-fb{position:relative;border:1px solid var(--line);background:var(--panel);color:var(--text);border-radius:999px;padding:8px 12px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}.so-fb[hidden]{display:none}' +
    '.so-n{display:inline-block;min-width:18px;margin-left:6px;border-radius:9px;background:var(--pink);color:#fff;font-size:11px;line-height:18px;text-align:center}' +
    '.so-ov{position:fixed;inset:0;z-index:99990;background:#000b;display:flex;align-items:center;justify-content:center;padding:12px}.so-ov[hidden]{display:none}' +
    '.so-box{background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:16px;width:min(440px,100%);max-height:88vh;overflow:auto;padding:18px}' +
    '.so-box h2{font-size:20px;margin:0 0 4px}.so-box h3{margin:16px 0 6px;font-size:14px;color:var(--lime)}.so-box p{margin:6px 0;overflow-wrap:anywhere;white-space:pre-wrap}.so-mute{color:var(--mute);font-size:13px}' +
    '.so-box button:not(.so-row):not(.so-pick),.so-btn{border:0;border-radius:8px;padding:7px 12px;margin:4px 6px 0 0;background:#6c5ce7;color:#fff;font:600 13px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.so-box button.so-sec:not(.so-row){background:var(--line);color:var(--text)}' +
    '.so-row{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:7px 8px;border:0;border-radius:10px;background:none;color:var(--text);font:600 14px Inter,system-ui,sans-serif;text-align:left;cursor:pointer}.so-row:hover,.so-row:focus-visible{background:var(--line)}' +
    '.so-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.so-line .so-row{flex:1;width:auto;min-width:130px}' +
    '.so-av{display:inline-grid;place-items:center;width:34px;height:34px;flex:none;border-radius:50%;border:2px solid;background:var(--ink);font-size:18px}.so-big .so-av{width:68px;height:68px;font-size:36px;border-width:3px}.so-big{display:flex;gap:14px;align-items:center;border-bottom:3px solid;padding-bottom:12px}' +
    '.so-tabs{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}.so-box .so-tabs button[aria-pressed=false]{background:var(--line);color:var(--text)}.so-box .so-tabs button[aria-pressed=true]{background:#6c5ce7;color:#fff}' +
    '.so-box input,.so-box textarea,.so-box select{width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--ink);color:var(--text);font:400 14px Inter,system-ui,sans-serif}' +
    '.so-picks{display:flex;flex-wrap:wrap;gap:5px}.so-pick{border:0;border-radius:8px;padding:4px 7px;font-size:20px;background:var(--line);cursor:pointer}.so-pick[aria-pressed=true]{outline:2px solid #6c5ce7}' +
    '.so-chat{height:min(46vh,340px);overflow:auto;display:flex;flex-direction:column;gap:6px;padding:8px;background:var(--ink);border-radius:10px}' +
    '.so-msg{max-width:80%;padding:7px 11px;border-radius:12px;background:var(--line);white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;align-self:flex-start}.so-msg.mine{align-self:flex-end;background:#6c5ce7;color:#fff}' +
    'header.top .wrap{max-width:1200px}.logo{white-space:nowrap}' +
    '@media (max-width:1100px){header.top .wrap{flex-wrap:wrap;height:auto;padding-top:8px;padding-bottom:8px;gap:8px}header.top nav{order:6;width:100%;justify-content:center}#tgpSocial{order:5;width:100%}#tgpSocial input{width:auto;flex:1;min-width:0}}' });

  var search, results, friendsBtn, overlay, box;

  function open(nodes) { overlay.hidden = false; box.replaceChildren.apply(box, nodes.filter(Boolean)); }
  function close() {
    viewSeq++; chatWith = null; overlay.hidden = true;
    if (location.hash.indexOf('#u/') === 0) history.replaceState(null, '', location.pathname + location.search);
  }
  function closeBtn() { return el('button', { type: 'button', class: 'so-sec', text: 'Cerrar', onclick: close }); }
  function fail(e) { console.error('TGP social', e); open([el('p', { text: 'No se pudo completar. Probá de nuevo en un momento.' }), closeBtn()]); }
  function guard(fn) { return function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); Promise.resolve(fn(ev)).catch(fail); }; }
  function row(p, fn, extra) {
    return el('button', { type: 'button', class: 'so-row', onclick: guard(fn || function () { visit(p.username); }) },
      [av(p), el('span', { text: p.username }), extra]);
  }
  function badge(n) { return n ? el('span', { class: 'so-n', text: String(n) }) : null; }

  async function findUsers(text) {
    var clean = text.trim().replace(/[^A-Za-z0-9_ñÑ]/g, '').replace(/_/g, '\\_');
    if (!clean) return [];
    return q(await sb.from('profiles').select(COLS).ilike('username', '%' + clean + '%').order('username').limit(12));
  }
  function searchBox(input, out) {
    var timer;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      var seq = ++searchSeq;
      timer = setTimeout(async function () {
        try {
          var found = await findUsers(input.value);
          if (seq !== searchSeq) return;
          out.hidden = !input.value.trim();
          out.replaceChildren.apply(out, found.length ? found.map(function (p) {
            return row(p, function () { out.hidden = true; input.value = ''; return visit(p.username); });
          }) : [el('p', { class: 'so-mute', text: 'No hay usuarios con ese nombre.' })]);
        } catch (e) { console.error('TGP social', e); }
      }, 250);
    });
  }

  /* ---------- amistades ---------- */
  function relWith(id) { return rels.find(function (r) { return r.requester === id || r.addressee === id; }); }
  function other(r) { return r.requester === me ? r.to : r.from; }
  function incoming() { return rels.filter(function (r) { return r.status === 'pending' && r.addressee === me; }); }
  function totalUnread() { return Object.keys(unread).reduce(function (n, k) { return n + unread[k]; }, 0); }
  async function refresh() {
    var uid = me;
    if (!uid) { rels = []; unread = {}; paint(); return; }
    var fr = q(await sb.from('friendships').select('requester,addressee,status,from:profiles!friendships_requester_fkey(' + COLS + '),to:profiles!friendships_addressee_fkey(' + COLS + ')'));
    var ms = q(await sb.from('messages').select('sender').eq('recipient', uid).is('read_at', null).limit(500));
    if (uid !== me) return;
    rels = fr; unread = {};
    ms.forEach(function (m) { unread[m.sender] = (unread[m.sender] || 0) + 1; });
    paint();
  }
  function paint() {
    friendsBtn.hidden = !me;
    friendsBtn.replaceChildren(document.createTextNode('👥 Amigos'));
    var n = incoming().length + totalUnread();
    if (n) friendsBtn.appendChild(badge(n));
  }
  async function ask(id) {
    var r = await sb.from('friendships').insert({ requester: me, addressee: id });
    if (r.error && r.error.code !== '23505') throw r.error; // 23505: ya había una solicitud entre los dos
  }
  async function accept(r) { q(await sb.from('friendships').update({ status: 'accepted' }).eq('requester', r.requester).eq('addressee', me)); }
  async function remove(r) { q(await sb.from('friendships').delete().eq('requester', r.requester).eq('addressee', r.addressee)); }
  function relButtons(p, again) {
    if (!me) return [el('button', { type: 'button', text: 'Ingresá para agregar', onclick: function () { close(); T.openLogin(); } })];
    if (p.id === me) return [];
    var r = relWith(p.id);
    var act = function (label, fn, sec) {
      return el('button', { type: 'button', class: sec ? 'so-sec' : '', text: label, onclick: guard(async function (ev) {
        ev.target.disabled = true; await fn(); await refresh(); await again();
      }) });
    };
    if (!r) return [act('Enviar solicitud de amistad', function () { return ask(p.id); })];
    if (r.status === 'accepted') return [
      el('button', { type: 'button', text: 'Enviar mensaje', onclick: guard(function () { return chat(p); }) }),
      act('Quitar de amigos', function () { return remove(r); }, true)];
    if (r.requester === me) return [act('Cancelar solicitud', function () { return remove(r); }, true)];
    return [act('Aceptar solicitud', function () { return accept(r); }), act('Rechazar', function () { return remove(r); }, true)];
  }

  /* ---------- perfil ---------- */
  async function visit(username) {
    var seq = ++viewSeq; chatWith = null;
    open([el('p', { text: 'Cargando…' })]);
    var p = q(await sb.from('profiles').select(COLS).eq('username', username).maybeSingle());
    if (seq !== viewSeq) return;
    if (!p) return open([el('p', { text: 'Ese usuario no existe.' }), closeBtn()]);
    history.replaceState(null, '', '#u/' + encodeURIComponent(p.username));
    var sc = q(await sb.from('scores').select('game,mode,score').eq('user_id', p.id).order('score', { ascending: false }).limit(1000));
    if (me) await refresh();
    if (seq !== viewSeq) return;
    var best = {};
    sc.forEach(function (s) { if (!(s.game in best)) best[s.game] = s.score; });
    var head = el('div', { class: 'so-big' }, [av(p), el('div', {}, [el('h2', { text: p.username }),
      el('div', { class: 'so-mute', text: 'En el sitio desde ' + new Date(p.created_at).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }) })])]);
    head.style.borderColor = color(p);
    open([head,
      p.bio ? el('p', { text: p.bio }) : null,
      p.fav_game ? el('p', { class: 'so-mute', text: 'Juego favorito: ' + gameName(p.fav_game) }) : null,
      el('h3', { text: 'Mejores puntajes' }),
      Object.keys(best).length ? el('div', {}, Object.keys(best).map(function (g) {
        return el('p', { text: gameName(g) + ': ' + Number(best[g]).toLocaleString('es-AR') });
      })) : el('p', { class: 'so-mute', text: 'Todavía no hay puntajes.' }),
      el('div', {}, relButtons(p, function () { return visit(p.username); }).concat([
        p.id === me ? el('button', { type: 'button', text: 'Editar perfil', onclick: guard(function () { edit(p); }) }) : null,
        closeBtn()].filter(Boolean)))]);
  }

  function picks(values, current, set) {
    var wrap = el('div', { class: 'so-picks' }, values.map(function (v) {
      return el('button', { type: 'button', class: 'so-pick', text: v, 'aria-pressed': String(v === current), onclick: function () {
        set(v); wrap.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === v)); });
      } });
    }));
    return wrap;
  }
  function edit(p) {
    viewSeq++;
    var avatar = p.avatar;
    var bio = el('textarea', { maxlength: '300', rows: '3' }); bio.value = p.bio;
    var col = el('input', { type: 'color' }); col.value = color(p);
    var fav = el('select', {}, [el('option', { value: '', text: 'Ninguno' })].concat(games.map(function (g) { return el('option', { value: g.id, text: g.nombre }); })));
    fav.value = p.fav_game;
    var msg = el('p', { class: 'so-mute' });
    open([el('h2', { text: 'Editar perfil' }),
      el('h3', { text: 'Avatar' }), picks(AVATARS, avatar, function (v) { avatar = v; }),
      el('h3', { text: 'Sobre vos (se ve en tu perfil público)' }), bio,
      el('h3', { text: 'Color' }), col,
      el('h3', { text: 'Juego favorito' }), fav, msg,
      el('button', { type: 'button', text: 'Guardar', onclick: async function () {
        var r = await sb.from('profiles').update({ avatar: avatar, bio: bio.value.trim(), color: col.value, fav_game: fav.value }).eq('id', me);
        if (r.error) { msg.textContent = 'No se pudo guardar. Probá de nuevo.'; return; }
        await T.reloadProfile();
        visit(p.username).catch(fail);
      } }),
      el('button', { type: 'button', class: 'so-sec', text: 'Cancelar', onclick: guard(function () { return visit(p.username); }) })]);
  }

  /* ---------- menú de amigos y mensajes ---------- */
  async function menu(which) {
    var seq = ++viewSeq; chatWith = null; tab = which || tab;
    await refresh();
    if (seq !== viewSeq || !me) return;
    var friends = rels.filter(function (r) { return r.status === 'accepted'; });
    var sent = rels.filter(function (r) { return r.status === 'pending' && r.requester === me; });
    var tabs = el('div', { class: 'so-tabs' }, [['amigos', 'Amigos', 0], ['solicitudes', 'Solicitudes', incoming().length], ['mensajes', 'Mensajes', totalUnread()], ['agregar', 'Agregar', 0]].map(function (t) {
      return el('button', { type: 'button', 'aria-pressed': String(tab === t[0]), onclick: guard(function () { return menu(t[0]); }) }, [el('span', { text: t[1] }), badge(t[2])]);
    }));
    var body = el('div');
    var empty = function (t) { body.appendChild(el('p', { class: 'so-mute', text: t })); };
    var again = function () { return menu(); };
    if (tab === 'amigos') {
      friends.forEach(function (r) { var p = other(r); body.appendChild(el('div', { class: 'so-line' }, [row(p), el('button', { type: 'button', text: 'Mensaje', onclick: guard(function () { return chat(p); }) })])); });
      if (!friends.length) empty('Todavía no tenés amigos. Buscá gente en «Agregar».');
    } else if (tab === 'solicitudes') {
      incoming().forEach(function (r) { body.appendChild(el('div', { class: 'so-line' }, [row(r.from)].concat(relButtons(r.from, again)))); });
      if (!incoming().length) empty('No tenés solicitudes nuevas.');
      if (sent.length) body.appendChild(el('h3', { text: 'Enviadas' }));
      sent.forEach(function (r) { body.appendChild(el('div', { class: 'so-line' }, [row(r.to)].concat(relButtons(r.to, again)))); });
    } else if (tab === 'mensajes') {
      var recent = q(await sb.from('messages').select('sender,recipient,body').order('id', { ascending: false }).limit(200));
      if (seq !== viewSeq) return;
      var seen = {};
      recent.forEach(function (m) {
        var id = m.sender === me ? m.recipient : m.sender, r = relWith(id);
        if (seen[id] || !r || r.status !== 'accepted') return;
        seen[id] = true;
        var p = other(r), preview = (m.sender === me ? 'Vos: ' : '') + m.body.slice(0, 40);
        body.appendChild(row(p, function () { return chat(p); }, el('span', { class: 'so-mute', text: preview }, [badge(0)])));
        if (unread[id]) body.lastChild.appendChild(badge(unread[id]));
      });
      if (!Object.keys(seen).length) empty('No hay conversaciones. Escribile a alguien desde «Amigos».');
    } else {
      var input = el('input', { type: 'search', placeholder: 'Nombre de usuario', 'aria-label': 'Buscar usuarios para agregar' }), out = el('div');
      searchBox(input, out); body.appendChild(input); body.appendChild(out);
    }
    open([el('h2', { text: 'Amigos' }), tabs, body, closeBtn()]);
  }

  var painted = 0;
  async function loadChat(p, list) {
    var f = 'and(sender.eq.' + me + ',recipient.eq.' + p.id + '),and(sender.eq.' + p.id + ',recipient.eq.' + me + ')';
    var ms = q(await sb.from('messages').select('id,sender,body,created_at,read_at').or(f).order('id', { ascending: false }).limit(100)).reverse();
    if (chatWith !== p.id) return;
    var last = ms.length ? ms[ms.length - 1].id : 0;
    if (last !== painted || !list.childElementCount) {
      painted = last;
      list.replaceChildren.apply(list, ms.length ? ms.map(function (m) {
        return el('div', { class: 'so-msg' + (m.sender === me ? ' mine' : ''), text: m.body, title: new Date(m.created_at).toLocaleString('es-AR') });
      }) : [el('p', { class: 'so-mute', text: 'Todavía no hay mensajes.' })]);
      list.scrollTop = list.scrollHeight;
    }
    if (unread[p.id] || ms.some(function (m) { return m.sender === p.id && !m.read_at; })) {
      q(await sb.from('messages').update({ read_at: new Date().toISOString() }).eq('recipient', me).eq('sender', p.id).is('read_at', null));
      delete unread[p.id]; paint();
    }
  }
  var currentList = null, currentPeer = null;
  async function chat(p) {
    viewSeq++; chatWith = p.id; painted = 0; currentPeer = p;
    var list = currentList = el('div', { class: 'so-chat', 'aria-live': 'polite' });
    var input = el('input', { type: 'text', maxlength: '1000', placeholder: 'Escribí un mensaje', 'aria-label': 'Mensaje' });
    var msg = el('p', { class: 'so-mute' });
    var form = el('form', { onsubmit: async function (ev) {
      ev.preventDefault();
      var text = input.value.trim(); if (!text) return;
      input.value = ''; msg.textContent = '';
      var r = await sb.from('messages').insert({ sender: me, recipient: p.id, body: text });
      if (r.error) { input.value = text; msg.textContent = 'No se envió. Solo se puede escribir a amigos.'; return; }
      loadChat(p, list).catch(function (e) { console.error('TGP social', e); });
    } }, [input, el('button', { type: 'submit', text: 'Enviar' })]);
    open([el('h2', { text: p.avatar + ' ' + p.username }), list, msg, form,
      el('button', { type: 'button', class: 'so-sec', text: 'Volver', onclick: guard(function () { return menu('mensajes'); }) }), closeBtn()]);
    await loadChat(p, list);
    input.focus();
  }

  function fromHash() {
    var m = location.hash.match(/^#u\/([^/]+)$/);
    if (m) visit(decodeURIComponent(m[1])).catch(fail);
  }

  async function start() {
    await T.ready;
    sb = T.sb;
    if (!sb) return;
    // Sin social.sql las columnas no existen: no se muestra nada.
    if ((await sb.from('profiles').select('bio').limit(1)).error) return;
    try { games = await (await fetch('juegos.json')).json(); } catch (e) { games = []; }

    document.head.appendChild(style);
    search = el('input', { type: 'search', placeholder: 'Buscar usuarios', 'aria-label': 'Buscar usuarios' });
    results = el('div', { class: 'so-res', hidden: '' });
    friendsBtn = el('button', { type: 'button', class: 'so-fb', hidden: '', onclick: guard(function () { return menu('amigos'); }) });
    slot.append(search, friendsBtn, results);
    searchBox(search, results);
    box = el('div', { class: 'so-box', role: 'dialog', 'aria-modal': 'true' });
    overlay = el('div', { class: 'so-ov', hidden: '' }, [box]);
    overlay.onclick = function (e) { if (e.target === overlay) close(); };
    document.body.appendChild(overlay);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !overlay.hidden) close(); });
    document.addEventListener('click', function (e) { if (!slot.contains(e.target)) results.hidden = true; });

    var onUser = function (user) {
      var id = user ? user.id : null;
      if (id === me) return;
      me = id; rels = []; unread = {}; paint();
      if (chatWith) close();
      refresh().catch(function (e) { console.error('TGP social', e); });
    };
    T.onChange(onUser); onUser(T.user);
    window.TGPSocial = { visit: function (u) { visit(u).catch(fail); } };
    window.addEventListener('hashchange', fromHash);
    fromHash();

    var ticks = 0;
    setInterval(function () {
      if (!me || document.hidden) return;
      var log = function (e) { console.error('TGP social', e); };
      if (chatWith && currentPeer) loadChat(currentPeer, currentList).catch(log);
      if (++ticks % 4 === 0) refresh().catch(log);
    }, 5000);
  }
  start().catch(function (e) { console.error('TGP social', e); });
})();
