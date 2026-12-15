// =====================================================================
//  TORBA: opis stvari, bacanje (Q), ormar u kući, meni pauze sa čuvanjem
// =====================================================================
const ORMAR_MESTA = 16;              // koliko stvari staje u ormar
const ORMAR_POZ = { x: 166, y: 70 }; // gde staješ da otvoriš ormar (kuća)

// ----- opis izabrane stvari -----
function opisPredmeta(t) {
  const d = ITEMS[t]; if (!d) return '';
  if (d.tip === 'hrana') { const p = []; if (d.hp) p.push('+' + d.hp + ' ŽIVOTA'); if (d.en) p.push('+' + d.en + ' ENERGIJE'); return p.join(', '); }
  if (d.tip === 'oruzje') return 'ŠTETA ' + d.dmg + ', ' + (d.cd <= 0.32 ? 'BRZ' : d.cd >= 0.5 ? 'SPOR' : 'NORMALAN') + (d.dom >= 22 ? ', DUGAČAK' : '');
  if (d.tip === 'oprema') return 'ODBRANA +' + d.odbrana + ', ' + { glava: 'NA GLAVU', telo: 'NA TELO', noge: 'NA NOGE' }[d.mesto];
  return d.opis;
}
function natpisPredmeta(s) {
  if (!s) return 'PRAZNE RUKE - PESNICA, ŠTETA ' + PESNICA.dmg;
  return ITEMS[s.t].ime + ' - ' + opisPredmeta(s.t);
}

// ----- bacanje i podizanje -----
function stvariNaZemlji() { if (!S.zemlja) S.zemlja = []; return S.zemlja; }
function baciPredmet() {
  const s = S.inv[S.sel]; if (!s) return;
  if (S.naBiciklu) { toast('PRVO SIĐI SA BICIKLA (B).'); return; }
  const d = ITEMS[s.t];
  if (d.tip === 'zadatak') { toast('TO TI TREBA ZA ZADATAK. NE BACAJ!', '#ffb070'); SFX.fail(); return; }
  const f = DIRV[player.dir];
  let x = Math.round(player.x + f.x * 12), y = Math.round(player.y + f.y * 8 + 2);
  if (!slobodno(player, x, y)) { x = Math.round(player.x); y = Math.round(player.y + 1); }
  const L = stvariNaZemlji();
  const tu = d.stack && L.find(o => o.t === s.t && o.mapa === SV.id && dist(o.x, o.y, x, y) < 10);
  if (tu) tu.n++; else L.push({ t: s.t, n: 1, x, y, mapa: SV.id });
  if (--s.n <= 0) S.inv[S.sel] = null;
  fishing = null; SFX.select(); toast('BACIO SI: ' + d.ime + '. MOŽEŠ DA GA UZMEŠ NAZAD (E).');
}
function podigni(o) {
  if (!addItem(o.t, o.n)) { toast('TORBA JE PUNA!', '#ff9a7a'); SFX.fail(); return; }
  S.zemlja = stvariNaZemlji().filter(z => z !== o);
  SFX.pickup(); toast('UZEO SI: ' + ITEMS[o.t].ime + (o.n > 1 ? ' X' + o.n : ''), '#7fe08a');
}
function zemljaRadnje(L) {
  for (const o of stvariNaZemlji()) if (o.mapa === SV.id) L.push({ x: o.x, y: o.y, r: 16, lx: o.x, ly: o.y - 12, label: 'UZMI ' + ITEMS[o.t].ime, fn: () => podigni(o) });
  if (SV.id === 'kuca') L.push({ x: ORMAR_POZ.x, y: ORMAR_POZ.y, r: 22, lx: ORMAR_POZ.x, ly: ORMAR_POZ.y - 26, label: 'ORMAR', fn: otvoriOrmar });
}
function zemljaZaCrtanje(list) {
  for (const o of stvariNaZemlji()) if (o.mapa === SV.id) list.push({ y: o.y - 1, f: () => {
    ell(o.x, o.y, 6, 2, 'rgba(0,0,0,0.28)'); ikona(o.t, o.x - 6, o.y - 12);
    if (o.n > 1) text(String(o.n), o.x + 4, o.y - 6, '#ffffff', 1, '#000');
  } });
}
// dugme za bacanje (desno od torbe), radi i na dodir
function baciBtnRect() { if (!S || !S.inv[S.sel]) return null; const r = hotbarRect(); return { x: r.x + r.w + 2, y: r.y + 3, w: 16, h: 16 }; }
function baciBtnHit(x, y) { const r = baciBtnRect(); return !!r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }
function renderBaciBtn() {
  const r = baciBtnRect(); if (!r) return;
  panel(r.x, r.y, r.w, r.h, '#5a2a3a');
  if (input.touch) { R(r.x + 4, r.y + 7, 8, 2, '#ffffff'); R(r.x + 7, r.y + 4, 2, 2, '#ffffff'); R(r.x + 7, r.y + 10, 2, 2, '#ffffff'); }
  else glyphs('Q', r.x + 6, r.y + 5, '#ffffff', 1);
}

// ----- ormar -----
let ormar = null;                    // { sel } : 0-15 ormar, 16-23 torba
function ormarStvari() { if (!S.ormar) S.ormar = new Array(ORMAR_MESTA).fill(null); return S.ormar; }
function otvoriOrmar() { ormarStvari(); ormar = { sel: ORMAR_MESTA }; fishing = null; SFX.select(); }
function ormarCelija(i) {
  const pw = 8 * SLOT + 12, x0 = Math.round(W / 2 - pw / 2) + 6, y0 = 52;
  const red = i < ORMAR_MESTA ? Math.floor(i / 8) : 2, kol = i < ORMAR_MESTA ? i % 8 : i - ORMAR_MESTA;
  return { x: x0 + kol * SLOT, y: y0 + red * SLOT + (red === 2 ? 22 : 0), w: SLOT, h: SLOT };
}
function ormarSlot(i) { return i < ORMAR_MESTA ? { niz: ormarStvari(), k: i } : { niz: S.inv, k: i - ORMAR_MESTA }; }
function ormarPrebaci(i) {
  const { niz, k } = ormarSlot(i), s = niz[k]; if (!s) return;
  if (i < ORMAR_MESTA) {                                  // iz ormara u torbu
    if (!addItem(s.t, s.n)) { toast('TORBA JE PUNA!', '#ff9a7a'); SFX.fail(); return; }
    niz[k] = null;
  } else {                                                // iz torbe u ormar
    const O = ormarStvari(), d = ITEMS[s.t];
    const isto = d.stack && O.find(o => o && o.t === s.t);
    if (isto) isto.n += s.n;
    else { const j = O.findIndex(o => !o); if (j < 0) { toast('ORMAR JE PUN!', '#ff9a7a'); SFX.fail(); return; } O[j] = { t: s.t, n: s.n }; }
    niz[k] = null;
  }
  SFX.pickup(); save();
}
function updateOrmar() {
  const o = ormar, N = ORMAR_MESTA + 8;
  if (isHit('Escape', 'KeyQ')) { ormar = null; SFX.select(); save(); return; }
  const kol = o.sel < ORMAR_MESTA ? o.sel % 8 : o.sel - ORMAR_MESTA, red = o.sel < ORMAR_MESTA ? Math.floor(o.sel / 8) : 2;
  const idi = (r, c) => { r = (r + 3) % 3; c = (c + 8) % 8; o.sel = r < 2 ? r * 8 + c : ORMAR_MESTA + c; SFX.blip(); };
  if (isHit('ArrowLeft', 'KeyA')) idi(red, kol - 1);
  if (isHit('ArrowRight', 'KeyD')) idi(red, kol + 1);
  if (isHit('ArrowUp', 'KeyW')) idi(red - 1, kol);
  if (isHit('ArrowDown', 'KeyS')) idi(red + 1, kol);
  if (isHit('Enter', 'Space', 'KeyE')) ormarPrebaci(o.sel);
  if (input.usingMouse && !input.touch) for (let i = 0; i < N; i++) { const c = ormarCelija(i); if (input.mx >= c.x && input.mx < c.x + c.w && input.my >= c.y && input.my < c.y + c.h) o.sel = i; }
  const p = input.tap; if (!p) return;
  for (let i = 0; i < N; i++) { const c = ormarCelija(i); if (p.x >= c.x && p.x < c.x + c.w && p.y >= c.y && p.y < c.y + c.h) { o.sel = i; ormarPrebaci(i); return; } }
  const z = ormarZatvoriRect(); if (p.x >= z.x && p.x < z.x + z.w && p.y >= z.y && p.y < z.y + z.h) { ormar = null; SFX.select(); save(); }
}
function ormarZatvoriRect() { const c = ormarCelija(ORMAR_MESTA); return { x: Math.round(W / 2 - 30), y: c.y + SLOT + 20, w: 60, h: 14 }; }
function renderOrmar() {
  g.fillStyle = 'rgba(10,8,14,0.72)'; g.fillRect(0, 0, W, H);
  const pw = 8 * SLOT + 12, px = Math.round(W / 2 - pw / 2), z = ormarZatvoriRect();
  const sw = Math.min(W - 12, 300);
  panel(Math.round(W / 2 - sw / 2), 24, sw, z.y + z.h + 6 - 24, '#3a2e24');
  ctext('ORMAR', W / 2, 32, '#ffd23f', 1, null); glyphs('ORMAR (' + ORMAR_MESTA + ' MESTA)', px + 6, 44, '#e8d8c0', 1);
  glyphs('TORBA', px + 6, ormarCelija(ORMAR_MESTA).y - 9, '#e8d8c0', 1);
  for (let i = 0; i < ORMAR_MESTA + 8; i++) {
    const c = ormarCelija(i), { niz, k } = ormarSlot(i), s = niz[k], sel = i === ormar.sel;
    R(c.x + 1, c.y + 1, SLOT - 2, SLOT - 2, sel ? '#6b5a8a' : i < ORMAR_MESTA ? '#2a2018' : '#1e1a26');
    if (sel) { R(c.x, c.y, SLOT, 1, '#ffd23f'); R(c.x, c.y + SLOT - 1, SLOT, 1, '#ffd23f'); R(c.x, c.y, 1, SLOT, '#ffd23f'); R(c.x + SLOT - 1, c.y, 1, SLOT, '#ffd23f'); }
    if (s) { ikona(s.t, c.x + 3, c.y + 3); if (s.n > 1) text(String(s.n), c.x + SLOT - 2 - tw(String(s.n)), c.y + SLOT - 7, '#ffffff', 1, '#000'); }
  }
  const { niz, k } = ormarSlot(ormar.sel), s = niz[k];
  if (s) ctext(natpisPredmeta(s), W / 2, z.y - 8, '#ffffff', 1, null);
  panel(z.x, z.y, z.w, z.h, '#55497a'); ctext('ZATVORI', W / 2, z.y + 4, '#ffffff', 1, null);
  ctext(input.touch ? 'DODIRNI STVAR DA JE PREBACIŠ' : 'STRELICE + E (ILI KLIK): PREBACI   ESC: ZATVORI', W / 2, H - 12, '#c8bce0', 1, '#000');
}

// ----- meni pauze (ESC) -----
const PAUZA_OPCIJE = [['NASTAVI', 'nastavi'], ['SAČUVAJ IGRU', 'sacuvaj'], ['KONTROLE', 'kontrole'], ['MUZIKA', 'muzika'], ['ŠIFRA IGRE (PRENOS)', 'sifra'], ['SAČUVAJ I IZAĐI U MENI', 'meni']];
let pauzaSel = 0, pauzaPoruka = 0;
function pauzaRect(i) { return { x: Math.round(W / 2 - 75), y: 92 + i * 18, w: 150, h: 15 }; }
function updatePauza(dt) {
  pauzaPoruka = Math.max(0, pauzaPoruka - dt);
  if (SIFRA.otvoren) return;
  if (isHit('ArrowDown', 'KeyS')) { pauzaSel = (pauzaSel + 1) % PAUZA_OPCIJE.length; SFX.blip(); }
  if (isHit('ArrowUp', 'KeyW')) { pauzaSel = (pauzaSel + PAUZA_OPCIJE.length - 1) % PAUZA_OPCIJE.length; SFX.blip(); }
  let izbor = isHit('Enter', 'Space', 'KeyE') ? pauzaSel : -1;
  PAUZA_OPCIJE.forEach((_, i) => { const r = pauzaRect(i), p = input.tap;
    if (input.usingMouse && !input.touch && input.mx >= r.x && input.mx < r.x + r.w && input.my >= r.y && input.my < r.y + r.h) pauzaSel = i;
    if (p && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h) izbor = i; });
  if (izbor < 0) return;
  const a = PAUZA_OPCIJE[izbor][1]; SFX.select();
  if (a === 'nastavi') paused = false;
  else if (a === 'sacuvaj') { save(); pauzaPoruka = 2; }
  else if (a === 'kontrole') { paused = false; showControls = true; }
  else if (a === 'muzika') musToggle();
  else if (a === 'sifra') { save(); SIFRA.pokaziIzvoz('RAVNOGRAD', S); }
  else if (a === 'meni') { save(); hasSave = true; paused = false; menuSel = 0; state = 'meni'; }
}
function renderPauza() {
  g.fillStyle = 'rgba(10,8,14,0.7)'; g.fillRect(0, 0, W, H);
  panel(Math.round(W / 2 - 90), 56, 180, 150);
  ctext('PAUZA', W / 2, 64, '#ffd23f', 2, null);
  PAUZA_OPCIJE.forEach((o, i) => { const r = pauzaRect(i), sel = i === pauzaSel; panel(r.x, r.y, r.w, r.h, sel ? '#55497a' : '#2e2838'); ctext(o[1] === 'muzika' ? 'MUZIKA: ' + (MUZ.on ? 'UKLJUČENA' : 'ISKLJUČENA') : o[0], W / 2, r.y + 5, sel ? '#ffd23f' : '#e8e0ff', 1, null); });
  if (pauzaPoruka > 0) ctext('IGRA JE SAČUVANA!', W / 2, 82, '#7fe08a', 1, null);
  else ctext(input.touch ? 'DODIRNI IZBOR' : 'STRELICE + ENTER, ESC = NASTAVI', W / 2, 82, '#a89ec0', 1, null);
}
