'use strict';
// =====================================================================
//  LIKOVI I ŽIVOTINJE
//  Svaki lik ima raspored: gde je u koje doba dana (i zavisi od zadatka).
// =====================================================================

const sat = () => (S.time % 1440) / 60;
const izmedju = (a, b) => sat() >= a && sat() < b;

const LOOK = {
  ljubica: { hairStyle: 'none', hat: 'marama', hatC: '#7a3a5a', dress: '#3d5a8a', shoes: '#1a1a1a' },
  rade:    { hairStyle: 'short', hair: '#3a2a1a', hat: 'cap', hatC: '#f4f4f4', shirt: '#f4f4f4', apron: '#d8c8a8', pants: '#4a4a54', mustache: true, mustacheC: '#3a2a1a' },
  smilja:  { hairStyle: 'curly', hair: '#c4c4c4', dress: '#8a3a4a', shoes: '#3a2a1a' },
  zika:    { hairStyle: 'short', hair: '#6b4a2a', hat: 'cap', hatC: '#1d3a7a', shirt: '#2f5aa8', pants: '#1d2a4a', mustache: true, mustacheC: '#4a2f1d' },
  pera:    { hairStyle: 'short', hair: '#c8c8c8', beard: 'full', hat: 'cap', hatC: '#4a5a3a', shirt: '#c8b890', vest: '#5a6a3a', pants: '#3a3a2a', shoes: '#2a2a1a' },
  mile:    { hairStyle: 'bald', hair: '#7a5a3a', glasses: true, shirt: '#3f8a5a', pants: '#333340' },
  voce:    { hairStyle: 'short', hair: '#2a1a10', shirt: '#d43a3a', apron: '#f4f4f4', pants: '#3a3a44' },
  povrce:  { hairStyle: 'none', hat: 'marama', hatC: '#e0a020', dress: '#3a7a4a', shoes: '#2a1a10' },
  mlecno:  { hairStyle: 'bald', hair: '#5a4a3a', mustache: true, mustacheC: '#3a2a1a', shirt: '#f4f4f4', vest: '#5a3418', pants: '#3a3a44' },
  jaja:    { hairStyle: 'long', hair: '#c08a3e', shirt: '#f0c030', pants: '#2f4a8a' },
  luka:    { hairStyle: 'short', hair: '#c08a3e', shirt: '#e0503a', pants: '#2f4a8a', short: true, shoes: '#f0f0f0' },
  masa:    { hairStyle: 'long', hair: '#4a2f1d', dress: '#e080b0', shoes: '#f0f0f0' },
  ivan:    { hairStyle: 'curly', hair: '#1a1a1a', shirt: '#3f9a4a', pants: '#3a3a44', short: true },
  sara:    { hairStyle: 'long', hair: '#e8d070', dress: '#8a4ad0', shoes: '#f0f0f0' },
  nikola:  { hairStyle: 'short', hair: '#6b3b1e', hat: 'capBack', hatC: '#d43a3a', shirt: '#f0c030', pants: '#2f64d6', short: true },
  ana:     { hairStyle: 'long', hair: '#6b3b1e', shirt: '#f4f4f4', apron: '#1a1a1e', pants: '#1a1a1e' },
  bane:    { hairStyle: 'short', hair: '#2a1a10', hat: 'cap', hatC: '#1d2a5a', shirt: '#4a6ab0', pants: '#1d2a5a', mustache: true, mustacheC: '#2a1a10', shoes: '#1a1a1a' },
  stevan:  { hairStyle: 'bald', hair: '#9a9a9a', beard: 'full', shirt: '#2a2a30', pants: '#2a2a30', shoes: '#1a1a1a' },
  filip:   { hairStyle: 'long', hair: '#1a1a1a', stubble: true, shirt: '#e8e0c8', vest: '#8a3a2a', pants: '#3a3a44' },
  jocke:   { hairStyle: 'slick', hair: '#3a2a1a', glasses: true, shirt: '#f4f4f4', stripe: true, pants: '#2a2a34', shoes: '#1a1a1a' },
  vesna:   { hairStyle: 'curly', hair: '#c0392b', shirt: '#2ab0d0', pants: '#f4f4f4' },
  sumar:   { hairStyle: 'short', hair: '#5a3a1a', beard: 'full', hat: 'sajkaca', hatC: '#3a5a2a', shirt: '#4a6a3a', vest: '#6a4a2a', pants: '#3a3a2a', shoes: '#2a1a10' },
  sone:    { hairStyle: 'mohawk', hair: '#1a1a1a', stubble: true, shirt: '#e8e8e8', short: true, pants: '#2a3a6a', shoes: '#f0f0f0' },
  desa:    { hairStyle: 'curly', hair: '#e0e0e0', glasses: true, dress: '#4a7a5a', shoes: '#2a1a10' },
};
// prolaznici koji dođu da gledaju dvoboj
const PROLAZNICI = [
  { hairStyle: 'short', hair: '#3a2a1a', shirt: '#d47a3a', pants: '#3a3a44' },
  { hairStyle: 'long', hair: '#c08a3e', dress: '#3a8ad0', shoes: '#f0f0f0' },
  { hairStyle: 'bald', hair: '#8a8a8a', mustache: true, shirt: '#7a8a5a', pants: '#3a3a2a' },
  { hairStyle: 'curly', hair: '#2a1a10', shirt: '#c83a7a', pants: '#2a2a3a' },
  { hairStyle: 'slick', hair: '#6b3b1e', shirt: '#3f9a8a', pants: '#2a2a34' },
  { hairStyle: 'short', hair: '#e8d070', hat: 'capBack', hatC: '#2a6ad0', shirt: '#f0c030', pants: '#2f4a8a', short: true },
];
const DECA_SKRIVENA = ['ivan', 'sara', 'nikola'];

// gde(): { mapa, area: {x,y,w,h} } za šetnju, ili { mapa, stoji: {x,y,dir} }, ili null (nije tu)
const NPC_DEF = {
  ljubica: { ime: 'BABA LJUBICA', vreme: [7, 20], gde: () => izmedju(7, 20) ? { mapa: 'grad', area: { x: 160, y: 262, w: 120, h: 8 } } : null },
  rade: { ime: 'PEKAR RADE', vreme: [6, 20], gde: () => {
    if (!izmedju(6, 20)) return null;
    const q = S.q.rade;
    if (q === 0) return { mapa: 'grad', area: { x: 1285, y: 652, w: 60, h: 34 } };
    if (q === 1) return { mapa: 'pekara', stoji: { x: 196, y: 100, dir: 'down' } };
    return { mapa: 'pekara', stoji: { x: 80, y: 78, dir: 'down' } };
  } },
  smilja: { ime: 'TETA SMILJA', vreme: [6, 20], gdeOpis: 'NA PIJACI 6-15H, U PARKU 15-20H', gde: () => izmedju(6, 15) ? { mapa: 'grad', area: { x: 1708, y: 430, w: 36, h: 150 } } : izmedju(15, 20) ? { mapa: 'grad', area: { x: 112, y: 668, w: 66, h: 16 } } : null },
  zika: { ime: 'POŠTAR ŽIKA', vreme: [7, 19], gde: () => izmedju(7, 19) ? { mapa: 'grad', area: { x: 704, y: 262, w: 160, h: 8 } } : null },
  pera: { ime: 'ČIKA PERA', vreme: [5, 21], gde: () => izmedju(5, 21) ? { mapa: 'grad', area: { x: 884, y: 1030, w: 124, h: 14 } } : null },
  mile: { ime: 'KIOSKAR MILE', vreme: [6, 22], gde: () => izmedju(6, 22) ? { mapa: 'grad', stoji: { x: 1007, y: 846, dir: 'down' } } : null },
  luka: { ime: 'LUKA', vreme: [9, 19], gde: () => izmedju(9, 19) ? { mapa: 'grad', area: { x: 40, y: 796, w: 60, h: 36 } } : null },
  masa: { ime: 'MAŠA', vreme: [9, 19], gde: () => izmedju(9, 19) ? { mapa: 'grad', area: { x: 40, y: 796, w: 60, h: 36 } } : null },
  ana: { ime: 'KONOBARICA ANA', vreme: [12, 23], gde: () => izmedju(12, 23) ? { mapa: 'grad', area: { x: 1090, y: 660, w: 80, h: 20 } } : null },
  bane: { ime: 'POLICAJAC BANE', vreme: [7, 21], gde: () => izmedju(7, 21) ? { mapa: 'grad', area: { x: 340, y: 1030, w: 40, h: 14 } } : null },
  stevan: { ime: 'CRKVENJAK STEVAN', vreme: [7, 19], gde: () => izmedju(7, 19) ? { mapa: 'grad', area: { x: 440, y: 558, w: 80, h: 14 } } : null },
  filip: { ime: 'SLIKAR FILIP', vreme: [9, 19], gde: () => izmedju(9, 19) ? { mapa: 'grad', stoji: { x: 728, y: 1110, dir: 'right' } } : null },
  jocke: { ime: 'INSTRUKTOR JOCKE', vreme: [8, 18], gde: () => izmedju(8, 18) ? { mapa: 'grad', stoji: { x: MESTA.autoskola.x + 28, y: MESTA.autoskola.y + 12, dir: 'down' } } : null },
  vesna: { ime: 'AGENTKINJA VESNA', vreme: [8, 20], gde: () => izmedju(8, 20) ? { mapa: 'grad', stoji: { x: MESTA.agencija.x + 28, y: MESTA.agencija.y + 12, dir: 'down' } } : null },
  // borbene misije
  sumar: { ime: 'ŠUMAR MITAR', vreme: [6, 20], gde: () => S.flags.svinjaPobegla && S.q.svinja < 2 && izmedju(6, 20) ? { mapa: 'grad', stoji: { x: 300, y: 606, dir: 'left' } } : null },
  sone: { ime: 'KAVGADŽIJA ŠONE', vreme: [10, 21], gde: () => {
    if (dvoboj || brojPomoci() < DVOBOJ_POSLE || !izmedju(10, 21)) return null;
    return S.q.dvoboj === 2 ? { mapa: 'grad', area: { x: 1130, y: 700, w: 300, h: 20 } } : { mapa: 'grad', stoji: { x: ARENA.x + 40, y: ARENA.y + 4, dir: 'left' } };
  } },
  desa: { ime: 'BAKA DESA', vreme: [8, 20], gde: () => brojPomoci() >= BANKA_POSLE && izmedju(8, 20) ? { mapa: 'grad', stoji: { x: MESTA.banka.x - 24, y: MESTA.banka.y + 14, dir: 'down' } } : null },
};
// radno vreme lika, npr. '9-19H'
function radnoVreme(id) { const d = NPC_DEF[id]; return d && d.vreme ? d.vreme[0] + '-' + d.vreme[1] + 'H' : ''; }
// kad lik nije tu zbog sata: 'DOLAZI U 12H' (ili 'DOLAZI SUTRA U 9H')
function dolaziU(id) {
  const d = NPC_DEF[id]; if (!d || !d.vreme || izmedju(d.vreme[0], d.vreme[1])) return null;
  return (sat() >= d.vreme[1] ? 'DOLAZI SUTRA U ' : 'DOLAZI U ') + d.vreme[0] + 'H';
}
// deca koja se kriju (zadatak Luke i Maše): vide se samo dok traje igra žmurke
DECA_SKRIVENA.forEach((id, i) => {
  NPC_DEF[id] = { ime: id.toUpperCase(), dete: true, gde: () => {
    const q = S.q.deca;
    if (!q || !izmedju(9, 19)) return null;
    if (q === 1 && !S.nadjena.includes(id)) { const s = MESTA.skrovista[(S.flags.skrovista || [0, 1, 2])[i]]; return { mapa: 'grad', stoji: { x: s.x, y: s.y, dir: 'down' } }; }
    return { mapa: 'grad', area: { x: 40, y: 796, w: 60, h: 36 } };
  } };
});
// prodavci na pijaci (indeks tezge iz MESTA.tezge)
const PRODAVCI = [
  { id: 'voce', ime: 'VOĆAR', tezga: 0, roba: [['jabuke', 40], ['kruske', 30]] },
  { id: 'povrce', ime: 'POVRTARKA', tezga: 3, roba: [['paradajz', 50], ['paprika', 40]] },
  { id: 'mlecno', ime: 'SIRAR', tezga: 9, roba: [['sir', 100], ['kajmak', 120]] },
  { id: 'jaja', ime: 'PRODAVAC JAJA', tezga: 11, roba: [['jaja', 60], ['med', 150]] },
];
const PIJACA_RADI = () => izmedju(6, 15);

let NPCS = [], ZIVOTINJE = [], efekti = [];

function napraviLikove() {
  NPCS = [];
  for (const id in NPC_DEF) NPCS.push(noviLik(id, NPC_DEF[id].ime, NPC_DEF[id].gde));
  for (const p of PRODAVCI) {
    const t = MESTA.tezge[p.tezga];
    NPCS.push(noviLik(p.id, p.ime, () => PIJACA_RADI() ? { mapa: 'grad', stoji: { x: t.x, y: t.y - 16, dir: 'down' } } : null, p));
  }
  napraviZivotinje();
}
function noviLik(id, ime, gde, prodavac) {
  return { id, ime, gde, prodavac, look: LOOK[id], x: 0, y: 0, dir: 'down', step: 0, stepT: 0, tx: 0, ty: 0, wait: 0, cw: 8, ch: 5, mapa: null, vidljiv: false, kljuc: '', cilj: null };
}

function updateLikovi(dt) {
  for (const n of NPCS) {
    if (dvoboj && dvoboj.publika.includes(n)) { n.step = 0; n.dir = dirFrom(ARENA.x - n.x, ARENA.y - n.y); continue; }
    const c = n.gde(), k = c ? c.mapa + ':' + JSON.stringify(c.area || c.stoji) : '-';
    if (k !== n.kljuc) {
      n.kljuc = k; n.cilj = c;
      if (!c) { n.vidljiv = false; continue; }
      n.vidljiv = true;
      const p = c.stoji || { x: c.area.x + c.area.w / 2, y: c.area.y + c.area.h / 2 };
      // ako se lik vidi na ekranu, ne skače, nego polako ide; inače se samo pojavi
      const naEkranu = n.mapa === SV.id && c.mapa === SV.id && Math.abs(n.x - player.x) < W && Math.abs(n.y - player.y) < H;
      if (!naEkranu) { n.x = p.x; n.y = p.y; }
      n.mapa = c.mapa; n.tx = p.x; n.ty = p.y; n.wait = 1 + Math.random() * 2;
    }
    if (!n.vidljiv || n.mapa !== SV.id) continue;
    const c2 = n.cilj, d = dist(n.x, n.y, player.x, player.y);
    if (n.id && DECA_SKRIVENA.includes(n.id) && S.q.deca === 1 && !S.nadjena.includes(n.id) && d < 70 && (player.running || S.naBiciklu) && !dialog) { deteBezi(n); continue; }
    if (d < 34 && !n.prodavac) { n.step = 0; n.dir = dirFrom(player.x - n.x, player.y - n.y); continue; }
    if (c2.stoji) {
      if (walkTo(n, c2.stoji.x, c2.stoji.y, 30, dt)) {
        if (dist(n.x, n.y, c2.stoji.x, c2.stoji.y) > 3) { n.x = c2.stoji.x; n.y = c2.stoji.y; }   // zaglavio: samo pređi na mesto
        n.dir = c2.stoji.dir; n.step = 0;
      }
      else n.dir = dirFrom(c2.stoji.x - n.x, c2.stoji.y - n.y);
    } else {
      n.wait -= dt;
      if (n.wait <= 0) { n.tx = c2.area.x + Math.random() * c2.area.w; n.ty = c2.area.y + Math.random() * c2.area.h; n.wait = 3 + Math.random() * 4; }
      if (!walkTo(n, n.tx, n.ty, 18, dt)) n.dir = dirFrom(n.tx - n.x, n.ty - n.y); else n.step = 0;
    }
  }
}
// hodanje do tačke; vraća true kad stigne (ili zaglavi i nema puta)
// ako udari u prepreku, traži put oko nje (pretraga po pločicama)
function walkTo(e, tx, ty, sp, dt) {
  const dx0 = tx - e.x, dy0 = ty - e.y, d0 = Math.hypot(dx0, dy0);
  if (d0 < 1.5) { e.step = 0; e.stuck = 0; e.put = null; return true; }
  if (e.put && Math.hypot(e.putT.x - tx, e.putT.y - ty) > 24) e.put = null;      // cilj se pomerio
  let cx = tx, cy = ty;
  if (e.put) {
    while (e.put.length && dist(e.x, e.y, e.put[0].x, e.put[0].y) < 3) e.put.shift();
    if (e.put.length) { cx = e.put[0].x; cy = e.put[0].y; } else e.put = null;
  }
  const dx = cx - e.x, dy = cy - e.y, d = Math.hypot(dx, dy) || 1;
  const ox = e.x, oy = e.y;
  moveEnt(e, dx / d * Math.min(d, sp * dt), dy / d * Math.min(d, sp * dt), true);
  e.stepT += dt * 10; e.step = Math.sin(e.stepT) > 0 ? 1 : -1;
  if (Math.abs(e.x - ox) + Math.abs(e.y - oy) < sp * dt * 0.2) {
    e.stuck = (e.stuck || 0) + dt;
    if (e.stuck > 0.35) {
      e.stuck = 0;
      if (!e.put) { e.put = nadjiPut(e.x, e.y, tx, ty); e.putT = { x: tx, y: ty }; if (e.put) return false; }
      e.put = null; e.wait = 0; return true;
    }
  } else e.stuck = 0;
  return false;
}
// pretraga puta po pločicama (BFS); vraća listu tačaka ili null
function plocicaSlobodna(m, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return false;
  if (!m.prohod) m.prohod = new Uint8Array(m.w * m.h);
  const i = ty * m.w + tx;
  if (!m.prohod[i]) { const x = tx * 16 + 8, y = ty * 16 + 12; m.prohod[i] = blocked(x - 6, y - 7, x + 6, y - 0.01) ? 2 : 1; }
  return m.prohod[i] === 1;
}
function nadjiPut(sx, sy, gx, gy, max = 6000) {
  const m = SV, w = m.w, s = Math.floor(sx / 16) + Math.floor(sy / 16) * w;
  let gtx = Math.floor(gx / 16), gty = Math.floor(gy / 16);
  if (!plocicaSlobodna(m, gtx, gty)) {                 // cilj u prepreci: najbliža slobodna pločica
    let b = null, bd = 1e9;
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) if (plocicaSlobodna(m, gtx + ox, gty + oy) && ox * ox + oy * oy < bd) { bd = ox * ox + oy * oy; b = [gtx + ox, gty + oy]; }
    if (!b) return null; [gtx, gty] = b;
  }
  const g = gtx + gty * w, od = new Map([[s, -1]]), red = [s];
  for (let k = 0; k < red.length && k < max; k++) {
    const c = red[k];
    if (c === g) {
      const put = []; let p = c;
      while (p !== s && p !== -1) { put.push({ x: (p % w) * 16 + 8, y: Math.floor(p / w) * 16 + 12 }); p = od.get(p); }
      put.reverse(); put.push({ x: gx, y: gy });
      return put;
    }
    const cx = c % w, cy = Math.floor(c / w);
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = c + ox + oy * w;
      if (od.has(n) || !plocicaSlobodna(m, cx + ox, cy + oy)) continue;
      od.set(n, c); red.push(n);
    }
  }
  return null;
}
// dete te čulo: beži na drugo slobodno skrovište
function deteBezi(n) {
  const sk = S.flags.skrovista, i = DECA_SKRIVENA.indexOf(n.id);
  const slobodna = MESTA.skrovista.map((_, k) => k).filter(k => !sk.includes(k));
  sk[i] = pick(slobodna);
  efekti.push({ t: 'tekst', x: n.x, y: n.y - 34, s: 'ČUO SAM TE! HI-HI!', life: 1.5 });
  toast('DETE TE JE ČULO I POBEGLO! ŠUNJAJ SE, NE TRČI.', '#ffb070'); SFX.fail();
  n.kljuc = ''; save();
}
function likNaMapi(id) { const n = NPCS.find(n => n.id === id); return n && n.vidljiv && n.mapa === SV.id ? n : null; }

// =====================================================================
//  ŽIVOTINJE
// =====================================================================
const POD_GOLUBOVI = [
  { x: 600, y: 700, w: 280, h: 160 },     // trg oko fontane
  { x: 1110, y: 650, w: 220, h: 40 },     // korzo
];
const POD_PATKE = [[40, 290], [420, 690], [800, 1700]];

function napraviZivotinje() {
  ZIVOTINJE = [];
  srand(99);
  POD_GOLUBOVI.forEach((a, i) => { for (let k = 0; k < (i === 0 ? 9 : 5); k++) ZIVOTINJE.push({ kind: 'golub', area: a, x: a.x + rnd() * a.w, y: a.y + rnd() * a.h, z: 0, face: rnd() < 0.5 ? -1 : 1, st: 'hod', wait: rnd() * 3, tx: 0, ty: 0, t: rnd() * 9 }); });
  POD_PATKE.forEach(([x0, x1]) => { for (let k = 0; k < 2; k++) ZIVOTINJE.push({ kind: 'patka', x0, x1, x: x0 + rnd() * (x1 - x0), y: 1082 + rnd() * 70, face: 1, wait: 0, tx: 0, ty: 0, t: rnd() * 9 }); });
  for (const a of (MESTA.dvorista || [])) for (let k = 0; k < 2; k++) ZIVOTINJE.push({ kind: 'kokoska', area: a, x: a.x + rnd() * a.w, y: a.y + rnd() * a.h, face: 1, wait: rnd() * 2, tx: 0, ty: 0, t: rnd() * 9, moving: false });
  ZIVOTINJE.push({ kind: 'pas', x: 200, y: 520, face: 1, wait: 0, tx: 200, ty: 520, t: 0, moving: false, cw: 10, ch: 5, step: 0, stepT: 0 });
  MESTA.guske.forEach((h, i) => ZIVOTINJE.push({ kind: 'guska', id: i, hx: h.x, hy: h.y, x: h.x, y: h.y, face: 1, t: rnd() * 9, st: 'idle', wait: 0, tx: h.x, ty: h.y, hp: GUSKA_HP, flash: 0, cd: 0, peckT: 0, wind: 0, kx: 0, ky: 0, mir: 0, cw: 10, ch: 5, step: 0, stepT: 0, moving: false }));
  ZIVOTINJE.push({ kind: 'mica', x: 0, y: 0, face: 1, wait: 0, tx: 0, ty: 0, t: 0, moving: false, cw: 8, ch: 4, step: 0, stepT: 0 });
}
const MICA_MESTA = [{ x: 118, y: 852, ime: 'U PARKU, KOD TOBOGANA' }, { x: 1576, y: 452, ime: 'NA PIJACI, IZMEĐU TEZGI' }, { x: 300, y: 1046, ime: 'NA KEJU, KOD KLUPE' }];
function zivotinja(kind) { return ZIVOTINJE.find(z => z.kind === kind); }

function updateZivotinje(dt) {
  if (SV.id !== 'grad') {
    // dok si u pekari, pas i mačka te čekaju ispred vrata
    for (const z of ZIVOTINJE) if ((z.kind === 'pas' && S.zuca) || (z.kind === 'mica' && S.q.ljubica === 2)) { z.x = MESTA.pekaraVrata.x + (z.kind === 'pas' ? -18 : 18); z.y = MESTA.pekaraVrata.y + 16; }
    return;
  }
  const trci = player.running || S.naBiciklu;
  for (const z of ZIVOTINJE) {
    z.t += dt;
    if (z.kind === 'golub') updateGolub(z, dt, trci);
    else if (z.kind === 'patka') {
      z.wait -= dt;
      if (z.wait <= 0) { z.tx = z.x0 + Math.random() * (z.x1 - z.x0); z.ty = 1080 + Math.random() * 74; z.wait = 4 + Math.random() * 5; }
      const dx = z.tx - z.x, dy = z.ty - z.y, d = Math.hypot(dx, dy);
      if (d > 1) { z.x += dx / d * 8 * dt; z.y += dy / d * 8 * dt; z.face = dx < 0 ? -1 : 1; }
      if (Math.random() < dt * 0.02 && dist(z.x, z.y, player.x, player.y) < 160) efekti.push({ t: 'tekst', x: z.x, y: z.y - 14, s: 'KVA!', life: 1 });
    } else if (z.kind === 'kokoska') {
      const a = z.area; z.wait -= dt;
      if (z.wait <= 0) { z.tx = a.x + Math.random() * a.w; z.ty = a.y + Math.random() * a.h; z.wait = 1.5 + Math.random() * 3; }
      const dx = z.tx - z.x, dy = z.ty - z.y, d = Math.hypot(dx, dy);
      z.moving = d > 1; if (z.moving) { z.x += dx / d * 12 * dt; z.y += dy / d * 12 * dt; z.face = dx < 0 ? -1 : 1; }
    } else if (z.kind === 'pas') updatePas(z, dt);
    else if (z.kind === 'mica') updateMica(z, dt);
    else if (z.kind === 'guska') updateGuska(z, dt);
  }
  // ribe ponekad iskoče iz vode
  if (Math.random() < dt * 0.5) {
    const x = cam.x + Math.random() * W, y = 1076 + Math.random() * 80;
    if (getT(Math.floor(x / 16), Math.floor(y / 16)) === TL.WATER && getT(Math.floor(x / 16), Math.floor(y / 16) - 1) === TL.WATER) efekti.push({ t: 'riba', x, y, life: 0.8 });
  }
}
function updateGolub(z, dt, trci) {
  const d = dist(z.x, z.y, player.x, player.y), a = z.area;
  if (z.st === 'leti') {
    z.x += z.vx * dt; z.y += z.vy * dt; z.lt -= dt;
    z.z = Math.min(26, z.z + 40 * dt);
    if (z.lt <= 0) { z.st = 'sleće'; z.tx = a.x + Math.random() * a.w; z.ty = a.y + Math.random() * a.h; }
    return;
  }
  if (z.st === 'sleće') {
    const dx = z.tx - z.x, dy = z.ty - z.y, dd = Math.hypot(dx, dy);
    if (dd > 2) { z.x += dx / dd * 70 * dt; z.y += dy / dd * 70 * dt; z.face = dx < 0 ? -1 : 1; }
    z.z = Math.max(0, z.z - (dd < 40 ? 30 : 4) * dt);
    if (dd <= 2 && z.z <= 0) { z.st = 'hod'; z.wait = 1; }
    return;
  }
  if (z.st === 'jede') {
    z.lt -= dt;
    const dx = z.tx - z.x, dy = z.ty - z.y, dd = Math.hypot(dx, dy);
    if (dd > 2) { z.x += dx / dd * 22 * dt; z.y += dy / dd * 22 * dt; z.face = dx < 0 ? -1 : 1; }
    if (z.lt <= 0) z.st = 'hod';
    if (trci && d < 26) poleti(z);
    return;
  }
  // šeta i kljuca; beži od igrača koji trči i od psa
  const pas = S.zuca && zivotinja('pas');
  if ((trci && d < 34) || d < 14 || (pas && pas.moving && dist(z.x, z.y, pas.x, pas.y) < 26)) { poleti(z); return; }
  z.wait -= dt;
  if (z.wait <= 0) { z.tx = clamp(z.x + (Math.random() - 0.5) * 40, a.x, a.x + a.w); z.ty = clamp(z.y + (Math.random() - 0.5) * 24, a.y, a.y + a.h); z.wait = 1 + Math.random() * 3; }
  const dx = z.tx - z.x, dy = z.ty - z.y, dd = Math.hypot(dx, dy);
  if (dd > 1) { z.x += dx / dd * 10 * dt; z.y += dy / dd * 10 * dt; z.face = dx < 0 ? -1 : 1; }
}
function poleti(z) {
  const a = Math.atan2(z.y - player.y, z.x - player.x) + (Math.random() - 0.5);
  z.st = 'leti'; z.vx = Math.cos(a) * 90; z.vy = Math.sin(a) * 60 - 20; z.lt = 1.2 + Math.random() * 0.8; z.face = z.vx < 0 ? -1 : 1;
  if (Math.random() < 0.3) SFX.swing();
}
function nahraniGolubove() {
  let n = 0;
  for (const z of ZIVOTINJE) if (z.kind === 'golub' && dist(z.x, z.y, player.x, player.y) < 140) {
    z.st = z.z > 0 ? 'sleće' : 'jede'; z.tx = player.x + (Math.random() - 0.5) * 36; z.ty = player.y + 6 + Math.random() * 16; z.lt = 8; n++;
    if (z.st === 'sleće') z.lt = 8;
  }
  return n;
}
function updatePas(z, dt) {
  let tx, ty, sp;
  if (S.zuca) {
    const d = dist(z.x, z.y, player.x, player.y);
    if (d > 260) { z.x = player.x - 20; z.y = player.y + 4; }
    if (d > 28) { tx = player.x - 14 * Math.sign(player.x - z.x || 1); ty = player.y + 2; sp = d > 80 ? 130 : 70; }
    else { z.moving = false; z.face = player.x < z.x ? -1 : 1; return; }
  } else {
    z.wait -= dt;
    if (z.wait <= 0) { z.tx = 40 + Math.random() * 240; z.ty = 380 + Math.random() * 520; z.wait = 3 + Math.random() * 4; }
    tx = z.tx; ty = z.ty; sp = 26;
  }
  const dx = tx - z.x, dy = ty - z.y, d = Math.hypot(dx, dy);
  z.moving = d > 2;
  if (z.moving) {
    if (S.zuca) { z.x += dx / d * Math.min(d, sp * dt); z.y += dy / d * Math.min(d, sp * dt); }   // pas uvek stigne gazdu
    else { const ox = z.x, oy = z.y; moveEnt(z, dx / d * sp * dt, dy / d * sp * dt, true); if (Math.abs(ox - z.x) + Math.abs(oy - z.y) < 0.01) z.wait = 0; }
    z.face = dx < 0 ? -1 : 1;
  }
  if (!S.zuca && Math.random() < dt * 0.05 && dist(z.x, z.y, player.x, player.y) < 120) { efekti.push({ t: 'tekst', x: z.x, y: z.y - 20, s: 'AV!', life: 1 }); }
}
function updateMica(z, dt) {
  const q = S.q.ljubica;
  z.skrivena = q === 0;
  if (q === 0) return;
  if (q === 1) {
    const m = MICA_MESTA[S.flags.micaMesto || 0]; z.x = m.x; z.y = m.y; z.moving = false;
    // mjauče kad si blizu, da je lakše nađeš
    z.mj = (z.mj || 0) - dt;
    if ((player.running || S.naBiciklu) && dist(z.x, z.y, player.x, player.y) < 60) {
      S.flags.micaMesto = ((S.flags.micaMesto || 0) + 1 + Math.floor(Math.random() * (MICA_MESTA.length - 1))) % MICA_MESTA.length;
      efekti.push({ t: 'tekst', x: z.x, y: z.y - 16, s: 'PSSSS!', life: 1.2 }); SFX.meow();
      toast('MICA SE UPLAŠILA I POBEGLA! PRILAZI JOJ POLAKO.', '#ffb070'); return;
    }
    if (z.mj <= 0 && dist(z.x, z.y, player.x, player.y) < 130) { z.mj = 3; SFX.meow(); efekti.push({ t: 'tekst', x: z.x, y: z.y - 16, s: 'MJAU', life: 1.2 }); }
    return;
  }
  let tx, ty;
  if (q === 2) {
    const d = dist(z.x, z.y, player.x, player.y);
    if (d > 240) { z.x = player.x + 16; z.y = player.y + 4; }
    if (d < 24) { z.moving = false; return; }
    tx = player.x + 14; ty = player.y + 3;
    const dx = tx - z.x, dy = ty - z.y, dd = Math.hypot(dx, dy), sp = dd > 70 ? 120 : 64;
    z.x += dx / dd * Math.min(dd, sp * dt); z.y += dy / dd * Math.min(dd, sp * dt); z.moving = true; z.face = dx < 0 ? -1 : 1;
    return;
  }
  // kod babe: sedi ispred kapije
  z.x = 262; z.y = 266; z.moving = false; z.face = -1;
}

// ----- guske: preko reke, napadaju kad priđeš -----
const GUSKA_HP = 12, GUSKA_UDARAC = 6, GUSKA_DOMET = 64, GUSKA_BRZINA = 50;
function updateGuska(e, dt) {
  e.flash = Math.max(0, e.flash - dt); e.cd -= dt; e.peckT -= dt;
  moveEnt(e, e.kx * dt, e.ky * dt);
  e.kx -= e.kx * Math.min(1, dt * 9); e.ky -= e.ky * Math.min(1, dt * 9);
  const d = dist(e.x, e.y, player.x, player.y), home = dist(e.x, e.y, e.hx, e.hy);
  const mirno = dialog || igrica || prelaz > 0;
  e.moving = false;
  if (e.st === 'beži') {               // istučena guska beži kući i neko vreme ne napada
    e.mir -= dt;
    if (!walkTo(e, e.hx, e.hy, 70, dt)) { e.moving = true; e.face = e.hx < e.x ? -1 : 1; }
    if (e.mir <= 0) { e.st = 'idle'; e.hp = GUSKA_HP; }
    return;
  }
  if (e.st === 'idle') {
    e.wait -= dt;
    if (e.wait <= 0) { e.tx = e.hx + (Math.random() - 0.5) * 60; e.ty = e.hy + (Math.random() - 0.5) * 24; e.wait = 2 + Math.random() * 2; }
    if (!walkTo(e, e.tx, e.ty, 16, dt)) { e.moving = true; e.face = e.tx < e.x ? -1 : 1; }
    if (d < GUSKA_DOMET && !mirno) { e.st = 'chase'; SFX.honk(); efekti.push({ t: 'tekst', x: e.x, y: e.y - 22, s: 'GAAK!', life: 1 }); }
  } else if (e.st === 'chase') {
    if (d > 150 || home > 190 || mirno) e.st = 'return';
    else if (d < 15 && e.cd <= 0) { e.st = 'wind'; e.wind = 0.35; }
    else if (d >= 13) { walkTo(e, player.x, player.y, GUSKA_BRZINA, dt); e.moving = true; e.face = player.x < e.x ? -1 : 1; }
  } else if (e.st === 'wind') {
    e.wind -= dt; e.face = player.x < e.x ? -1 : 1;
    if (e.wind <= 0) { if (dist(e.x, e.y, player.x, player.y) < 20) povrediIgraca(GUSKA_UDARAC, e); e.st = 'chase'; e.cd = 0.9; e.peckT = 0.18; }
  } else if (e.st === 'return') {
    if (!walkTo(e, e.hx, e.hy, 38, dt)) { e.moving = true; e.face = e.hx < e.x ? -1 : 1; } else e.st = 'idle';
    if (d < 50 && !mirno) e.st = 'chase';
  }
}
function udariGusku(e, dmg, ax, ay) {
  if (e.st === 'beži') return;
  e.hp -= dmg; e.flash = 0.15; e.kx = ax * 170; e.ky = ay * 170;
  efekti.push({ t: 'broj', x: e.x, y: e.y - 24, s: '-' + dmg, c: '#ffffff', life: 0.8 });
  SFX.hit();
  if (e.st === 'idle' || e.st === 'return') e.st = 'chase';
  if (e.hp <= 0) { e.st = 'beži'; e.mir = 45; SFX.honk(); efekti.push({ t: 'tekst', x: e.x, y: e.y - 22, s: 'GAAAK!', life: 1.2 }); toast('GUSKA JE POBEGLA!', '#ffe07a'); }
}
function smiriGuske() { for (const z of ZIVOTINJE) if (z.kind === 'guska') { z.x = z.hx; z.y = z.hy; z.st = 'idle'; z.hp = GUSKA_HP; } }

function updateEfekti(dt) {
  for (const e of efekti) e.life -= dt;
  efekti = efekti.filter(e => e.life > 0);
}

// crtanje: vraća listu za sortiranje po dubini
function likoviZaCrtanje(list, vx0, vx1, vy0, vy1) {
  const u = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;
  for (const n of NPCS) if (n.vidljiv && n.mapa === SV.id && u(n.x, n.y)) list.push({ y: n.y, f: () => chibi(n.x, n.y, n.look, n.dir, n.step, 1) });
  if (SV.id === 'grad') for (const z of ZIVOTINJE) {
    if (!u(z.x, z.y) || (z.kind === 'mica' && z.skrivena)) continue;
    if (z.kind === 'golub') list.push({ y: z.y + (z.z > 0 ? 40 : 0), f: () => golubArt(z.x, z.y, z.face, z.t, { z: z.z, peck: z.st === 'jede' || (z.st === 'hod' && Math.sin(z.t * 3) > 0.6) }) });
    else if (z.kind === 'patka') list.push({ y: z.y, f: () => patkaArt(z.x, z.y, z.face, z.t) });
    else if (z.kind === 'kokoska') list.push({ y: z.y + 30, f: () => kokoskaArt(z.x, z.y, z.face, z.t, z.moving) });
    else if (z.kind === 'pas') list.push({ y: z.y, f: () => pasArt(z.x, z.y, z.face, z.t, z.moving) });
    else if (z.kind === 'mica') list.push({ y: z.y, f: () => macaArt(z.x, z.y, z.t, z.face) });
    else if (z.kind === 'guska') list.push({ y: z.y, f: () => guskaArt(z) });
  }
  neprijateljiZaCrtanje(list, u);
  // humke
  if (SV.id === 'grad') MESTA.humke.forEach((h, i) => { if (u(h.x, h.y)) list.push({ y: h.y - 6, f: () => humkaArt(h.x, h.y, S.kopano.includes(i)) }); });
}
function crtajEfekte() {
  for (const e of efekti) {
    if (e.t === 'riba') {
      const k = 1 - e.life / 0.8, yy = e.y - Math.sin(k * Math.PI) * 10;
      R(e.x - 3, yy - 2, 6, 3, '#1a1a1e'); R(e.x - 2, yy - 1, 4, 1, '#8fb3c8'); R(e.x + (k < 0.5 ? 3 : -4), yy - 3, 2, 2, '#1a1a1e');
      if (k < 0.15 || k > 0.85) { g.globalAlpha = 0.7; ell(e.x, e.y + 1, 5, 1, '#e8f8ff'); g.globalAlpha = 1; }
    } else if (e.t === 'tekst') { g.globalAlpha = Math.min(1, e.life * 2); bubble(e.x, e.y, e.s); g.globalAlpha = 1; }
    else if (e.t === 'broj') { g.globalAlpha = Math.min(1, e.life * 2); text(e.s, e.x - tw(e.s) / 2, e.y - (1 - e.life) * 14, e.c || '#ffd23f', 1, '#1a0a0a'); g.globalAlpha = 1; }
  }
}
