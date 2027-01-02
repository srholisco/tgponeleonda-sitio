/* RADIO TGP: botones de "me gusta" y "suscribirse" del tema que está sonando.
   Con youtubeClientId en tgp-config.js (ID de cliente OAuth de Google, es público) actúan acá mismo con la cuenta
   de YouTube de la persona; si no inició sesión, el primer toque se lo ofrece. Sin ese ID abren la página de YouTube
   (o SoundCloud) en una ventanita: usa la sesión que ya tenga ahí y, si no tiene, la ofrece la propia página. */
(function () {
  'use strict';
  var ID = (window.TGP_CONFIG || {}).youtubeClientId || '', API = 'https://www.googleapis.com/youtube/v3/';
  var bl, bs, aviso, t = null, tok = '', vence = 0, cli = null, gsi = null, subs = {}, likes = {}, ocupado = false;
  var PULGAR = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4v-9zM7 11l4-7c1.600 0 2.500 1.200 2.200 2.800L12.600 10H18a2 2 0 0 1 2 2.400l-1.200 6A2 2 0 0 1 16.800 20H7"/></svg>';
  function google() {
    return gsi || (gsi = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok;
      s.onerror = function () { gsi = null; no(new Error('google')); }; document.head.appendChild(s);
    }));
  }
  function entrar() {
    if (tok && Date.now() < vence) return Promise.resolve();
    return google().then(function () {
      return new Promise(function (ok, no) {
        cli = window.google.accounts.oauth2.initTokenClient({ client_id: ID, scope: 'https://www.googleapis.com/auth/youtube.force-ssl', callback: function (r) {
          if (r.error || !r.access_token) return no(new Error('cancelado'));
          tok = r.access_token; vence = Date.now() + (r.expires_in - 60) * 1000; ok();
        }, error_callback: function () { no(new Error('cancelado')); } });
        cli.requestAccessToken({ prompt: '' });
      });
    });
  }
  function api(metodo, ruta, cuerpo) {
    return fetch(API + ruta, { method: metodo, headers: Object.assign({ Authorization: 'Bearer ' + tok }, cuerpo ? { 'Content-Type': 'application/json' } : {}), body: cuerpo && JSON.stringify(cuerpo) }).then(function (r) {
      if (r.status === 401) tok = '';
      return r.status === 204 ? null : r.json().then(function (j) { if (!r.ok) throw new Error(((j.error || {}).errors || [{}])[0].reason || r.status); return j; });
    });
  }
  function leer(x) { // cómo está este tema en la cuenta de la persona
    return Promise.all([
      x.yt in likes ? 0 : api('GET', 'videos/getRating?id=' + x.yt).then(function (j) { likes[x.yt] = j.items[0].rating === 'like'; }),
      x.ch in subs ? 0 : api('GET', 'subscriptions?part=id&mine=true&forChannelId=' + x.ch).then(function (j) { subs[x.ch] = j.items.length ? j.items[0].id : ''; })
    ]).then(pintar);
  }
  function pintar() {
    bl.hidden = bs.hidden = !t || !(t.yt || t.sc); if (bl.hidden) return;
    var sc = !t.yt, l = !!likes[t.yt], s = !!subs[t.ch], quien = t.can || t.a, red = sc ? 'SoundCloud' : 'YouTube';
    bl.setAttribute('aria-pressed', l); bs.setAttribute('aria-pressed', s);
    bl.lastChild.textContent = 'Me gusta'; bs.textContent = sc ? 'Seguir' : s ? 'Suscripto' : 'Suscribirse';
    bl.title = 'Me gusta en ' + red + ': ' + t.t; bs.title = (sc ? 'Seguir a ' : 'Suscribirse a ') + quien + ' en ' + red;
    bs.hidden = !sc && !t.ch;
  }
  function decir(s) { aviso.textContent = s; clearTimeout(decir.t); if (s) decir.t = setTimeout(function () { aviso.textContent = ''; }, 9000); }
  function ventana(url, callar) {
    var w = window.open(url, 'tgpradio', 'popup,width=980,height=720'); if (!w) { decir('El navegador bloqueó la ventana. Permitila y probá de nuevo.'); return; }
    if (callar && TGPRadio.playing()) { // el video de la ventanita suena: se calla la radio hasta volver
      TGPRadio.mute(true); var fin = function () { clearInterval(i); window.removeEventListener('focus', fin); TGPRadio.mute(false); }, i = setInterval(function () { if (w.closed) fin(); }, 700);
      setTimeout(function () { window.addEventListener('focus', fin); }, 600);
    }
  }
  function tocar(que) {
    var x = t; if (!x || ocupado) return;
    if (!x.yt) { ventana(que === 'like' ? x.sc : x.sc.split('/').slice(0, 4).join('/'), que === 'like'); return decir(que === 'like' ? 'Tocá el corazón en SoundCloud.' : 'Tocá «Seguir» en SoundCloud.'); }
    if (!ID) {
      if (que === 'like') { ventana('https://www.youtube.com/watch?v=' + x.yt, true); return decir('Tocá el pulgar en YouTube. Si no iniciaste sesión, te la pide ahí.'); }
      ventana('https://www.youtube.com/channel/' + x.ch + '?sub_confirmation=1'); return decir('Confirmá la suscripción a ' + (x.can || x.a) + ' en YouTube. Si no iniciaste sesión, te la pide ahí.');
    }
    var nueva = !tok; ocupado = true; decir(nueva ? 'Iniciá sesión con tu cuenta de YouTube…' : '');
    entrar().then(function () { return leer(x); }).then(function () {
      if (que === 'like') {
        var si = nueva || !likes[x.yt]; if (si && likes[x.yt]) return 'Ya te gustaba este tema.';
        return api('POST', 'videos/rate?id=' + x.yt + '&rating=' + (si ? 'like' : 'none')).then(function () { likes[x.yt] = si; return si ? 'Le diste me gusta a ' + x.t + '.' : 'Sacaste el me gusta.'; });
      }
      var s = subs[x.ch], n = x.can || x.a;
      if (s && nueva) return 'Ya seguías a ' + n + '.';
      if (s) return api('DELETE', 'subscriptions?id=' + encodeURIComponent(s)).then(function () { subs[x.ch] = ''; return 'Cancelaste la suscripción a ' + n + '.'; });
      return api('POST', 'subscriptions?part=snippet', { snippet: { resourceId: { kind: 'youtube#channel', channelId: x.ch } } }).then(function (j) { subs[x.ch] = j.id; return 'Te suscribiste a ' + n + '.'; });
    }).then(decir, function (e) {
      decir(e.message === 'cancelado' ? 'No se inició sesión.' : e.message === 'quotaExceeded' ? 'YouTube no acepta más por hoy. Probá mañana.' : 'YouTube no respondió bien. Probá de nuevo.');
    }).then(function () { ocupado = false; pintar(); });
  }
  window.TGPRadioLike = {
    init: function (caja, avisos) {
      aviso = avisos; bl = document.createElement('button'); bs = document.createElement('button'); bl.type = bs.type = 'button'; bl.hidden = bs.hidden = true;
      bl.innerHTML = PULGAR + '<span>Me gusta</span>'; caja.append(bl, bs);
      bl.onclick = function () { tocar('like'); }; bs.onclick = function () { tocar('sub'); };
      if (ID) caja.addEventListener('pointerenter', function () { google().catch(function () {}); });
    },
    tema: function (x) { t = x; pintar(); if (tok && Date.now() < vence && x.yt) leer(x).catch(function () {}); }
  };
})();
