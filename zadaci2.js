'use strict';
// =====================================================================
//  ZADACI, DRUGI DEO: autoškola, agencija, mini igre (pivo, sat, vožnja),
//  glavni cilj i kraj igre na moru
// =====================================================================

// ----- koja mini igra je otvorena -----
function updateIgrica(dt) { ({ testo: updateTesto, pivo: updatePivo, sat: updateSat, voznja: updateVoznja, izlaz: updateIzlaz })[igrica.tip](dt); }
function renderIgrica() { ({ testo: renderTesto, pivo: renderPivo, sat: renderSat, voznja: renderVoznja, izlaz: renderIzlaz })[igrica.tip](); }
// da li igrač drži dugme (taster, miš ili prst)
function drzi(...k) { return isDown(...k) || input.mouseDown || !!input.drzi; }
function drziX() { return input.drzi ? input.drzi.x : input.mouseDown ? input.mx : null; }

function dugme(r) { return input.tap && input.tap.x >= r.x && input.tap.x < r.x + r.w && input.tap.y >= r.y && input.tap.y < r.y + r.h; }
function crtajDugme(r, s, akt) { panel(r.x, r.y, r.w, r.h, akt ? '#6b5a8a' : '#55497a'); ctext(s, r.x + r.w / 2, r.y + Math.round(r.h / 2) - 3, '#ffffff', 1, null); }

// =====================================================================
//  GLAVNI CILJ
// =====================================================================
function sveSpremno() { return brojPomoci() === ZADACI.length && S.dozvola && S.karta; }
function staFali() {
  const f = [];
  if (brojPomoci() < ZADACI.length) f.push('POMOZI SVIMA U GRADU (' + brojPomoci() + '/' + ZADACI.length + ')');
  if (!S.dozvola) f.push('POLOŽI VOZAČKI U AUTOŠKOLI');
  if (!S.karta) f.push('KUPI AVIONSKU KARTU (' + CENA_KARTE + ' DIN)');
  return f;
}
function uvodnaPrica() {
  openDialog([
    say(null, 'Leto je. Ceo život sanjaš more, a ove godine ćeš konačno otići!'),
    say(null, 'Ali prvo: pomozi svim ljudima u Ravnogradu, položi vozački kod instruktora Jocketa i skupi ' + CENA_KARTE + ' dinara za avionsku kartu.'),
    say(null, 'Navrati i u policiju u Ribarskoj ulici, preko reke. Inspektorki Mileni uvek treba pomoć.'),
    say(null, 'Kartu prodaje agencija MORE na Korzou. Dnevnik sa planom otvaraš na J. Krevet je tu, a svaki san traje 6 sati.'),
  ]);
}

// =====================================================================
//  AGENCIJA MORE (Vesna)
// =====================================================================
function razgovorVesna() {
  if (!S.karta) {
    openDialog([say('vesna', 'Dobar dan! Agencija MORE, izvolite. Avionska karta do mora je ' + CENA_KARTE + ' dinara, povratna.', { choices: [
      { t: 'KUPI KARTU  ' + CENA_KARTE + ' DIN', fn: () => {
        if (S.money < CENA_KARTE) { openDialog([say('vesna', 'Fali vam još ' + (CENA_KARTE - S.money) + ' dinara.' + (S.stednja ? ' U banci imate ' + S.stednja + ' din, podignite ih na šalteru.' : '') + ' Pomozite ljudima po gradu, uvek nekom nešto treba. A riba se dobro prodaje kod čika Pere!')]); return; }
        S.money -= CENA_KARTE; S.karta = true; SFX.quest();
        toast('KUPIO SI AVIONSKU KARTU!', '#7fe08a'); save();
        openDialog([say('vesna', sveSpremno() ? 'Karta je vaša! I vidim da ste sve završili. Možemo odmah da krenemo!' : 'Karta je vaša! Kad sredite sve obaveze u gradu, javite se i krećete.')]);
      } },
      { t: 'SAMO GLEDAM', fn: null },
    ] })]);
    return;
  }
  if (!sveSpremno()) { openDialog([say('vesna', 'Karta vas čeka. Pre puta ste rekli da hoćete još: ' + staFali().join(', ') + '.')]); return; }
  openDialog([say('vesna', 'Sve je spremno! Vaš auto je ispred agencije. Vi vozite do aerodroma, imate dozvolu! Krećete?', { choices: [
    { t: 'KRENI NA AERODROM!', fn: () => zavrsnica() }, { t: 'JOŠ MALO', fn: null }] })]);
}
function zavrsnica() { pocniPutovanje(); }     // vožnja do aerodroma (putovanje.js)

// =====================================================================
//  AUTOŠKOLA (Jocke): teorija pa vožnja
// =====================================================================
const PITANJA = [
  ['Šta znači crveno svetlo na semaforu?', ['STANI I ČEKAJ', 'VOZI BRŽE', 'TRUBI']],
  ['Ko ima prednost na pešačkom prelazu?', ['PEŠAK', 'AUTOMOBIL', 'ONAJ KO JE BRŽI']],
  ['Kolika je najveća brzina u naselju?', ['50 KM/H', '90 KM/H', 'KOLIKO AUTO MOŽE']],
  ['Šta radiš pre nego što skreneš?', ['UKLJUČIM MIGAVAC', 'ZATVORIM OČI', 'UBRZAM']],
  ['Kada se vezuje pojas?', ['UVEK', 'SAMO NA AUTOPUTU', 'NIKAD']],
  ['Šta znači narandžasti čunj na putu?', ['ZAOBIĐI GA', 'PREGAZI GA', 'STANI I SLIKAJ']],
];
function razgovorJocke() {
  if (S.dozvola) { openDialog([say('jocke', pick(['Moj najbolji učenik! Vozi pažljivo.', 'Kad budeš imao auto, zovi me da te ispratim.', 'Migavac, ogledalo, pa tek onda volan. Zapamti!']))]); return; }
  if (!S.flags.ispitPlacen) {
    const cena = S.flags.pao ? CENA_PONOVO : CENA_AUTOSKOLE;
    openDialog([
      say('jocke', S.flags.pao ? 'Opet ti! Ništa ne brini, retko ko položi iz prve. Ponovni izlazak je ' + CENA_PONOVO + ' dinara.' : 'Zdravo! Ja sam Jocke, instruktor. Kurs i ispit koštaju ' + CENA_AUTOSKOLE + ' dinara. Prvo teorija, pa vožnja na poligonu.'),
      say('jocke', 'Plaćaš?', { choices: [
        { t: 'PLATI  ' + cena + ' DIN', fn: () => {
          if (S.money < cena) { openDialog([say('jocke', 'Fali ti još ' + (cena - S.money) + ' dinara. Dođi kad skupiš.')]); return; }
          S.money -= cena; S.flags.ispitPlacen = true; SFX.coin(); save();
          ponudiIspit();
        } },
        { t: 'NE SAD', fn: null },
      ] }),
    ]);
    return;
  }
  ponudiIspit();
}
function ponudiIspit() {
  openDialog([say('jocke', 'Spreman za ispit? Tri pitanja, treba bar dva tačna. Posle toga vozimo.', { choices: [
    { t: 'SPREMAN SAM', fn: () => { const p = PITANJA.slice().sort(() => Math.random() - 0.5).slice(0, 3); pitanje(p, 0, 0); } },
    { t: 'JOŠ NE', fn: null }] })]);
}
function pitanje(lista, i, tacno) {
  if (i >= lista.length) {
    if (tacno >= 2) openDialog([say('jocke', tacno + ' od 3. Odlično! Sedaj u auto. A i D za volan, S ili SPACE za kočnicu.', { fn: () => pocniVoznju() })]);
    else padIspit('Samo ' + tacno + ' od 3 tačna. Moraš još da učiš teoriju.');
    return;
  }
  const [txt, odg] = lista[i], ok = odg[0], mesano = odg.slice().sort(() => Math.random() - 0.5);
  openDialog([say('jocke', (i + 1) + '. ' + txt, { choices: mesano.map(o => ({ t: o, fn: () => { if (o === ok) SFX.coin(); else SFX.fail(); pitanje(lista, i + 1, tacno + (o === ok ? 1 : 0)); } })) })]);
}
function padIspit(s) {
  S.flags.ispitPlacen = false; S.flags.pao = true; save();
  openDialog([say('jocke', s + ' Dođi ponovo, ponovni izlazak je ' + CENA_PONOVO + ' dinara.')]);
}

// =====================================================================
//  MINI IGRA: TOČENJE PIVA (Ana)
// =====================================================================
const PIVO_CASA = 5, PIVO_TREBA = 4, PIVO_BRZINA = 0.42;
const PIVO_ODBROJ = 3;                     // sekundi da se spremiš
// svaka sledeća čaša: brže teče i zelena crta je uža i na drugom mestu
function novaCasa(ig) {
  const sir = 0.14 - (ig.casa - 1) * 0.015, od = 0.62 + Math.random() * (0.3 - sir);
  ig.od = od; ig.do = od + sir; ig.brz = PIVO_BRZINA * (1 + (ig.casa - 1) * 0.16); ig.nivo = 0; ig.prelilo = false; ig.tt = Math.random() * 6;
}
function pocniPivo() { igrica = { tip: 'pivo', casa: 1, nivo: 0, toci: false, dobro: 0, poruka: '', porukaT: 0, pauza: 0, prelilo: false, gotovoT: 0, odbroj: PIVO_ODBROJ }; novaCasa(igrica); }
function updatePivo(dt) {
  const ig = igrica;
  ig.porukaT -= dt;
  if (isHit('Escape')) { igrica = null; toast('ANA: NEMOJ DA ME OSTAVIŠ SAMU!'); return; }
  if (ig.odbroj > 0) { const pre = Math.ceil(ig.odbroj); ig.odbroj -= dt; if (Math.ceil(ig.odbroj) !== pre) SFX.blip(); if (ig.odbroj <= 0) SFX.select(); return; }
  if (ig.gotovoT > 0) { ig.gotovoT -= dt; if (ig.gotovoT <= 0) krajPiva(); return; }
  if (ig.pauza > 0) { ig.pauza -= dt; if (ig.pauza <= 0) { ig.casa++; if (ig.casa > PIVO_CASA) ig.gotovoT = 1; else novaCasa(ig); } return; }
  const d = drzi('Space', 'KeyE', 'Enter');
  ig.tt += dt;
  // pritisak u točilici skače, pa pivo ne teče uvek isto
  if (d) { ig.toci = true; ig.nivo += ig.brz * (0.75 + 0.5 * Math.abs(Math.sin(ig.tt * 2.3))) * dt; if (Math.random() < dt * 8) SFX.step(); }
  if (ig.nivo > 1) { ig.prelilo = true; ig.toci = false; SFX.fail(); ocena(false, 'PRELILO SE!'); return; }
  if (!d && ig.toci) {
    ig.toci = false;
    if (ig.nivo >= ig.od && ig.nivo <= ig.do) { ig.dobro++; SFX.coin(); ocena(true, 'SAVRŠENO!'); }
    else { SFX.fail(); ocena(false, ig.nivo < ig.od ? 'MALO JE...' : 'PREVIŠE PENE!'); }
  }
}
function ocena(ok, s) { igrica.poruka = s; igrica.porukaT = 1; igrica.ok = ok; igrica.pauza = 0.9; }
function krajPiva() {
  const ok = igrica.dobro >= PIVO_TREBA, n = igrica.dobro;
  igrica = null;
  if (ok) openDialog([
    say('ana', n + ' od ' + PIVO_CASA + ' savršenih! Gosti su oduševljeni, a ja sam spašena!'),
    say('ana', 'Evo ti bakšiš, 200 dinara. Zaslužio si svaki dinar!', { fn: () => { S.q.ana = 2; dodajPare(200); questGotov('PIVA SU NATOČENA'); } }),
  ]);
  else openDialog([say('ana', 'Samo ' + n + ' od ' + PIVO_CASA + ' kako treba. Gosti su se malo namrštili... Hajde opet kad budeš spreman!')]);
}
function renderPivo() {
  const ig = igrica, P = { x: 16, y: 14, w: W - 32, h: H - 28 };
  g.fillStyle = 'rgba(10,8,14,0.75)'; g.fillRect(0, 0, W, H);
  panel(P.x, P.y, P.w, P.h, '#3a2a22');
  ctext('TOČENJE PIVA', W / 2, P.y + 6, '#ffd23f', 1, null);
  glyphs('ČAŠA ' + Math.min(ig.casa, PIVO_CASA) + '/' + PIVO_CASA + '   DOBRIH: ' + ig.dobro, P.x + 10, P.y + 18, '#ffffff', 1);
  // točilica
  const cx = W / 2, top = P.y + 30;
  R(cx - 30, top, 60, 10, '#1a1a1e'); R(cx - 29, top + 1, 58, 8, '#b8b8c4'); R(cx - 4, top + 10, 8, 10, '#1a1a1e'); R(cx - 3, top + 10, 6, 9, '#9a9aa6');
  R(cx + 8, top - 14, 4, 16, '#1a1a1e'); R(cx + 9, top - 13, 2, 14, '#d43a3a');
  // čaša
  const gw = 40, gh = 74, gx = cx - gw / 2, gy = P.y + 62;
  if (ig.toci) for (let y = top + 20; y < gy + gh - Math.round(gh * Math.min(1, ig.nivo)); y += 2) R(cx - 1, y, 2, 2, '#f0b030');
  R(gx - 2, gy, 2, gh + 2, '#d8eef8'); R(gx + gw, gy, 2, gh + 2, '#d8eef8'); R(gx - 2, gy + gh, gw + 4, 3, '#d8eef8');
  const lv = Math.min(1, ig.nivo), ph = Math.round(gh * lv), pena = Math.min(ph, Math.round(6 + lv * 8));
  R(gx, gy + gh - ph, gw, ph, '#f0a020'); R(gx, gy + gh - ph, gw, pena, '#fff4dc');
  for (let i = 0; i < 6; i++) R(gx + 4 + i * 6, gy + gh - 6 - ((T * 30 + i * 13) % Math.max(1, ph - pena)), 1, 1, '#ffd88a');
  if (ig.prelilo) for (let i = 0; i < 5; i++) R(gx - 4 + i * 11, gy - 2 + (i % 2) * 4, 3, 5, '#fff4dc');
  // zelena crta
  const z1 = gy + gh - Math.round(gh * ig.do), z2 = gy + gh - Math.round(gh * ig.od);
  R(gx - 10, z1, 6, z2 - z1, '#3fbf4a'); R(gx + gw + 4, z1, 6, z2 - z1, '#3fbf4a');
  ctext(input.touch ? 'DRŽI PRST NA EKRANU DA TOČIŠ' : 'DRŽI SPACE DA TOČIŠ, PUSTI U ZELENOM', W / 2, P.y + P.h - 22, '#e8e0ff', 1, null);
  if (ig.porukaT > 0) ctext(ig.poruka, W / 2, gy + 30, ig.ok ? '#7fe08a' : '#ff8a7a', 2, '#1a0a0a');
  if (ig.gotovoT > 0) ctext('KRAJ SMENE!', W / 2, gy + 30, '#ffd23f', 2, '#1a0a0a');
  if (ig.odbroj > 0) { g.fillStyle = 'rgba(10,8,14,0.55)'; g.fillRect(0, 0, W, H); ctext('SPREMI SE!', W / 2, H / 2 - 30, '#ffffff', 2, '#1a0a0a'); ctext(String(Math.ceil(ig.odbroj)), W / 2, H / 2 - 8, '#ffd23f', 4, '#1a0a0a'); ctext('SVAKA ČAŠA TEČE BRŽE, A CRTA JE UŽA', W / 2, H / 2 + 26, '#e8e0ff', 1, null); }
  glyphs('ESC - PREKINI', P.x + 6, P.y + P.h - 8, '#8a7a9a', 1);
}

// =====================================================================
//  MINI IGRA: NAMEŠTANJE SATA NA TORNJU (Stevan)
// =====================================================================
function pocniSat() {
  const cilj = Math.round((Math.floor(S.time) % 720) / 5) * 5 % 720;
  igrica = { tip: 'sat', cilj, poz: (cilj + 180 + Math.floor(Math.random() * 30) * 5) % 720, rep: 0, poruka: '', porukaT: 0, tresi: 0, gotovoT: 0 };
}
function satDugmad() { const y = H - 46, w = 50; return { l: { x: W / 2 - 90, y, w, h: 18 }, ok: { x: W / 2 - 25, y, w, h: 18 }, d: { x: W / 2 + 40, y, w, h: 18 } }; }
function updateSat(dt) {
  const ig = igrica, b = satDugmad();
  ig.porukaT -= dt; ig.tresi = Math.max(0, ig.tresi - dt);
  if (isHit('Escape')) { igrica = null; return; }
  if (ig.gotovoT > 0) { ig.gotovoT -= dt; if (ig.gotovoT <= 0) krajSata(); return; }
  ig.cilj = Math.round((Math.floor(S.time) % 720) / 5) * 5 % 720;   // pravo vreme ide dalje
  let smer = 0;
  if (isHit('ArrowLeft', 'KeyA') || dugme(b.l)) { smer = -1; ig.rep = 0.35; }
  else if (isHit('ArrowRight', 'KeyD') || dugme(b.d)) { smer = 1; ig.rep = 0.35; }
  else if (isDown('ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD')) { ig.rep -= dt; if (ig.rep <= 0) { ig.rep = 0.06; smer = isDown('ArrowLeft', 'KeyA') ? -1 : 1; } }
  if (smer) { ig.poz = (ig.poz + smer * 5 + 720) % 720; SFX.blip(); }
  if (isHit('Space', 'KeyE', 'Enter') || dugme(b.ok)) {
    const raz = Math.min(Math.abs(ig.poz - ig.cilj), 720 - Math.abs(ig.poz - ig.cilj));
    if (raz <= 5) { ig.gotovoT = 1.2; SFX.catch(); ig.poruka = 'TAČNO VREME!'; ig.porukaT = 2; }
    else { SFX.fail(); ig.tresi = 0.3; ig.poruka = raz > 60 ? 'DALEKO OD TAČNOG VREMENA!' : 'SKORO! JOŠ MALO.'; ig.porukaT = 1.4; }
  }
}
function krajSata() {
  igrica = null;
  openDialog([
    say('stevan', 'Čuješ kako kuca? Ko nov! Sad će ceo grad znati koliko je sati.'),
    say('stevan', 'Evo ti 150 dinara i moje stare gumene čizme, nađoh ih u tornju. Za blato preko reke su ko stvorene!', { fn: () => { removeItem('kljuc'); S.q.stevan = 2; dodajPare(150); dajPredmet('cizme'); questGotov('SAT NA TORNJU RADI'); } }),
  ]);
}
function renderSat() {
  const ig = igrica, b = satDugmad();
  g.fillStyle = 'rgba(10,8,14,0.8)'; g.fillRect(0, 0, W, H);
  const sx = ig.tresi > 0 ? Math.round(Math.sin(T * 80) * 2) : 0;
  panel(16 + sx, 14, W - 32, H - 28, '#2e2838');
  ctext('SAT NA TORNJU', W / 2, 20, '#ffd23f', 1, null);
  ctext('TVOJ SAT: ' + clockStr(), W / 2, 32, '#7fe0ff', 1, null);
  const cx = W / 2 + sx, cy = 98, r = 46;
  blob(cx, cy, r + 4, '#1a1214'); blob(cx, cy, r + 2, '#c8a020'); blob(cx, cy, r, '#f4ecd8');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; R(cx + Math.sin(a) * (r - 6) - 1, cy - Math.cos(a) * (r - 6) - 1, i % 3 ? 2 : 3, i % 3 ? 2 : 3, '#3a2a1a'); }
  const m = ig.poz % 60, h = ig.poz / 60;
  const am = m / 60 * Math.PI * 2, ah = h / 12 * Math.PI * 2;
  line(cx, cy, cx + Math.sin(ah) * (r - 20), cy - Math.cos(ah) * (r - 20), '#1a1214', 3);
  line(cx, cy, cx + Math.sin(am) * (r - 8), cy - Math.cos(am) * (r - 8), '#1a1214', 2);
  blob(cx, cy, 3, '#c8a020');
  crtajDugme(b.l, '<'); crtajDugme(b.ok, 'OK'); crtajDugme(b.d, '>');
  ctext(input.touch ? 'POMERAJ KAZALJKE, PA OK' : '<- -> POMERA KAZALJKE, SPACE = POTVRDI', W / 2, H - 24, '#a89ec0', 1, null);
  if (ig.porukaT > 0) ctext(ig.poruka, W / 2, 152, ig.gotovoT > 0 ? '#7fe08a' : '#ff8a7a', 1, '#1a0a0a');
}

// =====================================================================
//  MINI IGRA: VOŽNJA NA POLIGONU (vozački ispit)
// =====================================================================
const VOZ_MAX = 120, VOZ_KOCNICA = 220, VOZ_GAS = 60, VOZ_VOLAN = 2.4, VOZ_DOZVOLJENO = 2;
function pocniVoznju() {
  // staza: čunjevi, semafori i pešački prelazi poređani po putu
  const st = [], tr = [-1, 0, 1];
  let d = 260;
  const red = ['cunj', 'cunj', 'semafor', 'cunj', 'pesak', 'cunj', 'cunj', 'semafor', 'cunj', 'pesak', 'cunj', 'cunj'];
  for (const t of red) {
    if (t === 'cunj') { const tk = tr[Math.floor(Math.random() * 3)]; st.push({ t, d, tr: tk }); if (Math.random() < 0.5) st.push({ t, d: d + 12, tr: tk }); d += 170; }
    else { st.push({ t, d, crveno: true, tm: 0, px: -1, hoda: false }); d += 240; }
  }
  igrica = { tip: 'voznja', d: 0, v: 0, x: 0, st, cilj: d + 120, greske: 0, poruka: '', porukaT: 0, kraj: 0, pao: false, tresi: 0 };
}
function vozGreska(s) { const ig = igrica; ig.greske++; ig.poruka = s; ig.porukaT = 1.5; ig.tresi = 0.3; SFX.hurt(); }
function updateVoznja(dt) {
  const ig = igrica;
  ig.porukaT -= dt; ig.tresi = Math.max(0, ig.tresi - dt);
  if (isHit('Escape')) { igrica = null; padIspit('Izašao si iz auta usred ispita?!'); return; }
  if (ig.kraj > 0) { ig.kraj -= dt; if (ig.kraj <= 0) krajVoznje(); return; }
  // komande: volan i kočnica
  let volan = 0, koci = isDown('KeyS', 'ArrowDown', 'Space');
  if (isDown('KeyA', 'ArrowLeft')) volan -= 1;
  if (isDown('KeyD', 'ArrowRight')) volan += 1;
  const px = drziX();
  if (px !== null) { if (px < W * 0.33) volan = -1; else if (px > W * 0.67) volan = 1; else koci = true; }
  ig.v = koci ? Math.max(0, ig.v - VOZ_KOCNICA * dt) : Math.min(VOZ_MAX, ig.v + VOZ_GAS * dt);
  ig.x = clamp(ig.x + volan * VOZ_VOLAN * dt * (ig.v > 5 ? 1 : 0.3), -1.25, 1.25);
  const pre = ig.d;
  ig.d += ig.v * dt;
  for (const o of ig.st) {
    if (o.t === 'cunj' && !o.oboren && Math.abs(o.d - ig.d) < 12 && Math.abs(o.tr - ig.x) < 0.55) { o.oboren = true; vozGreska('OBORIO SI ČUNJ!'); }
    if (o.t === 'semafor') {
      const do_ = o.d - ig.d;
      if (o.crveno && do_ > 0 && do_ < 130 && ig.v < 4) { o.tm += dt; if (o.tm > 1.6) { o.crveno = false; SFX.blip(); } }
      if (o.crveno && pre < o.d && ig.d >= o.d) { o.crveno = false; vozGreska('PROŠAO SI NA CRVENO!'); }
    }
    if (o.t === 'pesak') {
      const do_ = o.d - ig.d;
      if (!o.hoda && o.px < 0 && do_ < 220) { o.hoda = true; o.px = -1.8; }
      if (o.hoda) { o.px += dt * 0.55; if (o.px > 1.8) o.hoda = false; }
      if (pre < o.d && ig.d >= o.d && o.hoda && Math.abs(o.px) < 1.5) { ig.pao = true; ig.kraj = 1.2; ig.poruka = 'NISI PROPUSTIO PEŠAKA!'; ig.porukaT = 2; SFX.fail(); return; }
    }
  }
  if (Math.abs(ig.x) > 1.2 && ig.v > 20 && Math.random() < dt * 1.5) vozGreska('SIŠAO SI SA PUTA!');
  if (ig.d >= ig.cilj) { ig.kraj = 1; ig.v = 0; }
}
function krajVoznje() {
  const ig = igrica, prosao = !ig.pao && ig.greske <= VOZ_DOZVOLJENO, gr = ig.greske;
  igrica = null;
  if (!prosao) { padIspit(ig.pao ? 'Pešak ima prednost, uvek! Ovo je pad.' : gr + ' greške, a dozvoljeno je ' + VOZ_DOZVOLJENO + '. Malo više pažnje.'); return; }
  S.dozvola = true; S.flags.ispitPlacen = false; SFX.catch(); save();
  openDialog([
    say('jocke', gr ? 'Bilo je ' + gr + ' sitnih grešaka, ali to je to. ČESTITAM, POLOŽIO SI!' : 'Bez ijedne greške! Ovo nisam video godinama. ČESTITAM!'),
    say(null, 'Dobio si vozačku dozvolu!', { fn: () => toast('VOZAČKA DOZVOLA JE TVOJA!', '#7fe08a') }),
  ]);
}
function renderVoznja() {
  const ig = igrica;
  g.fillStyle = '#4f9e3f'; g.fillRect(0, 0, W, H);
  const sx = ig.tresi > 0 ? Math.round(Math.sin(T * 80) * 2) : 0;
  const rw = 132, rx = Math.round(W / 2 - rw / 2) + sx, ln = rw / 3, carY = H - 46;
  const sy = d => Math.round(carY - (d - ig.d));       // ekran y za tačku na putu
  for (let y = 0; y < H; y += 8) { const k = Math.floor((y - carY + ig.d) / 8) & 1; R(rx - 8, y, 8, 8, k ? '#e8e8e0' : '#d43a3a'); R(rx + rw, y, 8, 8, k ? '#e8e8e0' : '#d43a3a'); }
  R(rx, 0, rw, H, '#4a4a56');
  for (let y = -40; y < H + 40; y += 24) { const yy = y + ((ig.d % 24) + 24) % 24; R(rx + ln - 1, yy, 2, 12, '#e8e8e0'); R(rx + ln * 2 - 1, yy, 2, 12, '#e8e8e0'); }
  const lx = tr => rx + rw / 2 + tr * ln;
  // cilj
  const cy = sy(ig.cilj); if (cy > -10 && cy < H) for (let i = 0; i < rw; i += 6) R(rx + i, cy, 6, 6, (i / 6) % 2 ? '#fff' : '#111');
  for (const o of ig.st) {
    const y = sy(o.d); if (y < -30 || y > H + 20) continue;
    if (o.t === 'cunj') {
      const x = Math.round(lx(o.tr));
      if (o.oboren) { R(x - 6, y - 2, 12, 4, '#f07a1a'); continue; }
      R(x - 5, y - 2, 10, 3, '#1a1a1e'); R(x - 3, y - 10, 6, 9, '#1a1a1e'); R(x - 2, y - 9, 4, 8, '#f07a1a'); R(x - 2, y - 6, 4, 2, '#ffffff');
    } else if (o.t === 'semafor') {
      R(rx, y, rw, 3, '#ffffff');
      const x = rx + rw + 10; R(x - 1, y - 30, 3, 30, '#2a2a30'); R(x - 5, y - 44, 11, 18, '#1a1a1e');
      blob(x, y - 39, 3, o.crveno ? '#ff3a2a' : '#3a1010'); blob(x, y - 31, 3, o.crveno ? '#103a10' : '#3fe04a');
    } else if (o.t === 'pesak') {
      for (let i = 0; i < rw; i += 10) R(rx + i + 2, y - 10, 6, 12, '#e8e8e0');
      if (o.hoda) chibi(Math.round(rx + rw / 2 + o.px * ln), y, LOOK.smilja, 'right', Math.sin(T * 10) > 0 ? 1 : -1, 1);
    }
  }
  // auto
  const ax = Math.round(rx + rw / 2 + ig.x * ln);
  R(ax - 9, carY - 14, 18, 28, '#1a1a1e'); R(ax - 8, carY - 13, 16, 26, '#2a6ad0'); R(ax - 6, carY - 8, 12, 6, '#9fd3ea'); R(ax - 6, carY + 6, 12, 4, '#9fd3ea');
  R(ax - 10, carY - 10, 2, 5, '#111'); R(ax + 8, carY - 10, 2, 5, '#111'); R(ax - 10, carY + 5, 2, 5, '#111'); R(ax + 8, carY + 5, 2, 5, '#111');
  R(ax - 7, carY - 14, 3, 1, '#fff36a'); R(ax + 4, carY - 14, 3, 1, '#fff36a');
  if (isDown('KeyS', 'ArrowDown', 'Space')) { R(ax - 7, carY + 13, 3, 1, '#ff3a2a'); R(ax + 4, carY + 13, 3, 1, '#ff3a2a'); }
  // tabla
  panel(4, 4, 112, 34, '#2e2838');
  glyphs('VOZAČKI ISPIT', 9, 9, '#ffd23f', 1);
  glyphs('GREŠKE: ' + ig.greske + '/' + VOZ_DOZVOLJENO, 9, 19, ig.greske > VOZ_DOZVOLJENO ? '#ff7a6a' : '#ffffff', 1);
  glyphs('BRZINA: ' + Math.round(ig.v / 2) + ' KM/H', 9, 28, '#ffffff', 1);
  bar(W - 70, 10, 60, 6, clamp(ig.d / ig.cilj, 0, 1), '#3fbf4a', '#7fe08a');
  glyphs('CILJ', W - 70, 19, '#ffffff', 1);
  ctext(input.touch ? 'LEVO / DESNO = VOLAN, SREDINA = KOČNICA' : 'A D = VOLAN, S ILI SPACE = KOČNICA', W / 2, H - 10, '#ffffff', 1, '#000');
  if (ig.porukaT > 0) ctext(ig.poruka, W / 2, 60, '#ff8a7a', 2, '#1a0a0a');
  if (ig.kraj > 0 && !ig.pao) ctext('CILJ!', W / 2, 60, '#7fe08a', 2, '#1a0a0a');
}

// =====================================================================
//  KRAJ: STIGAO SI NA MORE
// =====================================================================
let krajT = 0;
function updateKraj(dt) {
  krajT += dt;
  if (krajT <= 3) return;
  if (isHit('Escape', 'KeyM')) { SFX.select(); zavrsiIgru(true); return; }          // glavni meni
  if (isHit('Enter', 'Space', 'KeyE') || input.tap) { SFX.select(); zavrsiIgru(false); }   // nazad u grad
}
function renderKraj() {
  // nebo, more, pesak, sunce
  for (let y = 0; y < H * 0.45; y += 4) { const k = y / (H * 0.45); R(0, y, W, 4, `rgb(${Math.round(90 + 120 * k)},${Math.round(170 + 50 * k)},${Math.round(240 - 20 * k)})`); }
  blob(W * 0.86, H * 0.36, 16, '#fff3a0'); blob(W * 0.86, H * 0.36, 13, '#ffd23f');
  for (let y = Math.round(H * 0.45); y < H * 0.72; y += 2) R(0, y, W, 2, y % 4 ? '#2a8ad0' : '#3a9ae0');
  for (let i = 0; i < 18; i++) { const x = (i * 53 + T * 14) % (W + 20) - 10, y = H * 0.48 + (i * 17) % Math.round(H * 0.22); R(x, y, 6, 1, '#bfe8ff'); }
  R(0, Math.round(H * 0.72), W, H, '#f0d890');
  for (let x = 0; x < W; x += 6) R(x, Math.round(H * 0.72) + Math.round(Math.sin(x * 0.2 + T * 2) * 2), 6, 2, '#f8f0e0');
  // suncobran i ti
  const ux = Math.round(W * 0.3), uy = Math.round(H * 0.9);
  blob(ux + 1, uy - 40, 18, '#d43a3a'); R(ux - 18, uy - 40, 38, 18, '#f0d890');
  for (let k = -12; k < 18; k += 12) R(ux + k, uy - 52, 6, 12, '#ffffff');
  R(ux, uy - 41, 2, 40, '#5a3418');
  chibi(ux + 30, uy, igracIzgled(), 'down', 0, 2);
  if (S.name) ctext(S.name, ux + 30, uy - 70, '#ffffff', 1, '#1a0a0a');
  if (S.zuca) pasArt(ux + 60, uy, 1, T, false);
  panel(Math.round(W / 2 - 120), 14, 240, 46, '#2e2838');
  ctext('STIGAO SI NA MORE!', W / 2, 22, '#ffd23f', 2, '#1a0a0a');
  ctext('POMOGAO SI SVIMA U RAVNOGRADU. ZASLUŽIO SI ODMOR!', W / 2, 44, '#e8e0ff', 1, null);
  // kraj igre
  if (krajT > 1.5) {
    const a = Math.min(1, (krajT - 1.5) / 1.5), px = Math.round(W * 0.58);
    g.globalAlpha = a;
    panel(px, Math.round(H * 0.5), Math.min(170, W - px - 8), 64, '#2e2838');
    ctext('KRAJ', px + Math.min(170, W - px - 8) / 2, Math.round(H * 0.5) + 7, '#ffd23f', 2, null);
    glyphs('DANA U GRADU: ' + S.dan, px + 8, Math.round(H * 0.5) + 26, '#ffffff', 1);
    glyphs('POMOGAO SI: ' + brojPomoci() + ' LJUDI', px + 8, Math.round(H * 0.5) + 36, '#ffffff', 1);
    glyphs('NOVAC: ' + S.money + ' DIN', px + 8, Math.round(H * 0.5) + 46, '#ffffff', 1);
    g.globalAlpha = 1;
  }
  if (krajT > 3) ctext(input.touch ? 'DODIRNI: VRATI SE U GRAD' : 'ENTER: VRATI SE U GRAD    ESC: GLAVNI MENI', W / 2, H - 12, Math.sin(T * 5) > 0 ? '#1a1a1a' : '#5a4a3a', 1, null);
}
