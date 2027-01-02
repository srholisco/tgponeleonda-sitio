/* RADIO TGP: botones "me gusta", "suscribirse" y "compartir" del tema que está sonando. Los usan la portada y los juegos.
   Actúan acá mismo con la cuenta de YouTube de la persona, sin abrir YouTube: hace falta youtubeClientId en tgp-config.js
   (ID de cliente OAuth de Google, es público). Si no inició sesión, el primer toque se lo ofrece en la ventanita de Google.
   El permiso vive solo en la memoria de la página (un juego abierto en la portada usa el mismo, para no pedirlo dos veces).
   Uso: TGPRadioLike.init(caja, avisos) con avisos = elemento o función(texto); TGPRadioLike.tema(tema) al cambiar de tema. */
(function () {
  'use strict';
  var ID = (window.TGP_CONFIG || {}).youtubeClientId || '', API = 'https://www.googleapis.com/youtube/v3/';
  var bl, bs, aviso, bc, t = null, gsi = null, ocupado = false;
  var C = window; try { if (parent !== window && parent.document && parent.TGPRadioLike) C = parent; } catch (e) {}
  C = C.__tgpYT = C.__tgpYT || { tok: '', vence: 0, subs: {}, likes: {} };
  var URL_RADIO = 'https://tgponeleonda.neocities.org/#radio';
  var FLECHA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="19" r="2.500"/><path d="M8.200 10.700l7.600-4.400M8.200 13.300l7.600 4.400"/></svg>';
  var PULGAR = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4v-9zM7 11l4-7c1.600 0 2.500 1.200 2.200 2.800L12.600 10H18a2 2 0 0 1 2 2.400l-1.200 6A2 2 0 0 1 16.800 20H7"/></svg>';
  function google() {
    return gsi || (gsi = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok;
      s.onerror = function () { gsi = null; no(new Error('google')); }; document.head.appendChild(s);
    }));
  }
  function activa() { return C.tok && Date.now() < C.vence; }
  function entrar() {
    if (activa()) return Promise.resolve();
    return google().then(function () {
      return new Promise(function (ok, no) {
        var cli = window.google.accounts.oauth2.initTokenClient({ client_id: ID, scope: 'https://www.googleapis.com/auth/youtube.force-ssl', callback: function (r) {
          if (r.error || !r.access_token) return no(new Error('cancelado'));
          C.subs = {}; C.likes = {}; C.tok = r.access_token; C.vence = Date.now() + (r.expires_in - 60) * 1000; ok();
        }, error_callback: function (e) { no(new Error(e && e.type === 'popup_failed_to_open' ? 'bloqueado' : 'cancelado')); } });
        cli.requestAccessToken({ prompt: '' });
      });
    });
  }
  function api(metodo, ruta, cuerpo) {
    return fetch(API + ruta, { method: metodo, headers: Object.assign({ Authorization: 'Bearer ' + C.tok }, cuerpo ? { 'Content-Type': 'application/json' } : {}), body: cuerpo && JSON.stringify(cuerpo) }).then(function (r) {
      if (r.status === 401) C.tok = '';
      return r.status === 204 ? null : r.json().then(function (j) { if (!r.ok) throw new Error(((j.error || {}).errors || [{}])[0].reason || r.status); return j; });
    });
  }
  function leer(x) { // cómo está este tema en la cuenta de la persona
    return Promise.all([
      x.yt in C.likes ? 0 : api('GET', 'videos/getRating?id=' + x.yt).then(function (j) { C.likes[x.yt] = j.items[0].rating === 'like'; }),
      x.ch in C.subs ? 0 : api('GET', 'subscriptions?part=id&mine=true&forChannelId=' + x.ch).then(function (j) { C.subs[x.ch] = j.items.length ? j.items[0].id : ''; })
    ]).then(pintar);
  }
  function pintar() {
    bl.hidden = !ID || !t || !t.yt; bs.hidden = bl.hidden || !t.ch; if (bl.hidden) return;
    var l = !!C.likes[t.yt], s = !!C.subs[t.ch], quien = t.can || t.a;
    bl.setAttribute('aria-pressed', l); bs.setAttribute('aria-pressed', s); bs.textContent = s ? 'Suscripto' : 'Suscribirse';
    bl.title = (l ? 'Sacar el me gusta a ' : 'Me gusta en YouTube: ') + t.t; bs.title = (s ? 'Cancelar la suscripción a ' : 'Suscribirse a ') + quien + ' en YouTube';
  }
  function decir(s) {
    if (typeof aviso === 'function') { if (s) aviso(s); return; }
    aviso.textContent = s; clearTimeout(decir.t); if (s) decir.t = setTimeout(function () { aviso.textContent = ''; }, 9000);
  }
  function tocar(que) {
    var x = t; if (!x || ocupado) return;
    var nueva = !activa(); ocupado = true; decir(nueva ? 'Iniciá sesión con tu cuenta de YouTube…' : '');
    entrar().then(function () { return leer(x); }).then(function () {
      if (que === 'like') {
        var si = nueva || !C.likes[x.yt]; if (si && C.likes[x.yt]) return 'Ya te gustaba este tema.';
        return api('POST', 'videos/rate?id=' + x.yt + '&rating=' + (si ? 'like' : 'none')).then(function () { C.likes[x.yt] = si; return si ? 'Le diste me gusta a ' + x.t + '.' : 'Sacaste el me gusta.'; });
      }
      var s = C.subs[x.ch], n = x.can || x.a;
      if (s && nueva) return 'Ya seguías a ' + n + '.';
      if (s) return api('DELETE', 'subscriptions?id=' + encodeURIComponent(s)).then(function () { C.subs[x.ch] = ''; return 'Cancelaste la suscripción a ' + n + '.'; });
      return api('POST', 'subscriptions?part=snippet', { snippet: { resourceId: { kind: 'youtube#channel', channelId: x.ch } } }).then(function (j) { C.subs[x.ch] = j.id; return 'Te suscribiste a ' + n + '.'; });
    }).then(decir, function (e) {
      decir({ cancelado: 'No se inició sesión.', bloqueado: 'El navegador frenó el inicio de sesión. Tocá de nuevo.', google: 'No se pudo conectar con Google. Probá de nuevo.', quotaExceeded: 'YouTube no acepta más por hoy. Probá mañana.' }[e.message] || 'YouTube no respondió bien. Probá de nuevo.');
    }).then(function () { ocupado = false; pintar(); });
  }
  function copiar() {
    var viejo = function () { // navegadores sin portapapeles moderno
      var i = document.createElement('textarea'); i.value = URL_RADIO; i.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(i); i.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} i.remove(); return ok ? Promise.resolve() : Promise.reject();
    };
    (navigator.clipboard ? navigator.clipboard.writeText(URL_RADIO).catch(viejo) : viejo()).then(function () { decir('Copiaste el link de la radio. Pegalo donde quieras.'); }, function () { decir('El link de la radio es ' + URL_RADIO); });
  }
  function compartir() { // en el celu, el menú de compartir del sistema; en la compu se copia el link
    if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ title: 'RADIO TGP', text: t ? 'Escuchá RADIO TGP. Ahora suena: ' + t.t + ' · ' + t.a : 'Escuchá RADIO TGP', url: URL_RADIO }).catch(function (e) { if (e.name !== 'AbortError') copiar(); });
    else copiar();
  }
  window.TGPRadioLike = {
    init: function (caja, avisos) {
      aviso = avisos; bl = document.createElement('button'); bs = document.createElement('button'); bc = document.createElement('button'); bl.type = bs.type = bc.type = 'button'; bl.hidden = bs.hidden = true;
      bl.innerHTML = PULGAR + '<span>Me gusta</span>'; bc.innerHTML = FLECHA + '<span>Compartir</span>'; bc.title = 'Compartir el link de la radio'; bl.setAttribute('aria-label', 'Me gusta'); bc.setAttribute('aria-label', 'Compartir'); caja.append(bl, bs, bc);
      bl.onclick = function () { tocar('like'); }; bs.onclick = function () { tocar('sub'); }; bc.onclick = compartir;
      if (ID) caja.addEventListener('pointerenter', function () { google().catch(function () {}); });
    },
    tema: function (x) { if (x === t) return; t = x; pintar(); if (activa() && x.yt) leer(x).catch(function () {}); }
  };
})();
