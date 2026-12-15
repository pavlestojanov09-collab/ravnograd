'use strict';
// =====================================================================
//  GRAFIKA: pekara iznutra, životinje, bicikl, humke, kućni brojevi,
//  ikonice novih predmeta. Sve se crta kodom.
// =====================================================================

// plava tablica sa kućnim brojem (cx = sredina, y = vrh)
function tablica(cx, y, broj) {
  const s = String(broj), w = tw(s) + 4, x = Math.round(cx - w / 2);
  R(x - 1, y - 1, w + 2, 9, OBRUB); R(x, y, w, 7, '#2a5ab8'); R(x, y, w, 1, '#5a8ae0');
  glyphs(s, x + 2, y + 1, '#ffffff', 1);
}

// ---------------------------------------------------------------------
//  Pekara iznutra
// ---------------------------------------------------------------------
function policeArt(x, y, w) {   // police sa hlebom na zidu
  for (const yy of [y + 10, y + 26]) {
    R(x, yy, w, 3, '#5a3418'); R(x, yy, w, 1, '#8a5a30');
    for (let k = x + 3; k < x + w - 8; k += 11) {
      const v = Math.floor(hrand(k, yy) * 3);
      if (v === 0) { ell(k + 4, yy - 3, 5, 3, '#5a2e10'); ell(k + 4, yy - 3, 4, 2, '#d0903e'); R(k + 2, yy - 4, 4, 1, '#f0c070'); }
      else if (v === 1) { blob(k + 4, yy - 4, 4, '#5a2e10'); blob(k + 4, yy - 4, 3, '#c07a30'); R(k + 2, yy - 6, 2, 1, '#f0c070'); }
      else { R(k, yy - 5, 9, 5, '#5a2e10'); R(k + 1, yy - 4, 7, 3, '#e0a850'); R(k + 2, yy - 4, 1, 3, '#b07028'); R(k + 5, yy - 4, 1, 3, '#b07028'); }
    }
  }
  // tabla sa cenama
  R(x + w + 8, y + 2, 34, 22, '#3a2a1a'); R(x + w + 9, y + 3, 32, 20, '#2a3a2a');
  glyphs('HLEB', x + w + 12, y + 6, '#f4f4f4', 1); glyphs('KIFLA', x + w + 12, y + 14, '#f4f4f4', 1);
}
function pultArt(x, y, w) {     // vitrina: x levi rub, y dno
  R(x - 1, y - 26, w + 2, 27, OBRUB);
  R(x, y - 12, w, 12, '#8a5a34'); R(x, y - 12, w, 1, '#b07a4a'); for (let k = x + 6; k < x + w; k += 16) R(k, y - 10, 1, 9, '#6e4425');
  R(x, y - 25, w, 13, '#bfe6f4'); R(x, y - 25, w, 1, '#ffffff');
  for (let k = x + 4; k < x + w - 8; k += 12) { ell(k + 4, y - 15, 5, 2, '#5a2e10'); ell(k + 4, y - 16, 4, 2, k % 24 < 12 ? '#e0a850' : '#c8803a'); }
  R(x + 2, y - 24, 3, 8, 'rgba(255,255,255,0.6)');
  // kasa
  R(x + w - 18, y - 34, 14, 9, OBRUB); R(x + w - 17, y - 33, 12, 7, '#4a4a54'); R(x + w - 15, y - 32, 8, 2, '#7fe08a');
}
function pecArt(cx, y) {        // krušna peć od cigle sa vatrom
  R(cx - 30, y - 30, 60, 31, OBRUB); R(cx - 29, y - 29, 58, 29, '#a85a40');
  for (let yy = y - 26; yy < y; yy += 5) for (let k = cx - 29 + ((yy / 5) % 2) * 5; k < cx + 29; k += 10) R(k, yy, 1, 5, '#7a3a28');
  for (let yy = y - 29; yy < y; yy += 5) R(cx - 29, yy, 58, 1, '#7a3a28');
  blob(cx, y - 34, 24, OBRUB); blob(cx, y - 34, 23, '#b8664a'); R(cx - 23, y - 34, 46, 5, '#b8664a');
  blob(cx - 8, y - 44, 6, '#cc7a5a');
  R(cx - 3, y - 64, 8, 10, OBRUB); R(cx - 2, y - 63, 6, 9, '#5a5a64');
  // otvor sa vatrom
  blob(cx, y - 16, 11, OBRUB); R(cx - 11, y - 16, 23, 12, OBRUB);
  blob(cx, y - 16, 10, '#2a1008'); R(cx - 10, y - 16, 21, 11, '#2a1008');
  R(cx - 8, y - 9, 17, 4, '#ff7a1a'); R(cx - 6, y - 12, 4, 4, '#ffb030'); R(cx + 1, y - 13, 4, 5, '#ffd23f'); R(cx - 2, y - 10, 3, 2, '#fff0a0');
  R(cx - 14, y - 4, 29, 3, '#5a3418');
}
function stoTestoArt(x, y) {    // sto za mešenje: x levi rub, y dno
  R(x + 2, y - 2, 64, 3, 'rgba(0,0,0,0.25)');
  R(x - 1, y - 23, 66, 16, OBRUB); R(x, y - 22, 64, 14, '#c8965a'); R(x, y - 22, 64, 2, '#e0b47a');
  for (let k = x + 5; k < x + 64; k += 12) R(k, y - 20, 1, 12, '#a8763e');
  R(x + 2, y - 8, 4, 8, OBRUB); R(x + 58, y - 8, 4, 8, OBRUB); R(x + 3, y - 8, 2, 8, '#8a5a30'); R(x + 59, y - 8, 2, 8, '#8a5a30');
  // brašno po stolu
  for (let i = 0; i < 14; i++) R(x + 6 + Math.floor(hrand(i, 3) * 50), y - 20 + Math.floor(hrand(i, 4) * 10), 2, 1, '#fff8ec');
  // činija sa testom
  ell(x + 22, y - 18, 12, 5, OBRUB); ell(x + 22, y - 19, 11, 4, '#e8e4dc'); ell(x + 22, y - 21, 8, 3, '#f4e4c0'); ell(x + 20, y - 22, 3, 1, '#fff4dc');
  // oklagija
  R(x + 40, y - 17, 18, 3, OBRUB); R(x + 41, y - 16, 16, 1, '#d8a868'); R(x + 37, y - 16, 3, 1, '#8a5a30'); R(x + 58, y - 16, 3, 1, '#8a5a30');
}
function vrecaArt(cx, y) {
  ell(cx, y, 8, 2, 'rgba(0,0,0,0.25)');
  R(cx - 8, y - 15, 16, 15, OBRUB); R(cx - 7, y - 14, 14, 13, '#efe6d2'); R(cx - 5, y - 18, 10, 4, OBRUB); R(cx - 4, y - 17, 8, 3, '#e0d4bc');
  R(cx - 4, y - 9, 8, 4, '#c8a020'); glyphs('B', cx - 1, y - 9, '#5a3418', 1);
}

// ---------------------------------------------------------------------
//  Humka zemlje (kopa se za crve)
// ---------------------------------------------------------------------
function humkaArt(x, y, iskopana) {
  if (iskopana) {
    ell(x, y - 2, 9, 4, '#5a3a1e'); ell(x, y - 2, 6, 3, '#2a1a0c'); ell(x - 9, y - 1, 3, 2, '#7a5230'); ell(x + 9, y - 2, 3, 2, '#7a5230');
    return;
  }
  ell(x, y, 9, 2, 'rgba(0,0,0,0.25)');
  ell(x, y - 3, 9, 5, '#3a2410'); ell(x, y - 3, 8, 4, '#7a5230'); ell(x - 2, y - 5, 4, 2, '#9a6a40');
  R(x - 6, y - 7, 1, 3, '#3f8a34'); R(x + 5, y - 6, 1, 2, '#3f8a34'); R(x + 1, y - 8, 1, 2, '#4f9e3f');
}

// ---------------------------------------------------------------------
//  Bicikl (crta se pre lika; lik sedi malo više)
// ---------------------------------------------------------------------
function biciklArt(x, y, dir, t, vozi) {
  x = Math.round(x); y = Math.round(y);
  const ram = '#d43a3a', crn = '#1a1a1e';
  ell(x, y + 1, 11, 2, 'rgba(0,0,0,0.28)');
  if (dir === 'left' || dir === 'right') {
    const s = dir === 'left' ? -1 : 1, rot = vozi ? t * 12 : 0;
    for (const wx of [x - 8 * s, x + 8 * s]) {
      for (let a = 0; a < 6.28; a += 0.3) R(wx + Math.cos(a) * 5, y - 5 + Math.sin(a) * 5, 1, 1, crn);
      for (let k = 0; k < 2; k++) { const a = rot + k * 1.57; line(wx - Math.cos(a) * 4, y - 5 - Math.sin(a) * 4, wx + Math.cos(a) * 4, y - 5 + Math.sin(a) * 4, '#9a9aa6'); }
      R(wx, y - 5, 1, 1, crn);
    }
    line(x - 8 * s, y - 5, x - 1 * s, y - 11, ram); line(x - 1 * s, y - 11, x + 6 * s, y - 11, ram); line(x + 6 * s, y - 11, x + 8 * s, y - 5, ram); line(x - 8 * s, y - 5, x + 1 * s, y - 5, ram); line(x + 1 * s, y - 5, x - 1 * s, y - 11, ram);
    R(x - 3 * s - 2, y - 13, 5, 2, crn);                  // sedište
    line(x + 6 * s, y - 11, x + 7 * s, y - 15, crn); R(x + 6 * s - 2, y - 16, 5, 1, crn);   // volan
  } else {
    // spreda ili otpozadi: vidi se jedan točak i volan
    R(x - 1, y - 11, 3, 11, crn); R(x, y - 10, 1, 9, '#5a5a64');
    R(x - 1, y - 14, 3, 4, ram);
    R(x - 7, y - 15, 15, 2, crn); R(x - 8, y - 16, 3, 3, '#3a3a44'); R(x + 6, y - 16, 3, 3, '#3a3a44');
    if (dir === 'down') { R(x - 1, y - 13, 3, 2, '#ffe07a'); }
    else R(x - 1, y - 4, 3, 2, '#e04a4a');
  }
}

// ---------------------------------------------------------------------
//  Životinje
// ---------------------------------------------------------------------
function golubArt(x, y, face, t, o = {}) {   // o = { z (visina leta), peck }
  x = Math.round(x); y = Math.round(y);
  const z = Math.round(o.z || 0), f = face < 0 ? -1 : 1, by = y - z;
  ell(x, y, 4, 1, 'rgba(0,0,0,' + (z > 0 ? 0.15 : 0.25) + ')');
  const P = (dx, dy, w, h, c) => R(f > 0 ? x + dx : x - dx - w + 1, by + dy, w, h, c);
  if (z > 0) {
    const kr = Math.sin(t * 30) > 0;
    P(-4, -5, 8, 4, '#2a2a34'); P(-3, -4, 6, 2, '#9a9aa8');
    if (kr) { P(-3, -9, 5, 4, '#2a2a34'); P(-2, -8, 3, 3, '#b8b8c4'); } else { P(-3, -2, 5, 3, '#2a2a34'); P(-2, -2, 3, 2, '#b8b8c4'); }
    P(3, -6, 3, 3, '#2a2a34'); P(4, -5, 1, 1, '#5a8a6a');
    return;
  }
  const pk = o.peck && Math.sin(t * 14) > 0 ? 2 : 0;
  P(-4, -5, 8, 4, '#2a2a34'); P(-3, -4, 6, 3, '#9a9aa8'); P(-3, -4, 6, 1, '#b8b8c4'); P(-5, -4, 2, 2, '#2a2a34');
  P(2, -8 + pk, 4, 4, '#2a2a34'); P(3, -7 + pk, 2, 2, '#8a8a98'); P(2, -5 + pk, 2, 1, '#5a9a7a'); P(5, -6 + pk, 2, 1, '#e8a070'); P(4, -7 + pk, 1, 1, '#e04a2a');
  P(-1, -1, 1, 1, '#e06a5a'); P(1, -1, 1, 1, '#e06a5a');
}
function patkaArt(x, y, face, t) {
  x = Math.round(x); y = Math.round(y + Math.sin(t * 2) * 0.6);
  const f = face < 0 ? -1 : 1, P = (dx, dy, w, h, c) => R(f > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, c);
  g.globalAlpha = 0.5; ell(x, y, 9, 2, '#cfeaff'); g.globalAlpha = 1;
  P(-7, -5, 12, 5, '#1a1410'); P(-6, -4, 10, 4, '#8a6a4a'); P(-6, -4, 10, 1, '#a8866a'); P(-8, -5, 2, 2, '#1a1410'); P(-3, -3, 5, 1, '#3a5aa8');
  P(2, -10, 5, 6, '#1a1410'); P(3, -9, 3, 3, '#2a7a4a'); P(3, -6, 3, 1, '#ffffff'); P(6, -8, 3, 2, '#f0b020'); P(4, -9, 1, 1, '#000');
}
function pasArt(x, y, face, t, moving) {
  x = Math.round(x); y = Math.round(y);
  const f = face < 0 ? -1 : 1, P = (dx, dy, w, h, c) => R(f > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, c);
  const b = moving && Math.sin(t * 16) > 0 ? 1 : 0, rep = Math.sin(t * (moving ? 18 : 8)) > 0 ? 1 : 0;
  ell(x, y + 1, 9, 2, 'rgba(0,0,0,0.25)');
  const C = '#d8a850', D = '#a87a30', L = '#1a120c';
  // noge
  P(-6, -4 + b, 3, 4 - b, L); P(3, -4, 3, 4, L); P(-5, -3 + b, 1, 3 - b, C); P(4, -3, 1, 3, C);
  if (moving) { P(-3, -4, 3, 4 - b, L); P(0, -4 + b, 3, 4 - b, L); }
  // telo
  P(-8, -10 + b, 15, 7, L); P(-7, -9 + b, 13, 5, C); P(-7, -9 + b, 13, 1, '#f0c878'); P(-4, -5 + b, 8, 1, D);
  // rep
  P(-11, -12 + b - rep, 4, 2, L); P(-10, -12 + b - rep, 3, 1, C);
  // glava
  P(4, -15 + b, 8, 8, L); P(5, -14 + b, 6, 6, C); P(10, -11 + b, 3, 3, L); P(11, -11 + b, 1, 1, '#1a1a1a');
  P(4, -16 + b, 3, 4, L); P(5, -15 + b, 1, 3, D);
  P(8, -12 + b, 1, 1, '#1a1a1a');
}
function kokoskaArt(x, y, face, t, moving) { chicken(x, y, face, t, moving); }
function macaArt(x, y, t, face) {
  if (face < 0) { g.save(); g.translate(Math.round(x) * 2, 0); g.scale(-1, 1); cat(x, y, t); g.restore(); }
  else cat(x, y, t);
}

// ---------------------------------------------------------------------
//  Ikonice novih predmeta (12x12)
// ---------------------------------------------------------------------
function ikona(n, x, y) {
  x = Math.round(x); y = Math.round(y);
  if (ikona2(n, x, y) || ikona3(n, x, y)) return;
  if (n === 'pita') { R(x, y + 4, 12, 7, '#5a2e10'); R(x + 1, y + 5, 10, 5, '#e8b060'); for (let k = 1; k < 11; k += 3) R(x + k, y + 5, 2, 1, '#c07a30'); R(x + 2, y + 7, 8, 1, '#a8483a'); R(x + 1, y + 10, 10, 1, '#c0c0c8'); }
  else if (n === 'kifla') { R(x + 1, y + 5, 10, 5, '#5a2e10'); R(x + 2, y + 6, 8, 3, '#e0a850'); R(x, y + 7, 2, 3, '#5a2e10'); R(x + 10, y + 7, 2, 3, '#5a2e10'); R(x + 4, y + 6, 1, 3, '#b07028'); R(x + 7, y + 6, 1, 3, '#b07028'); R(x + 3, y + 6, 2, 1, '#f8d898'); }
  else if (n === 'crvi') { R(x + 2, y + 4, 8, 8, '#3a2410'); R(x + 3, y + 5, 6, 6, '#6a4424'); R(x + 3, y + 3, 6, 2, '#a8a8b0'); R(x + 4, y + 6, 3, 1, '#f08a9a'); R(x + 6, y + 7, 1, 2, '#f08a9a'); R(x + 4, y + 9, 3, 1, '#e07a8a'); }
  else if (n === 'pismo') { R(x, y + 2, 12, 9, '#3a3a44'); R(x + 1, y + 3, 10, 7, '#f4f0e8'); line(x + 1, y + 3, x + 6, y + 7, '#a8a8b0'); line(x + 10, y + 3, x + 6, y + 7, '#a8a8b0'); R(x + 8, y + 4, 2, 2, '#e04a4a'); }
  else if (n === 'jabuke') { blob(x + 4, y + 7, 4, '#5a1010'); blob(x + 4, y + 7, 3, '#d83a3a'); blob(x + 8, y + 8, 4, '#5a1010'); blob(x + 8, y + 8, 3, '#e8503a'); R(x + 3, y + 5, 1, 1, '#ffb0a0'); R(x + 8, y + 3, 1, 2, '#5a3418'); R(x + 9, y + 3, 2, 1, '#3f9a3a'); }
  else if (n === 'kruske') { blob(x + 6, y + 8, 4, '#4a5a10'); blob(x + 6, y + 8, 3, '#c8d040'); blob(x + 6, y + 4, 2, '#4a5a10'); R(x + 5, y + 3, 2, 2, '#c8d040'); R(x + 6, y + 1, 1, 2, '#5a3418'); R(x + 4, y + 7, 1, 1, '#f0f0a0'); }
  else if (n === 'paradajz') { blob(x + 6, y + 7, 5, '#5a1010'); blob(x + 6, y + 7, 4, '#e03a2a'); R(x + 4, y + 2, 5, 2, '#2a7a2a'); R(x + 6, y + 1, 1, 2, '#2a7a2a'); R(x + 3, y + 5, 2, 1, '#ff9a8a'); }
  else if (n === 'paprika') { R(x + 3, y + 3, 6, 9, '#1a3a10'); R(x + 4, y + 4, 4, 7, '#3fa83a'); R(x + 5, y + 1, 2, 3, '#2a5a1a'); R(x + 4, y + 4, 1, 4, '#7fd86a'); }
  else if (n === 'sir') { R(x + 1, y + 4, 10, 7, '#5a4a10'); R(x + 2, y + 5, 8, 5, '#f8f0c8'); R(x + 2, y + 5, 8, 1, '#ffffff'); R(x + 4, y + 7, 1, 1, '#e0d8a8'); R(x + 7, y + 8, 1, 1, '#e0d8a8'); }
  else if (n === 'kajmak') { R(x + 2, y + 3, 8, 9, '#3a3a44'); R(x + 3, y + 4, 6, 7, '#f8f0d8'); R(x + 2, y + 2, 8, 2, '#d43a3a'); R(x + 4, y + 7, 4, 2, '#e8d8a8'); }
  else if (n === 'jaja') { R(x, y + 7, 12, 5, '#8a7a5a'); R(x + 1, y + 8, 10, 3, '#c8b890'); for (const k of [1, 5, 9]) { ell(x + k + 1, y + 6, 2, 3, '#5a4a3a'); ell(x + k + 1, y + 6, 1, 2, '#f4ead8'); } }
  else if (n === 'semenke') { R(x + 2, y + 1, 8, 11, '#3a2a10'); R(x + 3, y + 2, 6, 9, '#e8c040'); R(x + 3, y + 5, 6, 3, '#f4f4f4'); R(x + 4, y + 6, 1, 1, '#2a2a2a'); R(x + 6, y + 6, 1, 1, '#2a2a2a'); R(x + 5, y + 7, 1, 1, '#2a2a2a'); }
  else if (n === 'cokoladica') { R(x, y + 3, 12, 7, '#2a1408'); R(x + 1, y + 4, 10, 5, '#7a3a1a'); R(x + 5, y + 4, 6, 5, '#3a6ad0'); R(x + 6, y + 5, 4, 1, '#ffffff'); R(x + 2, y + 5, 2, 1, '#a85a2a'); }
  else if (n === 'sok') { R(x + 3, y, 6, 12, '#1a1a1e'); R(x + 4, y + 1, 4, 10, '#f0a020'); R(x + 4, y + 4, 4, 3, '#3a9a3a'); R(x + 5, y, 2, 1, '#e04a4a'); R(x + 4, y + 1, 1, 3, '#ffd88a'); }
  else if (n === 'som') { R(x, y + 3, 10, 6, '#1a1a1e'); R(x + 1, y + 4, 8, 4, '#5a5a4a'); R(x + 1, y + 4, 8, 1, '#7a7a6a'); R(x + 10, y + 2, 2, 8, '#1a1a1e'); R(x + 2, y + 8, 3, 2, '#1a1a1e'); R(x + 1, y + 5, 1, 1, '#ffd23f'); R(x - 1, y + 7, 3, 1, '#1a1a1e'); }
  else icon(n, x, y);
}

// ---------------------------------------------------------------------
//  Tvoja kuća iznutra
// ---------------------------------------------------------------------
function kucaZidArt() {
  // tapete sa šarom, slika i prozor
  for (let x = 16; x < 176; x += 8) for (let y = 18; y < 40; y += 8) R(x + 3, y + 2, 1, 1, '#d8c4a0');
  R(70, 18, 26, 20, '#5a3418'); R(72, 20, 22, 16, '#8fd0f0'); R(72, 30, 22, 6, '#5fb04a'); blob(88, 24, 3, '#fff3a0'); R(82, 20, 1, 16, '#5a3418');
  R(48, 20, 14, 12, '#3a2a1a'); R(49, 21, 12, 10, '#3ab0d0'); R(49, 27, 12, 4, '#e8d090'); blob(57, 23, 2, '#ffd23f');
  // tepih
  R(56, 66, 48, 30, '#7a2a2a'); R(58, 68, 44, 26, '#a83a3a'); R(62, 72, 36, 18, '#c8a060'); R(66, 76, 28, 10, '#a83a3a');
}
function krevetArt(x, y) {            // x levo, y dno
  R(x, y - 40, 26, 40, OBRUB); R(x + 1, y - 39, 24, 8, '#8a5a30');
  R(x + 1, y - 31, 24, 30, '#f4f0e8'); R(x + 3, y - 30, 20, 7, '#ffffff'); R(x + 3, y - 24, 20, 1, '#d8d0c4');
  R(x + 1, y - 22, 24, 21, '#3a6ad0'); R(x + 1, y - 22, 24, 2, '#5a8ae0'); for (let k = 0; k < 4; k++) R(x + 4 + k * 6, y - 18, 2, 14, '#2f5ab8');
  R(x, y - 2, 26, 2, '#5a3418');
}
function ormarArt(x, y) {
  R(x, y - 44, 28, 44, OBRUB); R(x + 1, y - 43, 26, 42, '#9a6a3a'); R(x + 1, y - 43, 26, 2, '#b88a5a');
  R(x + 13, y - 40, 1, 36, '#5a3418'); R(x + 10, y - 24, 2, 4, '#ffd23f'); R(x + 16, y - 24, 2, 4, '#ffd23f');
  R(x + 1, y - 4, 26, 3, '#6e4425');
}
function stoKucaArt(x, y) {
  R(x + 2, y - 2, 34, 2, 'rgba(0,0,0,0.25)');
  R(x, y - 18, 36, 10, OBRUB); R(x + 1, y - 17, 34, 8, '#c8965a'); R(x + 1, y - 17, 34, 2, '#e0b47a');
  R(x + 3, y - 9, 3, 9, OBRUB); R(x + 30, y - 9, 3, 9, OBRUB);
  R(x + 8, y - 20, 6, 4, '#f4f4f4'); R(x + 9, y - 19, 4, 2, '#c84a2a'); R(x + 22, y - 21, 5, 5, '#3a3a44'); R(x + 23, y - 20, 3, 3, '#9fd3ea');
}
function tvArt(x, y) {
  R(x + 2, y - 10, 20, 10, '#5a3418'); R(x + 2, y - 10, 20, 2, '#8a5a30');
  R(x, y - 30, 24, 19, OBRUB); R(x + 1, y - 29, 22, 17, '#2a2a34'); R(x + 3, y - 27, 18, 13, '#3a6a8a'); R(x + 4, y - 26, 6, 2, '#8ad0f0');
}

// ---------------------------------------------------------------------
//  Guska (ista kao u Lukićevu, samo sa senkom kad leti od tebe)
// ---------------------------------------------------------------------
function guskaArt(e) { goose(e.x, e.y, e.face, e.t, { moving: e.moving, peck: (e.st === 'wind' && e.wind < 0.18) || e.peckT > 0, angry: e.st === 'chase' || e.st === 'wind', flash: e.flash > 0 }); }

// ---------------------------------------------------------------------
//  Ikonice oružja, opreme i predmeta za zadatke
// ---------------------------------------------------------------------
function ikona2(n, x, y) {
  if (n === 'oklagija') { for (let i = 0; i < 10; i++) { R(x + i + 1, y + 10 - i, 2, 2, '#3a2410'); R(x + i + 1, y + 10 - i, 1, 1, '#d8a868'); } R(x, y + 10, 2, 2, '#6e4425'); R(x + 11, y, 1, 2, '#6e4425'); return true; }
  if (n === 'kisobran') { blob(x + 6, y + 5, 6, '#1a1a1e'); blob(x + 6, y + 5, 5, '#d43a3a'); R(x, y + 5, 12, 2, '#1a1a1e'); R(x + 5, y + 5, 2, 7, '#1a1a1e'); R(x + 6, y + 6, 1, 5, '#8a8a96'); R(x + 3, y + 10, 3, 2, '#1a1a1e'); R(x + 3, y + 2, 3, 1, '#ff8a7a'); return true; }
  if (n === 'kacket') { R(x + 2, y + 3, 9, 6, '#1a1a1e'); R(x + 3, y + 4, 7, 4, '#2f64d6'); R(x, y + 8, 7, 2, '#1a1a1e'); R(x + 1, y + 8, 5, 1, '#3a5ab8'); R(x + 6, y + 4, 1, 1, '#ffffff'); return true; }
  if (n === 'prsluk') { R(x + 1, y + 1, 10, 11, '#1a1a1e'); R(x + 2, y + 2, 8, 9, '#c8e020'); R(x + 5, y + 2, 2, 4, '#1a1a1e'); R(x + 2, y + 7, 8, 1, '#e8e8ee'); R(x + 2, y + 9, 8, 1, '#e8e8ee'); return true; }
  if (n === 'cizme') { R(x, y + 2, 5, 10, '#0d1a0d'); R(x + 1, y + 3, 3, 8, '#2a6a2a'); R(x, y + 10, 6, 2, '#0d1a0d'); R(x + 6, y + 1, 5, 10, '#0d1a0d'); R(x + 7, y + 2, 3, 8, '#3a8a3a'); R(x + 6, y + 9, 6, 2, '#0d1a0d'); return true; }
  if (n === 'hrast') { for (let i = 0; i < 11; i++) { R(x + i, y + 11 - i, 2, 2, '#2a1606'); R(x + i, y + 11 - i, 1, 1, '#9a6a30'); } R(x + 8, y + 1, 4, 4, '#2a1606'); R(x + 9, y + 2, 2, 2, '#7a4a20'); R(x + 3, y + 7, 2, 1, '#5a8a2a'); return true; }
  if (n === 'pendrek') { for (let i = 0; i < 10; i++) { R(x + i + 1, y + 10 - i, 2, 2, '#0d0d10'); R(x + i + 1, y + 10 - i, 1, 1, '#4a4a56'); } R(x + 2, y + 6, 4, 1, '#0d0d10'); R(x, y + 10, 3, 2, '#2a2a30'); return true; }
  if (n === 'novcanik') { R(x, y + 3, 12, 8, '#2a1408'); R(x + 1, y + 4, 10, 6, '#7a4a20'); R(x + 7, y + 5, 4, 3, '#5a3010'); R(x + 9, y + 6, 1, 1, '#ffd23f'); return true; }
  if (n === 'olovka') { for (let i = 0; i < 9; i++) { R(x + i + 1, y + 9 - i, 2, 2, '#1a1a1e'); R(x + i + 1, y + 9 - i, 1, 1, '#f0c030'); } R(x, y + 10, 2, 2, '#e8c0a0'); R(x, y + 11, 1, 1, '#1a1a1e'); R(x + 10, y, 2, 2, '#f08aa0'); return true; }
  if (n === 'kljuc') { blob(x + 3, y + 4, 3, '#5a4a10'); blob(x + 3, y + 4, 2, '#f0c030'); R(x + 3, y + 4, 1, 1, '#5a4a10'); R(x + 5, y + 4, 7, 2, '#5a4a10'); R(x + 6, y + 4, 6, 1, '#f0c030'); R(x + 9, y + 6, 1, 2, '#5a4a10'); R(x + 11, y + 6, 1, 2, '#5a4a10'); return true; }
  if (n === 'karta') { R(x, y + 2, 12, 8, '#1a3a5a'); R(x + 1, y + 3, 10, 6, '#f4f4f4'); R(x + 1, y + 3, 10, 2, '#2ab0d0'); R(x + 3, y + 6, 4, 1, '#3a3a44'); R(x + 8, y + 5, 2, 3, '#3a3a44'); R(x + 3, y + 8, 6, 1, '#a8a8b0'); return true; }
  if (n === 'dozvola') { R(x, y + 2, 12, 8, '#3a1a3a'); R(x + 1, y + 3, 10, 6, '#f0c0d8'); R(x + 2, y + 4, 4, 4, '#a87a5a'); R(x + 3, y + 4, 2, 2, '#f1c093'); R(x + 7, y + 4, 3, 1, '#5a3a5a'); R(x + 7, y + 6, 3, 1, '#5a3a5a'); return true; }
  return false;
}

// ---------------------------------------------------------------------
//  Banka iznutra
// ---------------------------------------------------------------------
function bankaZidArt(pw) {
  // mermerni zid sa pilastrima, natpis i vrata sefa u sredini
  for (let x = 16; x < pw - 16; x += 32) { R(x + 12, 16, 6, 32, '#d8d0c0'); R(x + 13, 16, 1, 32, '#f4efe4'); }
  const c = pw / 2;
  R(c - 30, 18, 60, 9, '#1a4a3a'); R(c - 29, 19, 58, 7, '#2a6a4a');
  // vrata sefa
  blob(c, 40, 15, '#2a2a30'); blob(c, 40, 13, '#8a8a96'); blob(c, 40, 10, '#a8a8b4'); blob(c, 40, 4, '#5a5a66');
  for (let a = 0; a < 6.28; a += 1.05) R(c + Math.cos(a) * 8 - 1, 40 + Math.sin(a) * 8 - 1, 3, 3, '#3a3a44');
  R(c + 12, 38, 4, 5, '#3a3a44');
  // šare na podu: tepih do sefa
  R(c - 14, 60, 28, 118, '#6a1a2a'); R(c - 12, 62, 24, 114, '#8a2a3a'); for (let y = 66; y < 176; y += 10) R(c - 8, y, 16, 1, '#c8a040');
}
function bankaPultArt(x, y, w) {      // x levo, y dno
  R(x, y - 22, w, 22, '#3a2410'); R(x + 1, y - 21, w - 2, 20, '#7a4a28'); R(x + 1, y - 21, w - 2, 3, '#a8683a');
  for (let k = x + 6; k < x + w - 10; k += 16) R(k, y - 15, 10, 11, '#5a3418');
  // staklo i šalterska rupa
  R(x + 2, y - 32, w - 4, 10, 'rgba(180,220,240,0.45)'); R(x + 2, y - 32, w - 4, 1, '#e8f8ff');
  for (let k = x + 20; k < x + w - 8; k += 30) R(k, y - 32, 1, 10, '#3a2410');
}

// ---------------------------------------------------------------------
//  Divlja svinja (boar), z = 1 ili -1 je smer
// ---------------------------------------------------------------------
function svinjaArt(e) {
  const x = Math.round(e.x), y = Math.round(e.y), s = e.face < 0 ? -1 : 1, lezi = !e.ziv;
  const tamna = '#2a1a10', telo = e.flash > 0 ? '#ffffff' : '#5a3a24', svetla = e.flash > 0 ? '#ffffff' : '#7a5236';
  ell(x, y + 1, 15, 3, 'rgba(0,0,0,0.3)');
  if (lezi) {
    ell(x, y - 5, 15, 6, tamna); ell(x, y - 5, 14, 5, telo); R(x + 10 * s - 2, y - 6, 4, 3, '#c08a70');
    for (let i = 0; i < 3; i++) { const a = T * 4 + i * 2.1; R(x + Math.cos(a) * 9, y - 16 + Math.sin(a) * 3, 2, 2, '#ffd23f'); }
    return;
  }
  const hod = e.moving ? Math.sin(e.t * (e.st === 'juris' ? 30 : 12)) * 2 : 0, dah = e.st === 'umorna' ? Math.round(Math.sin(e.t * 12)) : 0;
  // noge
  for (const [lx, o] of [[-9, hod], [-4, -hod], [5, hod], [10, -hod]]) R(x + lx * s - 1, y - 5, 3, 5 + Math.round(o * 0.5), tamna);
  // telo i čekinje
  ell(x, y - 10 + dah, 15, 8, tamna); ell(x, y - 10 + dah, 14, 7, telo); ell(x - 2 * s, y - 13 + dah, 10, 3, svetla);
  for (let k = -10; k < 8; k += 3) R(x + k * s, y - 18 + dah + (Math.abs(k) > 6 ? 1 : 0), 1, 3, tamna);
  // glava, njuška, kljove
  ell(x + 13 * s, y - 9 + dah, 7, 6, tamna); ell(x + 13 * s, y - 9 + dah, 6, 5, telo);
  R(x + (s > 0 ? 17 : -21), y - 10 + dah, 4, 4, '#c08a70'); R(x + (s > 0 ? 19 : -20), y - 9 + dah, 1, 1, tamna);
  R(x + (s > 0 ? 16 : -18), y - 7 + dah, 2, 3, '#f4f0e0');
  R(x + 12 * s - (s < 0 ? 1 : 0), y - 13 + dah, 2, 2, e.st === 'frk' || e.st === 'juris' ? '#ff4030' : '#1a0a0a');
  R(x + 10 * s - (s < 0 ? 2 : 0), y - 16 + dah, 3, 3, tamna);       // uvo
  R(x - 15 * s - (s < 0 ? 0 : 1), y - 12 + dah, 1, 4, tamna);       // rep
}
// maska lopova, crta se preko lica
function maskaArt(x, y, dir) {
  x = Math.round(x); y = Math.round(y);
  if (dir === 'up') return;
  if (dir === 'down') { R(x - 6, y - 21, 12, 4, '#0d0d10'); R(x - 4, y - 20, 2, 2, '#f1c093'); R(x + 2, y - 20, 2, 2, '#f1c093'); R(x - 4, y - 20, 1, 1, '#1a0a0a'); R(x + 3, y - 20, 1, 1, '#1a0a0a'); }
  else { const s = dir === 'left' ? -1 : 1; R(x - 4 + (s < 0 ? -2 : 0), y - 21, 10, 4, '#0d0d10'); R(x + 3 * s - (s < 0 ? 1 : 0), y - 20, 2, 2, '#f1c093'); }
}// gomila suvog lišća (u jednoj je novčanik)
function gomilaLisca(x, y) {
  x = Math.round(x); y = Math.round(y);
  ell(x, y, 10, 3, 'rgba(0,0,0,0.2)');
  ell(x, y - 3, 10, 4, '#7a4a18'); ell(x - 2, y - 4, 7, 3, '#b8702a'); ell(x + 3, y - 5, 5, 2, '#d89a3a');
  for (const [dx, dy, c] of [[-7, -2, '#e0a040'], [5, -2, '#a85a20'], [-2, -7, '#f0c050'], [7, -5, '#c8802a'], [-5, -5, '#9a4a18']]) R(x + dx, y + dy, 2, 1, c);
}