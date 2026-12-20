/* TGPONELE ONDA · cuentas compartidas entre juegos.
   Uso en un juego:  <script src="../tgp-config.js"></script><script src="../tgp-cuentas.js"></script>
   API (window.TGP):
     TGP.ready            -> Promise; resuelve cuando se conoce la sesión
     TGP.enabled          -> true si hay Supabase configurado
     TGP.user / TGP.profile  (null si no hay sesión)
     TGP.onChange(fn)     -> fn(user, profile) cuando cambia la sesión
     TGP.openLogin()      -> abre el panel de cuenta
     TGP.submitScore(game, mode, score, extra) -> Promise<bool>
     TGP.topScores(game, mode, n=10)           -> Promise<[{username,avatar,score,extra}]>
     TGP.saveGame(game, data) / TGP.loadGame(game)
   Si la página que contiene el juego (iframe) también carga este script, el botón de cuenta se muestra solo allí.
   Sin cuenta o sin configuración, todo es inofensivo (no hace nada). */
(function () {
  'use strict';
  var cfg = window.TGP_CONFIG || {};
  var listeners = [];
  var T = window.TGP = {
    enabled: !!(cfg.url && cfg.anonKey), user: null, profile: null,
    onChange: function (f) { listeners.push(f); },
    openLogin: function () {}, 
    submitScore: function () { return Promise.resolve(false); },
    topScores: function () { return Promise.resolve([]); },
    saveGame: function () { return Promise.resolve(false); },
    loadGame: function () { return Promise.resolve(null); },
    sync: function () { return function () { return Promise.resolve(); }; }
  };
  if (!T.enabled) { T.ready = Promise.resolve(); return; }

  var AVATARS = ['🎮', '🐱', '🐸', '🦊', '🐙', '👾', '🍕', '🚀', '🌙', '⚡', '🍄', '🎲'];
  var sb = null;
  function loadLib() {
    return new Promise(function (ok, no) {
      if (window.supabase) return ok();
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
      s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
  }
  function emit() { listeners.forEach(function (f) { try { f(T.user, T.profile); } catch (e) {} }); render(); }
  async function loadProfile() {
    T.profile = null;
    if (!T.user) return;
    var r = await sb.from('profiles').select('username,avatar').eq('id', T.user.id).maybeSingle();
    T.profile = r.data || null;
  }

  T.ready = loadLib().then(async function () {
    // misma clave de sesión en todos los juegos: comparten origen y localStorage
    sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { storageKey: 'tgp.auth', persistSession: true, autoRefreshToken: true } });
    T.sb = sb;
    T.reloadProfile = async function () { await loadProfile(); emit(); };
    var s = (await sb.auth.getSession()).data.session;
    T.user = s ? s.user : null; await loadProfile();
    sb.auth.onAuthStateChange(function (ev, ses) {
      // setTimeout: supabase-js se traba si se consulta la base dentro de este callback.
      setTimeout(async function () {
        T.user = ses ? ses.user : null; await loadProfile();
        if (ev === 'PASSWORD_RECOVERY') mode = 'newpass';
        emit();
        if (ev === 'PASSWORD_RECOVERY') T.openLogin();
      }, 0);
    });
    emit();
  }).catch(function (e) { console.error('TGP', e); T.enabled = false; });

  T.submitScore = async function (game, mode, score, extra) {
    await T.ready; if (!sb || !T.user || !T.profile) return false;
    var r = await sb.from('scores').insert({ user_id: T.user.id, game: game, mode: mode || '', score: Math.floor(score), extra: extra || {} });
    return !r.error;
  };
  T.topScores = async function (game, mode, n) {
    await T.ready; if (!sb) return [];
    var r = await sb.from('scores').select('score,extra,profiles(username,avatar)')
      .eq('game', game).eq('mode', mode || '').order('score', { ascending: false }).limit(n || 10);
    return (r.data || []).map(function (x) {
      return { username: x.profiles ? x.profiles.username : '?', avatar: x.profiles ? x.profiles.avatar : '', score: x.score, extra: x.extra || {} };
    });
  };
  T.saveGame = async function (game, data) {
    await T.ready; if (!sb || !T.user) return false;
    var r = await sb.from('saves').upsert({ user_id: T.user.id, game: game, data: data, updated_at: new Date().toISOString() });
    return !r.error;
  };
  T.loadGame = async function (game) {
    await T.ready; if (!sb || !T.user) return null;
    var r = await sb.from('saves').select('data').eq('user_id', T.user.id).eq('game', game).maybeSingle();
    if (r.error) throw r.error; // que un fallo de red no se confunda con "no hay partida"
    return r.data ? r.data.data : null;
  };

  /* Partidas en la cuenta. Cada juego llama TGP.sync(id, [claves de localStorage]) ANTES de leerlas.
     - Sin sesión no hace nada.
     - Si la cuenta tiene una partida que este dispositivo no vio, gana la cuenta: lo local se copia en
       tgp.copia.<juego>.<usuario> y se recarga el juego.
     - Si no, sube los cambios locales cada 15 s y al salir de la pestaña. */
  T.sync = function (game, keys) {
    var META = 'tgp.sync.' + game, PEND = 'tgp.pendiente.' + game, busy = false;
    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
    function json(k) { try { return JSON.parse(get(k)); } catch (e) { return null; } }
    function local() { var o = {}; keys.forEach(function (k) { var v = get(k); if (v != null) o[k] = v; }); return o; }

    // Se aplica acá, con la página recién cargada, para que el juego no lo pise al cerrarse.
    var p = json(PEND);
    if (p) { keys.forEach(function (k) { set(k, p[k] == null ? null : p[k]); }); set(PEND, null); }

    function restore(values) { set(PEND, JSON.stringify(values)); location.reload(); }

    async function run() {
      if (busy || !T.user) return;
      busy = true;
      try {
        var uid = T.user.id, meta = json(META) || {}, now = local(), str = JSON.stringify(now);
        var mine = meta.uid === uid;
        if (mine && str === meta.str && meta.checked) return;
        var cloud = await T.loadGame(game);
        if (!T.user || T.user.id !== uid) return;
        if (cloud && cloud.keys && (!mine || cloud.t !== meta.t)) {
          var same = JSON.stringify(cloud.keys) === str;
          if (!same && str !== '{}') set('tgp.copia.' + game + '.' + (meta.uid || 'anonimo'), str);
          set(META, JSON.stringify({ uid: uid, t: cloud.t, str: JSON.stringify(cloud.keys), checked: true }));
          if (!same) restore(cloud.keys);
          return;
        }
        if (!cloud && meta.uid && !mine) {
          // El progreso local es de otra cuenta: no se sube a esta.
          set('tgp.copia.' + game + '.' + meta.uid, str);
          set(META, JSON.stringify({ uid: uid, str: '{}', checked: true }));
          if (str !== '{}') restore({});
          return;
        }
        if (str === '{}' || (mine && str === meta.str)) { set(META, JSON.stringify({ uid: uid, t: meta.t, str: str, checked: true })); return; }
        var t = Date.now();
        if (await T.saveGame(game, { t: t, keys: now })) set(META, JSON.stringify({ uid: uid, t: t, str: str, checked: true }));
      } catch (e) { console.error('TGP sync', e); }
      finally { busy = false; }
    }

    // Al abrir el juego o cambiar de cuenta siempre se vuelve a mirar la nube.
    var seen = null;
    T.onChange(function (user) {
      var id = user ? user.id : null;
      if (id === seen) return;
      seen = id;
      if (!id) return;
      var m = json(META); if (m) { m.checked = false; set(META, JSON.stringify(m)); }
      run();
    });
    setInterval(run, 15000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') run(); });
    return run;
  };

  /* ---------- interfaz: botón flotante + panel ---------- */
  var btn, panel;
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function css() {
    var st = el('style', {}, '#tgpBtn{position:fixed;top:8px;right:8px;z-index:99998;font:600 13px system-ui,sans-serif;padding:6px 12px;border-radius:999px;border:1px solid #fff5;background:#000a;color:#fff;cursor:pointer}' +
      '#tgpPanel{position:fixed;inset:0;z-index:99999;background:#000b;display:flex;align-items:center;justify-content:center;font:15px system-ui,sans-serif}' +
      '#tgpPanel[hidden]{display:none}#tgpBox{background:#16161d;color:#fff;border:1px solid #fff3;border-radius:14px;padding:20px;width:min(340px,92vw);max-height:90vh;overflow:auto}' +
      '#tgpBox h2{margin:0 0 12px;font-size:18px}#tgpBox label{display:block;margin:10px 0 4px;font-size:13px;opacity:.8}' +
      '#tgpBox input{width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid #fff4;background:#0c0c11;color:#fff;font-size:15px}' +
      '#tgpBox button{margin-top:12px;padding:8px 14px;border-radius:8px;border:0;background:#6c5ce7;color:#fff;font-weight:600;cursor:pointer;font-size:14px}' +
      '#tgpSlot #tgpBtn{position:static;padding:8px 12px;white-space:nowrap;max-width:160px;overflow:hidden;text-overflow:ellipsis}' +
      '#tgpBox button.sec{background:#2b2b38}#tgpBox .av{display:flex;flex-wrap:wrap;gap:6px}#tgpBox .av button{margin:0;padding:4px 8px;font-size:20px;background:#2b2b38}' +
      '#tgpBox .av button.on{outline:2px solid #6c5ce7}#tgpMsg{margin-top:10px;font-size:13px;min-height:1em;color:#ffb86b}');
    document.head.appendChild(st);
  }
  function build() {
    if (btn || !document.body) return; css();
    btn = el('button', { id: 'tgpBtn', type: 'button' }); btn.onclick = function () { if (T.user && T.menu) T.menu(); else T.openLogin(); };
    panel = el('div', { id: 'tgpPanel', hidden: '' }); panel.onclick = function (e) { if (e.target === panel) panel.hidden = true; };
    panel.appendChild(el('div', { id: 'tgpBox' }));
    // Si la página tiene <span id="tgpSlot">, el botón va ahí; si no, flota arriba a la derecha.
    var slot = document.getElementById('tgpSlot');
    if (slot) slot.appendChild(btn); else document.body.appendChild(btn);
    document.body.appendChild(panel);
    // Que escribir en el panel no dispare los controles del juego.
    panel.addEventListener('keydown', function (e) { e.stopPropagation(); });
  }
  function box() { return document.getElementById('tgpBox'); }
  function msg(t) { var m = document.getElementById('tgpMsg'); if (m) m.textContent = t || ''; }
  function render() {
    build(); if (!btn) return;
    // Dentro de un iframe del sitio, el login lo maneja la página principal (misma sesión compartida).
    var hosted = false; try { hosted = window.parent !== window && !!window.parent.TGP; } catch (e) {}
    btn.style.display = hosted ? 'none' : '';
    btn.textContent = T.user ? ((T.profile ? T.profile.avatar + ' ' + T.profile.username : 'Mi cuenta')) : 'Ingresar';
    if (!panel.hidden) T.openLogin();
  }
  function bind(id, fn) { var e = document.getElementById(id); if (e) e.onclick = fn; }
  function friendly(err) {
    var m = (err && err.message) || 'Error';
    if (/Invalid login/i.test(m)) return 'Email o contraseña incorrectos.';
    if (/already registered|duplicate|unique|Database error saving/i.test(m)) return 'Ese email o nombre de usuario ya está en uso.';
    if (/Password should/i.test(m)) return 'La contraseña tiene que tener al menos 6 caracteres.';
    if (/Email not confirmed/i.test(m)) return 'Confirmá tu email (te mandamos un link).';
    return m;
  }
  var mode = 'login', chosenAv = AVATARS[0];
  T.openLogin = function () {
    build(); panel.hidden = false; var b = box();
    if (T.user && mode === 'newpass') {
      b.innerHTML = '<h2>Nueva contraseña</h2><label>Contraseña</label><input id="tgpP" type="password" autocomplete="new-password"><div id="tgpMsg"></div><button id="tgpGo" type="button">Guardar</button> <button class="sec" id="tgpX" type="button">Cerrar</button>';
      bind('tgpX', function () { mode = 'login'; panel.hidden = true; });
      bind('tgpGo', async function () {
        var r = await sb.auth.updateUser({ password: document.getElementById('tgpP').value });
        if (r.error) return msg(friendly(r.error));
        mode = 'login'; panel.hidden = true;
      });
      return;
    }
    if (T.user) {
      b.innerHTML = '<h2>' + esc(T.profile ? T.profile.avatar + ' ' + T.profile.username : 'Mi cuenta') + '</h2><p style="opacity:.7;margin:0">' + esc(T.user.email || '') + '</p>' +
        '<label>Avatar</label><div class="av">' + AVATARS.map(function (a) { return '<button type="button" data-a="' + a + '"' + (T.profile && T.profile.avatar === a ? ' class="on"' : '') + '>' + a + '</button>'; }).join('') + '</div>' +
        '<div id="tgpMsg"></div>' + (window.TGPSocial && T.profile ? '<button id="tgpMe" type="button">Ver mi perfil</button> ' : '') + '<button class="sec" id="tgpOut" type="button">Cerrar sesión</button> <button class="sec" id="tgpX" type="button">Cerrar</button>';
      b.querySelectorAll('[data-a]').forEach(function (x) { x.onclick = async function () {
        var r = await sb.from('profiles').update({ avatar: x.dataset.a }).eq('id', T.user.id);
        if (r.error) return msg(friendly(r.error)); await loadProfile(); emit(); }; });
      bind('tgpOut', async function () { await sb.auth.signOut(); panel.hidden = true; });
      bind('tgpX', function () { panel.hidden = true; });
      bind('tgpMe', function () { panel.hidden = true; window.TGPSocial.visit(T.profile.username); });
      return;
    }
    var reg = mode === 'register';
    b.innerHTML = '<h2>' + (reg ? 'Crear cuenta' : 'Ingresar') + '</h2>' +
      (reg ? '<label>Nombre de usuario (3 a 20: letras, números, _)</label><input id="tgpU" maxlength="20" autocomplete="username"><label>Avatar</label><div class="av">' +
        AVATARS.map(function (a) { return '<button type="button" data-a="' + a + '"' + (a === chosenAv ? ' class="on"' : '') + '>' + a + '</button>'; }).join('') + '</div>' : '') +
      '<label>Email</label><input id="tgpE" type="email" autocomplete="email">' +
      (mode === 'reset' ? '' : '<label>Contraseña</label><input id="tgpP" type="password" autocomplete="' + (reg ? 'new-password' : 'current-password') + '">') +
      '<div id="tgpMsg"></div><button id="tgpGo" type="button">' + (reg ? 'Registrarme' : mode === 'reset' ? 'Mandar link' : 'Entrar') + '</button> <button class="sec" id="tgpX" type="button">Cerrar</button>' +
      '<p style="font-size:13px;margin:12px 0 0">' + (reg || mode === 'reset' ? '<a href="#" id="tgpL" style="color:#a29bfe">Ya tengo cuenta</a>' :
        '<a href="#" id="tgpR" style="color:#a29bfe">Crear cuenta</a> · <a href="#" id="tgpF" style="color:#a29bfe">Olvidé mi contraseña</a>') + '</p>';
    b.querySelectorAll('[data-a]').forEach(function (x) { x.onclick = function () { chosenAv = x.dataset.a; b.querySelectorAll('[data-a]').forEach(function (y) { y.classList.toggle('on', y === x); }); }; });
    bind('tgpX', function () { panel.hidden = true; });
    [['tgpL', 'login'], ['tgpR', 'register'], ['tgpF', 'reset']].forEach(function (p) { var a = document.getElementById(p[0]); if (a) a.onclick = function (e) { e.preventDefault(); mode = p[1]; T.openLogin(); }; });
    bind('tgpGo', async function () {
      var email = document.getElementById('tgpE').value.trim(), pass = (document.getElementById('tgpP') || {}).value, r;
      msg('…');
      if (mode === 'reset') {
        r = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/' });
        return msg(r.error ? friendly(r.error) : 'Listo: revisá tu email.');
      }
      if (reg) {
        var u = document.getElementById('tgpU').value.trim();
        if (!/^[A-Za-z0-9_ñÑ]{3,20}$/.test(u)) return msg('Usuario inválido (3 a 20: letras, números o _).');
        r = await sb.auth.signUp({ email: email, password: pass, options: { data: { username: u, avatar: chosenAv } } });
        if (r.error) return msg(friendly(r.error));
        if (!r.data.session) return msg('¡Casi! Confirmá tu email y después ingresá.');
      } else {
        r = await sb.auth.signInWithPassword({ email: email, password: pass });
        if (r.error) return msg(friendly(r.error));
      }
      panel.hidden = true;
    });
  };
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', render);
})();
