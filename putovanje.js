'use strict';
// =====================================================================
//  PUTOVANJE NA MORE (kraj igre):
//   1) vožnja autom iz grada do aerodroma (mini igra)
//   2) aerodrom: šalter -> kontrola -> ulaz u avion (hodaš)
//   3) animacija leta i sletanja na more
//   4) more: kraj igre
// =====================================================================

// ----- vožnja do aerodroma -----
const PUT_DUZINA = 3000;            // koliko je dug put (jedinice puta)
const PUT_MAX = 135, PUT_GAS = 55, PUT_KOCNICA = 210, PUT_VOLAN = 2.5;
const PUT_GRAD_KRAJ = 0.28, PUT_AERO_POCETAK = 0.86;   // gde se završava grad i počinje aerodrom (deo puta)

function pocniPutovanje() {
  if (S.naBiciklu) { S.naBiciklu = false; S.biciklPoz = { mapa: 'grad', x: player.x + 4, y: player.y + 2 }; }
  const auti = [], boje = ['#d43a3a', '#f0c030', '#3f9a4a', '#f0f0f0', '#8a4ad0', '#1d1d22', '#e07a2a'];
  for (let d = 380; d < PUT_DUZINA - 260; d += 170 + Math.random() * 120)
    auti.push({ d, tr: [-1, 0, 1][Math.floor(Math.random() * 3)], v: 35 + Math.random() * 40, c: boje[Math.floor(Math.random() * boje.length)] });
  igrica = { tip: 'izlaz', d: 0, v: 0, x: 0, auti, cilj: PUT_DUZINA, sudari: 0, poruka: '', porukaT: 0, tresi: 0, kraj: 0 };
  SFX.quest();
}
function updateIzlaz(dt) {
  const ig = igrica;
  ig.porukaT -= dt; ig.tresi = Math.max(0, ig.tresi - dt);
  if (isHit('Escape')) { igrica = null; toast('PREDOMISLIO SI SE. AUTO TE ČEKA, JAVI SE VESNI KAD KREĆEŠ.', '#ffe07a'); return; }
  if (ig.kraj > 0) { ig.kraj -= dt; ig.v = Math.max(0, ig.v - 200 * dt); ig.d += ig.v * dt; if (ig.kraj <= 0) stigaoNaAerodrom(); return; }
  let volan = 0, koci = isDown('KeyS', 'ArrowDown', 'Space');
  if (isDown('KeyA', 'ArrowLeft')) volan -= 1;
  if (isDown('KeyD', 'ArrowRight')) volan += 1;
  const px = drziX();
  if (px !== null) { if (px < W * 0.33) volan = -1; else if (px > W * 0.67) volan = 1; else koci = true; }
  ig.v = koci ? Math.max(0, ig.v - PUT_KOCNICA * dt) : Math.min(PUT_MAX, ig.v + PUT_GAS * dt);
  ig.x = clamp(ig.x + volan * PUT_VOLAN * dt * (ig.v > 5 ? 1 : 0.3), -1.2, 1.2);
  ig.d += ig.v * dt;
  for (const a of ig.auti) {
    a.d += a.v * dt;
    if (Math.abs(a.d - ig.d) < 26 && Math.abs(a.tr - ig.x) < 0.62) {          // sudar: ne gubiš, samo usporiš
      ig.v = Math.max(0, a.v - 15); a.d = ig.d + 30; ig.sudari++; ig.tresi = 0.35;
      ig.poruka = pick(['PAZI! SUDAR!', 'BUM! VOZI PAŽLJIVIJE!', 'JOCKE BI SE NAJEDIO!']); ig.porukaT = 1.4; SFX.hurt();
    }
  }
  if (ig.d >= ig.cilj) { ig.kraj = 1.3; SFX.catch(); }
}
function stigaoNaAerodrom() {
  igrica = null;
  S.flags.aero = S.flags.aero || 0;
  promeniMapu('aerodrom', AERO.ulaz.x, AERO.ulaz.y, 'up');
  openDialog([say(null, 'Parkirao si auto ispred aerodroma. Sad redom: šalter, kontrola, pa pravo u avion!')]);
}
// nasumičan broj vezan za mesto na putu (isti svaki put)
const putR = (i, k) => hrand(i, k, 7);
function renderIzlaz() {
  const ig = igrica, rw = 132, sx = ig.tresi > 0 ? Math.round(Math.sin(T * 80) * 2) : 0;
  const rx = Math.round(W / 2 - rw / 2) + sx, ln = rw / 3, carY = H - 46;
  const sy = d => Math.round(carY - (d - ig.d));
  const gradKraj = ig.cilj * PUT_GRAD_KRAJ, aeroPoc = ig.cilj * PUT_AERO_POCETAK;
  // pozadina pored puta, red po red
  for (let y = 0; y < H; y += 4) {
    const wd = ig.d + (carY - y);
    let c1, c2;
    if (wd < gradKraj) { c1 = '#bdb5a5'; c2 = '#bdb5a5'; }
    else if (wd < aeroPoc) { const s = Math.floor(wd / 16) % 2; c1 = s ? '#e8c860' : '#d8b850'; c2 = s ? '#62b046' : '#58a040'; }
    else { c1 = '#9a9aa4'; c2 = '#9a9aa4'; }
    R(0, y, rx, 4, c1); R(rx + rw, y, W - rx - rw, 4, c2);
  }
  // put
  R(rx, 0, rw, H, '#4a4a56'); R(rx, 0, 2, H, '#e8e8e0'); R(rx + rw - 2, 0, 2, H, '#e8e8e0');
  for (let y = -40; y < H + 40; y += 24) { const yy = y + ((ig.d % 24) + 24) % 24; R(rx + ln - 1, yy, 2, 12, '#e8e8e0'); R(rx + ln * 2 - 1, yy, 2, 12, '#e8e8e0'); }
  // stvari pored puta, na svakih 40 jedinica
  const i0 = Math.floor((ig.d - 80) / 40), i1 = Math.floor((ig.d + H + 40) / 40);
  for (let i = i0; i <= i1; i++) {
    const wd = i * 40, y = sy(wd);
    for (const st of [0, 1]) {                       // 0 levo, 1 desno
      const x0 = st ? rx + rw + 6 : 0, x1 = st ? W : rx - 6, sir = x1 - x0;
      if (wd < gradKraj) {                         // grad: krovovi kuća i zgrada
        R(st ? rx + rw : rx - 6, y - 40, 6, 40, '#d8d0c0');
        const boja = ['#b5442f', '#8a5a3a', '#c8803a', '#6a6a7a', '#a8503a'][Math.floor(putR(i, st) * 5)];
        R(x0 + 2, y - 36, sir - 4, 32, '#2a2220'); R(x0 + 3, y - 35, sir - 6, 30, boja);
        R(x0 + 3, y - 21, sir - 6, 2, 'rgba(0,0,0,0.2)');
        if (putR(i, st + 4) < 0.5) R(x0 + 8 + Math.floor(putR(i, 9) * (sir - 20)), y - 32, 5, 6, '#5a4a44');
      } else if (wd < aeroPoc) {                   // polja i drveće
        if (putR(i, st + 2) < 0.3) { const tx = x0 + 6 + Math.floor(putR(i, st + 3) * (sir - 14)); blob(tx, y - 10, 9, '#2f6a2a'); blob(tx - 2, y - 12, 6, '#4f9e3f'); }
        if (putR(i, st + 6) < 0.08) { const tx = x0 + 10 + Math.floor(putR(i, st + 7) * (sir - 30)); R(tx, y - 14, 16, 12, '#f4f0e8'); R(tx - 1, y - 16, 18, 4, '#b5442f'); }
      } else {                                     // aerodrom: ograda, piste
        R(st ? rx + rw + 4 : rx - 6, y - 40, 2, 40, '#c8c8d0'); R(st ? rx + rw + 3 : rx - 7, y - 4, 4, 4, '#6a6a74');
        if (st && i % 6 === 0) avionOdozgo(x0 + sir / 2 + 4, y - 20, 0.9);
        if (!st && i % 5 === 2) { R(x0 + 6, y - 30, sir - 12, 22, '#d8d8e0'); R(x0 + 6, y - 30, sir - 12, 4, '#2f64d6'); }
      }
    }
  }
  // table pored puta
  tablaPut(sy(gradKraj), rx + rw + 10, 'RAVNOGRAD', true);
  tablaPut(sy(ig.cilj * 0.55), rx + rw + 10, 'AERODROM 5 KM', false);
  tablaPut(sy(ig.cilj * 0.8), rx + rw + 10, 'AERODROM ->', false);
  // kontrolni toranj i kapija na cilju
  const ty = sy(ig.cilj - 60); if (ty > -60 && ty < H + 40) { const tx = Math.round(rx / 2); R(tx - 8, ty - 40, 16, 40, '#d8d8e0'); R(tx - 12, ty - 52, 24, 14, '#3a5a8a'); R(tx - 12, ty - 54, 24, 3, '#2a2a34'); R(tx - 10, ty - 49, 20, 6, '#9fd3ea'); }
  const cy = sy(ig.cilj);
  if (cy > -20 && cy < H) { R(rx, cy - 4, rw, 6, '#f0c030'); for (let k = 0; k < rw; k += 12) R(rx + k, cy - 4, 6, 6, '#1a1a1e'); ctext('AERODROM', W / 2, cy - 16, '#ffffff', 2, '#1a1a1e'); }
  // drugi auti
  const lx = tr => rx + rw / 2 + tr * ln;
  for (const a of ig.auti) { const y = sy(a.d); if (y > -20 && y < H + 20) autoOdozgo(Math.round(lx(a.tr)), y, a.c, false); }
  // tvoj auto
  autoOdozgo(Math.round(rx + rw / 2 + ig.x * ln), carY, '#2a6ad0', isDown('KeyS', 'ArrowDown', 'Space'));
  // tabla
  panel(4, 4, 120, 34, '#2e2838');
  glyphs('PUT DO AERODROMA', 9, 9, '#ffd23f', 1);
  glyphs('BRZINA: ' + Math.round(ig.v / 2) + ' KM/H', 9, 19, '#ffffff', 1);
  glyphs('SUDARI: ' + ig.sudari, 9, 28, ig.sudari ? '#ff9a7a' : '#ffffff', 1);
  bar(W - 70, 10, 60, 6, clamp(ig.d / ig.cilj, 0, 1), '#3fbf4a', '#7fe08a');
  glyphs('AERODROM', W - 70, 19, '#ffffff', 1);
  ctext(input.touch ? 'LEVO / DESNO = VOLAN, SREDINA = KOČNICA' : 'A D = VOLAN, S ILI SPACE = KOČNICA, ESC = ODUSTANI', W / 2, H - 10, '#ffffff', 1, '#000');
  if (ig.porukaT > 0) ctext(ig.poruka, W / 2, 60, '#ff8a7a', 2, '#1a0a0a');
  if (ig.kraj > 0) ctext('STIGAO SI NA AERODROM!', W / 2, 60, '#7fe08a', 2, '#1a0a0a');
}
function tablaPut(y, x, s, precrtano) {
  if (y < -40 || y > H + 10) return;
  const w = tw(s) + 8;
  R(x + 4, y - 24, 2, 24, '#5a5a64');
  R(x - 1, y - 36, w + 2, 14, '#1a1a1e'); R(x, y - 35, w, 12, precrtano ? '#f4f4f4' : '#2a7a3a');
  glyphs(s, x + 4, y - 31, precrtano ? '#1a1a1e' : '#ffffff', 1);
  if (precrtano) for (let k = 0; k < w; k++) R(x + k, y - 24 - Math.round(k * 10 / w), 1, 2, '#d43a3a');
}
function autoOdozgo(x, y, c, koci) {
  R(x - 9, y - 14, 18, 28, '#1a1a1e'); R(x - 8, y - 13, 16, 26, c); R(x - 6, y - 8, 12, 6, '#9fd3ea'); R(x - 6, y + 6, 12, 4, '#9fd3ea');
  R(x - 10, y - 10, 2, 5, '#111'); R(x + 8, y - 10, 2, 5, '#111'); R(x - 10, y + 5, 2, 5, '#111'); R(x + 8, y + 5, 2, 5, '#111');
  R(x - 7, y - 14, 3, 1, '#fff36a'); R(x + 4, y - 14, 3, 1, '#fff36a');
  if (koci) { R(x - 7, y + 13, 3, 1, '#ff3a2a'); R(x + 4, y + 13, 3, 1, '#ff3a2a'); }
}
function avionOdozgo(x, y, s) {
  x = Math.round(x); y = Math.round(y);
  const k = v => Math.round(v * s);
  R(x - k(3), y - k(18), k(6), k(36), '#f4f4f8'); R(x - k(18), y - k(2), k(36), k(7), '#e8e8f0');
  R(x - k(8), y + k(13), k(16), k(4), '#e8e8f0'); R(x - k(1), y + k(12), k(2), k(6), '#e04a3a'); R(x - k(2), y - k(16), k(4), k(3), '#3a5a8a');
}

// ----- aerodrom (mapa po kojoj hodaš) -----
const AERO = { ulaz: { x: 160, y: 396 }, salter: { x: 100, y: 372 }, kontrola: { x: 160, y: 274 }, vrata: { x: 160, y: 62 }, nazad: { x: 160, y: 420 } };
const AERO_LIKOVI = [
  { x: 100, y: 340, dir: 'down', look: { hairStyle: 'long', hair: '#e8d070', shirt: '#2a4a8a', pants: '#1a1a2a', shoes: '#1a1a1a' } },
  { x: 220, y: 340, dir: 'down', look: { hairStyle: 'short', hair: '#1a1a1a', shirt: '#2a4a8a', pants: '#1a1a2a', shoes: '#1a1a1a' } },
  { x: 196, y: 274, dir: 'left', look: { hairStyle: 'short', hair: '#4a2f1d', mustache: true, shirt: '#5a6a7a', pants: '#2a2a34', shoes: '#1a1a1a', hat: 'cap', hatC: '#2a2a40' } },
  { x: 188, y: 66, dir: 'down', look: { hairStyle: 'long', hair: '#6b3b1e', shirt: '#c0392b', pants: '#2a2a3a', shoes: '#1a1a1a' } },
  // putnici koji čekaju
  { x: 52, y: 180, dir: 'right', look: { hairStyle: 'curly', hair: '#b9b9b9', shirt: '#8a4ad0', pants: '#33395a' }, kofer: '#c0392b' },
  { x: 268, y: 186, dir: 'left', look: { hairStyle: 'mohawk', hair: '#c0392b', shirt: '#1d1d22', pants: '#1a1a1a' } },
  { x: 236, y: 120, dir: 'up', look: { hairStyle: 'short', hair: '#6b3b1e', shirt: '#f0c030', pants: '#6b5a3a', hat: 'cap', hatC: '#d43a3a' }, kofer: '#2f64d6' },
  { x: 84, y: 128, dir: 'down', look: { hairStyle: 'long', hair: '#1a1a1a', shirt: '#3f9a4a', pants: '#f0f0f0' } },
];
function buildAerodrom() {
  SV = MAPE.aerodrom = novaMapa('aerodrom', 20, 28);
  SV.indoor = true; SV.tilef = 'aero';
  fillT(0, 0, 19, 27, TL.WALL);
  fillT(1, 1, 18, 2, TL.FACE);
  fillT(1, 3, 18, 26, TL.TILEF);
  SV.decals.push(() => aerodromZidArt(SV.pw));
  SV.decals.push(() => aerodromPodArt());
  // šalteri (prolaz u sredini)
  addObj(sprite('aeroSalter', 124, 34, () => bankaPultArt(2, 32, 120)), null, 16 - 2, 360 - 32, 360, { x: 16, y: 346, w: 120, h: 14 });
  addObj(sprite('aeroSalter', 124, 34, () => bankaPultArt(2, 32, 120)), null, 184 - 2, 360 - 32, 360, { x: 184, y: 346, w: 120, h: 14 });
  // kontrola: ograda, rendgen i ram detektora
  SV.rects.push({ x: 16, y: 244, w: 128, h: 10 }, { x: 176, y: 244, w: 128, h: 10 });
  addObj(sprite('aeroOgrada', 288, 24, () => ogradaArt(288)), null, 16, 254 - 22, 254, null);
  addObj(sprite('aeroRendgen', 56, 30, () => rendgenArt()), null, 84, 256 - 28, 256, null);
  addObj(sprite('aeroDetektor', 40, 44, () => detektorArt()), null, 140, 258 - 42, 258, null);
  // klupe u čekaonici
  for (const [x, y] of [[40, 160], [200, 160], [40, 212], [200, 212]]) addObj(sprite('aeroKlupa', 82, 20, () => klupaAeroArt()), null, x, y - 18, y, { x: x + 2, y: y - 10, w: 76, h: 10 });
  for (const [x, y] of [[24, 330], [296, 330], [24, 100], [296, 100]]) addObj(sprite('saksija', 16, 20, () => plantArt(8, 18)), null, x - 8, y - 18, y, { x: x - 6, y: y - 8, w: 12, h: 8 });
  for (const l of AERO_LIKOVI) SV.rects.push({ x: l.x - 5, y: l.y - 5, w: 10, h: 5 });
  SV.lights.push({ x: 160, y: 200, r: 120, c: 'rgba(255,240,200,0.15)' });
  SV.zone.push({ x0: 0, y0: 0, x1: SV.pw, y1: SV.ph, ime: 'AERODROM' });
  SV.bg = makeSpr(SV.pw, SV.ph, () => {
    for (let ty = 0; ty < SV.h; ty++) for (let tx = 0; tx < SV.w; tx++) drawTile(SV.tiles[ty * SV.w + tx], tx, ty);
    for (const d of SV.decals) d();
  });
}
function aerodromZidArt(pw) {
  // veliki prozori sa pogledom na pistu i avion
  R(16, 14, pw - 32, 30, '#2a2a34');
  for (let x = 18; x < pw - 18; x += 36) { R(x, 16, 34, 26, '#8fcbf2'); R(x, 34, 34, 8, '#7a7a84'); R(x, 37, 34, 1, '#e8e8e0'); R(x + 2, 18, 8, 2, '#c8e8ff'); }
  // avion iza stakla (levo) i ulaz u tunel za avion (sredina)
  R(40, 27, 60, 7, '#f4f4f8'); R(36, 22, 8, 8, '#e04a3a'); R(96, 28, 6, 5, '#f4f4f8'); R(60, 31, 24, 3, '#c8c8d0'); for (let k = 0; k < 8; k++) R(50 + k * 5, 29, 2, 2, '#3a5a8a');
  R(144, 14, 32, 34, '#3a3a46'); R(147, 18, 26, 30, '#5a5a66'); R(150, 22, 20, 26, '#1a1a22');
  R(146, 8, 28, 8, '#1a1a1e'); glyphs('A1', 154, 10, '#ffd23f', 1);
  // tabla polazaka
  R(220, 4, 84, 10, '#1a1a1e'); glyphs('LET 101  MORE', 224, 7, '#ffd23f', 1);
}
function aerodromPodArt() {
  // tepih od ulaza do aviona
  for (let y = 56; y < 428; y += 2) R(150, y, 20, 2, y % 4 ? '#3a5aa0' : '#34529a');
  R(150, 56, 1, 372, '#2a4078'); R(169, 56, 1, 372, '#2a4078');
  // vrata dole (izlaz u grad)
  R(144, 428, 32, 4, '#5a5a66'); R(146, 430, 28, 2, '#9fd3ea');
}
function ogradaArt(w) {
  for (let x = 0; x < w; x += 2) if (x < 128 || x >= 160) { R(x, 10, 2, 2, '#c0392b'); }
  for (let x = 0; x < w; x += 16) if (x < 128 || x >= 160) { R(x, 4, 3, 18, '#6a6a74'); R(x - 1, 20, 5, 2, '#3a3a44'); }
}
function rendgenArt() {
  R(0, 8, 56, 20, '#1a1a1e'); R(1, 9, 54, 18, '#8a9aa8'); R(14, 4, 28, 20, '#1a1a1e'); R(15, 5, 26, 18, '#c8d0d8');
  R(18, 14, 20, 6, '#1a1a22'); R(0, 24, 56, 3, '#3a3a44'); R(4, 20, 8, 4, '#c8803a');
}
function detektorArt() {
  R(0, 2, 5, 42, '#1a1a1e'); R(1, 3, 3, 40, '#c8c8d0'); R(35, 2, 5, 42, '#1a1a1e'); R(36, 3, 3, 40, '#c8c8d0');
  R(0, 0, 40, 6, '#1a1a1e'); R(1, 1, 38, 4, '#d8d8e0'); R(17, 2, 6, 2, '#3fe04a');
}
function klupaAeroArt() {
  R(0, 6, 80, 10, '#1a1a1e');
  for (let k = 0; k < 5; k++) { R(2 + k * 16, 7, 14, 8, '#2f64d6'); R(2 + k * 16, 7, 14, 2, '#4f84f6'); }
  R(4, 16, 3, 4, '#3a3a44'); R(73, 16, 3, 4, '#3a3a44');
}
function aerodromZaCrtanje(list) {
  if (SV.id !== 'aerodrom') return;
  for (const l of AERO_LIKOVI) list.push({ y: l.y, f: () => {
    chibi(l.x, l.y, l.look, l.dir, 0, 1);
    if (l.kofer) { R(l.x + 6, l.y - 10, 9, 10, '#1a1a1e'); R(l.x + 7, l.y - 9, 7, 8, l.kofer); R(l.x + 9, l.y - 12, 3, 2, '#1a1a1e'); }
  } });
}
function aeroKorak() { return S.flags.aero || 0; }
function aerodromRadnje(L) {
  if (SV.id !== 'aerodrom') return;
  const a = aeroKorak(), s = AERO.salter, k = AERO.kontrola, v = AERO.vrata, n = AERO.nazad;
  if (a === 0) L.push({ x: s.x, y: s.y, r: 26, lx: s.x, ly: s.y - 44, label: 'ŠALTER: POKAŽI KARTU', fn: () => openDialog([
    say(null, 'RADNICA NA ŠALTERU: Dobar dan! Karta za more? Da vidim... Sve je u redu.'),
    say(null, 'RADNICA NA ŠALTERU: Evo vam karte za ukrcavanje. Prvo kontrola, pa izlaz A1, pravo gore. Srećan put!', { fn: () => { S.flags.aero = 1; SFX.quest(); toast('DOBIO SI KARTU ZA UKRCAVANJE!', '#7fe08a'); save(); } }),
  ]) });
  if (a === 1) L.push({ x: k.x, y: k.y, r: 24, lx: k.x, ly: k.y - 46, label: 'PROĐI KONTROLU', fn: kontrola });
  if (a >= 2) L.push({ x: v.x, y: v.y, r: 26, lx: v.x, ly: v.y - 30, label: 'UĐI U AVION', fn: () => openDialog([
    say(null, 'STJUARDESA: Dobro došli na let 101 za more! Vaše sedište je 12A, pored prozora.', { choices: [
      { t: 'UĐI U AVION', fn: pocniLet }, { t: 'JOŠ MALO', fn: null }] }),
  ]) });
  L.push({ x: n.x, y: n.y, r: 14, lx: n.x, ly: n.y - 18, label: 'NAZAD U GRAD', fn: () => {
    const g0 = MESTA.agencija; promeniMapu('grad', g0.x, g0.y + 26, 'down');
    toast('VRATIO SI SE U GRAD. KAD BUDEŠ SPREMAN, JAVI SE VESNI.', '#7fe0ff');
  } });
}
function kontrola() {
  const oruzje = S.inv.filter(s => s && ITEMS[s.t].tip === 'oruzje').map(s => ITEMS[s.t].ime);
  SFX.blip();
  const kraj = () => { S.flags.aero = 2; SFX.quest(); toast('PROŠAO SI KONTROLU. IDI DO IZLAZA A1!', '#7fe08a'); save(); };
  if (oruzje.length) openDialog([
    say(null, 'PIIIIP! PIIIIP!'),
    say(null, 'CARINIK: Stani malo! Šta je ovo u torbi... ' + oruzje.slice(0, 3).join(', ') + '?! Ti ideš na more ili u rat?'),
    say(null, 'CARINIK: Ajde dobro, vidi se da si pošten čovek. Ali da ih ne vadiš u avionu! Prolazi.', { fn: kraj }),
  ]);
  else openDialog([say(null, 'CARINIK: Stani u ram... Čisto! Prolazi, srećan put.', { fn: kraj })]);
}
let aeroPorukaT = 0;
function updateAerodrom(dt) {
  aeroPorukaT -= dt;
  const a = aeroKorak(), vrati = (y, s) => { player.y = y; if (aeroPorukaT <= 0) { aeroPorukaT = 2.5; toast(s, '#ffb070'); SFX.fail(); } };
  if (a < 1 && player.y < 366) vrati(368, 'PRVO NA ŠALTER: POKAŽI KARTU.');
  else if (a < 2 && player.y < 262) vrati(264, 'PRVO PROĐI KONTROLU (E KOD RAMA).');
}
function aerodromCilj() {
  const a = aeroKorak();
  if (a === 0) return { mapa: 'aerodrom', x: AERO.salter.x, y: AERO.salter.y - 36 };
  if (a === 1) return { mapa: 'aerodrom', x: AERO.kontrola.x, y: AERO.kontrola.y - 40 };
  return { mapa: 'aerodrom', x: AERO.vrata.x, y: AERO.vrata.y - 24 };
}
function aerodromRed() { return ['AERODROM: ' + ['POKAŽI KARTU NA ŠALTERU', 'PROĐI KONTROLU', 'UĐI U AVION (IZLAZ A1)'][Math.min(2, aeroKorak())]]; }

// ----- let -----
const LET_TRAJANJE = 18;
let letT = 0;
function pocniLet() { save(); state = 'let'; letT = 0; SFX.door(); }
function updateLet(dt) {
  const pre = letT; letT += dt;
  if (pre < 2.6 && letT >= 2.6) SFX.quest();                 // poletanje
  if (pre < 15.4 && letT >= 15.4) SFX.step();                // točkovi dodirnu pistu
  if (letT > 1.5 && (isHit('Enter', 'Escape') || input.tap)) letT = Math.max(letT, LET_TRAJANJE - 0.4);
  if (letT >= LET_TRAJANJE) { state = 'kraj'; krajT = 0; SFX.catch(); }
}
// avion sa strane (gleda desno); x,y je sredina
function avionSaStrane(x, y, s, ugao, tockovi) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(ugao); g.scale(s, s);
  const P = (pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); };
  P([-30, -5, -21, -5, -28, -19, -35, -19], '#c0392b');                // rep
  P([-34, -3, -22, -3, -30, 1, -36, 1], '#a8a8b4');                    // zadnje krilo
  g.fillStyle = '#1a1a22'; g.fillRect(-33, -7, 66, 14);
  g.fillStyle = '#f4f4f8'; g.fillRect(-32, -6, 64, 12);
  g.beginPath(); g.arc(31, 0, 6, -Math.PI / 2, Math.PI / 2); g.fill();
  g.fillStyle = '#2f64d6'; g.fillRect(-32, 1, 66, 2);
  g.fillStyle = '#3a5a8a'; for (let i = 0; i < 9; i++) g.fillRect(-24 + i * 6, -3, 3, 3);
  g.fillRect(29, -4, 5, 3);
  P([-4, 2, 10, 2, -8, 13, -16, 13], '#c8c8d0');                       // krilo
  g.fillStyle = '#8a8a94'; g.fillRect(-6, 5, 11, 5);
  if (tockovi) { g.fillStyle = '#1a1a1e'; g.fillRect(-2, 6, 2, 6); g.fillRect(22, 6, 2, 6); g.fillRect(-4, 11, 6, 3); g.fillRect(20, 11, 6, 3); }
  g.restore();
}
function oblak(x, y, s, c = '#ffffff') { blob(x, y, 8 * s, c); blob(x + 9 * s, y - 3 * s, 10 * s, c); blob(x + 20 * s, y, 8 * s, c); R(x - 2 * s, y, 26 * s, 7 * s, c); }
function renderLet() {
  const t = letT;
  let scena = t < 4.5 ? 0 : t < 10 ? 1 : t < 13.5 ? 2 : 3;
  if (scena === 0) {                                          // poletanje sa aerodroma u Ravnogradu
    for (let y = 0; y < H; y += 4) R(0, y, W, 4, `rgb(${Math.round(120 + y * 0.4)},${Math.round(190 + y * 0.15)},240)`);
    oblak(40, 40, 1); oblak(W - 120, 60, 0.8);
    R(0, H - 70, W, 70, '#62b046'); R(0, H - 46, W, 24, '#5a5a66'); for (let x = 0; x < W; x += 30) R(x + ((-t * 120) % 30 + 30) % 30, H - 35, 14, 2, '#e8e8e0');
    R(W - 70, H - 120, 18, 50, '#d8d8e0'); R(W - 76, H - 134, 30, 16, '#3a5a8a'); R(W - 74, H - 130, 26, 6, '#9fd3ea');
    const k = Math.min(1, t / 3.2), x = -40 + (W * 0.55) * k * k, dig = Math.max(0, t - 2.6), y = H - 44 - dig * dig * 22;
    avionSaStrane(x, y, 1.3, -Math.min(0.28, dig * 0.25), dig < 1);
    ctext('POLEĆEMO!', W / 2, 20, '#ffffff', 2, '#1a1a3a');
  } else if (scena === 1) {                                   // iznad oblaka
    for (let y = 0; y < H; y += 4) R(0, y, W, 4, `rgb(${Math.round(70 + y * 0.5)},${Math.round(140 + y * 0.35)},${Math.round(230 + y * 0.1)})`);
    blob(W - 60, 40, 14, '#fff3a0'); blob(W - 60, 40, 11, '#ffd23f');
    for (let i = 0; i < 6; i++) { const x = ((i * 97 - t * 30) % (W + 80) + W + 80) % (W + 80) - 60; oblak(x, 50 + (i * 37) % 70, 0.6, 'rgba(255,255,255,0.7)'); }
    R(0, H - 40, W, 40, '#f4f8ff');
    for (let i = 0; i < 9; i++) { const x = ((i * 61 - t * 90) % (W + 80) + W + 80) % (W + 80) - 50; oblak(x, H - 44 + (i % 3) * 6, 1.1, '#f4f8ff'); }
    avionSaStrane(W / 2, H / 2 + Math.sin(t * 2) * 4, 1.6, Math.sin(t * 1.5) * 0.03, false);
    ctext('LETIMO KA MORU...', W / 2, 20, '#ffffff', 2, '#1a1a3a');
    ctext('LET 101  RAVNOGRAD - MORE', W / 2, 40, '#e8f0ff', 1, '#1a1a3a');
  } else if (scena === 2) {                                   // spuštanje iznad mora
    const k = (t - 10) / 3.5;
    for (let y = 0; y < H; y += 4) R(0, y, W, 4, `rgb(${Math.round(110 + y * 0.4)},${Math.round(180 + y * 0.2)},245)`);
    const hor = Math.round(H * 0.42);
    for (let y = hor; y < H; y += 2) R(0, y, W, 2, y % 4 ? '#2a8ad0' : '#3a9ae0');
    for (let i = 0; i < 24; i++) { const x = ((i * 53 - t * 60) % (W + 20) + W + 20) % (W + 20) - 10, y = hor + 6 + (i * 17) % (H - hor - 10); R(x, y, 6, 1, '#bfe8ff'); }
    // ostrvo i obala sa palmama koja se približava
    const ox = W - k * W * 0.6; ell(ox, hor + 2, 70, 6, '#e0c890'); ell(ox, hor, 60, 4, '#3f8a3a');
    for (let p = 0; p < 4; p++) palma(ox - 40 + p * 26, hor - 2, 0.7);
    oblak(30 - k * 40, 40, 0.8);
    avionSaStrane(W * 0.35 + k * 30, H * 0.25 + k * 30, 1.4, 0.1, k > 0.6);
    ctext('SPUŠTAMO SE. VEŽITE POJASEVE!', W / 2, 20, '#ffffff', 1, '#1a1a3a');
  } else {                                                    // sletanje na primorski aerodrom
    const k = Math.min(1, (t - 13.5) / 3.2);
    for (let y = 0; y < H; y += 4) R(0, y, W, 4, `rgb(${Math.round(110 + y * 0.4)},${Math.round(180 + y * 0.2)},245)`);
    blob(W * 0.8, 50, 14, '#fff3a0'); blob(W * 0.8, 50, 11, '#ffd23f');
    const hor = H - 90;
    for (let y = hor; y < H - 56; y += 2) R(0, y, W, 2, y % 4 ? '#2a8ad0' : '#3a9ae0');
    R(0, H - 56, W, 56, '#e0c890'); R(0, H - 46, W, 22, '#6a6a74');
    for (let x = 0; x < W; x += 30) R(x + ((-k * 400) % 30 + 30) % 30, H - 36, 14, 2, '#f0f0e8');
    for (let p = 0; p < 6; p++) palma(((p * 70 - k * 160) % (W + 60) + W + 60) % (W + 60) - 30, H - 52, 1);
    const ease = 1 - (1 - k) * (1 - k), x = W * 0.15 + ease * W * 0.35, ytl = H - 42;
    const y = k < 0.55 ? ytl - (1 - k / 0.55) * 70 : ytl;
    avionSaStrane(x, y, 1.3, k < 0.55 ? 0.12 * (1 - k / 0.55) : 0, true);
    if (k > 0.55 && k < 0.75) { g.globalAlpha = 0.6; blob(x - 10, ytl + 4, 4 + (k - 0.55) * 30, '#e8e8e8'); g.globalAlpha = 1; }
    ctext(k < 0.6 ? 'SLEĆEMO...' : 'DOBRO DOŠLI NA MORE!', W / 2, 20, '#ffffff', 2, '#1a1a3a');
  }
  // zatamnjenje između scena
  for (const b of [4.5, 10, 13.5]) { const a = 1 - Math.abs(t - b) / 0.4; if (a > 0) { g.fillStyle = `rgba(0,0,0,${a.toFixed(2)})`; g.fillRect(0, 0, W, H); } }
  if (t > LET_TRAJANJE - 1) { g.fillStyle = `rgba(255,255,255,${Math.min(1, t - (LET_TRAJANJE - 1)).toFixed(2)})`; g.fillRect(0, 0, W, H); }
  if (t > 1.5 && t < LET_TRAJANJE - 1) glyphs(input.touch ? 'DODIR = PRESKOČI' : 'ENTER = PRESKOČI', W - 74, H - 9, 'rgba(255,255,255,0.6)', 1);
}
function palma(x, y, s) {
  x = Math.round(x); y = Math.round(y);
  const k = v => Math.round(v * s);
  for (let i = 0; i < k(22); i++) R(x + Math.round(Math.sin(i / 8) * 2), y - i, k(3) || 1, 1, '#8a5a30');
  const tx = x + 1, ty = y - k(22);
  for (const [dx, dy] of [[-10, 3], [10, 3], [-7, -4], [7, -4], [0, -6]]) for (let i = 0; i <= 6; i++) R(tx + Math.round(dx * s * i / 6), ty + Math.round(dy * s * i / 6 + (i * i) / 12 * s), k(3) || 1, k(2) || 1, '#2f8a3a');
}

// ----- kraj igre -----
function zavrsiIgru(uMeni) {
  // posle kraja nastavljaš u gradu, ispred agencije
  SV = MAPE.grad; const a = MESTA.agencija;
  player.x = a.x; player.y = a.y + 26; player.dir = 'down';
  S.flags.more = true; S.flags.aero = 0;
  save(); hasSave = true;
  if (uMeni) { menuSel = 0; state = 'meni'; return; }
  state = 'igra'; dialog = null; igrica = null; updateCam(0, true); prelaz = 0.8;
  openDialog([say(null, 'Vratio si se sa mora, preplanuo i odmoran! Ravnograd ti je nedostajao.'),
    say(null, 'U gradu ima novih stvari: dnevni zadaci na oglasnoj tabli ispred Gradske kuće, takmičenje u pecanju kod čika Pere, pikado u Kafe Korzou i penali na terenu preko reke.')]);
}

// ----- probna scena: samo banka, pa karta i put na more -----
// sve ostalo je završeno; ime i izgled se uzimaju iz prave igre (samo čitanje)
function pocniScenuBanka() {
  let pravi = null;
  try { pravi = JSON.parse(localStorage.getItem(PRAVI_SAVE)); } catch (e) { pravi = null; }
  startGame(true, pravi && pravi.lik ? { ime: pravi.name, lik: pravi.lik } : null);
  showControls = false; dialog = null;
  for (const id of ZADACI) S.q[id] = id === 'ljubica' ? 3 : 2;
  S.q.banka = 0;
  Object.assign(S.flags, { svinjaPobegla: true, svinjaPala: true, ispitPlacen: false });
  S.dozvola = true; S.karta = false; S.money = 1300; S.dan = 3; S.time = 10 * 60;
  S.zuca = !!(pravi && pravi.zuca);
  S.inv = new Array(BROJ_SLOTOVA).fill(null);
  [['hrast', 1], ['vile', 1], ['oklagija', 1], ['pita', 4], ['med', 2], ['sok', 2]].forEach(([t, n], i) => S.inv[i] = { t, n });
  S.equip = { glava: 'kaciga', telo: null, noge: 'cizme' };
  S.sel = 0; S.hp = MAX_HP; S.en = MAX_EN;
  const b = MESTA.banka; SV = MAPE.grad; player.x = b.x + 30; player.y = b.y + 40; player.dir = 'left';
  napraviLikove(); updateCam(0, true); S.prati = null;
  openDialog([
    say(null, 'PROBNA SCENA: svima u gradu si već pomogao, osim baki Desi. Ovo je poseban save, tvoja prava igra se ne dira.'),
    say(null, 'Baka Desa stoji ispred banke, odmah levo od tebe. Spasi banku, pa kupi kartu kod Vesne u agenciji MORE i kreni na put!'),
  ]);
  save();
}
