'use strict';
// =====================================================================
//  GRAFIKA GRADA: zgrade, gradska kuća, crkva, kuće, fontana, tezge...
//  Sve se crta kodom. L = levi rub fasade, G = linija tla (dno fasade).
// =====================================================================

const OBRUB = '#1c1418';
function tamnije(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
}

// ---------------------------------------------------------------------
//  Prozor (10x14) sa okvirom, prečkama, simsom i po želji kapcima
// ---------------------------------------------------------------------
function prozor(x, y, o, noc, i) {
  const fr = '#2a1a10';
  if (o.kapci) { R(x - 4, y, 3, 14, o.kapci); R(x - 4, y, 3, 1, tamnije(o.kapci, 0.7)); R(x + 11, y, 3, 14, o.kapci); R(x + 11, y, 3, 1, tamnije(o.kapci, 0.7)); }
  if (o.luk) { blob(x + 5, y + 1, 6, fr); }
  R(x - 1, y - 1, 12, 16, fr);
  if (o.luk) blob(x + 5, y + 1, 5, noc ? '#ffd66b' : '#9fd3ea');
  const lit = noc && hrand(x, y, i || 1) < 0.6;
  R(x, y, 10, 14, noc ? (lit ? '#ffd66b' : '#1b2550') : '#9fd3ea');
  if (!noc) { R(x + 1, y + 1, 3, 1, '#e8f8ff'); R(x + 1, y + 2, 1, 3, '#e8f8ff'); }
  R(x + 4, y, 2, 14, fr); R(x, y + 6, 10, 1, fr);
  // sims i natprozornik
  R(x - 2, y + 14, 14, 2, o.ukras || '#fff4dc'); R(x - 2, y + 16, 14, 1, 'rgba(0,0,0,0.25)');
  if (!o.luk) { R(x - 2, y - 4, 14, 2, o.ukras || '#fff4dc'); if (o.timpanon) { R(x, y - 6, 10, 2, o.ukras || '#fff4dc'); R(x + 3, y - 7, 4, 1, o.ukras || '#fff4dc'); } }
  if (o.cvece && hrand(x, y, 7) < 0.5) { R(x - 1, y + 12, 12, 3, '#6b3f20'); R(x, y + 11, 2, 2, '#e04a4a'); R(x + 4, y + 10, 2, 2, '#ffd23f'); R(x + 8, y + 11, 2, 2, '#e04a4a'); R(x + 2, y + 12, 6, 1, '#3f9a3a'); }
}

// ---------------------------------------------------------------------
//  Vrata (lučna, drvena) i stepenik
// ---------------------------------------------------------------------
function vrata(x, G, w, h, boja) {
  blob(x + w / 2, G - h + w / 2, w / 2 + 1, OBRUB);
  R(x - 1, G - h + w / 2, w + 2, h - w / 2, OBRUB);
  blob(x + w / 2, G - h + w / 2, w / 2, boja);
  R(x, G - h + w / 2, w, h - w / 2, boja);
  R(x + w / 2 - 1, G - h + 2, 1, h - 2, tamnije(boja, 0.7));
  R(x + 2, G - h + w / 2 + 2, w / 2 - 3, h / 3, 'rgba(0,0,0,0.14)'); R(x + w / 2 + 1, G - h + w / 2 + 2, w / 2 - 3, h / 3, 'rgba(0,0,0,0.14)');
  R(x + w / 2 + 2, G - h / 2, 1, 2, '#ffd23f');
  R(x - 3, G, w + 6, 2, '#a8a090'); R(x - 3, G + 2, w + 6, 1, '#7a7468');
}

// ---------------------------------------------------------------------
//  Krov od crepa (pojas iznad fasade), sa dimnjacima i mansardama
// ---------------------------------------------------------------------
function krov(L, top, w, rh, o) {
  const rc = o.krov || '#b5442f', rd = tamnije(rc, 0.75), rl = tamnije(rc, 1.18);
  const y0 = top - rh;
  // obris i osnovni oblik (malo uži gore = kosina)
  g.fillStyle = OBRUB; g.beginPath(); g.moveTo(L - 4, top + 1); g.lineTo(L + 3, y0 - 1); g.lineTo(L + w - 3, y0 - 1); g.lineTo(L + w + 4, top + 1); g.closePath(); g.fill();
  g.fillStyle = rc; g.beginPath(); g.moveTo(L - 3, top); g.lineTo(L + 4, y0); g.lineTo(L + w - 4, y0); g.lineTo(L + w + 3, top); g.closePath(); g.fill();
  if (o.ravan) { R(L - 3, top - 4, w + 6, 4, tamnije(rc, 0.9)); for (let x = L; x < L + w; x += 9) R(x, y0 + 3, 1, 1, rd); return; }
  for (let yy = y0 + 3, k = 0; yy < top; yy += 4, k++) {
    const t = (yy - y0) / rh, xa = L + 4 - 7 * t, xb = L + w - 4 + 7 * t;
    R(xa, yy, xb - xa, 1, rd);
    for (let xx = xa + (k % 2) * 3; xx < xb; xx += 6) R(xx, yy - 3, 1, 3, rd);
  }
  R(L + 4, y0, w - 8, 1, rl); R(L + 4, y0 + 1, w - 8, 1, 'rgba(255,255,255,0.15)');
  // mansarde
  for (const mx of (o.mansarde || [])) {
    const X = L + mx, Y = y0 + Math.floor(rh * 0.25);
    R(X - 1, Y - 3, 14, 15, OBRUB); R(X, Y - 2, 12, 13, o.zid || '#eadfc4');
    g.fillStyle = OBRUB; g.beginPath(); g.moveTo(X - 3, Y - 1); g.lineTo(X + 6, Y - 8); g.lineTo(X + 15, Y - 1); g.closePath(); g.fill();
    g.fillStyle = rc; g.beginPath(); g.moveTo(X - 1, Y - 2); g.lineTo(X + 6, Y - 7); g.lineTo(X + 13, Y - 2); g.closePath(); g.fill();
    R(X + 3, Y + 1, 6, 8, '#2a1a10'); R(X + 4, Y + 2, 4, 6, o.noc ? '#ffd66b' : '#9fd3ea');
  }
  // dimnjaci
  for (const cx0 of (o.dimnjaci || [])) { const cx = L + cx0; R(cx - 1, y0 - 9, 9, 12, OBRUB); R(cx, y0 - 8, 7, 11, '#a85a40'); R(cx, y0 - 8, 7, 2, '#5a4a4a'); R(cx + 2, y0 - 4, 1, 1, '#7a3a2a'); R(cx, y0 - 1, 7, 1, '#7a3a2a'); }
}

// ---------------------------------------------------------------------
//  Gradska zgrada: 1-4 sprata, sa radnjom u prizemlju po želji
//  o = { spratovi, zid, ukras, krov, krovH, radnja:{tekst, boja, tenda:[a,b]}, kapci, balkon, luk, timpanon, mansarde, dimnjaci, ravan, cvece }
// ---------------------------------------------------------------------
const SPRAT = 22;
function zgradaVisine(o) { return 12 + (o.spratovi || 2) * SPRAT; }
function zgradaArt(L, G, w, o) {
  const n = o.spratovi || 2, wh = zgradaVisine(o), top = G - wh, noc = o.noc;
  const zid = o.zid || '#eadfc4', uk = o.ukras || '#fff4dc', zt = tamnije(zid, 0.88);
  R(L + 3, G + 1, w + 2, 3, 'rgba(0,0,0,0.25)');
  R(L - 1, top - 1, w + 2, wh + 2, OBRUB);
  R(L, top, w, wh, zid);
  srand(L * 7 + w + n); for (let i = 0; i < w / 5; i++) R(L + 2 + Math.floor(rnd() * (w - 4)), top + 4 + Math.floor(rnd() * (wh - 10)), 2, 1, 'rgba(0,0,0,0.05)');
  // pilastri na uglovima
  R(L, top, 4, wh, uk); R(L + 3, top, 1, wh, 'rgba(0,0,0,0.12)'); R(L + w - 4, top, 4, wh, zt); R(L + w - 4, top, 1, wh, uk);
  // venac na vrhu sa zupcima
  R(L - 2, top, w + 4, 4, uk); R(L - 2, top + 4, w + 4, 1, 'rgba(0,0,0,0.25)');
  for (let x = L + 1; x < L + w - 1; x += 4) R(x, top + 5, 2, 2, uk);
  // podnožje
  R(L, G - 8, w, 8, o.podnozje || '#a89a86'); R(L, G - 8, w, 1, 'rgba(255,255,255,0.25)'); R(L, G - 1, w, 1, 'rgba(0,0,0,0.25)');
  // razmak prozora
  const br = Math.max(1, Math.floor((w - 14) / 24)), korak = (w - 14) / br;
  // spratovi (od gornjeg ka prizemlju)
  for (let s = n - 1; s >= 1; s--) {
    const fy = G - 8 - s * SPRAT;
    R(L + 4, fy, w - 8, 2, uk); R(L + 4, fy + 2, w - 8, 1, 'rgba(0,0,0,0.15)');
    for (let i = 0; i < br; i++) prozor(Math.round(L + 7 + korak * i + korak / 2 - 5), fy - 18, Object.assign({}, o, { noc }), noc, s * 10 + i);
  }
  // balkon na prvom spratu, u sredini
  if (o.balkon && n >= 2) {
    const bx = Math.round(L + w / 2 - 16), by = G - 8 - SPRAT - 2;
    R(bx - 1, by - 1, 34, 4, OBRUB); R(bx, by, 32, 2, uk);
    for (let x = bx; x <= bx + 30; x += 3) R(x, by - 8, 1, 8, '#2a2a30');
    R(bx, by - 9, 32, 1, '#2a2a30');
  }
  // prizemlje
  if (o.radnja) {
    const r = o.radnja, ty = G - 8 - 17;
    const vrX = Math.round(L + w / 2 - 6);
    for (let x = L + 7; x < L + w - 20; x += 22) {
      if (x + 18 > vrX - 2 && x < vrX + 14) continue;
      R(x - 1, ty - 1, 20, 16, '#2a1a10'); R(x, ty, 18, 14, noc ? '#ffe08a' : '#a8d4ea');
      if (!noc) { R(x + 2, ty + 2, 5, 1, '#e8f8ff'); R(x + 2, ty + 3, 1, 4, '#e8f8ff'); }
      R(x, ty + 10, 18, 4, noc ? '#e0b860' : '#8ab8d0');
      R(x + 3, ty + 9, 3, 3, '#e04a4a'); R(x + 8, ty + 8, 4, 4, '#ffd23f'); R(x + 13, ty + 9, 3, 3, '#3f9a3a');
    }
    R(vrX - 1, ty - 1, 14, 17, '#2a1a10'); R(vrX, ty, 12, 16, noc ? '#ffe08a' : '#7ab0d0'); R(vrX + 6, ty, 1, 16, '#2a1a10'); R(vrX + 4, ty + 8, 1, 2, '#ffd23f'); R(vrX + 8, ty + 8, 1, 2, '#ffd23f');
    // tenda
    const ta = r.tenda || ['#d43a3a', '#f4f4f4'];
    R(L + 2, ty - 7, w - 4, 7, OBRUB);
    for (let x = L + 3; x < L + w - 3; x += 6) R(x, ty - 6, Math.min(6, L + w - 3 - x), 5, ((x - L) / 6 | 0) % 2 ? ta[1] : ta[0]);
    for (let x = L + 3; x < L + w - 3; x += 6) R(x + 1, ty - 1, 4, 1, ((x - L) / 6 | 0) % 2 ? ta[1] : ta[0]);
    // natpis
    if (r.tekst) {
      const tw0 = tw(r.tekst), bw = tw0 + 8, sx = Math.round(L + w / 2 - bw / 2), sy = ty - 19;
      R(sx - 1, sy - 1, bw + 2, 11, '#1a0f0a'); R(sx, sy, bw, 9, r.boja || '#2a5a3a'); R(sx, sy, bw, 1, 'rgba(255,255,255,0.25)');
      glyphs(r.tekst, sx + 4, sy + 2, r.slova || '#ffe07a', 1);
    }
  } else {
    const fy = G - 8;
    const vrX = Math.round(L + w / 2 - 7);
    for (let i = 0; i < br; i++) { const x = Math.round(L + 7 + korak * i + korak / 2 - 5); if (Math.abs(x + 5 - (vrX + 7)) < 14) continue; prozor(x, fy - 18, Object.assign({}, o, { noc }), noc, i); }
    vrata(vrX, fy, 14, 18, o.vrataC || '#6b3f20');
  }
  krov(L, top, w, o.krovH || 22, Object.assign({}, o, { zid, noc }));
}
// veličina sprajta za zgradu
function zgradaSpr(w, o, noc) {
  const wh = zgradaVisine(o), rh = o.krovH || 22, sw = w + 16, sh = wh + rh + 20;
  return makeSpr(sw, sh, () => zgradaArt(8, sh - 6, w, Object.assign({}, o, { noc })));
}

// ---------------------------------------------------------------------
//  Gradska kuća: dva krila, srednji deo sa zabatom i kulom (sat, kupola)
// ---------------------------------------------------------------------
function gradskaKucaArt(L, G, w, noc) {
  const zid = '#c4e6cc', uk = '#f2fbf4', o = { zid, ukras: uk, krov: '#8a5a44', spratovi: 2, noc, timpanon: true };
  const sw = 112, sx = Math.round(L + w / 2 - sw / 2);
  // krila
  zgradaArt(L, G, sx - L + 4, Object.assign({}, o, { krovH: 26, mansarde: [30, 80] }));
  zgradaArt(sx + sw - 4, G, L + w - (sx + sw - 4), Object.assign({}, o, { krovH: 26, mansarde: [40, 92] }));
  // kupolice na uglovima
  for (const cx of [L + 10, L + w - 10]) { const cy = G - zgradaVisine(o) - 24; R(cx - 8, cy, 16, 24, OBRUB); R(cx - 7, cy, 14, 23, zid); R(cx - 7, cy, 14, 2, uk); R(cx - 2, cy + 6, 4, 9, '#2a1a10'); R(cx - 1, cy + 7, 2, 7, noc ? '#ffd66b' : '#9fd3ea'); blob(cx, cy, 9, OBRUB); blob(cx, cy, 8, '#c0603a'); blob(cx - 3, cy - 3, 3, '#e8906a'); R(cx, cy - 15, 1, 7, OBRUB); R(cx - 1, cy - 16, 3, 2, '#ffd23f'); }
  // srednji deo (viši)
  const wh = 12 + 3 * SPRAT, top = G - wh;
  R(sx - 1, top - 1, sw + 2, wh + 2, OBRUB); R(sx, top, sw, wh, '#d6f0dc');
  R(sx, top, 5, wh, uk); R(sx + sw - 5, top, 5, wh, uk);
  for (const px of [sx + 26, sx + sw - 31]) { R(px, top + 8, 5, wh - 16, uk); R(px + 4, top + 8, 1, wh - 16, 'rgba(0,0,0,0.12)'); }
  R(sx - 3, top, sw + 6, 5, uk); for (let x = sx; x < sx + sw; x += 4) R(x, top + 6, 2, 2, uk);
  R(sx, G - 8, sw, 8, '#a89a86');
  // prozori srednjeg dela
  for (let s = 1; s <= 2; s++) for (const px of [sx + 10, sx + sw - 20]) prozor(px, G - 8 - s * SPRAT - 18, { ukras: uk, luk: s === 2, timpanon: s === 1 }, noc, s * 3 + px);
  // veliki lučni prozor u sredini
  const mx = sx + sw / 2;
  blob(mx, top + 22, 12, OBRUB); blob(mx, top + 22, 11, noc ? '#ffd66b' : '#9fd3ea'); R(mx - 12, top + 22, 25, 22, OBRUB); R(mx - 11, top + 22, 23, 21, noc ? '#ffd66b' : '#9fd3ea');
  R(mx, top + 11, 1, 33, '#2a1a10'); R(mx - 11, top + 30, 23, 1, '#2a1a10'); if (!noc) R(mx - 9, top + 14, 4, 1, '#e8f8ff');
  // balkon sa zastavama
  const by = top + 44;
  R(mx - 24, by - 1, 49, 5, OBRUB); R(mx - 23, by, 47, 3, uk); for (let x = mx - 22; x <= mx + 22; x += 3) R(x, by - 8, 1, 8, '#2a2a30'); R(mx - 23, by - 9, 47, 1, '#2a2a30');
  for (const [fx, c] of [[mx - 18, ['#c8202a', '#1a3a9a', '#ffffff']], [mx + 14, ['#2a5ab8', '#2a5ab8', '#ffd23f']]]) { R(fx, by - 22, 1, 22, OBRUB); R(fx + 1, by - 21, 7, 3, c[0]); R(fx + 1, by - 18, 7, 3, c[1]); R(fx + 1, by - 15, 7, 3, c[2]); }
  // glavna vrata sa stepenicama
  vrata(mx - 9, G - 1, 18, 26, '#7a4a28');
  R(mx - 18, G - 1, 36, 3, '#c8c0b0'); R(mx - 22, G + 1, 44, 3, '#b4ac9a');
  // zabat (trougao) iznad sredine
  const gy = top - 2;
  g.fillStyle = OBRUB; g.beginPath(); g.moveTo(sx - 4, gy + 2); g.lineTo(mx, gy - 30); g.lineTo(sx + sw + 4, gy + 2); g.closePath(); g.fill();
  g.fillStyle = '#d6f0dc'; g.beginPath(); g.moveTo(sx - 1, gy); g.lineTo(mx, gy - 27); g.lineTo(sx + sw + 1, gy); g.closePath(); g.fill();
  g.strokeStyle = uk; g.lineWidth = 2; g.beginPath(); g.moveTo(sx + 2, gy - 1); g.lineTo(mx, gy - 25); g.lineTo(sx + sw - 2, gy - 1); g.stroke();
  // grb
  R(mx - 5, gy - 16, 10, 12, OBRUB); R(mx - 4, gy - 15, 8, 10, '#2a5ab8'); R(mx - 2, gy - 13, 4, 4, '#ffd23f'); R(mx - 4, gy - 8, 8, 2, '#c8202a');
  // kula
  const ky = gy - 22;
  R(mx - 11, ky - 34, 22, 36, OBRUB); R(mx - 10, ky - 33, 20, 34, '#d6f0dc'); R(mx - 10, ky - 33, 3, 34, uk); R(mx + 7, ky - 33, 3, 34, '#b4d8c0');
  blob(mx, ky - 18, 7, OBRUB); blob(mx, ky - 18, 6, '#fff8e0'); R(mx, ky - 23, 1, 5, OBRUB); R(mx, ky - 18, 4, 1, OBRUB);
  for (const a of [0, 1.57, 3.14, 4.71]) R(mx + Math.round(Math.cos(a) * 5), ky - 18 + Math.round(Math.sin(a) * 5), 1, 1, '#8a8a8a');
  R(mx - 12, ky - 36, 24, 4, uk);
  // vidikovac i kupola
  R(mx - 9, ky - 50, 18, 15, OBRUB); R(mx - 8, ky - 49, 16, 13, '#c8302a');
  for (const x of [mx - 6, mx - 1, mx + 4]) { R(x, ky - 47, 3, 8, '#fff2c0'); }
  blob(mx, ky - 54, 9, OBRUB); blob(mx, ky - 54, 8, '#c8302a'); R(mx - 6, ky - 54, 13, 4, '#c8302a'); blob(mx - 3, ky - 57, 3, '#ff7a6a');
  R(mx, ky - 70, 1, 10, OBRUB); R(mx - 2, ky - 72, 5, 3, '#ffd23f');
}

// ---------------------------------------------------------------------
//  Crkva: pročelje sa portalom i rozetom, visok toranj sa krstom
// ---------------------------------------------------------------------
function crkvaArt(L, G, w, noc) {
  const zid = '#f2ead8', uk = '#fffaf0', sen = '#d8ccb8';
  const wh = 92, top = G - wh, mx = L + w / 2;
  R(L + 3, G + 1, w + 2, 3, 'rgba(0,0,0,0.25)');
  // bočni brodovi (niži)
  for (const [x, ww] of [[L, 26], [L + w - 26, 26]]) {
    R(x - 1, G - 56, ww + 2, 57, OBRUB); R(x, G - 55, ww, 55, sen); R(x, G - 55, ww, 3, uk);
    blob(x + ww / 2, G - 36, 5, OBRUB); blob(x + ww / 2, G - 36, 4, noc ? '#ffb84a' : '#7a9ac8'); R(x + ww / 2 - 5, G - 36, 11, 12, OBRUB); R(x + ww / 2 - 4, G - 36, 9, 11, noc ? '#ffb84a' : '#7a9ac8');
    g.fillStyle = OBRUB; g.beginPath(); g.moveTo(x - 2, G - 55); g.lineTo(x + ww / 2, G - 66); g.lineTo(x + ww + 2, G - 55); g.closePath(); g.fill();
    g.fillStyle = '#b5442f'; g.beginPath(); g.moveTo(x, G - 56); g.lineTo(x + ww / 2, G - 64); g.lineTo(x + ww, G - 56); g.closePath(); g.fill();
  }
  // glavni deo
  const cx0 = L + 24, cw = w - 48;
  R(cx0 - 1, top - 1, cw + 2, wh + 2, OBRUB); R(cx0, top, cw, wh, zid);
  R(cx0, top, 4, wh, uk); R(cx0 + cw - 4, top, 4, wh, sen);
  R(cx0, G - 8, cw, 8, '#a89a86');
  // portal
  blob(mx, G - 30, 12, OBRUB); R(mx - 12, G - 30, 25, 30, OBRUB);
  blob(mx, G - 30, 11, '#c8b898'); R(mx - 11, G - 30, 23, 29, '#c8b898');
  blob(mx, G - 28, 8, OBRUB); R(mx - 8, G - 28, 17, 28, OBRUB); blob(mx, G - 28, 7, '#5a3418'); R(mx - 7, G - 28, 15, 27, '#5a3418');
  R(mx, G - 34, 1, 33, '#3a2010'); R(mx - 5, G - 16, 3, 1, '#ffd23f'); R(mx + 3, G - 16, 3, 1, '#ffd23f');
  R(mx - 16, G - 1, 33, 3, '#c8c0b0'); R(mx - 20, G + 1, 41, 3, '#b4ac9a');
  // rozeta
  blob(mx, top + 30, 11, OBRUB); blob(mx, top + 30, 10, uk); blob(mx, top + 30, 8, noc ? '#ffb84a' : '#4a6ab8');
  for (let a = 0; a < 6.28; a += 0.785) R(mx + Math.round(Math.cos(a) * 5), top + 30 + Math.round(Math.sin(a) * 5), 2, 2, noc ? '#ff7a3a' : '#c8302a');
  blob(mx, top + 30, 2, '#ffd23f');
  // zabat
  g.fillStyle = OBRUB; g.beginPath(); g.moveTo(cx0 - 3, top + 1); g.lineTo(mx, top - 22); g.lineTo(cx0 + cw + 3, top + 1); g.closePath(); g.fill();
  g.fillStyle = zid; g.beginPath(); g.moveTo(cx0, top); g.lineTo(mx, top - 19); g.lineTo(cx0 + cw, top); g.closePath(); g.fill();
  g.strokeStyle = uk; g.lineWidth = 2; g.beginPath(); g.moveTo(cx0 + 2, top - 1); g.lineTo(mx, top - 17); g.lineTo(cx0 + cw - 2, top - 1); g.stroke();
  // toranj
  const tw0 = 30, tx = mx - tw0 / 2, ty = top - 18, th = 64;
  R(tx - 1, ty - th - 1, tw0 + 2, th + 2, OBRUB); R(tx, ty - th, tw0, th, zid); R(tx, ty - th, 3, th, uk); R(tx + tw0 - 3, ty - th, 3, th, sen);
  R(tx - 2, ty - th, tw0 + 4, 3, uk); R(tx - 2, ty - 30, tw0 + 4, 3, uk);
  blob(mx, ty - 18, 7, OBRUB); blob(mx, ty - 18, 6, '#fff8e0'); R(mx, ty - 22, 1, 4, OBRUB); R(mx, ty - 18, 3, 1, OBRUB);
  // zvonik (otvori)
  for (const x of [tx + 6, tx + 17]) { blob(x + 3, ty - 52, 3, OBRUB); R(x, ty - 52, 7, 16, OBRUB); blob(x + 3, ty - 52, 2, '#3a2a1a'); R(x + 1, ty - 52, 5, 15, '#3a2a1a'); }
  R(mx - 2, ty - 44, 4, 4, '#d8a830');
  // šiljak
  g.fillStyle = OBRUB; g.beginPath(); g.moveTo(tx - 3, ty - th); g.lineTo(mx, ty - th - 52); g.lineTo(tx + tw0 + 3, ty - th); g.closePath(); g.fill();
  g.fillStyle = '#4f8a72'; g.beginPath(); g.moveTo(tx - 1, ty - th - 1); g.lineTo(mx, ty - th - 49); g.lineTo(tx + tw0 + 1, ty - th - 1); g.closePath(); g.fill();
  g.fillStyle = '#6fb092'; g.beginPath(); g.moveTo(tx + 2, ty - th - 2); g.lineTo(mx, ty - th - 45); g.lineTo(mx - 2, ty - th - 2); g.closePath(); g.fill();
  R(mx - 1, ty - th - 64, 2, 14, OBRUB); R(mx - 5, ty - th - 60, 10, 2, OBRUB); R(mx, ty - th - 63, 1, 12, '#ffd23f'); R(mx - 4, ty - th - 59, 8, 1, '#ffd23f');
}

// ---------------------------------------------------------------------
//  Pomoćne stvari za kuće
// ---------------------------------------------------------------------
function poly(pts, c) { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); }
function clipPoly(pts, fn) { g.save(); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.clip(); fn(); g.restore(); }
function crep(pts, c, x0, y0, x1, y1) {   // površina krova sa redovima crepa
  clipPoly(pts, () => {
    R(x0, y0, x1 - x0, y1 - y0, c); const d = tamnije(c, 0.78), l = tamnije(c, 1.15);
    for (let yy = y0 + 2, k = 0; yy < y1; yy += 4, k++) { R(x0, yy, x1 - x0, 1, d); for (let xx = x0 + (k % 2) * 3; xx < x1; xx += 6) { R(xx, yy - 3, 1, 3, d); R(xx + 1, yy - 3, 2, 1, l); } }
  });
}
function dimnjak(x, y) { R(x - 1, y - 12, 9, 14, OBRUB); R(x, y - 11, 7, 13, '#b86a4a'); R(x, y - 11, 7, 2, '#5a4a4a'); R(x, y - 6, 7, 1, '#8a4a34'); R(x, y - 2, 7, 1, '#8a4a34'); }

// kapija u ogradi: 'drvo' (daske) ili 'metal' (kovano gvožđe); x = levi rub, w = širina, G = tlo
function kapijaArt(x, G, w, tip, boja) {
  const h = 24;
  // stubovi od cigle
  for (const px of [x, x + w - 7]) { R(px - 1, G - h - 5, 9, h + 5, OBRUB); R(px, G - h - 4, 7, h + 4, '#b0603e'); for (let y = G - h; y < G; y += 4) R(px, y, 7, 1, '#8a4430'); R(px - 1, G - h - 7, 9, 3, OBRUB); R(px, G - h - 6, 7, 1, '#d8d0c0'); }
  const gx = x + 7, gw = w - 14, mx = gx + gw / 2;
  if (tip === 'metal') {
    R(gx, G - h + 1, gw, 2, OBRUB); R(gx, G - 4, gw, 2, OBRUB); R(gx, G - 12, gw, 1, OBRUB);
    for (let bx = gx + 1; bx < gx + gw - 1; bx += 3) { const t = G - h - 2 + Math.round(Math.abs(bx - mx) / gw * 6); R(bx, t, 1, G - t, OBRUB); R(bx - 1, t - 1, 3, 1, OBRUB); R(bx, t - 2, 1, 1, '#d8b040'); }
    R(mx, G - h - 4, 1, h + 4, OBRUB);
    blob(mx - 6, G - 17, 3, OBRUB); blob(mx - 6, G - 17, 2, 'rgba(0,0,0,0)'); blob(mx + 6, G - 17, 3, OBRUB);
    R(mx - 7, G - 18, 3, 3, boja || '#2a5a3a'); R(mx + 5, G - 18, 3, 3, boja || '#2a5a3a');
  } else {
    const c = boja || '#7a4a28', d = tamnije(c, 0.72), l = tamnije(c, 1.2);
    // gornja ivica blago lučna
    for (let bx = gx; bx < gx + gw; bx += 4) { const t = G - h + 1 - Math.round((1 - Math.pow((bx + 2 - mx) / (gw / 2), 2)) * 3); R(bx, t - 1, 4, G - t + 1, OBRUB); R(bx + 1, t, 3, G - t, c); R(bx + 1, t, 1, G - t, l); }
    R(mx, G - h - 3, 1, h + 3, OBRUB);
    // poprečne letve i kosnik (Z)
    for (const yy of [G - h + 5, G - 6]) { R(gx, yy, gw, 3, d); R(gx, yy, gw, 1, l); }
    line(gx + 2, G - 7, mx - 2, G - h + 7, d); line(mx + 2, G - 7, gx + gw - 2, G - h + 7, d);
    R(mx - 4, G - 14, 2, 3, '#2a2a30'); R(mx + 3, G - 14, 2, 3, '#2a2a30');
  }
}

// ---------------------------------------------------------------------
//  Kuća 1 (vojvođanska): zabat ka ulici, krov ide u dubinu placa,
//  ulazna vrata na sredini, pored kuće kapija u dvorište.
//  c = { zid, krov, ukras, kapci, vrata, kapijaTip, kapijaC, drvo, noc }
//  Širina: kuća 64 + kapija 48. Iznad tla ~130 px.
// ---------------------------------------------------------------------
const KUCA1_W = 112;
function kuca1Art(L, G, c) {
  const w = 64, wh = 36, gh = 22, D = 70, mx = L + w / 2, top = G - wh, noc = c.noc, uk = c.ukras || '#fffaf0';
  treeArt(L + w + 24, G - 18, c.drvo || 0);                      // drvo u dvorištu, iza kapije
  const lev = [[L - 4, top + 1], [mx, top - gh], [mx, top - gh - D], [L - 4, top + 1 - D]];
  const des = [[L + w + 4, top + 1], [mx, top - gh], [mx, top - gh - D], [L + w + 4, top + 1 - D]];
  poly([[L - 6, top + 3], [mx, top - gh - 2], [L + w + 6, top + 3], [L + w + 6, top - D], [mx, top - gh - D - 3], [L - 6, top - D]], OBRUB);
  crep(lev, tamnije(c.krov, 0.82), L - 6, top - gh - D - 4, mx + 1, top + 4);
  crep(des, c.krov, mx, top - gh - D - 4, L + w + 6, top + 4);
  R(mx - 1, top - gh - D, 3, D, tamnije(c.krov, 0.6)); for (let yy = top - gh - D + 2; yy < top - gh; yy += 5) R(mx - 2, yy, 5, 2, tamnije(c.krov, 0.7));
  dimnjak(mx + 12, top - gh - D + 30);
  R(L + w, G - 2, 6, 3, 'rgba(0,0,0,0.25)');
  // fasada i zabat
  R(L - 1, top - 1, w + 2, wh + 2, OBRUB); R(L, top, w, wh, c.zid);
  poly([[L - 1, top + 1], [mx, top - gh + 1], [L + w + 1, top + 1]], c.zid);
  g.strokeStyle = OBRUB; g.lineWidth = 5; g.beginPath(); g.moveTo(L - 6, top + 3); g.lineTo(mx, top - gh - 2); g.lineTo(L + w + 6, top + 3); g.stroke();
  g.strokeStyle = c.krov; g.lineWidth = 3; g.beginPath(); g.moveTo(L - 5, top + 2); g.lineTo(mx, top - gh - 1); g.lineTo(L + w + 5, top + 2); g.stroke();
  R(L, top, w, 3, uk); R(L, top + 3, w, 1, 'rgba(0,0,0,0.15)');
  R(L, top, 3, wh, uk); R(L + w - 3, top, 3, wh, uk);
  R(L, G - 6, w, 6, '#a89a86'); R(L, G - 6, w, 1, '#c8bca8');
  // tavanski prozor (polukružni)
  blob(mx, top - 6, 5, OBRUB); blob(mx, top - 6, 4, uk); blob(mx, top - 6, 3, noc ? '#ffd66b' : '#9fd3ea'); R(mx - 3, top - 6, 7, 3, c.zid); R(mx, top - 9, 1, 3, OBRUB);
  // prozori levo i desno, vrata u sredini
  for (const px of [L + 8, L + w - 18]) prozor(px, top + 8, { ukras: uk, kapci: c.kapci, cvece: true, timpanon: true }, noc, px);
  vrata(mx - 7, G, 14, 23, c.vrata || '#6b3f20');
  if (c.broj) tablica(mx, G - 33, c.broj); else R(mx - 9, G - 26, 18, 2, uk);
  // ograda sa kapijom u dvorište
  kapijaArt(L + w + 1, G, KUCA1_W - w - 1, c.kapijaTip, c.kapijaC);
}

// ---------------------------------------------------------------------
//  Kuća 2: duža strana ka ulici, krov na četiri vode, trem sa stubovima,
//  dvorište sa cvećem, stazom i ogradom. G = linija fasade, ograda je na G + 28.
// ---------------------------------------------------------------------
const KUCA2_W = 108;
function kuca2Art(L, G, c) {
  const w = KUCA2_W, wh = 36, rh = 34, top = G - wh, mx = L + w / 2, noc = c.noc, uk = c.ukras || '#ffffff';
  treeArt(L - 4, G - 30, 1); treeArt(L + w + 18, G - 6, c.drvo || 0);
  poly([[L - 7, top + 3], [L + 26, top - rh - 2], [L + w - 26, top - rh - 2], [L + w + 7, top + 3]], OBRUB);
  crep([[L - 5, top + 1], [L + 27, top - rh], [L + w - 27, top - rh], [L + w + 5, top + 1]], c.krov, L - 6, top - rh - 2, L + w + 6, top + 3);
  for (const s of [-1, 1]) { const ex = s < 0 ? L - 5 : L + w + 5, rx = s < 0 ? L + 27 : L + w - 27; g.strokeStyle = tamnije(c.krov, 0.62); g.lineWidth = 2; g.beginPath(); g.moveTo(ex, top + 1); g.lineTo(rx, top - rh); g.stroke(); }
  R(L + 27, top - rh - 1, w - 54, 2, tamnije(c.krov, 0.6));
  dimnjak(L + 30, top - rh + 10); dimnjak(L + w - 40, top - rh + 6);
  const dx0 = mx - 8, dy0 = top - 26;   // mansarda
  R(dx0 - 1, dy0 - 1, 18, 16, OBRUB); R(dx0, dy0, 16, 15, c.zid); R(dx0 + 4, dy0 + 3, 8, 9, OBRUB); R(dx0 + 5, dy0 + 4, 6, 7, noc ? '#ffd66b' : '#9fd3ea'); R(dx0 + 7, dy0 + 4, 1, 7, OBRUB);
  poly([[dx0 - 4, dy0 + 1], [dx0 + 8, dy0 - 9], [dx0 + 20, dy0 + 1]], OBRUB); poly([[dx0 - 2, dy0], [dx0 + 8, dy0 - 7], [dx0 + 18, dy0]], c.krov);
  R(L + 3, G, w, 3, 'rgba(0,0,0,0.22)');
  R(L - 1, top - 1, w + 2, wh + 2, OBRUB); R(L, top, w, wh, c.zid);
  R(L, top, w, 3, uk); R(L, top + 3, w, 1, 'rgba(0,0,0,0.15)'); R(L, G - 7, w, 7, '#a89a86'); R(L, G - 7, w, 1, '#c8bca8');
  for (const px of [L + 10, L + 30, L + w - 40, L + w - 20]) prozor(px, top + 10, { ukras: uk, kapci: c.kapci, cvece: true }, noc, px);
  vrata(mx - 7, G, 14, 20, c.vrata || '#6b3f20');
  for (const sx of [mx - 15, mx + 12]) { R(sx - 1, top + 2, 5, wh - 2, OBRUB); R(sx, top + 3, 3, wh - 3, '#fffaf0'); }
  poly([[mx - 20, top + 4], [mx, top - 10], [mx + 20, top + 4]], OBRUB); poly([[mx - 18, top + 3], [mx, top - 8], [mx + 18, top + 3]], c.krov);
  poly([[mx - 12, top + 2], [mx, top - 4], [mx + 12, top + 2]], uk);
  R(mx - 16, G, 32, 3, '#c8c0b0'); R(mx - 16, G + 3, 32, 1, '#9a9284');
  for (const [x0, x1] of [[L + 2, mx - 18], [mx + 18, L + w - 2]]) { R(x0, G + 2, x1 - x0, 6, '#6a4a2a'); for (let x = x0 + 2; x < x1 - 2; x += 4) { R(x, G + 3, 1, 3, '#3f8a34'); R(x - 1, G + 2, 3, 2, ['#e04a4a', '#ffd23f', '#f07aa0', '#ffffff'][(x / 4 | 0) % 4]); } }
  R(mx - 6, G + 4, 12, 22, '#d8c8a0'); for (let y = G + 6; y < G + 26; y += 5) R(mx - 6, y, 12, 1, '#c4b28a');
  const fy = G + 28;
  for (let x = L - 14; x < L + w + 26; x += 5) { if (x > mx - 9 && x < mx + 7) continue; R(x, fy - 9, 4, 10, OBRUB); R(x + 1, fy - 8, 2, 9, '#f4f0e8'); R(x + 1, fy - 10, 2, 1, OBRUB); }
  R(L - 14, fy - 6, 40 + w, 2, OBRUB); R(L - 14, fy - 5, 40 + w, 1, '#d8d0c4');
  R(mx - 7, fy - 8, 14, 8, OBRUB); for (let x = mx - 6; x < mx + 6; x += 3) R(x, fy - 7, 2, 7, '#e8d8a8');
  R(mx + 14, fy - 20, 2, 12, OBRUB); R(mx + 11, fy - 24, 9, 6, OBRUB); R(mx + 12, fy - 23, 7, 4, c.sanduce || '#2a5ab8'); R(mx + 18, fy - 27, 1, 4, '#e04a4a');
  if (c.broj) tablica(mx + 30, fy - 9, c.broj);
  bushArt(L + w + 4, G + 18); bushArt(L - 6, G + 18);
}

// ---------------------------------------------------------------------
//  Fontana, spomenik, kiosk, tezga sa suncobranom, ograda, lampe
// ---------------------------------------------------------------------
function fontanaArt(cx, cy) {   // cy = donja ivica bazena
  ell(cx + 2, cy + 2, 34, 8, 'rgba(0,0,0,0.25)');
  ell(cx, cy - 8, 34, 11, OBRUB); ell(cx, cy - 8, 33, 10, '#c8c0b0'); ell(cx, cy - 10, 30, 8, '#a8a090');
  ell(cx, cy - 10, 28, 7, '#3b86c9'); ell(cx - 6, cy - 12, 10, 2, '#7ab8e6');
  R(cx - 33, cy - 8, 66, 6, OBRUB); R(cx - 32, cy - 8, 64, 5, '#b4ac9a'); ell(cx, cy - 3, 33, 4, '#b4ac9a'); R(cx - 32, cy - 8, 64, 1, '#d8d0c0');
  R(cx - 5, cy - 30, 10, 22, OBRUB); R(cx - 4, cy - 29, 8, 21, '#c8c0b0'); ell(cx, cy - 30, 10, 3, OBRUB); ell(cx, cy - 30, 9, 2, '#a8a090');
  R(cx - 2, cy - 38, 4, 8, '#c8c0b0'); blob(cx, cy - 40, 3, '#e8f8ff');
}
function spomenikArt(x, y) {
  ell(x, y + 2, 22, 4, 'rgba(0,0,0,0.28)');
  R(x - 21, y - 9, 42, 11, OBRUB); R(x - 20, y - 8, 40, 9, '#8a8a92'); R(x - 20, y - 8, 40, 2, '#a8a8b0');
  R(x - 11, y - 36, 22, 29, OBRUB); R(x - 10, y - 35, 20, 27, '#a8a8b0'); R(x - 10, y - 35, 20, 3, '#c8c8d0');
  R(x - 6, y - 26, 12, 5, '#8a8a92'); R(x - 5, y - 25, 10, 1, '#d8b070');
  // figura pesnika sa knjigom (tamna bronza)
  const B = '#3a4a3a', Bs = '#4f604f';
  R(x - 6, y - 70, 12, 35, '#121812'); R(x - 5, y - 69, 10, 33, B);
  blob(x, y - 74, 6, '#121812'); blob(x, y - 74, 5, Bs);
  R(x - 9, y - 62, 4, 14, '#121812'); R(x - 8, y - 61, 2, 12, B); R(x + 5, y - 64, 8, 4, '#121812'); R(x + 6, y - 63, 6, 2, B); R(x + 9, y - 66, 6, 6, '#121812'); R(x + 10, y - 65, 4, 4, '#d8c8a0');
  R(x - 3, y - 69, 2, 30, Bs);
}
function kioskArt(x, y) {   // x = levi ugao, y = dno
  R(x + 2, y + 1, 30, 3, 'rgba(0,0,0,0.25)');
  R(x - 1, y - 27, 32, 28, OBRUB); R(x, y - 26, 30, 26, '#e8e0d0');
  R(x + 3, y - 20, 24, 10, '#2a1a10'); R(x + 4, y - 19, 22, 8, '#ffe08a'); for (let i = 0; i < 5; i++) R(x + 5 + i * 4, y - 17, 3, 5, ['#e04a4a', '#3a6ad0', '#3f9a3a', '#f0c030', '#8a4ad0'][i]);
  R(x, y - 8, 30, 8, '#3f7a5a');
  R(x - 4, y - 34, 38, 9, OBRUB); R(x - 3, y - 33, 36, 7, '#3f8a5a'); R(x - 3, y - 33, 36, 2, '#6fc0a0');
  glyphs('NOVINE', x + 4, y - 32, '#ffffff', 1);
}
function tezgaArt2(x, y, a, b) {   // tezga sa prugastom tendom
  R(x + 2, y + 1, 40, 3, 'rgba(0,0,0,0.25)');
  R(x - 1, y - 14, 42, 15, OBRUB); R(x, y - 13, 40, 13, '#a8784a'); R(x, y - 13, 40, 2, '#c89a62');
  srand(x * 3 + y); for (let i = 0; i < 14; i++) { const c = ['#e04a4a', '#f0a020', '#3f9a3a', '#ffd23f', '#8a4ad0'][Math.floor(rnd() * 5)]; R(x + 2 + Math.floor(rnd() * 36), y - 17 + Math.floor(rnd() * 4), 3, 3, c); }
  R(x + 1, y - 38, 2, 24, OBRUB); R(x + 37, y - 38, 2, 24, OBRUB);
  R(x - 4, y - 44, 48, 9, OBRUB); for (let i = 0; i < 46; i += 6) R(x - 3 + i, y - 43, Math.min(6, 46 - i), 7, (i / 6) % 2 ? b : a);
}
function ogradaArt(x, y, w) {   // gvozdena ograda na keju
  R(x, y - 10, w, 2, '#1a1a20'); R(x, y - 2, w, 2, '#1a1a20');
  for (let i = x; i < x + w; i += 4) R(i, y - 10, 1, 10, '#2a2a34');
  for (let i = x; i < x + w; i += 16) { R(i - 1, y - 13, 3, 14, '#1a1a20'); R(i, y - 14, 1, 1, '#6a6a76'); }
}
function lampa2Art(x, y) {   // dupla lampa sa kuglama (trg, most)
  ell(x, y + 1, 5, 2, 'rgba(0,0,0,0.3)');
  R(x - 2, y - 40, 4, 41, '#0f0f14'); R(x - 1, y - 39, 2, 39, '#3a4a44');
  R(x - 4, y - 4, 8, 4, '#0f0f14');
  R(x - 9, y - 41, 18, 2, '#0f0f14');
  for (const dx of [-8, 8]) { blob(x + dx, y - 45, 4, '#0f0f14'); blob(x + dx, y - 45, 3, '#fff8d8'); R(x + dx - 1, y - 47, 1, 1, '#ffffff'); }
}
function suncobranArt(x, y, c) {   // sto sa suncobranom (bašta kafića)
  ell(x, y + 1, 14, 3, 'rgba(0,0,0,0.22)');
  R(x - 9, y - 9, 18, 4, OBRUB); R(x - 8, y - 8, 16, 2, '#f4f4f4'); R(x - 1, y - 6, 2, 6, OBRUB);
  for (const dx of [-13, 10]) { R(dx + x, y - 7, 4, 7, OBRUB); R(dx + x + 1, y - 6, 2, 3, '#a36d3e'); }
  R(x, y - 30, 1, 22, OBRUB);
  ell(x, y - 30, 17, 6, OBRUB); ell(x, y - 30, 16, 5, c); ell(x, y - 32, 12, 3, tamnije(c, 1.2)); R(x - 16, y - 30, 33, 2, tamnije(c, 0.8));
}
function ljuljaskaArt(x, y) {
  R(x - 1, y - 30, 3, 31, OBRUB); R(x + 29, y - 30, 3, 31, OBRUB); R(x - 1, y - 31, 33, 3, OBRUB);
  R(x, y - 29, 1, 29, '#d43a3a'); R(x + 30, y - 29, 1, 29, '#d43a3a'); R(x, y - 30, 31, 1, '#d43a3a');
  for (const sx of [x + 7, x + 19]) { R(sx, y - 28, 1, 20, '#5a5a66'); R(sx + 5, y - 28, 1, 20, '#5a5a66'); R(sx - 1, y - 9, 8, 3, OBRUB); R(sx, y - 8, 6, 1, '#3a6ad0'); }
}
function toboganArt(x, y) {
  R(x - 1, y - 26, 4, 27, OBRUB); R(x + 9, y - 26, 4, 27, OBRUB); for (let k = y - 22; k < y; k += 5) R(x, k, 12, 2, '#c8c8d0');
  R(x - 2, y - 28, 16, 3, OBRUB); R(x - 1, y - 27, 14, 1, '#f0c030');
  for (let i = 0; i < 24; i++) R(x + 12 + i, y - 26 + i, 3, 3, OBRUB); for (let i = 0; i < 24; i++) R(x + 13 + i, y - 25 + i, 1, 2, '#f0c030');
}
