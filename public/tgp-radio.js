/* RADIO TGP: una sola emisión para todo el mundo, sin servidor.
   La lista (radio.json) y la hora alcanzan para saber qué tema suena y en qué segundo va: cada vuelta
   mezcla los temas con una semilla fija, así que todas las personas calculan exactamente lo mismo.
   El audio sale de los reproductores oficiales de YouTube, SoundCloud o Spotify (en ese orden).
   Uso (la portada y, más adelante, los juegos):
     TGPRadio.init({box:elemento, url:'radio.json', onChange:fn}); TGPRadio.play(); TGPRadio.stop();
     TGPRadio.volume(0..100); TGPRadio.now() -> {track,pos,next:[...],prev} */
(function () {
  'use strict';
  var PAUSA = 1;            // segundos entre tema y tema
  var DERIVA = 3;           // desfase tolerado antes de reacomodar
  var S = { on: false, lista: null, total: 0, offset: 0, vol: 80, clave: '', fuente: '', box: null, url: 'radio.json', cb: null, estado: 'off' };
  var ordenes = {}, pl = null, timer = 0, ultSeek = 0, carga = 0, turno = 0, libs = {};
  try { var g = localStorage.getItem('tgp-radio-vol'); if (g !== null && g >= 0 && g <= 100) S.vol = +g; } catch (e) {}

  /* ---------- programación ---------- */
  function azar(n) { var a = (n * 2654435761 + 1013904223) >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function dueno(t) { return String(t.a).split(',')[0].trim().toLowerCase(); }
  function orden(n) {
    if (ordenes[n]) return ordenes[n];
    var r = azar(n), a = S.lista.slice(), i, j, x, out = [];
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); x = a[i]; a[i] = a[j]; a[j] = x; }
    while (a.length) { // evita dos seguidos del mismo artista, si se puede
      j = 0;
      if (out.length) { var u = dueno(out[out.length - 1]); for (i = 0; i < a.length; i++) if (dueno(a[i]) !== u) { j = i; break; } }
      out.push(a.splice(j, 1)[0]);
    }
    var ks = Object.keys(ordenes); if (ks.length > 4) delete ordenes[ks[0]];
    return (ordenes[n] = out);
  }
  function hora() { return Date.now() + S.offset; }
  function now(t) {
    if (!S.lista || !S.lista.length) return null;
    var s = ((t || hora()) - S.epoch) / 1000, n = Math.floor(s / S.total), p = s - n * S.total, o = orden(n), i = 0;
    while (i < o.length - 1 && p >= o[i].d + PAUSA) { p -= o[i].d + PAUSA; i++; }
    var next = [], k = i, m = n, l = o;
    while (next.length < 3) { k++; if (k >= l.length) { m++; l = orden(m); k = 0; } next.push(l[k]); }
    return { track: o[i], pos: Math.min(p, o[i].d), next: next, prev: i ? o[i - 1] : orden(n - 1)[o.length - 1], key: n + ':' + i + ':' + o[i].id };
  }

  /* ---------- hora y lista ---------- */
  // La hora del aparato puede estar corrida: se corrige con la que informa el propio sitio.
  function ajustarHora() {
    var a = Date.now();
    return fetch(S.url + '?h=' + a, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      var b = Date.now(), d = Date.parse(r.headers.get('date')); if (!d || b - a > 4000) return;
      var o = d + 500 + (+r.headers.get('age') || 0) * 1000 - (a + b) / 2;
      S.offset = Math.abs(o) > 1500 ? o : 0;
    }).catch(function () {});
  }
  function cargar() {
    return fetch(S.url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      var l = j.temas.filter(function (t) { return t.d > 0 && (t.yt || t.sc || t.sp); });
      if (JSON.stringify(l) === JSON.stringify(S.lista)) return;
      ordenes = {}; S.epoch = Date.parse(j.inicio); S.lista = l;
      S.total = l.reduce(function (s, t) { return s + t.d + PAUSA; }, 0);
    });
  }

  /* ---------- reproductores ---------- */
  function script(src) { return libs[src] || (libs[src] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = function () { delete libs[src]; no(new Error('no cargó ' + src)); }; document.head.appendChild(s); })); }
  function hueco() { S.box.innerHTML = '<div></div>'; return S.box.firstChild; }
  function marco(src) { var f = document.createElement('iframe'); f.src = src; f.allow = 'autoplay; encrypted-media'; f.title = 'Reproductor de RADIO TGP'; f.width = '100%'; f.height = '100%'; S.box.innerHTML = ''; S.box.appendChild(f); return f; }
  var TIPOS = {
    yt: function () {
      return script('https://www.youtube.com/iframe_api').then(function () {
        return new Promise(function (ok) { (function ver() { window.YT && YT.Player ? ok() : setTimeout(ver, 60); })(); });
      }).then(function () {
        return new Promise(function (ok, no) {
          var o = { tipo: 'yt' }, p = new YT.Player(hueco(), { width: '100%', height: '100%', playerVars: { autoplay: 1, playsinline: 1, rel: 0, disablekb: 1, origin: location.origin }, events: {
            onReady: function () { p.setVolume(S.vol); ok(o); },
            onStateChange: function (e) { o.suena = e.data === 1; if (e.data === 1) estado('on'); else if (e.data === 2 && S.on) estado('pausa'); },
            onError: function () { o.fallo && o.fallo(); } } });
          o.load = function (t, s) { p.loadVideoById({ videoId: t.yt, startSeconds: s }); };
          o.pos = function () { return p.getCurrentTime(); };
          o.dur = function () { return p.getDuration(); };
          o.seek = function (s) { p.seekTo(s, true); };
          o.vol = function (v) { p.setVolume(v); };
          o.fin = function () { try { p.destroy(); } catch (e) {} };
          setTimeout(function () { no(new Error('YouTube no respondió')); }, 12000);
        });
      });
    },
    sc: function (t) {
      return script('https://w.soundcloud.com/player/api.js').then(function () {
        return new Promise(function (ok, no) {
          var o = { tipo: 'sc', p: 0 }, ya = false, listo = false, w = SC.Widget(marco('https://w.soundcloud.com/player/?url=' + encodeURIComponent(t.sc) + '&auto_play=false&visual=true')), E = SC.Widget.Events;
          w.bind(E.READY, function () { listo = true; w.setVolume(S.vol); if (!ya) { ya = true; ok(o); } });
          w.bind(E.PLAY, function () { o.suena = true; estado('on'); });
          w.bind(E.PAUSE, function () { o.suena = false; if (S.on) estado('pausa'); });
          w.bind(E.PLAY_PROGRESS, function (e) { o.p = e.currentPosition / 1000; });
          w.bind(E.ERROR, function () { o.fallo && o.fallo(); });
          var act = t.sc;
          o.load = function (x, s) { o.suena = false; var ir = function () { w.play(); setTimeout(function () { w.seekTo(Math.max(0, s + .4) * 1000); w.setVolume(S.mudo ? 0 : S.vol); }, 400); }; if (x.sc === act && listo) ir(); else { act = x.sc; w.load(x.sc, { auto_play: false, visual: true, callback: ir }); } };
          o.pos = function () { return o.p; }; o.seek = function (s) { w.seekTo(s * 1000); }; o.vol = function (v) { w.setVolume(v); }; o.fin = function () {};
          setTimeout(function () { no(new Error('SoundCloud no respondió')); }, 12000);
        });
      });
    },
    sp: function (t) {
      return new Promise(function (ok, no) {
        var crear = function (api) { window.__tgpSpotify = api; api.createController(hueco(), { uri: 'spotify:track:' + t.sp, width: '100%', height: '100%' }, function (c) {
          var o = { tipo: 'sp', p: 0, d: 0 };
          c.addListener('playback_update', function (e) { o.p = e.data.position / 1000; o.d = e.data.duration / 1000; o.suena = !e.data.isPaused; if (o.suena) estado('on'); });
          o.load = function (x, s) { o.p = 0; c.loadUri('spotify:track:' + x.sp); c.play(); setTimeout(function () { if (o.d > 35) c.seek(Math.round(s + 1.5)); }, 1500); };
          o.pos = function () { return o.p; }; o.dur = function () { return o.d; }; o.seek = function (s) { if (o.d > 35) c.seek(Math.round(s)); }; o.vol = function () {}; o.fin = function () { try { c.destroy(); } catch (e) {} };
          c.addListener('ready', function () { ok(o); });
        }); };
        if (window.__tgpSpotify) return crear(window.__tgpSpotify);
        window.onSpotifyIframeApiReady = crear; script('https://open.spotify.com/embed/iframe-api/v1').catch(no);
        setTimeout(function () { no(new Error('Spotify no respondió')); }, 12000);
      });
    }
  };
  function estado(e) { if (S.estado !== e) { S.estado = e; avisar(); } }
  function avisar() { S.cb && S.cb(S.estado, S.fuente, now()); }
  function poner(a, fuentes) {
    var f = fuentes.shift(), mio = ++turno, t = a.track;
    if (!f) { S.fuente = ''; estado('falla'); return; }
    S.fuente = f; carga = Date.now(); estado('carga');
    var sigue = function () { if (mio === turno && S.on) poner(a, fuentes); };
    var listo = function (o) {
      if (mio !== turno || !S.on) return;
      pl = o; o.suena = false; o.fallo = sigue; if (S.mudo) o.vol(0); var n = now(); if (n.key !== a.key) { S.clave = ''; return; }
      try { o.load(n.track, n.pos); ultSeek = Date.now(); avisar(); } catch (e) { sigue(); }
    };
    if (pl && pl.tipo === f) return listo(pl);
    if (pl) { pl.fin(); pl = null; }
    TIPOS[f](t).then(listo, sigue);
  }
  function tick() {
    var n = now(); if (!n) return;
    if (S.on) {
      if (n.key !== S.clave) { S.clave = n.key; poner(n, ['yt', 'sc', 'sp'].filter(function (f) { return n.track[f]; })); }
      else if (pl && S.estado === 'carga' && Date.now() - carga > 9000) estado('toca');
      else if (pl && pl.suena && Date.now() - ultSeek > 8000) {
        var fin = pl.dur ? pl.dur() : n.track.d;
        // en medio de una publicidad la duración no coincide con la del tema: no tocar
        if (Math.abs(fin - n.track.d) < 15 && n.pos < fin - 2 && Math.abs(pl.pos() - n.pos) > DERIVA) { ultSeek = Date.now(); pl.seek(n.pos); }
      }
    }
    S.cb && S.cb(S.estado, S.fuente, n);
  }
  window.TGPRadio = {
    init: function (o) {
      S.box = o.box; S.cb = o.onChange; if (o.url) S.url = o.url;
      return Promise.all([cargar(), ajustarHora()]).then(function () {
        if (!timer) { timer = setInterval(tick, 1000); setInterval(function () { cargar().catch(function () {}); ajustarHora(); }, 6e5); }
        document.addEventListener('visibilitychange', function () { if (!document.hidden) ultSeek = 0; });
        tick();
      });
    },
    play: function () { if (S.on || !S.lista) return; S.on = true; S.clave = ''; tick(); },
    stop: function () { S.on = false; turno++; S.clave = S.fuente = ''; if (pl) { pl.fin(); pl = null; } S.box.innerHTML = ''; estado('off'); },
    volume: function (v) { if (v === undefined) return S.vol; S.vol = v; if (pl) pl.vol(v); try { localStorage.setItem('tgp-radio-vol', v); } catch (e) {} },
    mute: function (v) { S.mudo = v; if (pl) pl.vol(v ? 0 : S.vol); },
    now: now, list: function () { return S.lista || []; }, playing: function () { return S.on; }
  };
})();
