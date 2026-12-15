'use strict';
// =====================================================================
//  SVET: centar izmišljenog grada Ravnograda (110 x 80 pločica)
//
//  Raspored (pločice):
//   y  0-15   stambena Ulica lipa: vojvođanske kuće, bašte
//   y 16-20   Ulica lipa (kolovoz + trotoari)
//   y 21-57   park (zapad) | crkva + gradska kuća + Glavni trg | korzo | pijaca (istok)
//   y 58-62   Obalska ulica
//   y 63-65   kej, y 66-73 reka Tihara sa dva mosta, y 74-81 druga obala
//   y 82-86   Ribarska ulica (policija, stari magacin), y 87-95 fudbalski teren i livada
//   x 20-24   Bulevar (sever-jug, prelazi reku), x 85-89 Pijačna ulica
// =====================================================================

const MW = 110, MH = 96;
const TL = { GRASS: 0, PAVE: 1, PLAZA: 2, ROAD: 3, WATER: 4, KEJ: 5, BRIDGE_R: 6, BRIDGE_P: 7, PATH: 8, FLOWER: 9, KORZO: 10, CROSS: 11, SAND: 12, HEDGE: 13, YARD: 14, WALL: 15, FACE: 16, TILEF: 17, MAT: 18 };
const SOLID_T = new Set([TL.WATER, TL.HEDGE, TL.FLOWER, TL.WALL, TL.FACE]);
const ROADISH = new Set([TL.ROAD, TL.CROSS, TL.BRIDGE_R]);

// sve mape (grad i unutrašnjosti); SV je mapa na kojoj je igrač
const MAPE = {};
let SV = null;
function novaMapa(id, w, h) {
  return { id, w, h, pw: w * 16, ph: h * 16, tiles: new Uint8Array(w * h), objs: [], rects: [], lights: [], decals: [], bg: null, zone: [], indoor: false };
}

function setT(tx, ty, t) { if (tx >= 0 && ty >= 0 && tx < SV.w && ty < SV.h) SV.tiles[ty * SV.w + tx] = t; }
function getT(tx, ty) { return (tx < 0 || ty < 0 || tx >= SV.w || ty >= SV.h) ? -1 : SV.tiles[ty * SV.w + tx]; }
function fillT(x0, y0, x1, y1, t) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) setT(x, y, t); }
function tileAt(px, py) { return getT(Math.floor(px / 16), Math.floor(py / 16)); }
function solidAt(px, py) { const t = tileAt(px, py); return t === -1 || SOLID_T.has(t); }

// ---------------------------------------------------------------------
//  Pločice
// ---------------------------------------------------------------------
function drawTile(t, tx, ty) {
  const x = tx * 16, y = ty * 16, r = i => hrand(tx, ty, i), nb = (dx, dy) => getT(tx + dx, ty + dy);
  const road = (dx, dy) => ROADISH.has(nb(dx, dy));
  if (t === TL.GRASS || t === TL.HEDGE) {
    R(x, y, 16, 16, '#62b046');
    for (let i = 0; i < 12; i++) { const k = r(i + 40); R(x + Math.floor(r(i) * 16), y + Math.floor(r(i + 20) * 15), 1, k < 0.6 ? 2 : 1, k < 0.6 ? '#4f9638' : '#7cc95a'); }
    if (r(99) < 0.07) R(x + 2 + Math.floor(r(98) * 12), y + 2 + Math.floor(r(97) * 12), 1, 1, ['#fff6a0', '#ffffff', '#f07aa0'][Math.floor(r(96) * 3)]);
    if (t === TL.HEDGE) {
      blob(x + 8, y + 9, 8, '#1c3d18'); blob(x + 8, y + 8, 7, '#2f7a2a'); blob(x + 5, y + 5, 3, '#4f9e3f'); R(x + 10, y + 10, 2, 2, '#3f8a34');
      if (nb(1, 0) === TL.HEDGE) R(x + 12, y + 2, 6, 13, '#2f7a2a');
    }
  } else if (t === TL.PAVE) {
    R(x, y, 16, 16, '#bdb5a5'); R(x, y, 16, 1, '#aaa292'); R(x, y + 8, 16, 1, '#aaa292'); R(x, y, 1, 8, '#aaa292'); R(x + 8, y + 8, 1, 8, '#aaa292');
    R(x + 3 + Math.floor(r(1) * 4), y + 3, 1, 1, '#c8c0b0');
    if (road(0, 1)) { R(x, y + 13, 16, 3, '#8a8478'); R(x, y + 13, 16, 1, '#d8d0c0'); }
    if (road(0, -1)) { R(x, y, 16, 2, '#8a8478'); }
    if (road(1, 0)) { R(x + 13, y, 3, 16, '#8a8478'); R(x + 13, y, 1, 16, '#d8d0c0'); }
    if (road(-1, 0)) { R(x, y, 3, 16, '#8a8478'); R(x + 2, y, 1, 16, '#d8d0c0'); }
    if (nb(0, -1) === TL.GRASS) R(x, y, 16, 1, '#4f9638');
  } else if (t === TL.PLAZA) {
    const a = (tx + ty) % 2 === 0;
    R(x, y, 16, 16, a ? '#ddd2bc' : '#d2c6ae');
    R(x, y, 16, 1, '#c4b89f'); R(x, y, 1, 16, '#c4b89f');
    if (tx % 4 === 0) R(x, y, 2, 16, '#b8a888');
    if (ty % 4 === 0) R(x, y, 16, 2, '#b8a888');
    R(x + 4 + Math.floor(r(3) * 6), y + 5 + Math.floor(r(4) * 6), 2, 1, a ? '#e6dcc8' : '#c8bca4');
  } else if (t === TL.KORZO) {
    R(x, y, 16, 16, '#e0d2b8');
    for (let row = 0; row < 8; row++) { const off = row % 2 ? 4 : 0; R(x, y + row * 2, 16, 1, '#cfc0a2'); for (let k = off; k < 16; k += 8) R(x + k, y + row * 2, 1, 2, '#cfc0a2'); }
    if ((tx + ty * 3) % 7 === 0) R(x + 5, y + 6, 4, 2, '#d8c8aa');
  } else if (t === TL.ROAD || t === TL.CROSS || t === TL.BRIDGE_R) {
    R(x, y, 16, 16, '#3a3a46');
    for (let i = 0; i < 8; i++) R(x + Math.floor(r(i) * 16), y + Math.floor(r(i + 20) * 16), 1, 1, r(i + 40) < 0.5 ? '#32323d' : '#484856');
    if (!road(0, -1) && nb(0, -1) !== TL.WATER) R(x, y, 16, 2, '#26262e');
    if (!road(0, 1) && nb(0, 1) !== TL.WATER) R(x, y + 14, 16, 2, '#26262e');
    if (!road(-1, 0) && nb(-1, 0) !== TL.WATER) R(x, y, 2, 16, '#26262e');
    if (!road(1, 0) && nb(1, 0) !== TL.WATER) R(x + 14, y, 2, 16, '#26262e');
    const hMid = road(0, -1) && road(0, 1) && !road(0, -2) && !road(0, 2);
    const vMid = road(-1, 0) && road(1, 0) && !road(-2, 0) && !road(2, 0);
    if (t === TL.CROSS) {
      // put ide sever-jug ako iznad ili ispod prelaza nastavlja kolovoz
      let k0 = ty; while (getT(tx, k0) === TL.CROSS) k0--;
      let k1 = ty; while (getT(tx, k1) === TL.CROSS) k1++;
      const ns = [getT(tx, k0), getT(tx, k1)].some(v => v === TL.ROAD || v === TL.BRIDGE_R);
      if (!ns) for (let k = 1; k < 16; k += 5) R(x + k, y + 1, 3, 14, '#e8e8e0');
      else for (let k = 1; k < 16; k += 5) R(x + 1, y + k, 14, 3, '#e8e8e0');
    } else if (hMid && tx % 2 === 0) R(x + 2, y + 7, 12, 2, '#e8d878');
    else if (vMid && ty % 2 === 0) R(x + 7, y + 2, 2, 12, '#e8d878');
    if (t === TL.BRIDGE_R) {
      if (nb(-1, 0) === TL.WATER) { R(x, y, 4, 16, '#8a8a94'); R(x, y, 1, 16, '#2e2e36'); R(x + 1, y, 2, 16, '#b8b8c4'); for (let k = 2; k < 16; k += 6) R(x + 1, y + k, 2, 2, '#2e2e36'); }
      if (nb(1, 0) === TL.WATER) { R(x + 12, y, 4, 16, '#8a8a94'); R(x + 15, y, 1, 16, '#2e2e36'); R(x + 13, y, 2, 16, '#b8b8c4'); for (let k = 2; k < 16; k += 6) R(x + 13, y + k, 2, 2, '#2e2e36'); }
    }
  } else if (t === TL.WATER) {
    R(x, y, 16, 16, '#3b86c9'); R(x, y + 5, 16, 1, '#3579bb'); R(x, y + 11, 16, 1, '#3579bb');
    const up = nb(0, -1);
    if (up !== TL.WATER && up !== TL.BRIDGE_P && up !== TL.BRIDGE_R && up !== -1) { R(x, y, 16, 7, '#8a8478'); for (let k = (tx % 2) * 4; k < 16; k += 8) R(x + k, y, 1, 7, '#6a6458'); R(x, y + 3, 16, 1, '#6a6458'); R(x, y + 7, 16, 2, '#2a6aa6'); }
    if (nb(-1, 0) === TL.BRIDGE_P || nb(-1, 0) === TL.BRIDGE_R) R(x, y, 3, 16, '#2a6aa6');
    if (nb(1, 0) === TL.BRIDGE_P || nb(1, 0) === TL.BRIDGE_R) R(x + 13, y, 3, 16, '#2a6aa6');
  } else if (t === TL.KEJ) {
    R(x, y, 16, 16, '#c8c0b0'); R(x, y, 16, 1, '#b0a898'); R(x, y + 8, 16, 1, '#b0a898'); R(x + (ty % 2) * 8, y, 1, 8, '#b0a898'); R(x + ((ty + 1) % 2) * 8, y + 8, 1, 8, '#b0a898');
    if (nb(0, 1) === TL.WATER) { R(x, y + 13, 16, 3, '#d8d0c0'); R(x, y + 15, 16, 1, '#9a9284'); }
  } else if (t === TL.BRIDGE_P) {
    R(x, y, 16, 16, '#b8a890'); for (let k = 0; k < 16; k += 4) R(x, y + k, 16, 1, '#a08e74');
    R(x + Math.floor(r(1) * 12), y + 2 + Math.floor(r(2) * 3) * 4, 3, 1, '#c8b8a0');
    if (nb(-1, 0) === TL.WATER) { R(x, y, 4, 16, '#2a5a3a'); R(x + 1, y, 2, 16, '#3f8a5a'); R(x + 1, y, 1, 16, '#7fc89a'); for (let k = 3; k < 16; k += 8) R(x, y + k, 4, 3, '#1c3a28'); }
    if (nb(1, 0) === TL.WATER) { R(x + 12, y, 4, 16, '#2a5a3a'); R(x + 13, y, 2, 16, '#3f8a5a'); R(x + 13, y, 1, 16, '#7fc89a'); for (let k = 3; k < 16; k += 8) R(x + 12, y + k, 4, 3, '#1c3a28'); }
  } else if (t === TL.PATH) {
    R(x, y, 16, 16, '#d8c8a0');
    for (let i = 0; i < 10; i++) R(x + Math.floor(r(i) * 16), y + Math.floor(r(i + 20) * 16), 1, 1, r(i + 40) < 0.6 ? '#c4b28a' : '#e8dab8');
    const e = '#4f9638';
    if (nb(0, -1) === TL.GRASS) { R(x, y, 16, 1, e); R(x + Math.floor(r(60) * 14), y + 1, 2, 1, e); }
    if (nb(0, 1) === TL.GRASS) R(x, y + 15, 16, 1, e);
    if (nb(-1, 0) === TL.GRASS) R(x, y, 1, 16, e);
    if (nb(1, 0) === TL.GRASS) R(x + 15, y, 1, 16, e);
  } else if (t === TL.FLOWER) {
    R(x, y, 16, 16, '#6a4a2a');
    for (let i = 0; i < 7; i++) { const fx = x + 2 + Math.floor(r(i) * 12), fy = y + 2 + Math.floor(r(i + 9) * 12); R(fx, fy + 1, 1, 2, '#3f8a34'); R(fx - 1, fy, 3, 2, ['#e04a4a', '#ffd23f', '#f07aa0', '#ffffff', '#8a4ad0'][Math.floor(r(i + 30) * 5)]); }
    if (nb(0, -1) !== TL.FLOWER) R(x, y, 16, 2, '#a89a86');
    if (nb(0, 1) !== TL.FLOWER) { R(x, y + 13, 16, 3, '#a89a86'); R(x, y + 13, 16, 1, '#c8bca8'); }
    if (nb(-1, 0) !== TL.FLOWER) R(x, y, 2, 16, '#a89a86');
    if (nb(1, 0) !== TL.FLOWER) R(x + 14, y, 2, 16, '#a89a86');
  } else if (t === TL.SAND) {
    R(x, y, 16, 16, '#e0c890');
    for (let i = 0; i < 8; i++) R(x + Math.floor(r(i) * 16), y + Math.floor(r(i + 20) * 16), 1, 1, r(i + 40) < 0.5 ? '#c8ae74' : '#f0dcae');
    if (nb(0, -1) !== TL.SAND) R(x, y, 16, 3, '#8a5a30');
    if (nb(0, 1) !== TL.SAND) R(x, y + 13, 16, 3, '#8a5a30');
    if (nb(-1, 0) !== TL.SAND) R(x, y, 3, 16, '#8a5a30');
    if (nb(1, 0) !== TL.SAND) R(x + 13, y, 3, 16, '#8a5a30');
  } else if (t === TL.YARD) {
    R(x, y, 16, 16, '#aaa49a'); R(x, y, 16, 1, '#98928a'); R(x, y, 1, 16, '#98928a');
    if (r(5) < 0.3) R(x + 4 + Math.floor(r(6) * 8), y + 4 + Math.floor(r(7) * 8), 2, 2, '#a09a90');
  } else if (t === TL.WALL) {
    R(x, y, 16, 16, '#3a2a26'); R(x, y, 16, 1, '#4a3a34');
    if (nb(0, 1) === TL.TILEF || nb(0, 1) === TL.MAT) R(x, y + 14, 16, 2, '#1a1214');
    if (nb(1, 0) === TL.TILEF) R(x + 14, y, 2, 16, '#2a1e1a');
    if (nb(-1, 0) === TL.TILEF) R(x, y, 2, 16, '#2a1e1a');
  } else if (t === TL.FACE) {
    R(x, y, 16, 16, '#efe0c0');
    for (let k = 2; k < 16; k += 6) R(x + k, y, 2, 16, '#e6d4b0');
    if (nb(0, -1) === TL.WALL) { R(x, y, 16, 2, '#c8a878'); R(x, y + 2, 16, 1, '#a88858'); }
    if (nb(0, 1) !== TL.FACE) { R(x, y + 7, 16, 9, '#8a5a34'); R(x, y + 7, 16, 1, '#b07a4a'); R(x, y + 10, 16, 1, '#6e4425'); R(x, y + 15, 16, 1, '#4a2a14'); }
  } else if (t === TL.TILEF && SV.tilef === 'aero') {        // sjajne pločice aerodroma
    R(x, y, 16, 16, (tx + ty) % 2 ? '#dcdce4' : '#d0d0da'); R(x, y, 16, 1, '#b8b8c4'); R(x, y, 1, 16, '#b8b8c4'); R(x + 3, y + 3, 4, 1, '#f0f0f6');
    if (nb(0, -1) === TL.FACE) R(x, y, 16, 3, 'rgba(0,0,0,0.18)');
  } else if (t === TL.TILEF && SV.tilef === 'drvo') {
    R(x, y, 16, 16, (ty % 2) ? '#b07a4a' : '#a8703f'); R(x, y + 15, 16, 1, '#8a5a30'); R(x + ((tx * 7 + ty * 5) % 16), y, 1, 16, '#8a5a30');
    if (nb(0, -1) === TL.FACE) R(x, y, 16, 3, 'rgba(0,0,0,0.18)');
  } else if (t === TL.TILEF) {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) R(x + i * 8, y + j * 8, 8, 8, (i + j + tx + ty) % 2 ? '#e8dcc4' : '#c4805a');
    R(x, y, 16, 1, 'rgba(0,0,0,0.08)'); R(x, y, 1, 16, 'rgba(0,0,0,0.08)');
    if (nb(0, -1) === TL.FACE) R(x, y, 16, 3, 'rgba(0,0,0,0.18)');
  } else if (t === TL.MAT) {
    R(x, y, 16, 16, '#5a3a28'); R(x + 1, y + 2, 14, 12, '#8a3a2a'); R(x + 3, y + 4, 10, 8, '#a8503a');
    for (let k = 1; k < 16; k += 2) R(x + k, y + 14, 1, 2, '#c8a070');
  }
}

// ---------------------------------------------------------------------
//  Objekti (crtaju se po dubini, zajedno sa likom)
// ---------------------------------------------------------------------
const SPR = {};
function addObj(spr, sprN, dx, dy, sortY, rect) {
  SV.objs.push({ spr, sprN, dx, dy, sortY, w: spr.width, h: spr.height });
  if (rect) SV.rects.push(rect);
}
function sprite(key, w, h, fn) { if (!SPR[key]) SPR[key] = makeSpr(w, h, fn); return SPR[key]; }
function drvo(x, y, kind = 0) {
  const v = Math.floor(hrand(x, y, 3) * 3);
  addObj(sprite('tree' + kind + '_' + v, 36, 50, () => treeArt(17 + v, 48, kind)), null, x - 17 - v, y - 48, y, { x: x - 4, y: y - 4, w: 8, h: 5 });
}
function zbun(x, y) { addObj(sprite('bush', 20, 16, () => bushArt(10, 13)), null, x - 10, y - 13, y, { x: x - 6, y: y - 6, w: 12, h: 7 }); }
function klupa(x, y) { addObj(sprite('bench', 26, 18, () => benchArt(2, 15)), null, x - 2, y - 15, y, { x, y: y - 12, w: 22, h: 12 }); }
function lampa(x, y) {
  addObj(sprite('lamp', 16, 44, () => lampArt(2, 41)), null, x - 2, y - 41, y, { x: x - 1, y: y - 3, w: 4, h: 4 });
  SV.lights.push({ x: x + 10, y: y - 33, r: 78, c: 'rgba(255,200,120,0.3)' });
}
function lampa2(x, y) {
  addObj(sprite('lamp2', 22, 52, () => lampa2Art(11, 50)), null, x - 11, y - 50, y, { x: x - 2, y: y - 3, w: 5, h: 4 });
  SV.lights.push({ x, y: y - 44, r: 84, c: 'rgba(255,220,150,0.32)' });
}
function zgrada(x, G, w, o) {
  const wh = zgradaVisine(o), rh = o.krovH || 22;
  const d = zgradaSpr(w, o, false), n = zgradaSpr(w, o, true);
  addObj(d, n, x - 8, G - (d.height - 6), G, { x: x - 2, y: G - wh - rh + 10, w: w + 4, h: wh + rh - 10 });
  if (o.radnja) SV.lights.push({ x: x + w / 2, y: G - 14, r: 46, c: 'rgba(255,210,120,0.25)' });
}
// kuća 1 (vojvođanska): x = levi rub kuće, S = početak trotoara
function kuca1(x, S, o, broj) {
  o = Object.assign({ broj }, o);
  MESTA.adrese[broj] = { x: x + 32, y: S + 4 };
  const k = 'kuca1' + JSON.stringify(o), noc = Object.assign({}, o, { noc: true });
  const d = sprite(k, KUCA1_W + 16, 142, () => kuca1Art(8, 134, o)), n = sprite(k + 'n', KUCA1_W + 16, 142, () => kuca1Art(8, 134, noc));
  addObj(d, n, x - 8, S - 134, S, { x: x - 4, y: S - 46, w: KUCA1_W + 4, h: 46 });
  SV.lights.push({ x: x + 32, y: S - 18, r: 44, c: 'rgba(255,200,110,0.22)' });
}
// kuća 2 (sa dvorištem): ograda dvorišta je uz trotoar
function kuca2(x, S, o, broj) {
  o = Object.assign({ broj }, o);
  MESTA.adrese[broj] = { x: x + KUCA2_W / 2 + 16, y: S + 4 };
  if (o.kokoske) MESTA.dvorista = (MESTA.dvorista || []).concat([{ x: x + 4, y: S - 22, w: KUCA2_W - 8, h: 10 }]);
  const k = 'kuca2' + JSON.stringify(o), noc = Object.assign({}, o, { noc: true });
  const d = sprite(k, KUCA2_W + 64, 124, () => kuca2Art(24, 90, o)), n = sprite(k + 'n', KUCA2_W + 64, 124, () => kuca2Art(24, 90, noc));
  addObj(d, n, x - 24, S - 30 - 90, S, { x: x - 14, y: S - 76, w: KUCA2_W + 40, h: 76 });
  SV.lights.push({ x: x + KUCA2_W / 2, y: S - 42, r: 50, c: 'rgba(255,200,110,0.22)' });
}
function zone(x0, y0, x1, y1, ime) { SV.zone.push({ x0: x0 * 16, y0: y0 * 16, x1: (x1 + 1) * 16, y1: (y1 + 1) * 16, ime }); }

// ---------------------------------------------------------------------
//  Gradnja centra
// ---------------------------------------------------------------------
const MESTA = {};
function buildGrad() {
  SV = MAPE.grad = novaMapa('grad', MW, MH);
  fillT(0, 0, MW - 1, MH - 1, TL.GRASS);

  // ---- ulice ----
  fillT(0, 16, MW - 1, 16, TL.PAVE); fillT(0, 17, MW - 1, 19, TL.ROAD); fillT(0, 20, MW - 1, 20, TL.PAVE);          // Ulica lipa
  fillT(0, 58, MW - 1, 58, TL.PAVE); fillT(0, 59, MW - 1, 61, TL.ROAD); fillT(0, 62, MW - 1, 62, TL.PAVE);          // Obalska
  fillT(20, 0, 20, 65, TL.PAVE); fillT(21, 0, 23, 65, TL.ROAD); fillT(24, 0, 24, 65, TL.PAVE);                       // Bulevar
  fillT(85, 0, 85, 58, TL.PAVE); fillT(86, 0, 88, 61, TL.ROAD); fillT(89, 0, 89, 58, TL.PAVE);                       // Pijačna
  fillT(20, 17, 24, 19, TL.ROAD); fillT(20, 59, 24, 61, TL.ROAD); fillT(85, 17, 89, 19, TL.ROAD);   // raskrsnice bez trotoara preko kolovoza
  // ---- kej, reka, druga obala ----
  fillT(0, 63, MW - 1, 65, TL.KEJ); fillT(20, 63, 24, 65, TL.PAVE); fillT(21, 63, 23, 65, TL.ROAD);
  fillT(0, 66, MW - 1, 73, TL.WATER);
  fillT(0, 74, MW - 1, 74, TL.KEJ);
  fillT(20, 66, 24, 73, TL.BRIDGE_R); fillT(20, 74, 24, MH - 1, TL.PAVE); fillT(21, 74, 23, MH - 1, TL.ROAD);
  fillT(44, 66, 47, 73, TL.BRIDGE_P); fillT(44, 74, 47, 81, TL.PATH);
  // ---- Ribarska ulica (druga obala) ----
  fillT(0, 82, MW - 1, 82, TL.PAVE); fillT(0, 83, MW - 1, 85, TL.ROAD); fillT(0, 86, MW - 1, 86, TL.PAVE);
  fillT(21, 82, 23, 86, TL.ROAD); fillT(20, 83, 24, 85, TL.ROAD);
  fillT(44, 83, 47, 85, TL.CROSS); fillT(44, 87, 47, 87, TL.PATH);
  // ---- Glavni trg ----
  fillT(25, 34, 84, 57, TL.PLAZA);
  fillT(25, 21, 36, 33, TL.GRASS);                      // porta oko crkve
  fillT(27, 33, 33, 33, TL.PLAZA); fillT(30, 21, 30, 33, TL.PATH);
  fillT(37, 21, 60, 33, TL.GRASS);                      // dvorište gradske kuće
  fillT(61, 21, 84, 33, TL.GRASS);
  for (const [x0, y0] of [[36, 39], [52, 39], [36, 51], [52, 51]]) fillT(x0, y0, x0 + 3, y0 + 1, TL.FLOWER);
  // ---- korzo ----
  fillT(67, 40, MW - 1, 47, TL.KORZO); fillT(85, 40, 85, 47, TL.KORZO); fillT(89, 40, 89, 47, TL.KORZO);
  fillT(86, 40, 88, 47, TL.CROSS);
  fillT(67, 48, 84, 49, TL.KORZO); fillT(90, 48, MW - 1, 49, TL.KORZO);
  fillT(67, 34, 84, 39, TL.PLAZA);
  // ---- pijaca ----
  fillT(90, 21, MW - 1, 39, TL.YARD);
  // ---- park ----
  fillT(0, 21, 19, 57, TL.GRASS);
  fillT(9, 21, 10, 57, TL.PATH); fillT(0, 37, 19, 38, TL.PATH);
  for (let y = 30; y <= 45; y++) for (let x = 2; x <= 17; x++) { const d = Math.hypot(x - 9.5, y - 37.5); if (d >= 4.3 && d <= 6.3) setT(x, y, TL.PATH); }
  fillT(2, 46, 7, 53, TL.SAND);
  fillT(0, 21, 0, 57, TL.HEDGE);
  // ---- pešački prelazi ----
  fillT(44, 59, 47, 61, TL.CROSS); fillT(44, 58, 47, 58, TL.PLAZA); fillT(44, 62, 47, 62, TL.KEJ);
  fillT(29, 17, 31, 19, TL.CROSS); fillT(80, 17, 82, 19, TL.CROSS); fillT(81, 21, 81, 33, TL.PATH);
  fillT(21, 36, 23, 39, TL.CROSS);
  fillT(21, 52, 23, 54, TL.CROSS);
  fillT(10, 58, 10, 58, TL.PAVE);

  // ---- zgrade: Glavni trg ----
  addGradskaKuca(37 * 16 + 4, 34 * 16, 23 * 16);
  addCrkva(26 * 16 + 4, 34 * 16, 116);
  zgrada(61 * 16 + 2, 34 * 16, 92, { spratovi: 3, zid: '#f0d890', ukras: '#fff8e0', krov: '#a8483a', radnja: { tekst: 'APOTEKA', boja: '#2a7a4a', tenda: ['#2a7a4a', '#f4f4f4'] }, balkon: true, timpanon: true, mansarde: [36] });
  // ---- korzo, severna strana (lice ka korzou) ----
  zgrada(67 * 16 + 2, 40 * 16, 92, { spratovi: 3, zid: '#e9c9a0', ukras: '#fff4dc', krov: '#b5442f', radnja: { tekst: 'KAFE KORZO', boja: '#5a2a1a', tenda: ['#c8302a', '#f4f4f4'] }, balkon: true, cvece: true, dimnjaci: [70] });
  zgrada(73 * 16 + 4, 40 * 16, 90, { spratovi: 2, zid: '#e3ebf2', ukras: '#ffffff', krov: '#9a4a34', radnja: { tekst: 'KNJIŽARA', boja: '#2a3a7a', tenda: ['#3a5a9a', '#f4f4f4'] }, kapci: '#3a5a9a', mansarde: [20, 56] });
  zgrada(79 * 16 + 6, 40 * 16, 90, { spratovi: 3, zid: '#f2d0c0', ukras: '#fff4ec', krov: '#b85a40', radnja: { tekst: 'PEKARA ZORA', boja: '#7a4a1a', tenda: ['#f0a020', '#f4f4f4'] }, luk: true, dimnjaci: [12] });
  // ---- korzo, južna strana (lice ka Obalskoj) ----
  const jug = [
    [67, 92, { spratovi: 3, zid: '#e8e4d8', krov: '#5a6a7a', radnja: { tekst: 'BANKA', boja: '#1a4a3a', slova: '#ffd23f', tenda: ['#1a4a3a', '#ffd23f'] }, timpanon: true, kapci: '#1a4a3a' }],
    [73, 92, { spratovi: 3, zid: '#f6e4b0', krov: '#b5442f', radnja: { tekst: 'AUTOŠKOLA', boja: '#1a5a9a', tenda: ['#2a6ad0', '#f4f4f4'] }, balkon: true, timpanon: true, mansarde: [40] }],
    [79, 92, { spratovi: 2, zid: '#e0d4f0', krov: '#9a4a34', radnja: { tekst: 'SALON NADA', boja: '#7a2a6a', tenda: ['#c84a9a', '#f4f4f4'] } }],
    [90, 92, { spratovi: 3, zid: '#f0e0d0', krov: '#c0603a', radnja: { tekst: 'BUREK', boja: '#8a3a1a', tenda: ['#d43a3a', '#ffd23f'] }, dimnjaci: [20, 64] }],
    [96, 90, { spratovi: 2, zid: '#eadfc4', krov: '#a8483a', kapci: '#3f7a4a', radnja: { tekst: 'AGENCIJA MORE', boja: '#1a7a9a', tenda: ['#2ab0d0', '#f4f4f4'] }, cvece: true, mansarde: [36] }],
    [102, 112, { spratovi: 4, zid: '#d8d0c0', krov: '#8e8e96', ravan: true, krovH: 10, radnja: { tekst: 'ROBNA KUĆA', boja: '#1a3a6a', tenda: ['#3a5a9a', '#ffd23f'] } }],
  ];
  for (const [tx, w, o] of jug) zgrada(tx * 16 + 4, 58 * 16, w, Object.assign({ ukras: '#fff4dc' }, o));
  MESTA.banka = { x: 67 * 16 + 4 + 46, y: 58 * 16 };
  MESTA.autoskola = { x: 73 * 16 + 4 + 46, y: 58 * 16 };
  MESTA.agencija = { x: 96 * 16 + 4 + 45, y: 58 * 16 };
  MESTA.kafe = { x: 67 * 16 + 2 + 46, y: 40 * 16 };
  // vrata radnji (sredina zgrade, na trotoaru)
  MESTA.apoteka = { x: 61 * 16 + 2 + 46, y: 34 * 16 }; MESTA.knjizara = { x: 73 * 16 + 4 + 45, y: 40 * 16 };
  MESTA.salon = { x: 79 * 16 + 4 + 46, y: 58 * 16 }; MESTA.burek = { x: 90 * 16 + 4 + 46, y: 58 * 16 }; MESTA.robna = { x: 102 * 16 + 4 + 56, y: 58 * 16 };
  // ---- severna strana Ulice lipa: kuće i jedna veća zgrada ----
  const S = 15 * 16 + 14;
  const k1 = [
    { zid: '#f3e6c6', krov: '#b5442f', kapci: '#3f7a4a', vrata: '#6b3f20', kapijaTip: 'drvo', kapijaC: '#7a4a28', drvo: 0 },
    { zid: '#e3ebf2', krov: '#9a4a34', kapci: '#3a5a9a', vrata: '#3a5a9a', kapijaTip: 'metal', kapijaC: '#3a5a9a', drvo: 2 },
    { zid: '#f0d890', krov: '#c0603a', kapci: '#6b3f20', vrata: '#5a3418', kapijaTip: 'drvo', kapijaC: '#8a5a30', drvo: 1 },
    { zid: '#e8c0b0', krov: '#a8483a', kapci: '#3f7a4a', vrata: '#3f7a4a', kapijaTip: 'metal', kapijaC: '#3f7a4a', drvo: 0 },
    { zid: '#d8e0b8', krov: '#b85a40', kapci: '#7a2a2a', vrata: '#7a2a2a', kapijaTip: 'drvo', kapijaC: '#6b3f20', drvo: 2 },
  ];
  const k2 = [
    { zid: '#f6ecd4', krov: '#b5442f', kapci: '#3f7a4a', drvo: 0 },
    { zid: '#dce8f0', krov: '#8a4a3a', kapci: '#7a2a2a', vrata: '#3a5a9a', sanduce: '#c8302a', drvo: 2 },
    { zid: '#f2dcc8', krov: '#a8483a', kapci: '#3a5a9a', vrata: '#3f7a4a', sanduce: '#3f7a4a', drvo: 1, kokoske: true },
    { zid: '#f0e6b8', krov: '#9a4a34', kapci: '#5a3418', sanduce: '#e0a020', drvo: 0, kokoske: true },
  ];
  MESTA.adrese = {};
  kuca2(22, S, k2[0], 1); kuca1(172, S, k1[0], 3);
  kuca1(410, S, k1[1], 5); kuca2(552, S, k2[1], 7);
  zgrada(724, S, 128, { spratovi: 2, zid: '#f0e0b0', ukras: '#fff8e0', krov: '#9a4a34', radnja: { tekst: 'POŠTA', boja: '#c8a020', slova: '#1a1a1a', tenda: ['#f0c030', '#2a2a2a'] }, timpanon: true, mansarde: [30, 86] });
  MESTA.adrese[9] = { x: 788, y: S + 4 };
  MESTA.posta = { x: 724 + 64, y: S };
  kuca1(870, S, k1[2], 11); kuca2(1012, S, k2[2], 13); kuca1(1160, S, k1[3], 15);
  kuca2(1468, S, k2[3], 17); kuca1(1618, S, k1[4], 19);
  MESTA.ljubicaKuca = { x: 172 + 32, y: S };
  MESTA.mojaKuca = { x: 410 + 32, y: S };

  // ---- Glavni trg: fontana, cveće, klupe, lampe, drveće ----
  const fx = 46 * 16, fy = 47 * 16;
  addObj(sprite('fontana', 80, 56, () => fontanaArt(40, 50)), null, fx - 40, fy - 50, fy, { x: fx - 33, y: fy - 18, w: 66, h: 18 });
  MESTA.fontana = { x: fx, y: fy - 10 };
  for (const [x, y] of [[33, 44], [33, 49], [58, 44], [58, 49]]) klupa(x * 16, y * 16);
  for (const [x, y] of [[35, 42], [56, 42], [35, 54], [56, 54], [26, 36], [64, 36], [26, 56], [64, 56]]) lampa2(x * 16 + 8, y * 16);
  for (let x = 28; x <= 64; x += 6) if (x < 42 || x > 50) drvo(x * 16 + 8, 57 * 16 + 10);
  for (let y = 40; y <= 54; y += 7) drvo(25 * 16 + 10, y * 16 + 8, 0);
  addObj(sprite('kiosk', 40, 40, () => kioskArt(5, 36)), null, 62 * 16 - 5, 52 * 16 - 36, 52 * 16, { x: 62 * 16, y: 52 * 16 - 20, w: 30, h: 20 });
  // porta i dvorišta
  for (const [x, y] of [[26, 25], [35, 29], [40, 24], [57, 24], [65, 24], [76, 25], [71, 30]]) drvo(x * 16, y * 16, hrand(x, y) < 0.3 ? 1 : 0);
  for (const [x, y] of [[28, 32], [33, 32], [64, 31], [71, 31], [78, 31]]) zbun(x * 16, y * 16);
  // ---- korzo: drvored, lampe, klupe, bašte kafića ----
  for (let x = 69; x < MW; x += 5) { if (x >= 84 && x <= 90) continue; drvo(x * 16 + 8, 44 * 16 + 8); }
  for (let x = 71; x < MW; x += 5) { if (x >= 84 && x <= 90) continue; lampa(x * 16 + 8, 44 * 16 + 4); }
  for (let x = 72; x < MW; x += 10) { if (x >= 84 && x <= 90) continue; klupa(x * 16 + 2, 47 * 16 + 12); }
  for (const [x, c] of [[68, '#c8302a'], [71, '#f4f4f4'], [74, '#3a5a9a'], [80, '#f0a020'], [83, '#c8302a'], [92, '#d43a3a'], [95, '#f4f4f4'], [104, '#3a5a9a'], [107, '#ffd23f']]) {
    const sx = x * 16, sy = 49 * 16 + 12;
    addObj(sprite('suncobran' + c, 40, 44, () => suncobranArt(20, 40, c)), null, sx - 20, sy - 40, sy, { x: sx - 12, y: sy - 8, w: 24, h: 8 });
  }
  // ---- pijaca ----
  const tende = [['#d43a3a', '#f4f4f4'], ['#3a7a4a', '#f4f4f4'], ['#3a5a9a', '#f4f4f4'], ['#f0a020', '#f4f4f4']];
  let ti = 0;
  MESTA.tezge = [];
  for (const y of [26, 31, 36]) for (let x = 91; x <= 106; x += 4) { const t = tende[ti++ % 4]; const px = x * 16, py = y * 16; MESTA.tezge.push({ x: px + 20, y: py, tx: x, ty: y }); addObj(sprite('tezga' + t[0], 52, 52, () => tezgaArt2(6, 48, t[0], t[1])), null, px - 6, py - 48, py, { x: px, y: py - 14, w: 40, h: 14 }); }
  addObj(sprite('pijacaZnak', 74, 50, () => signArt(37, 47, 'GRADSKA PIJACA', 'SVAKI DAN 6-14H', '#2a6a3a')), null, 91 * 16 - 37, 39 * 16 + 6 - 47, 39 * 16 + 6, { x: 91 * 16 - 2, y: 39 * 16 + 2, w: 5, h: 4 });
  for (const [x, y] of [[90, 22], [109, 22], [109, 38]]) drvo(x * 16 + 8, y * 16 + 8);
  // ---- park ----
  const [sx, sy] = [10 * 16, 38 * 16 + 10];
  addObj(sprite('spomenik', 48, 90, () => spomenikArt(24, 84)), null, sx - 24, sy - 84, sy, { x: sx - 21, y: sy - 10, w: 42, h: 12 });
  MESTA.spomenik = { x: sx, y: sy };
  // humke zemlje (u nekima su crvi)
  MESTA.humke = [[56, 400], [240, 480], [256, 800], [560, 1232], [960, 1248], [120, 900], [1200, 1240], [1500, 1250]].map(p => ({ x: p[0], y: p[1] }));
  srand(42);
  for (let i = 0; i < 34; i++) {
    const x = 16 + Math.floor(rnd() * 18 * 16), y = 22 * 16 + Math.floor(rnd() * 35 * 16);
    const t = getT(Math.floor(x / 16), Math.floor(y / 16)), t2 = getT(Math.floor(x / 16), Math.floor((y - 12) / 16));
    if (t !== TL.GRASS || t2 !== TL.GRASS) continue;
    if (Math.hypot(x - sx, y - sy) < 100) continue;
    if (MESTA.humke.some(h => Math.hypot(x - h.x, y - h.y) < 34)) continue;
    if (SV.objs.some(o => Math.abs(o.sortY - y) < 18 && Math.abs(o.dx + o.w / 2 - x) < 22)) continue;
    drvo(x, y, rnd() < 0.25 ? 2 : rnd() < 0.3 ? 1 : 0);
  }
  for (const [x, y] of [[6, 36], [12, 36], [6, 41], [12, 41]]) klupa(x * 16, y * 16 + 4);
  for (const [x, y] of [[8, 30], [11, 46], [8, 23], [11, 55]]) lampa(x * 16 + 8, y * 16);
  addObj(sprite('ljuljaska', 36, 34, () => ljuljaskaArt(2, 32)), null, 3 * 16 - 2, 49 * 16 - 32, 49 * 16, { x: 3 * 16, y: 49 * 16 - 6, w: 32, h: 6 });
  addObj(sprite('tobogan', 44, 32, () => toboganArt(4, 30)), null, 5 * 16 - 4, 53 * 16 - 30, 53 * 16, { x: 5 * 16, y: 53 * 16 - 8, w: 40, h: 8 });
  // ---- ulice: lampe na trotoarima ----
  for (let x = 33; x < MW; x += 9) { if (x >= 84 && x <= 90) continue; lampa(x * 16 + 4, 20 * 16 + 14); }
  for (let x = 4; x < MW; x += 9) { if ((x >= 19 && x <= 25) || (x >= 84 && x <= 90) || (x >= 43 && x <= 48)) continue; lampa(x * 16 + 4, 58 * 16 + 14); }
  for (let y = 24; y < 58; y += 8) { lampa(20 * 16 + 4, y * 16 + 8); lampa(89 * 16 + 4, y * 16 + 8); }
  // ---- kej: drveće, klupe, lampe, ograda ----
  for (let x = 3; x < MW; x += 10) { if ((x >= 18 && x <= 25) || (x >= 42 && x <= 49)) continue; drvo(x * 16 + 8, 63 * 16 + 14, 0); }
  for (let x = 5; x < MW; x += 12) { if ((x >= 18 && x <= 25) || (x >= 42 && x <= 49)) continue; klupa(x * 16, 65 * 16 + 4); }
  for (let x = 8; x < MW; x += 12) { if ((x >= 18 && x <= 25) || (x >= 42 && x <= 49)) continue; lampa(x * 16 + 4, 65 * 16 + 6); }
  for (let x = 0; x < MW; x += 2) { if ((x >= 19 && x <= 24) || (x >= 43 && x <= 47)) continue; addObj(sprite('ograda', 32, 16, () => ogradaArt(0, 15, 32)), null, x * 16, 66 * 16 - 15, 66 * 16 - 1, null); }
  for (const [x, y] of [[43, 66], [48, 66], [43, 74], [48, 74]]) lampa2(x * 16 + 8, y * 16 + 2);
  // ---- druga obala ----
  for (let x = 3; x < MW; x += 12) { if ((x >= 18 && x <= 33) || (x >= 42 && x <= 49) || (x >= 76 && x <= 86)) continue; drvo(x * 16 + Math.floor(hrand(x, 9) * 30), 77 * 16 + Math.floor(hrand(x, 8) * 20), hrand(x, 7) < 0.3 ? 2 : 0); }
  for (let x = 1; x < MW; x += 3) if (!((x >= 19 && x <= 25) || (x >= 43 && x <= 48))) SV.decals.push(((xx) => () => reedsArt(xx, 75 * 16 + 6))(x * 16 + 6));

  gradPosle();              // posle.js: policija, magacin, teren, oglasna tabla

  // ---- imena delova grada ----
  zone(0, 0, MW - 1, 20, 'ULICA LIPA');
  zone(0, 21, 19, 57, 'GRADSKI PARK');
  zone(20, 21, 24, 65, 'BULEVAR');
  zone(25, 21, 66, 57, 'GLAVNI TRG');
  zone(67, 21, 84, 39, 'GLAVNI TRG');
  zone(67, 40, MW - 1, 49, 'KORZO');
  zone(90, 21, MW - 1, 39, 'GRADSKA PIJACA');
  zone(85, 21, 89, 57, 'PIJAČNA ULICA');
  zone(67, 50, MW - 1, 57, 'KORZO');
  zone(0, 58, MW - 1, 62, 'OBALSKA ULICA');
  zone(0, 63, MW - 1, 65, 'KEJ');
  zone(44, 66, 47, 73, 'MOST LJUBAVI');
  zone(20, 66, 24, 73, 'VELIKI MOST');
  zone(0, 66, MW - 1, 73, 'REKA TIHARA');
  zone(52, 87, 69, 95, 'FUDBALSKI TEREN');
  zone(0, 82, MW - 1, 86, 'RIBARSKA ULICA');
  zone(0, 74, MW - 1, MH - 1, 'DRUGA OBALA');
  MESTA.start = { x: 46 * 16, y: 52 * 16 };
  MESTA.pekaraVrata = { x: 1315, y: 40 * 16 };
  MESTA.kejKlupa = { x: 77 * 16 + 11, y: 65 * 16 + 4 };       // ovde je Filip zaboravio olovku
  MESTA.novcanik = { x: 1630, y: 1036 };                      // Banetov izgubljeni novčanik
  MESTA.skrovista = [{ x: 1022, y: 842, ime: 'IZA KIOSKA' }, { x: 690, y: 778, ime: 'KOD FONTANE' }, { x: 412, y: 1040, ime: 'KOD VELIKOG MOSTA' },
    { x: 540, y: 600, ime: 'KOD CRKVE' }, { x: 1400, y: 880, ime: 'NA KORZOU' }, { x: 1440, y: 280, ime: 'U ULICI LIPA' }];
  // novčanik je u jednom od ovih mesta na istočnom keju (svaki put drugde)
  MESTA.novcanikMesta = [{ x: 1630, y: 1032 }, { x: 1530, y: 1040 }, { x: 1720, y: 1030 }, { x: 1440, y: 1032 }];
  MESTA.guske = [{ x: 600, y: 1246 }, { x: 650, y: 1258 }, { x: 900, y: 1250 }];

  SV.bg = makeSpr(SV.pw, SV.ph, () => {
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) drawTile(SV.tiles[ty * MW + tx], tx, ty);
    for (const d of SV.decals) d();
  });
}

function addGradskaKuca(x, G, w) {
  const sw = w + 40, sh = 210;
  const d = makeSpr(sw, sh, () => gradskaKucaArt(20, sh - 6, w, false)), n = makeSpr(sw, sh, () => gradskaKucaArt(20, sh - 6, w, true));
  addObj(d, n, x - 20, G - (sh - 6), G, { x: x - 2, y: G - 92, w: w + 4, h: 92 });
  SV.lights.push({ x: x + w / 2, y: G - 70, r: 70, c: 'rgba(255,220,150,0.25)' }, { x: x + w / 2, y: G - 10, r: 50, c: 'rgba(255,210,120,0.25)' });
  MESTA.gradskaKuca = { x: x + w / 2, y: G };
}
function addCrkva(x, G, w) {
  const sw = w + 20, sh = 260;
  const d = makeSpr(sw, sh, () => crkvaArt(10, sh - 6, w, false)), n = makeSpr(sw, sh, () => crkvaArt(10, sh - 6, w, true));
  addObj(d, n, x - 10, G - (sh - 6), G, { x: x - 2, y: G - 70, w: w + 4, h: 70 });
  SV.lights.push({ x: x + w / 2, y: G - 60, r: 50, c: 'rgba(255,180,90,0.25)' });
  MESTA.crkva = { x: x + w / 2, y: G };
}

function imeMesta(x, y) {
  for (const z of SV.zone) if (x >= z.x0 && x < z.x1 && y >= z.y0 && y < z.y1) return z.ime;
  return null;
}

// ---------------------------------------------------------------------
//  Unutrašnjost pekare (16 x 11 pločica)
// ---------------------------------------------------------------------
function buildPekara() {
  SV = MAPE.pekara = novaMapa('pekara', 16, 11);
  SV.indoor = true;
  fillT(0, 0, 15, 10, TL.WALL);
  fillT(1, 1, 14, 2, TL.FACE);
  fillT(1, 3, 14, 9, TL.TILEF);
  fillT(7, 10, 8, 10, TL.MAT);
  SV.decals.push(() => policeArt(24, 18, 88));
  // vitrina sa pecivom (prodavac stoji iza nje)
  addObj(sprite('pult', 104, 40, () => pultArt(4, 36, 96)), null, 28, 98 - 36, 98, { x: 30, y: 84, w: 96, h: 14 });
  // peć
  addObj(sprite('pec', 72, 64, () => pecArt(36, 62)), null, 188 - 36, 62 - 62, 62, { x: 160, y: 30, w: 58, h: 32 });
  SV.lights.push({ x: 188, y: 50, r: 60, c: 'rgba(255,140,40,0.35)' });
  // sto za mešenje testa
  addObj(sprite('stoTesto', 76, 44, () => stoTestoArt(6, 40)), null, 164 - 6, 128 - 40, 128, { x: 164, y: 106, w: 64, h: 22 });
  // vreće brašna i saksija
  addObj(sprite('vreca', 20, 22, () => vrecaArt(10, 20)), null, 232 - 10, 150 - 20, 150, { x: 224, y: 140, w: 16, h: 10 });
  addObj(sprite('vreca', 20, 22, () => vrecaArt(10, 20)), null, 214 - 10, 156 - 20, 156, { x: 206, y: 146, w: 16, h: 10 });
  addObj(sprite('saksija', 16, 20, () => plantArt(8, 18)), null, 24 - 8, 156 - 18, 156, { x: 18, y: 148, w: 12, h: 8 });
  SV.zone.push({ x0: 0, y0: 0, x1: SV.pw, y1: SV.ph, ime: 'PEKARA ZORA' });
  MESTA.pekaraUlaz = { x: 128, y: 158 };
  MESTA.pekaraSto = { x: 196, y: 134 };
  SV.bg = makeSpr(SV.pw, SV.ph, () => {
    for (let ty = 0; ty < SV.h; ty++) for (let tx = 0; tx < SV.w; tx++) drawTile(SV.tiles[ty * SV.w + tx], tx, ty);
    for (const d of SV.decals) d();
  });
}

// ---------------------------------------------------------------------
//  Tvoja kuća iznutra (12 x 9 pločica)
// ---------------------------------------------------------------------
function buildKuca() {
  SV = MAPE.kuca = novaMapa('kuca', 12, 9);
  SV.indoor = true;
  fillT(0, 0, 11, 8, TL.WALL);
  fillT(1, 1, 10, 2, TL.FACE);
  fillT(1, 3, 10, 7, TL.TILEF);
  fillT(5, 8, 6, 8, TL.MAT);
  SV.tilef = 'drvo';
  SV.decals.push(() => kucaZidArt());
  // krevet (levo gore), ormar, sto sa stolicama, TV, tepih
  addObj(sprite('krevet', 30, 44, () => krevetArt(2, 42)), null, 18, 92 - 42, 92, { x: 20, y: 52, w: 26, h: 40 });
  addObj(sprite('ormar', 32, 46, () => ormarArt(2, 44)), null, 150, 60 - 44, 60, { x: 152, y: 44, w: 28, h: 16 });
  addObj(sprite('stoKuca', 44, 30, () => stoKucaArt(4, 28)), null, 96, 112 - 28, 112, { x: 100, y: 98, w: 36, h: 14 });
  addObj(sprite('tv', 28, 34, () => tvArt(2, 32)), null, 108, 60 - 32, 60, { x: 110, y: 48, w: 24, h: 12 });
  addObj(sprite('saksija', 16, 20, () => plantArt(8, 18)), null, 160 - 8, 126 - 18, 126, { x: 154, y: 118, w: 12, h: 8 });
  SV.zone.push({ x0: 0, y0: 0, x1: SV.pw, y1: SV.ph, ime: 'TVOJA KUĆA' });
  MESTA.kucaUlaz = { x: 96, y: 126 };
  MESTA.krevet = { x: 34, y: 100 };
  SV.bg = makeSpr(SV.pw, SV.ph, () => {
    for (let ty = 0; ty < SV.h; ty++) for (let tx = 0; tx < SV.w; tx++) drawTile(SV.tiles[ty * SV.w + tx], tx, ty);
    for (const d of SV.decals) d();
  });
}

// ---------------------------------------------------------------------
//  Banka iznutra (18 x 12 pločica): šalteri levo i desno, sef u sredini
// ---------------------------------------------------------------------
function buildBanka() {
  SV = MAPE.banka = novaMapa('banka', 18, 12);
  SV.indoor = true;
  fillT(0, 0, 17, 11, TL.WALL);
  fillT(1, 1, 16, 2, TL.FACE);
  fillT(1, 3, 16, 10, TL.TILEF);
  fillT(8, 11, 9, 11, TL.MAT);
  SV.decals.push(() => bankaZidArt(SV.pw));
  addObj(sprite('bankaPult', 92, 34, () => bankaPultArt(2, 32, 88)), null, 22, 84 - 32, 84, { x: 24, y: 70, w: 88, h: 14 });
  addObj(sprite('bankaPult', 92, 34, () => bankaPultArt(2, 32, 88)), null, 174, 84 - 32, 84, { x: 176, y: 70, w: 88, h: 14 });
  for (const [x, y] of [[26, 166], [262, 166]]) addObj(sprite('saksija', 16, 20, () => plantArt(8, 18)), null, x - 8, y - 18, y, { x: x - 6, y: y - 8, w: 12, h: 8 });
  SV.lights.push({ x: 144, y: 40, r: 70, c: 'rgba(255,230,160,0.25)' });
  SV.zone.push({ x0: 0, y0: 0, x1: SV.pw, y1: SV.ph, ime: 'BANKA' });
  MESTA.bankaUlaz = { x: 144, y: 174 };
  MESTA.bankaSef = { x: 144, y: 62 };
  SV.bg = makeSpr(SV.pw, SV.ph, () => {
    for (let ty = 0; ty < SV.h; ty++) for (let tx = 0; tx < SV.w; tx++) drawTile(SV.tiles[ty * SV.w + tx], tx, ty);
    for (const d of SV.decals) d();
  });
}

function napraviSvet() {
  buildAerodrom();
  buildBanka();
  buildKuca();
  buildPekara();
  buildRadnje();          // radnje.js (posle banke)
  buildPosle();           // posle.js: policija i magacin
  buildGrad();          // grad poslednji, da SV ostane grad
}
