'use strict';
// =====================================================================
//  OSNOVA: ekran, kontrole, zvuk, font i alati za crtanje
// =====================================================================

const H = 216;          // visina slike u pikselima (širina se prilagođava ekranu)
let W = 384;
const TILE = 16;
const STEP = 1 / 60;    // logika igre ide 60 puta u sekundi

const canvas = document.getElementById('igra');
const cctx = canvas.getContext('2d');
const scr = document.createElement('canvas');
const sctx = scr.getContext('2d');
let g = sctx;           // trenutna "olovka" (menja se kad crtamo u sprite)

const LC = document.createElement('canvas');   // sloj za mrak i svetlo
const lg = LC.getContext('2d');
const view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const cw = Math.floor(innerWidth * dpr), ch = Math.floor(innerHeight * dpr);
  canvas.width = cw; canvas.height = ch;
  canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px';
  W = Math.max(320, Math.min(512, Math.round(H * innerWidth / Math.max(1, innerHeight))));
  scr.width = W; scr.height = H;
  LC.width = W; LC.height = H;
  sctx.imageSmoothingEnabled = false;
  view.scale = Math.min(cw / W, ch / H);
  view.ox = Math.floor((cw - W * view.scale) / 2);
  view.oy = Math.floor((ch - H * view.scale) / 2);
}
addEventListener('resize', resize);
resize();

function present() {
  cctx.setTransform(1, 0, 0, 1, 0, 0);
  cctx.fillStyle = '#000'; cctx.fillRect(0, 0, canvas.width, canvas.height);
  cctx.imageSmoothingEnabled = false;
  cctx.drawImage(scr, view.ox, view.oy, Math.round(W * view.scale), Math.round(H * view.scale));
  // telefon uspravno: slika je mala, predloži okretanje
  if (innerHeight > innerWidth * 1.2) {
    const old = g; g = cctx;
    cctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy + (H + 14) * view.scale);
    ctext('OKRENI TELEFON NA ŠIRINU', W / 2, 0, '#ffd23f', 2, null);
    ctext('ZA VEĆU SLIKU', W / 2, 16, '#c8c0e0', 1, null);
    g = old; cctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}

// ---------------------------------------------------------------------
//  Pomoćne funkcije
// ---------------------------------------------------------------------
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
let seed = 1;
function srand(s) { seed = s | 0; }
function rnd() { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function hrand(x, y, i = 0) { let h = (x * 374761393 + y * 668265263 + i * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }

// ---------------------------------------------------------------------
//  Kontrole (tastatura, miš, dodir)
// ---------------------------------------------------------------------
const input = {
  keys: new Set(), pressed: new Set(), typed: [],
  mx: 0, my: 0, mouseDown: false, clicked: false, usingMouse: false, wheel: 0,
  tap: null,                     // {x,y} klik/dodir za interfejs
  touch: false,
  joy: { id: null, cx: 0, cy: 0, dx: 0, dy: 0 },
  tUse: null, tRun: null, tDrzi: null,   // id prsta koji drži dugme
};
const isDown = (...c) => c.some(k => input.keys.has(k));
const isHit = (...c) => c.some(k => input.pressed.has(k));

function toGame(cx, cy) {
  const dpr = canvas.width / innerWidth;
  return [(cx * dpr - view.ox) / view.scale, (cy * dpr - view.oy) / view.scale];
}
addEventListener('keydown', e => {
  audioInit();
  const k = e.code;
  if (!input.keys.has(k)) input.pressed.add(k);
  input.keys.add(k);
  if (e.key.length === 1 || e.key === 'Backspace') input.typed.push(e.key);
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(k)) e.preventDefault();
});
addEventListener('keyup', e => input.keys.delete(e.code));
addEventListener('blur', () => { input.keys.clear(); input.mouseDown = false; input.tUse = input.tRun = input.tDrzi = null; input.joy.id = null; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { input.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
canvas.addEventListener('pointerdown', e => {
  audioInit();
  window.focus();   // na itch.io (iframe) klik mora da vrati tastaturu igri
  canvas.focus({ preventScroll: true });
  const [x, y] = toGame(e.clientX, e.clientY);
  if (e.pointerType === 'touch') { input.touch = true; input.usingMouse = false; touchDown(e.pointerId, x, y); }
  else {
    input.usingMouse = true; input.touch = false; input.mx = x; input.my = y;
    if (e.button === 0) { input.mouseDown = true; input.clicked = true; input.tap = { x, y }; }
  }
  e.preventDefault();
});
canvas.addEventListener('pointermove', e => {
  const [x, y] = toGame(e.clientX, e.clientY);
  if (e.pointerType === 'touch') touchMove(e.pointerId, x, y);
  else { input.mx = x; input.my = y; input.usingMouse = true; }
});
addEventListener('pointerup', e => {
  if (e.pointerType === 'touch') touchUp(e.pointerId);
  else if (e.button === 0) input.mouseDown = false;
});
addEventListener('pointercancel', e => { if (e.pointerType === 'touch') touchUp(e.pointerId); });

function endInput() {
  input.pressed.clear(); input.typed.length = 0;
  input.clicked = false; input.tap = null; input.wheel = 0;
}

// ---------------------------------------------------------------------
//  Zvuk (pravi se kodom, bez fajlova)
// ---------------------------------------------------------------------
let AC = null, master = null;
function audioInit() {
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.45; master.connect(AC.destination); }
    catch (e) { AC = null; }
  }
  if (AC && AC.state === 'suspended') AC.resume();
}
function tone(f, d, type = 'square', v = 0.1, f2 = null, delay = 0) {
  if (!AC) return;
  const t = AC.currentTime + delay;
  const o = AC.createOscillator(), gn = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(gn); gn.connect(master); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, v = 0.1, freq = 1200, delay = 0) {
  if (!AC) return;
  const t = AC.currentTime + delay, len = Math.max(1, Math.floor(AC.sampleRate * d));
  const b = AC.createBuffer(1, len, AC.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = AC.createBufferSource(); s.buffer = b;
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const gn = AC.createGain(); gn.gain.value = v;
  s.connect(f); f.connect(gn); gn.connect(master); s.start(t);
}
const SFX = {
  blip()   { tone(560, 0.03, 'square', 0.025); },
  select() { tone(700, 0.05, 'square', 0.05); },
  swing()  { noise(0.08, 0.1, 2600); },
  hit()    { noise(0.1, 0.25, 900); tone(170, 0.12, 'square', 0.07, 60); },
  hurt()   { tone(320, 0.2, 'sawtooth', 0.09, 90); },
  honk()   { tone(430, 0.12, 'sawtooth', 0.07, 380); tone(410, 0.14, 'sawtooth', 0.06, 350, 0.15); },
  pickup() { tone(660, 0.07, 'square', 0.06); tone(990, 0.1, 'square', 0.06, null, 0.07); },
  coin()   { tone(988, 0.06, 'square', 0.05); tone(1319, 0.15, 'square', 0.05, null, 0.06); },
  eat()    { noise(0.05, 0.15, 700); noise(0.05, 0.15, 700, 0.11); noise(0.05, 0.15, 700, 0.22); },
  splash() { noise(0.28, 0.18, 1700); },
  bite()   { tone(880, 0.06, 'square', 0.07); tone(880, 0.06, 'square', 0.07, null, 0.1); },
  catch()  { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'square', 0.06, null, i * 0.08)); },
  fail()   { tone(300, 0.3, 'triangle', 0.1, 110); },
  door()   { noise(0.12, 0.15, 400); tone(110, 0.1, 'triangle', 0.1); },
  quest()  { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, null, i * 0.1)); },
  ring()   { for (let i = 0; i < 3; i++) { tone(1250, 0.07, 'square', 0.045, null, i * 0.5); tone(1560, 0.07, 'square', 0.045, null, i * 0.5 + 0.09); tone(1250, 0.07, 'square', 0.045, null, i * 0.5 + 0.18); } },
  step()   { noise(0.025, 0.035, 500); },
  meow()   { tone(700, 0.25, 'triangle', 0.06, 500); },
};

// ---------------------------------------------------------------------
//  Crtanje: osnovni oblici
// ---------------------------------------------------------------------
function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.floor(x), Math.floor(y), Math.round(w), Math.round(h)); }
function blob(cx, cy, r, c) { g.fillStyle = c; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy) + 0.5); g.fillRect(Math.floor(cx - w), Math.floor(cy + dy), w * 2, 1); } }
function ell(cx, cy, rx, ry, c) { g.fillStyle = c; for (let dy = -ry; dy <= ry; dy++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))) + 0.5); g.fillRect(Math.floor(cx - w), Math.floor(cy + dy), w * 2, 1); } }
function line(x0, y0, x1, y1, c, sag = 0) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) { const k = i / n; R(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sag * 4 * k * (1 - k), 1, 1, c); } }
function makeSpr(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const prev = g; g = c.getContext('2d'); fn(); g = prev; return c; }

// ---------------------------------------------------------------------
//  Pikselasti font 3x5 (sa č, ć, š, ž, đ)
// ---------------------------------------------------------------------
const GL = {
  A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',
  '0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110',
  '.':'000000000000010',',':'000000000010100','!':'010010010000010','?':'110001010000010',':':'000010000010000',';':'000010000010100','-':'000000111000000','/':'001001010100100',"'":'010010000000000','"':'101101000000000','„':'000000000101101','“':'101101000000000','+':'000010111010000','(':'010100100100010',')':'010001001001010','=':'000111000111000',' ':'000000000000000','<':'001010100010001','>':'100010001010100','%':'101001010100101','*':'000101010101000','Đ':'110101111101110','_':'000000000000111','|':'010010010010010','…':'000000000000101','#':'101111101111101'
};
const MARKS = { 'Č': ['C', [[0, -3], [2, -3], [1, -2]]], 'Š': ['S', [[0, -3], [2, -3], [1, -2]]], 'Ž': ['Z', [[0, -3], [2, -3], [1, -2]]], 'Ć': ['C', [[2, -3], [1, -2]]], 'Đ': ['D', [[-1, 2]]] };
function glyphs(str, x, y, c, s = 1) {
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = c; let cx = x;
  for (const ch0 of String(str).toUpperCase()) {
    let ch = ch0, marks = null;
    if (MARKS[ch]) { marks = MARKS[ch][1]; ch = MARKS[ch][0]; }
    const gl = GL[ch] || GL['?'];
    for (let i = 0; i < 15; i++) if (gl[i] === '1') g.fillRect(cx + (i % 3) * s, y + Math.floor(i / 3) * s, s, s);
    if (marks) for (const [mx, my] of marks) g.fillRect(cx + mx * s, y + my * s, s, s);
    cx += 4 * s;
  }
}
function text(str, x, y, c = '#fff', s = 1, o = '#000') {
  x = Math.round(x); y = Math.round(y);
  if (o) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) glyphs(str, x + dx * s, y + dy * s, o, s);
  glyphs(str, x, y, c, s);
}
const tw = (str, s = 1) => String(str).length * 4 * s - s;
function ctext(str, cx, y, c, s = 1, o = '#000') { text(str, cx - tw(str, s) / 2, y, c, s, o); }
function wrap(str, max) {
  const out = []; let cur = '';
  for (const w of String(str).split(' ')) {
    if (!cur.length) cur = w;
    else if ((cur + ' ' + w).length <= max) cur += ' ' + w;
    else { out.push(cur); cur = w; }
  }
  if (cur.length) out.push(cur);
  return out;
}

// ---------------------------------------------------------------------
//  Interfejs: paneli, trake, oblačići
// ---------------------------------------------------------------------
function panel(x, y, w, h, fill = '#3a3346') {
  R(x, y, w, h, '#0d0b10'); R(x + 1, y + 1, w - 2, h - 2, fill);
  R(x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,0.16)'); R(x + 1, y + h - 2, w - 2, 1, 'rgba(0,0,0,0.25)');
}
function bar(x, y, w, h, v, c, c2) {
  R(x, y, w, h, '#0d0b10'); R(x + 1, y + 1, w - 2, h - 2, '#241f2c');
  const f = Math.round((w - 2) * clamp(v, 0, 1)); R(x + 1, y + 1, f, h - 2, c); R(x + 1, y + 1, f, 1, c2);
}
function keycap(x, y, ch) {
  x = Math.round(x); y = Math.round(y);
  R(x, y, 9, 10, '#0d0b10'); R(x + 1, y + 1, 7, 7, '#f4f4f4'); R(x + 1, y + 8, 7, 1, '#9a9a9a');
  glyphs(ch, x + 3, y + 2, '#111', 1);
}
function bubble(x, y, str, bg = '#fff', fg = '#111') {
  x = Math.round(x); y = Math.round(y);
  const w = tw(str) + 7, h = 11, bx = Math.round(x - w / 2), by = y - h - 4;
  R(bx, by, w, h, '#111'); R(bx + 1, by + 1, w - 2, h - 2, bg);
  R(x - 2, by + h - 1, 4, 1, bg); R(x - 1, by + h, 2, 1, bg);
  R(x - 3, by + h - 1, 1, 1, '#111'); R(x + 2, by + h - 1, 1, 1, '#111'); R(x - 2, by + h, 1, 1, '#111'); R(x + 1, by + h, 1, 1, '#111'); R(x - 1, by + h + 1, 2, 1, '#111');
  glyphs(str, bx + 4, by + 3, fg, 1);
}

// ---------------------------------------------------------------------
//  Svetlo i mrak
//  lights: [x, y, radius, boja_sjaja ili null]
// ---------------------------------------------------------------------
function lighting(dark, lights) {
  if (dark <= 0.01) return;
  lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, W, H);
  lg.fillStyle = `rgba(10,12,40,${dark.toFixed(3)})`; lg.fillRect(0, 0, W, H);
  lg.globalCompositeOperation = 'destination-out';
  for (const L of lights) {
    const gr = lg.createRadialGradient(L[0], L[1], 0, L[0], L[1], L[2]);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    lg.fillStyle = gr; lg.fillRect(L[0] - L[2], L[1] - L[2], L[2] * 2, L[2] * 2);
  }
  g.drawImage(LC, 0, 0);
  g.globalCompositeOperation = 'lighter';
  for (const L of lights) {
    if (!L[3]) continue;
    const r = L[2] * 0.85, gr = g.createRadialGradient(L[0], L[1], 0, L[0], L[1], r);
    gr.addColorStop(0, L[3]); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(L[0] - r, L[1] - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = 'source-over';
}
