'use strict';
// =====================================================================
//  IGRA: Ravnograd - šetnja, likovi, zadaci
// =====================================================================

// ----- podešavanja (slobodno menjaj) -----
const BRZINA_HODA = 62;
const BRZINA_TRCANJA = 115;
const TROSAK_TRCANJA = 18;       // energije u sekundi
const OBNOVA_ENERGIJE = 14;
const MAX_HP = 100, MAX_EN = 100;
const BRZINA_BICIKLA = 135;
const MINUTA_PO_SEKUNDI = 1;     // brzina sata (dan traje 24 minuta)
const POCETAK_DANA = 8 * 60;
const SAN_SATI = 6;              // koliko sati prođe kad spavaš
const PRAVI_SAVE = 'ravnograd_cuvanje_v3';
// probna scena (npr. index.html?scena=banka) ima SVOJ save i ne dira pravu igru
const SCENA = (new URLSearchParams(location.search).get('scena') || '').replace(/[^a-z]/g, '') || null;
const SAVE_KEY = SCENA ? 'ravnograd_scena_' + SCENA : PRAVI_SAVE;

const IZGLED_IGRACA = { hairStyle: 'short', hair: '#4a2f1d', skin: '#f1c093', shirt: '#2f64d6', pants: '#33395a', shoes: '#f0f0f0' };

// =====================================================================
//  STANJE
// =====================================================================
let state = 'meni';
let S = null, player = null;
const cam = { x: 0, y: 0 };
let T = 0, paused = false, mapaOtvorena = false, showControls = false;
let mesto = null, mestoT = 0, mestoNovo = 0, autosave = 0, ivicaT = 0;
let toasts = [];
let svetSpreman = false;

function toast(t, c = '#ffffff') { toasts.push({ t, c, life: 3.2 }); if (toasts.length > 3) toasts.shift(); }

function newState() {
  return { v: 3, name: 'ŠETAČ', mapa: 'kuca', x: MESTA.krevet.x + 14, y: MESTA.krevet.y, dir: 'down', hp: MAX_HP, en: MAX_EN, money: 200, time: POCETAK_DANA, dan: 1,
    inv: new Array(BROJ_SLOTOVA).fill(null), sel: 0, equip: { glava: null, telo: null, noge: null },
    q: { ljubica: 0, rade: 0, smilja: 0, zika: 0, pera: 0, deca: 0, ana: 0, bane: 0, stevan: 0, filip: 0, svinja: 0, dvoboj: 0, banka: 0 }, prati: null,
    flags: {}, bicikl: false, naBiciklu: false, biciklPoz: null, zuca: false, kopano: [], pisma: [], nadjena: [], dozvola: false, karta: false };
}
// izgled igrača zavisi od opreme
function igracIzgled() {
  const o = primeniOdecu(S && S.lik ? izgledIzLika(S.lik) : Object.assign({}, IZGLED_IGRACA)), e = S ? S.equip : {};
  if (e.glava === 'kaciga') { o.hat = 'helmet'; o.hatC = '#d43a3a'; }
  if (e.glava === 'kacket') { o.hat = 'cap'; o.hatC = '#2f64d6'; }
  if (e.telo === 'prsluk') o.vest = '#c8e020';
  if (e.noge === 'cizme') o.shoes = '#2a6a2a';
  return o;
}
function save() {
  if (!S || !player) return;
  S.x = Math.round(player.x); S.y = Math.round(player.y); S.dir = player.dir; S.mapa = SV.id;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); SIFRA.ucitano = null; }
  catch (e) { SIFRA.ucitano = JSON.parse(JSON.stringify(S)); }   // pregledač ne da da se upiše: bar dok je stranica otvorena
}
function loadSave() {
  if (SIFRA.ucitano && SIFRA.ucitano.v === 3) return JSON.parse(JSON.stringify(SIFRA.ucitano));   // igra iz šifre
  try { const s = localStorage.getItem(SAVE_KEY); const o = s ? JSON.parse(s) : null; return o && o.v === 3 ? o : null; }
  catch (e) { return null; }
}
let hasSave = !!loadSave();

function pripremiSvet() { if (!svetSpreman) { napraviSvet(); svetSpreman = true; } }

// prelaz između mapa (grad, pekara, kuća)
let prelaz = 0;
function promeniMapu(id, x, y, dir) {
  if (MAPE[id].indoor && S.naBiciklu) {   // bicikl ostaje ispred vrata
    S.naBiciklu = false; S.biciklPoz = { mapa: 'grad', x: player.x + 16, y: player.y + 6 };
    toast('OSTAVIO SI BICIKL ISPRED VRATA.');
  }
  SV = MAPE[id];
  player.x = x; player.y = y; player.dir = dir;
  fishing = null; prelaz = 0.35; mesto = null; mestoT = 0;
  SFX.door(); updateCam(0, true); save();
}

// =====================================================================
//  KRETANJE I SUDARI
// =====================================================================
function blocked(x0, y0, x1, y1) {
  const mx = (x0 + x1) / 2;
  if (solidAt(x0, y0) || solidAt(x1, y0) || solidAt(x0, y1) || solidAt(x1, y1) || solidAt(mx, y0) || solidAt(mx, y1)) return true;
  for (const r of SV.rects) if (x0 < r.x + r.w && x1 > r.x && y0 < r.y + r.h && y1 > r.y) return true;
  return false;
}
// likovi su prepreka za igrača (osim ako već stoji u njima, da ne zaglavi)
function likBlokira(e, x, y) {
  const pre = (n, px, py) => Math.abs(n.x - px) < (n.cw + e.cw) / 2 && py > n.y - n.ch && py - e.ch < n.y;
  for (const n of NPCS) if (n.vidljiv && n.mapa === SV.id && pre(n, x, y) && !pre(n, e.x, e.y)) return true;
  return false;
}
const slobodno = (e, x, y) => !blocked(x - e.cw / 2, y - e.ch, x + e.cw / 2, y - 0.01) && (e !== player || !likBlokira(e, x, y));
function moveEnt(e, dx, dy) {
  // ako je put zatvoren, lik sklizne uz ivicu (lakše oko drveća i uglova)
  if (dx) {
    const nx = e.x + dx;
    if (slobodno(e, nx, e.y)) e.x = nx;
    else if (!dy) for (const s of [1, -1]) { let ok = false; for (let k = 1; k <= 5; k++) if (slobodno(e, nx, e.y + s * k)) { e.y += s * Math.min(Math.abs(dx), 1); ok = true; break; } if (ok) break; }
  }
  if (dy) {
    const ny = e.y + dy;
    if (slobodno(e, e.x, ny)) e.y = ny;
    else if (!dx) for (const s of [1, -1]) { let ok = false; for (let k = 1; k <= 5; k++) if (slobodno(e, e.x + s * k, ny)) { e.x += s * Math.min(Math.abs(dy), 1); ok = true; break; } if (ok) break; }
  }
}
function dirFrom(dx, dy) { return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); }

function makePlayer() { return { x: S.x, y: S.y, dir: S.dir || 'down', step: 0, stepT: 0, lastStep: 0, cw: 10, ch: 6, runRest: 0, kx: 0, ky: 0, atkT: 0, atkCd: 0, aim: 0, hurtT: 0 }; }

// ----- borba: udarac, povreda, nesvestica -----
function smerUdarca() {
  if (input.usingMouse && !input.touch) return Math.atan2(input.my + cam.y - (player.y - 10), input.mx + cam.x - player.x);
  const f = DIRV[player.dir]; return Math.atan2(f.y, f.x);
}
function udari(w) {
  if (player.atkCd > 0 || fishing || S.naBiciklu) return;
  if (dvoboj) w = ITEMS.stap;                 // u dvoboju samo štapovi
  player.atkCd = w.cd; player.atkT = 0.18; player.aim = smerUdarca();
  const ax = Math.cos(player.aim), ay = Math.sin(player.aim);
  player.dir = dirFrom(ax, ay); SFX.swing();
  const cx = player.x, cy = player.y - 8;
  const pogodi = (x, y) => { const dx = x - cx, dy = (y - 6) - cy, d = Math.hypot(dx, dy); return d <= w.dom + 8 && ((dx * ax + dy * ay) / (d || 1) >= 0.3 || d < 9); };
  udarNaNeprijatelje(pogodi, w, ax, ay);
  if (SV.id !== 'grad' || dvoboj) return;
  for (const z of ZIVOTINJE) {
    if (!pogodi(z.x, z.y)) continue;
    if (z.kind === 'guska') udariGusku(z, w.dmg, ax, ay);
    else if (z.kind === 'golub' && z.z <= 0) poleti(z);
    else if (z.kind === 'kokoska') efekti.push({ t: 'tekst', x: z.x, y: z.y - 14, s: 'KO-KO!', life: 1 });
  }
  for (const n of NPCS) if (n.vidljiv && n.mapa === SV.id && pogodi(n.x, n.y)) efekti.push({ t: 'tekst', x: n.x, y: n.y - 34, s: pick(['EJ! ŠTA RADIŠ?!', 'ALO BRE!', 'POLAKO, MALI!']), life: 1.4 });
}
function povrediIgraca(dmg, izvor) {
  if (player.hurtT > 0 || dialog || igrica || prelaz > 0) return;
  let od = 0; for (const k in S.equip) if (S.equip[k]) od += ITEMS[S.equip[k]].odbrana || 0;
  const d = Math.max(1, dmg - od);
  S.hp -= d; player.hurtT = 0.8;
  const a = Math.atan2(player.y - izvor.y, player.x - izvor.x);
  player.kx = Math.cos(a) * 150; player.ky = Math.sin(a) * 150;
  efekti.push({ t: 'broj', x: player.x, y: player.y - 34, s: '-' + d, c: '#ff6b6b', life: 1 });
  SFX.hurt(); fishing = null;
  if (S.naBiciklu) { S.naBiciklu = false; S.biciklPoz = { mapa: SV.id, x: player.x, y: player.y + 2 }; toast('PAO SI SA BICIKLA!', '#ff9a7a'); }
  if (S.hp <= 0) { S.hp = 0; if (!borbaPoraz()) onesvesti(); }
}
function onesvesti() {
  promeniMapu('kuca', MESTA.krevet.x + 14, MESTA.krevet.y, 'down');
  S.hp = 50; S.en = MAX_EN; dodajVreme(120); smiriGuske(); resetBorbe();
  const izg = Math.floor(S.money / 2); S.money -= izg;          // gubiš pola para koje nosiš
  openDialog([say(null, 'Sve se zacrnelo... Probudio si se u svom krevetu, dva sata kasnije. Guske ne praštaju.' + (izg ? ' Izgubio si ' + izg + ' dinara! Pare u banci su na sigurnom.' : ''))]);
}
function dodajVreme(min) {
  const t = S.time + min;
  S.dan += Math.floor(t / 1440); S.time = t % 1440;
}
function spavaj() {
  prelaz = 0.9; SFX.door();
  dodajVreme(SAN_SATI * 60);
  S.hp = MAX_HP; S.en = MAX_EN; smiriGuske();
  toast('ODSPAVAO SI ' + SAN_SATI + ' SATI. SAD JE ' + clockStr() + ' (DAN ' + S.dan + ').', '#7fe0ff');
  save();
}

function updatePlayer(dt) {
  let ix = 0, iy = 0;
  if (isDown('KeyA', 'ArrowLeft')) ix -= 1;
  if (isDown('KeyD', 'ArrowRight')) ix += 1;
  if (isDown('KeyW', 'ArrowUp')) iy -= 1;
  if (isDown('KeyS', 'ArrowDown')) iy += 1;
  if (input.joy.id !== null) { const jx = input.joy.dx / 22, jy = input.joy.dy / 22; if (Math.hypot(jx, jy) > 0.25) { ix = jx; iy = jy; } }
  const len = Math.hypot(ix, iy);
  if (len > 1) { ix /= len; iy /= len; }
  const moving = len > 0.15;
  player.moving = moving;
  const wantRun = isDown('ShiftLeft', 'ShiftRight') || input.tRun !== null;
  const running = wantRun && moving && S.en > 1 && !S.naBiciklu;
  player.running = running;
  const sp = S.naBiciklu ? BRZINA_BICIKLA : running ? BRZINA_TRCANJA : BRZINA_HODA;
  if (running) { S.en = Math.max(0, S.en - TROSAK_TRCANJA * dt); player.runRest = 0.7; }
  else { player.runRest -= dt; if (player.runRest <= 0) S.en = Math.min(MAX_EN, S.en + OBNOVA_ENERGIJE * dt); }
  const ox = player.x, oy = player.y;
  moveEnt(player, ix * sp * dt + player.kx * dt, iy * sp * dt + player.ky * dt);
  player.kx -= player.kx * Math.min(1, dt * 9); player.ky -= player.ky * Math.min(1, dt * 9);
  player.atkT = Math.max(0, player.atkT - dt); player.atkCd = Math.max(0, player.atkCd - dt); player.hurtT = Math.max(0, player.hurtT - dt);
  if (moving) {
    player.dir = dirFrom(ix, iy);
    player.stepT += dt * (running ? 15 : 10);
    const sn = Math.sin(player.stepT), st = sn > 0.3 ? 1 : sn < -0.3 ? -1 : 0;
    if (st !== 0 && st !== player.lastStep && !S.naBiciklu) SFX.step();
    if (st !== 0) player.lastStep = st;
    player.step = st;
    if (ox === player.x && oy === player.y && ivicaT <= 0 && (player.x < 20 || player.y < 30 || player.x > SV.pw - 20 || player.y > SV.ph - 20)) { ivicaT = 4; toast(SV.indoor ? 'IZLAZ JE NA VRATIMA DOLE.' : 'OVDE SE ZA SADA ZAVRŠAVA CENTAR.', '#ffe07a'); }
  } else player.step = 0;
}

function updateCam(dt, snap) {
  // mala mapa (unutrašnjost) stoji na sredini ekrana
  const tx = SV.pw <= W ? (SV.pw - W) / 2 : clamp(player.x - W / 2, 0, SV.pw - W);
  let ty = SV.ph <= H ? (SV.ph - H) / 2 + 14 : clamp(player.y - 12 - H / 2, 0, SV.ph - H);
  if (SV.ph <= H) {
    // soba: kamera ide gore-dole za igračem da HUD gore i torba dole ne pokrivaju sobu
    const dole = hotbarRect().y - 14, gore = (W + SV.pw) / 2 > W - 66 ? 60 : 38;
    const lo = -gore, hi = SV.ph - dole;
    ty = hi <= lo ? (lo + hi) / 2 : clamp(player.y - 10 - (gore + dole) / 2, lo, hi);
  }
  if (snap) { cam.x = tx; cam.y = ty; }
  else { const k = Math.min(1, dt * 9); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; }
}

// ----- dan i noć -----
function darkness() {
  const t = S.time % 1440;
  if (t < 5 * 60) return 0.7;
  if (t < 7 * 60) return 0.7 * (1 - (t - 5 * 60) / 120);
  if (t < 17.5 * 60) return 0;
  if (t < 20 * 60) return (t - 17.5 * 60) / 150 * 0.7;
  return 0.7;
}
function duskTint() { const t = (S.time % 1440) / 60; return t < 16.5 || t > 20.5 ? 0 : t < 18.5 ? (t - 16.5) / 2 : (20.5 - t) / 2; }
function clockStr() { const t = Math.floor(S.time) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }

// =====================================================================
//  PETLJA IGRE
// =====================================================================
function updateGame(dt) {
  for (const t of toasts) t.life -= dt; toasts = toasts.filter(t => t.life > 0);
  prelaz = Math.max(0, prelaz - dt);
  updateEfekti(dt);
  if (showControls) { if (input.pressed.size || input.tap) showControls = false; return; }
  // razgovor i mini igra imaju prednost
  if (igrica) { updateIgrica(dt); return; }
  if (dialog) { updateDialog(dt); return; }
  if (dnevnikOtvoren) { if (isHit('KeyJ', 'Escape') || input.tap) { dnevnikOtvoren = false; SFX.select(); } return; }
  if (ormar) { updateOrmar(); return; }
  if (kabina) { updateKabina(dt); return; }
  if (isHit('Escape', 'KeyP')) { if (mapaOtvorena) mapaOtvorena = false; else if (fishing) fishing = null; else paused = !paused; SFX.select(); return; }
  if (input.tap && pauseBtnHit(input.tap.x, input.tap.y)) { paused = !paused; SFX.select(); return; }
  if (paused) { updatePauza(dt); return; }
  if (isHit('KeyM') || (input.tap && mapaBtnHit(input.tap.x, input.tap.y))) { mapaOtvorena = !mapaOtvorena; SFX.select(); return; }
  if (mapaOtvorena) { if (input.tap) mapaOtvorena = false; return; }
  if (isHit('KeyJ') || (input.tap && dnevnikBtnHit(input.tap.x, input.tap.y))) { dnevnikOtvoren = true; SFX.select(); return; }
  if (isHit('KeyN')) { const t = S.time % 1440; S.time = (t > 17 * 60 || t < 5 * 60) ? 10 * 60 : 21 * 60; toast(S.time === 600 ? 'DAN' : 'NOĆ', '#7fe0ff'); }

  // torba: 1-8, točkić miša, dodir na slot
  for (let i = 0; i < BROJ_SLOTOVA; i++) if (isHit('Digit' + (i + 1))) { S.sel = i; fishing = null; SFX.blip(); }
  if (input.wheel) { S.sel = (S.sel + (input.wheel > 0 ? 1 : BROJ_SLOTOVA - 1)) % BROJ_SLOTOVA; fishing = null; input.wheel = 0; }
  let tapUsed = false;
  if (input.tap) { const i = hotbarHit(input.tap.x, input.tap.y); if (i >= 0) { if (S.sel === i) koristi(); else { S.sel = i; fishing = null; SFX.blip(); } tapUsed = true; } }
  if (input.tap && !tapUsed) { const m = opremaHit(input.tap.x, input.tap.y); if (m) { tapUsed = true; skiniOpremu(m); } }
  if ((isHit('KeyQ') || (input.tap && !tapUsed && baciBtnHit(input.tap.x, input.tap.y)))) { tapUsed = true; baciPredmet(); }

  if (isHit('KeyB') || (input.tap && !tapUsed && biciklBtnHit(input.tap.x, input.tap.y))) { tapUsed = true; prebaciBicikl(); }

  if (fishing) {
    // dok pecaš, ne hodaš
    if (isHit('Space', 'KeyE', 'Enter') || (input.tap && !tapUsed) || input.tUse === 'tap') { input.tUse = null; fishingClick(); }
    else if (isDown('KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight') || input.joy.id !== null) fishing = null;
    updateFishing(dt);
  } else {
    updatePlayer(dt);
    const it = bestInteract();
    if (isHit('KeyE', 'Enter') || input.tUse === 'e') { input.tUse = null; if (it) it.fn(); }
    else if (input.tDrzi != null && input.tUse !== 'tap' && natpisUdar() === 'UDAR') koristi();
    else if (isHit('Space') || input.tUse === 'tap' || (input.clicked && !input.touch && input.tap && !tapUsed && !uiHit(input.tap.x, input.tap.y))) { input.tUse = null; koristi(); }
  }
  // izlaz iz pekare ili kuće: stani na otirač
  if (SV.id === 'aerodrom') updateAerodrom(dt);
  else if (SV.indoor && player.y > SV.ph - 10 && player.moving && player.dir === 'down') {     // izlaziš samo kad sam kreneš ka vratima
    const v = vrataZaMapu(SV.id); promeniMapu('grad', v.x, v.y + 14, 'down');
  }

  dodajVreme(MINUTA_PO_SEKUNDI * dt);
  updateLikovi(dt);
  updateZivotinje(dt);
  updateBorba(dt);
  updateCam(dt);
  ivicaT -= dt;
  mestoT -= dt;
  if (mestoT <= 0) {
    mestoT = 0.3; const m = imeMesta(player.x, player.y);
    if (m !== mesto) { mesto = m; mestoNovo = 2.5; if (m === 'GRADSKA PIJACA' && !PIJACA_RADI()) toast('PIJACA JE ZATVORENA. RADI OD 6 DO 15H.', '#ffb070'); }
  }
  mestoNovo -= dt;
  autosave += dt; if (autosave > 10) { autosave = 0; save(); }
}

// ----- korišćenje predmeta (SPACE / klik) -----
function koristi() {
  if (dvoboj) { udari(ITEMS.stap); return; }
  const s = S.inv[S.sel];
  if (!s) { udari(PESNICA); return; }
  const d = ITEMS[s.t];
  if (d.tip === 'oruzje') { udari(d); return; }
  if (d.tip === 'oprema') {
    const stara = S.equip[d.mesto];
    S.equip[d.mesto] = s.t; S.inv[S.sel] = stara ? { t: stara, n: 1 } : null;
    toast('STAVIO SI: ' + d.ime + ' (ODBRANA +' + d.odbrana + ')', '#7fe08a'); SFX.pickup(); save();
    return;
  }
  if (d.tip === 'hrana') {
    if (S.en >= MAX_EN && S.hp >= MAX_HP) { toast('NISI GLADAN.'); return; }
    S.hp = Math.min(MAX_HP, S.hp + d.hp); S.en = Math.min(MAX_EN, S.en + d.en); removeItem(s.t); if (['sok', 'kafa', 'limunada', 'sirup', 'jogurt', 'pivo', 'voda'].includes(s.t)) SFX.gutljaj(); else SFX.eat();
    efekti.push({ t: 'broj', x: player.x, y: player.y - 36, s: d.en >= d.hp ? '+' + d.en + ' EN' : '+' + d.hp + ' HP', c: d.en >= d.hp ? '#ffe07a' : '#7fe08a', life: 1.2 });
  } else if (s.t === 'pecaljka') {
    if (SV.id !== 'grad') { toast('OVDE NEMA VODE.'); return; }
    startFishing();
  } else if (s.t === 'semenke') {
    if (SV.id !== 'grad') return;
    const n = nahraniGolubove();
    if (n) { removeItem('semenke'); SFX.pickup(); toast('GOLUBOVI SU SE SLETELI NA SEMENKE!', '#7fe08a'); }
    else toast('NEMA GOLUBOVA U BLIZINI. IMA IH NA TRGU I KORZOU.');
  } else toast(d.ime + ': ' + d.opis);
}
function skiniOpremu(m) {
  const t = S.equip[m]; if (!t) return;
  if (!addItem(t)) { toast('TORBA JE PUNA!', '#ff9a7a'); return; }
  S.equip[m] = null; SFX.select(); toast('SKINUO SI: ' + ITEMS[t].ime); save();
}
// bicikl: kad siđeš, ostaje gde si ga ostavio
function blizuBicikla() { const b = S.biciklPoz; return b && b.mapa === SV.id && dist(b.x, b.y, player.x, player.y) < 26; }
function prebaciBicikl() {
  if (!S.bicikl) { if (isHit('KeyB')) toast('NEMAŠ BICIKL.'); return; }
  if (S.naBiciklu) {
    S.naBiciklu = false; S.biciklPoz = { mapa: SV.id, x: player.x + 4, y: player.y + 2 }; SFX.select();
    toast('SIŠAO SI SA BICIKLA. OSTAJE OVDE.', '#7fe0ff');
  } else if (blizuBicikla()) sedniNaBicikl();
  else toast('BICIKL TI JE OSTAO NA DRUGOM MESTU (VIDI MAPU).');
}
function sedniNaBicikl() {
  const b = S.biciklPoz;
  player.x = b.x; player.y = b.y;
  if (!slobodno(player, player.x, player.y)) { player.x = b.x; player.y = b.y + 4; }
  S.naBiciklu = true; S.biciklPoz = null; fishing = null; SFX.zvonce();
  toast('SEO SI NA BICIKL. B = SIĐI.', '#7fe0ff');
}

// ----- šta može da se uradi u blizini (E) -----
function interactables() {
  const L = [], q = S.q;
  if (dvoboj) return L;
  for (const n of NPCS) if (n.vidljiv && n.mapa === SV.id) {
    const skriven = DECA_SKRIVENA.includes(n.id) && q.deca === 1 && !S.nadjena.includes(n.id);
    L.push({ x: n.x, y: n.y, r: 32, lx: n.x, ly: n.y - 30, label: skriven ? 'NAŠAO SAM TE!' : n.prodavac || n.id === 'mile' ? 'KUPI' : 'PRIČAJ', fn: () => talk(n) });
  }
  if (!S.naBiciklu && blizuBicikla()) { const b = S.biciklPoz; L.push({ x: b.x, y: b.y, r: 26, lx: b.x, ly: b.y - 20, label: 'SEDI NA BICIKL', fn: sedniNaBicikl }); }
  if (SV.id === 'kuca') {
    const k = MESTA.krevet;
    L.push({ x: k.x, y: k.y, r: 26, lx: k.x + 10, ly: k.y + 2, label: 'SPAVAJ ' + SAN_SATI + 'H', fn: spavaj });
  }
  if (SV.id === 'grad') {
    const v = MESTA.pekaraVrata;
    L.push({ x: v.x, y: v.y + 6, r: 18, lx: v.x, ly: v.y - 26, label: 'UĐI', fn: () => {
      if (!izmedju(6, 20)) { toast('PEKARA JE ZATVORENA. RADI OD 6 DO 20H.', '#ffb070'); SFX.fail(); return; }
      promeniMapu('pekara', MESTA.pekaraUlaz.x, MESTA.pekaraUlaz.y - 4, 'up');
    } });
    const k = MESTA.mojaKuca;
    L.push({ x: k.x, y: k.y + 6, r: 18, lx: k.x, ly: k.y - 34, label: 'UĐI KUĆI', fn: () => promeniMapu('kuca', MESTA.kucaUlaz.x, MESTA.kucaUlaz.y - 4, 'up') });
    if (q.bane === 1 && !S.flags.novcanik) MESTA.novcanikMesta.forEach((p, i) => {
      if ((S.flags.pretrazeno || []).includes(i)) return;
      L.push({ x: p.x, y: p.y, r: 22, lx: p.x, ly: p.y - 14, label: 'PRETRAŽI LIŠĆE', fn: () => {
        (S.flags.pretrazeno = S.flags.pretrazeno || []).push(i); SFX.step();
        if (i === (S.flags.novcanikMesto || 0)) { if (dajPredmet('novcanik')) { S.flags.novcanik = true; toast('NAŠAO SI NOVČANIK! ODNESI GA BANETU.', '#ffe07a'); } else S.flags.pretrazeno.pop(); }
        else toast('SAMO LIŠĆE I JEDNA STARA ŽVAKA. PROBAJ DRUGU GOMILU.');
        save();
      } });
    });
    if (q.filip === 1 && !hasItem('olovka') && !S.flags.olovka) { const p = MESTA.kejKlupa; L.push({ x: p.x, y: p.y + 4, r: 22, lx: p.x, ly: p.y - 20, label: 'UZMI OLOVKU', fn: () => { if (dajPredmet('olovka')) { S.flags.olovka = true; save(); } } }); }
    const mica = zivotinja('mica');
    if (q.ljubica === 1) L.push({ x: mica.x, y: mica.y, r: 24, lx: mica.x, ly: mica.y - 16, label: 'UZMI MICU', fn: () => {
      q.ljubica = 2; SFX.meow(); efekti.push({ t: 'tekst', x: mica.x, y: mica.y - 16, s: 'MJAU!', life: 1.2 });
      toast('MICA SADA IDE ZA TOBOM. ODVEDI JE BABI LJUBICI.', '#7fe08a'); save();
    } });
    if (q.pera === 1) MESTA.humke.forEach((h, i) => { if (!S.kopano.includes(i)) L.push({ x: h.x, y: h.y, r: 22, lx: h.x, ly: h.y - 14, label: 'KOPAJ', fn: () => kopaj(i) }); });
    if (q.zika === 1) for (const n of S.pisma) { const a = MESTA.adrese[n]; L.push({ x: a.x, y: a.y + 6, r: 24, lx: a.x, ly: a.y - 30, label: 'UBACI PISMO', fn: () => ubaciPismo(n) }); }
    const pas = zivotinja('pas');
    L.push({ x: pas.x, y: pas.y, r: 24, lx: pas.x, ly: pas.y - 20, label: S.zuca ? 'POMAZI ŽUĆU' : 'NAHRANI ŽUĆU', fn: () => zucaRadnja(pas) });
  } else if (SV.id === 'pekara' && q.rade === 1) {
    const s = MESTA.pekaraSto;
    L.push({ x: s.x, y: s.y, r: 26, lx: s.x, ly: s.y - 44, label: 'MESI TESTO', fn: () => { const r = likNaMapi('rade'); if (r) talk(r); else pocniTesto(); } });
  }
  aerodromRadnje(L);
  radnjeRadnje(L);
  zemljaRadnje(L);          // stvari na zemlji i ormar
  return L;
}
function bestInteract() {
  let b = null, bd = 1e9;
  for (const it of interactables()) { const d = dist(player.x, player.y, it.x, it.y); if (d < it.r && d < bd) { bd = d; b = it; } }
  return b;
}
function zucaRadnja(pas) {
  if (S.zuca) { SFX.select(); efekti.push({ t: 'tekst', x: pas.x, y: pas.y - 20, s: 'AV! AV!', life: 1.2 }); return; }
  const sel = S.inv[S.sel];
  let hrana = sel && ITEMS[sel.t].tip === 'hrana' ? sel.t : null;
  if (!hrana) { const s = S.inv.find(s => s && ITEMS[s.t].tip === 'hrana'); if (s) hrana = s.t; }
  if (!hrana) { toast('ŽUĆA JE GLADAN. DONESI MU NEŠTO DA POJEDE (KIFLU, PITU...).'); efekti.push({ t: 'tekst', x: pas.x, y: pas.y - 20, s: 'AV?', life: 1 }); return; }
  removeItem(hrana); S.zuca = true; SFX.eat();
  efekti.push({ t: 'tekst', x: pas.x, y: pas.y - 20, s: 'AV! AV!', life: 1.4 });
  toast('ŽUĆA JE SVE POJEO I SADA IDE ZA TOBOM!', '#7fe08a'); save();
}

function startGame(nova, novi) {
  S = nova ? newState() : (loadSave() || newState());
  if (nova && novi) { S.name = novi.ime; S.lik = novi.lik; }       // iz pravljenja lika
  for (const id of ZADACI) if (S.q[id] == null) S.q[id] = 0;       // stara sačuvana igra
  NEPR = []; dvoboj = null; banka = null;
  SV = MAPE[S.mapa] || MAPE.grad;
  player = makePlayer();
  updateCam(0, true);
  state = 'igra'; paused = false; mapaOtvorena = false; dnevnikOtvoren = false; dialog = null; igrica = null; fishing = null;
  toasts = []; efekti = []; mesto = null; mestoT = 0;
  napraviLikove();
  if (nova) { showControls = true; uvodnaPrica(); } else toast('NASTAVLJAŠ GDE SI STAO.', '#7fe0ff');
  save(); hasSave = true;
}
// =====================================================================
//  CRTANJE
// =====================================================================
function waterAnim(cx, cy) {
  const x0 = Math.floor(cx / 16), x1 = Math.floor((cx + W) / 16), y0 = Math.floor(cy / 16), y1 = Math.floor((cy + H) / 16);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (getT(tx, ty) !== TL.WATER || getT(tx, ty - 1) !== TL.WATER) continue;
    const ph = hrand(tx, ty, 5), off = (T * 7 + ph * 16) % 16;
    R(tx * 16 + off, ty * 16 + 3 + Math.floor(ph * 10), 3, 1, '#8fcbf2');
    if (ph > 0.5) R(tx * 16 + ((off + 8) % 16), ty * 16 + 9 + Math.floor(ph * 4), 2, 1, '#7ab8e6');
  }
}
function fontanaAnim() {
  const f = MESTA.fontana; if (!f) return;
  for (let i = 0; i < 10; i++) {
    const k = ((T * 1.4 + i / 10) % 1), a = (i / 10) * Math.PI * 2;
    const x = f.x + Math.cos(a) * 16 * k, y = f.y - 30 + 34 * k * k - 22 * k + Math.sin(a) * 4 * k;
    R(x, y, 1, 2, k < 0.5 ? '#e8f8ff' : '#a8d8f8');
  }
}

function crtajSvet(cx, cy, night, saLikom) {
  if (SV.pw <= W || SV.ph <= H) g.drawImage(SV.bg, 0, 0);
  else g.drawImage(SV.bg, cx, cy, W, H, cx, cy, W, H);
  const grad = SV.id === 'grad';
  if (grad) waterAnim(cx, cy);
  const list = [], vx0 = cx - 30, vx1 = cx + W + 30, vy0 = cy - 10, vy1 = cy + H + 40;
  for (const o of SV.objs) if (o.dx + o.w > vx0 && o.dx < vx1 && o.dy + o.h > vy0 && o.dy < vy1) list.push({ y: o.sortY, o });
  if (saLikom) list.push({ y: player.y, f: crtajIgraca });
  if (grad) list.push({ y: MESTA.fontana.y + 11, f: fontanaAnim });
  if (S) {
    likoviZaCrtanje(list, vx0, vx1, vy0, vy1);
    zemljaZaCrtanje(list);
    aerodromZaCrtanje(list);
    osobljeZaCrtanje(list);
    const b = S.biciklPoz;
    if (b && b.mapa === SV.id) list.push({ y: b.y, f: () => biciklArt(b.x, b.y, 'right', 0, false) });
    if (grad) {
      const zemlja = (p, t) => list.push({ y: p.y - 2, f: () => { ell(p.x, p.y, 6, 2, 'rgba(0,0,0,0.25)'); ikona(t, p.x - 6, p.y - 12 + Math.round(Math.sin(T * 3))); } });
      if (S.q.bane === 1 && !S.flags.novcanik) MESTA.novcanikMesta.forEach((p, i) => { if (!(S.flags.pretrazeno || []).includes(i)) list.push({ y: p.y - 2, f: () => gomilaLisca(p.x, p.y) }); });
      if (S.q.filip === 1 && !S.flags.olovka) zemlja({ x: MESTA.kejKlupa.x, y: MESTA.kejKlupa.y - 6 }, 'olovka');
    }
  }
  list.sort((a, b) => a.y - b.y);
  for (const d of list) {
    if (d.o) g.drawImage(night && d.o.sprN ? d.o.sprN : d.o.spr, d.o.dx, d.o.dy);
    else d.f();
  }
  if (!S || !saLikom) return;
  drawFishingLine();
  // znak iznad likova koji imaju zadatak
  for (const n of NPCS) {
    if (!n.vidljiv || n.mapa !== SV.id) continue;
    const z = !dvoboj && znakLika(n); if (!z) continue;
    const y = Math.round(n.y - 40 + Math.sin(T * 4) * 2);
    R(n.x - 5, y - 1, 10, 12, '#1a0a0a'); R(n.x - 4, y, 8, 10, z === '!' ? '#ffd23f' : '#7fe08a');
    glyphs(z, n.x - 1, y + 2, '#1a0a0a', 1);
  }
  crtajEfekte();
}
function crtajIgraca() {
  if (player.hurtT > 0 && Math.floor(player.hurtT * 20) % 2 === 0) return;     // treperi kad te udare
  const s = S && S.inv[S.sel], d = s && ITEMS[s.t];
  const drzi = dvoboj ? 'stap' : d ? (s.t === 'pecaljka' ? 'pecaljka' : d.tip === 'oruzje' ? d.ruka : null) : null;
  const izg = igracIzgled();
  if (S && S.naBiciklu) {
    biciklArt(player.x, player.y, player.dir, T, player.step !== 0 || player.moving);
    chibi(player.x, player.y - 6, izg, player.dir, 0, 1, { noShadow: true });
  } else chibi(player.x, player.y, izg, player.dir, player.step, 1, { item: drzi, attack: player.atkT > 0 });
  // trag udarca
  if (player.atkT > 0) {
    const p = 1 - player.atkT / 0.18, a = player.aim, cx = player.x, cy = player.y - 10, a0 = a - 1.1, a1 = a0 + 2.2 * p;
    g.globalAlpha = 0.9;
    for (let k = a0; k <= a1; k += 0.08) { R(cx + Math.cos(k) * 15, cy + Math.sin(k) * 15, 2, 2, '#ffffff'); R(cx + Math.cos(k) * 12, cy + Math.sin(k) * 12, 1, 1, '#bfe6ff'); }
    g.globalAlpha = 1;
    if (dvoboj) ikona('stap', cx + Math.cos(a1) * 15 - 6, cy + Math.sin(a1) * 15 - 6);
    else if (d && d.tip === 'oruzje') ikona(s.t, cx + Math.cos(a1) * 15 - 6, cy + Math.sin(a1) * 15 - 6);
    else { R(cx + Math.cos(a1) * 14 - 2, cy + Math.sin(a1) * 14 - 2, 5, 5, '#17111a'); R(cx + Math.cos(a1) * 14 - 1, cy + Math.sin(a1) * 14 - 1, 3, 3, izg.skin); }
  }
}

function renderGame() {
  g.fillStyle = '#0d0b10'; g.fillRect(0, 0, W, H);
  const cx = Math.round(cam.x), cy = Math.round(cam.y);
  const dark = SV.indoor ? 0 : darkness(), night = dark > 0.3;
  g.save(); g.translate(-cx, -cy);
  crtajSvet(cx, cy, night, true);
  g.restore();

  const dt = SV.indoor ? 0 : duskTint();
  if (dt > 0) { g.fillStyle = `rgba(255,120,50,${(dt * 0.16).toFixed(3)})`; g.fillRect(0, 0, W, H); }
  if (dark > 0.01) {
    const lights = [], fl = 1 + Math.sin(T * 9) * 0.03;
    for (const L of SV.lights) { const x = L.x - cx, y = L.y - cy; if (x > -L.r && x < W + L.r && y > -L.r && y < H + L.r) lights.push([x, y, L.r * fl, L.c]); }
    lights.push([player.x - cx, player.y - 12 - cy, 44, null]);
    lighting(dark, lights);
  }
  const zauzet = dialog || igrica || dnevnikOtvoren || mapaOtvorena || paused || showControls || ormar || kabina;
  if (!zauzet) {
    drawObjectiveArrow(cx, cy);
    const it = !fishing && bestInteract();
    if (it) {
      const x = Math.round(it.lx - cx), y = Math.round(it.ly - cy) - 12, w = tw(it.label) + 16;
      panel(x - w / 2, y, w, 12, '#2e2838'); keycap(x - w / 2 + 2, y + 1, 'E'); glyphs(it.label, x - w / 2 + 13, y + 3, '#ffffff', 1);
    }
  }
  renderHud();
  if (fishing && !zauzet) renderFishingUi();
  if (input.touch && !zauzet) renderTouch();
  if (dialog) renderDialog();
  if (igrica) renderIgrica();
  if (ormar) renderOrmar();
  if (kabina) renderKabina();
  renderPosle();
  if (dnevnikOtvoren) renderDnevnik();
  if (mapaOtvorena) renderMapa();
  if (showControls) renderControls();
  if (paused) renderPauza();
  if (prelaz > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, prelaz / 0.35).toFixed(2)})`; g.fillRect(0, 0, W, H); }
}

// strelica do cilja zadatka koji pratiš
function drawObjectiveArrow(cx, cy) {
  const c = ciljZadatka();
  if (ciljNijeTu) ctext(ciljNijeTu + ' (SADA ' + String(Math.floor(sat())).padStart(2, '0') + 'H)', W / 2, H - 58, '#9fd8ff', 1);
  if (!c) return;
  const sx = c.x - cx, sy = c.y - cy;
  if (sx > 10 && sx < W - 10 && sy > 40 && sy < H - 30) {
    const y = Math.round(sy - 6 + Math.sin(T * 5) * 3), x = Math.round(sx);
    for (let i = 0; i < 6; i++) R(x - 5 + i, y + i, 11 - i * 2, 1, '#1a0a0a');
    for (let i = 0; i < 5; i++) R(x - 4 + i, y + i, 9 - i * 2, 1, '#ffd23f');
    return;
  }
  const px = player.x - cx, py = player.y - 14 - cy, a = Math.atan2(sy - py, sx - px);
  const ex = clamp(px + Math.cos(a) * 60, 12, W - 12), ey = clamp(py + Math.sin(a) * 60, 44, H - 34);
  g.save(); g.translate(Math.round(ex), Math.round(ey)); g.rotate(a);
  g.fillStyle = '#1a0a0a'; g.beginPath(); g.moveTo(8, 0); g.lineTo(-5, -6); g.lineTo(-2, 0); g.lineTo(-5, 6); g.closePath(); g.fill();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(6, 0); g.lineTo(-4, -4); g.lineTo(-1, 0); g.lineTo(-4, 4); g.closePath(); g.fill();
  g.restore();
}

// ----- interfejs -----
function pauseBtnRect() { return { x: W - 82, y: 4, w: 14, h: 14 }; }
function pauseBtnHit(x, y) { const r = pauseBtnRect(); return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }
function mapaBtnRect() { return { x: W - 82, y: 21, w: 14, h: 14 }; }
function mapaBtnHit(x, y) { const r = mapaBtnRect(); return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }
function dnevnikBtnRect() { return { x: W - 82, y: 38, w: 14, h: 14 }; }
function dnevnikBtnHit(x, y) { const r = dnevnikBtnRect(); return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }
function biciklBtnRect() { return S && S.bicikl ? { x: W - 82, y: 55, w: 14, h: 14 } : null; }
function biciklBtnHit(x, y) { const r = biciklBtnRect(); return !!r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }
function uiHit(x, y) { return pauseBtnHit(x, y) || mapaBtnHit(x, y) || dnevnikBtnHit(x, y) || biciklBtnHit(x, y) || hotbarHit(x, y) >= 0 || !!opremaHit(x, y) || baciBtnHit(x, y); }
// tri mesta za opremu, desno od portreta
function opremaRect(i) { return { x: 112 + i * 17, y: 5, w: 15, h: 15 }; }
function opremaHit(x, y) { for (let i = 0; i < OPREMA_MESTA.length; i++) { const r = opremaRect(i); if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return OPREMA_MESTA[i][0]; } return null; }
function renderOprema() {
  OPREMA_MESTA.forEach(([m, ime], i) => {
    const r = opremaRect(i), t = S.equip[m];
    panel(r.x, r.y, r.w, r.h, '#2e2838');
    if (t) ikona(t, r.x + 2, r.y + 2);
    else glyphs(ime[0], r.x + 6, r.y + 5, '#5a5068', 1);
  });
  let od = 0; for (const k in S.equip) if (S.equip[k]) od += ITEMS[S.equip[k]].odbrana || 0;
  if (od) glyphs('ODB ' + od, 113, 23, '#9fd8ff', 1);
}
const SLOT = 18;
function hotbarRect() { const w = BROJ_SLOTOVA * SLOT + 4, x = Math.round(W / 2 - w / 2); return { x: input.touch && x + w + 20 > W - 92 ? Math.max(4, W - 92 - w - 20) : x, y: H - SLOT - 5, w, h: SLOT + 4 }; }   // na telefonu ne sme pod dugmad
function hotbarHit(x, y) { const r = hotbarRect(); if (x < r.x + 2 || x >= r.x + r.w - 2 || y < r.y || y >= r.y + r.h) return -1; return Math.min(BROJ_SLOTOVA - 1, Math.floor((x - r.x - 2) / SLOT)); }
function renderHotbar() {
  const r = hotbarRect();
  panel(r.x, r.y, r.w, r.h, '#2e2838');
  for (let i = 0; i < BROJ_SLOTOVA; i++) {
    const x = r.x + 2 + i * SLOT, y = r.y + 2, s = S.inv[i], sel = i === S.sel;
    R(x + 1, y + 1, SLOT - 2, SLOT - 2, sel ? '#6b5a8a' : '#1e1a26');
    if (sel) { R(x, y, SLOT, 1, '#ffd23f'); R(x, y + SLOT - 1, SLOT, 1, '#ffd23f'); R(x, y, 1, SLOT, '#ffd23f'); R(x + SLOT - 1, y, 1, SLOT, '#ffd23f'); }
    if (s) { ikona(s.t, x + 3, y + 3); if (s.n > 1) text(String(s.n), x + SLOT - 2 - tw(String(s.n)), y + SLOT - 7, '#ffffff', 1, '#000'); }
    else if (!input.touch) glyphs(String(i + 1), x + 7, y + 6, '#3a3446', 1);
  }
  const s = S.inv[S.sel];
  const n = natpisPredmeta(s); text(n, Math.round(clamp(r.x + r.w / 2 - tw(n) / 2, 4, W - 4 - tw(n))), r.y - 9, s ? '#ffffff' : '#c8bce0', 1, '#000');    // čemu služi
}

function renderHud() {
  panel(3, 3, 106, 32);
  panel(5, 5, 28, 28, '#6b5a8a');
  g.save(); g.beginPath(); g.rect(6, 6, 26, 26); g.clip(); chibi(19, 57, igracIzgled(), 'down', 0, 2, { noShadow: true }); g.restore();
  renderOprema();
  // ime lika i dan
  let dn = 'DAN ' + S.dan, nm = S.name || '';
  if (tw(nm) + tw(dn) + 4 > 70) dn = 'D' + S.dan;
  while (nm.length && tw(nm) + tw(dn) + 4 > 70) nm = nm.slice(0, -1);
  glyphs(nm, 37, 7, '#ffd23f', 1); glyphs(dn, 106 - tw(dn), 7, '#ffffff', 1);
  glyphs('HP', 37, 15, '#ff7a6a', 1); bar(46, 14, 60, 7, S.hp / MAX_HP, '#e8443a', '#ff9a8a');
  glyphs('EN', 37, 24, '#ffd23f', 1); bar(46, 23, 60, 7, S.en / MAX_EN, '#e0a820', '#ffe07a');
  panel(W - 64, 3, 61, 16);
  const t = S.time % 1440;
  if (t >= 19 * 60 || t < 6 * 60) { blob(W - 55, 11, 4, '#f4f0c8'); blob(W - 53, 10, 3, '#3a3346'); }
  else { blob(W - 55, 11, 3, '#ffd23f'); R(W - 55, 6, 1, 2, '#ffd23f'); R(W - 55, 15, 1, 2, '#ffd23f'); R(W - 60, 11, 2, 1, '#ffd23f'); R(W - 51, 11, 2, 1, '#ffd23f'); }
  glyphs(clockStr(), W - 44, 9, '#ffffff', 1);
  panel(W - 64, 21, 61, 14);
  blob(W - 55, 28, 3, '#b8860b'); blob(W - 55, 28, 2, '#ffd23f');
  glyphs(S.money + ' DIN', W - 48, 26, '#ffe07a', 1);
  // glavni cilj, ukratko
  panel(W - 64, 37, 61, 14);
  glyphs('MORE ' + (brojPomoci() + (S.dozvola ? 1 : 0) + (S.karta ? 1 : 0) + (posle().dzep === 2 ? 1 : 0) + (posle().sef === 2 ? 1 : 0)) + '/' + (ZADACI.length + 4), W - 59, 42, '#7fe0ff', 1);
  const pb = pauseBtnRect(); panel(pb.x, pb.y, pb.w, pb.h, '#2e2838'); R(pb.x + 4, pb.y + 4, 2, 6, '#fff'); R(pb.x + 8, pb.y + 4, 2, 6, '#fff');
  const mb = mapaBtnRect(); panel(mb.x, mb.y, mb.w, mb.h, '#2e2838'); R(mb.x + 3, mb.y + 3, 8, 8, '#7fb24f'); R(mb.x + 3, mb.y + 6, 8, 2, '#3b86c9'); R(mb.x + 6, mb.y + 4, 2, 2, '#e8443a');
  const db = dnevnikBtnRect(); panel(db.x, db.y, db.w, db.h, '#2e2838'); R(db.x + 3, db.y + 3, 8, 8, '#c8803a'); R(db.x + 4, db.y + 4, 6, 6, '#f4ead8'); R(db.x + 5, db.y + 5, 4, 1, '#5a3418'); R(db.x + 5, db.y + 7, 4, 1, '#5a3418');
  const bb = biciklBtnRect(); if (bb) { panel(bb.x, bb.y, bb.w, bb.h, S.naBiciklu ? '#4a7ad0' : '#2e2838'); blob(bb.x + 4, bb.y + 9, 2, '#fff'); blob(bb.x + 10, bb.y + 9, 2, '#fff'); R(bb.x + 4, bb.y + 5, 6, 1, '#e04a4a'); R(bb.x + 6, bb.y + 5, 1, 4, '#e04a4a'); }
  // zadaci ispod portreta
  const red = redoviZadataka();
  if (red.length) {
    const w = Math.max(...red.map(s => tw(s))) + 14;
    panel(3, 38, w, 8 + red.length * 9, '#2a2230');
    red.forEach((s, i) => { R(7, 43 + i * 9, 3, 3, '#ffd23f'); glyphs(s, 12, 42 + i * 9, '#f4f0ff', 1); });
  } else if (S.hp < 40) {
    panel(3, 38, 120, 17, '#5a2230'); glyphs('MALO ŽIVOTA! POJEDI NEŠTO', 7, 43, '#ffb0a0', 1);
  }
  // gde sam (samo kratko, kad uđeš u novi deo grada)
  if (mesto && mestoNovo > 0) {
    const s = mesto, w = tw(s, 1) + 16, x = Math.round(W / 2 - w / 2);
    g.globalAlpha = Math.min(1, mestoNovo * 2);
    panel(x, 40, w, 15, '#55497a'); glyphs(s, x + 8, 45, '#ffd23f', 1);
    g.globalAlpha = 1;
  }
  toasts.forEach((o, i) => { const w = tw(o.t) + 10; g.globalAlpha = Math.min(1, o.life * 2); panel(Math.round(W / 2 - w / 2), 60 + i * 14, w, 12, '#2a2230'); glyphs(o.t, Math.round(W / 2 - w / 2) + 5, 63 + i * 14, o.c, 1); g.globalAlpha = 1; });
  if (!dialog && !igrica && !ormar && !kabina) { renderHotbar(); renderBaciBtn(); }
}
// velika mapa (M)
let MAPA_SLIKA = null;
const MAPA_BOJE = { 0: '#62b046', 1: '#bdb5a5', 2: '#ddd2bc', 3: '#4a4a56', 4: '#3b86c9', 5: '#c8c0b0', 6: '#4a4a56', 7: '#b8a890', 8: '#d8c8a0', 9: '#e05a7a', 10: '#e0d2b8', 11: '#e8e8e0', 12: '#e0c890', 13: '#2f7a2a', 14: '#aaa49a' };
function renderMapa() {
  const tren = SV; SV = MAPE.grad;
  if (!MAPA_SLIKA) {
    MAPA_SLIKA = makeSpr(MW * 3, MH * 3, () => {
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) R(x * 3, y * 3, 3, 3, MAPA_BOJE[getT(x, y)] || '#62b046');
      for (const r of SV.rects) if (r.w > 40) R(r.x / 16 * 3, r.y / 16 * 3, Math.max(2, r.w / 16 * 3), Math.max(2, r.h / 16 * 3), '#b5442f');
    });
  }
  g.fillStyle = 'rgba(10,8,14,0.82)'; g.fillRect(0, 0, W, H);
  const s = Math.min((W - 20) / MAPA_SLIKA.width, (H - 34) / MAPA_SLIKA.height);
  const mw = Math.round(MAPA_SLIKA.width * s), mh = Math.round(MAPA_SLIKA.height * s), mx = Math.round(W / 2 - mw / 2), my = 18;
  panel(mx - 3, my - 3, mw + 6, mh + 6, '#1a1420');
  g.drawImage(MAPA_SLIKA, mx, my, mw, mh);
  const kx = mw / SV.pw, ky = mh / SV.ph;
  for (const [m, l] of [[MESTA.gradskaKuca, 'GRADSKA KUĆA'], [MESTA.crkva, 'CRKVA'], [MESTA.fontana, 'TRG'], [MESTA.spomenik, 'PARK'], [{ x: 98 * 16, y: 30 * 16 }, 'PIJACA'], [{ x: 96 * 16, y: 44 * 16 }, 'KORZO'], [{ x: 70 * 16, y: 70 * 16 }, 'REKA TIHARA']]) {
    const x = mx + m.x * kx, y = my + m.y * ky; R(x - 1, y - 1, 3, 3, '#ffd23f'); text(l, x + 3, y - 2, '#ffffff', 1, '#000');
  }
  // likovi sa zadatkom
  for (const n of NPCS) {
    const z = n.vidljiv && znakLika(n); if (!z) continue;
    const p = n.mapa === 'grad' ? n : vrataZaMapu(n.mapa), x = Math.round(mx + p.x * kx), y = Math.round(my + p.y * ky);
    R(x - 3, y - 4, 7, 9, '#1a0a0a'); R(x - 2, y - 3, 5, 7, z === '!' ? '#ffd23f' : '#7fe08a'); glyphs(z, x - 1, y - 2, '#1a0a0a', 1);
  }
  // tvoja kuća i bicikl
  for (const [p, l, c] of [[MESTA.mojaKuca, 'TVOJA KUĆA', '#7fe0ff'], [MESTA.autoskola, 'AUTOŠKOLA', '#9fb8ff'], [MESTA.agencija, 'AGENCIJA MORE', '#7fe0ff'], [MESTA.banka, 'BANKA', '#ffd23f'], [MESTA.policija, 'POLICIJSKA STANICA', '#9fb8ff'], [MESTA.magacin, 'STARI MAGACIN', '#d8c8a0']]) { const x = mx + p.x * kx, y = my + p.y * ky; R(x - 2, y - 2, 5, 5, '#000'); R(x - 1, y - 1, 3, 3, c); text(l, x + 4, y - 2, c, 1, '#000'); }
  if (S.biciklPoz && S.biciklPoz.mapa === 'grad') { const x = mx + S.biciklPoz.x * kx, y = my + S.biciklPoz.y * ky; R(x - 2, y - 2, 5, 5, '#000'); R(x - 1, y - 1, 3, 3, '#e04a4a'); text('BICIKL', x + 4, y - 2, '#ff9a8a', 1, '#000'); }
  const pp = tren.id === 'grad' ? player : vrataZaMapu(tren.id);
  SV = tren;
  const px = mx + pp.x * kx, py = my + pp.y * ky;
  if (Math.sin(T * 8) > -0.4) { R(px - 3, py - 3, 7, 7, '#000'); R(px - 2, py - 2, 5, 5, '#e8443a'); }
  ctext('MAPA CENTRA - M ILI DODIR ZA ZATVARANJE', W / 2, 6, '#ffd23f', 1);
  ctext('!  NOVI ZADATAK     ?  ZAVRŠI ZADATAK', W / 2, H - 12, '#e8e0ff', 1);
}

// dugmad za telefon (kao u Lukićevu: krupna, u boji, sa natpisom šta rade)
function touchButtons() { return { use: { x: W - 34, y: H - 56, r: 18, l: 'UDAR' }, e: { x: W - 76, y: H - 30, r: 13, l: 'E' }, run: { x: W - 30, y: H - 98, r: 12, l: 'TRČI' } }; }
function natpisUdar() {
  if (fishing) return 'VUCI';
  if (dvoboj) return 'UDAR';
  const s = S.inv[S.sel], d = s && ITEMS[s.t];
  if (!d || d.tip === 'oruzje') return 'UDAR';
  return d.tip === 'hrana' ? 'POJEDI' : d.tip === 'oprema' ? 'STAVI' : d.tip === 'alat' ? 'PECAJ' : 'KORISTI';
}
function renderTouch() {
  const b = touchButtons(), it = !fishing && bestInteract();
  b.use.l = natpisUdar(); b.e.l = fishing ? 'VUCI' : 'E';
  const btn = (o, c, on) => { g.globalAlpha = on ? 0.8 : 0.55; blob(o.x, o.y, o.r, '#0d0b10'); blob(o.x, o.y, o.r - 1, c); g.globalAlpha = 1; ctext(o.l, o.x, o.y - 2, '#ffffff', 1, '#000'); };
  btn(b.use, '#d43a3a', input.tDrzi !== null && input.tDrzi !== undefined);
  btn(b.e, '#3a6ad0', !!it);
  if (!S.naBiciklu) btn(b.run, '#3f8a3a', input.tRun !== null);
  const j = input.joy;
  if (j.id !== null) { g.globalAlpha = 0.28; blob(j.cx, j.cy, 24, '#ffffff'); g.globalAlpha = 0.6; blob(j.cx + j.dx, j.cy + j.dy, 10, '#ffffff'); g.globalAlpha = 1; }
  else { g.globalAlpha = 0.18; blob(48, H - 56, 24, '#ffffff'); g.globalAlpha = 1; ctext('POMERAJ', 48, H - 59, 'rgba(255,255,255,0.7)', 1, null); }
}
const CONTROLS_PC = [['W A S D / STRELICE', 'KRETANJE'], ['SHIFT', 'TRČANJE'], ['E', 'PRIČAJ / RADNJA'], ['SPACE / KLIK', 'UDARI / KORISTI PREDMET'], ['1-8', 'IZBOR IZ TORBE'], ['Q', 'BACI STVAR (E = UZMI NAZAD)'], ['KLIK NA OPREMU', 'SKINI OPREMU'], ['J', 'DNEVNIK I GLAVNI CILJ'], ['B', 'SIĐI SA BICIKLA'], ['M', 'MAPA'], ['ESC / P', 'PAUZA I ČUVANJE IGRE']];
const CONTROLS_TOUCH = [['LEVA STRANA', 'KRETANJE (DRŽI I POMERAJ)'], ['TRČI', 'DRŽI ZA TRČANJE'], ['E (PLAVO)', 'PRIČAJ / UĐI / UZMI'], ['UDAR (CRVENO)', 'UDARI, POJEDI, OBUCI (DRŽI = UDARAJ)'], ['TORBA DOLE', 'DODIR = IZBOR'], ['DUGMAD GORE', 'PAUZA, MAPA, DNEVNIK, BICIKL']];
function renderControls() {
  g.fillStyle = 'rgba(10,8,14,0.78)'; g.fillRect(0, 0, W, H);
  const list = input.touch ? CONTROLS_TOUCH : CONTROLS_PC, h = 46 + list.length * 14, y0 = Math.round(H / 2 - h / 2);
  panel(Math.round(W / 2 - 120), y0, 240, h);
  ctext('KONTROLE', W / 2, y0 + 8, '#ffd23f', 1, null);
  list.forEach((c, i) => { glyphs(c[0], W / 2 - 108, y0 + 24 + i * 14, '#7fe0ff', 1); glyphs(c[1], W / 2 - 18, y0 + 24 + i * 14, '#ffffff', 1); });
  ctext(input.touch ? 'DODIRNI ZA POČETAK' : 'PRITISNI BILO ŠTA', W / 2, y0 + h - 12, Math.sin(T * 5) > 0 ? '#ffffff' : '#a89ec0', 1, null);
}
function renderPause() {
  g.fillStyle = 'rgba(10,8,14,0.7)'; g.fillRect(0, 0, W, H);
  panel(Math.round(W / 2 - 80), 70, 160, 56);
  ctext('PAUZA', W / 2, 80, '#ffd23f', 2, null);
  ctext(input.touch ? 'DODIRNI ZA NASTAVAK' : 'ENTER ILI ESC ZA NASTAVAK', W / 2, 106, '#ffffff', 1, null);
}

// ----- naslovni ekran -----
let menuSel = 0;
function menuOpts() {
  if (SCENA) return (hasSave ? [['NASTAVI SCENU', 'cont']] : []).concat([[SCENA === 'policija' ? 'SCENA: POLICIJA I PUT NA MORE' : 'SCENA: BANKA I PUT NA MORE', 'scena']]);
  return (hasSave ? [['NASTAVI', 'cont'], ['NOVA IGRA', 'new']] : [['KRENI', 'new']]).concat([['UČITAJ ŠIFRU', 'sifra']]); }
function menuRect(i) { return { x: Math.round(W / 2 - 60), y: 128 + i * 18, w: 120, h: 15 }; }
function updateMenu() {
  pripremiSvet();
  if (SIFRA.otvoren) return;
  const o = menuOpts();
  if (isHit('ArrowDown', 'KeyS')) { menuSel = (menuSel + 1) % o.length; SFX.blip(); }
  if (isHit('ArrowUp', 'KeyW')) { menuSel = (menuSel + o.length - 1) % o.length; SFX.blip(); }
  let pick = isHit('Enter', 'Space') ? menuSel : -1;
  if (input.tap) o.forEach((_, i) => { const r = menuRect(i); if (input.tap.x >= r.x && input.tap.x < r.x + r.w && input.tap.y >= r.y && input.tap.y < r.y + r.h) pick = i; });
  if (pick >= 0) { const a = o[pick][1]; if (a === 'sifra') { SFX.select(); ucitajSifru(); } else if (a === 'new') otvoriKreator(); else if (a === 'scena') { SFX.quest(); if (SCENA === 'policija') pocniScenuPolicija(); else pocniScenuBanka(); } else { SFX.quest(); startGame(false); } }
}
// šifra igre (sifra.js): nalepiš je i nastavljaš gde si stao
function ucitajSifru() {
  SIFRA.pokaziUvoz('RAVNOGRAD', o => o && o.v === 3 && o.q && o.flags, o => {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)); } catch (e) { /* ostaje u SIFRA.ucitano */ }
    hasSave = true; SFX.quest(); startGame(false);
  });
}
function renderMenu() {
  if (svetSpreman) {
    const bx = Math.round(clamp(MESTA.gradskaKuca.x - W / 2 + Math.sin(T * 0.15) * 160, 0, SV.pw - W)), by = Math.round(clamp(MESTA.gradskaKuca.y - H / 2 + 10, 0, SV.ph - H));
    g.save(); g.translate(-bx, -by); crtajSvet(bx, by, false, false); g.restore();
  } else { g.fillStyle = '#1a1420'; g.fillRect(0, 0, W, H); }
  g.fillStyle = 'rgba(10,8,14,0.45)'; g.fillRect(0, 0, W, H);
  panel(Math.round(W / 2 - 110), 30, 220, 70, '#2e2838');
  ctext('RAVNOGRAD', W / 2, 42, '#ffd23f', 4, '#1a0a0a');
  ctext('POMOZI SVIMA U GRADU I KRENI NA MORE', W / 2, 74, '#e8e0ff', 1, null);
  ctext('TRG, KORZO, PIJACA, PARK I KEJ', W / 2, 86, '#a89ec0', 1, null);
  menuOpts().forEach((o, i) => { const r = menuRect(i), sel = i === menuSel; panel(r.x, r.y, r.w, r.h, sel ? '#55497a' : '#2e2838'); ctext(o[0], r.x + r.w / 2, r.y + 5, sel ? '#ffd23f' : '#e8e0ff', 1, null); });
}

// =====================================================================
//  DODIR (telefon)
// =====================================================================
function touchDown(id, x, y) {
  if (state === 'igra' && !paused && !showControls && !mapaOtvorena && !dialog && !igrica && !dnevnikOtvoren && !ormar && !kabina && !SIFRA.otvoren) {
    const b = touchButtons();
    if (uiHit(x, y)) { input.tap = { x, y }; return; }                 // dugmad gore i torba imaju prednost
    if (dist(x, y, b.use.x, b.use.y) < b.use.r + 5) { input.tUse = 'tap'; input.tDrzi = id; return; }
    if (dist(x, y, b.e.x, b.e.y) < b.e.r + 5) { input.tUse = fishing ? 'tap' : 'e'; return; }
    if (!S.naBiciklu && dist(x, y, b.run.x, b.run.y) < b.run.r + 5) { input.tRun = id; return; }
    if (x < W * 0.55 && input.joy.id === null) { input.joy = { id, cx: x, cy: y, dx: 0, dy: 0 }; return; }
    return;
  }
  if (state === 'igra' && igrica) input.drzi = { id, x, y };      // mini igre: držanje prsta
  input.tap = { x, y };
}
function touchMove(id, x, y) {
  if (input.drzi && input.drzi.id === id) { input.drzi.x = x; input.drzi.y = y; }
  const j = input.joy;
  if (j.id === id) { let dx = x - j.cx, dy = y - j.cy; const d = Math.hypot(dx, dy); if (d > 22) { dx *= 22 / d; dy *= 22 / d; } j.dx = dx; j.dy = dy; }
}
function touchUp(id) {
  if (input.joy.id === id) input.joy = { id: null, cx: 0, cy: 0, dx: 0, dy: 0 };
  if (input.tRun === id) input.tRun = null;
  if (input.tDrzi === id) input.tDrzi = null;
  if (input.drzi && input.drzi.id === id) input.drzi = null;
}

// =====================================================================
//  PETLJA
// =====================================================================
function update(dt) {
  T += dt;
  if (state === 'meni') updateMenu();
  else if (state === 'kreator') updateKreator(dt);
  else if (state === 'let') updateLet(dt);
  else if (state === 'igra') updateGame(dt);
  else if (state === 'kraj') updateKraj(dt);
  if (!igrica) input.drzi = null;
  musUpdate(dt);                                   // muzika.js
  endInput();
}
function render() {
  g = sctx;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (state === 'meni') renderMenu();
  else if (state === 'kreator') renderKreator();
  else if (state === 'let') renderLet();
  else if (state === 'kraj') renderKraj();
  else renderGame();
  present();
}
let acc = 0, last = performance.now();
function frame(now) {
  acc += Math.min(now - last, 250) / 1000; last = now;
  while (acc >= STEP) { update(STEP); acc -= STEP; }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
