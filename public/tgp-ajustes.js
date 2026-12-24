/* TGPONELE ONDA · menú de ajustes compartido (música procedural + estética).
   Lo usan Moonbloom Merge, Cumbia Stack y Paloma Loca. No toca cuentas ni récords.
   Uso: TGPAj.init({key, canvas, presetName, preset, options, onChange, onRes}) */
(function () {
  'use strict';
  var TGPAj = window.TGPAj = { open: false };
  var cfg, S, AC = null, master, musBus, sfxBus, noiseBuf, distCurve, paused = false, timer = 0;
  var mus = { next: 0, n: 0, beats: [], prog: [0, 3, 4, 0], scale: [0, 2, 3, 5, 7, 8, 11], root: 57, mel: new Map(), comp: [], mseed: 0 };
  var panel, bMus, bSet, dot, crt;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lang() { var l = (document.documentElement.lang || 'es').slice(0, 2); return l === 'es' || l === 'pt' ? l : 'en'; }
  var TX = {
    set: { es: 'Ajustes', en: 'Settings', pt: 'Ajustes' }, close: { es: 'Cerrar', en: 'Close', pt: 'Fechar' },
    vol: { es: 'Volumen', en: 'Volume', pt: 'Volume' }, music: { es: 'Música', en: 'Music', pt: 'Música' },
    fx: { es: 'Efectos', en: 'Effects', pt: 'Efeitos' }, on: { es: 'Música activada', en: 'Music on', pt: 'Música ligada' },
    proc: { es: 'Música procedural', en: 'Procedural music', pt: 'Música procedural' },
    tempo: { es: 'Tempo (BPM)', en: 'Tempo (BPM)', pt: 'Tempo (BPM)' }, key: { es: 'Tonalidad', en: 'Key', pt: 'Tom' },
    mode: { es: 'Modo', en: 'Mode', pt: 'Modo' }, minor: { es: 'Menor', en: 'Minor', pt: 'Menor' }, major: { es: 'Mayor', en: 'Major', pt: 'Maior' },
    dens: { es: 'Complejidad', en: 'Complexity', pt: 'Complexidade' }, low: { es: 'Baja', en: 'Low', pt: 'Baixa' },
    mid: { es: 'Media', en: 'Medium', pt: 'Média' }, high: { es: 'Alta', en: 'High', pt: 'Alta' },
    vari: { es: 'Otra variación', en: 'Another variation', pt: 'Outra variação' }, preset: { es: 'PRESET', en: 'PRESET', pt: 'PRESET' },
    reset: { es: 'Restablecer música', en: 'Reset music', pt: 'Restaurar música' }, nomode: { es: 'No aplica al preset del juego', en: 'Does not apply to the game preset', pt: 'Não vale para o preset do jogo' },
    aes: { es: 'Estética', en: 'Look', pt: 'Estética' }, filter: { es: 'Filtro de color', en: 'Color filter', pt: 'Filtro de cor' },
    pixel: { es: 'Resolución', en: 'Resolution', pt: 'Resolução' }, crt: { es: 'Líneas de TV (CRT)', en: 'TV lines (CRT)', pt: 'Linhas de TV (CRT)' },
    f0: { es: 'Normal', en: 'Normal', pt: 'Normal' }, f1: { es: 'Sepia', en: 'Sepia', pt: 'Sépia' }, f2: { es: 'Blanco y negro', en: 'Black & white', pt: 'Preto e branco' },
    f3: { es: 'Contraste', en: 'High contrast', pt: 'Contraste' }, f4: { es: 'Invertido', en: 'Inverted', pt: 'Invertido' }, f5: { es: 'Tono cálido', en: 'Warm tone', pt: 'Tom quente' }, f6: { es: 'Tono frío', en: 'Cool tone', pt: 'Tom frio' },
    p0: { es: 'Nítida', en: 'Sharp', pt: 'Nítida' }, p1: { es: 'Pixelada 2×', en: 'Pixel 2×', pt: 'Pixel 2×' }, p2: { es: 'Pixelada 3×', en: 'Pixel 3×', pt: 'Pixel 3×' },
    yes: { es: 'Sí', en: 'On', pt: 'Sim' }, no: { es: 'No', en: 'Off', pt: 'Não' },
    dream: { es: 'Ensueño', en: 'Dream', pt: 'Sonho' }, defAll: { es: 'Restablecer estética', en: 'Reset look', pt: 'Restaurar estética' }
  };
  function t(k) { var o = TX[k] || {}; return o[lang()] || o.en || k; }
  function lt(o) { return typeof o === 'string' ? o : (o[lang()] || o.en || o.es || ''); }

  /* ---------- estado ---------- */
  var DEF = { mus: .7, sfx: .7, on: true, genre: 'preset', bpm: null, key: null, mode: null, dens: null, seed: 1, v: {} };
  function load() {
    S = JSON.parse(JSON.stringify(DEF));
    try { var s = JSON.parse(localStorage.getItem('tgaj_' + cfg.key)); if (s && typeof s === 'object') { for (var k in s) if (k !== 'v') S[k] = s[k]; if (s.v && typeof s.v === 'object') S.v = s.v; } } catch (e) {}
    try { if (localStorage.getItem('tg_mute') === '1') S.on = false; } catch (e) {}
  }
  function save() { try { localStorage.setItem('tgaj_' + cfg.key, JSON.stringify(S)); localStorage.setItem('tg_mute', S.on ? '0' : '1'); } catch (e) {} }
  TGPAj.get = function (id) { if (!cfg || !S) return null; var o = (cfg.options || []).filter(function (x) { return x.id === id; })[0]; return S.v[id] != null ? S.v[id] : (o ? o.def : null); };

  /* ---------- música ---------- */
  var MAJ = [0, 2, 4, 5, 7, 9, 11], NAT = [0, 2, 3, 5, 7, 8, 10], HAR = [0, 2, 3, 5, 7, 8, 11];
  var GEN = {
    tango: { n: 'Tango', bpm: 96, min: HAR, pr: { minor: [[0, 3, 4, 0], [0, 5, 3, 4]], major: [[0, 3, 4, 0], [0, 5, 1, 4]] }, grid: [0, 3, 6, 8, 11, 14] },
    rock: { n: 'Rock', bpm: 128, min: NAT, pr: { minor: [[0, 5, 2, 6], [0, 6, 5, 6]], major: [[0, 4, 5, 3], [0, 3, 4, 3]] }, grid: [0, 2, 4, 6, 8, 10, 12, 14] },
    jazz: { n: 'Jazz', bpm: 128, min: HAR, pr: { minor: [[1, 4, 0, 0], [1, 4, 0, 5]], major: [[1, 4, 0, 5], [1, 4, 0, 0]] }, grid: [0, 2, 4, 6, 8, 10, 12, 14] },
    hiphop: { n: 'Hip hop', bpm: 90, min: NAT, pr: { minor: [[0, 5, 2, 6], [0, 3, 5, 4]], major: [[0, 5, 3, 4], [0, 3, 5, 4]] }, grid: [0, 3, 6, 8, 10, 13] },
    dream: { n: 'dream', bpm: 72, min: NAT, pr: { minor: [[0, 5, 2, 6], [0, 3, 5, 4]], major: [[0, 4, 5, 3], [0, 3, 1, 4]] }, grid: [0, 3, 6, 8, 11, 14] }
  };
  var GKEYS = ['preset', 'tango', 'rock', 'jazz', 'hiphop', 'dream'];
  function genId() { return S.genre === 'preset' && cfg.preset.gen ? cfg.preset.gen : S.genre; }
  function isLegacy() { return S.genre === 'preset' && !cfg.preset.gen; }
  function effBpm() { return S.bpm > 0 ? S.bpm : (S.genre === 'preset' ? cfg.preset.bpm : GEN[S.genre].bpm); }
  function effKey() { return S.key != null ? S.key : cfg.preset.key; }
  function effMode() { return S.mode || cfg.preset.mode; }
  function effDens() { return S.dens != null ? S.dens : 1; }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function rng32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  function dm(deg) { return mus.root + mus.scale[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7); }
  function chordN(deg, n) { var a = []; for (var i = 0; i < n; i++) a.push(dm(deg + 2 * i)); return a; }
  function genMusic() {
    var gid = genId(), g = GEN[gid] || GEN.tango, mode = effMode(), r = rng32(S.seed * 7919 + effKey() * 31 + gid.length * 101);
    mus.scale = mode === 'major' ? MAJ : g.min; mus.root = 48 + effKey();
    var pr = g.pr[mode] || g.pr.minor; mus.prog = pr[Math.floor(r() * pr.length)];
    mus.comp = []; for (var b = 0; b < 8; b++) { var c = []; [2, 5, 6, 9, 10, 13].forEach(function (o) { if (r() < .42) c.push(o); }); mus.comp.push(c.slice(0, 3)); }
    mus.mseed = 0; genMel();
  }
  function genMel() {
    var gid = genId(), g = GEN[gid] || GEN.tango, r = rng32(S.seed * 104729 + mus.mseed * 977 + effKey());
    mus.mel = new Map(); var deg = 7, pb = [.35, .6, .85][effDens()] || .6;
    for (var bar = 0; bar < 8; bar++) {
      var ch = mus.prog[bar % 4], cts = [0, 2, 4].map(function (x) { return (ch + x) % 7; });
      g.grid.forEach(function (st, gi) {
        var strong = st % 8 === 0; if (r() >= pb * (strong ? 1.3 : 1)) return;
        deg = clamp(deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(r() * 7)], 4, 13);
        if (strong || r() < .3) { var best = deg, bd = 9; for (var c = 3; c <= 14; c++) if (cts.indexOf(c % 7) >= 0 && Math.abs(c - deg) < bd) { bd = Math.abs(c - deg); best = c; } deg = best; }
        var nxt = gi + 1 < g.grid.length ? g.grid[gi + 1] : 16;
        mus.mel.set(bar * 16 + st, { deg: deg, dur: Math.max(1, (nxt - st) * (r() < .3 ? .5 : .85)) });
      });
    }
  }
  function setupAudio() {
    var a = AC; master = a.createGain(); var cmp = a.createDynamicsCompressor(); musBus = a.createGain(); sfxBus = a.createGain();
    musBus.connect(master); sfxBus.connect(master); master.connect(cmp); cmp.connect(a.destination);
    noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    distCurve = new Float32Array(256); for (var j = 0; j < 256; j++) distCurve[j] = Math.tanh((j / 128 - 1) * 4);
    applyVol(); genMusic(); mus.next = a.currentTime + .15; mus.n = 0; timer = setInterval(musTick, 25);
  }
  function ensure() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); setupAudio(); } catch (e) { AC = null; } }
    if (AC && AC.state === 'suspended' && !paused) AC.resume();
    return AC;
  }
  function applyVol() { if (!AC || !master) return; musBus.gain.value = S.on ? S.mus * .6 : 0; sfxBus.gain.value = S.sfx; }
  function note(tm, f, d, type, v, o) {
    o = o || {}; var a = AC, osc = a.createOscillator(), g = a.createGain(); osc.type = type; osc.frequency.setValueAtTime(f, tm);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, tm + d); if (o.det) osc.detune.value = o.det;
    if (o.vib) { var l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 5.5; lg.gain.value = 14; l.connect(lg); lg.connect(osc.detune); l.start(tm); l.stop(tm + d + .05); }
    g.gain.setValueAtTime(.0001, tm); g.gain.linearRampToValueAtTime(v, tm + (o.atk || .008)); g.gain.exponentialRampToValueAtTime(.0001, tm + d);
    if (o.lp) { var f2 = a.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; osc.connect(f2); f2.connect(g); } else osc.connect(g);
    if (o.dist) { var ws = a.createWaveShaper(); ws.curve = distCurve; g.connect(ws); ws.connect(musBus); } else g.connect(musBus);
    osc.start(tm); osc.stop(tm + d + .05);
  }
  function kick(tm, v, len) { len = len || .18; var o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(150, tm); o.frequency.exponentialRampToValueAtTime(42, tm + len); g.gain.setValueAtTime(v, tm); g.gain.exponentialRampToValueAtTime(.001, tm + len); o.connect(g); g.connect(musBus); o.start(tm); o.stop(tm + len + .02); }
  function noiseHit(tm, d, v, type, f) { var s = AC.createBufferSource(); s.buffer = noiseBuf; var fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; var g = AC.createGain(); g.gain.setValueAtTime(v, tm); g.gain.exponentialRampToValueAtTime(.001, tm + d); s.connect(fl); fl.connect(g); g.connect(musBus); s.start(tm, Math.random() * .5); s.stop(tm + d + .02); }
  function snare(tm, v) { noiseHit(tm, .14, v, 'highpass', 1400); note(tm, 200, .09, 'triangle', v * .5); }
  function hat(tm, v, d) { noiseHit(tm, d || .04, v, 'highpass', 7500); }

  /* preset original de Cumbia Stack / Paloma Loca (compás de 4 corcheas, un paso cada 2 semicorcheas) */
  function legacy(e, tm) {
    var P = cfg.preset.legacy, bar = (e >> 2) % P.prog.length, i = e & 3, ch = P.prog[bar], sh = ((effKey() - cfg.preset.key + 18) % 12) - 6;
    var tp = function (m) { return mtof(m + sh); };
    noiseHit(tm, i % 2 ? .05 : .09, i % 2 ? .05 : .09, 'highpass', 5200);
    if (i === 0 || i === 2) kick(tm, .5, .16);
    if (i === 1 || i === 3) noiseHit(tm, .07, .16, 'bandpass', 1800);
    if (i === 0) note(tm, tp(ch.r - 24), .32, 'triangle', .3, { atk: .012 });
    if (i === 2) note(tm, tp(ch.r - 17), .3, 'triangle', .26, { atk: .012 });
    if (i === 3) note(tm, tp(ch.r - 12), .16, 'triangle', .18, { atk: .012 });
    if (i === 1 || i === 3) ch.c.forEach(function (k) { note(tm, tp(ch.r + k), .15, 'square', .028, { atk: .012 }); });
    var m = P.mel[e % P.mel.length], d = effDens();
    if (m && !(d === 0 && Math.random() < .5)) { note(tm, tp(m), .26, 'square', .05, { atk: .012 }); note(tm, tp(m) * 1.004, .26, 'triangle', .05, { atk: .012 }); }
    if (d === 2) noiseHit(tm + 60 / effBpm() / 4, .03, .035, 'highpass', 6500);
  }
  function playStep(n, tm) {
    var gid = genId(), g = GEN[gid] || GEN.tango, beat = 60 / effBpm(), sd = beat / 4, pos = n % 16, bar = Math.floor(n / 16), b8 = bar % 8, deg = mus.prog[bar % 4], dens = effDens();
    if (isLegacy()) { if (n % 2 === 0) legacy(n >> 1, tm); return; }
    if (pos === 0 && b8 === 0 && bar > 0) { mus.mseed++; genMel(); }
    var bassM = dm(deg) - 12, ch3 = chordN(deg, 3), ch4 = chordN(deg, 4), mel = mus.mel.get(b8 * 16 + pos), mf = mel ? mtof(dm(mel.deg) + 12) : 0;
    switch (gid) {
      case 'tango':
        if (pos % 4 === 0) kick(tm, pos % 8 === 0 ? .55 : .4, .12);
        if (pos === 4 || pos === 12) noiseHit(tm, .05, .18, 'bandpass', 2200);
        if (pos === 0 || pos === 8) { noiseHit(tm, .07, .14, 'highpass', 5000); note(tm, mtof(bassM), sd * 3, 'triangle', .28, { lp: 700 }); }
        if (pos === 4 || pos === 12) note(tm, mtof(bassM + 7), sd * 2.5, 'triangle', .22, { lp: 700 });
        if (g.grid.indexOf(pos) >= 0) { var acc = pos === 0 || pos === 8; ch3.forEach(function (m, i) { note(tm, mtof(m), sd * (acc ? 2.2 : 1.6), 'sawtooth', acc ? .05 : .035, { lp: 1700, det: i * 5 - 5, atk: .015 }); }); }
        if (mel) note(tm, mf, mel.dur * sd, 'sawtooth', .06, { lp: 3200, atk: .05, det: 4, vib: 1 }); break;
      case 'rock':
        if (pos === 0 || pos === 8 || pos === 10) kick(tm, .9); if (pos === 4 || pos === 12) snare(tm, .55);
        if (pos % 2 === 0) { hat(tm, pos % 4 === 0 ? .2 : .12, pos === 14 ? .12 : .04); note(tm, mtof(bassM), sd * 1.8, 'sawtooth', .2, { lp: 520, dist: 1 }); }
        if (pos % 4 === 0 || (dens > 0 && pos === 10)) [dm(deg), dm(deg) + 7, dm(deg) + 12].forEach(function (m) { note(tm, mtof(m), sd * (pos % 4 === 0 ? 3.4 : 1.6), 'sawtooth', .045, { lp: 2200, dist: 1 }); });
        if (mel) note(tm, mf, mel.dur * sd, 'square', .05, { lp: 2600, dist: 1, atk: .01 }); break;
      case 'jazz':
        if ([0, 4, 6, 8, 12, 14].indexOf(pos) >= 0) noiseHit(tm, .12, pos % 4 === 2 ? .07 : .1, 'highpass', 8500);
        if (pos === 4 || pos === 12) hat(tm, .12, .03); if (pos === 0) kick(tm, .25, .1); if (pos === 8 && dens > 0) kick(tm, .15, .1);
        if (pos % 4 === 0) { var k = pos / 4, nr = dm(mus.prog[(bar + 1) % 4]) - 12; var m = [bassM, ch3[1] - 12, ch3[2] - 12, nr + (nr > bassM ? -1 : 1)][k]; note(tm, mtof(m), beat * .9, 'triangle', .3, { lp: 600 }); }
        if (mus.comp[b8].indexOf(pos) >= 0) ch4.forEach(function (m) { note(tm, mtof(m + 12), sd * 2.5, 'triangle', .04, { lp: 2200, atk: .01 }); note(tm, mtof(m + 12), sd * 2.5, 'sine', .03, { atk: .01 }); });
        if (mel) note(tm, mf, mel.dur * sd, 'triangle', .07, { lp: 3000, atk: .02 }); break;
      case 'hiphop':
        if (pos === 0 || pos === 10 || (pos === 7 && dens > 0) || (pos === 3 && dens > 1)) kick(tm, .95, .22);
        if (pos === 4 || pos === 12) { snare(tm, .5); noiseHit(tm, .08, .2, 'bandpass', 1800); }
        if (pos % 2 === 0) hat(tm, pos % 4 === 0 ? .16 : .1, .035); else if (dens > 0 && Math.random() < .2 * dens) hat(tm, .07, .025);
        if (pos === 0) note(tm, mtof(bassM - 12), beat * 1.6, 'sine', .55, { slide: mtof(bassM - 12) * .97 });
        if (pos === 10) note(tm, mtof(bassM - 5), beat * 1.2, 'sine', .45);
        if (pos === 0 || pos === 8) ch4.forEach(function (m) { note(tm, mtof(m + 12), beat * (pos === 0 ? 2.2 : 1.6), 'triangle', .04, { lp: 1400, atk: .03 }); });
        if (mel) note(tm, mf, Math.min(mel.dur * sd, .35), 'sine', .1, { atk: .005 });
        if (Math.random() < .25) noiseHit(tm, .01, .02, 'highpass', 5000); break;
      case 'dream':
        if (pos === 0) ch4.forEach(function (m, i) { note(tm, mtof(m), beat * 3.6, i ? 'sine' : 'triangle', .05, { lp: 1800, atk: .35 }); });
        if (pos === 0 || pos === 8) note(tm, mtof(bassM - (pos ? 5 : 0)), beat * 1.9, 'sine', .3, { atk: .02 });
        if (pos % 4 === 2) noiseHit(tm, .05, .04, 'highpass', 9000);
        if (dens > 0 && pos % 8 === 4) { var arp = ch4[(pos / 4 + bar) % 4]; note(tm, mtof(arp + 12), beat * .9, 'sine', .05, { atk: .004 }); }
        if (mel) { note(tm, mf, Math.max(.4, mel.dur * sd * 1.6), 'sine', .09, { atk: .006 }); note(tm, mf * 2, .45, 'sine', .025, { atk: .004 }); } break;
    }
  }
  function swingShift(n, beat) { var g = genId(), pos = n % 16; if (isLegacy()) return 0; if (g === 'jazz' && pos % 4 === 2) return beat * .1667; if (g === 'hiphop' && pos % 2 === 1) return beat * .04; return 0; }
  function musTick() {
    if (!AC || AC.state !== 'running' || paused) return; if (mus.next < AC.currentTime - .3) mus.next = AC.currentTime + .05;
    while (mus.next < AC.currentTime + .16) {
      var beat = 60 / effBpm(), n = mus.n; if (S.on) playStep(n, mus.next + swingShift(n, beat));
      if (n % 4 === 0) { mus.beats.push({ t: mus.next, d: beat }); if (mus.beats.length > 8) mus.beats.shift(); }
      mus.next += beat / 4; mus.n++;
    }
  }
  function phase() { if (!AC || !mus.beats.length) return 1; var now = AC.currentTime, b = null; mus.beats.forEach(function (x) { if (x.t <= now) b = x; }); return b ? clamp((now - b.t) / b.d, 0, 1) : 1; }
  function regen() { if (AC) genMusic(); save(); sync(); }

  /* ---------- efectos de sonido (volumen propio) ---------- */
  function tone(f1, f2, d, type, v, delay) {
    var a = ensure(); if (!a || !sfxBus || paused) return; var tm = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f1, tm); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), tm + d);
    g.gain.setValueAtTime(v || .05, tm); g.gain.exponentialRampToValueAtTime(.0001, tm + d); o.connect(g); g.connect(sfxBus); o.start(tm); o.stop(tm + d + .02);
  }
  var SFX = {
    tap: function () { tone(400, 620, .07, 'square', .05); },
    good: function () { tone(520, 800, .1, 'triangle', .09); },
    perfect: function () { [660, 880, 1320].forEach(function (f, i) { tone(f, f * 1.01, .12, 'square', .05, i * .07); }); },
    bad: function () { tone(220, 50, .35, 'sawtooth', .08); },
    flap: function () { tone(300, 560, .08, 'triangle', .07); },
    score: function () { tone(880, 1320, .09, 'square', .045); }
  };
  TGPAj.sfx = function (n) { if (SFX[n]) SFX[n](); };
  TGPAj.sfxVol = function () { return S ? S.sfx / .7 : 1; };
  TGPAj.pause = function (v) { paused = !!v; if (!AC) return; if (paused) AC.suspend(); else AC.resume(); };
  TGPAj.res = function () { if (!cfg || !S) return 1; var p = TGPAj.get('pixel'); return p === '2' ? .5 : p === '3' ? .34 : 1; };

  /* ---------- estética común ---------- */
  var FILT = { 0: '', 1: 'sepia(.85)', 2: 'grayscale(1)', 3: 'contrast(1.35) saturate(1.3)', 4: 'invert(1) hue-rotate(180deg)', 5: 'sepia(.35) saturate(1.3) hue-rotate(-12deg)', 6: 'saturate(1.1) hue-rotate(35deg)' };
  function applyLook() {
    var cv = cfg.canvas; if (!cv) return;
    cv.style.filter = FILT[TGPAj.get('filtro')] || '';
    cv.style.imageRendering = TGPAj.get('pixel') === '1' ? '' : 'pixelated';
    crt.style.display = TGPAj.get('crt') === '1' ? 'block' : 'none';
  }
  var COMMON = [
    { id: 'filtro', l: 'filter', def: '0', ch: [['0', 'f0'], ['1', 'f1'], ['2', 'f2'], ['3', 'f3'], ['4', 'f4'], ['5', 'f5'], ['6', 'f6']] },
    { id: 'pixel', l: 'pixel', def: '1', ch: [['1', 'p0'], ['2', 'p1'], ['3', 'p2']] },
    { id: 'crt', l: 'crt', def: '0', ch: [['1', 'yes'], ['0', 'no']] }
  ];

  /* ---------- interfaz ---------- */
  function el(tag, css, txt, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; if (parent) parent.appendChild(e); return e; }
  var CSS = '.tgaj-b{position:fixed;top:8px;z-index:30;background:#1b1b2a;color:#c6ff3d;border:1px solid #ff3da5;border-radius:8px;padding:4px 10px;font-size:17px;line-height:1.3;cursor:pointer;font-family:system-ui,sans-serif}' +
    '#tgaj-p{position:fixed;inset:0;z-index:40;background:rgba(5,4,14,.8);display:none;align-items:flex-start;justify-content:center;overflow:auto;font-family:system-ui,sans-serif;color:#eee;-webkit-user-select:none;user-select:none}' +
    '#tgaj-p .w{width:min(560px,100%);box-sizing:border-box;padding:16px 14px 28px}' +
    '#tgaj-p h2{margin:0 0 10px;font-size:22px;color:#c6ff3d}#tgaj-p h3{margin:0 0 8px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#ff7ac0}' +
    '#tgaj-p .bx{background:#171726;border:1px solid #33335a;border-radius:12px;padding:12px;margin:0 0 12px}' +
    '#tgaj-p .rw{display:flex;align-items:center;gap:8px;margin:8px 0;flex-wrap:wrap}#tgaj-p .rw>span{min-width:96px;font-size:13px;color:#ccd}' +
    '#tgaj-p input[type=range]{flex:1;min-width:110px;accent-color:#ff3da5}#tgaj-p input[type=number],#tgaj-p select{background:#0e0e1a;color:#eee;border:1px solid #444a80;border-radius:6px;padding:5px;font-size:13px}' +
    '#tgaj-p input[type=number]{width:62px}#tgaj-p .sg{display:flex;flex-wrap:wrap;gap:6px}' +
    '#tgaj-p button{font:inherit;font-size:13px;background:#242444;color:#eee;border:1px solid #444a80;border-radius:8px;padding:6px 10px;cursor:pointer}' +
    '#tgaj-p button.on{background:#c6ff3d;color:#111;border-color:#c6ff3d;font-weight:700}#tgaj-p button.sm{padding:3px 7px;font-size:11px}#tgaj-p button:disabled{opacity:.4}' +
    '#tgaj-p .dot{display:inline-block;width:11px;height:11px;border:2px solid #081530;background:#3a2a10;vertical-align:middle}' +
    '#tgaj-p .hi{outline:2px solid #ff3da5}#tgaj-crt{position:fixed;inset:0;z-index:9;pointer-events:none;display:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0,rgba(0,0,0,.28) 1px,transparent 1px,transparent 3px)}';
  function seg(parent, items, get, set) {
    var box = el('div', '', null, parent); box.className = 'sg';
    function paint() { Array.prototype.forEach.call(box.children, function (b) { b.classList.toggle('on', b.dataset.v === String(get())); }); }
    items.forEach(function (it) { var b = el('button', '', lt(it[1]), box); b.dataset.v = it[0]; b.type = 'button'; b.onclick = function () { set(it[0]); paint(); }; });
    paint(); return box;
  }
  function build() {
    var st = el('style', '', CSS, document.head);
    crt = el('div', '', null, document.body); crt.id = 'tgaj-crt';
    bMus = el('button', 'right:' + (cfg.compact ? 40 : 48) + 'px', '', document.body); bMus.className = 'tgaj-b'; bMus.id = 'tgaj-mu'; bMus.type = 'button';
    bSet = el('button', 'right:8px', '\u2699', document.body); bSet.className = 'tgaj-b'; bSet.id = 'tgaj-set'; bSet.type = 'button';
    panel = el('div', '', null, document.body); panel.id = 'tgaj-p';
    ['pointerdown', 'pointerup', 'keydown', 'keyup', 'click', 'touchstart'].forEach(function (ev) { [panel, bMus, bSet].forEach(function (n) { n.addEventListener(ev, function (e) { if (ev === 'keydown' && e.key === 'Escape' && TGPAj.open) setOpen(false); e.stopPropagation(); }); }); });
    bMus.onclick = function () { S.on = !S.on; save(); applyVol(); paintTop(); if (S.on) ensure(); sync(); };
    bSet.onclick = function () { setOpen(!TGPAj.open); };
    panel.onclick = function (e) { if (e.target === panel) setOpen(false); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && TGPAj.open) setOpen(false); });
    ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { ensure(); }, true); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { if (AC) AC.suspend(); } else if (AC && !paused) { mus.next = AC.currentTime + .05; AC.resume(); } });
    if (cfg.compact) [bMus, bSet].forEach(function (b) { b.style.top = '4px'; b.style.padding = '2px 8px'; b.style.fontSize = '15px'; });
    paintTop(); setInterval(beatDot, 60);
  }
  function paintTop() {
    bMus.textContent = S.on ? '\u266B' : '\u266B\u0338'; bMus.style.opacity = S.on ? '1' : '.55'; bMus.setAttribute('aria-pressed', S.on ? 'true' : 'false');
    bMus.title = bMus.ariaLabel = t('music'); bSet.title = bSet.ariaLabel = t('set');
  }
  function setOpen(v) { TGPAj.open = v; panel.style.display = v ? 'flex' : 'none'; if (v) { ensure(); render(); } }
  function beatDot() { if (!dot || !TGPAj.open) return; var p = phase(); dot.style.background = p < .25 ? '#ffd35a' : '#3a2a10'; }
  var syncFns = [];
  function sync() { syncFns.forEach(function (f) { f(); }); }
  function render() {
    syncFns = []; panel.innerHTML = '';
    var w = el('div', '', null, panel); w.className = 'w';
    var head = el('div', 'display:flex;justify-content:space-between;align-items:center', null, w);
    el('h2', '', t('set'), head); var x = el('button', '', t('close'), head); x.type = 'button'; x.onclick = function () { setOpen(false); };

    /* volumen */
    var b1 = el('div', '', null, w); b1.className = 'bx'; el('h3', '', t('vol'), b1);
    function vrow(label, key) {
      var r = el('div', '', null, b1); r.className = 'rw'; el('span', '', label, r);
      var rg = el('input', '', null, r); rg.type = 'range'; rg.min = 0; rg.max = 100; var lb = el('b', 'min-width:36px;text-align:right;font-size:13px', '', r);
      function p() { rg.value = Math.round(S[key] * 100); lb.textContent = rg.value + '%'; } p(); syncFns.push(p);
      rg.oninput = function () { S[key] = +rg.value / 100; lb.textContent = rg.value + '%'; applyVol(); if (key === 'sfx') SFX.good(); }; rg.onchange = save;
    }
    vrow(t('music'), 'mus'); vrow(t('fx'), 'sfx');
    var ron = el('div', '', null, b1); ron.className = 'rw'; el('span', '', t('on'), ron);
    seg(ron, [['1', 'yes'], ['0', 'no']].map(function (a) { return [a[0], t(a[1])]; }), function () { return S.on ? '1' : '0'; }, function (v) { S.on = v === '1'; save(); applyVol(); paintTop(); if (S.on) ensure(); });

    /* música procedural */
    var b2 = el('div', '', null, w); b2.className = 'bx'; el('h3', '', t('proc'), b2);
    var gl = GKEYS.map(function (k) { return [k, k === 'preset' ? lt(cfg.presetName) : k === 'dream' ? t('dream') : GEN[k].n]; });
    seg(b2, gl, function () { return S.genre; }, function (g) { ensure(); S.genre = g; S.bpm = null; S.seed++; regen(); render(); });
    var rt = el('div', '', null, b2); rt.className = 'rw'; el('span', '', t('tempo'), rt);
    var rb = el('input', '', null, rt); rb.type = 'range'; rb.min = 50; rb.max = 200; var nb = el('input', '', null, rt); nb.type = 'number'; nb.min = 50; nb.max = 200;
    dot = el('i', '', null, rt); dot.className = 'dot'; var rtb = el('button', '', '\u21BA ' + t('preset'), rt); rtb.className = 'sm'; rtb.type = 'button';
    function pb() { rb.value = nb.value = effBpm(); rtb.style.opacity = S.bpm ? 1 : .4; } pb(); syncFns.push(pb);
    function setB(v) { v = Math.round(clamp(+v, 50, 200)); if (isNaN(v)) return; S.bpm = v; pb(); }
    rb.oninput = function () { setB(rb.value); }; rb.onchange = save; nb.onchange = function () { setB(nb.value); save(); }; rtb.onclick = function () { S.bpm = null; save(); pb(); };
    var rk = el('div', '', null, b2); rk.className = 'rw'; el('span', '', t('key'), rk);
    var sk = el('select', '', null, rk); ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'].forEach(function (n, i) { var o = el('option', '', n, sk); o.value = i; });
    var sm = el('select', '', null, rk); [['minor', 'minor'], ['major', 'major']].forEach(function (a) { var o = el('option', '', t(a[1]), sm); o.value = a[0]; });
    var rkb = el('button', '', '\u21BA ' + t('preset'), rk); rkb.className = 'sm'; rkb.type = 'button';
    function pk() { sk.value = effKey(); sm.value = effMode(); sm.disabled = isLegacy(); sm.title = isLegacy() ? t('nomode') : ''; rkb.style.opacity = S.key != null || S.mode ? 1 : .4; } pk(); syncFns.push(pk);
    sk.onchange = function () { S.key = +sk.value; regen(); }; sm.onchange = function () { S.mode = sm.value; regen(); };
    rkb.onclick = function () { S.key = null; S.mode = null; regen(); };
    var rd = el('div', '', null, b2); rd.className = 'rw'; el('span', '', t('dens'), rd);
    var sd = el('select', '', null, rd); [[0, 'low'], [1, 'mid'], [2, 'high']].forEach(function (a) { var o = el('option', '', t(a[1]), sd); o.value = a[0]; });
    var rdb = el('button', '', '\u21BA ' + t('preset'), rd); rdb.className = 'sm'; rdb.type = 'button';
    function pd() { sd.value = effDens(); rdb.style.opacity = S.dens != null ? 1 : .4; } pd(); syncFns.push(pd);
    sd.onchange = function () { S.dens = +sd.value; regen(); }; rdb.onclick = function () { S.dens = null; regen(); };
    var rv = el('div', '', null, b2); rv.className = 'rw';
    var bv = el('button', '', t('vari'), rv); bv.type = 'button'; bv.onclick = function () { ensure(); S.seed++; regen(); };
    var br = el('button', '', t('reset'), rv); br.type = 'button'; br.onclick = function () { S.genre = 'preset'; S.bpm = S.key = S.mode = S.dens = null; S.seed = 1; regen(); render(); };

    /* estética */
    var b3 = el('div', '', null, w); b3.className = 'bx'; el('h3', '', t('aes'), b3);
    (cfg.options || []).concat(COMMON).forEach(function (o) {
      var r = el('div', '', null, b3); r.className = 'rw'; el('span', '', o.l && TX[o.l] ? t(o.l) : lt(o.es ? o : o.n), r);
      seg(r, o.ch.map(function (c) { return [c[0], TX[c[1]] ? t(c[1]) : c[1]]; }), function () { return TGPAj.get(o.id); }, function (v) { S.v[o.id] = v; save(); applyLook(); if (o.id === 'pixel' && cfg.onRes) cfg.onRes(); if (cfg.onChange) cfg.onChange(o.id, v); });
    });
    var br2 = el('div', '', null, b3); br2.className = 'rw';
    var bd = el('button', '', t('defAll'), br2); bd.type = 'button'; bd.onclick = function () { S.v = {}; save(); applyLook(); if (cfg.onRes) cfg.onRes(); if (cfg.onChange) cfg.onChange('*'); render(); };
  }
  TGPAj.init = function (c) {
    cfg = c; cfg.options = (c.options || []).map(function (o) { return { id: o.id, es: o.es, en: o.en, pt: o.pt, n: { es: o.es, en: o.en, pt: o.pt }, def: o.def, ch: o.ch.map(function (a) { return [a[0], typeof a[1] === 'string' ? a[1] : a[1]]; }) }; });
    load(); build(); applyLook(); if (cfg.onRes) cfg.onRes();
    var cur = document.documentElement.lang; setInterval(function () { if (document.documentElement.lang !== cur) { cur = document.documentElement.lang; paintTop(); if (TGPAj.open) render(); } }, 500);
  };
})();
