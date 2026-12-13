/* 2048 — aplikasi utama (versi 1). */
(function () {
  'use strict';
  const VER = '1 (13 Des 2026)', KEY = 'game2048.v1';
  const TH = window.FlowThemes, THEMES = TH.THEMES;
  THEMES.forEach((t) => (t.cost = Math.round(t.cost / 5)));
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const IN_ARENA = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return (h >>> 0) || 1; }
  function rng(seed) { let a = hashStr(String(seed)); return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const nf = (x) => Number(x || 0).toLocaleString('id-ID');

  // ---------- Ikon ----------
  const P = {
    play: '<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', inf: '<path d="M7 9.5a2.5 2.5 0 1 0 0 5c2.5 0 7.5-5 10-5a2.5 2.5 0 1 1 0 5c-2.5 0-7.5-5-10-5z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', pal: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>', gear: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    back: '<path d="m15 18-6-6 6-6"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>', pause: '<path d="M9 5v14M15 5v14"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    check: '<path d="m5 12 5 5 9-10"/>', shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', flame: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>', zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', leaf: '<path d="M12 2C6 6 4 12 6 20c8-1 13-7 12-16-2-1-4-2-6-2z"/><path d="M6 20 16 8"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>', download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', star: '<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/>'
  };
  const ic = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const starSvg = (on) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P.star.match(/d="([^"]+)"/)[1]}" fill="${on ? '#F59E0B' : 'color-mix(in srgb,currentColor 20%,transparent)'}"/></svg>`;
  const stars = (n) => `<span class="stars" aria-label="${n} dari 3 bintang">${[0, 1, 2].map((i) => starSvg(i < n)).join('')}</span>`;

  P.up = '<path d="M12 19V5M5 12l7-7 7 7"/>';
  const LOGO = '<span class="lg2048">2048</span>';

  // ---------- Penyimpanan ----------
  const SIZES = [3, 4, 5, 6];
  const TARGET = { 3: 256, 4: 2048, 5: 4096, 6: 8192 };
  const SIZE_NAME = { 3: 'Kilat', 4: 'Klasik', 5: 'Lega', 6: 'Maraton' };
  const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function defaults() {
    return { v: 1, theme: 'kertas', tried: ['kertas'], set: { sound: true, vib: true, timer: false, motion: false },
      games: {}, best: { 3: { score: 0, tile: 0 }, 4: { score: 0, tile: 0 }, 5: { score: 0, tile: 0 }, 6: { score: 0, tile: 0 } }, lastN: 4, last: null,
      daily: { last: null, streak: 0, best: 0, done: {} }, curD: null, tt: { best: 0, plays: 0 }, log: {}, played: 0, imported: false };
  }
  function migrate(d) {
    const b = defaults(); if (!d || typeof d !== 'object') return b;
    const o = Object.assign(b, d);
    ['set', 'daily', 'tt'].forEach((k) => (o[k] = Object.assign(defaults()[k], d[k] || {})));
    o.best = Object.assign(defaults().best, d.best || {});
    if (!THEMES.some((t) => t.id === o.theme)) o.theme = 'kertas';
    o.v = 1; return o;
  }
  let S; try { S = migrate(JSON.parse(localStorage.getItem(KEY))); } catch (e) { S = migrate(null); }
  let saveT = 0;
  function save(now) { clearTimeout(saveT); const w = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }; if (now) w(); else saveT = setTimeout(w, 250); }

  // Pindahkan progres 2048 dari Arena Logika
  function arenaData() { try { const a = JSON.parse(localStorage.getItem('arena-logika') || 'null'); return a && (a.best2048 || (a.prog && a.prog['2048']) || (a.cur && a.cur['2048'])) ? a : null; } catch (e) { return null; } }
  function importArena() {
    const a = arenaData(); if (!a) { S.imported = true; save(); return 0; }
    let n = 0; const b = S.best[4];
    if (a.best2048 > b.tile) { b.tile = a.best2048; n++; }
    const sc = a.prog && a.prog['2048'] && a.prog['2048'].bestScore; if (sc > b.score) { b.score = sc; n++; }
    const c = a.cur && a.cur['2048'];
    if (c && c.state && Array.isArray(c.state.grid) && c.state.grid.length === 16 && !S.games[4]) {
      S.games[4] = { n: 4, grid: c.state.grid.slice(), score: c.state.score || 0, max: Math.max(...c.state.grid), moves: 0, undos: c.state.undos == null ? 3 : c.state.undos, seed: 'a' + Date.now().toString(36), won: Math.max(...c.state.grid) >= 2048, over: !!c.state.over, time: c.time || 0 }; n++;
    }
    S.imported = true; save(true); return n;
  }

  // ---------- Bintang ----------
  const sizeStars = (n) => { const t = S.best[n].tile, g = TARGET[n]; return t >= g ? 3 : t >= g / 2 ? 2 : t >= g / 4 ? 1 : 0; };
  const totalStars = () => SIZES.reduce((a, n) => a + sizeStars(n), 0) + Object.keys(S.daily.done).length * 3 + Math.min(30, Math.floor(S.played / 2)) + Math.min(20, Math.floor(S.tt.best / 1500));
  const fmt = (sec) => { sec = Math.max(0, Math.round(sec)); return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; };
  const GREET = { kertas: 'Siap menggabungkan angka?', neon: 'Gabungkan energi sampai 2048.', sakura: 'Gabungkan kelopak sampai mekar penuh.', retro: 'PLAYER 1 SIAP?', laut: 'Satukan ombak sampai 2048.', hutan: 'Tumbuhkan angka seperti pohon.', senja: 'Langit jingga, angka berlipat.', galaksi: 'Gabungkan bintang jadi galaksi.', salju: 'Bola salju makin besar.', kopi: 'Seduh kopi, gandakan angka.', permen: 'Manis! Dua jadi satu.', mint: 'Segar dan tenang, ayo geser.', lavender: 'Pelan saja, angka akan bertemu.', gurun: 'Butir demi butir jadi bukit.', malam: 'Malam berbintang, papan menunggu.', lava: 'Panas! Lelehkan angka jadi satu.', aurora: 'Cahaya utara menari di papan.', gugur: 'Daun berguguran, angka bertumpuk.', langit: 'Langit cerah, pikiran lapang.', batik: 'Satu motif demi satu motif.', permata: 'Gosok angka jadi permata.', matrix: 'Kode mengalir. Gabungkan bitnya.', halloween: 'Malam seram, angka makin besar.', natal: 'Bungkus kado makin besar.', arkade: 'INSERT COIN · SIAP MAIN', origami: 'Lipat dua, lipat lagi.', kontras: 'Tampilan tajam tanpa animasi.', butawarna: 'Ubin dengan warna mudah dibedakan.' };

  // ---------- Tema ----------
  let previewId = null;
  const byId = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
  const theme = () => byId(previewId || S.theme);
  const colorOf = (k) => (theme().cb ? TH.CB : TH.COLORS)[k % 12];
  const nameOf = (k) => (theme().cb ? `nomor ${k + 1}` : TH.NAMES[k % 12]);
  function applyTheme() {
    const t = theme(), r = document.documentElement.style;
    r.setProperty('--bg', t.bg); r.setProperty('--base', t.base); r.setProperty('--card', t.card); r.setProperty('--ink', t.ink); r.setProperty('--mut', t.mut);
    r.setProperty('--acc', t.acc); r.setProperty('--acci', t.accInk); r.setProperty('--board', t.board); r.setProperty('--grid', t.grid);
    r.setProperty('--line', t.line || `1px solid color-mix(in srgb,${t.ink} 12%,transparent)`);
    r.setProperty('--rad', t.path === 'pixel' ? '4px' : t.path === 'soft' ? '24px' : '18px');
    document.documentElement.style.colorScheme = t.dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').setAttribute('content', t.base);
    document.body.classList.toggle('still', !!t.still);
    document.body.classList.toggle('hc', t.id === 'kontras');
    document.body.classList.toggle('reduce', !!S.set.motion);
    if (window.TemaHidup) TemaHidup.apply({ id: t.id, name: t.still ? 'kertas' : t.name, dark: t.dark, bg: t.base, ink: t.ink, acc: t.acc, conf: t.conf });
    buildPalette(); if (G && screen === 'game') paintTiles();
  }
  const FX_TAG = { stars: 'Bintang berkelip', petals: 'Kelopak jatuh', rain: 'Hujan kode', pixels: 'Piksel berkedip', bubbles: 'Gelembung & ombak', snow: 'Salju turun', fireflies: 'Kunang-kunang', embers: 'Bara beterbangan', leaves: 'Daun gugur', sparkles: 'Kilau halus', dust: 'Debu halus', steam: 'Uap kopi', candy: 'Permen melayang', clouds: 'Awan berarak' };
  const PATH_TAG = { plain: 'Jalur tegas', glow: 'Jalur menyala', pixel: 'Jalur piksel', soft: 'Jalur lembut' };
  const SND_TAG = { chime: 'Denting lembut', bell: 'Lonceng kecil', wood: 'Ketukan kayu', chip: 'Bunyi chiptune', neon: 'Dengung neon', water: 'Tetes air' };
  const CF_TAG = { star: 'Konfeti bintang', petal: 'Konfeti kelopak', leaf: 'Konfeti daun', snow: 'Konfeti salju', bubble: 'Konfeti gelembung', pixel: 'Konfeti piksel', rect: 'Konfeti kertas' };
  function tagsOf(t) {
    if (t.still) return ['Tanpa animasi latar', t.cb ? 'Warna Okabe-Ito' : 'Kontras sangat tinggi', t.cb ? 'Titik bernomor' : 'Garis tebal', SND_TAG[t.snd]];
    const w = window.TemaHidup ? TemaHidup.worldFor(t) : {};
    return [FX_TAG[w.fx] || 'Latar bergerak', PATH_TAG[t.path], SND_TAG[t.snd], CF_TAG[w.cf] || 'Konfeti warna'];
  }

  PATH_TAG.plain = 'Ubin tegas'; PATH_TAG.glow = 'Ubin menyala'; PATH_TAG.pixel = 'Ubin piksel'; PATH_TAG.soft = 'Ubin lembut';

  // Warna ubin dihitung dari tema
  const hx = (h) => { h = String(h).replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)); };
  const toHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
  const lum = (h) => { const c = hx(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const inkFor = (bg) => (lum(bg) > 0.4 ? '#1B1A17' : '#FFFFFF');
  let PAL = [];
  function buildPalette() {
    const t = theme(), base = t.board, acc = t.acc;
    document.body.dataset.ts = t.path;
    const extra = t.cb ? ['#0072B2', '#E69F00', '#009E73', '#CC79A7', '#D55E00', '#56B4E9'] : t.conf.concat([mix(acc, '#000000', 0.25), mix(t.conf[0], '#ffffff', 0.2)]);
    PAL = [];
    const seq = []; [acc, ...t.conf, mix(acc, '#000000', 0.3), mix(t.conf[1] || acc, '#000000', 0.3), mix(t.conf[2] || acc, '#ffffff', 0.3), mix(t.conf[0], '#000000', 0.45)].forEach((c) => { if (!seq.some((x) => x.toLowerCase() === c.toLowerCase())) seq.push(c); });
    for (let k = 0; k < 16; k++) {
      let bg;
      if (t.dark && !t.cb && k >= 2 && k < 10) bg = seq[(k - 2) % seq.length];
      else if (k < 6) bg = mix(base, acc, (t.dark ? 0.22 : 0.1) + k * (t.dark ? 0.14 : 0.16));
      else if (k === 10) bg = '#EDC22E';
      else if (k > 10) bg = mix('#EDC22E', '#B45309', Math.min(1, (k - 10) * 0.25));
      else bg = extra[(k - 6) % extra.length];
      if (t.id === 'kontras') { PAL.push(k >= 10 ? { bg: '#FFE500', ink: '#000000' } : { bg: '#000000', ink: k % 2 ? '#FFE500' : '#FFFFFF' }); continue; }
      PAL.push({ bg, ink: inkFor(bg) });
    }
  }
  const lvOf = (v) => Math.max(0, Math.round(Math.log2(v)) - 1);

  // ---------- Suara & getar ----------
  let actx = null, lastStep = 0;
  function tone(f, d, type, vol, slide) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
      const t0 = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t0 + d);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + d + 0.02);
    } catch (e) {}
  }
  const PACK = { chime: ['sine', 0.06, 1], bell: ['triangle', 0.07, 1], wood: ['triangle', 0.09, 0.5], chip: ['square', 0.03, 1], neon: ['sawtooth', 0.025, 1], water: ['sine', 0.07, 0.7] };
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  function sound(kind, x = 0) {
    if (!S.set.sound) return;
    const [type, vol, sl] = PACK[theme().snd] || PACK.chime, base = theme().snd === 'wood' ? 330 : 440;
    const nt = (i) => base * Math.pow(2, PENTA[Math.min(i, PENTA.length - 1)] / 12);
    if (kind === 'step') { const now = performance.now(); if (now - lastStep < 45) return; lastStep = now; tone(nt(x % 8), 0.07, type, vol * 0.7, sl < 1 ? sl : 0); }
    else if (kind === 'connect') { tone(nt(4), 0.12, type, vol, 0); setTimeout(() => tone(nt(7), 0.18, type, vol, 0), 80); }
    else if (kind === 'win') [0, 2, 4, 7].forEach((i, j) => setTimeout(() => tone(nt(i + 3), 0.3, type, vol, 0), j * 110));
    else if (kind === 'hint') tone(nt(5), 0.16, type, vol * 0.8, 0);
    else if (kind === 'tap') tone(nt(2), 0.05, type, vol * 0.5, 0);
    else if (kind === 'bad') tone(220, 0.18, type, vol * 0.7, 0.8);
  }
  const buzz = (ms) => { if (S.set.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };


  // ---------- Toast & dialog ----------
  let toastT;
  function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2400); }
  let dlgCancel = null;
  // buttons: [{label, kind, act, cancel, row}]  row: tombol berdampingan
  function dialog(title, body, buttons, top = '') {
    $('dlgT').textContent = title; $('dlgB').textContent = body; $('dlgB').hidden = !body; $('dlgX').innerHTML = top;
    const a = $('dlgA'); a.innerHTML = ''; let row = null;
    buttons.forEach((b) => {
      const el = document.createElement('button'); el.className = 'btn press ' + (b.kind || ''); el.innerHTML = b.label;
      el.onclick = () => { closeDialog(); b.act && b.act(); };
      if (b.row) { if (!row || b.brk) { row = document.createElement('div'); row.className = 'two'; a.appendChild(row); } row.appendChild(el); } else { row = null; a.appendChild(el); }
    });
    dlgCancel = (buttons.find((b) => b.cancel) || {}).act || (() => {});
    $('dialog').hidden = false;
  }
  function closeDialog() { $('dialog').hidden = true; dlgCancel = null; maybeReload(); }
  $('dialog').addEventListener('click', (e) => { if (e.target.id === 'dialog') { const c = dlgCancel; closeDialog(); c && c(); } });


  // ---------- Navigasi ----------
  let screen = 'home';
  function show(id, opt = {}) {
    if (screen === 'game' && id !== 'game') leaveGame();
    const prev = $(screen), next = $(id);
    if (screen !== id) { prev.classList.remove('active', 'enter'); next.classList.add('active'); if (!opt.noanim) { void next.offsetWidth; next.classList.add('enter'); } }
    else next.classList.add('active');
    screen = id;
    if (id !== 'themes' && previewId) cancelPreview();
    ({ home: renderHome, sizes: renderSizes, stats: renderStats, themes: renderThemes, howto: renderHow, settings: renderSettings }[id] || (() => {}))();
    maybeReload();
  }
  function onBack() {
    if (!$('thbar').hidden) return cancelPreview();
    if (!$('dialog').hidden) { const c = dlgCancel; closeDialog(); c && c(); return; }
    if (screen === 'game') return askLeave();
    if (screen === 'home') {
      if (IN_ARENA) { try { parent.postMessage({ type: 'arena-exit' }, '*'); } catch (e) {} return; }
      return dialog('Keluar dari 2048?', 'Permainan kamu sudah tersimpan.', [{ label: 'Batal', cancel: true, row: true }, { label: 'Keluar', kind: 'pri', row: true, act: exitApp }]);
    }
    show('home');
  }
  function askLeave() {
    if (!G || G.done) return show(G && G.from || 'home');
    const wasPaused = G.paused; setPause(true);
    const body = G.mode === 'tt' ? 'Ronde Lawan Waktu ini akan berakhir dan skornya tidak disimpan.' : 'Permainan ini tersimpan, jadi bisa kamu lanjutkan nanti.';
    dialog('Keluar dari permainan?', body, [{ label: 'Batal', cancel: true, row: true, act: () => setPause(wasPaused) }, { label: 'Keluar', kind: 'pri', row: true, act: () => show(G.from || 'home') }]);
  }

  // ---------- Tombol kembali (wajib, dua lapis) ----------
  const BACK_ID = Math.random().toString(36).slice(2);
  let cw = null, exiting = false, guardActive = false;
  const STANDALONE = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  const USE_HISTORY = !IN_ARENA && (!('CloseWatcher' in window) || !STANDALONE);
  const guardN = () => (history.state && history.state.guard === BACK_ID ? history.state.n : 0);
  function armWatcher() {
    if (IN_ARENA || exiting || cw || !('CloseWatcher' in window)) return;
    try { cw = new CloseWatcher(); cw.onclose = () => { cw = null; armWatcher(); onBack(); }; } catch (e) { cw = null; }
  }
  function armHistory(withAct) {
    if (exiting || !USE_HISTORY) return;
    if (!guardN()) { history.pushState({ guard: BACK_ID, n: 1 }, ''); guardActive = !!withAct; return; }
    if (withAct && !guardActive) { history.pushState({ guard: BACK_ID, n: guardN() + 1 }, ''); guardActive = true; }
  }
  function armBack(withAct) { armWatcher(); armHistory(withAct); }
  addEventListener('popstate', () => { if (exiting || IN_ARENA) return; guardActive = false; armBack(false); onBack(); });
  ['click', 'pointerup', 'touchend', 'keydown'].forEach((ev) => addEventListener(ev, () => { if (!exiting) armBack(true); }, true));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !('CloseWatcher' in window)) { e.preventDefault(); onBack(); } });
  if (IN_ARENA) addEventListener('message', (e) => { if (e.source === parent && e.data && e.data.type === 'arena-back') onBack(); });
  armBack(false);
  function exitApp() {
    exiting = true; save(true);
    if (cw) { try { cw.destroy(); } catch (e) {} cw = null; }
    const n = guardN();
    try { window.close(); } catch (e) {}
    setTimeout(() => { if (!document.hidden && n) history.go(-(n + 1)); }, 150);
    setTimeout(() => {
      if (document.hidden) return;
      if (guardN()) history.go(-guardN());
      toast('Tekan tombol kembali sekali lagi untuk keluar');
      setTimeout(() => { exiting = false; armBack(false); }, 4000);
    }, 700);
  }


  // ---------- Papan ----------
  function miniBoard(n, grid, px) {
    grid = grid || new Array(n * n).fill(0);
    const g = Math.max(3, Math.round(px / 40)), s = (px - g * (n + 1)) / n;
    let h = '';
    grid.forEach((v, i) => {
      const x = g + (i % n) * (s + g), y = g + ((i / n) | 0) * (s + g);
      const p = v ? PAL[Math.min(lvOf(v), 15)] : null;
      h += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" rx="${(s * 0.14).toFixed(1)}" fill="${p ? p.bg : 'var(--grid)'}" ${p ? '' : 'opacity=".55"'}/>`;
      if (v && s > 16) h += `<text x="${(x + s / 2).toFixed(1)}" y="${(y + s / 2 + s * 0.13).toFixed(1)}" text-anchor="middle" font-size="${(s * (v < 100 ? 0.4 : v < 1000 ? 0.33 : 0.26)).toFixed(1)}" font-weight="800" font-family="Inter,sans-serif" fill="${p.ink}">${v}</text>`;
    });
    return `<svg class="mini2048" viewBox="0 0 ${px} ${px}" width="${px}" height="${px}" role="img" aria-label="Papan ${n}×${n}" style="background:var(--board);border-radius:${Math.round(px / 14)}px">${h}</svg>`;
  }

  // ---------- Permainan ----------
  let G = null, tick = 0;
  function newState(n, seed) {
    const st = { n, grid: new Array(n * n).fill(0), score: 0, max: 0, moves: 0, undos: 3, seed, won: false, over: false, time: 0 };
    spawn(st); spawn(st); st.max = Math.max(...st.grid); return st;
  }
  function spawn(st) {
    const r = rng(st.seed + '-' + st.moves + '-' + st.grid.filter(Boolean).length);
    const empty = []; st.grid.forEach((v, i) => { if (!v) empty.push(i); });
    if (!empty.length) return -1; const i = empty[Math.floor(r() * empty.length)]; st.grid[i] = r() < 0.9 ? 2 : 4; return i;
  }
  function slide(grid, n, dir) {
    const g = grid.slice(), mv = [], merged = []; let gain = 0;
    for (let k = 0; k < n; k++) {
      const idx = []; for (let j = 0; j < n; j++) idx.push(dir === 'L' ? k * n + j : dir === 'R' ? k * n + (n - 1 - j) : dir === 'U' ? j * n + k : (n - 1 - j) * n + k);
      const src = idx.filter((i) => grid[i]); let w = 0;
      idx.forEach((i) => (g[i] = 0));
      for (let a = 0; a < src.length; a++) {
        const to = idx[w], v = grid[src[a]];
        if (a + 1 < src.length && grid[src[a + 1]] === v) {
          mv.push({ from: src[a], to, gone: true }, { from: src[a + 1], to, gone: true });
          g[to] = v * 2; gain += v * 2; merged.push(to); a++;
        } else { mv.push({ from: src[a], to }); g[to] = v; }
        w++;
      }
    }
    return { g, gain, mv, merged, moved: g.join() !== grid.join() };
  }
  const canMove = (st) => ['L', 'R', 'U', 'D'].some((d) => slide(st.grid, st.n, d).moved);

  function startClassic(n) {
    let st = S.games[n];
    if (!st || st.over) st = S.games[n] = newState(n, 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
    S.lastN = n; S.last = { mode: 'classic', n }; save();
    play(Object.assign({ mode: 'classic', st, title: `${SIZE_NAME[n]} ${n}×${n}`, from: 'home' }));
  }
  function newClassic(n) { S.games[n] = null; startClassic(n); }
  function startDaily() {
    const k = todayKey();
    if (!S.curD || S.curD.date !== k) { S.curD = newState(4, 'd2048-' + k); S.curD.date = k; S.curD.undos = 3; }
    S.last = { mode: 'daily' }; save();
    play({ mode: 'daily', st: S.curD, title: 'Tantangan Harian', from: 'home', target: 512 });
  }
  function startTT() { play({ mode: 'tt', st: newState(4, 't' + Date.now().toString(36)), title: 'Lawan Waktu', from: 'home', ttLeft: 180 }); }
  const prettyDate = (k) => { const [y, m, d] = k.split('-').map(Number); return `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][m - 1]} ${y}`; };

  function play(o) {
    G = Object.assign({ stack: [], paused: false, done: false, elapsed: o.st.time || 0 }, o);
    G.n = G.st.n = G.st.n || Math.round(Math.sqrt(G.st.grid.length)); G.target = G.target || TARGET[G.n];
    G.sub = G.mode === 'daily' ? `${prettyDate(todayKey())} · capai ${G.target}` : G.mode === 'tt' ? '3 menit · skor setinggi mungkin' : `Tersimpan otomatis · target ${(G.target)}`;
    renderGame(); show('game');
    requestAnimationFrame(() => { sizeBoard(); paintTiles(); updateStats(); });
  }
  function renderGame() {
    const tt = G.mode === 'tt';
    $('game').innerHTML = `<div class="gwrap">
      <div class="ghead"><button class="ibtn press" id="gBack" aria-label="Kembali">${ic('back')}</button>
        <div class="t"><b class="ttl">${esc(G.title)}</b><span id="gSub">${esc(G.sub)}</span></div>
        <span class="timer" id="gTimer" ${S.set.timer || tt ? '' : 'hidden'}>${ic('clock')}<span>00:00</span></span>
        <button class="ibtn press" id="gPause" aria-label="Jeda">${ic('pause')}</button></div>
      <div class="barea" id="bArea"><div class="bcard b2048" id="bCard"><div class="cells" id="cells"></div><div class="tiles" id="board" role="grid" aria-label="Papan 2048 ${G.n}×${G.n}"></div><div class="pause" id="pauseOv" hidden><b>Dijeda</b><button class="btn pri press" id="pRes">${ic('play')}Lanjut main</button></div></div></div>
      <div class="side">
        <div class="gstats"><span class="gstat card"><b id="sScore">0</b><span>Skor</span></span><span class="gstat card"><b id="sBest">0</b><span>${tt ? 'Rekor' : 'Terbaik'}</span></span><span class="gstat card"><b id="sMv">0</b><span>Langkah</span></span></div>
        <div class="goal card"><span class="r"><b id="goalT"></b><span id="goalS"></span></span><span class="bar"><i id="goalB"></i></span></div>
        <p class="swipe mut">Geser ke atas, bawah, kiri, atau kanan · tombol panah juga bisa</p>
        <div class="tools"><button class="tool press" id="tUndo" ${tt ? 'disabled' : ''}>${ic('undo')}Batal<span class="n" id="uN">3</span></button><button class="tool press" id="tNew">${ic('reset')}${tt ? 'Ulang' : 'Main baru'}</button></div>
        <div class="rules card wide"><b>Cara main</b>Geser papan: semua ubin ikut bergerak. Dua ubin sama yang bertemu bergabung jadi satu. Capai ubin ${(G.target)}!</div>
      </div></div>`;
    $('gBack').onclick = askLeave; $('gPause').onclick = () => setPause(!G.paused); $('pRes').onclick = () => setPause(false);
    $('tUndo').onclick = undo; $('tNew').onclick = askNew;
    bindSwipe();
  }
  let cellPx = 0, gapPx = 0;
  function sizeBoard() {
    if (!G) return; const a = $('bArea'); if (!a) return;
    const s = Math.max(160, Math.min(a.clientWidth, a.clientHeight, 640) - 2), n = G.n;
    const card = $('bCard'); card.style.width = s + 'px'; card.style.height = s + 'px';
    gapPx = Math.max(6, Math.round(s / (n * 11))); cellPx = (s - gapPx * (n + 1)) / n;
    let h = ''; for (let i = 0; i < n * n; i++) h += `<i style="left:${gapPx + (i % n) * (cellPx + gapPx)}px;top:${gapPx + ((i / n) | 0) * (cellPx + gapPx)}px;width:${cellPx}px;height:${cellPx}px"></i>`;
    $('cells').innerHTML = h;
  }
  const posOf = (i) => [gapPx + (i % G.n) * (cellPx + gapPx), gapPx + ((i / G.n) | 0) * (cellPx + gapPx)];
  let els = [], animT = [], animating = false;
  function tileEl(v, i, cls) {
    const el = document.createElement('div'), p = PAL[Math.min(lvOf(v), 15)], [x, y] = posOf(i), k = lvOf(v);
    el.className = 'tile'; el.style.width = el.style.height = cellPx + 'px'; el.style.transform = `translate(${x}px,${y}px)`;
    const fs = cellPx * (v < 100 ? 0.44 : v < 1000 ? 0.37 : v < 10000 ? 0.3 : 0.24);
    el.innerHTML = `<span class="ti${cls ? ' ' + cls : ''}" style="background:${p.bg};color:${p.ink};--c:${p.bg};--k:${Math.min(k, 10)};font-size:${fs.toFixed(1)}px">${v}${deco(k)}</span>`;
    $('board').appendChild(el); return el;
  }
  function deco(k) {
    if (k < 6 || theme().still) return '';
    const fx = window.TemaHidup ? TemaHidup.worldFor(theme()).fx : '';
    const d = { petals: '<circle cx="6" cy="6" r="4.5" fill="#fff" opacity=".6"/><circle cx="6" cy="6" r="1.8" fill="#FDE68A"/>', bubbles: '<path d="M1 7q2.5-4 5 0t5 0" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>', stars: '<path d="M6 1l1.4 3.2 3.4.4-2.5 2.3.7 3.4L6 8.6 3 10.3l.7-3.4L1.2 4.6l3.4-.4z" fill="#fff" opacity=".7"/>', snow: '<path d="M6 1v10M1.7 3.5l8.6 5M1.7 8.5l8.6-5" stroke="#fff" stroke-width="1.3" opacity=".75"/>', leaves: '<path d="M6 1C3 3 2 6 3 11c4-1 6-4 6-9-1-.5-2-1-3-1z" fill="#fff" opacity=".6"/>', fireflies: '<path d="M6 1C3 3 2 6 3 11c4-1 6-4 6-9-1-.5-2-1-3-1z" fill="#fff" opacity=".6"/>', pixels: '<rect x="2" y="2" width="3" height="3" fill="#fff" opacity=".7"/><rect x="7" y="7" width="3" height="3" fill="#fff" opacity=".5"/>' }[fx] || '<circle cx="6" cy="6" r="2.2" fill="#fff" opacity=".55"/>';
    return `<svg class="dc" viewBox="0 0 12 12" aria-hidden="true">${d}</svg>`;
  }
  function paintTiles() {
    if (!G || !$('board')) return; animT.forEach(clearTimeout); animT = []; animating = false;
    $('board').innerHTML = ''; els = new Array(G.n * G.n).fill(null);
    G.st.grid.forEach((v, i) => { if (v) els[i] = tileEl(v, i); });
  }
  function animate(res, sp) {
    animating = true; const next = new Array(G.n * G.n).fill(null), gone = [];
    const fast = document.body.classList.contains('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    res.mv.forEach((m) => { const el = els[m.from]; if (!el) return; const [x, y] = posOf(m.to); el.style.transform = `translate(${x}px,${y}px)`; if (m.gone) gone.push(el); else next[m.to] = el; });
    els = next;
    const t = setTimeout(() => {
      gone.forEach((el) => el.remove());
      res.merged.forEach((i) => (els[i] = tileEl(G.st.grid[i], i, 'pop')));
      if (sp >= 0) els[sp] = tileEl(G.st.grid[sp], sp, 'new');
      animating = false;
    }, fast ? 0 : 110);
    animT.push(t);
  }
  function snapshot() { return { grid: G.st.grid.slice(), score: G.st.score, max: G.st.max, moves: G.st.moves, over: G.st.over }; }
  function doMove(dir) {
    if (!G || G.done || G.paused || screen !== 'game' || !$('dialog').hidden || G.st.over) return;
    if (animating) paintTiles();
    const st = G.st, res = slide(st.grid, st.n, dir);
    if (!res.moved) { const c = $('bCard'); c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope'); return; }
    G.stack.push(snapshot()); if (G.stack.length > 20) G.stack.shift();
    st.grid = res.g; st.score += res.gain; st.moves++;
    const sp = spawn(st); animate(res, sp);
    const big = res.merged.length ? Math.max(...res.merged.map((i) => st.grid[i])) : 0;
    if (big) { sound(big >= 128 ? 'connect' : 'step', lvOf(big)); if (big >= 256) buzz(12); } else sound('tap');
    st.max = Math.max(st.max, ...st.grid);
    record(); updateStats(); persist();
    if (!st.won && st.max >= G.target) { st.won = true; persist(); setTimeout(winDlg, 330); return; }
    if (!canMove(st)) { st.over = true; persist(); setTimeout(overDlg, 420); }
  }
  function record() {
    const st = G.st;
    if (G.mode === 'classic') { const b = S.best[G.n]; if (st.score > b.score) b.score = st.score; if (st.max > b.tile) b.tile = st.max; }
    if (G.mode === 'tt' && st.score > S.tt.best) { G.ttRec = true; }
    save();
  }
  function undo() {
    if (!G || G.done || G.mode === 'tt') return;
    if (!G.stack.length) { toast('Belum ada langkah untuk dibatalkan.'); return; }
    if (G.st.undos <= 0) { toast('Jatah Batal untuk permainan ini sudah habis.'); sound('bad'); return; }
    const s = G.stack.pop(); Object.assign(G.st, s); G.st.over = false; G.st.undos--; paintTiles(); updateStats(); persist(); sound('tap');
  }
  function askNew() {
    if (!G) return;
    if (G.mode === 'tt') return startTT();
    dialog(G.mode === 'daily' ? 'Ulang tantangan hari ini?' : 'Main baru?', G.mode === 'daily' ? 'Papan harian akan dimulai lagi dari awal dengan urutan ubin yang sama.' : `Permainan ${G.n}×${G.n} yang sekarang (skor ${nf(G.st.score)}) akan diganti papan baru.`, [{ label: 'Batal', cancel: true, row: true }, { label: G.mode === 'daily' ? 'Ulang' : 'Main baru', kind: 'pri', row: true, act: () => { if (G.mode === 'daily') { S.curD = null; startDaily(); } else newClassic(G.n); } }]);
  }
  function updateStats() {
    if (!G || !$('sScore')) return; const st = G.st;
    $('sScore').textContent = nf(st.score); $('sMv').textContent = nf(st.moves);
    $('sBest').textContent = nf(G.mode === 'tt' ? Math.max(S.tt.best, st.score) : G.mode === 'daily' ? st.score : Math.max(S.best[G.n].score, st.score));
    let goal = G.target; if (st.won) { goal = G.target * 2; while (goal <= st.max) goal *= 2; } else { goal = 4; while (goal <= st.max && goal < G.target) goal *= 2; }
    $('goalT').textContent = G.mode === 'tt' ? 'Kejar skor tertinggi' : `Menuju ${(goal)}`;
    $('goalS').textContent = `ubin terbesar ${(st.max)}`;
    $('goalB').style.width = Math.min(100, Math.round(Math.log2(Math.max(2, st.max)) / Math.log2(goal) * 100)) + '%';
    $('uN').textContent = st.undos; $('tUndo').disabled = G.mode === 'tt' || !G.stack.length || st.undos <= 0;
  }
  function persist() {
    if (!G || G.mode === 'tt') return; G.st.time = Math.round(G.elapsed);
    if (G.mode === 'classic') S.games[G.n] = G.st; else S.curD = G.st;
    save();
  }
  function logDay() { const d = todayKey(); S.log[d] = (S.log[d] || 0) + 1; S.played++; }
  function winDlg() {
    if (!G) return; const st = G.st, t = theme(); sound('win'); buzz([10, 40, 20]); if (window.TemaHidup) TemaHidup.celebrate();
    const before = badgeState();
    const top = `<div class="wtile">${miniTile(G.target)}</div>`;
    if (G.mode === 'daily') {
      const k = todayKey(); let extra = '';
      if (!S.daily.done[k]) { const y = new Date(); y.setDate(y.getDate() - 1); S.daily.streak = S.daily.last === todayKey(y) ? S.daily.streak + 1 : 1; S.daily.best = Math.max(S.daily.best, S.daily.streak); S.daily.last = k; S.daily.done[k] = st.score; extra = ` · seri ${S.daily.streak} hari · +3 ${t.noun}`; }
      G.done = true; logDay(); S.curD = null; save(true);
      dialog('Tantangan selesai!', `Ubin ${G.target} tercapai dalam ${nf(st.moves)} langkah · skor ${nf(st.score)}${extra}`, [{ label: 'Kembali ke Beranda', kind: 'pri', cancel: true, act: () => show('home') }], top);
    } else {
      logDay(); save(true);
      dialog(t.path === 'pixel' ? 'KAMU MENANG!' : 'Kamu mencapai ' + (G.target) + '!', `${nf(st.moves)} langkah · skor ${nf(st.score)}${st.score >= S.best[G.n].score ? ' · rekor baru!' : ''} · +3 ${t.noun}`, [
        { label: `Lanjut main ${'→'} ${(G.target * 2)}`, kind: 'pri', cancel: true }, { label: `${ic('reset')}Main baru`, row: true, act: () => newClassic(G.n) }, { label: 'Beranda', row: true, act: () => show('home') }], top);
    }
    const nb = newBadges(before); if (nb.length) setTimeout(() => toast(`Lencana baru: ${nb.join(', ')}`), 900);
  }
  function overDlg() {
    if (!G) return; const st = G.st; sound('bad');
    if (G.mode === 'tt') return ttEnd('Papan penuh!');
    const before = badgeState(); if (G.mode === 'classic') logDay(); save(true);
    const canUndo = st.undos > 0 && G.stack.length;
    const btns = [];
    if (canUndo) btns.push({ label: `${ic('undo')}Batal langkah terakhir`, kind: 'pri', cancel: true, act: undo });
    btns.push({ label: `${ic('reset')}${G.mode === 'daily' ? 'Coba lagi' : 'Main baru'}`, row: true, kind: canUndo ? '' : 'pri', act: () => { if (G.mode === 'daily') { S.curD = null; startDaily(); } else newClassic(G.n); } });
    btns.push({ label: 'Beranda', row: true, cancel: !canUndo, act: () => show('home') });
    dialog('Papan penuh', `Tidak ada langkah lagi. Skor ${nf(st.score)} · ubin terbesar ${(st.max)}.${canUndo ? ` Masih ada ${st.undos} Batal, coba mundur beberapa langkah.` : ''}`, btns, `<div class="wtile">${miniBoard(G.n, st.grid, 130)}</div>`);
    const nb = newBadges(before); if (nb.length) setTimeout(() => toast(`Lencana baru: ${nb.join(', ')}`), 900);
  }
  function ttEnd(why) {
    if (!G || G.done) return; G.done = true; const sc = G.st.score, rec = sc > S.tt.best; S.tt.plays++; if (rec) S.tt.best = sc; logDay(); save(true);
    sound('win'); if (rec && sc && window.TemaHidup) TemaHidup.celebrate();
    dialog(rec && sc ? 'Rekor baru!' : why, `Skor ${nf(sc)} · ubin terbesar ${(G.st.max)}${rec && sc ? '' : ` · rekor kamu ${nf(S.tt.best)}`}.`, [
      { label: `${ic('reset')}Main lagi`, kind: 'pri', act: startTT }, { label: 'Kembali ke Beranda', cancel: true, act: () => show('home') }], `<div class="wbig">${nf(sc)}</div>`);
  }
  function miniTile(v) { const p = PAL[Math.min(lvOf(v), 15)]; return `<span class="ti big" style="background:${p.bg};color:${p.ink};--c:${p.bg};--k:10">${v}</span>`; }
  function setPause(v) { if (!G || G.done) return; G.paused = !!v; $('pauseOv').hidden = !G.paused; $('gPause').setAttribute('aria-label', G.paused ? 'Lanjut' : 'Jeda'); $('gPause').innerHTML = ic(G.paused ? 'play' : 'pause'); }
  function leaveGame() { if (G && !G.done) persist(); animT.forEach(clearTimeout); G = null; save(true); }
  let lastTick = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = (now - lastTick) / 1000; lastTick = now;
    if (!G || G.done || G.paused || screen !== 'game' || document.hidden || !$('dialog').hidden) return;
    G.elapsed += dt;
    if (G.mode === 'tt') { G.ttLeft -= dt; if (G.ttLeft <= 0) { G.ttLeft = 0; ttEnd('Waktu habis!'); } }
    const tm = $('gTimer'); if (tm) { tm.lastChild.textContent = fmt(G.mode === 'tt' ? G.ttLeft : G.elapsed); tm.classList.toggle('warn', G.mode === 'tt' && G.ttLeft < 20); }
    if (++tick % 40 === 0) persist();
  }, 250);
  // Geser & keyboard
  function bindSwipe() {
    const a = $('bArea'); let sx = 0, sy = 0, id = null;
    a.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; sx = e.clientX; sy = e.clientY; id = e.pointerId; });
    const end = (e) => {
      if (id !== e.pointerId) return; id = null; const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
      doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
    };
    a.addEventListener('pointerup', end); a.addEventListener('pointercancel', () => (id = null));
  }
  addEventListener('keydown', (e) => {
    if (screen !== 'game' || !G) return;
    const d = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', a: 'L', d: 'R', w: 'U', s: 'D' }[e.key];
    if (d) { e.preventDefault(); doMove(d); }
    if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undo(); }
  });

  // ---------- Beranda ----------
  function greeting() { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi!' : h < 15 ? 'Selamat siang!' : h < 18 ? 'Selamat sore!' : 'Selamat malam!'; }
  function streakNow() { const y = new Date(); y.setDate(y.getDate() - 1); return S.daily.last === todayKey() || S.daily.last === todayKey(y) ? S.daily.streak : 0; }
  function contInfo() {
    const k = todayKey();
    if (S.last && S.last.mode === 'daily' && S.curD && S.curD.date === k && !S.daily.done[k]) { const d = S.curD; return { cap: 'LANJUTKAN', ttl: 'Tantangan Harian 4×4', sm: `Skor ${nf(d.score)} · ubin ${(d.max)} · target 512`, go: startDaily, n: 4, grid: d.grid }; }
    const n = S.lastN || 4, st = S.games[n];
    if (st && !st.over) return { cap: 'LANJUTKAN', ttl: `${SIZE_NAME[n]} ${n}×${n}`, sm: `Skor ${nf(st.score)} · ubin ${(st.max)} · ${nf(st.moves)} langkah`, go: () => startClassic(n), n, grid: st.grid };
    return { cap: 'MAIN', ttl: `${SIZE_NAME[n]} ${n}×${n}`, sm: `Target ${(TARGET[n])} · geser dan gabungkan`, go: () => startClassic(n), n, grid: null };
  }
  function renderHome() {
    const t = theme(), ci = contInfo(), dk = todayKey(), dDone = S.daily.done[dk], sk = streakNow();
    const bestScore = Math.max(...SIZES.map((n) => S.best[n].score)), bestTile = Math.max(...SIZES.map((n) => S.best[n].tile));
    const modes = [
      ['cal', 'Tantangan Harian', dDone ? `<span class="done">Selesai · skor ${nf(dDone)}</span>` : sk ? `Capai 512 · seri ${sk} hari` : 'Capai 512 · papan baru', 'daily'],
      ['clock', 'Lawan Waktu', S.tt.best ? `3 menit · rekor ${nf(S.tt.best)}` : '3 menit, skor tertinggi', 'tt'],
      ['grid', 'Ukuran lain', '3×3 sampai 6×6', 'sizes'],
      ['chart', 'Statistik', 'Lencana & riwayat', 'stats']
    ];
    $('home').innerHTML = `<div class="wrap"><div class="hl">
      <header class="hhead">${LOGO}<h1>2048</h1><span class="pts card" aria-label="${totalStars()} ${t.noun}">${starSvg(true)}${totalStars()} ${esc(t.noun)}</span></header>
      <p class="greet">${greeting()} ${esc(GREET[t.id] || t.greet)}</p>
      <button class="cont press" id="hCont"><span class="mb">${miniBoard(ci.n, ci.grid, 52)}</span><span class="tx"><span class="cap">${ci.cap}</span><span class="ttl">${esc(ci.ttl)}</span><span class="sm">${esc(ci.sm)}</span></span>${ic('play')}</button>
      <div class="recs"><span class="rec card"><b>${nf(bestScore)}</b><span>Skor terbaik</span></span><span class="rec card"><b>${bestTile ? (bestTile) : '–'}</b><span>Ubin terbaik</span></span><span class="rec card"><b>${nf(S.played)}</b><span>Permainan</span></span></div>
      <div class="g2 modes">${modes.map(([i, a, b, go]) => `<button class="mode card press" data-go="${go}"><span class="mi">${ic(i)}</span><span class="mt"><b>${a}</b><span>${b}</span></span></button>`).join('')}</div>
      <div class="szrow">${SIZES.map((n) => `<button class="szb card press" data-size="${n}" aria-label="${SIZE_NAME[n]} ${n}×${n}"><b>${n}×${n}</b><span>${S.games[n] && !S.games[n].over ? 'lanjut' : S.best[n].tile ? 'ubin ' + (S.best[n].tile) : SIZE_NAME[n].toLowerCase()}</span></button>`).join('')}</div>
      <nav class="navrow" aria-label="Menu"><button class="navb press" data-go="themes">${ic('pal')}Tema</button><button class="navb press" data-go="howto">${ic('help')}Cara main</button><button class="navb press" data-go="settings">${ic('gear')}Atur</button></nav>
      </div><div class="hprev card"><span class="cap">${ci.grid ? 'PERMAINAN TERAKHIR' : 'PAPAN BARU'}${ci.grid ? ' · SKOR ' + esc(ci.sm.split(' · ')[0].replace('Skor ', '')) : ''}</span>${miniBoard(ci.n, ci.grid, 340)}<button class="btn pri press" id="hCont2" style="width:100%">${ic('play')}${ci.grid ? 'Lanjutkan' : 'Main'}</button></div></div>`;
    $('hCont').onclick = ci.go; $('hCont2').onclick = ci.go;
  }

  // ---------- Ukuran papan ----------
  function renderSizes() {
    $('sizes').innerHTML = `<div class="wrap"><div class="shead"><button class="ibtn press" data-back aria-label="Kembali">${ic('back')}</button><h2>Ukuran papan<span class="sub">Setiap ukuran punya rekor dan permainan tersimpan sendiri</span></h2></div>
      <div class="sbody"><div class="szgrid">${SIZES.map((n) => {
        const st = S.games[n], b = S.best[n], live = st && !st.over;
        return `<div class="sz card${n === S.lastN ? ' sel' : ''}"><button class="szgo press" data-size="${n}" aria-label="${live ? 'Lanjutkan' : 'Main'} ${n}×${n}">${miniBoard(n, live ? st.grid : null, 150)}<b>${n}×${n} · ${SIZE_NAME[n]}</b><span>Target ${(TARGET[n])} · ${b.score ? 'terbaik ' + nf(b.score) : 'belum main'}</span>${stars(sizeStars(n))}<span class="act">${ic('play')}${live ? `Lanjutkan · skor ${nf(st.score)}` : 'Main'}</span></button>${live ? `<button class="btn press szn" data-newsize="${n}">${ic('reset')}Main baru</button>` : ''}</div>`;
      }).join('')}</div>
      <div class="box card"><h3>Bintang per ukuran</h3><p class="mut" style="margin:0;font-size:13px;line-height:1.5;font-weight:600">★ ubin seperempat target · ★★ setengah target · ★★★ target tercapai. Contoh 4×4: 512, 1024, 2048.</p></div></div></div>`;
  }

  // ---------- Statistik & lencana ----------
  const BADGES = [
    ['play', 'Langkah pertama', 'Selesaikan 1 permainan', () => S.played >= 1],
    ['star', 'Lima ratus', 'Ubin 512', () => SIZES.some((n) => S.best[n].tile >= 512)],
    ['star', 'Seribu', 'Ubin 1024', () => SIZES.some((n) => S.best[n].tile >= 1024)],
    ['trophy', 'Juara 2048', 'Ubin 2048', () => SIZES.some((n) => S.best[n].tile >= 2048)],
    ['trophy', 'Melampaui', 'Ubin 4096', () => SIZES.some((n) => S.best[n].tile >= 4096)],
    ['zap', 'Kilat 3×3', 'Ubin 256 di 3×3', () => S.best[3].tile >= 256],
    ['grid', 'Maraton', 'Ubin 1024 di 6×6', () => S.best[6].tile >= 1024],
    ['flame', 'Seri seminggu', 'Harian 7 hari beruntun', () => S.daily.best >= 7],
    ['clock', 'Tangan cepat', 'Lawan Waktu skor 10.000', () => S.tt.best >= 10000],
    ['pal', 'Kolektor tema', 'Pakai 10 tema berbeda', () => S.tried.length >= 10]
  ];
  const badgeState = () => BADGES.map((b) => !!b[3]());
  const newBadges = (before) => BADGES.filter((b, i) => !before[i] && b[3]()).map((b) => b[1]);
  function renderStats() {
    const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { k: todayKey(d), l: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][d.getDay()] }; });
    const mx = Math.max(1, ...days.map((d) => S.log[d.k] || 0));
    const bestTile = Math.max(...SIZES.map((n) => S.best[n].tile));
    $('stats').innerHTML = `<div class="wrap"><div class="shead"><button class="ibtn press" data-back aria-label="Kembali">${ic('back')}</button><h2>Statistik</h2></div><div class="sbody">
      <div class="stgrid"><div class="stc card"><b>${nf(S.played)}</b><span>Permainan</span></div><div class="stc card"><b>${bestTile ? (bestTile) : '–'}</b><span>Ubin terbaik</span></div><div class="stc card"><b>${streakNow()}</b><span>Seri harian (terbaik ${S.daily.best})</span></div><div class="stc card"><b>${nf(S.tt.best)}</b><span>Rekor Lawan Waktu</span></div></div>
      <div class="box card"><h3>Rekor per ukuran</h3>${SIZES.map((n) => `<div class="kv"><span>${n}×${n} ${SIZE_NAME[n]}</span><b>${nf(S.best[n].score)} · ubin ${S.best[n].tile ? (S.best[n].tile) : '–'} ${stars(sizeStars(n))}</b></div>`).join('')}<div class="kv"><span>Total ${esc(theme().noun)}</span><b>${totalStars()}</b></div></div>
      <div class="box card"><h3>7 hari terakhir</h3><div class="week">${days.map((d) => `<div><i style="height:${Math.round((S.log[d.k] || 0) / mx * 64)}px"></i>${d.l}</div>`).join('')}</div></div>
      <div class="box card"><h3>Lencana</h3><div class="badges">${BADGES.map((b) => `<div class="bd${b[3]() ? '' : ' off'}"><span class="ic">${ic(b[0])}</span><span><b>${b[1]}</b><span>${b[2]}</span></span></div>`).join('')}</div></div>
    </div></div>`;
  }

  // ---------- Tema ----------
  function renderThemes() {
    const tot = totalStars(), open = THEMES.filter((t) => t.cost <= tot).length, cur = previewId;
    $('themes').innerHTML = `<div class="wrap"><div class="shead"><button class="ibtn press" data-back aria-label="Kembali">${ic('back')}</button><h2>Tema<span class="sub">${open} dari ${THEMES.length} terbuka · ubin, latar, suara, dan konfeti ikut tema</span></h2></div>
      <div class="sbody"><div class="thgrid">${THEMES.map((t) => {
        const locked = t.cost > tot, used = t.id === S.theme, sel = t.id === (previewId || S.theme);
        previewId = t.id; buildPalette();
        const fx = t.still ? '' : t.conf.slice(0, 4).map((c, i) => `<i class="fx" style="background:${c};left:${8 + i * 26}%;top:${12 + (i % 2) * 64}%;animation-delay:-${i * 0.6}s"></i>`).join('');
        const rad = t.path === 'pixel' ? 0 : t.path === 'soft' ? 10 : 7;
        const tl = [8, 64, 512].map((v) => { const p = PAL[lvOf(v)]; return `<span class="mt" style="background:${p.bg};color:${p.ink};border-radius:${rad}px;${t.path === 'glow' ? `box-shadow:0 0 10px ${p.bg}` : t.path === 'pixel' ? 'box-shadow:inset -3px -3px 0 rgba(0,0,0,.28)' : ''}">${v}</span>`; }).join('');
        const status = used ? `<b style="color:var(--acc);padding:0;font-size:11px">Dipakai</b>` : locked ? `${ic('lock')}${t.cost} ★` : 'Terbuka';
        return `<button class="thc press${sel ? ' sel' : ''}${locked ? ' locked' : ''}" data-th="${t.id}" aria-pressed="${sel}" aria-label="Tema ${t.name}${locked ? `, terkunci, butuh ${t.cost} bintang` : ''}"><span class="pv tiles3" style="background:${t.bg}">${fx}${tl}</span><b>${t.name}</b><small>${esc(tagsOf(t)[0])}</small><small>${status}</small></button>`;
      }).join('')}</div></div></div>`;
    previewId = cur; buildPalette();
  }
  function preview(id) {
    const t = byId(id), tot = totalStars(), locked = t.cost > tot;
    previewId = id === S.theme ? null : id; applyTheme();
    document.querySelectorAll('.thc').forEach((b) => { const s = b.dataset.th === id; b.classList.toggle('sel', s); b.setAttribute('aria-pressed', s); });
    const bar = $('thbar');
    bar.innerHTML = `<b>${esc(t.name)}${id === S.theme ? ' · sedang dipakai' : ''}</b><div class="tags">${tagsOf(t).map((x) => `<em>${esc(x)}</em>`).join('')}</div><div class="acts"><button class="btn press" id="thCancel">Batal</button><button class="btn pri press" id="thUse" ${locked ? 'disabled' : ''}>${locked ? `${ic('lock')}Butuh ${t.cost} ★` : id === S.theme ? 'Tutup' : 'Pakai tema'}</button></div>`;
    bar.hidden = false;
    $('thCancel').onclick = cancelPreview;
    $('thUse').onclick = () => { if (locked) return; S.theme = id; if (!S.tried.includes(id)) S.tried.push(id); previewId = null; save(); bar.hidden = true; applyTheme(); renderThemes(); sound('connect'); };
    sound('tap');
  }
  function cancelPreview() { const had = previewId; previewId = null; $('thbar').hidden = true; if (had) applyTheme(); if (screen === 'themes') renderThemes(); }


  // ---------- Cara main ----------
  function renderHow() {
    const steps = [
      ['Geser papan', 'Geser ke atas, bawah, kiri, atau kanan. Semua ubin ikut meluncur ke arah itu sejauh mungkin. Di keyboard, pakai tombol panah.'],
      ['Gabungkan', 'Dua ubin dengan angka sama yang bertabrakan bergabung jadi satu, nilainya dua kali lipat, dan skormu bertambah sebesar ubin baru.'],
      ['Ubin baru', 'Setiap langkah, satu ubin 2 (kadang 4) muncul di petak kosong. Kalau papan penuh dan tidak ada yang bisa digabung, permainan berakhir.'],
      ['Batal', 'Setiap permainan punya 3 Batal untuk mundur satu langkah. Saat papan penuh, kamu bisa memakainya untuk mencoba jalan lain.'],
      ['Target & bintang', '3×3 menuju 256, 4×4 menuju 2048, 5×5 menuju 4096, 6×6 menuju 8192. Setelah target tercapai, kamu boleh lanjut terus.'],
      ['Mode lain', 'Tantangan Harian: urutan ubin sama untuk semua orang, capai 512 dan kumpulkan seri. Lawan Waktu: skor setinggi mungkin dalam 3 menit.']
    ];
    $('howto').innerHTML = `<div class="wrap"><div class="shead"><button class="ibtn press" data-back aria-label="Kembali">${ic('back')}</button><h2>Cara main</h2></div><div class="sbody">${steps.map(([a, b], i) => `<div class="how card"><span class="n">${i + 1}</span><div><b>${a}</b><p>${b}</p></div></div>`).join('')}</div></div>`;
  }

  // ---------- Pengaturan ----------
  function renderSettings() {
    const sw = (k, a, b) => `<button class="setrow" role="switch" aria-checked="${!!S.set[k]}" data-sw="${k}"><span class="l"><b>${a}</b><span>${b}</span></span><span class="sw"></span></button>`;
    const ad = arenaData();
    $('settings').innerHTML = `<div class="wrap"><div class="shead"><button class="ibtn press" data-back aria-label="Kembali">${ic('back')}</button><h2>Pengaturan</h2></div><div class="sbody">
      <div class="card">${sw('sound', 'Suara', 'Bunyi saat ubin bergabung, ikut tema')}${sw('vib', 'Getar halus', 'Getaran kecil saat ubin besar terbentuk')}${sw('timer', 'Tampilkan waktu', 'Jam di pojok layar saat bermain')}${sw('motion', 'Kurangi gerakan', 'Matikan animasi latar dan geser ubin')}</div>
      <div class="box card"><h3>Progres dari Arena Logika</h3><p class="mut" style="margin:0;font-size:13px;line-height:1.5;font-weight:600">${ad ? `Arena menyimpan ubin terbaik ${(ad.best2048 || 0)}${ad.prog && ad.prog['2048'] ? ` dan skor terbaik ${nf(ad.prog['2048'].bestScore || 0)}` : ''}.` : 'Belum ada progres 2048 dari Arena di perangkat ini.'}</p><button class="btn press" id="btnImp" ${ad ? '' : 'disabled'}>${ic('download')}Ambil progres dari Arena</button></div>
      <div class="box card"><h3>Data</h3><p class="mut" style="margin:0;font-size:13px;font-weight:600">Permainan tersimpan otomatis di perangkat ini setiap langkah.</p><button class="btn press" id="btnReset" style="color:#DC2626">${ic('trash')}Hapus semua progres</button></div>
      <div class="ver">2048 · versi ${VER}</div></div></div>`;
    $('btnImp').onclick = () => { const n = importArena(); toast(n ? 'Progres 2048 dari Arena sudah dipindahkan.' : 'Progres Arena sudah ada di sini semua.'); renderSettings(); };
    $('btnReset').onclick = () => dialog('Hapus semua progres?', 'Rekor, permainan tersimpan, seri harian, dan lencana akan dihapus.', [{ label: 'Batal', cancel: true, row: true }, { label: 'Lanjut', kind: 'pri', row: true, act: () => dialog('Yakin? Ini tidak bisa dibatalkan.', 'Tekan Hapus untuk benar-benar menghapus progres.', [{ label: 'Batal', cancel: true, row: true }, { label: 'Hapus', kind: 'pri', row: true, act: () => { const keep = { theme: S.theme, tried: S.tried, set: S.set, imported: true }; S = Object.assign(defaults(), keep); save(true); applyTheme(); renderSettings(); toast('Progres sudah dihapus.'); } }]) }]);
  }

  // ---------- Klik global ----------
  document.addEventListener('click', (e) => {
    let b;
    if ((b = e.target.closest('[data-back]'))) return onBack();
    if ((b = e.target.closest('[data-go]'))) { const g = b.dataset.go; sound('tap'); if (g === 'daily') return startDaily(); if (g === 'tt') return startTT(); return show(g); }
    if ((b = e.target.closest('[data-newsize]'))) { const n = +b.dataset.newsize, st = S.games[n]; return dialog('Main baru?', `Permainan ${n}×${n} yang tersimpan (skor ${nf(st ? st.score : 0)}) akan diganti papan baru.`, [{ label: 'Batal', cancel: true, row: true }, { label: 'Main baru', kind: 'pri', row: true, act: () => newClassic(n) }]); }
    if ((b = e.target.closest('[data-size]'))) { sound('tap'); return startClassic(+b.dataset.size); }
    if ((b = e.target.closest('[data-th]'))) return preview(b.dataset.th);
    if ((b = e.target.closest('[data-sw]'))) { const k = b.dataset.sw; S.set[k] = !S.set[k]; save(); b.setAttribute('aria-checked', String(!!S.set[k])); applyTheme(); sound('tap'); }
  });

  // ---------- Tanpa zoom ----------
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => document.addEventListener(t, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('touchstart', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

  // ---------- PWA & update ----------
  let pendingReload = false;
  function maybeReload() { if (pendingReload && screen === 'home' && $('dialog').hidden) location.reload(); }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    let had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
      reg.update().catch(() => {}); setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } pendingReload = true; maybeReload(); });
  }
  addEventListener('pagehide', () => { if (G && !G.done) persist(); save(true); });

  let rsT; addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (screen === 'game') { sizeBoard(); paintTiles(); } else if (screen === 'home') renderHome(); }, 120); });

  // ---------- Mulai ----------
  let imported = 0; if (!S.imported) imported = importArena();
  applyTheme();
  show('home', { noanim: true });
  if (imported) setTimeout(() => toast('Progres 2048 dari Arena sudah dipindahkan ke sini.'), 600);
  window.__g2048 = { get G() { return G; }, get S() { return S; }, startClassic, startDaily, startTT, show, onBack, doMove, get screen() { return screen; } };
})();
