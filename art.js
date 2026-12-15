'use strict';
// =====================================================================
//  GRAFIKA: likovi, životinje, predmeti i objekti (sve se crta kodom)
// =====================================================================

// ---------------------------------------------------------------------
//  Frizure po pravcu gledanja: [x, y, širina, visina] u odnosu na stopala
// ---------------------------------------------------------------------
const HAIR = {
  short:  { down: [[-6,-24,12,4],[-6,-21,1,3],[5,-21,1,3]], up: [[-6,-24,12,9]], side: [[-6,-24,12,4],[-6,-21,4,5]] },
  long:   { down: [[-7,-24,14,4],[-7,-21,3,10],[4,-21,3,10]], up: [[-7,-24,14,14]], side: [[-7,-24,13,4],[-7,-21,6,10]] },
  slick:  { down: [[-6,-25,12,4],[-6,-22,2,2],[4,-22,2,2],[-3,-26,8,1]], up: [[-6,-25,12,10]], side: [[-6,-25,12,4],[-6,-22,4,4],[1,-26,6,1]] },
  curly:  { down: [[-7,-25,14,5],[-7,-21,2,4],[5,-21,2,4]], up: [[-7,-25,14,11]], side: [[-7,-25,14,5],[-7,-21,5,5]] },
  bald:   { down: [[-6,-20,1,3],[5,-20,1,3]], up: [[-6,-19,12,3]], side: [[-6,-20,3,3]] },
  mohawk: { down: [[-1,-27,3,5]], up: [[-1,-27,3,12]], side: [[-4,-27,8,3]] },
  none:   { down: [], up: [], side: [] },
};
const HATS = {
  sajkaca: { down: [[-6,-27,12,4]], up: [[-6,-27,12,4]], side: [[-6,-27,12,4]] },
  cap:     { down: [[-6,-26,12,3],[-7,-24,14,1]], up: [[-6,-26,12,3]], side: [[-6,-26,12,3],[2,-24,8,1]] },
  capBack: { down: [[-6,-26,12,3]], up: [[-6,-26,12,3],[-7,-24,14,1]], side: [[-6,-26,12,3],[-8,-24,6,1]] },
  marama:  { down: [[-7,-25,14,5],[-7,-20,2,6],[5,-20,2,6]], up: [[-7,-25,14,13]], side: [[-7,-25,13,5],[-7,-20,6,8]] },
  helmet:  { down: [[-7,-27,14,6],[-7,-21,2,6],[5,-21,2,6]], up: [[-7,-27,14,13]], side: [[-7,-27,14,6],[-7,-21,6,7]] },
};

// ---------------------------------------------------------------------
//  Lik: zdepast, krupna glava, 4 pravca
//  o = izgled, dir = down/up/left/right, step = -1/0/1 (hod)
//  opt = { attack, item, noShadow, flash, sit }
// ---------------------------------------------------------------------
function chibi(x, y, o, dir = 'down', step = 0, s = 1, opt = {}) {
  x = Math.round(x); y = Math.round(y);
  const side = dir === 'left' || dir === 'right', up = dir === 'up', flip = dir === 'left';
  const view = up ? 'up' : side ? 'side' : 'down';
  const sk = o.skin || '#f1c093', sh = o.shirt || '#3b7dd8', pa = o.pants || '#33395a', hc = o.hair || '#4a2f1d', shoe = o.shoes || '#2a2326';
  const sl = o.short ? sk : (o.sleeve || sh);
  const atk = !!opt.attack;
  if (!opt.noShadow) ell(x, y, 7 * s, 2 * s, 'rgba(0,0,0,0.28)');
  const P = [], D = [];

  // noge
  if (o.dress) {
    P.push([-5, -12, 10, 10, o.dress]);
    if (side) P.push([-3 + step, -2, 4, 2, shoe], [0 - step, -2, 4, 2, shoe]);
    else P.push([-4, -2, 3, 2, shoe], [1, -2, 3, 2, shoe]);
  } else if (side) {
    P.push([-3 + step, -6, 3, 5, pa], [0 - step, -6, 3, 5, pa], [-3 + step, -2, 4, 2, shoe], [0 - step, -2, 4, 2, shoe]);
  } else {
    const a = step > 0 ? 1 : 0, b = step < 0 ? 1 : 0;
    P.push([-4, -6 - a, 3, 5, pa], [1, -6 - b, 3, 5, pa], [-4, -2 - a, 3, 2, shoe], [1, -2 - b, 3, 2, shoe]);
  }
  // trup
  if (!o.dress) P.push(side ? [-4, -12, 8, 7, sh] : [-5, -12, 10, 7, sh]);
  // ruke
  if (side) {
    if (atk) { P.push([0, -12, 6, 2, sl], [6, -12, 2, 2, sk]); if (o.short) D.push([0, -12, 2, 2, sh]); }
    else { P.push([-1 - step, -12, 2, 5, sl], [-1 - step, -7, 2, 2, sk]); if (o.short) D.push([-1 - step, -12, 2, 2, sh]); }
  } else {
    P.push([-7, -12, 2, 5, sl], [-7, -7, 2, 2, sk]);
    if (atk && !up) P.push([5, -16, 2, 5, sl], [5, -18, 2, 2, sk]);
    else P.push([5, -12 - (up && atk ? 3 : 0), 2, 5, sl], [5, -7 - (up && atk ? 3 : 0), 2, 2, sk]);
    if (o.short) D.push([-7, -12, 2, 2, sh], [5, atk && !up ? -13 : -12, 2, 2, sh]);
  }
  // glava
  P.push([-6, -23, 12, 11, sk]);
  for (const p of (HAIR[o.hairStyle || 'short'] || HAIR.short)[view]) P.push([p[0], p[1], p[2], p[3], hc]);
  if (o.beard === 'full') { if (view === 'down') P.push([-6, -17, 12, 5, hc]); else if (side) P.push([-1, -17, 7, 5, hc]); }
  const hat = o.hat;
  if (hat && HATS[hat]) for (const p of HATS[hat][view]) P.push([p[0], p[1], p[2], p[3], o.hatC || (hat === 'sajkaca' ? '#5e5b44' : hat === 'marama' ? '#2b2b2b' : '#222')]);

  // ogledalo za levo
  const F = flip ? (p => [-(p[0] + p[2]), p[1], p[2], p[3], p[4]]) : (p => p);
  // drška u ruci kad gleda gore ide iza tela
  if (opt.item && !atk && up) item(opt.item, x + 6 * s, y - 6 * s, s);

  g.fillStyle = opt.flash || o.line || '#17111a';
  for (const p0 of P) { const p = F(p0); g.fillRect(x + (p[0] - 1) * s, y + (p[1] - 1) * s, (p[2] + 2) * s, (p[3] + 2) * s); }
  for (const p0 of P) { const p = F(p0); g.fillStyle = opt.flash ? '#ffffff' : p[4]; g.fillRect(x + p[0] * s, y + p[1] * s, p[2] * s, p[3] * s); }
  if (opt.flash) return;

  // detalji lica i odeće
  if (hat === 'sajkaca') D.push([-1, -27, 2, 1, '#3a3828'], [-6, -24, 12, 1, '#4a4834']);
  if (hat === 'helmet') { D.push([-5, -26, 3, 1, 'rgba(255,255,255,0.45)']); if (view === 'down') D.push([-6, -22, 12, 1, '#1a1a1e']); else if (side) D.push([1, -22, 6, 1, '#1a1a1e']); }
  if (view === 'down') {
    const ey = -19;
    if (o.eyes === 'sleepy' || o.eyes === 'closed') D.push([-4, ey + 1, 2, 1, '#1a1214'], [2, ey + 1, 2, 1, '#1a1214']);
    else if (o.eyes === 'wide') D.push([-4, ey - 1, 2, 3, '#fff'], [2, ey - 1, 2, 3, '#fff'], [-3, ey, 1, 2, '#1a1214'], [2, ey, 1, 2, '#1a1214']);
    else D.push([-3, ey, 1, 2, '#1a1214'], [2, ey, 1, 2, '#1a1214']);
    if (o.glasses) D.push([-5, ey, 4, 2, '#0e0e10'], [1, ey, 4, 2, '#0e0e10'], [-1, ey, 2, 1, '#0e0e10'], [-4, ey, 1, 1, '#7a7a90'], [2, ey, 1, 1, '#7a7a90']);
    if (o.drunk) D.push([-5, -16, 2, 1, '#f0786a'], [3, -16, 2, 1, '#f0786a'], [-1, -17, 2, 1, '#e05a52']);
    else D.push([-5, -16, 1, 1, '#f2a08a'], [4, -16, 1, 1, '#f2a08a']);
    if (o.stubble) D.push([-5, -16, 10, 3, 'rgba(40,30,30,0.22)']);
    if (o.mustache) { const mc = o.mustacheC || hc; D.push([-3, -16, 6, 1, mc], [-4, -15, 2, 1, mc], [2, -15, 2, 1, mc]); }
    D.push([-1, -14, 2, 1, o.beard === 'full' ? '#3a1c18' : (o.mouthOpen ? '#5a1a18' : '#9a5040')]);
    if (o.mouthOpen) D.push([-1, -15, 2, 2, '#5a1a18']);
    if (o.apron) D.push([-4, -11, 8, 7, o.apron], [-4, -11, 8, 1, '#fff']);
    if (o.chain) D.push([-2, -12, 4, 1, '#ffd23f'], [-1, -11, 2, 1, '#ffd23f']);
    if (o.stripe) D.push([-7, -12, 1, 5, '#fff'], [6, -12, 1, 5, '#fff'], [-4, -6, 1, 4, '#fff'], [3, -6, 1, 4, '#fff']);
    if (o.suspenders) D.push([-4, -12, 1, 7, '#8a2020'], [3, -12, 1, 7, '#8a2020']);
    if (o.vest) D.push([-5, -12, 3, 7, o.vest], [2, -12, 3, 7, o.vest]);
    D.push([3, -12, 2, 7, 'rgba(0,0,0,0.13)'], [4, -23, 2, 10, 'rgba(0,0,0,0.07)']);
  } else if (side) {
    if (o.eyes === 'sleepy' || o.eyes === 'closed') D.push([2, -18, 2, 1, '#1a1214']);
    else D.push([2, -19, 1, 2, '#1a1214']);
    if (o.glasses) D.push([0, -19, 6, 2, '#0e0e10'], [3, -19, 1, 1, '#7a7a90']);
    D.push([1, -16, o.drunk ? 2 : 1, 1, o.drunk ? '#f0786a' : '#f2a08a']);
    if (o.stubble) D.push([-1, -16, 7, 3, 'rgba(40,30,30,0.22)']);
    if (o.mustache) D.push([2, -16, 4, 1, o.mustacheC || hc], [4, -15, 2, 1, o.mustacheC || hc]);
    D.push([3, -14, 2, 1, o.beard === 'full' ? '#3a1c18' : '#9a5040']);
    if (o.vest) D.push([-4, -12, 3, 7, o.vest]);
    if (o.apron) D.push([1, -11, 3, 7, o.apron]);
    if (o.stripe) D.push([-1, -6, 1, 4, '#fff']);
    D.push([-4, -12, 2, 7, 'rgba(0,0,0,0.12)']);
  } else {
    if (o.suspenders) D.push([-4, -12, 1, 7, '#8a2020'], [3, -12, 1, 7, '#8a2020']);
    if (o.vest) D.push([-5, -12, 10, 7, o.vest]);
    if (o.apron) D.push([-5, -9, 10, 1, '#fff']);
    if (o.stripe) D.push([-7, -12, 1, 5, '#fff'], [6, -12, 1, 5, '#fff']);
    D.push([-6, -14, 12, 2, 'rgba(0,0,0,0.12)']);
  }
  for (const p0 of D) { const p = F(p0); g.fillStyle = p[4]; g.fillRect(x + p[0] * s, y + p[1] * s, p[2] * s, p[3] * s); }

  if (opt.item && !atk && !up) {
    if (side) item(opt.item, x + (flip ? step : -step) * s, y - 6 * s, s, flip);
    else item(opt.item, x + 6 * s, y - 6 * s, s);
  }
}

// ---------------------------------------------------------------------
//  Predmet u ruci (crta se iznad šake)
// ---------------------------------------------------------------------
function item(n, hx, hy, s = 1, mirror = false) {
  const r = mirror
    ? (dx, dy, w, h, c) => { g.fillStyle = c; g.fillRect(hx - (dx + w) * s, hy + dy * s, w * s, h * s); }
    : (dx, dy, w, h, c) => { g.fillStyle = c; g.fillRect(hx + dx * s, hy + dy * s, w * s, h * s); };
  if (n === 'pecaljka') { for (let i = 0; i < 16; i++) r(Math.floor(i / 2) - 1, -i - 1, 2, 2, '#1a1008'); for (let i = 0; i < 16; i++) r(Math.floor(i / 2), -i, 1, 1, i < 4 ? '#333' : '#b07a3c'); r(-1, -2, 2, 2, '#aaa'); return; }
  if (n === 'papuca') { r(-2, -10, 5, 11, '#2a1018'); r(-1, -9, 3, 9, '#e0588a'); r(-1, -9, 3, 2, '#f7a1c0'); }
  else if (n === 'stap') { r(-1, -14, 3, 15, '#1a1008'); r(0, -13, 1, 13, '#9a6a3a'); r(0, -13, 1, 3, '#b8884a'); }
  else if (n === 'kamen') { r(-3, -5, 6, 5, '#1a1a1e'); r(-2, -4, 4, 3, '#8a8a96'); r(-2, -4, 2, 1, '#b4b4c0'); }
  else if (n === 'kobasica') { r(-2, -11, 5, 12, '#3a0e0a'); r(-1, -10, 3, 10, '#c0503a'); r(-1, -10, 1, 8, '#e8826a'); }
  else if (n === 'flasa') { r(-2, -11, 5, 12, '#0b1f10'); r(-1, -10, 3, 10, '#2c8a3c'); r(-1, -6, 3, 2, '#f0e0a0'); r(0, -12, 1, 2, '#d4b030'); r(-1, -10, 1, 3, '#7fd88a'); }
  else if (n === 'vile') { r(-1, -22, 3, 23, '#1a1008'); r(0, -21, 1, 21, '#9a6a3a'); r(-4, -25, 9, 3, '#1a1008'); r(-3, -24, 7, 1, '#9a9aa6'); for (const px of [-3, 0, 3]) { r(px - 1, -30, 3, 6, '#1a1008'); r(px, -29, 1, 5, '#d8d8e0'); } }
  else if (n === 'pracka') { r(-1, -8, 3, 9, '#1a1008'); r(0, -7, 1, 7, '#a8743c'); r(-4, -13, 3, 6, '#1a1008'); r(2, -13, 3, 6, '#1a1008'); r(-3, -12, 1, 5, '#a8743c'); r(3, -12, 1, 5, '#a8743c'); r(-2, -12, 5, 1, '#e03030'); }
  else if (n === 'kamera') { r(-3, -8, 7, 6, '#0d0b10'); r(-2, -7, 5, 4, '#3a3a44'); r(3, -7, 2, 3, '#0d0b10'); r(-1, -6, 2, 2, '#2a4a7a'); r(2, -7, 1, 1, Math.sin(performance.now() / 150) > 0 ? '#ff3030' : '#601010'); }
  else if (n === 'telefon') { r(-2, -9, 5, 8, '#0d0b10'); r(-1, -8, 3, 6, '#9fd3ea'); r(-1, -8, 3, 1, '#e8f8ff'); }
  else if (n === 'mikrofon') { r(-1, -7, 3, 8, '#0d0b10'); r(0, -6, 1, 6, '#3a3a44'); r(-2, -11, 5, 5, '#0d0b10'); r(-1, -10, 3, 3, '#9a9aa6'); r(-1, -10, 1, 1, '#e8e8ee'); }
}

// ---------------------------------------------------------------------
//  Ikonice predmeta (12x12) za slotove i predmete na zemlji
// ---------------------------------------------------------------------
function icon(n, x, y) {
  x = Math.round(x); y = Math.round(y);
  if (n === 'pecaljka') { for (let i = 0; i < 11; i++) { R(x + i, y + 11 - i, 2, 1, '#2a1a10'); R(x + 1 + i, y + 11 - i, 1, 1, '#c08a4c'); } R(x + 2, y + 8, 3, 3, '#888'); R(x + 11, y + 1, 1, 7, '#e8e8e8'); R(x + 10, y + 8, 2, 1, '#ccc'); }
  else if (n === 'stap') { for (let i = 0; i < 11; i++) { R(x + i, y + 11 - i, 2, 2, '#2a1a10'); R(x + i + 1, y + 11 - i, 1, 1, '#a8743c'); } R(x + 4, y + 6, 2, 1, '#2a1a10'); R(x + 3, y + 5, 1, 1, '#4f9638'); }
  else if (n === 'kamen') { blob(x + 6, y + 7, 5, '#1a1a1e'); blob(x + 6, y + 7, 4, '#8a8a96'); R(x + 3, y + 4, 3, 2, '#b4b4c0'); R(x + 7, y + 8, 2, 1, '#6a6a76'); }
  else if (n === 'burek') { ell(x + 6, y + 7, 6, 4, '#6a3a12'); ell(x + 6, y + 7, 5, 3, '#e3ab4c'); R(x + 3, y + 6, 6, 1, '#b9772e'); R(x + 4, y + 8, 5, 1, '#b9772e'); R(x + 4, y + 5, 2, 1, '#ffe0a0'); }
  else if (n === 'kafa') { R(x + 2, y + 5, 8, 7, '#3a2418'); R(x + 3, y + 6, 6, 5, '#f4f4f4'); R(x + 3, y + 6, 6, 1, '#5a3418'); R(x + 10, y + 6, 2, 4, '#3a2418'); R(x + 5, y + 1, 1, 3, '#cfcfcf'); R(x + 7, y, 1, 3, '#cfcfcf'); }
  else if (n === 'papuca') { R(x + 2, y + 2, 9, 10, '#3a1a24'); R(x + 3, y + 3, 7, 8, '#e0588a'); R(x + 3, y + 3, 7, 3, '#f7a1c0'); R(x + 4, y + 9, 5, 1, '#b03a68'); }
  else if (n === 'kobasica') { R(x, y + 4, 12, 6, '#3a0e0a'); R(x + 1, y + 5, 10, 4, '#c0503a'); R(x + 2, y + 5, 7, 1, '#e8826a'); R(x + 4, y + 7, 1, 1, '#7a2a1a'); R(x + 8, y + 6, 1, 1, '#7a2a1a'); }
  else if (n === 'riba') { R(x, y + 4, 9, 5, '#22303a'); R(x + 1, y + 5, 7, 3, '#8fb3c8'); R(x + 1, y + 5, 7, 1, '#c8e0ee'); R(x + 9, y + 3, 3, 7, '#22303a'); R(x + 10, y + 4, 1, 5, '#8fb3c8'); R(x + 2, y + 5, 1, 1, '#000'); }
  else if (n === 'rosa') { R(x + 4, y, 4, 3, '#0d1a2a'); R(x + 3, y + 2, 6, 10, '#0d1a2a'); R(x + 5, y, 2, 1, '#2a6ad0'); R(x + 4, y + 3, 4, 8, '#bfe8ff'); R(x + 4, y + 6, 4, 2, '#e04a6a'); R(x + 4, y + 3, 1, 3, '#ffffff'); }
  else if (n === 'sajkaca') { R(x + 1, y + 4, 11, 6, '#2a2a1a'); R(x + 2, y + 5, 9, 4, '#6b6a4a'); R(x + 6, y + 4, 1, 2, '#2a2a1a'); R(x + 2, y + 8, 9, 1, '#4a4834'); }
  else if (n === 'flasa') { R(x + 4, y, 4, 4, '#0b1f10'); R(x + 3, y + 3, 6, 9, '#0b1f10'); R(x + 5, y + 1, 2, 3, '#2c8a3c'); R(x + 4, y + 4, 4, 7, '#2c8a3c'); R(x + 4, y + 6, 4, 2, '#f0e0a0'); R(x + 5, y, 2, 1, '#d4b030'); }
  else if (n === 'vile') { for (let i = 0; i < 9; i++) { R(x + i, y + 11 - i, 2, 2, '#2a1a10'); R(x + i + 1, y + 11 - i, 1, 1, '#a8743c'); } R(x + 7, y + 2, 5, 3, '#1a1a1e'); R(x + 8, y + 3, 3, 1, '#9a9aa6'); R(x + 8, y, 1, 3, '#d8d8e0'); R(x + 10, y, 1, 3, '#d8d8e0'); R(x + 11, y + 2, 1, 1, '#d8d8e0'); }
  else if (n === 'pracka') { R(x + 5, y + 5, 3, 7, '#2a1a10'); R(x + 6, y + 6, 1, 5, '#a8743c'); R(x + 2, y + 1, 3, 6, '#2a1a10'); R(x + 8, y + 1, 3, 6, '#2a1a10'); R(x + 3, y + 2, 1, 4, '#a8743c'); R(x + 9, y + 2, 1, 4, '#a8743c'); R(x + 4, y + 2, 5, 1, '#e03030'); R(x + 4, y + 5, 5, 1, '#a8743c'); }
  else if (n === 'kaciga') { blob(x + 6, y + 6, 6, '#0d0b10'); blob(x + 6, y + 6, 5, '#d43a3a'); R(x, y + 7, 12, 4, '#0d0b10'); R(x + 1, y + 7, 10, 3, '#d43a3a'); R(x + 3, y + 6, 8, 2, '#0d0b10'); R(x + 4, y + 6, 6, 1, '#7ab8e0'); R(x + 3, y + 2, 3, 1, '#ff9a8a'); }
  else if (n === 'naocare') { R(x, y + 3, 12, 2, '#0d0b10'); R(x, y + 4, 5, 4, '#0d0b10'); R(x + 7, y + 4, 5, 4, '#0d0b10'); R(x + 1, y + 5, 3, 2, '#2a2a3a'); R(x + 8, y + 5, 3, 2, '#2a2a3a'); R(x + 1, y + 5, 1, 1, '#9a9ab8'); R(x + 8, y + 5, 1, 1, '#9a9ab8'); }
  else if (n === 'kamera') { R(x + 3, y + 1, 4, 2, '#0d0b10'); R(x, y + 3, 12, 8, '#0d0b10'); R(x + 1, y + 4, 10, 6, '#3a3a44'); blob(x + 6, y + 7, 3, '#0d0b10'); blob(x + 6, y + 7, 2, '#2a4a7a'); R(x + 5, y + 6, 1, 1, '#9fd3ea'); R(x + 9, y + 4, 1, 1, '#ff3030'); }
  else if (n === 'opanci') { R(x, y + 5, 6, 6, '#2a1608'); R(x + 1, y + 6, 4, 4, '#8a5a2a'); R(x + 6, y + 3, 6, 6, '#2a1608'); R(x + 7, y + 4, 4, 4, '#a06a34'); R(x + 1, y + 6, 4, 1, '#c08a4c'); R(x + 7, y + 4, 4, 1, '#c08a4c'); R(x + 4, y + 5, 2, 1, '#2a1608'); R(x + 10, y + 3, 2, 1, '#2a1608'); }
  else if (n === 'med') { R(x + 1, y + 2, 10, 9, '#3a2408'); R(x + 2, y + 3, 8, 7, '#f0b030'); for (const [a, b] of [[3, 4], [6, 4], [4, 7], [7, 7]]) R(x + a, y + b, 2, 2, '#c88010'); R(x + 2, y + 3, 3, 1, '#ffe08a'); }
  else if (n === 'cips') { R(x + 2, y, 8, 12, '#0d0b10'); R(x + 3, y + 1, 6, 10, '#e03030'); R(x + 3, y + 4, 6, 4, '#ffd23f'); R(x + 5, y + 5, 2, 2, '#e03030'); R(x + 3, y + 1, 6, 1, '#ff8a7a'); }
}

// ---------------------------------------------------------------------
//  Životinje
// ---------------------------------------------------------------------
function goose(x, y, face, t, o = {}) {
  x = Math.round(x); y = Math.round(y);
  ell(x, y, 7, 2, 'rgba(0,0,0,0.28)');
  const wob = o.moving ? (Math.sin(t * 16) > 0 ? 1 : 0) : 0;
  const pk = o.peck;
  const P = [[-7, -9 + wob, 12, 6, '#fafafa'], [-9, -10 + wob, 3, 3, '#fafafa']];
  if (pk) P.push([3, -11, 3, 4, '#fafafa'], [4, -14, 5, 4, '#fafafa']);
  else P.push([2, -16, 3, 8, '#fafafa'], [2, -19, 5, 4, '#fafafa']);
  const F = face < 0 ? (p => [-(p[0] + p[2]), p[1], p[2], p[3], p[4]]) : (p => p);
  const lc = '#16121a';
  // noge
  const l1 = wob ? 0 : 1;
  for (const p0 of [[-2, -3 + l1, 1, 3 - l1, '#f08a24'], [1, -3, 1, 3, '#f08a24'], [-3, -1 + 0, 3, 1, '#f08a24'], [1, -1, 3, 1, '#f08a24']]) { const p = F(p0); R(x + p[0], y + p[1], p[2], p[3], p[4]); }
  g.fillStyle = o.flash ? '#ff4040' : lc;
  for (const p0 of P) { const p = F(p0); g.fillRect(x + p[0] - 1, y + p[1] - 1, p[2] + 2, p[3] + 2); }
  for (const p0 of P) { const p = F(p0); g.fillStyle = o.flash ? '#ffd0d0' : p[4]; g.fillRect(x + p[0], y + p[1], p[2], p[3]); }
  const D = [[-4, -7 + wob, 7, 3, '#d4d4dc'], [-4, -7 + wob, 7, 1, '#e8e8ee']];
  if (pk) D.push([9, -13, 3, 2, '#f08a24'], [7, -13, 1, 1, o.angry ? '#e01010' : '#111']);
  else D.push([7, -18, 3, 2, '#f08a24'], [5, -18, 1, 1, o.angry ? '#e01010' : '#111']);
  for (const p0 of D) { const p = F(p0); R(x + p[0], y + p[1], p[2], p[3], p[4]); }
}
function chicken(x, y, face, t, moving) {
  x = Math.round(x); y = Math.round(y);
  const b = moving && Math.sin(t * 18) > 0 ? 1 : 0;
  ell(x, y + 1, 4, 1, 'rgba(0,0,0,0.25)');
  const F = face < 0 ? (p => [-(p[0] + p[2]), p[1], p[2], p[3], p[4]]) : (p => p);
  const P = [[-3, -6 + b, 7, 5, '#fafafa'], [2, -8 + b, 3, 3, '#fafafa']];
  g.fillStyle = '#1a1a1a';
  for (const p0 of P) { const p = F(p0); g.fillRect(x + p[0] - 1, y + p[1] - 1, p[2] + 2, p[3] + 2); }
  for (const p0 of P) { const p = F(p0); R(x + p[0], y + p[1], p[2], p[3], p[4]); }
  for (const p0 of [[2, -10 + b, 2, 2, '#e33'], [5, -7 + b, 1, 1, '#fa0'], [3, -7 + b, 1, 1, '#000'], [-2, -4 + b, 4, 2, '#e0e0e0'], [-1, -1, 1, 1, '#fa0'], [1, -1, 1, 1, '#fa0']]) { const p = F(p0); R(x + p[0], y + p[1], p[2], p[3], p[4]); }
}
function cat(x, y, t) {
  x = Math.round(x); y = Math.round(y);
  ell(x, y + 1, 8, 2, 'rgba(0,0,0,0.25)');
  R(x - 8, y - 7, 16, 8, '#1a120c'); R(x - 7, y - 6, 14, 6, '#e8943a'); R(x - 7, y - 6, 14, 1, '#f4b060');
  R(x - 3, y - 6, 1, 5, '#c06a20'); R(x + 1, y - 6, 1, 5, '#c06a20');
  R(x + 4, y - 11, 7, 7, '#1a120c'); R(x + 5, y - 10, 5, 5, '#e8943a'); R(x + 5, y - 12, 2, 2, '#1a120c'); R(x + 8, y - 12, 2, 2, '#1a120c');
  R(x + 6, y - 8, 1, 1, '#1a120c'); R(x + 8, y - 8, 1, 1, '#1a120c');
  R(x - 10, y - 4 + Math.round(Math.sin(t * 2)), 3, 2, '#e8943a');
}

// ---------------------------------------------------------------------
//  Objekti u selu
// ---------------------------------------------------------------------
function house(x, y, w, o = {}) {
  const rh = o.rh || 20, wh = o.wh || 22, night = o.night;
  R(x + 2, y + rh + wh + 1, w + 2, 3, 'rgba(0,0,0,0.25)');
  R(x - 1, y + rh - 1, w + 2, wh + 2, '#1c1418');
  R(x, y + rh, w, wh, o.wall || '#eadfc4');
  R(x, y + rh, w, 3, 'rgba(0,0,0,0.18)');
  R(x, y + rh + wh - 2, w, 2, o.base || '#b8a888');
  srand(x * 3 + y);
  for (let i = 0; i < w / 6; i++) R(x + 2 + Math.floor(rnd() * (w - 4)), y + rh + 4 + Math.floor(rnd() * (wh - 8)), 2, 1, 'rgba(0,0,0,0.06)');
  R(x - 3, y - 1, w + 6, rh + 2, '#1c1418');
  const rc = o.roof || '#b5442f', rd = o.roofDk || '#8e3324';
  R(x - 2, y, w + 4, rh, rc);
  for (let yy = y + 3, k = 0; yy < y + rh; yy += 4, k++) { R(x - 2, yy, w + 4, 1, rd); for (let xx = x - 2 + (k % 2) * 3; xx < x + w + 2; xx += 6) R(xx, yy - 3, 1, 3, rd); }
  R(x - 2, y, w + 4, 1, 'rgba(255,255,255,0.25)');
  if (o.chimney != null) { const cx = x + o.chimney; R(cx - 1, y - 9, 9, 12, '#1c1418'); R(cx, y - 8, 7, 11, '#a85a40'); R(cx, y - 8, 7, 2, '#5a4a4a'); R(cx + 2, y - 5, 1, 1, '#7a3a2a'); }
  (o.windows || []).forEach(wx => {
    const X = x + wx, Y = y + rh + 5;
    R(X - 1, Y - 1, 10, 9, '#2a1a10'); R(X, Y, 8, 7, night ? '#ffd66b' : '#9fd3ea'); R(X + 4, Y, 1, 7, '#2a1a10'); R(X, Y + 3, 8, 1, '#2a1a10');
    if (!night) R(X + 1, Y + 1, 2, 1, '#e8f8ff');
    R(X - 2, Y + 7, 12, 2, '#6b3f20'); R(X - 1, Y + 6, 2, 1, '#e04a4a'); R(X + 6, Y + 6, 2, 1, '#e04a4a');
  });
  if (o.door != null) {
    const dx = x + o.door, dy = y + rh + wh - 15;
    R(dx - 1, dy - 1, 11, 16, '#2a1a10'); R(dx, dy, 9, 15, o.doorC || '#7a4a28'); R(dx + 2, dy + 2, 5, 4, 'rgba(0,0,0,0.15)'); R(dx + 2, dy + 8, 5, 4, 'rgba(0,0,0,0.15)'); R(dx + 7, dy + 8, 1, 1, '#ffd23f');
    R(dx - 2, dy + 15, 13, 2, '#8a8a8a');
  }
  if (o.sign) {
    const tw0 = tw(o.sign), bw = tw0 + 8, sx = x + Math.floor(w / 2 - bw / 2), sy = y + rh - 7;
    R(sx - 1, sy - 1, bw + 2, 12, '#1a0f0a'); R(sx, sy, bw, 10, o.signC || '#6b3f20'); R(sx, sy, bw, 1, 'rgba(255,255,255,0.2)');
    glyphs(o.sign, sx + 4, sy + 3, o.signT || '#ffd23f', 1);
  }
  if (o.awning) {
    const ay = y + rh + 2;
    for (let i = 0; i < w; i += 8) { R(x + i, ay, 8, 6, (i / 8) % 2 ? '#f4f4f4' : '#d43a3a'); }
    R(x, ay + 6, w, 1, '#1a0f0a');
  }
}
function treeArt(x, y, kind = 0) {
  ell(x + 2, y + 1, 11, 3, 'rgba(0,0,0,0.28)');
  R(x - 3, y - 10, 6, 11, '#1f1410'); R(x - 2, y - 10, 4, 10, '#7a4f2c'); R(x - 2, y - 10, 1, 10, '#94643a');
  if (kind === 2) { // bor
    for (let i = 0; i < 4; i++) { const w = 13 - i * 3, yy = y - 12 - i * 8; R(x - w - 1, yy - 7, w * 2 + 2, 9, '#12301a'); R(x - w, yy - 6, w * 2, 7, '#2a6a3a'); R(x - w, yy - 6, w, 2, '#3a8a4a'); }
    return;
  }
  const dk = kind === 1 ? '#244a18' : '#1c3d18', md = kind === 1 ? '#4a8a2a' : '#3b8530', lt = kind === 1 ? '#6aa83a' : '#4f9e3f';
  blob(x, y - 20, 13, dk); blob(x, y - 20, 12, md); blob(x - 3, y - 23, 8, lt); blob(x - 5, y - 26, 4, '#7ccc60');
  srand(x * 7 + y); for (let i = 0; i < 16; i++) R(x - 10 + Math.floor(rnd() * 20), y - 31 + Math.floor(rnd() * 20), 1, 1, '#2d6b25');
  if (kind === 1) for (let i = 0; i < 9; i++) { const fx = x - 9 + Math.floor(rnd() * 18), fy = y - 30 + Math.floor(rnd() * 18); R(fx, fy, 2, 2, '#5a2a8a'); R(fx, fy, 1, 1, '#8a5ac0'); }
}
function bushArt(x, y) { ell(x, y + 1, 8, 2, 'rgba(0,0,0,0.25)'); blob(x, y - 4, 6, '#1c3d18'); blob(x, y - 4, 5, '#3b8530'); blob(x - 2, y - 6, 2, '#6dbd55'); }
function fenceH(x, y, w) { R(x, y - 6, w, 4, '#1f1410'); R(x, y - 5, w, 2, '#a8743c'); for (let i = x; i <= x + w - 2; i += 8) { R(i - 1, y - 10, 4, 11, '#1f1410'); R(i, y - 9, 2, 9, '#c48a52'); R(i, y - 9, 2, 1, '#e0aa70'); } }
function fenceV(x, y, h) { R(x - 1, y - 10, 4, h + 11, '#1f1410'); R(x, y - 9, 2, h + 9, '#a8743c'); for (let i = y; i <= y + h; i += 10) { R(x - 2, i - 9, 6, 3, '#1f1410'); R(x - 1, i - 8, 4, 1, '#e0aa70'); } }
function benchArt(x, y) { R(x, y - 6, 22, 5, '#1f1410'); R(x + 1, y - 5, 20, 3, '#a8743c'); R(x + 1, y - 5, 20, 1, '#c89a62'); R(x + 2, y - 1, 2, 3, '#1f1410'); R(x + 18, y - 1, 2, 3, '#1f1410'); R(x, y - 12, 22, 5, '#1f1410'); R(x + 1, y - 11, 20, 3, '#94643a'); }
function lampArt(x, y) { ell(x + 1, y + 1, 4, 1, 'rgba(0,0,0,0.3)'); R(x - 1, y - 38, 4, 39, '#0f0f14'); R(x, y - 37, 2, 37, '#4a4a56'); R(x, y - 38, 10, 3, '#0f0f14'); R(x + 7, y - 36, 6, 3, '#0f0f14'); R(x + 8, y - 35, 4, 2, '#fff2b0'); }
function signArt(x, y, l1, l2, c = '#2a7a48') {
  const w = Math.max(tw(l1), l2 ? tw(l2) : 0) + 6, h = l2 ? 16 : 10;
  R(x - 1, y - 22, 3, 23, '#1a1a1a'); R(x, y - 22, 1, 22, '#8a8a8a');
  const bx = x - Math.floor(w / 2), by = y - 24 - h;
  R(bx - 1, by - 1, w + 2, h + 2, '#0d0b10'); R(bx, by, w, h, c); R(bx, by, w, 1, 'rgba(255,255,255,0.25)');
  glyphs(l1, bx + 3, by + 3, '#ffffff', 1); if (l2) glyphs(l2, bx + 3, by + 9, '#ffffff', 1);
}
function townSign(x, y, name) {
  const w = tw(name) + 8;
  R(x - 8, y - 20, 3, 21, '#1a1a1a'); R(x + w - 13, y - 20, 3, 21, '#1a1a1a');
  R(x - 11, y - 32, w + 2, 14, '#0d0b10'); R(x - 10, y - 31, w, 12, '#f4f4f4'); R(x - 9, y - 30, w - 2, 10, '#1a3a8a'); R(x - 8, y - 29, w - 4, 8, '#f4f4f4');
  glyphs(name, x - 6, y - 27, '#1a3a8a', 1);
}
function wellArt(x, y) {
  ell(x, y + 2, 14, 4, 'rgba(0,0,0,0.3)');
  ell(x, y - 4, 12, 7, '#1a1a1e'); ell(x, y - 4, 11, 6, '#8a8a96'); ell(x, y - 5, 8, 4, '#1a2a4a'); ell(x, y - 5, 6, 3, '#2a4a7a');
  for (let i = -10; i < 11; i += 4) R(x + i, y - 3 + Math.round(Math.abs(i) / 4), 3, 1, '#6a6a76');
  R(x - 12, y - 26, 3, 22, '#1f1410'); R(x + 9, y - 26, 3, 22, '#1f1410'); R(x - 11, y - 25, 1, 20, '#a8743c'); R(x + 10, y - 25, 1, 20, '#a8743c');
  R(x - 15, y - 32, 30, 8, '#1c1418'); R(x - 14, y - 31, 28, 6, '#b5442f'); R(x - 14, y - 28, 28, 1, '#8e3324');
  R(x - 1, y - 24, 1, 12, '#cfcfcf'); R(x - 3, y - 13, 5, 4, '#5a3418');
}
function tezgaArt(x, y) { // x = levi ugao, y = dno
  ell(x + 22, y + 2, 24, 3, 'rgba(0,0,0,0.3)');
  R(x - 1, y - 14, 46, 15, '#1f1410'); R(x, y - 13, 44, 5, '#c89a62'); R(x, y - 8, 44, 8, '#8a5a30'); R(x, y - 8, 44, 1, '#5a3418');
  icon('burek', x + 3, y - 19); icon('kafa', x + 17, y - 19); icon('rosa', x + 30, y - 20);
  R(x - 3, y - 40, 3, 30, '#1f1410'); R(x + 44, y - 40, 3, 30, '#1f1410');
  for (let i = 0; i < 48; i += 8) R(x - 2 + i, y - 44, 8, 7, (i / 8) % 2 ? '#f4f4f4' : '#2f64d6');
  R(x - 2, y - 37, 48, 1, '#1a0f0a'); R(x - 2, y - 45, 48, 1, '#1a0f0a');
}
function gardenTable(x, y) {
  ell(x, y + 2, 12, 3, 'rgba(0,0,0,0.3)');
  R(x - 9, y - 9, 18, 8, '#1f1410'); R(x - 8, y - 8, 16, 4, '#c89a62'); R(x - 8, y - 4, 16, 3, '#8a5a30');
  R(x - 1, y - 30, 2, 22, '#1f1410');
  ell(x, y - 30, 15, 5, '#1f1410'); ell(x, y - 30, 14, 4, '#e8443a'); R(x - 14, y - 30, 28, 1, '#f4f4f4'); R(x - 8, y - 33, 4, 1, '#ff8a7a');
}
function boatArt(x, y) {
  R(x - 14, y - 6, 28, 10, '#1a0f0a'); R(x - 13, y - 5, 26, 8, '#8a4a2a'); R(x - 11, y - 4, 22, 5, '#5a3418'); R(x - 13, y - 5, 26, 1, '#b07a4a');
  R(x - 2, y - 4, 4, 5, '#8a4a2a'); R(x + 14, y - 2, 6, 1, '#d8c8a0');
}
function rockArt(x, y) { ell(x, y + 1, 6, 2, 'rgba(0,0,0,0.25)'); blob(x, y - 3, 5, '#1a1a1e'); blob(x, y - 3, 4, '#8a8a96'); R(x - 3, y - 6, 3, 1, '#b4b4c0'); }
function reedsArt(x, y) { for (let i = 0; i < 4; i++) { const xx = x + i * 2 - 3, hh = 8 + (i % 2) * 3; R(xx, y - hh, 1, hh, '#2f5a22'); R(xx + 1, y - hh + 2, 1, hh - 2, '#3f7a2e'); if (i % 2 === 0) R(xx, y - hh - 3, 2, 4, '#6a3a1a'); } }
function flowersArt(x, y, w, h, s) {
  R(x, y, w, h, '#7a5a34'); R(x, y, w, 1, '#5a4024');
  srand(s); for (let i = 0; i < w * h / 10; i++) { const fx = x + 1 + Math.floor(rnd() * (w - 2)), fy = y + 1 + Math.floor(rnd() * (h - 2)); R(fx, fy, 1, 1, '#3f7a2e'); R(fx, fy - 1, 1, 1, ['#e84a6a', '#ffd23f', '#ffffff', '#9a5ae0', '#f08a24'][Math.floor(rnd() * 5)]); }
}
function vegArt(x, y, w, h) { R(x, y, w, h, '#6a4a2a'); for (let yy = y + 3; yy < y + h; yy += 6) { R(x, yy, w, 1, '#4a3018'); for (let xx = x + 3; xx < x + w - 2; xx += 6) { R(xx, yy - 3, 3, 3, '#3f9a3a'); R(xx + 1, yy - 4, 1, 1, '#6ad05a'); } } }

// ---------------------------------------------------------------------
//  Nameštaj u kućama
// ---------------------------------------------------------------------
function bedArt(x, y) { // gornji levi ugao, 32x40
  R(x - 1, y - 1, 34, 42, '#1a0f0a'); R(x, y, 32, 40, '#7a4a28'); R(x, y, 32, 4, '#94643a');
  R(x + 3, y + 5, 26, 8, '#f4f4f4'); R(x + 3, y + 11, 26, 2, '#d8d8e0');
  R(x + 2, y + 14, 28, 24, '#c0392b'); for (let i = 0; i < 28; i += 6) R(x + 2 + i, y + 14, 3, 24, '#d8584a');
  R(x + 2, y + 14, 28, 2, '#f4f4f4');
}
function wardrobeArt(x, y) { R(x - 1, y - 1, 26, 30, '#1a0f0a'); R(x, y, 24, 28, '#6b3f20'); R(x, y, 24, 3, '#8a5a34'); R(x + 11, y + 3, 1, 25, '#3a2010'); R(x + 9, y + 13, 1, 3, '#ffd23f'); R(x + 13, y + 13, 1, 3, '#ffd23f'); R(x + 2, y + 25, 20, 3, '#4a2a12'); }
function fridgeArt(x, y) { R(x - 1, y - 1, 18, 32, '#1a1a22'); R(x, y, 16, 30, '#eef0f4'); R(x, y + 11, 16, 1, '#9a9aa6'); R(x + 12, y + 4, 2, 5, '#9a9aa6'); R(x + 12, y + 14, 2, 8, '#9a9aa6'); R(x + 2, y + 15, 5, 4, '#ffd23f'); R(x + 3, y + 16, 3, 2, '#e04a4a'); R(x, y, 16, 2, '#ffffff'); }
function stoveArt(x, y) { R(x - 1, y - 1, 24, 20, '#1a1a22'); R(x, y, 22, 18, '#e8e4dc'); R(x, y, 22, 6, '#3a3a44'); blob(x + 6, y + 3, 2, '#1a1a1a'); blob(x + 16, y + 3, 2, '#1a1a1a'); R(x + 3, y + 9, 16, 7, '#1a1a22'); R(x + 4, y + 10, 14, 5, '#4a3a30'); }
function tableArt(x, y, w = 34, h = 14) {
  ell(x + w / 2, y + h + 3, w / 2 + 2, 3, 'rgba(0,0,0,0.3)');
  R(x - 1, y - 1, w + 2, h + 2, '#1f1410'); R(x, y, w, h - 4, '#a36d3e'); R(x, y + h - 4, w, 4, '#74462a'); R(x + 1, y + 1, w - 2, 1, '#c89258');
  R(x + 2, y + h + 1, 2, 3, '#2a1a10'); R(x + w - 4, y + h + 1, 2, 3, '#2a1a10');
}
function chairArt(x, y) { R(x - 1, y - 8, 10, 15, '#1f1410'); R(x, y, 8, 3, '#a36d3e'); R(x, y - 7, 8, 7, '#8a5a30'); R(x, y - 7, 8, 1, '#c89258'); R(x, y + 3, 1, 3, '#2a1a10'); R(x + 7, y + 3, 1, 3, '#2a1a10'); }
function tvArt(x, y) {
  R(x - 1, y + 13, 26, 12, '#1a0f0a'); R(x, y + 14, 24, 10, '#6b3f20');
  R(x + 1, y - 1, 22, 16, '#0d0b10'); R(x + 2, y, 20, 14, '#3a3a44'); R(x + 3, y + 1, 14, 11, '#4a8ab0'); R(x + 3, y + 1, 14, 2, '#7ab8e0'); R(x + 18, y + 3, 2, 2, '#c33'); R(x + 18, y + 7, 2, 2, '#888');
  R(x + 8, y - 6, 1, 5, '#888'); R(x + 14, y - 6, 1, 5, '#888');
}
function rugArt(x, y, w, h) { R(x, y, w, h, '#5a1a1a'); R(x + 2, y + 2, w - 4, h - 4, '#a83a2a'); R(x + 5, y + 5, w - 10, h - 10, '#c8a040'); R(x + 7, y + 7, w - 14, h - 14, '#a83a2a'); for (let i = x + 4; i < x + w - 4; i += 4) { R(i, y - 2, 1, 2, '#e0d0a0'); R(i, y + h, 1, 2, '#e0d0a0'); } }
function plantArt(x, y) { R(x - 4, y - 7, 9, 8, '#1a0f0a'); R(x - 3, y - 6, 7, 6, '#b05a30'); blob(x, y - 12, 5, '#1c3d18'); blob(x, y - 12, 4, '#3b8530'); R(x - 2, y - 15, 2, 2, '#6dbd55'); }
function counterArt(x, y, w) {
  R(x - 1, y - 1, w + 2, 24, '#1a0f0a'); R(x, y, w, 8, '#b07a46'); R(x, y, w, 1, '#d09a62');
  R(x, y + 8, w, 14, '#6e4325'); for (let i = x + 4; i < x + w - 18; i += 22) R(i, y + 10, 18, 10, '#5e381e');
}
function barrelArt(x, y) { ell(x, y + 1, 7, 2, 'rgba(0,0,0,0.3)'); R(x - 7, y - 15, 14, 16, '#1a0f0a'); R(x - 6, y - 14, 12, 14, '#8a5a30'); R(x - 6, y - 11, 12, 1, '#3a3a44'); R(x - 6, y - 4, 12, 1, '#3a3a44'); ell(x, y - 14, 6, 2, '#6e4325'); }
