(function () {
'use strict';
const ING = window.ING, RECIPES = window.RECIPES, STAGES = window.STAGES, SHOP = window.SHOP, PF = window.Platform, T = window.T, L = window.LOCALE;
const N = 8, SAVE = 'fridge-pop-v4-' + L.PACK;
const $ = id => document.getElementById(id);
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const icon = k => '<svg aria-hidden="true"><use href="#i-' + k + '"/></svg>';
const _mix = (h, w, t) => { const p = s => parseInt(s, 16), a = [p(h.slice(1, 3)), p(h.slice(3, 5)), p(h.slice(5, 7))], b = [p(w.slice(1, 3)), p(w.slice(3, 5)), p(w.slice(5, 7))]; return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const TINT = {};
const tintV = k => TINT[k] || (TINT[k] = (c => [_mix(c, '#FFFFFF', .72), _mix(c, '#FFFFFF', .5), _mix(c, '#2B3A4E', .05)])((ING[k] && ING[k].bg) || '#CCCCCC'));
const img = k => { const t = tintV(k); return t[0] + ';--t2:' + t[1] + ';--t3:' + t[2]; }; // '--t1:' 뒤에 붙여 씀
const STAR = on => '<svg viewBox="0 0 24 24" class="' + (on ? 'on' : 'off') + '" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6L2.5 9.3l6.6-.8z" fill="#FFC93A" stroke="#D99A12" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const R = id => RECIPES.find(r => r.id === id);
const app = $('app');
const BASE = ['#', '##', '###', '####', '#####', '##/##', '###/###', '###/###/###', '#./##', '#../###', '###/.#.', '.##/##.', '##./.##', '#./#./##', '#./##/.#', '##/#./#.', '#../#../###']; // 5칸은 일자·큰 ㄴ자만 남김 (ㄴ자 긴 것·십자는 뺌)
const SHAPES = (() => {
  const toCells = s => { const c = []; s.split('/').forEach((row, y) => row.split('').forEach((ch, x) => { if (ch === '#') c.push([x, y]); })); return c; };
  const norm = c => { const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
  const seen = new Set(), out = [];
  BASE.forEach(b => { let c = toCells(b); for (let f = 0; f < 2; f++) { for (let r = 0; r < 4; r++) { c = norm(c.map(([x, y]) => [y, -x])); const k = JSON.stringify(c); if (!seen.has(k)) { seen.add(k); out.push(c); } } c = c.map(([x, y]) => [-x, y]); } });
  return out;
})();
const CONTINUE_COST = 200;
let S, RUN;

/* ---------------- 사운드: 콤보가 이어질수록 음이 올라감 ---------------- */
let AC = null;
/* iOS: 첫 터치 때 오디오를 깨우고, 앱이 다시 열리면 이어서 재생 */
function audioUnlock() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state !== 'running') { const p = AC.resume(); if (p && p.then) p.then(() => BGM.sync()).catch(e => LOG.err('resume', e)); } else BGM.sync();
    const b = AC.createBuffer(1, 1, 22050), src = AC.createBufferSource(); src.buffer = b; src.connect(AC.destination); src.start(0);
  } catch (e) {}
}
/* 게임 소리로 재생: 다이나믹 아일랜드·잠금화면에 'localhost' 음악 플레이어가 뜨지 않게 하고,
   다른 앱 음악과 함께 들리게 한다 (무음 스위치를 켜면 게임 소리도 꺼짐 — 일반 게임과 같음) */
try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {}
/* 배경 음악: bgm.m4a 를 받아 끊김 없이 반복 재생 */
const BGM = {
  buf: null, src: null, g: null, loading: false,
  async load() {
    if (this.buf || this.loading) return; this.loading = true;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const ab = await (await fetch('bgm.m4a')).arrayBuffer();
      this.buf = await new Promise((res, rej) => AC.decodeAudioData(ab, res, rej));
      LOG.ev('bgm loaded', { sec: Math.round(this.buf.duration) });
    } catch (e) { LOG.err('bgm load', e); }
    this.loading = false; this.sync();
  },
  sync() {
    const want = S && S.music !== false && !document.hidden;
    if (want && !this.buf) { this.load(); return; }
    if (want && !this.src && AC && AC.state === 'running') {
      try {
        const t = AC.currentTime, src = AC.createBufferSource(), g = AC.createGain();
        src.buffer = this.buf; src.loop = true; src.loopStart = 0.048; src.loopEnd = this.buf.duration;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.26, t + 1.2);
        src.connect(g); g.connect(AC.destination); src.start(0, 0.048); this.src = src; this.g = g;
      } catch (e) { LOG.err('bgm start', e); }
    } else if (!want && this.src) {
      const src = this.src, g = this.g; this.src = null;
      try { const t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.3); src.stop(t + 0.35); } catch (e) {}
    }
  }
};
['pointerdown', 'touchstart', 'touchend', 'click'].forEach(ev => addEventListener(ev, audioUnlock, { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && AC && AC.state !== 'running') { try { AC.resume().then(() => BGM.sync()); } catch (e) {} } else BGM.sync(); });
function tone(f, d, type, vol, delay) {
  if (!S || !S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state !== 'running') AC.resume();
    const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .08, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .03);
  } catch (e) {}
}
function noise(d, vol) {
  if (!S || !S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const len = AC.sampleRate * d, buf = AC.createBuffer(1, len, AC.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const src = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 900; src.buffer = buf; g.gain.value = vol || .12;
    src.connect(f); f.connect(g); g.connect(AC.destination); src.start();
  } catch (e) {}
}
/* 줄 터질 때 '쿵' 하는 저음 */
function boom(vol) {
  if (!S || !S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(42, t + .28);
    g.gain.setValueAtTime(Math.min(vol, .45), t); g.gain.exponentialRampToValueAtTime(.0001, t + .34);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .36);
  } catch (e) {}
}
const SCALE = [523, 587, 659, 784, 880, 1046, 1175, 1318, 1568];
const SFX = {
  pick: () => tone(660, .05, 'triangle', .05),
  place: () => { tone(180, .09, 'sine', .14); tone(360, .06, 'triangle', .05, .01); },
  clear: (lines, streak) => {
    const base = Math.min(streak, 6);
    noise(.25, .10 + lines * .03);
    for (let i = 0; i < 2 + lines; i++) tone(SCALE[Math.min(base + i, SCALE.length - 1)], .22, 'triangle', .09, i * .05);
    boom(.22 + lines * .06);
  },
  dish: () => [784, 988, 1318].forEach((f, i) => tone(f, .18, 'sine', .06, i * .06)),
  coin: () => { tone(1568, .06, 'square', .03); tone(2093, .12, 'square', .03, .05); },
  cat: () => { tone(760, .22, 'sawtooth', .03); tone(560, .3, 'sawtooth', .03, .18); },
  bad: () => tone(160, .1, 'square', .04),
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .3, 'triangle', .08, i * .1)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, .3, 'triangle', .07, i * .15)),
  alarm: () => [0, .25, .5, .75].forEach(d => tone(988, .18, 'square', .06, d))
};

/* ---------------- 저장 ---------------- */
function today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
/* Game Center 업적 점검 (iOS 앱에서만 동작, 이미 보낸 업적은 다시 보내지 않음) */
function gcCheck() {
  if (!PF.gcOn() || !PF._gcIn) return;
  const made = Object.keys(S.made).length;
  const want = { first_dish: made >= 1, dish_10: made >= 10, dish_50: made >= 50, combo_5: !!(RUN && RUN.streak >= 5), day_10: (S.clears || 0) >= 10, cooked_1: Object.keys(S.cooked).length >= 1 };
  S.gc = S.gc || {};
  Object.keys(want).forEach(k => { if (want[k] && !S.gc[k]) { S.gc[k] = 1; PF.gcUnlock(k); } });
}
function freshSave() { return { day: 1, stars: {}, coins: 200, made: {}, cooked: {}, preview: {}, boost: { clean: 1, regular: 1 }, noAds: false, allBook: false, sound: true, best: 0, hideIntro: '', clears: 0, adCoin: { d: '', n: 0 }, att: { n: 0, last: '' }, starter: false, pass: { left: 0, last: '' }, run: null }; }
function save() { try { S.run = RUN; localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} }
/* 저장 값이 깨져 있으면(null·숫자 아님) 그 항목만 기본값으로 되돌림 — 홈 화면이 그려지다 멈추지 않게 */
function fixSave() { const f = freshSave(); Object.keys(f).forEach(k => { const v = f[k]; if (typeof v === 'number' ? !Number.isFinite(S[k]) : v && typeof v === 'object' && (!S[k] || typeof S[k] !== 'object')) { try { LOG.err('save', k); } catch (e) {} S[k] = v; } }); }
/* 음식(나라)마다 기록이 따로라서, 튜토리얼 완료·구매한 것·소리 설정은 다른 음식 기록에서 이어받음 */
function shareSave() {
  Object.keys(L.PACKS_N).forEach(p => {
    if (p === L.PACK) return; let o; try { o = JSON.parse(localStorage.getItem('fridge-pop-v4-' + p)); } catch (e) {} if (!o || typeof o !== 'object') return;
    ['noAds', 'allBook', 'starter'].forEach(k => { if (o[k] === true) S[k] = true; });
    if (o.tutDone && o.tutV === 1 && !S.tutDone && !S.tutBook && !(S.run && S.run.tutorial)) {
      S.tutDone = 1; S.tutV = 1; if (o.hideIntro) S.hideIntro = o.hideIntro;
      ['sound', 'music', 'vibe'].forEach(k => { if (o[k] === false) S[k] = false; });
    }
  });
}
function load() { try { const d = JSON.parse(localStorage.getItem(SAVE)); if (d && d.day) { S = Object.assign(freshSave(), d); fixSave(); RUN = S.run; if (S.tutV !== 1) S.tutDone = 0; return; } } catch (e) {} S = freshSave(); RUN = null; }

/* ---------------- 레벨 ---------------- */
function stageOfDay(d) { let i = 0; window.STAGE_DAY.forEach((s, j) => { if (d >= s && j < STAGES.length) i = j; }); return i; }
function levelCfg(d) { return { stage: stageOfDay(d), target: Math.min(2 + Math.ceil(d / 2), 12), prefill: d <= 2 ? 0 : Math.min(3 + Math.floor(d / 2), 18), ice: d < 8 ? 0 : Math.min(2 + Math.floor((d - 8) / 3), 10) }; }
const ings = () => STAGES[RUN.stage].ing;
const availRecipes = () => RECIPES.filter(r => r.need.every(k => ings().includes(k)));
function newOrder(ex) {
  ex = ex || [];
  const av = availRecipes().filter(r => !ex.includes(r.id) && r.need.length <= (RUN.day <= 3 && RUN.mode === 'day' ? 2 : RUN.day <= 10 ? 3 : 4));
  const pool = av.length ? av : availRecipes().filter(r => !ex.includes(r.id));
  const td = todayDish(); if (pool.some(r => r.id === td.id) && Math.random() < .3) return { id: td.id, who: pick(window.WHO) };
  const unmade = pool.filter(r => !S.made[r.id]);
  const r = unmade.length && Math.random() < .5 ? pick(unmade) : pick(pool);
  return { id: r.id, who: pick(window.WHO) };
}
function pickShape() {
  const early = RUN.mode === 'day' && RUN.day <= 2, mid = RUN.mode === 'day' && RUN.day <= 5;
  const maxN = early ? 4 : mid ? 5 : 9;
  // 한 칸·두 칸 블록은 아주 드물게(약 1%, 2~3%)
  const w = n => (n === 1 ? .4 : n === 2 ? .9 : n === 3 ? 12 : n === 4 ? 22 : n === 5 ? 4 : n === 6 ? 2 : 1);
  const cnt = n => SHAPES.filter(d => d.length === n).length;
  const pool = SHAPES.filter(c => c.length <= maxN);
  let tot = 0; pool.forEach(c => { tot += w(c.length) / cnt(c.length); });
  let r = Math.random() * tot;
  for (const c of pool) { r -= w(c.length) / cnt(c.length); if (r <= 0) return c; }
  return pool[pool.length - 1];
}
function newPiece() {
  const u = ings(), pool = [];
  RUN.orders.forEach(o => R(o.id).need.forEach(k => pool.push(k, k, k)));
  const one = () => (Math.random() < .7 && pool.length ? pick(pool) : pick(u));
  const mono = Math.random() < .4, base = one();
  return { cells: pickShape().map(([x, y]) => ({ x, y, k: mono ? base : one() })) };
}
const emptyGrid = () => Array.from({ length: N }, () => Array(N).fill(null));
function newRun(mode, opts) {
  try { LOG.ev('run', { mode, day: S.day }); } catch (e) {}
  opts = opts || {};
  const tutorial = mode === 'tutorial'; if (tutorial) mode = 'day';
  const d = tutorial ? 1 : S.day, cfg = mode === 'day' ? levelCfg(d) : { stage: stageOfDay(S.day), target: 0, prefill: 6, ice: 0 };
  if (opts.clean) { cfg.prefill = 0; cfg.ice = 0; }
  if (opts.regular) cfg.target = Math.max(1, cfg.target - 1);
  RUN = { mode, day: d, stage: cfg.stage, target: cfg.target, served: 0, placed: 0, continued: 0, score: 0, streak: 0, grid: emptyGrid(), ice: {}, tray: [], orders: [], tut: tutorial, tutorial: tutorial, items: { clean: !!opts.clean, regular: !!opts.regular } };
  if (tutorial) RUN.target = 1;
  RUN.orders = [newOrder()]; if (mode === 'endless' || cfg.target > 1) RUN.orders.push(newOrder([RUN.orders[0].id]));
  if (RUN.tut) {
    const r0 = RECIPES[0], r1 = RECIPES[1], [a, b] = r0.need;
    RUN.orders = [{ id: r0.id, who: window.WHO[6] }, { id: r1.id, who: window.WHO[7] }];
    [a, b, a, b, a, b].forEach((k, x) => { RUN.grid[7][x] = k; });
    RUN.tray = [{ cells: [{ x: 0, y: 0, k: a }, { x: 1, y: 0, k: b }] }, newPiece(), newPiece()];
  } else {
    let n = 0, guard = 0;
    while (n < cfg.prefill && guard++ < 500) { const x = rnd(N), y = rnd(N); if (RUN.grid[y][x]) continue; RUN.grid[y][x] = pick(ings()); if (fullLines(RUN.grid).length) { RUN.grid[y][x] = null; continue; } n++; }
    const filled = []; for (let i = 0; i < N * N; i++) if (RUN.grid[Math.floor(i / N)][i % N]) filled.push(i);
    for (let i = 0; i < cfg.ice && filled.length; i++) RUN.ice[filled.splice(rnd(filled.length), 1)[0]] = 1;
    RUN.tray = [newPiece(), newPiece(), newPiece()];
  }
}

/* ---------------- 화면 ---------------- */
let curScreen = '';
function showScreen(s) { if (curScreen && curScreen !== s) quickLoader(s === 'home' ? 900 : 1100); curScreen = s; if (s !== 'play') { const tb = $('tutBub'); if (tb) tb.remove(); } app.classList.remove('s-home', 's-level', 's-play'); app.classList.add('s-' + s); app.classList.toggle('endless', s === 'play' && RUN && RUN.mode === 'endless'); app.classList.toggle('noads', !!S.noAds); }
function coinsUI() { document.querySelectorAll('.cv').forEach(e => { e.textContent = S.coins.toLocaleString(); }); }
const totalStars = () => Object.values(S.stars).reduce((a, b) => a + b, 0);
function staticTexts() {
  const MC = [['#FF7A5C', '#C94A2E'], ['#FFCB4D', '#C98A06'], ['#5C8FEB', '#3460B8'], ['#FFFFFF', '#B9C6CC'], ['#A983E8', '#7650BC']];
  $('logoT').innerHTML = '<img class="logoimg" src="logo.png" alt="Recipop" draggable="false">';
  $('logoS').textContent = T('sub'); $('hEndlessT').textContent = T('endless'); $('hBookT').textContent = T('book');
  $('bannerT').innerHTML = T('bannerAd'); $('bannerRm').textContent = T('removeAds');
  $('bookT').textContent = T('book'); $('bookNote').textContent = T('bookNote'); $('shopT').textContent = T('shop'); $('shopDemo').textContent = T('demo');
  $('catT').textContent = T('catT'); $('catS').textContent = T('catS');
}
function fallingBlocks() {
  // 냉장고 문에 붙은 재료 스티커 몇 장
  const keys = Object.keys(ING), spots = [[11, 7, -12], [84, 8, 10], [14, 49, 8], [82, 45, -8]];
  $('deco').innerHTML = spots.map(([x, y, r], i) => '<svg style="left:' + x + '%;top:' + y + '%;transform:translate(-50%,-50%) rotate(' + r + 'deg)" viewBox="-5 -5 74 74"><use href="#i-' + keys[(i * 5) % keys.length] + '"/></svg>').join('');
}
function claimPass() {
  if (!S.pass || S.pass.left <= 0 || S.pass.last === today()) return;
  S.pass.left--; S.pass.last = today(); S.coins += 200; save(); coinsUI(); setTimeout(() => toast(T('passGot')), 600);
}
/* 오늘의 요리: 날짜로 정해지고, 지금 냉장고 단계에서 나올 수 있는 요리 중에서 고름 */
function todayDish() {
  const st = STAGES[stageOfDay(S.day)].ing, pool = RECIPES.filter(r => r.need.length <= 3 && r.need.every(k => st.includes(k)));
  const key = today(); let h = 7; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool.length ? pool[h % pool.length] : RECIPES[0];
}
function renderToday() {
  const r = todayDish();
  $('hToday').onclick = () => openRecipe(r.id);
  $('hTodayArt').innerHTML = window.dishSVG(r.art, 9); $('hTodayL').textContent = T('todayL'); $('hTodayN').textContent = r.n; $('hTodayS').textContent = T('todayS');
  const el = $('hTodayN'); el.style.fontSize = ''; let fs = 19; while (fs > 13 && el.scrollWidth > el.clientWidth + 1) { fs--; el.style.fontSize = fs + 'px'; }
}
/* 출석 도장 7일 */
const ATT = [50, 50, 100, 100, 150, 200, 500];
function renderAtt() {
  if (!S.att) S.att = { n: 0, last: '' };
  const can = S.att.last !== today(); if (can && S.att.n >= 7) S.att.n = 0;
  $('hAttT').textContent = T('attT'); $('hAttS').textContent = can ? T('attS') : T('attDone');
  $('hStamps').innerHTML = ATT.map((c, i) => '<span class="' + (i < S.att.n ? 'on' : can && i === S.att.n ? 'now' : '') + '"' + (can && i === S.att.n ? ' id="attNow"' : '') + '>' + (i < S.att.n ? '✓' : can && i === S.att.n ? T('attNow') : c) + '<small>' + T('day7', { n: i + 1 }) + '</small></span>').join('');
  const b = $('attNow'); if (b) b.onclick = () => { const c = ATT[S.att.n]; S.att.n++; S.att.last = today(); S.coins += c; save(); coinsUI(); SFX.coin(); PF.haptic([20, 30, 40]); toast(T('attGot', { n: c })); renderAtt(); };
}
function renderHome() {
  claimPass();
  coinsUI();
  renderToday(); renderAtt(); $('hBestS').textContent = S.best ? 'BEST ' + S.best.toLocaleString() : '';
  $('hPlayT').textContent = RUN && RUN.mode === 'day' ? T('contDay', { n: RUN.day }) : T('playDay', { n: S.day });
  $('hBookN').textContent = Object.keys(S.made).length + '/' + RECIPES.length;
  showScreen('home'); fitLogo();
}
function fitLogo() {
  const el = $('logoT'); if (!el.clientWidth || el.querySelector('img')) return; let fs = 64; el.style.setProperty('--fs', fs + 'px');
  while (fs > 26 && (el.scrollWidth > el.clientWidth + 1 || el.offsetHeight > fs * 1.3)) { fs -= 2; el.style.setProperty('--fs', fs + 'px'); }
}
addEventListener('resize', () => { if (app.classList.contains('s-home')) fitLogo(); });
document.addEventListener('click', e => {
  if (e.target.closest('[data-shop]')) openShop();
  if (e.target.closest('[data-home]')) renderHome();
  const c = e.target.closest('[data-close]'); if (c) close(c.dataset.close);
});
$('hPlay').onclick = () => { if (RUN && RUN.mode === 'day') enterPlay(); else levelScreen(); };
$('hEndless').onclick = () => {
  if (RUN && RUN.mode === 'endless') { enterPlay(); return; }
  const go = () => { newRun('endless'); save(); enterPlay(); };
  if (RUN && RUN.mode === 'day') ask(T('endQ'), T('endD', { n: RUN.day }), T('endOk')).then(ok => { if (ok) go(); }); else go();
};
$('hBook').onclick = () => { quickLoader(900); renderBook(); open('bookM'); };
$('backBtn').onclick = () => { if (RUN && RUN.tutorial) { say(T('tutStay'), 2500); return; } save(); hideHand(); renderHome(); toast(T('saved')); };
$('hMenu').onclick = openMenu; $('pMenu').onclick = openMenu;

/* 시작 전 화면 (영상의 Adventure 레벨 화면처럼) */
function levelScreen(pre, forceNudge) {
  pre = pre || {}; const d = S.day, cfg = levelCfg(d), sel = { clean: !!(pre.clean && S.boost.clean > 0), regular: !!(pre.regular && S.boost.regular > 0) };
  const draw = () => {
    const t = Math.max(1, cfg.target - (sel.regular ? 1 : 0));
    $('lvTitle').textContent = T('day', { n: d }); $('lvSub').textContent = STAGES[cfg.stage].n;
    // 미리보기 판: 미리 채워질 칸 모양
    const preN = sel.clean ? 0 : cfg.prefill, iceN = sel.clean ? 0 : cfg.ice;
    let seed = d * 9301; const rr = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const cellsP = Array(64).fill(''); const keys = STAGES[cfg.stage].ing;
    for (let i = 0, put = 0; put < preN && i < 400; i++) { const j = Math.floor(rr() * 64); if (!cellsP[j]) { cellsP[j] = keys[Math.floor(rr() * keys.length)]; put++; } }
    let ic = 0; const mini = cellsP.map(k => { if (k && ic < iceN && rr() < .5) { ic++; return '<i class="ice"></i>'; } return k ? '<i class="f" style="--t1:' + img(k) + '"></i>' : '<i></i>'; }).join('');
    $('lvBoard').innerHTML = '<div class="mini">' + mini + '</div>';
    $('lvGoal').innerHTML = '<span>' + T('goal', { n: t }) + '</span>' + (iceN ? '<span class="note2">' + T('iceNote') + '</span>' : '');
    const pb = (k, n, d2, svg) => '<button class="pb' + (sel[k] ? ' on' : '') + '" type="button" data-k="' + k + '"><span class="q">' + (S.boost[k] > 0 ? T('have', { n: S.boost[k] }) : T('coinN', { n: SHOP.find(s => s.coin && s.grant[k]).coin })) + '</span>' + svg + '<b>' + n + '</b><span>' + d2 + '</span></button>';
    $('lvBoosts').innerHTML = pb('clean', T('bClean'), T('bCleanD'), BICON.clean) +
      pb('regular', T('bReg'), T('bRegD'), BICON.regular);
    $('lvItemH').textContent = T('itemH');
    $('lvGo').textContent = T('start');
    $('lvBoosts').querySelectorAll('.pb').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (!sel[k] && S.boost[k] <= 0) {
        const it = SHOP.find(s => s.grant[k]);
        if (S.coins < it.coin) { toast(T('noCoin')); SFX.bad(); return; }
        ask(it.n, T('buyQ', { n: it.coin }), T('buyOk')).then(ok => { if (!ok) return; S.coins -= it.coin; S.boost[k] += it.grant[k]; coinsUI(); SFX.coin(); save(); sel[k] = true; draw(); });
        return;
      }
      sel[k] = !sel[k]; SFX.pick(); draw();
    });
  };
  $('lvGo').onclick = () => { nudgeOff(); ['clean', 'regular'].forEach(k => { if (sel[k]) S.boost[k]--; }); newRun('day', sel); save(); enterPlay(); };
  draw(); showScreen('level');
  if (S.tutDone && (forceNudge || !S.itemSeen)) { S.itemSeen = 1; save(); setTimeout(() => { if (curScreen === 'level') nudge(document.querySelector('#lvBoosts .pb'), T('itemNudge')); }, 500); }
}

/* ---------------- 플레이 렌더 ---------------- */
const gridEl = $('grid'), cells = [];
for (let i = 0; i < N * N; i++) { const c = document.createElement('div'); c.className = 'cell'; gridEl.appendChild(c); cells.push(c); }
function enterPlay() {
  try { const fl = fullLines(RUN.grid); if (fl.length) { LOG.ev('repair full lines', { n: fl.length }); fl.forEach(l => lineCells(l).forEach(([x, y]) => { RUN.grid[y][x] = null; })); save(); } } catch (e) { LOG.err('repair', e); } showScreen('play'); renderPlay(); if (!RUN.tray.some(p => p && anyFit(p))) setTimeout(stuck, 600); }
function renderTop() {
  coinsUI();
  if (RUN.mode === 'day') {
    $('pDay').textContent = RUN.tutorial ? T('tutTag') : T('day', { n: RUN.day }); $('pTxt').textContent = RUN.served + ' / ' + RUN.target;
    $('pFill').style.width = Math.min(100, RUN.served / RUN.target * 100) + '%';
    { const pi = $('pItems'), it = RUN.items || {}; if (pi) pi.innerHTML = ['clean', 'regular'].filter(k => it[k]).map(k => '<span class="pchip">' + BICON[k] + '<b>' + T(k === 'clean' ? 'bClean' : 'bReg') + '</b><i>' + T('ipTag') + '</i></span>').join(''); }
  } else { { const pi = $('pItems'); if (pi) pi.innerHTML = ''; } $('scoreV').textContent = RUN.score.toLocaleString(); $('bestV').textContent = Math.max(S.best, RUN.score).toLocaleString(); }
}
function renderGrid(newIdx) {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, c = cells[i], k = RUN.grid[y][x];
    c.className = 'cell' + (k ? ' f' : '') + (RUN.ice[i] ? ' ice' : '') + (newIdx && newIdx.has(i) ? ' in' : '');
    if (k) { const t = tintV(k); c.style.setProperty('--t1', t[0]); c.style.setProperty('--t2', t[1]); c.style.setProperty('--t3', t[2]); }
    const want = k || ''; if (c.dataset.k !== want) { c.innerHTML = k ? icon(k) : ''; c.dataset.k = want; }
  }
}
const needHTML = r => r.need.map(k => '<span style="--t1:' + img(k) + '" title="' + ING[k].n + '">' + icon(k) + '</span>').join('');
function renderOrders() {
  $('orders').innerHTML = RUN.orders.map((o, i) => { const r = R(o.id);
    return '<div class="order" id="ord' + i + '">' + window.dishSVG(r.art, i + 3, 'art') + '<div class="t"><span class="who">' + T('order', { w: o.who }) + '</span><span class="dish">' + r.n + '</span><span class="need">' + needHTML(r) + '</span></div></div>'; }).join('')
    + (RUN.orders.length < 2 ? '<div class="order empty">' + (RUN.mode === 'day' ? T('lastGuest') : '') + '</div>' : '');
  requestAnimationFrame(fitDishes);
}
/* 긴 요리 이름: 글자를 조금씩 줄이고, 그래도 길면 두 줄로 */
function fitDishes() {
  document.querySelectorAll('#orders .dish').forEach(el => {
    el.classList.remove('two'); let fs = 16; el.style.fontSize = fs + 'px';
    while (fs > 11 && el.scrollWidth > el.clientWidth + 1) { fs--; el.style.fontSize = fs + 'px'; }
    if (el.scrollWidth > el.clientWidth + 1) { el.classList.add('two'); el.style.fontSize = '12px'; }
  });
}
const dims = p => [Math.max(...p.cells.map(c => c.x)) + 1, Math.max(...p.cells.map(c => c.y)) + 1];
function pieceHTML(p, size, gap) {
  const [w, h] = dims(p); let s = '<div class="piece" style="grid-template-columns:repeat(' + w + ',' + size + 'px);gap:' + gap + 'px">';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = p.cells.find(q => q.x === x && q.y === y);
    s += c ? '<div class="pc" style="width:' + size + 'px;height:' + size + 'px;--t1:' + img(c.k) + '">' + icon(c.k) + '</div>' : '<div style="width:' + size + 'px;height:' + size + 'px"></div>'; }
  return s + '</div>';
}
function renderTray() {
  const tr = $('tray').getBoundingClientRect(), slotW = (tr.width - 12) / 3, slotH = tr.height || 110, m = metrics();
  const cell = m.size || 40;
  $('tray').innerHTML = RUN.tray.map((p, i) => { if (!p) return '<div class="slot used"></div>';
    const [w, h] = dims(p);
    const sz = Math.max(14, Math.floor(Math.min(cell * .72, (slotW * .86) / Math.max(w, 3) - 2, (slotH * .84) / Math.max(h, 3) - 2)));
    return '<div class="slot' + (anyFit(p) ? '' : ' nofit') + '" data-i="' + i + '">' + pieceHTML(p, sz, 2) + '</div>'; }).join('');
  document.querySelectorAll('.slot[data-i]').forEach(el => el.addEventListener('pointerdown', e => startDrag(+el.dataset.i, e, el)));
}
function renderPlay() { renderCombo(); renderTop(); renderGrid(); renderOrders(); requestAnimationFrame(() => { renderTray(); tutBubble(); }); if (RUN.tut && RUN.placed === 0 && !RUN.introDone) { RUN.introDone = 1; setTimeout(() => coachIntro(() => setTimeout(showHand, 300)), 500); } else if (RUN.tut && RUN.placed === 0) { setTimeout(showHand, 450); setTimeout(() => { if (RUN && RUN.tut && RUN.placed === 0) { const sl = document.querySelector('.slot[data-i]'); if (sl) sl.classList.add('coachhl'); } }, 700); } }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2700); }

/* 첫 판 튜토리얼: 게임 방법을 단계별로 설명하며 보여 줌 (화면을 막고, 짚는 곳은 깜빡임) */
/* 안내 카드·말풍선은 화면 전체가 아니라 앱 화면 폭 안에 맞춤 */
const appBox = () => { const r = app.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width, c: r.left + r.width / 2 }; };
function coach(steps, done) {
  if ($('coach')) return;
  let i = 0; const el = document.createElement('div'); el.id = 'coach'; document.body.appendChild(el);
  const clearHl = () => document.querySelectorAll('.coachhl').forEach(e => e.classList.remove('coachhl'));
  const end = () => { clearHl(); el.remove(); if (done) done(); };
  const draw = () => {
    const st = steps[i], last = i === steps.length - 1;
    const hs = st.hl ? st.hl().filter(Boolean) : [];
    const cy = hs.length ? hs.reduce((a, e) => { const r = e.getBoundingClientRect(); return a + r.top + r.height / 2; }, 0) / hs.length : null;
    { const ab = appBox(); el.style.left = ab.l + 'px'; el.style.right = Math.max(0, window.innerWidth - ab.r) + 'px'; el.style.width = 'auto'; }
    el.className = (cy !== null && cy > window.innerHeight * 0.45) ? 'top' : '';
    el.innerHTML = '<div class="cbox">' + (steps.length > 1 ? '<div class="cdots">' + steps.map((_, k) => '<i class="' + (k <= i ? 'on' : '') + '"></i>').join('') + '</div>' : '') + '<b>' + st.t + '</b><p>' + st.d + '</p>' + (st.x ? st.x() : '') + '<button class="cta green" type="button" id="coNext">' + (st.btn || (last ? T('coachGo') : T('nextStep'))) + '</button></div>';
    clearHl(); hs.forEach(e => e.classList.add('coachhl'));
    $('coNext').onclick = () => { SFX.pick(); if (last) end(); else { i++; draw(); } };
  };
  draw();
}
function coachIntro(done) {
  coach([
    { t: T('co1T'), d: T('co1D'), hl: () => Array.from(document.querySelectorAll('.slot[data-i]')) },
    { t: T('co2T'), d: T('co2D'), hl: () => cells.slice(N * (N - 1)) },
    { t: T('tpGoT'), d: T('tpGoD'), btn: T('tpGoBtn') }
  ], done);
}
/* 한 줄을 깬 뒤: 차례차례 설명 (다음 단계 버튼으로 천천히) */
function coachAfter(done) {
  coach([
    { t: T('tpB1T'), d: T('tpB1D') },
    { t: T('tpB2T'), d: T('tpB2D', { a: ING[RECIPES[0].need[0]].n, b: ING[RECIPES[0].need[1]].n, d: RECIPES[0].n }) },
    { t: T('tpB3T'), d: T('tpB3D'), hl: () => [$('ord0'), $('ord1'), $('pFill') && $('pFill').parentElement] },
    { t: T('co4T'), d: T('co4D') },
    { t: T('tpItT'), d: T('tpItD'), x: () => '<div class="citems"><div class="ci">' + BICON.clean + '<b>' + T('bClean') + '</b><span>' + T('bCleanD') + '</span></div><div class="ci">' + BICON.regular + '<b>' + T('bReg') + '</b><span>' + T('bRegD') + '</span></div></div>' },
    { t: T('tpB5T'), d: T('tpB5D'), btn: T('tutDoneGo') }
  ], done);
}
/* 튜토리얼 말풍선: 줄만 깨면 된다는 것을 알려 줌 */
function tutBubble() {
  let b = $('tutBub');
  if (!RUN || !RUN.tut || !app.classList.contains('s-play')) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'tutBub'; document.body.appendChild(b); }
  b.textContent = RUN.placed === 0 ? T('tutLine1') : T('tutLine2');
  /* 조각·채워진 줄을 가리지 않도록 빈 칸 위쪽(둘째 줄 높이)에 띄움. 두 번째 문구는 몇 초 뒤 사라짐 */
  const g = cells[N + 1].getBoundingClientRect(); b.style.top = g.top + 'px'; { const ab = appBox(); b.style.left = ab.c + 'px'; b.style.width = Math.min(ab.w * 0.9, 340) + 'px'; }
  if (RUN.placed > 0 && !RUN.bubT) RUN.bubT = setTimeout(() => { const x = $('tutBub'); if (x) x.remove(); if (RUN) RUN.bubOff = 1; }, 6000);
  if (RUN.bubOff) b.remove();
}
/* 튜토리얼 손가락 */
function showHand() {
  const slot = document.querySelector('.slot[data-i="0"]'); if (!slot || !RUN || !RUN.tut || RUN.placed) return;
  const pc = slot.querySelector('.piece') || slot, a = pc.getBoundingClientRect(), c1 = cells[62].getBoundingClientRect(), c2 = cells[63].getBoundingClientRect(), hd = $('hand');
  hd.style.setProperty('--x0', (a.left + a.width / 2 - 24) + 'px'); hd.style.setProperty('--y0', (a.top + a.height / 2 - 7) + 'px');
  hd.style.setProperty('--x1', ((c1.left + c2.right) / 2 - 24) + 'px'); hd.style.setProperty('--y1', (c1.top + c1.height / 2 - 7) + 'px');
  cells[62].classList.add('tgt'); cells[63].classList.add('tgt'); hd.classList.add('on');
}
function hideHand() { $('hand').classList.remove('on'); cells.forEach(c => c.classList.remove('tgt')); }
window.addEventListener('resize', () => { if (RUN && app.classList.contains('s-play')) { renderTray(); fitDishes(); } if ($('hand').classList.contains('on')) showHand(); });

/* ---------------- 게임 로직 ---------------- */
function fits(p, bx, by, g) { g = g || RUN.grid; return p.cells.every(c => { const x = bx + c.x, y = by + c.y; return x >= 0 && y >= 0 && x < N && y < N && !g[y][x]; }); }
function anyFit(p) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (fits(p, x, y)) return true; return false; }
function fullLines(g) { const L2 = []; for (let y = 0; y < N; y++) if (g[y].every(Boolean)) L2.push({ t: 'r', i: y }); for (let x = 0; x < N; x++) if (g.every(r => r[x])) L2.push({ t: 'c', i: x }); return L2; }
const lineCells = l => Array.from({ length: N }, (_, j) => (l.t === 'r' ? [j, l.i] : [l.i, j]));
function dishFor(set) {
  let best = null;
  RECIPES.forEach(r => { if (!r.need.every(k => set.has(k))) return;
    const sc = (RUN.orders.some(o => o.id === r.id) ? 1000 : 0) + (S.made[r.id] ? 0 : 100) + r.need.length * 10;
    if (!best || sc > best.sc) best = { r, sc }; });
  return best && best.r;
}
let busy = false;
function place(i, bx, by) {
  const p = RUN.tray[i], placed = new Set();
  p.cells.forEach(c => { RUN.grid[by + c.y][bx + c.x] = c.k; placed.add((by + c.y) * N + bx + c.x); });
  RUN.tray[i] = null; RUN.placed++; RUN.score += p.cells.length; hideHand(); tutBubble(); if (RUN.tut && RUN.placed === 1) { nudgeOff(); S.coachSeen = 1; }
  renderGrid(placed); SFX.place(); PF.haptic(10);
  const lines = fullLines(RUN.grid);
  try { LOG.ev('place', { day: RUN.day, mode: RUN.mode, n: p.cells.length, at: [bx, by], lines: lines.length, fill: RUN.grid.map(r => r.map(v => v ? 1 : 0).join('')).join('/') }); } catch (e) {}
  if (!lines.length) { if (RUN.streak) { RUN.life = (RUN.life || 0) - 1; if (RUN.life <= 0) RUN.streak = 0; } renderCombo(); renderTop(); after(); return; }
  busy = true; RUN.streak++; RUN.life = COMBO_LIFE; renderCombo(true);
  const origin = (() => { let sx = 0, sy = 0; placed.forEach(idx => { sx += idx % N; sy += Math.floor(idx / N); }); return [sx / placed.size, sy / placed.size]; })();
  const results = lines.map(l => dishFor(new Set(lineCells(l).map(([x, y]) => RUN.grid[y][x]))));
  const centers = lines.map(lineCenter);
  const clear = new Map(); lines.forEach(l => lineCells(l).forEach(([x, y]) => clear.set(y * N + x, RUN.grid[y][x])));
  const willEmpty = (() => { const g = RUN.grid.map(r => r.slice()); clear.forEach((k, idx) => { if (!RUN.ice[idx]) g[Math.floor(idx / N)][idx % N] = null; }); return g.every(r => r.every(v => !v)); })();
  try { juiceClear(lines, clear, origin, centers); } catch (e) { LOG.err('juiceClear', e); }
  setTimeout(() => { try {
    clear.forEach((k, idx) => { if (RUN.ice[idx]) delete RUN.ice[idx]; else RUN.grid[Math.floor(idx / N)][idx % N] = null; });
    renderGrid();
    const evs = [], mult = lines.length, bonus = Math.max(1, RUN.streak);
    const pts = Math.round(10 * mult * mult * (1 + (bonus - 1) * .5)) + (willEmpty ? 300 : 0); RUN.score += pts;
    scoreFly(centers[0], pts);
    results.forEach((r, li) => {
      if (!r) { S.coins += 2 * mult; evs.push({ none: 1, center: centers[li], c: 2 * mult }); return; }
      const isNew = !S.made[r.id]; S.made[r.id] = (S.made[r.id] || 0) + 1; gcCheck();
      let c = r.need.length * 3;
      const oi = RUN.orders.findIndex(o => o.id === r.id), tgtEl = oi >= 0 ? $('ord' + oi) : (app.classList.contains('noads') ? $('pMenu') : $('pMenu'));
      const tr = tgtEl.getBoundingClientRect();
      if (oi >= 0) {
        c += 8; RUN.served++; RUN.score += 50 * mult;
        const remain = RUN.mode === 'day' ? RUN.target - RUN.served - (RUN.orders.length - 1) : 1;
        if (remain > 0) { const other = RUN.orders[1 - oi]; RUN.orders[oi] = newOrder([other ? other.id : '', r.id]); } else RUN.orders.splice(oi, 1);
      }
      if (r.id === todayDish().id) { c *= 2; praise(T('today2x'), '#FFB627', .45); }
      c *= mult; S.coins += c;
      evs.push({ r, isNew, order: oi >= 0, oi, c, center: centers[li], tx: oi >= 0 ? tr.left + 30 : tr.left + tr.width / 2, ty: tr.top + tr.height / 2 });
    });
    if (willEmpty) praise(T('allClear'), '#2DBE5E', .2);
    const win = RUN.mode === 'day' && RUN.served >= RUN.target;
    busy = false; save();
    playDishes(evs, () => { if (win) endLevel(true); });
    if (!win) after();
    } catch (e) { LOG.err('clear', e); busy = false; try { renderGrid(); renderTop(); after(); } catch (e2) {} }
  }, 330);
}
const COMBO_LIFE = 3;
function renderCombo(hot) {
  const st = RUN.streak || 0, b = $('comboBar');
  b.classList.toggle('on', st >= 2);
  if (st >= 2) {
    $('comboL').textContent = T('comboL'); $('comboN').textContent = 'x' + st;
    $('comboG').innerHTML = Array.from({ length: COMBO_LIFE }, (_, i) => '<i class="' + (i < (RUN.life || 0) ? '' : 'off') + '"></i>').join('');
    if (hot) { b.classList.remove('hot'); void b.offsetWidth; b.classList.add('hot'); }
  }
}
function after() {
  if (RUN.tray.every(p => !p)) RUN.tray = [newPiece(), newPiece(), newPiece()];
  renderTray(); renderTop(); save();
  if (!RUN.tray.some(p => p && anyFit(p))) setTimeout(() => { if (!popBusy) stuck(); else popQ.push({ fn: stuck }); }, 700);
}

/* ---------------- 손맛: 터질 때 연출 ---------------- */
const PRAISE_C = ['#3FAE98', '#5C8FEB', '#A983E8', '#FF7A5C'];
const COMBO_C = ['#FF9F43', '#FF7A5C', '#F0567A', '#C04FD8', '#7A5CFF'];
function juiceClear(lines, clear, origin, centers) {
  const n = lines.length, st = RUN.streak;
  // 1) 하얀 번쩍임
  clear.forEach((k, idx) => cells[idx].classList.add('flash'));
  // 2) 빛줄기
  lines.forEach(l => {
    const a = cells[l.t === 'r' ? l.i * N : l.i].getBoundingClientRect(), b = cells[l.t === 'r' ? l.i * N + N - 1 : (N - 1) * N + l.i].getBoundingClientRect();
    const d = document.createElement('div'); d.className = 'beam'; d.style.setProperty('--dir', l.t === 'r' ? '90deg' : '180deg');
    d.style.cssText += ';left:' + (a.left - 6) + 'px;top:' + (a.top - 6) + 'px;width:' + (b.right - a.left + 12) + 'px;height:' + (b.bottom - a.top + 12) + 'px';
    document.body.appendChild(d);
    d.animate(l.t === 'r' ? [{ transform: 'scaleX(.1)', opacity: 1 }, { transform: 'scaleX(1.05)', opacity: 1, offset: .35 }, { transform: 'scaleX(1) scaleY(.2)', opacity: 0 }] : [{ transform: 'scaleY(.1)', opacity: 1 }, { transform: 'scaleY(1.05)', opacity: 1, offset: .35 }, { transform: 'scaleY(1) scaleX(.2)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => d.remove();
  });
  // 3) 놓은 곳에서부터 물결처럼 블록이 하나씩 튀어 오르며 사라짐 + 중력 파편
  clear.forEach((k, idx) => {
    if (RUN.ice[idx]) { cells[idx].animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 300 }); return; }
    const x = idx % N, y = Math.floor(idx / N), dist = Math.hypot(x - origin[0], y - origin[1]), delay = dist * 28;
    const el = cells[idx];
    const an = el.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.22) rotate(' + (rnd(2) ? 8 : -8) + 'deg)', opacity: 1, offset: .35 }, { transform: 'scale(0) rotate(' + (rnd(2) ? 40 : -40) + 'deg)', opacity: 0 }], { duration: 300, delay, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    an.onfinish = () => an.cancel();
    setTimeout(() => shards(el, ING[k].bg, n), delay + 90);
  });
  // 4) 판 흔들림
  const amp = Math.min(3 + n * 2 + st, 12);
  $('fridge').animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + amp + 'px,' + (-amp / 2) + 'px)' }, { transform: 'translate(' + (-amp) + 'px,' + (amp / 2) + 'px)' }, { transform: 'translate(' + (amp / 2) + 'px,0)' }, { transform: 'translate(0,0)' }], { duration: 260, easing: 'ease-out' });
  // 5) 칭찬 문구 / 콤보
  if (n >= 2) praise(T('praise')[Math.min(n - 2, 3)], PRAISE_C[Math.min(n - 2, 3)], 0);
  else if (st >= 2) praise(T('combo', { n: st }), COMBO_C[Math.min(st - 2, COMBO_C.length - 1)], 0);
  if (n >= 2 && st >= 2) setTimeout(() => praise(T('combo', { n: st }), COMBO_C[Math.min(st - 2, COMBO_C.length - 1)], 0), 420);
  SFX.clear(n, st); PF.clearHaptic(n, st); shakeBoard(n, st);
  gcCheck();
}
function shards(el, color, n) {
  const r = el.getBoundingClientRect(), fx = $('fx'), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const cnt = 4 + Math.min(n, 3);
  for (let j = 0; j < cnt; j++) {
    const s = document.createElement('i'), sz = 5 + rnd(7); s.className = 'shard';
    s.style.cssText = 'left:' + (cx - sz / 2) + 'px;top:' + (cy - sz / 2) + 'px;width:' + sz + 'px;height:' + sz + 'px;background:' + color + ';box-shadow:inset 0 -2px 0 rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.5)';
    fx.appendChild(s);
    const vx = (Math.random() - .5) * 220, vy = -120 - Math.random() * 200, g = 900, T2 = .7, rot = (Math.random() - .5) * 720;
    const kf = []; for (let t = 0; t <= 1.0001; t += .2) { const tt = t * T2; kf.push({ transform: 'translate(' + (vx * tt) + 'px,' + (vy * tt + .5 * g * tt * tt) + 'px) rotate(' + (rot * t) + 'deg) scale(' + (1 - t * .5) + ')', opacity: t > .75 ? (1 - t) * 4 : 1 }); }
    s.animate(kf, { duration: T2 * 1000, easing: 'linear' }).onfinish = () => s.remove();
  }
  if (Math.random() < .35) { const ring = document.createElement('i'); ring.className = 'ring'; ring.style.cssText = 'left:' + (cx - 10) + 'px;top:' + (cy - 10) + 'px;width:20px;height:20px'; fx.appendChild(ring);
    ring.animate([{ transform: 'scale(.3)', opacity: .9 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = () => ring.remove(); }
}
function praise(text, color, delay) {
  setTimeout(() => {
    const fr = $('fridge').getBoundingClientRect(), d = document.createElement('div'); d.className = 'praise'; d.textContent = text; d.style.setProperty('--c', color); d.style.fontSize = Math.min(46, Math.floor(Math.min(innerWidth, 480) * .86 / Math.max(4, [...text].length) * (['ko', 'ja', 'zh'].includes(L.LANG) ? 1 : 1.7))) + 'px';
    d.style.top = (fr.top + fr.height * .38) + 'px'; document.body.appendChild(d);
    d.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(-8deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.25) rotate(3deg)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1, offset: .45 }, { transform: 'translate(-50%,-90%) scale(1)', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.3,1.2,.5,1)' }).onfinish = () => d.remove();
  }, (delay || 0) * 1000);
}
function scoreFly(c, pts) {
  const d = document.createElement('div'); d.className = 'ptsfly'; d.textContent = '+' + pts; d.style.left = c.x + 'px'; d.style.top = c.y + 'px'; document.body.appendChild(d);
  d.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.2)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-160%) scale(1)', opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = () => d.remove();
  const b = RUN.mode === 'day' ? $('pFill').parentNode : $('scoreV'); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse');
}

/* 완성 요리 연출: 줄 자리에서 요리가 '퐁' → 주문 카드로 날아감 */
function lineCenter(l) { const cs = lineCells(l), a = cells[cs[0][1] * N + cs[0][0]].getBoundingClientRect(), b = cells[cs[N - 1][1] * N + cs[N - 1][0]].getBoundingClientRect(); return { x: (a.left + b.right) / 2, y: (a.top + b.bottom) / 2 }; }
function floatAt(x, y, text, cls) { const d = document.createElement('div'); d.className = 'float ' + (cls || ''); d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px'; $('fx').appendChild(d); setTimeout(() => d.remove(), 1000); }
function recipeBanner(r) {
  const d = document.createElement('div'); d.className = 'rbanner'; d.innerHTML = window.dishSVG(r.art, 4) + '<span><small>' + T('newRecipe') + '</small><b>' + r.n + '</b></span>';
  const fr = $('fridge').getBoundingClientRect(); d.style.top = Math.max(8, fr.top + 12) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 2300);
}
let flying = 0, popQ = [], popBusy = false;
function nextPop() { const p = popQ.shift(); if (!p) { popBusy = false; return; } if (p.fn) { p.fn(); nextPop(); } }
function playDishes(evs, done) {
  if (!evs.length) { done && done(); return; }
  flying++; popBusy = true; let left = evs.length;
  const fin = () => { if (--left === 0) setTimeout(() => { flying--; if (!flying) { popBusy = false; nextPop(); } done && done(); }, 220); };
  evs.forEach((ev, i) => setTimeout(() => {
    if (ev.none) { floatAt(ev.center.x, ev.center.y + 22, '+' + ev.c, 'c'); SFX.coin(); coinsUI(); fin(); return; }
    const el = document.createElement('div'); el.className = 'fdish' + (ev.order ? ' ord' : '');
    el.innerHTML = '<i class="halo"></i>' + window.dishSVG(ev.r.art, 3) + '<b>' + ev.r.n + '</b>';
    el.style.left = ev.center.x + 'px'; el.style.top = ev.center.y + 'px'; document.body.appendChild(el);
    SFX.dish(); if (ev.isNew) recipeBanner(ev.r);
    const dx = ev.tx - ev.center.x, dy = ev.ty - ev.center.y, TT = 'translate(-50%,-50%) ';
    el.animate([{ transform: TT + 'scale(.2)', opacity: 0 }, { transform: TT + 'scale(1.15)', opacity: 1, offset: .22 }, { transform: TT + 'scale(1)', opacity: 1, offset: .42 },
      { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.36)', opacity: 1, offset: .9 }, { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.25)', opacity: 0 }],
      { duration: 1100, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }).onfinish = () => {
      el.remove(); SFX.coin(); coinsUI(); renderTop();
      if (ev.order) { renderOrders(); const card = $('ord' + ev.oi); if (card) card.classList.add('done'); floatAt(ev.tx, ev.ty - 10, T('guestPlus'), 'o'); PF.haptic(15); }
      else floatAt(ev.tx, ev.ty + 16, '+' + ev.c, 'c');
      fin();
    };
  }, 260 + i * 220));
}

/* ---------------- 막혔을 때 / 이어하기 / 끝 ---------------- */
function stuck() {
  if (!RUN || RUN.tray.some(p => p && anyFit(p))) return;
  SFX.lose(); PF.haptic([60, 40, 60]);
  const day = RUN.mode === 'day', canAd = RUN.continued < 1;
  $('resBody').innerHTML = '<span class="note" style="font-weight:900;color:#FF4D5E;font-size:13px">' + (day ? T('fullDay') : T('gameOver')) + '</span><h2>' + T('full') + '</h2>' +
    '<div class="goal">' + (day ? T('gotGuests', { a: RUN.served, b: RUN.target, c: RUN.target - RUN.served }) : T('pts', { a: RUN.score.toLocaleString(), b: S.best.toLocaleString() })) + '</div>' +
    '<p class="note">' + T('catHelp') + '</p>' + (canAd ? '<button class="cta gold" type="button" id="cAd" style="width:100%">' + T('adCont') + '</button>' : '') +
    '<button class="cta" type="button" id="cCoin" style="width:100%">' + T('coinCont', { n: CONTINUE_COST }) + '</button><button class="cta alt" type="button" id="cGive" style="width:100%">' + (day ? T('giveUp') : T('quit')) + '</button>';
  open('resM');
  if (canAd) $('cAd').onclick = () => { close('resM'); PF.showRewarded().then(ok => (ok ? doContinue() : stuck())); };
  $('cCoin').onclick = () => { if (S.coins < CONTINUE_COST) { toast(T('noCoin')); SFX.bad(); return; } S.coins -= CONTINUE_COST; close('resM'); doContinue(); };
  $('cGive').onclick = () => { close('resM'); endLevel(false); };
}
function doContinue() { RUN.continued++; yasik(() => { RUN.tray = [newPiece(), { cells: [{ x: 0, y: 0, k: pick(ings()) }] }, newPiece()]; renderTray(); save(); }); }
function yasik(cb) {
  $('cat').classList.add('on'); SFX.cat(); PF.haptic([30, 60, 30, 60, 30]);
  const filled = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (RUN.grid[y][x]) filled.push(y * N + x);
  const eat = new Set(), cx = rnd(N - 3), cy = rnd(N - 3);
  for (let y = cy; y < cy + 4; y++) for (let x = cx; x < cx + 4; x++) if (RUN.grid[y][x]) eat.add(y * N + x);
  while (eat.size < Math.min(22, filled.length)) eat.add(pick(filled));
  setTimeout(() => eat.forEach(i => { const a = cells[i].animate([{ transform: 'rotate(0)' }, { transform: 'rotate(14deg) scale(.8)', offset: .5 }, { transform: 'scale(0)', opacity: 0 }], { duration: 450, fill: 'forwards' }); a.onfinish = () => a.cancel(); }), 800);
  setTimeout(() => { eat.forEach(i => { RUN.grid[Math.floor(i / N)][i % N] = null; delete RUN.ice[i]; }); $('cat').classList.remove('on'); renderGrid(); cb && cb(); }, 1800);
}
const calcStars = () => (RUN.continued ? 1 : RUN.placed / RUN.target <= 7 ? 3 : RUN.placed / RUN.target <= 10 ? 2 : 1);
function endLevel(win) {
  try { LOG.ev('end', { win, day: RUN && RUN.day, served: RUN && RUN.served, score: RUN && RUN.score }); } catch (e) {}
  hideHand(); { const tb = $('tutBub'); if (tb) tb.remove(); }
  if (RUN.tutorial && win) { RUN = null; save(); tutToBook(); return; }
  const day = RUN.mode === 'day';
  if (day && win) {
    const st = calcStars(), d = RUN.day, first = !S.stars[d], reward = 20 + d * 4 + st * 10, forceCook = false;
    S.stars[d] = Math.max(S.stars[d] || 0, st); S.coins += reward; S.clears++; gcCheck();
    const nextDay = d + 1, stageUp = stageOfDay(nextDay) > stageOfDay(d) && first;
    if (S.day === d) S.day = nextDay;
    SFX.win(); PF.haptic([30, 30, 30, 30, 80]);
    RUN = null; save();
    $('resBody').innerHTML = (POP_ON ? '<div class="mascot">' + CONFETTI + popSVG(null, 'cheer') + '</div>' : '') + '<span class="note" style="font-weight:900;color:#2F74E8;font-size:13px">' + (POP_ON ? T('popCheer', { n: d }) : T('day', { n: d })) + '</span><h2 style="font-size:30px">' + T('success') + '</h2><div class="bigstars">' + [1, 2, 3].map(i => STAR(i <= st)).join('') + '</div>' +
      '<div class="reward"><svg><use href="#i-coin"/></svg>+' + reward + '</div><p class="note">' + (st === 3 ? T('starTip3') : st === 1 ? T('starTipC') : T('starTip')) + '</p>' +
      '<div class="rrow"><button class="cta alt" type="button" id="rHome">' + T('home') + '</button><button class="cta green" type="button" id="rNext">' + T('next', { n: nextDay }) + '</button></div>' +
      (!S.noAds ? '<button class="cta gold" type="button" id="rDouble" style="width:100%">' + T('double') + '</button>' : '');
    open('resM');
    const go = next => {
      close('resM');
      const cont0 = () => { if (stageUp) stageUpModal(stageOfDay(nextDay), () => (next ? levelScreen() : renderHome())); else next ? levelScreen() : renderHome(); };
      const cont = () => { if (forceCook) { renderHome(); setTimeout(startBookTut, 500); } else cont0(); };
      if (!S.noAds && S.clears % 2 === 0) PF.showInterstitial().then(cont); else cont();
    };
    $('rHome').onclick = () => { renderHome(); go(false); }; $('rNext').onclick = () => go(true);
    const dbl = $('rDouble'); if (dbl) dbl.onclick = () => PF.showRewarded().then(ok => { if (ok) { S.coins += reward; save(); coinsUI(); toast(T('moreCoin', { n: reward })); dbl.remove(); } });
  } else if (day) {
    const d = RUN.day; RUN = null; save();
    const hasB = S.boost.clean > 0 || S.boost.regular > 0, pre = { clean: S.boost.clean > 0, regular: S.boost.regular > 0 };
    $('resBody').innerHTML = '<h2>' + T('dayOver') + '</h2><p class="note">' + T('retryNote') + '</p>' +
      '<div class="ihint"><b>' + T('failItemT') + '</b><div class="citems"><div class="ci' + (S.boost.clean > 0 ? ' have' : '') + '">' + BICON.clean + '<b>' + T('bClean') + '</b><span>' + (S.boost.clean > 0 ? T('have', { n: S.boost.clean }) : T('bCleanD')) + '</span></div><div class="ci' + (S.boost.regular > 0 ? ' have' : '') + '">' + BICON.regular + '<b>' + T('bReg') + '</b><span>' + (S.boost.regular > 0 ? T('have', { n: S.boost.regular }) : T('bRegD')) + '</span></div></div><p class="note">' + T(hasB ? 'failItemHave' : 'failItemBuy') + '</p></div>' +
      '<div class="rrow"><button class="cta alt" type="button" id="rHome">' + T('home') + '</button><button class="cta green" type="button" id="rRetry">' + (hasB ? T('retryItem', { n: d }) : T('retryDay', { n: d })) + '</button></div>';
    open('resM'); $('rHome').onclick = () => { close('resM'); renderHome(); }; $('rRetry').onclick = () => { close('resM'); levelScreen(hasB ? pre : null, !hasB); };
  } else {
    const sc = RUN.score, nb = sc > S.best; if (nb) S.best = sc; PF.gcSubmit(sc); const reward = Math.floor(sc / 20); S.coins += reward; RUN = null; save(); SFX[nb ? 'win' : 'lose']();
    $('resBody').innerHTML = '<span class="note" style="font-weight:900;color:#2F74E8;font-size:13px">' + T('endless') + '</span><h2>' + (nb ? T('newBest') : T('gameOver')) + '</h2><div class="goal">' + T('pts', { a: sc.toLocaleString(), b: S.best.toLocaleString() }) + '</div>' +
      '<div class="reward"><svg><use href="#i-coin"/></svg>+' + reward + '</div><div class="rrow"><button class="cta alt" type="button" id="rHome">' + T('home') + '</button><button class="cta green" type="button" id="rRetry">' + T('retry') + '</button></div>';
    open('resM'); $('rHome').onclick = () => { close('resM'); renderHome(); }; $('rRetry').onclick = () => { close('resM'); newRun('endless'); save(); enterPlay(); };
  }
}

/* ---------------- 드래그 ---------------- */
const ghost = $('ghost'); let D = null;
function metrics() { const a = cells[0].getBoundingClientRect(), b = cells[N - 1].getBoundingClientRect(); return { r: { left: a.left, top: a.top }, step: (b.left - a.left) / (N - 1), size: a.width }; }
function startDrag(i, e, el) {
  const p = RUN && RUN.tray[i]; if (!p || D || busy) return; e.preventDefault();
  const m = metrics(), [w, h] = dims(p);
  ghost.innerHTML = pieceHTML(p, m.size, m.step - m.size); ghost.style.display = 'block'; el.classList.add('dragging');
  D = { i, p, w, h, m, el, pos: null }; SFX.pick(); hideHand(); PF.haptic(5); move(e);
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
}
function clearPreview() { cells.forEach(c => c.classList.remove('pv', 'ln')); }
function move(e) {
  if (!D) return; const m = D.m;
  const gx = e.clientX - D.w * m.step / 2, gy = e.clientY - D.h * m.step - 48;
  ghost.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
  const fx = (gx - m.r.left) / m.step, fy = (gy - m.r.top) / m.step;
  let bx = Math.round(fx), by = Math.round(fy);
  const key = bx + ',' + by; if (D.key === key) return; D.key = key;
  clearPreview(); D.pos = null;
  if (fx > -1.6 && fx < N - D.w + 1.6 && fy > -1.6 && fy < N - D.h + 1.6) { bx = Math.max(0, Math.min(N - D.w, bx)); by = Math.max(0, Math.min(N - D.h, by)); } else return;
  if (!fits(D.p, bx, by)) { let best = null; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = bx + dx, y = by + dy; if (!fits(D.p, x, y)) continue; const d = (x - fx) ** 2 + (y - fy) ** 2; if (!best || d < best.d) best = { x, y, d }; } if (best) { bx = best.x; by = best.y; } }
  if (fits(D.p, bx, by)) {
    D.pos = [bx, by]; const g = RUN.grid.map(r => r.slice());
    D.p.cells.forEach(c => { cells[(by + c.y) * N + bx + c.x].classList.add('pv'); g[by + c.y][bx + c.x] = c.k; });
    fullLines(g).forEach(l => lineCells(l).forEach(([x, y]) => cells[y * N + x].classList.add('ln')));
  }
}
function end() {
  if (!D) return;
  window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
  clearPreview(); ghost.style.display = 'none'; D.el.classList.remove('dragging');
  const d = D; D = null;
  if (d.pos) place(d.i, d.pos[0], d.pos[1]); else { if (d.key) SFX.bad(); if (RUN.tut && !RUN.placed) setTimeout(showHand, 300); }
}

/* ---------------- 모달 ---------------- */
function open(id) { $(id).classList.add('on'); }
function close(id) { $(id).classList.remove('on'); }
const X = id => '<button class="x" type="button" data-close="' + id + '" aria-label="close"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg></button>';
function ask(title, msg, okLabel) {
  return new Promise(res => {
    $('askBody').innerHTML = '<h2 style="text-align:center">' + title + '</h2><p class="note" style="font-size:14px">' + msg + '</p><div class="rrow"><button class="cta alt" type="button" id="askNo">' + T('cancel') + '</button><button class="cta" type="button" id="askOk">' + (okLabel || T('confirm')) + '</button></div>';
    open('askM'); $('askNo').onclick = () => { close('askM'); res(false); }; $('askOk').onclick = () => { close('askM'); res(true); };
  });
}

/* 레시피북 */
let bookTab = -1;
function stageOf(r) { for (let i = 0; i < STAGES.length; i++) if (r.need.every(k => STAGES[i].ing.includes(k))) return i; return 0; }
function renderBook() {
  $('bookTabs').innerHTML = [T('all')].concat(STAGES.map(s => s.n)).map((t, i) => '<button class="tab' + (bookTab === i - 1 ? ' on' : '') + '" type="button" data-t="' + (i - 1) + '">' + t + '</button>').join('');
  $('bookTabs').querySelectorAll('.tab').forEach(b => b.onclick = () => { bookTab = +b.dataset.t; renderBook(); });
  $('bookGrid').innerHTML = RECIPES.filter(r => bookTab < 0 || stageOf(r) === bookTab).map((r, i) => { const made = S.made[r.id];
    return '<button class="card' + (made ? '' : ' lock') + '" type="button" data-id="' + r.id + '">' + window.dishSVG(r.art, i + 1, 'art') + '<span class="nm">' + (made || S.allBook ? r.n : '???') + '</span><span class="cnt">' + (made ? T('madeN', { n: made }) : STAGES[stageOf(r)].n) + '</span>' + (S.cooked[r.id] ? '<span class="ck">' + T('cookedBadge') + '</span>' : '') + '</button>'; }).join('');
  $('bookGrid').querySelectorAll('.card').forEach(c => c.onclick = () => openRecipe(c.dataset.id));
}
const FMTU = { th: [' นาที', ' วินาที'], vi: [' phút', ' giây'], id: [' menit', ' detik'], es: [' min', ' s'], pt: [' min', ' s'], hi: [' मिनट', ' सेकंड'] };
const fmt = s => { const m = Math.floor(s / 60), r = s % 60, U = FMTU[L.LANG]; if (U) return [m ? m + U[0] : '', r ? r + U[1] : ''].filter(Boolean).join(' '); return L.LANG === 'en' ? (m ? m + ' min' : '') + (r ? ' ' + r + ' s' : '') : L.LANG === 'zh' ? (m ? m + '分鐘' : '') + (r ? r + '秒' : '') : L.LANG === 'ja' ? (m ? m + '分' : '') + (r ? r + '秒' : '') : (m ? m + '분' : '') + (r ? ' ' + r + '초' : ''); };
function openRecipe(id) {
  const r = R(id), x = r.real, can = S.made[id] || S.allBook || S.preview[id] || id === todayDish().id;
  let h = '<div class="shead"><h2>' + (can ? r.n : '???') + '</h2>' + X('recM') + '</div><div class="hero">' + window.dishSVG(r.art, 5) + '</div>';
  h += '<div class="meta"><span>' + x.serv + '</span><span>' + x.time + '</span><span>' + T('lv', { n: x.lv }) + '</span>' + (S.cooked[id] ? '<span style="background:#2DBE5E;color:#fff">' + T('cookedMeta') + '</span>' : '') + '</div>';
  h += '<div class="sec"><h3>' + T('gameIng') + '</h3><div class="gneed">' + r.need.map(k => '<span><i style="--t1:' + img(k) + '">' + icon(k) + '</i><b>' + ING[k].n + '</b></span>').join('') + '</div></div>';
  if (!can) h += '<div class="locked"><b>' + T('locked') + '</b><span>' + T('lockedS') + '</span><button class="cta gold" type="button" id="pvAd" style="width:100%">' + T('adPeek') + '</button><button class="cta alt" type="button" id="pvBuy" style="width:100%">' + T('bookAll', { p: priceOf({ id: 'chef', price: 9900 }) }) + '</button></div>';
  else {
    const list = a => a.map(q => '<label><input type="checkbox"><span>' + q[0] + '</span><span class="amt">' + q[1] + '</span></label>').join('');
    h += '<div class="sec"><h3>' + T('ing') + '</h3><div class="ilist">' + list(x.ing) + '</div></div>';
    if (x.sauce.length) h += '<div class="sec"><h3>' + T('sauce') + '</h3><div class="ilist">' + list(x.sauce) + '</div></div>';
    h += '<div class="sec"><h3>' + T('how') + '</h3><div class="steps">' + x.steps.map((s, i) => '<div class="step"><span class="no">' + (i + 1) + '</span><div>' + s.t + (s.sec ? '<br><span class="tm">' + T('timer', { t: fmt(s.sec) }) + '</span>' : '') + '</div></div>').join('') + '</div></div>';
    h += '<div class="tipbox"><b>' + T('tip') + '</b><br>' + x.tip + '</div><button class="cta" type="button" id="goCook">' + T('toCook') + '</button>';
  }
  $('recBody').innerHTML = h; $('recBody').scrollTop = 0; open('recM');
  if (!can) { $('pvAd').onclick = () => PF.showRewarded().then(ok => { if (ok) { S.preview[id] = 1; save(); openRecipe(id); } }); $('pvBuy').onclick = () => buy(SHOP.find(s => s.id === 'chef'), () => openRecipe(id)); }
  else $('goCook').onclick = () => startCook(id, !!(S.tutBook && !S.tutDone));
}


/* ---------------- 캐릭터 '팝이' (하루 완료 때 신나게 뛰고, 상점에서 꾸밈) ---------------- */
const CITEMS = [
  { id: 'a1', part: 'apron', coin: 300, c: '#8FD3FF', c2: '#4C9FDB' },
  { id: 'a2', part: 'apron', coin: 300, c: '#FF7A6B', c2: '#C94A3E' },
  { id: 'a3', part: 'apron', coin: 500, c: '#FFFFFF', c2: '#E2574C', chk: 1 },
  { id: 'a4', part: 'apron', coin: 1000, c: '#FFD45C', c2: '#C98A06' },
  { id: 'h1', part: 'hat', coin: 400, c: '#FFFFFF', c2: '#B9C6CC' },
  { id: 'h2', part: 'hat', coin: 400, c: '#E5484D', c2: '#A82E33' },
  { id: 'h3', part: 'hat', coin: 1000, c: '#FFD45C', c2: '#C98A06' },
  { id: 's1', part: 'scarf', coin: 200, c: '#E5484D', c2: '#A82E33' },
  { id: 's2', part: 'scarf', coin: 200, c: '#5CD6B5', c2: '#2FA386' },
  { id: 's3', part: 'scarf', coin: 400, c: '#FFD45C', c2: '#C98A06', dot: 1 }
];
const CPARTS = ['apron', 'hat', 'scarf'];
const POP_ON = false; // 캐릭터 팝이(하루 완료 연출·상점 꾸미기): 일단 꺼 둠
const charS = () => (S.char = S.char || { own: {}, eq: { apron: '', hat: '', scarf: '' } });
let MID = 0;
const CONFETTI = (() => { const C = ['#FF7A5C', '#FFCB4D', '#5C8FEB', '#5CD6B5', '#A983E8', '#FF9AA8']; return Array.from({ length: 12 }, (_, i) => '<i class="cf" style="left:' + (6 + i * 7.6) + '%;background:' + C[i % C.length] + ';animation-delay:' + ((i * 0.13) % 1.1).toFixed(2) + 's"></i>').join(''); })();
function popSVG(eq, mode) {
  eq = eq || charS().eq; const id = 'pp' + (++MID), ci = k => CITEMS.find(x => x.id === eq[k]);
  const ap = ci('apron'), ht = ci('hat'), sc = ci('scarf'), O = '#D99A5B';
  let g = '<defs><clipPath id="' + id + 'c"><ellipse cx="60" cy="74" rx="35" ry="40"/></clipPath>' + (ap && ap.chk ? '<pattern id="' + id + 'k" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="' + ap.c + '"/><rect width="5" height="10" fill="' + ap.c2 + '" opacity=".6"/><rect width="10" height="5" fill="' + ap.c2 + '" opacity=".6"/></pattern>' : '') + '</defs>';
  g += '<ellipse cx="60" cy="125" rx="30" ry="4" fill="#000" opacity=".12"/>';
  g += '<g class="pb"><ellipse cx="46" cy="117" rx="12" ry="6" fill="#FFD2A0" stroke="' + O + '" stroke-width="2.5"/><ellipse cx="74" cy="117" rx="12" ry="6" fill="#FFD2A0" stroke="' + O + '" stroke-width="2.5"/>';
  g += '<ellipse cx="60" cy="74" rx="35" ry="40" fill="#FFE9C7" stroke="' + O + '" stroke-width="2.5"/><ellipse cx="60" cy="92" rx="20" ry="14" fill="#FFF6E6" opacity=".85"/>';
  g += '<g clip-path="url(#' + id + 'c)">';
  if (ap) g += '<path d="M44 89h32l12 32H28z" fill="' + (ap.chk ? 'url(#' + id + 'k)' : ap.c) + '" stroke="' + ap.c2 + '" stroke-width="2.5" stroke-linejoin="round"/><rect x="51" y="104" width="18" height="9" rx="3" fill="none" stroke="' + ap.c2 + '" stroke-width="2.2"/>';
  if (sc) g += '<path d="M24 82Q60 98 96 82L96 92Q60 108 24 92Z" fill="' + sc.c + '" stroke="' + sc.c2 + '" stroke-width="2.5" stroke-linejoin="round"/>' + (sc.dot ? '<circle cx="40" cy="90" r="2.3" fill="' + sc.c2 + '"/><circle cx="60" cy="96" r="2.3" fill="' + sc.c2 + '"/><circle cx="80" cy="90" r="2.3" fill="' + sc.c2 + '"/>' : '');
  g += '</g>';
  if (sc) g += '<path d="M78 96l9 15-10 3-4-13z" fill="' + sc.c + '" stroke="' + sc.c2 + '" stroke-width="2.5" stroke-linejoin="round"/>';
  g += '<ellipse cx="48" cy="60" rx="4.4" ry="5.4" fill="#2B1D12"/><ellipse cx="72" cy="60" rx="4.4" ry="5.4" fill="#2B1D12"/><circle cx="49.6" cy="58" r="1.7" fill="#fff"/><circle cx="73.6" cy="58" r="1.7" fill="#fff"/>';
  g += '<circle cx="39" cy="71" r="5" fill="#FF9AA8" opacity=".6"/><circle cx="81" cy="71" r="5" fill="#FF9AA8" opacity=".6"/>';
  g += '<path d="M50 69q10 14 20 0z" fill="#8A2F2F" stroke="#2B1D12" stroke-width="2" stroke-linejoin="round"/><ellipse cx="60" cy="75.5" rx="5" ry="2.6" fill="#FF8FA0"/>';
  if (!ht) g += '<path d="M54 36q6-12 12 0" stroke="' + O + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
  else if (ht.id === 'h2') g += '<ellipse cx="58" cy="38" rx="29" ry="11" fill="' + ht.c + '" stroke="' + ht.c2 + '" stroke-width="2.5" transform="rotate(-8 58 38)"/><circle cx="64" cy="26" r="3.4" fill="' + ht.c2 + '"/>';
  else g += '<g fill="' + ht.c + '" stroke="' + ht.c2 + '" stroke-width="2.5"><circle cx="45" cy="34" r="10"/><circle cx="60" cy="25" r="12.5"/><circle cx="75" cy="34" r="10"/><rect x="42" y="36" width="36" height="11" rx="4"/></g>' + (ht.id === 'h3' ? '<circle cx="60" cy="42" r="2.6" fill="#E5484D"/>' : '');
  g += '</g>';
  g += '<g class="arm l"><ellipse cx="22" cy="86" rx="8" ry="14" fill="#FFE9C7" stroke="' + O + '" stroke-width="2.5"/></g><g class="arm r"><ellipse cx="98" cy="86" rx="8" ry="14" fill="#FFE9C7" stroke="' + O + '" stroke-width="2.5"/></g>';
  return '<svg class="pop ' + (mode || 'idle') + '" viewBox="0 0 120 130" aria-hidden="true">' + g + '</svg>';
}
function dressHTML() {
  const cs = charS();
  let h = '<div class="shsec">' + T('charT') + '</div><div class="dress"><div class="dpv">' + popSVG(cs.eq, 'idle') + '</div><div class="dparts">';
  CPARTS.forEach(p => { h += '<div class="dpart"><b>' + T('part_' + p) + '</b><div class="dchips">' + CITEMS.filter(i => i.part === p).map(i => { const own = cs.own[i.id], on = cs.eq[p] === i.id;
    return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-ci="' + i.id + '"><span class="sw" style="background:' + i.c + ';border-color:' + i.c2 + '"></span><span class="cn">' + T('ci_' + i.id) + '</span><em>' + (on ? T('wearing') : own ? T('wear') : T('coinN', { n: i.coin })) + '</em></button>'; }).join('') + '</div></div>'; });
  return h + '</div></div>';
}
function dressTap(id) {
  const it = CITEMS.find(x => x.id === id), cs = charS(), sh = $('shopM').querySelector('.sheet'), top = sh ? sh.scrollTop : 0;
  if (!cs.own[id]) {
    if (S.coins < it.coin) { toast(T('noCoin')); SFX.bad(); return; }
    S.coins -= it.coin; cs.own[id] = 1; cs.eq[it.part] = id; coinsUI(); SFX.coin(); PF.haptic(15); toast(T('ci_got', { n: T('ci_' + id) }));
  } else cs.eq[it.part] = cs.eq[it.part] === id ? '' : id;
  save(); renderShop(); if (sh) sh.scrollTop = top;
}

/* 요리 모드 */
let CK = null;
function startCook(id, forced, after) { quickLoader(1000); CK = { id, i: -1, left: 0, run: false, iv: null, end: false, forced: !!forced, after: after }; close('recM'); open('cook'); PF.keepAwake(true); renderCook(); }
function stopTimer() { if (CK && CK.iv) { clearInterval(CK.iv); CK.iv = null; PF.cancelTimer(); } stopRing(); }
/* 타이머 끝: 손을 댈 때까지 2초마다 알람(최대 1분) */
let RING = null;
function startRing() { stopRing(); let n = 0; const f = () => { SFX.alarm(); PF.haptic([200, 100, 200, 100, 200]); if (++n >= 30) stopRing(); }; f(); RING = setInterval(f, 2000); }
function stopRing() { if (RING) { clearInterval(RING); RING = null; } }
const FLAME = '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-8z" fill="currentColor"/></svg>';
function renderCook() {
  const r = R(CK.id), x = r.real, n = x.steps.length, mmss = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  const H = window.COOKHELP, LG = L.LANG, U = H.UI[H.lang(LG)], all = x.ing.concat(x.sauce);
  CK.chk = CK.chk || {};
  let h = '<div class="shead"><span style="font-size:17px;font-weight:900;color:#8EE3CF">' + r.n + ' · ' + T('cookMode') + '</span>' + (CK.forced ? '' : '<button class="x" type="button" id="ckX" aria-label="close"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg></button>') + '</div>';
  h += '<div class="cprog">' + Array.from({ length: n + 1 }, (_, i) => '<i class="' + (i <= CK.i + 1 ? 'on' : '') + '"></i>').join('') + '</div>';
  h += '<div class="cscroll">';
  if (CK.i < 0) {
    const tl = H.tools(x.steps.map(s => s.t), all, LG);
    h += '<h2 class="cready">' + U.ready + '</h2>';
    if (tl.length) h += '<div class="ccard"><h4>' + U.tools + '</h4><div class="ctools">' + tl.map(t => '<span>' + t + '</span>').join('') + '</div></div>';
    h += '<div class="ccard"><h4>' + U.ingCk + ' · ' + x.serv + '</h4>' + all.map((a, k) => { const hint = H.measHint(a[1], LG);
      return '<button type="button" class="crow' + (CK.chk[k] ? ' on' : '') + '" data-ck="' + k + '"><i class="ckb"></i><span class="cn">' + a[0] + (hint ? '<small>' + hint + '</small>' : '') + '</span><b class="amt">' + a[1] + '</b></button>'; }).join('') + '</div>';
    h += '<div class="cmeas">' + H.MBOX[H.lang(LG)] + '</div>';
  } else {
    const s = x.steps[CK.i], ctx = { oven: x.steps.slice(0, CK.i).some(q => H.step(q.t, LG).techs.includes('bake')) }, help = H.step(s.t, LG, ctx), use = H.uses(s.t, all);
    h += '<div class="cno">' + T('stepN', { a: CK.i + 1, b: n }) + '</div><div class="ctext">' + H.gloss(s.t, LG) + '</div>';
    const bd = [];
    if (help.heat) { const hv = H.HEAT[help.heat]; bd.push('<span class="bd fire" title="' + hv.d[H.lang(LG)] + '">' + FLAME.repeat(Math.ceil(hv.n)) + hv[H.lang(LG)] + '</span>'); }
    use.forEach(u => bd.push('<span class="bd">' + u[0] + ' <b>' + u[1] + '</b></span>'));
    if (bd.length) h += '<div class="cbadges">' + bd.join('') + '</div>';
    if (help.heat) h += '<div class="cheat">' + H.HEAT[help.heat].d[H.lang(LG)] + '</div>';
    if (help.how.length) h += '<div class="ccard"><h4>' + U.how + '</h4><ul class="chow">' + help.how.map(t => '<li>' + H.gloss(t, LG) + '</li>').join('') + '</ul></div>';
    if (help.done) h += '<div class="cdone"><b>' + U.done + '</b>' + help.done + '</div>';
    if (help.warn) h += '<div class="cwarn"><b>' + U.warn + '</b>' + help.warn + '</div>';
    if (s.sec) h += '<button class="timer' + (CK.end ? ' end' : CK.run ? ' run' : '') + '" type="button" id="ckT">' + (CK.end ? T('timeUp') : CK.run ? T('pause', { t: mmss(CK.left) }) : T('timerStart', { t: mmss(CK.left) })) + '</button>';
    if (CK.i === 0 && /<u class="gw"/.test(h)) h += '<div class="cnote">' + U.tapWord + '</div>';
  }
  h += '</div>';
  const last = CK.i === n - 1;
  h += '<div class="cnav"><button class="cta alt" type="button" id="ckP"' + (CK.i < 0 ? ' disabled' : '') + '>' + T('prev') + '</button><button class="cta" type="button" id="ckN">' + (CK.i < 0 ? T('cookStart') : last ? T('done') : T('nextStep')) + '</button></div>';
  const keep = CK.keepScroll ? ($('cookBody').querySelector('.cscroll') || {}).scrollTop || 0 : 0; CK.keepScroll = false;
  $('cookBody').innerHTML = h;
  const sc = $('cookBody').querySelector('.cscroll'); if (sc) sc.scrollTop = keep;
  const cx = $('ckX'); if (cx) cx.onclick = () => { stopTimer(); PF.keepAwake(false); close('cook'); openRecipe(CK.id); };
  $('ckP').onclick = () => go(-1); $('ckN').onclick = () => (last ? finishCook() : go(1));
  const t = $('ckT'); if (t) t.onclick = () => { CK.keepScroll = true; toggleTimer(); };
  $('cookBody').querySelectorAll('[data-ck]').forEach(b => b.onclick = () => { const k = b.dataset.ck; CK.chk[k] = !CK.chk[k]; b.classList.toggle('on', !!CK.chk[k]); PF.haptic(5); });
  $('cookBody').querySelectorAll('.gw').forEach(u => u.onclick = e => { e.stopPropagation(); const g = H.glossDef(+u.dataset.gw, LG); if (!g) return;
    const old = $('cookBody').querySelector('.gpop'); if (old) old.remove();
    const p = document.createElement('div'); p.className = 'gpop'; p.innerHTML = '<b>' + g.w + '</b>' + g.d; $('cookBody').appendChild(p); p.onclick = () => p.remove(); setTimeout(() => p.remove(), 6000); });
}
function go(d) { stopTimer(); CK.i += d; CK.end = false; CK.run = false; const s = R(CK.id).real.steps[CK.i]; CK.left = s && s.sec ? s.sec : 0; renderCook(); }
function toggleTimer() {
  if (CK.end) { stopRing(); CK.end = false; CK.left = R(CK.id).real.steps[CK.i].sec; renderCook(); return; }
  if (CK.run) { CK.run = false; stopTimer(); renderCook(); return; }
  CK.run = true; renderCook();
  PF.scheduleTimer(CK.left, R(CK.id).n);
  CK.iv = setInterval(() => { CK.keepScroll = true; CK.left--; if (CK.left <= 0) { stopTimer(); CK.run = false; CK.end = true; CK.left = 0; startRing(); } renderCook(); }, 1000);
}
function finishCook() {
  stopTimer(); PF.keepAwake(false); close('cook');
  const first = !S.cooked[CK.id]; S.cooked[CK.id] = 1; gcCheck(); if (first) S.coins += 100; save(); coinsUI();
  $('offerBody').innerHTML = '<div class="hero">' + window.dishSVG(R(CK.id).art, 9) + '</div><h2 style="text-align:center">' + T('cookDone', { n: R(CK.id).n }) + '</h2><p class="note" style="font-size:13px">' + (first ? T('cookFirst') : T('cookAgain')) + '</p><button class="cta green" type="button" data-close="offerM">' + T('enjoy') + '</button>';
  open('offerM'); if (first) SFX.coin();
  if (!S.cookTut) { S.cookTut = 1; save(); }
  if (S.tutBook && !S.tutDone) { S.tutDone = 1; S.tutV = 1; S.tutBook = 0; save(); const eb = $('offerBody').querySelector('[data-close]'); if (eb) eb.addEventListener('click', () => setTimeout(tutEnd, 250)); }
}
/* 첫 하루를 깬 뒤: 레시피북 → 요리 카드 → 요리 시작 → 각 단계를 사용자가 직접 눌러 진짜 요리 모드를 한 번 체험 */
let TB = null;
/* 처음 접속: 전용 튜토리얼(조각 놓기 → 레시피북 진짜 요리 모드) 후에 본 게임 */
const tutLock = on => document.body.classList.toggle('tutlock', !!on);
function tutLaunch() {
  if (S.tutDone) return tutLock(false);
  tutLock(true);
  if (S.tutBook) { startBookTut(); return; }
  if (document.querySelector('.modal.on')) return;
  $('offerBody').innerHTML = '<div class="hero">' + window.dishSVG(RECIPES[0].art, 9) + '</div><h2 style="text-align:center">' + T('tutWelT') + '</h2><p class="note" style="font-size:13px">' + T('tutWelD') + '</p><button class="cta green" type="button" id="twGo">' + T('tutWelGo') + '</button>';
  open('offerM');
  $('twGo').onclick = () => { close('offerM'); startTutorial(); };
}
function startTutorial() { S.tutBook = 0; if (RUN && !RUN.tutorial) S.stash = RUN; newRun('tutorial'); save(); enterPlay(); }
function tutToBook() {
  S.tutBook = 1; save(); SFX.win();
  coachAfter(() => { renderHome(); setTimeout(startBookTut, 500); });
}
function tutEnd() {
  $('offerBody').innerHTML = '<h2 style="text-align:center">' + T('tutEndT') + '</h2><p class="note" style="font-size:13px">' + T('tutEndD') + '</p><button class="cta green" type="button" id="teGo">' + T('tutEndGo') + '</button>';
  open('offerM'); $('teGo').onclick = () => { close('offerM'); close('recM'); close('bookM'); tutLock(false); RUN = S.stash || null; S.stash = null; save(); renderHome(); };
}
function nudge(el, text) {
  if (!el) return nudgeOff();
  let b = $('nudge');
  if (!b) { b = document.createElement('div'); b.id = 'nudge'; document.body.appendChild(b); }
  if (b.dataset.t !== text) { b.dataset.t = text; b.textContent = text; }
  document.querySelectorAll('.coachhl').forEach(e => { if (e !== el) e.classList.remove('coachhl'); });
  el.classList.add('coachhl');
  const r = el.getBoundingClientRect(), below = r.top < window.innerHeight * 0.55;
  b.className = below ? 'dn' : 'up';
  const hw = (b.offsetWidth || 200) / 2 + 8;
  const ab = appBox();
  b.style.left = Math.max(ab.l + hw, Math.min(ab.r - hw, r.left + r.width / 2)) + 'px';
  b.style.top = below ? (r.bottom + 12) + 'px' : (r.top - 12) + 'px';
}
function say(text, ms) { const o = $('sayb'); if (o) o.remove(); const b = document.createElement('div'); b.id = 'sayb'; b.textContent = text; { const ab = appBox(); b.style.left = ab.c + 'px'; b.style.width = Math.min(ab.w * 0.9, 340) + 'px'; } document.body.appendChild(b); setTimeout(() => b.remove(), ms || 5000); }
function nudgeOff() { const b = $('nudge'); if (b) b.remove(); document.querySelectorAll('.coachhl').forEach(e => e.classList.remove('coachhl')); }
function startBookTut() {
  if (TB || S.tutDone) return;
  const r = RECIPES[0]; S.preview[r.id] = 1;
  const on = id => $(id) && $(id).classList.contains('on');
  TB = setInterval(() => {
    try {
      if (S.tutDone) { clearInterval(TB); TB = null; return nudgeOff(); }
      if (curScreen === 'play' || RUN) { const o = $('nudge'); if (o) o.remove(); return; }
      if (on('cook')) {
        const n = $('ckN'); if (!n) return;
        const st = CK ? CK.i : -1, last = CK && st === R(CK.id).real.steps.length - 1;
        nudge(n, st < 0 ? T('tbReady') : last ? T('tbLast') : T('tbStep'));
      } else if (on('recM')) { const g = $('goCook'); if (g) { if (!g.dataset.sv) { g.dataset.sv = 1; g.scrollIntoView({ block: 'center' }); } nudge(g, T('tbGo')); } else nudgeOff(); }
      else if (on('bookM')) { const c = document.querySelector('#bookGrid .card[data-id="' + r.id + '"]'); if (c) { if (!c.dataset.sv) { c.dataset.sv = 1; c.scrollIntoView({ block: 'center' }); } nudge(c, T('tbCard', { n: r.n })); } else nudgeOff(); }
      else if (!document.querySelector('.modal.on') && !$('coach') && curScreen === 'home') nudge($('hBook'), T('tbBook'));
      else nudgeOff();
    } catch (e) {}
  }, 350);
}

/* 상점 + 가짜 결제창 + 가짜 광고 */
const BICON = { clean: '<svg viewBox="0 0 48 48"><rect x="10" y="4" width="28" height="40" rx="6" fill="#BFE6FF" stroke="#fff" stroke-width="2.5"/><path d="M10 18h28" stroke="#fff" stroke-width="2.5"/><path d="M20 28l3 3 6-7" stroke="#2DBE5E" stroke-width="3.4" fill="none" stroke-linecap="round"/></svg>', regular: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#FFB548"/><circle cx="18" cy="21" r="2.6" fill="#5A3500"/><circle cx="30" cy="21" r="2.6" fill="#5A3500"/><path d="M16 29q8 7 16 0" stroke="#5A3500" stroke-width="3" fill="none" stroke-linecap="round"/></svg>' };
const priceOf = it => PF.price(it) || (PF.name === 'native' ? T('buy') : window.PRICE(it.price));
function openShop() { renderShop(); open('shopM'); PF.loadPrices().then(ok => { if (ok) renderShop(); }); }
function renderShop() {
  if (S.adCoin.d !== today()) S.adCoin = { d: today(), n: 0 };
  const owned = it => (it.id === 'noads' && S.noAds) || (it.id === 'start' && S.starter) || (it.id === 'chef' && S.noAds && S.allBook) || (it.id === 'pass' && S.pass && S.pass.left > 0);
  const IC = { noAds: '<svg viewBox="0 0 24 24" fill="none" stroke="#1E2546" stroke-width="2"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M4 20L20 4"/></svg>', allBook: '<svg viewBox="0 0 24 24" fill="none" stroke="#1E2546" stroke-width="2"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13v2"/></svg>' };
  let h = '<div class="prod"><span class="ic" style="background:#FFF3CC">' + icon('coin') + '</span><span class="tx"><b>' + T('freeCoin') + '</b><span>' + T('freeCoinD', { n: S.adCoin.n }) + '</span></span><button class="buy c" type="button" id="adCoin"' + (S.adCoin.n >= 5 ? ' disabled' : '') + '>' + T('watch') + '</button></div>';
  if (POP_ON) h += dressHTML();
  let lastSec = '';
  h += SHOP.map(it => { const o = owned(it); const head = it.sec !== lastSec ? '<div class="shsec">' + T('sec_' + it.sec) + '</div>' : ''; lastSec = it.sec;
    const ic = it.grant.pass || it.grant.starter ? icon('coin') : it.grant.coins && !it.grant.noAds ? icon('coin') : it.grant.noAds ? IC.noAds : it.grant.allBook ? IC.allBook : (it.grant.clean && it.grant.regular ? '<span style="display:flex;width:34px;height:34px"><span style="width:20px;height:34px">' + BICON.clean + '</span><span style="width:20px;height:34px;margin-left:-6px">' + BICON.regular + '</span></span>' : '<span style="display:block;width:34px;height:34px">' + (it.grant.clean ? BICON.clean : BICON.regular) + '</span>');
    return head + '<div class="prod">' + (it.tag ? '<span class="ribbon">' + it.tag + '</span>' : '') + '<span class="ic" style="background:' + (it.price ? '#E6EEFF' : '#F3EEE2') + '">' + ic + '</span><span class="tx"><b>' + it.n + '</b>' + (it.d ? '<span>' + it.d + '</span>' : '') + '</span>' +
      '<button class="buy' + (o ? ' done' : it.coin ? ' c' : '') + '" type="button" data-id="' + it.id + '"' + (o ? ' disabled' : '') + '>' + (o ? (it.id === 'pass' ? T('passLeft', { n: S.pass.left }) : T('owned')) : it.price ? priceOf(it) : T('coinN', { n: it.coin })) + '</button></div>'; }).join('');
  h += '<button class="cta alt" type="button" id="restore">' + T('restore') + '</button>';
  $('shopList').innerHTML = h;
  $('shopList').querySelectorAll('.buy[data-id]').forEach(b => b.onclick = () => buy(SHOP.find(s => s.id === b.dataset.id), renderShop));
  $('shopList').querySelectorAll('[data-ci]').forEach(b => b.onclick = () => dressTap(b.dataset.ci));
  $('adCoin').onclick = () => PF.showRewarded().then(ok => { if (ok) { S.adCoin.n++; grant({ coins: 50 }); renderShop(); } });
  $('restore').onclick = () => PF.restorePurchases().then(ids => { const g = {}; if (ids.includes('noads')) g.noAds = 1; if (ids.includes('chef')) { g.noAds = 1; g.allBook = 1; } if (ids.includes('start')) g.starter = 1; if (Object.keys(g).length) { grant(g); renderShop(); } else toast(T('restoreNone')); });
}
function buy(it, cb) {
  if (it.coin) { if (S.coins < it.coin) { toast(T('noCoin')); SFX.bad(); return; } S.coins -= it.coin; grant(it.grant); cb && cb(); return; }
  PF.purchase(it).then(ok => { if (ok) { grant(it.grant); cb && cb(); } });
}
function grant(g) {
  if (g.noAds) { S.noAds = true; PF.hideBanner(); } if (g.allBook) S.allBook = true; if (g.coins) S.coins += g.coins; if (g.starter) S.starter = true;
  if (g.pass) { S.pass = { left: (S.pass && S.pass.left || 0) + g.pass, last: today() }; }
  ['clean', 'regular'].forEach(b => { if (g[b]) S.boost[b] += g[b]; });
  app.classList.toggle('noads', !!S.noAds); coinsUI(); save(); SFX.coin(); PF.haptic(15);
  toast(g.starter ? T('g_start') : g.pass ? T('g_pass') : g.noAds && g.coins ? T('g_chef') : g.noAds ? T('g_noads') : g.allBook ? T('g_book') : g.coins ? T('plusCoin', { n: g.coins.toLocaleString() }) : T('g_item'));
}
PF.ui = {
  showStore(it) {
    return new Promise(res => {
      $('storeBody').innerHTML = '<div class="sh">' + T('storeH') + '</div><div class="item"><span class="ap"><svg viewBox="0 0 40 40"><use href="#i-egg"/></svg></span><div style="flex:1"><b style="font-size:15px">' + it.n + '</b><div style="font-size:12px;color:#6B6B70">' + T('title') + ' · ' + T('iap') + '</div></div><b style="font-size:17px">' + window.PRICE(it.price) + '</b></div>' +
        '<div class="demo">' + T('storeDemo') + '</div><button class="pay" type="button" id="stPay">' + T('buy') + '</button><button class="cta alt" type="button" id="stNo" style="height:44px;font-size:15px">' + T('cancel') + '</button>';
      open('storeM');
      $('stPay').onclick = () => { $('stPay').textContent = T('processing'); setTimeout(() => { close('storeM'); res(true); }, 700); };
      $('stNo').onclick = () => { close('storeM'); res(false); };
    });
  },
  showAd(kind) {
    return new Promise(res => {
      const rew = kind === 'rewarded'; let left = 5;
      $('adLab').textContent = rew ? T('adReward') : T('adInter');
      const a = pick([[T('adA'), T('adAs')], [T('adB'), T('adBs')]]);
      $('adBody').innerHTML = '<div class="fake">' + window.dishSVG(pick(RECIPES).art, 3).replace('<svg ', '<svg style="width:170px;height:140px" ') + '</div><div class="big">' + a[0] + '</div><div class="sm">' + a[1] + (rew ? '<br>' + T('adRewardNote') : '') + '</div>';
      const cd = $('adCd'); cd.textContent = left; cd.disabled = true; open('ad');
      const iv = setInterval(() => { left--; if (left <= 0) { clearInterval(iv); cd.textContent = '×'; cd.disabled = false; } else cd.textContent = left; }, 1000);
      cd.onclick = () => { if (left > 0) return; close('ad'); if (rew) toast(T('rewardGot')); res(true); };
    });
  }
};

/* 새 가게(단계) */
function stageUpModal(si, cb) {
  const st = STAGES[si], prev = STAGES[si - 1], neu = st.ing.filter(k => !prev.ing.includes(k)); SFX.win();
  $('stageBody').innerHTML = '<span class="note" style="font-weight:900;color:#2F74E8;font-size:13px">' + T('stageUp') + '</span><h2>' + st.n + '</h2><p class="note">' + T('newIng') + '</p><div class="newings">' + neu.map(k => '<span style="--t1:' + img(k) + '">' + icon(k) + '</span>').join('') + '</div><button class="cta green" type="button" id="stOk" style="width:100%">' + T('ok') + '</button>';
  open('stageM'); $('stOk').onclick = () => { close('stageM'); cb && cb(); };
}

/* 설정: 소리, 언어, 음식(나라), 게임 방법, 초기화 */
function openMenu() {
  const seg = (opts, cur, attr) => '<div class="seg' + (opts.length > 4 ? ' many' : '') + '">' + opts.map(([v, t]) => '<button type="button" data-' + attr + '="' + v + '" class="' + (v === cur ? 'on' : '') + '">' + t + '</button>').join('') + '</div>';
  $('menuBody').innerHTML = '<div class="shead"><h2>' + T('settings') + '</h2>' + X('menuM') + '</div>' +
    '<button class="cta alt" type="button" id="mSnd">' + T('sound') + ' · ' + (S.sound ? T('on') : T('off')) + '</button>' +
    '<button class="cta alt" type="button" id="mMus">' + T('music') + ' · ' + (S.music !== false ? T('on') : T('off')) + '</button>' +
    '<button class="cta alt" type="button" id="mVib">' + T('vibe') + ' · ' + (S.vibe !== false ? T('on') : T('off')) + '</button>' +
    (PF.gcOn() ? '<button class="cta alt" type="button" id="mGcB">' + T('gcBoard') + '</button><button class="cta alt" type="button" id="mGcA">' + T('gcAch') + '</button>' : '') +
    '<button class="cta alt" type="button" id="mLog">' + T('sendLog') + '</button>' +
    '<span class="mlabel">' + T('lang') + '</span>' + seg(Object.entries(L.LANGS), L.LANG, 'lang') +
    '<span class="mlabel">' + T('food') + '</span>' + seg(Object.keys(L.PACKS_N).map(k => [k, L.PACKS_N[k][L.LANG]]), L.PACK, 'pack') +
    '<button class="cta alt" type="button" id="mHow">' + T('howto') + '</button><button class="cta alt" type="button" id="mReset">' + T('reset') + '</button><p class="note">' + T('title') + ' · ' + T('ver') + (window.APP_CONFIG && window.APP_CONFIG.BUILD_INFO ? '<br>' + window.APP_CONFIG.BUILD_INFO : '') + '</p>';
  open('menuM');
  $('mSnd').onclick = () => { S.sound = !S.sound; save(); $('mSnd').textContent = T('sound') + ' · ' + (S.sound ? T('on') : T('off')); };
  $('mMus').onclick = () => { S.music = S.music === false; save(); $('mMus').textContent = T('music') + ' · ' + (S.music !== false ? T('on') : T('off')); BGM.sync(); };
  $('mVib').onclick = () => { S.vibe = S.vibe === false; PF.vibeOff = S.vibe === false; save(); $('mVib').textContent = T('vibe') + ' · ' + (S.vibe !== false ? T('on') : T('off')); PF.haptic(20); };
  if ($('mGcB')) { $('mGcB').onclick = () => PF.gcShowBoard().then(ok => { if (!ok) toast(T('gcOff')); }); $('mGcA').onclick = () => PF.gcShowAch().then(ok => { if (!ok) toast(T('gcOff')); }); }
  $('mLog').onclick = () => LOG.share().then(r => toast(r === 'fail' ? T('logFail') : T('logDone')));
  $('menuBody').querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { if (b.dataset.lang !== L.LANG) { save(); L.set(b.dataset.lang, null); } });
  $('menuBody').querySelectorAll('[data-pack]').forEach(b => b.onclick = () => { if (b.dataset.pack !== L.PACK) { save(); L.set(null, b.dataset.pack); } });
  $('mHow').onclick = () => { close('menuM'); intro(true); };
  $('mReset').onclick = () => ask(T('resetQ'), T('resetD'), T('resetOk')).then(ok => { if (ok) { const h = S.hideIntro; S = freshSave(); S.hideIntro = h; RUN = null; save(); close('menuM'); renderHome(); tutLock(true); setTimeout(tutLaunch, 600); } });
}
function intro(fromMenu) {
  $('introBody').innerHTML = '<h2 style="text-align:center">' + T('howT') + '</h2><div class="steps">' + ['h1', 'h2', 'h3', 'h4', 'h5'].map((k, i) => '<div class="step"><span class="no">' + (i + 1) + '</span><div>' + T(k) + '</div></div>').join('') + '</div>' +
    (fromMenu ? '' : '<label class="chk"><input type="checkbox" id="inHide">' + T('hideToday') + '</label>') + '<button class="cta green" type="button" id="inOk">' + T('gotIt') + '</button>';
  open('introM');
  $('inOk').onclick = () => { const c = $('inHide'); if (c && c.checked) { S.hideIntro = today(); save(); } close('introM'); };
}

/* 로딩 문구: 계속 바뀌는 요리 중 상태 */
const TIPS = {
  ko: ['냉장고 채우는 중…', '양파 써는 중…', '계란 톡 깨는 중…', '육수 우리는 중…', '프라이팬 달구는 중…', '파 송송 써는 중…', '간 보는 중…', '밥 뜸 들이는 중…', '냄비 뚜껑 찾는 중…', '레시피 넘기는 중…', '재료 줄 세우는 중…', '두부 물기 빼는 중…', '김치 숙성 확인 중…', '참기름 한 방울 떨어뜨리는 중…', '마늘 다지는 중…', '앞치마 매는 중…', '식탁 차리는 중…', '불 세기 맞추는 중…', '숟가락 닦는 중…', '맛있는 냄새 퍼뜨리는 중…'],
  en: ['Stocking the fridge…', 'Chopping onions…', 'Cracking eggs…', 'Simmering the broth…', 'Preheating the pan…', 'Slicing green onions…', 'Taste-testing…', 'Fluffing the rice…', 'Looking for the pot lid…', 'Flipping through recipes…', 'Lining up ingredients…', 'Patting the tofu dry…', 'Checking on the kimchi…', 'Adding a drop of sesame oil…', 'Mincing garlic…', 'Tying the apron…', 'Getting ready for guests…', 'Adjusting the heat…', 'Polishing spoons…', 'Spreading tasty smells…'],
  ja: ['冷蔵庫をつめています…', '玉ねぎを切っています…', '卵を割っています…', 'だしをとっています…', 'フライパンを温めています…', 'ねぎを刻んでいます…', '味見しています…', 'ごはんを蒸らしています…', '鍋のふたを探しています…', 'レシピをめくっています…', '材料を並べています…', '豆腐の水気をきっています…', 'キムチの具合を見ています…', 'ごま油をひとたらし…', 'にんにくをみじん切り中…', 'エプロンをしめています…', '食卓をととのえ中…', '火加減を調整しています…', 'スプーンをみがいています…', 'いいにおいを広げています…']
};
Object.assign(TIPS, window.TIPS_EXT || {});
function tipCycle(el) {
  /* 로딩 한 번에 문구 하나: 매번 무작위, 바로 전 문구와는 겹치지 않게 */
  const list = TIPS[L.LANG] || TIPS.ko; let i;
  do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && i === tipCycle.last);
  tipCycle.last = i; el.textContent = list[i];
  return () => {};
}
/* 화면 사이 짧은 로딩: 블록 4개가 떨어지고 문구가 바뀜 */
let qlBusy = false;
function quickLoader(ms) {
  if (qlBusy || $('loader')) return; qlBusy = true; ms = ms || 1100;
  const d = document.createElement('div'); d.className = 'qloader';
  const keys = Object.keys(ING).sort(() => Math.random() - .5).slice(0, 4);
  d.innerHTML = '<div class="ql-row">' + keys.map((k, i) => '<div class="cell f ql-c" style="--t1:' + img(k) + ';animation-delay:' + (i * 0.09).toFixed(2) + 's">' + icon(k) + '</div>').join('') + '</div><p class="ld-tip ql-tip"></p>';
  document.body.appendChild(d);
  const stop = tipCycle(d.querySelector('.ql-tip'), 520);
  setTimeout(() => d.querySelector('.ql-row').classList.add('pop'), ms - 380);
  setTimeout(() => { d.classList.add('out'); stop(); setTimeout(() => { d.remove(); qlBusy = false; }, 320); }, ms);
}
/* 첫 화면: 재료 블록이 떨어져 한 줄을 채우고 '팡' 터지면서 로고 등장 */
function loader() {
  const LD = $('loader'); if (!LD) return;
  setTimeout(() => { if (LD.isConnected) LD.remove(); }, 6000);
  const tip = { ko: '냉장고 채우는 중…', en: 'Stocking the fridge…', ja: '冷蔵庫をつめています…' };
  const stopTips = tipCycle($('ldTip'), 650);
  const keys = Object.keys(ING).sort(() => Math.random() - .5).slice(0, 6), B = $('ldBoard');
  B.innerHTML = keys.map((k, i) => '<div class="cell f ld-c" style="--t1:' + img(k) + ';animation-delay:' + (0.15 + i * 0.16).toFixed(2) + 's">' + icon(k) + '</div>').join('');
  const bar = $('ldBarI'); requestAnimationFrame(() => { bar.style.width = '100%'; });
  setTimeout(() => { B.classList.add('pop'); try { SFX.clear(1, 1); } catch (e) {} }, 1350);
  setTimeout(() => LD.classList.add('logo'), 1500);
  const done = () => { stopTips(); LD.classList.add('out'); setTimeout(() => LD.remove(), 450); };
  setTimeout(done, 2600);
}
/* 안드로이드 뒤로 가기 버튼: 열린 창 닫기 → 메인으로 → 메인이면 앱 내리기 */
window.addEventListener('native-back', () => {
  try {
    const m = [...document.querySelectorAll('.on[id]')].filter(e => e.classList.contains('modal') || e.id === 'cook').pop();
    if (m) { if (m.id === 'cook') { stopTimer(); PF.keepAwake(false); } close(m.id); return; }
    if (curScreen && curScreen !== 'home') { save(); try { hideHand(); } catch (e) {} renderHome(); return; }
    window.dispatchEvent(new Event('native-exit'));
  } catch (e) { LOG.err('back', e); }
});
/* 시작 */
window.__dbg = f => f({ get S() { return S; }, get RUN() { return RUN; }, ING, startCook, renderHome, renderPlay, place, hideHand, endLevel, levelScreen });
const step = (nm, f) => { try { f(); } catch (e) { try { LOG.err('boot:' + nm, e); } catch (_) {} window.__bootErr = window.__bootErr || (nm + ': ' + (e && e.message)); } };
step('load', load); step('share', shareSave); step('lock', () => tutLock(!S.tutDone)); step('vibe', () => { PF.vibeOff = S.vibe === false; }); step('texts', staticTexts); step('falling', fallingBlocks); step('home', renderHome);
try { loader(); } catch (e) { LOG.err('loader', e); const x = $('loader'); if (x) x.remove(); }
window.__booted = true;
PF.ready(() => { if (!S.noAds) PF.showBanner(); });
try { document.fonts.ready.then(() => { if (app.classList.contains('s-home')) fitLogo(); fitDishes(); }); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => fitDishes()); } catch (e) {}
if (S.hideIntro !== today() && S.tutDone) intro(false);
/* 앱이 준비되면 Game Center 에 로그인하고, 지난 최고 점수와 업적을 한 번 맞춰 둠 */
/* 첫 하루를 깼는데 요리 모드 체험을 못 본 경우(앱을 껐을 때 등) 한 번 다시 안내 */
PF.ready(() => setTimeout(() => { try { if (RUN && RUN.tutorial) { RUN = S.stash || null; S.stash = null; save(); renderHome(); } if (!S.tutDone) tutLaunch(); } catch (e) {} }, 2300));
PF.ready(() => { PF.gcSignIn().then(ok => { if (ok) { if (S.best) PF.gcSubmit(S.best); gcCheck(); } }); });
})();

/* 줄 터질 때 냉장고 흔들림: 줄 수·콤보가 클수록 세게 */
function shakeBoard(lines, combo) {
  const f = document.getElementById('fridge'); if (!f) return;
  const a = Math.min(3 + lines * 2.5 + Math.max(combo - 1, 0), 14);
  f.style.setProperty('--sh', a + 'px'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
  setTimeout(() => f.classList.remove('shake'), 420);
}

