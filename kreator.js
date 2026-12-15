// =====================================================================
//  PRAVLJENJE LIKA (pre nove igre): ime, frizura, kosa, koža, odeća
// =====================================================================
const LIK = {
  frizure: [['short', 'KRATKA'], ['long', 'DUGA'], ['curly', 'KOVRDŽAVA'], ['slick', 'ZALIZANA'], ['mohawk', 'IROKEZA'], ['bald', 'ĆELAV']],
  kosa: ['#1a1a1a', '#4a2f1d', '#6b3b1e', '#c08a3e', '#e8d070', '#b9b9b9', '#c0392b'],
  koza: ['#f6d2b0', '#f1c093', '#d9a073', '#a86a44', '#6e4428'],
  majica: ['#e0503a', '#2f64d6', '#3f9a4a', '#f0c030', '#8a4ad0', '#f0f0f0', '#1d1d22'],
  pantalone: ['#33395a', '#1a1a1a', '#6b5a3a', '#5a5a5a', '#2f64d6'],
  brada: [['none', 'NEMA'], ['brkovi', 'BRKOVI'], ['full', 'BRADA'], ['stubble', 'NEOBRIJAN']],
  patike: ['#f0f0f0', '#1a1a1a', '#e0503a', '#2f64d6'],
};
const LIK_POCETNI = { fr: 0, kosa: 1, koza: 1, majica: 1, pant: 0, brada: 0, pat: 0 };   // isto kao stari IZGLED_IGRACA
const IME_MAX = 10;

function izgledIzLika(l) {
  const o = { hairStyle: LIK.frizure[l.fr][0], hair: LIK.kosa[l.kosa], skin: LIK.koza[l.koza], shirt: LIK.majica[l.majica], pants: LIK.pantalone[l.pant], shoes: LIK.patike[l.pat] };
  const b = LIK.brada[l.brada][0];
  if (b === 'brkovi') o.mustache = true; else if (b === 'full') o.beard = 'full'; else if (b === 'stubble') o.stubble = true;
  return o;
}

let kreator = null;
const KR_REDOVI = ['IME', 'FRIZURA', 'BOJA KOSE', 'KOŽA', 'MAJICA', 'PANTALONE', 'BRADA', 'PATIKE', 'NASUMIČNO', 'KRENI'];
const KR_KLJUC = [null, ['fr', LIK.frizure], ['kosa', LIK.kosa], ['koza', LIK.koza], ['majica', LIK.majica], ['pant', LIK.pantalone], ['brada', LIK.brada], ['pat', LIK.patike]];
// tastatura na ekranu (telefon)
const KR_SLOVA = ['ABCDEFGHIJ', 'KLMNOPRSTU', 'VZČĆŠŽĐXYW'];

function otvoriKreator() { kreator = { lik: Object.assign({}, LIK_POCETNI), ime: '', red: 0, rot: 0, tast: false }; state = 'kreator'; SFX.select(); }

function krRedY(i) { return 38 + i * 17; }
function krDesno() {
  const cx = Math.round(204 + (W - 204) / 2);
  return { cx, kreni: { x: cx - 40, y: 190, w: 80, h: 18 }, rl: { x: cx - 58, y: 112, w: 12, h: 14 }, rr: { x: cx + 46, y: 112, w: 12, h: 14 }, nazad: { x: W - 52, y: 4, w: 48, h: 13 } };
}
const uPrav = (p, r) => p && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
function krMenjaj(red, d) {
  const k = KR_KLJUC[red]; if (!k) return;
  kreator.lik[k[0]] = (kreator.lik[k[0]] + d + k[1].length) % k[1].length; SFX.select();
}
function krNasumicno() { for (let i = 1; i <= 7; i++) { const k = KR_KLJUC[i]; kreator.lik[k[0]] = Math.floor(Math.random() * k[1].length); } SFX.select(); }
function krKreni() {
  const ime = kreator.ime.trim() || 'ŠETAČ';
  SFX.quest(); startGame(true, { ime, lik: Object.assign({}, kreator.lik) }); kreator = null;
}
// tasteri tastature na ekranu: slova, pa BRIŠI i GOTOVO
function krTasteri() {
  const kw = 22, kh = 18, x0 = Math.round(W / 2 - (kw * 10) / 2), y0 = 110, L = [];
  KR_SLOVA.forEach((red, r) => [...red].forEach((s, i) => L.push({ s, x: x0 + i * kw, y: y0 + r * kh, w: kw - 2, h: kh - 2 })));
  L.push({ s: 'RAZMAK', x: x0, y: y0 + 3 * kh, w: kw * 4 - 2, h: kh - 2 });
  L.push({ s: 'BRIŠI', x: x0 + kw * 4, y: y0 + 3 * kh, w: kw * 3 - 2, h: kh - 2 });
  L.push({ s: 'GOTOVO', x: x0 + kw * 7, y: y0 + 3 * kh, w: kw * 3 - 2, h: kh - 2 });
  return L;
}

function updateKreator(dt) {
  const c = kreator; c.rot += dt;
  const p = input.tap;
  if (c.tast) {               // tastatura na ekranu je otvorena
    if (isHit('Escape', 'Enter')) { c.tast = false; return; }
    if (p) for (const t of krTasteri()) if (uPrav(p, t)) {
      SFX.select();
      if (t.s === 'GOTOVO') c.tast = false;
      else if (t.s === 'BRIŠI') c.ime = c.ime.slice(0, -1);
      else if (c.ime.length < IME_MAX) c.ime += t.s === 'RAZMAK' ? ' ' : t.s;
    }
    return;
  }
  if (isHit('Escape')) { kreator = null; state = 'meni'; SFX.select(); return; }
  if (isHit('ArrowUp') || (c.red !== 0 && isHit('KeyW'))) { c.red = (c.red + 9) % 10; SFX.select(); }
  if (isHit('ArrowDown') || (c.red !== 0 && isHit('KeyS'))) { c.red = (c.red + 1) % 10; SFX.select(); }
  if (isHit('ArrowLeft') || (c.red !== 0 && isHit('KeyA'))) krMenjaj(c.red, -1);
  if (isHit('ArrowRight') || (c.red !== 0 && isHit('KeyD'))) krMenjaj(c.red, 1);
  if (c.red === 0) {
    for (const k of input.typed) {
      if (k === 'Backspace') c.ime = c.ime.slice(0, -1);
      else if (/^[a-zA-ZčćšžđČĆŠŽĐ0-9 ]$/.test(k) && c.ime.length < IME_MAX) c.ime += k.toUpperCase();
    }
    if (isHit('Enter')) { c.red = 1; SFX.select(); }
  } else if (isHit('Enter', 'Space', 'KeyE')) { if (c.red === 8) krNasumicno(); else if (c.red === 9) krKreni(); else { c.red = (c.red + 1) % 10; SFX.select(); } }
  if (!p) return;
  const rr = krDesno();
  if (uPrav(p, rr.nazad)) { kreator = null; state = 'meni'; SFX.select(); return; }
  for (let i = 0; i < 8; i++) {
    const y = krRedY(i);
    if (p.x > 204 || p.y < y - 5 || p.y >= y + 10) continue;
    c.red = i;
    if (i === 0 && p.x >= 76 && input.touch) { c.tast = true; SFX.select(); }
    const k = KR_KLJUC[i];
    if (k && typeof k[1][0] === 'string') { const si = Math.floor((p.x - 77) / 17); if (si >= 0 && si < k[1].length && p.x >= 77) { c.lik[k[0]] = si; SFX.select(); } }
    else if (k) { if (p.x >= 76 && p.x < 96) krMenjaj(i, -1); else if (p.x >= 176 && p.x < 196) krMenjaj(i, 1); }
  }
  if (uPrav(p, { x: 18, y: krRedY(8) - 4, w: 176, h: 15 })) { c.red = 8; krNasumicno(); }
  if (uPrav(p, rr.kreni)) krKreni();
  if (uPrav(p, rr.rl)) c.rot -= 1.2;
  if (uPrav(p, rr.rr)) c.rot += 1.2;
}

function renderKreator() {
  const c = kreator;
  R(0, 0, W, H, '#2a3a4a');
  for (let y = 0; y < H; y += 12) for (let x = (y / 12) % 2 ? 0 : 12; x < W; x += 24) R(x, y, 12, 12, '#2f4152');
  ctext('NAPRAVI SVOG LIKA', W / 2, 9, '#ffd23f', 2, '#101820');
  panel(10, 26, 194, 186, '#3a3346');
  for (let i = 0; i < 8; i++) {
    const y = krRedY(i), sel = c.red === i;
    if (sel) R(12, y - 5, 190, 15, 'rgba(255,210,63,0.12)');
    glyphs(KR_REDOVI[i], 18, y, sel ? '#ffd23f' : '#e8e0ff', 1);
    const k = KR_KLJUC[i];
    if (i === 0) { panel(76, y - 4, 120, 13, '#1e1a26'); glyphs((c.ime || (sel ? '' : input.touch ? 'DODIRNI...' : 'KUCAJ...')) + (sel && Math.sin(T * 6) > 0 ? '_' : ''), 81, y, c.ime ? '#ffffff' : '#7a7090', 1); }
    else if (typeof k[1][0] === 'string') k[1].forEach((col, j) => { const x = 78 + j * 17; if (c.lik[k[0]] === j) R(x - 2, y - 3, 15, 12, '#ffd23f'); R(x - 1, y - 2, 13, 10, '#0d0b10'); R(x, y - 1, 11, 8, col); R(x, y - 1, 11, 1, 'rgba(255,255,255,0.3)'); });
    else { panel(76, y - 4, 120, 13, '#241f2c'); glyphs('<', 81, y, '#ffd23f', 1); glyphs('>', 189, y, '#ffd23f', 1); const v = k[1][c.lik[k[0]]][1]; glyphs(v, 136 - tw(v) / 2, y, '#ffffff', 1); }
  }
  const ry = krRedY(8); panel(18, ry - 4, 176, 15, c.red === 8 ? '#6b5a9a' : '#55497a'); ctext('NASUMIČNO', 106, ry, '#ffe07a', 1, null);
  glyphs(input.touch ? 'DODIRNI ZA IZBOR' : 'STRELICE: IZBOR  ENTER: DALJE', 18, 200, '#9a90b0', 1);
  if (hasSave) ctext('PAŽNJA: KRENI BRIŠE STARU IGRU!', Math.round(204 + (W - 204) / 2), 208, '#ff8a7a', 1, '#101820');
  const rr = krDesno(), cx = rr.cx;
  ell(cx, 176, 44, 10, '#101820'); ell(cx, 174, 42, 9, '#5a6a4a'); ell(cx, 172, 38, 7, '#6f8a5a'); ell(cx, 171, 30, 5, '#82a06a');
  const dirs = ['down', 'right', 'up', 'left'], dir = dirs[Math.floor(((c.rot / 1.2) % 4 + 4) % 4)];
  chibi(cx, 172, izgledIzLika(c.lik), dir, 0, 4);
  ctext(c.ime || 'ŠETAČ', cx, 32, '#ffffff', 2, '#101820');
  glyphs('<', rr.rl.x + 3, rr.rl.y + 4, '#ffd23f', 1); glyphs('>', rr.rr.x + 3, rr.rr.y + 4, '#ffd23f', 1);
  panel(rr.kreni.x, rr.kreni.y, rr.kreni.w, rr.kreni.h, c.red === 9 ? '#4faa4a' : '#3f8a3a'); ctext('KRENI >', cx, rr.kreni.y + 7, '#ffffff', 1, null);
  panel(rr.nazad.x, rr.nazad.y, rr.nazad.w, rr.nazad.h, '#55497a'); ctext('< NAZAD', rr.nazad.x + rr.nazad.w / 2, rr.nazad.y + 4, '#e8e0ff', 1, null);
  if (c.tast) {
    g.fillStyle = 'rgba(10,8,14,0.8)'; g.fillRect(0, 0, W, H);
    panel(Math.round(W / 2 - 120), 70, 240, 134, '#2e2838');
    ctext('IME LIKA', W / 2, 76, '#ffd23f', 1, null);
    panel(Math.round(W / 2 - 60), 88, 120, 14, '#1e1a26'); ctext(c.ime + (Math.sin(T * 6) > 0 ? '_' : ' '), W / 2, 92, '#ffffff', 1, null);
    for (const t of krTasteri()) { panel(t.x, t.y, t.w, t.h, t.s === 'GOTOVO' ? '#3f8a3a' : '#55497a'); ctext(t.s, t.x + t.w / 2, t.y + 5, '#ffffff', 1, null); }
  }
}
