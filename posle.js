'use strict';
// =====================================================================
//  POSLE GLAVNE PRIČE (i policija)
//  - policijska stanica u Ribarskoj ulici: inspektorka Milena, džeparoš
//  - šef bande se vraća (stari magacin), posle povratka sa mora
//  - dnevni zadaci na oglasnoj tabli ispred Gradske kuće
//  - takmičenje u pecanju kod čika Pere (svaki treći dan, 8-13h)
//  - mini igre: pikado u Kafe Korzou, penali na fudbalskom terenu
// =====================================================================

// ----- podešavanja (slobodno menjaj) -----
const TAKM_TRAJANJE = 120;          // sekundi pecanja na takmičenju
const TAKM_PRIJAVA = 50, TAKM_NAGRADE = [800, 300, 100, 0];
const PIKADO_CENA = 20;
const PENAL_NAGRADA = 100;          // jednom dnevno, za 3+ gola
const DZEP_BRZINA = 108;            // ti trčiš 115
const SEF_POVRATAK = { hp: 260, dmg: 17 };      // šef je jači nego u banci (140, 13)

// stanje (čuva se u S.posle, pravi se tek kad zatreba)
function posle() { if (!S.posle) S.posle = { dzep: 0, sef: 0 }; return S.posle; }

// ----- nove stvari -----
ITEMS.palica = { ime: 'BEJZBOL PALICA', tip: 'oruzje', dmg: 16, dom: 21, cd: 0.38, ruka: 'stap', opis: 'ŠTETA 16 (OD ŠEFA BANDE)' };
ODECA.k_policija = { ime: 'POLICIJSKA KAPA', deo: 'kapa', cena: 0, nagrada: true, o: { hat: 'cap', hatC: '#1d2a5a' } };
const stariIkona3 = ikona3;
ikona3 = function (n, x, y) {
  if (n === 'palica') { for (let i = 0; i < 10; i++) { R(x + i + 1, y + 10 - i, 2 + (i > 5 ? 1 : 0), 2 + (i > 5 ? 1 : 0), '#3a2410'); R(x + i + 1, y + 10 - i, 1, 1, '#e8c890'); } R(x, y + 10, 3, 2, '#1a1a1e'); return true; }
  return stariIkona3(n, x, y);
};

const LOOK_MILENA = { hairStyle: 'long', hair: '#2a1a10', hat: 'cap', hatC: '#1d2a5a', shirt: '#4a6ab0', pants: '#1d2a5a', shoes: '#1a1a1a' };
const LOOK_DZEP = { hairStyle: 'short', hair: '#3a2a1a', hat: 'capBack', hatC: '#3a3a3a', shirt: '#6a6a4a', pants: '#2a2a2a', stubble: true };
LOOK.marko = { hairStyle: 'curly', hair: '#2a1a10', shirt: '#2a9a4a', pants: '#f4f4f4', short: true, shoes: '#1a1a1a' };
NPC_DEF.marko = { ime: 'GOLMAN MARKO', vreme: [10, 19], gde: () => izmedju(10, 19) ? { mapa: 'grad', stoji: { x: 70 * 16 - 16, y: 91 * 16 + 10, dir: 'left' } } : null };

RADNJE.policija = { ime: 'POLICIJA', vrata: () => MESTA.policija, od: 0, do: 24 };
RADNJE.magacin = { ime: 'STARI MAGACIN', vrata: () => MESTA.magacin, od: 0, do: 24, zakljucan: () => posle().sef !== 1 };

// =====================================================================
//  GRAD: zgrade u Ribarskoj ulici, teren, oglasna tabla
// =====================================================================
function gradPosle() {
  zgrada(26 * 16 + 4, 82 * 16, 112, { spratovi: 2, zid: '#dfe6f0', ukras: '#ffffff', krov: '#3a4a6a', kapci: '#1d2a5a', radnja: { tekst: 'POLICIJA', boja: '#1d2a5a', slova: '#ffffff', tenda: ['#2a4a9a', '#f4f4f4'] }, timpanon: true });
  MESTA.policija = { x: 26 * 16 + 4 + 56, y: 82 * 16 };
  zgrada(78 * 16 + 2, 82 * 16, 128, { spratovi: 2, zid: '#a09a90', ukras: '#c0b8ac', krov: '#5a5a62', ravan: true, krovH: 10, radnja: { tekst: 'STARI MAGACIN', boja: '#3a3a3a', slova: '#d8d0c0', tenda: ['#5a5a5a', '#8a8a8a'] } });
  MESTA.magacin = { x: 78 * 16 + 2 + 64, y: 82 * 16 };
  // ulica: lampe i drveće
  for (let x = 5; x < MW; x += 9) { if ((x >= 18 && x <= 34) || (x >= 42 && x <= 49) || (x >= 76 && x <= 88)) continue; lampa(x * 16 + 4, 82 * 16 + 14); }
  for (let x = 3; x < MW; x += 6) { if ((x >= 18 && x <= 26) || (x >= 41 && x <= 49) || (x >= 50 && x <= 71)) continue; drvo(x * 16 + 8, 88 * 16 + 10, hrand(x, 88) < 0.3 ? 1 : 0); }
  for (let x = 6; x < MW; x += 11) { if ((x >= 17 && x <= 27) || (x >= 40 && x <= 73)) continue; drvo(x * 16 + Math.floor(hrand(x, 92) * 40), 93 * 16 + Math.floor(hrand(x, 93) * 20), hrand(x, 94) < 0.3 ? 2 : 0); }
  // fudbalski teren
  const T0 = { x0: 52 * 16, y0: 88 * 16, x1: 70 * 16, y1: 95 * 16 };
  MESTA.teren = T0;
  SV.decals.push(() => terenArt(T0));
  addObj(sprite('golL', 14, 48, () => golArt(false)), null, T0.x0 - 12, 91 * 16 - 32, 91 * 16 + 16, { x: T0.x0 - 12, y: 91 * 16 - 24, w: 10, h: 40 });
  addObj(sprite('golD', 14, 48, () => golArt(true)), null, T0.x1 - 2, 91 * 16 - 32, 91 * 16 + 16, { x: T0.x1 + 2, y: 91 * 16 - 24, w: 10, h: 40 });
  for (const x of [56, 64]) klupa(x * 16, 87 * 16 + 14);
  // oglasna tabla ispred Gradske kuće
  MESTA.tabla = { x: 708, y: 584 };
  addObj(sprite('tabla', 34, 40, () => tablaArt()), null, 708 - 17, 584 - 38, 584, { x: 708 - 14, y: 584 - 6, w: 28, h: 6 });
}

// =====================================================================
//  ZGRADE IZNUTRA: policija i stari magacin
// =====================================================================
function buildPosle() {
  sobaOsnova('policija', 18, 11, 'aero');
  pult(28, 84, 96);
  osoba('INSPEKTORKA MILENA', LOOK_MILENA, 76, 66, 'down', { x: 76, y: 96 }, 'PRIČAJ', milenaRazgovor);
  namestaj('celija', 84, 56, () => celijaArt(), 182, 100, { x: 182, y: 46, w: 84, h: 54 });
  osoba('ŠEF BANDE', SEF_BANDE, 224, 86, 'down', { x: 224, y: 112 }, 'PRIČAJ', o => openDialog([kaze(o, posle().sef === 2 ? pick(['Opet ti?! Zazidali su mi prozor, a kašiku su mi uzeli...', 'Dobro, dobro, predajem se. Ovaj put zauvek.', 'Bar mi donesi burek, kad si već tu.']) : pick(['Šta gledaš? Ovo nije zoološki vrt!', 'Izaći ću ja odavde, videćeš...', 'Da nije bilo tebe, sad bih bio na Havajima.']))]), () => S.q.banka === 2 && (!posle().sefVest || posle().sef === 2));
  namestaj('klupaAero', 82, 20, () => klupaAeroArt(), 26, 150, { x: 28, y: 140, w: 76, h: 10 });
  saksija(238, 150); saksija(266, 160);       // dalje od vrata (vrata su na x 144)
  SV.decals.push(() => poternicaArt(182, 16));
  sobaKraj();

  sobaOsnova('magacin', 20, 12, 'aero');
  for (const [x, y, k] of [[30, 70, 2], [70, 62, 1], [250, 70, 3], [284, 76, 1], [40, 150, 1], [270, 160, 2], [120, 78, 1]]) namestaj('sanduk' + k, 26, 14 + k * 12, () => sandukArt(k), x - 13, y, { x: x - 12, y: y - 10, w: 24, h: 10 });
  sobaKraj();

  // pikado u Kafe Korzou (tabla na zidu)
  SV = MAPE.kafe;
  namestaj('pikadoZid', 28, 30, () => pikadoMaliArt(), 208, 46, null);
  SV.mesta.push({ x: 222, y: 72, l: 'PIKADO (' + PIKADO_CENA + ' DIN)', fn: () => {
    if (S.money < PIKADO_CENA) { toast('PIKADO KOŠTA ' + PIKADO_CENA + ' DIN.', '#ffb070'); SFX.fail(); return; }
    S.money -= PIKADO_CENA; SFX.coin(); pocniPikado();
  } });
}

// =====================================================================
//  SVAKI KADAR
// =====================================================================
let DZEP = null, takm = null, sefTalas = -1, sefPauza = 0;
const stariUpdateBorba = updateBorba;
updateBorba = function (dt) {
  stariUpdateBorba(dt);
  const p = posle();
  // vest: šef je pobegao (posle mora)
  if (sefOtvoren() && p.sef === 0 && !p.sefVest && SV.id === 'grad' && !dialog) {
    p.sefVest = true; SFX.hurt();
    toast('VESTI: ŠEF BANDE JE POBEGAO IZ ZATVORA!', '#ff9a7a');
    toast('INSPEKTORKA MILENA TRAŽI POMOĆ (POLICIJSKA STANICA, RIBARSKA ULICA).', '#ffe07a'); save();
  }
  // poslato pismo (pošta) za dnevne zadatke
  const n = S.flags.pisama || 0; if (p.pis == null) p.pis = n;
  if (n > p.pis) { dnevniNapredak('pismo', n - p.pis); p.pis = n; }
  updateDzep(dt);
  updateMagacin(dt);
  if (takm) { takm.t -= dt; if (takm.t <= 0) krajTakmicenja(); }
};
const stariResetBorbe = resetBorbe;
resetBorbe = function () { stariResetBorbe(); NEPR = NEPR.filter(e => e.mapa !== 'magacin'); sefTalas = -1; takm = null; };

// ----- šta može da se uradi (E) -----
function posleRadnje(L) {
  if (SV.id === 'grad') {
    const t = MESTA.tabla;
    L.push({ x: t.x, y: t.y + 8, r: 22, lx: t.x, ly: t.y - 44, label: 'OGLASNA TABLA', fn: tablaRazgovor });
    if (DZEP && DZEP.st === 'umoran' && dist(DZEP.x, DZEP.y, player.x, player.y) < 26) L.push({ x: DZEP.x, y: DZEP.y, r: 26, lx: DZEP.x, ly: DZEP.y - 34, label: 'UHVATI GA!', fn: uhvatiDzep });
  }
}
// ----- crtanje u svetu -----
function posleZaCrtanje(list) {
  if (DZEP && SV.id === 'grad') {
    const e = DZEP;
    list.push({ y: e.y, f: () => {
      chibi(e.x, e.y, LOOK_DZEP, e.dir, e.moving ? e.step : 0, 1);
      if (e.st === 'umoran') { for (let i = 0; i < 3; i++) { const a = T * 4 + i * 2.1; R(e.x - 2 + Math.cos(a) * 7, e.y - 40 + Math.sin(a) * 2, 2, 2, '#bfe8ff'); } }
      else if (e.st === 'bezi') glyphs('!', e.x - 2, e.y - 44, '#ff5a3a', 1);
    } });
  }
  if (SV.id === 'policija' && posle().sefVest && posle().sef !== 2) list.push({ y: -1, f: () => { R(206, 52, 36, 14, '#1a1a1e'); R(208, 54, 32, 10, '#3a3a44'); for (let i = 0; i < 5; i++) R(210 + i * 7, 50 + (i % 2) * 18, 2, 6, '#8a8a96'); } });
}
// ----- HUD: tajmer takmičenja -----
function renderPosle() {
  if (!takm || state !== 'igra' || igrica) return;
  const w = 150, x = Math.round(W / 2 - w / 2), s = Math.max(0, Math.ceil(takm.t));
  panel(x, 40, w, 22, '#2e2838');
  ctext('TAKMIČENJE U PECANJU', W / 2, 44, '#ffd23f', 1, null);
  ctext(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + '   POENI: ' + takm.poeni, W / 2, 53, s <= 10 ? '#ff8a7a' : '#ffffff', 1, null);
}

// =====================================================================
//  INSPEKTORKA MILENA (policija)
// =====================================================================
function milenaRazgovor(o) {
  const p = posle();
  if (p.sef === 1 && p.sefPao) {
    openDialog([kaze(o, 'Šef bande je ponovo iza rešetaka! Ovaj put smo mu zazidali i prozor.'),
      kaze(o, 'Grad ti duguje veliko hvala. Evo 1000 dinara nagrade i njegova bejzbol palica. Tebi više treba nego nama.', { fn: () => {
        p.sef = 2; dodajPare(1000); dajPredmet('palica'); questGotov('ŠEF BANDE JE PONOVO U ZATVORU');
        if (!S.flags.more) openDialog([kaze(o, 'Sad konačno možeš mirno na more. Vesna te čeka u agenciji. Srećan put!')]);
      } })]);
    return;
  }
  if (p.dzep === 1 && p.dzepUhvacen) {
    openDialog([kaze(o, 'Uhvatio si džeparoša! Vratio je sedam novčanika i jedan sat sa kukavicom. Odlično!'),
      kaze(o, 'Evo ti 400 dinara i prava policijska kapa. Obuci je u kabini Robne kuće ili bilo kad u kabini.', { fn: () => {
        p.dzep = 2; dodajPare(400); const od = odeca(); if (!od.imam.includes('k_policija')) od.imam.push('k_policija'); od.nosi.kapa = 'k_policija';
        toast('DOBIO SI: POLICIJSKA KAPA (NOSIŠ JE)', '#7fe08a'); questGotov('DŽEPAROŠ JE UHVAĆEN');
      } })]);
    return;
  }
  if (sefOtvoren() && p.sef === 0) {
    openDialog([kaze(o, 'Dobro da si tu! Loše vesti: šef one bande iz banke je noćas pobegao. Iskopao je rupu kroz prozor ćelije... kašikom!'),
      kaze(o, 'Doušnik kaže da se krije u STAROM MAGACINU, ovde u Ribarskoj ulici, sa dvojicom svojih. Ti si ga jednom već sredio.', { choices: [
        { t: 'SREDIĆU GA PONOVO', fn: () => { p.sef = 1; p.sefVest = true; questStart('sef', 'UHVATI ŠEFA BANDE U STAROM MAGACINU'); openDialog([kaze(o, 'Evo ti ključ od katanca. Ponesi najjače oružje i hranu. Jači je nego prošli put!')]); } },
        { t: 'NE SAD', fn: () => openDialog([kaze(o, 'Požuri, pre nego što pobegne iz grada.')]) }] })]);
    return;
  }
  if (p.sef === 1) { openDialog([kaze(o, 'Stari magacin je u Ribarskoj ulici, istočno odavde. Pazi se, šef udara jače nego pre!')]); return; }
  if (p.dzep === 0) {
    openDialog([kaze(o, 'Dobar dan! Ja sam inspektorka Milena. Na pijaci radi džeparoš, ljudima nestaju novčanici.'),
      kaze(o, 'Brz je kao zec. Kad te primeti, beži. Juri ga (SHIFT), a kad se umori i stane da dahće, uhvati ga (E). Pijaca radi od 6 do 15h.', { choices: [
        { t: 'UHVATIĆU GA', fn: () => { p.dzep = 1; questStart('dzep', 'UHVATI DŽEPAROŠA NA PIJACI'); } },
        { t: 'NE SAD', fn: () => openDialog([kaze(o, 'U redu. Ako se predomisliš, tu sam danonoćno.')]) }] })]);
    return;
  }
  if (p.dzep === 1) { openDialog([kaze(o, PIJACA_RADI() ? 'Džeparoš je na pijaci, među tezgama. Ne trči odmah ka njemu, pa kad te primeti, juri!' : 'Pijaca je sad zatvorena. Džeparoš radi samo dok ima gužve, od 6 do 15h.')]); return; }
  if (p.sef === 0 && !S.flags.more) { openDialog([kaze(o, 'Hvala još jednom za džeparoša! Pomozi i ostalim ljudima u gradu (' + brojPomoci() + '/' + ZADACI.length + '). Ako policiji opet zatreba pomoć, javiću se.')]); return; }
  openDialog([kaze(o, pick(['Mirno je. Tako i treba.', 'Kafa iz automata je užasna, ali radi posao.', p.sef === 2 ? 'Šef sad sedi u ćeliji bez prozora. Neka kopa kašikom zid, ha!' : 'Bane je na mostu, ja sam ovde. Zajedno čuvamo grad.']))]);
}

// poslednja misija pre mora: šef bande pobegne kad su gotove sve pomoći i džeparoš
function sefOtvoren() { return brojPomoci() === ZADACI.length && posle().dzep === 2; }
const stariSveSpremno = sveSpremno;
sveSpremno = function () { return stariSveSpremno() && posle().sef === 2; };
const stariStaFali = staFali;
staFali = function () { const f = stariStaFali(), p = posle(); if (p.dzep !== 2) f.push('UHVATI DŽEPAROŠA ZA POLICIJU'); if (p.sef !== 2) f.push('UHVATI ŠEFA BANDE (POSLEDNJI ZADATAK)'); return f; };

// ----- džeparoš na pijaci -----
const DZEP_POLJE = { x: 1200, y: 340, w: 550, h: 620 };
function updateDzep(dt) {
  const p = posle();
  if (!(p.dzep === 1 && !p.dzepUhvacen && PIJACA_RADI())) { DZEP = null; return; }
  if (!DZEP) DZEP = { x: 1580, y: 520, dir: 'down', step: 0, stepT: 0, cw: 8, ch: 5, st: 'seta', t: 0, tx: 1580, ty: 520, wait: 0, moving: false };
  if (SV.id !== 'grad') return;
  const e = DZEP, d = dist(e.x, e.y, player.x, player.y);
  e.t -= dt; e.moving = false;
  if (d < 12 && e.st !== 'seta') { uhvatiDzep(); return; }
  if (e.st === 'seta') {
    e.wait -= dt;
    if (e.wait <= 0) { e.tx = 1460 + Math.random() * 280; e.ty = 400 + Math.random() * 220; e.wait = 3 + Math.random() * 3; }
    if (!walkTo(e, e.tx, e.ty, 20, dt)) { e.moving = true; e.dir = dirFrom(e.tx - e.x, e.ty - e.y); }
    if (d < 70) { e.st = 'bezi'; e.t = 4; SFX.pistaljka(); efekti.push({ t: 'tekst', x: e.x, y: e.y - 34, s: 'PANDURI!', life: 1.2 }); toast('DŽEPAROŠ TE JE PRIMETIO! JURI GA (SHIFT)!', '#ffe07a'); }
  } else if (e.st === 'bezi') {
    const dd = d || 1;
    const tx = clamp(e.x + (e.x - player.x) / dd * 60 + Math.sin(T * 2) * 20, DZEP_POLJE.x, DZEP_POLJE.x + DZEP_POLJE.w);
    const ty = clamp(e.y + (e.y - player.y) / dd * 60 + Math.cos(T * 1.7) * 20, DZEP_POLJE.y, DZEP_POLJE.y + DZEP_POLJE.h);
    if (!walkTo(e, tx, ty, DZEP_BRZINA, dt)) { e.moving = true; e.dir = dirFrom(tx - e.x, ty - e.y); }
    if (e.t <= 0) { e.st = 'umoran'; e.t = 1.4; efekti.push({ t: 'tekst', x: e.x, y: e.y - 34, s: 'UF... UF...', life: 1.4 }); }
  } else if (e.st === 'umoran') {
    e.step = 0; e.dir = dirFrom(player.x - e.x, player.y - e.y);
    if (e.t <= 0) { e.st = d < 110 ? 'bezi' : 'seta'; e.t = 4; }
  }
}
function uhvatiDzep() {
  const p = posle(); DZEP = null; p.dzepUhvacen = true; SFX.catch(); save();
  openDialog([say(null, 'Dobro, dobro, predajem se! Evo, vraćam sve novčanike... i sat sa kukavicom.', { ime: 'DŽEPAROŠ', look: LOOK_DZEP }),
    say(null, 'Džeparoš je uhapšen! Javi se inspektorki Mileni u policijskoj stanici u Ribarskoj ulici.')]);
}

// ----- šef bande se vraća: stari magacin -----
const SEF_TALASI = [
  [{ x: 90, y: 110, hp: 40, dmg: 11 }, { x: 230, y: 110, hp: 40, dmg: 11 }, { x: 160, y: 96, hp: 40, dmg: 11 }],
  [{ x: 160, y: 84, hp: SEF_POVRATAK.hp, dmg: SEF_POVRATAK.dmg, sef: true }, { x: 60, y: 120, hp: 40, dmg: 11 }, { x: 260, y: 120, hp: 40, dmg: 11 }],
];
function updateMagacin(dt) {
  const p = posle();
  if (SV.id !== 'magacin' || p.sef !== 1 || p.sefPao) return;
  if (NEPR.some(e => e.mapa === 'magacin' && e.ziv)) return;
  sefPauza -= dt;
  if (sefPauza > 0 || dialog) return;
  sefTalas++;
  if (sefTalas >= SEF_TALASI.length) {
    p.sefPao = true; sefTalas = -1; NEPR = NEPR.filter(e => e.mapa !== 'magacin'); SFX.navijanje(); save();
    openDialog([say(null, 'ŠEF BANDE: Dosta! Predajem se! Ti si gori od svih policajaca zajedno...'),
      say(null, 'Šef bande i njegovi ljudi su vezani. Javi se inspektorki Mileni u policijskoj stanici po nagradu.')]);
    return;
  }
  for (const o of SEF_TALASI[sefTalas]) NEPR.push(noviBorac({ mapa: 'magacin', x: o.x, y: o.y, hp: o.hp, dmg: o.dmg, maska: !o.sef, look: o.sef ? SEF_BANDE : LOPOV, ruka: o.sef ? 'stap' : null,
    brz: o.sef ? 50 : 54, wind: o.sef ? 0.5 : 0.45, pauza: o.sef ? 1 : 1, izdrz: o.sef ? 4 : 1, kombo: o.sef ? 0.3 : 0, sef: !!o.sef, domet: o.sef ? 20 : 17, aggro: 999, st: 'chase', cd: 1 + Math.random() }));
  sefPauza = 1.2;
  if (sefTalas === 0) openDialog([say(null, 'LOPOV: Gazda, onaj klinac iz banke je ovde! Sredite ga!')]);
  else openDialog([say(null, 'ŠEF BANDE: Ti?! Opet ti?! Ovaj put nema milosti! (Šef je jači nego u banci. Udaraj ga pa se odmakni!)')]);
}

// =====================================================================
//  DNEVNI ZADACI (oglasna tabla, posle mora)
// =====================================================================
const DNEVNI = {
  riba:     { txt: 'ULOVI 3 RIBE', n: 3, nag: 200 },
  som:      { txt: 'ULOVI SOMA', n: 1, nag: 250 },
  guske:    { txt: 'OTERAJ 2 GUSKE', n: 2, nag: 150 },
  pikado:   { txt: 'PIKADO: 80+ POENA', n: 1, nag: 150 },
  penal:    { txt: 'PENALI: DAJ 3 GOLA', n: 1, nag: 150 },
  pismo:    { txt: 'POŠALJI PISMO SA POŠTE', n: 1, nag: 80 },
  golubovi: { txt: 'NAHRANI GOLUBOVE', n: 1, nag: 60 },
  kifla:    { txt: 'DONESI 2 KIFLE NA TABLU', n: 2, nag: 120, donesi: 'kifla' },
  jabuke:   { txt: 'DONESI JABUKE NA TABLU', n: 1, nag: 100, donesi: 'jabuke' },
  burek:    { txt: 'DONESI BUREK NA TABLU', n: 1, nag: 200, donesi: 'burek' },
};
function dnevniSpisak() {
  if (!S.flags.more) return null;
  const p = posle();
  if (!p.dn || p.dn.dan !== S.dan) {
    const ids = Object.keys(DNEVNI).sort(() => Math.random() - 0.5).slice(0, 3);
    p.dn = { dan: S.dan, l: ids.map(id => ({ id, k: 0, ok: false })) };
  }
  return p.dn;
}
function dnevniNapredak(id, k = 1) {
  const d = dnevniSpisak(); if (!d) return;
  for (const z of d.l) {
    if (z.id !== id || z.ok || DNEVNI[id].donesi) continue;
    z.k += k;
    if (z.k >= DNEVNI[id].n) dnevniGotov(z);
  }
}
function dnevniGotov(z) {
  const def = DNEVNI[z.id]; z.ok = true; dodajPare(def.nag); SFX.quest();
  toast('DNEVNI ZADATAK GOTOV: ' + def.txt + ' (+' + def.nag + ' DIN)', '#7fe08a'); save();
}
function tablaRazgovor() {
  const ime = { ime: 'OGLASNA TABLA' };
  const d = dnevniSpisak();
  if (!d) { openDialog([say(null, pick(['PRODAJEM KOZU. MLEČNA, MALO SVOJEGLAVA. ZVATI ČIKA PERU.', 'IZGUBLJEN KIŠOBRAN, CRVEN. NALAZAČU SLEDUJE ČOKOLADICA.', 'POSLE LETA OVDE STIŽU DNEVNI POSLOVI ZA VREDNE LJUDE.']), ime)]); return; }
  const red = z => { const def = DNEVNI[z.id]; return (z.ok ? '(GOTOVO) ' : '') + def.txt + (def.n > 1 && !z.ok && !def.donesi ? ' ' + z.k + '/' + def.n : '') + ' +' + def.nag; };
  const ch = [];
  for (const z of d.l) {
    const def = DNEVNI[z.id];
    if (!z.ok && def.donesi && koliko(def.donesi) >= def.n) ch.push({ t: 'PREDAJ: ' + ITEMS[def.donesi].ime + (def.n > 1 ? ' X' + def.n : ''), fn: () => { removeItem(def.donesi, def.n); dnevniGotov(z); tablaRazgovor(); } });
  }
  ch.push({ t: 'U REDU', fn: null });
  openDialog([say(null, 'DNEVNI ZADACI (DAN ' + S.dan + '): ' + d.l.map(red).join('. ') + '. Novi zadaci stižu svakog jutra.', Object.assign({ choices: ch }, ime))]);
}

// ----- kuke na postojeće radnje (riba, guske, golubovi) -----
const stariFishingClick = fishingClick;
fishingClick = function () {
  const r = koliko('riba'), s = koliko('som');
  stariFishingClick();
  const novaR = koliko('riba') - r, noviS = koliko('som') - s;
  if (novaR + noviS > 0) { dnevniNapredak('riba', novaR + noviS); if (noviS) dnevniNapredak('som', noviS); }
  if (takm && novaR + noviS > 0) { takm.poeni += novaR + noviS * 3; efekti.push({ t: 'broj', x: player.x, y: player.y - 48, s: '+' + (novaR + noviS * 3) + ' POENA', c: '#ffd23f', life: 1.4 }); }
};
const stariUdariGusku = udariGusku;
udariGusku = function (e, dmg, ax, ay) { const pre = e.st; stariUdariGusku(e, dmg, ax, ay); if (pre !== 'beži' && e.st === 'beži') dnevniNapredak('guske'); };
const stariNahrani = nahraniGolubove;
nahraniGolubove = function () { const n = stariNahrani(); if (n) dnevniNapredak('golubovi'); return n; };

// =====================================================================
//  TAKMIČENJE U PECANJU (čika Pera, svaki treći dan od 8 do 13h)
// =====================================================================
function danasTakmicenje() { return S.flags.more && S.dan % 3 === 0 && izmedju(8, 13); }
function sledeceTakmicenje() { let d = S.dan; while (d % 3 !== 0 || (d === S.dan && (sat() >= 13 || posle().takmDan === S.dan))) d++; return d; }
const stariTalk = talk;
talk = function (n) {
  if (n.id === 'pera' && S.q.pera === 2 && S.flags.more) {
    if (takm) { openDialog([say('pera', pick(['Pecaj, ne pričaj! Riba beži od buke.', 'Vreme teče, mladi!', 'Kej je dugačak, nađi svoje mesto.']))]); return; }
    if (danasTakmicenje() && posle().takmDan !== S.dan) {
      n.dir = dirFrom(player.x - n.x, player.y - n.y);
      openDialog([say('pera', 'Danas je TAKMIČENJE U PECANJU! Dva minuta: šaran je 1 poen, som 3 poena. Prijava ' + TAKM_PRIJAVA + ' dinara, prvo mesto nosi ' + TAKM_NAGRADE[0] + '!', { choices: [
        { t: 'PRIJAVI SE  ' + TAKM_PRIJAVA + ' DIN', fn: () => {
          if (!hasItem('pecaljka')) { openDialog([say('pera', 'Bez štapa za pecanje? Pa čime ćeš da pecaš, rukama?')]); return; }
          if (S.money < TAKM_PRIJAVA) { openDialog([say('pera', 'Prijava je ' + TAKM_PRIJAVA + ' dinara, mladi.')]); return; }
          S.money -= TAKM_PRIJAVA; posle().takmDan = S.dan; takm = { t: TAKM_TRAJANJE, poeni: 0 }; SFX.pistaljka();
          const i = S.inv.findIndex(s => s && s.t === 'pecaljka'); if (i >= 0) S.sel = i;
          openDialog([say('pera', 'Počinje... SAD! Stani na kej okrenut ka vodi i pecaj (SPACE). Ribu posle prodaj meni!')]);
        } },
        { t: 'SAMO PRODAJEM RIBU', fn: () => stariTalk(n) },
        { t: 'NE SAD', fn: null }] })]);
      return;
    }
  }
  stariTalk(n);
};
function krajTakmicenja() {
  const ja = takm.poeni; takm = null; SFX.pistaljka();
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const lista = [['ČIKA PERA', r(4, 10)], ['RIBOLOVAC JOVA', r(3, 9)], ['BABA ROSA', r(2, 8)], [S.name || 'TI', ja, true]];
  lista.sort((a, b) => b[1] - a[1] || (a[2] ? -1 : b[2] ? 1 : 0));
  const mesto = lista.findIndex(x => x[2]), nag = TAKM_NAGRADE[mesto];
  if (nag) dodajPare(nag);
  if (mesto === 0) posle().pehari = (posle().pehari || 0) + 1;
  SFX[mesto === 0 ? 'quest' : 'select'](); save();
  openDialog([say('pera', 'KRAJ TAKMIČENJA! ' + lista.map((x, i) => (i + 1) + '. ' + x[0] + ' (' + x[1] + ')').join(', ') + '.'),
    say('pera', mesto === 0 ? 'POBEDNIK SI! Evo ti ' + nag + ' dinara i pehar. Pehara imaš: ' + posle().pehari + '!' : nag ? (mesto + 1) + '. mesto, nije loše! Evo ti ' + nag + ' dinara.' : 'Poslednji? Ništa, riba nije grizla. Sledeće takmičenje je za tri dana!')]);
}

// =====================================================================
//  ZADACI U DNEVNIKU, STRELICA, OZNAKE
// =====================================================================
const stariSpisak = spisakZadataka;
spisakZadataka = function () {
  const L = stariSpisak(), p = posle();
  if (p.dzep === 0 && brojPomoci() >= 3) L.push({ id: 'dzep', ime: 'POLICIJA TRAŽI POMOĆ', stanje: 'aktivan', opis: 'INSPEKTORKA MILENA IMA POSAO ZA TEBE. POLICIJSKA STANICA JE U RIBARSKOJ ULICI, PREKO REKE (VIDI MAPU, M).' });
  if (p.dzep === 1) L.push({ id: 'dzep', ime: 'DŽEPAROŠ NA PIJACI', stanje: 'aktivan', opis: p.dzepUhvacen ? 'DŽEPAROŠ JE UHVAĆEN. JAVI SE INSPEKTORKI MILENI U POLICIJSKOJ STANICI.' : 'DŽEPAROŠ JE NA PIJACI (6-15H). KAD TE PRIMETI BEŽI: JURI GA (SHIFT), A KAD SE UMORI, UHVATI GA (E).' });
  if (p.sef === 1 || (p.sef === 0 && p.sefVest)) L.push({ id: 'sef', ime: 'ŠEF BANDE SE VRATIO', stanje: 'aktivan', opis: p.sef === 0 ? 'ŠEF BANDE JE POBEGAO. JAVI SE INSPEKTORKI MILENI U POLICIJSKOJ STANICI (RIBARSKA ULICA).' : p.sefPao ? 'ŠEF JE SAVLADAN. JAVI SE MILENI U POLICIJSKOJ STANICI PO NAGRADU.' : 'ŠEF SE KRIJE U STAROM MAGACINU U RIBARSKOJ ULICI. JAČI JE NEGO PRE. PONESI HRANU!' });
  const d = dnevniSpisak();
  if (d) L.push({ id: 'dnevni', ime: 'DNEVNI ZADACI (OGLASNA TABLA)', stanje: 'aktivan', opis: d.l.map(z => (z.ok ? 'GOTOVO: ' : '') + DNEVNI[z.id].txt).join(', ') + '.' });
  if (S.flags.more && S.q.pera === 2) L.push({ id: 'takm', ime: 'TAKMIČENJE U PECANJU', stanje: 'aktivan', opis: danasTakmicenje() && posle().takmDan !== S.dan ? 'DANAS JE TAKMIČENJE! PRIJAVI SE KOD ČIKA PERE NA KEJU (DO 13H).' : 'SVAKI TREĆI DAN OD 8 DO 13H NA KEJU KOD ČIKA PERE. SLEDEĆE: DAN ' + sledeceTakmicenje() + '.' });
  return L;
};
const stariRedovi = redoviZadataka;
redoviZadataka = function () {
  const r = stariRedovi();
  if (SV.id === 'aerodrom') return r;
  const p = posle(), d = dnevniSpisak(), dodaj = s => { if (r.length < 6) r.push(s); };
  if (takm) dodaj('PECAJ NA TAKMIČENJU!');
  if (p.dzep === 0 && brojPomoci() === ZADACI.length) dodaj('IDI U POLICIJSKU STANICU');
  if (p.dzep === 1) dodaj(p.dzepUhvacen ? 'IDI U POLICIJSKU STANICU' : 'UHVATI DŽEPAROŠA NA PIJACI');
  if (p.sef === 1) dodaj(p.sefPao ? 'IDI U POLICIJSKU STANICU' : 'UHVATI ŠEFA (STARI MAGACIN)');
  else if (p.sef === 0 && p.sefVest) dodaj('IDI U POLICIJSKU STANICU');
  if (d) { const n = d.l.filter(z => z.ok).length; if (n < d.l.length) dodaj('DNEVNI ZADACI ' + n + '/' + d.l.length + ' (TABLA)'); }
  return r;
};
const stariZnak = znakLika;
znakLika = function (n) {
  if (n.id === 'pera' && S.q.pera === 2 && danasTakmicenje() && posle().takmDan !== S.dan && !takm) return '!';
  if (n.id === 'marko') return posle().penalDan !== S.dan ? '!' : null;
  return stariZnak(n);
};
function putDo(c) {
  if (c.mapa === SV.id) return c;
  if (SV.id === 'grad') { const v = vrataZaMapu(c.mapa); return { mapa: 'grad', x: v.x, y: v.y - 30 }; }
  const u = ulazZaMapu(SV.id); return { mapa: SV.id, x: u.x, y: u.y - 20 };
}
function posleCilj() {
  const p = posle();
  if (p.sef === 1 && !p.sefPao) return SV.id === 'magacin' ? null : putDo({ mapa: 'magacin', x: 160, y: 120 });
  if ((p.sef === 1 && p.sefPao) || (p.sef === 0 && p.sefVest) || (p.dzep === 1 && p.dzepUhvacen)) return putDo({ mapa: 'policija', x: 76, y: 70 });
  if (p.dzep === 1 && DZEP) return putDo({ mapa: 'grad', x: DZEP.x, y: DZEP.y - 30 });
  if (p.dzep === 0 && brojPomoci() === ZADACI.length) return putDo({ mapa: 'policija', x: 76, y: 70 });
  return null;
}
const stariCilj = ciljZadatka;
ciljZadatka = function () {
  if (SV.id === 'aerodrom') return stariCilj();
  if (S.flags.more || (brojPomoci() === ZADACI.length && posle().sef !== 2) || ['dzep', 'sef'].includes(S.prati)) { const c = posleCilj(); if (c) { ciljNijeTu = null; return c; } }
  return stariCilj() || posleCilj();
};

// ----- razgovor: golman Marko -----
const stariTalkBorba = talkBorba;
talkBorba = function (n) {
  if (n.id !== 'marko') { stariTalkBorba(n); return; }
  openDialog([say('marko', posle().penalDan === S.dan ? 'Opet ti? Ajde, još jednom! Ali nagradu dajem samo jednom dnevno.' : 'Ćao! Ja sam Marko, najbolji golman na drugoj obali. Pet penala: ako daš bar tri gola, dobijaš ' + PENAL_NAGRADA + ' dinara!', { choices: [
    { t: 'ŠUTIRAM!', fn: pocniPenale }, { t: 'NE SAD', fn: () => openDialog([say('marko', 'Važi, ja ću ovde da branim vazduh.')]) }] })]);
};

// =====================================================================
//  MINI IGRE
// =====================================================================
const stariUpdateIgrica = updateIgrica, stariRenderIgrica = renderIgrica;
updateIgrica = function (dt) { if (igrica.tip === 'pikado') updatePikado(dt); else if (igrica.tip === 'penal') updatePenal(dt); else stariUpdateIgrica(dt); };
renderIgrica = function () { if (igrica.tip === 'pikado') renderPikado(); else if (igrica.tip === 'penal') renderPenal(); else stariRenderIgrica(); };
const klikIgra = () => isHit('Space', 'Enter', 'KeyE') || !!input.tap;

// ----- pikado: 3 strelice, nišan pliva po tabli -----
function pocniPikado() { igrica = { tip: 'pikado', t: Math.random() * 5, strele: [], rx: 0, ry: 0, pauza: 0, poruka: '', kraj: 0 }; }
function pikadoPoeni(d) { return d < 4 ? 50 : d < 9 ? 25 : d < 17 ? 15 : d < 25 ? 10 : d < 33 ? 5 : d < 40 ? 2 : 0; }
function updatePikado(dt) {
  const ig = igrica; ig.t += dt;
  if (isHit('Escape')) { igrica = null; return; }
  if (ig.kraj > 0) { ig.kraj -= dt; if (ig.kraj <= 0) { ig.kraj = 0; krajPikada(); } return; }
  if (ig.pauza > 0) { ig.pauza -= dt; if (ig.pauza <= 0) { ig.pauza = 0; if (ig.strele.length >= 3) ig.kraj = 0.6; } return; }
  const k = 1 + ig.strele.length * 0.3;
  ig.rx = Math.sin(ig.t * 1.6 * k) * 30 + Math.sin(ig.t * 3.7) * 5;
  ig.ry = Math.sin(ig.t * 2.1 * k + 1.3) * 26 + Math.cos(ig.t * 4.4) * 4;
  if (klikIgra()) {
    const x = ig.rx + (Math.random() - 0.5) * 3, y = ig.ry + (Math.random() - 0.5) * 3, p = pikadoPoeni(Math.hypot(x, y));
    ig.strele.push({ x, y, p }); ig.pauza = 0.8;
    ig.poruka = p === 50 ? 'CENTAR! 50' : p ? '+' + p : 'PROMAŠAJ!';
    SFX.strelica(); if (p >= 25) SFX.coin(); else if (!p) SFX.fail();
  }
}
function krajPikada() {
  const zbir = igrica.strele.reduce((a, s) => a + s.p, 0), p = posle();
  igrica = null;
  const nag = zbir >= 100 ? 150 : zbir >= 70 ? 60 : 0;
  if (nag) dodajPare(nag);
  const rek = zbir > (p.pikadoRek || 0); if (rek) p.pikadoRek = zbir;
  if (zbir >= 80) dnevniNapredak('pikado');
  save();
  openDialog([say(null, zbir + ' poena!' + (rek ? ' Novi lični rekord!' : ' Rekord ti je ' + p.pikadoRek + '.') + (nag ? ' Kafana ti daje ' + nag + ' dinara!' : ' Za nagradu treba bar 70 poena.') + ' Hoćeš još jednu partiju?', { ime: 'ŠANKER LAZA', look: L_OSOBLJE.sanker })]);
}
function renderPikado() {
  const ig = igrica, cx = Math.round(W / 2), cy = Math.round(H / 2 + 6);
  g.fillStyle = 'rgba(10,8,14,0.8)'; g.fillRect(0, 0, W, H);
  panel(16, 10, W - 32, H - 20, '#3a2a22');
  ctext('PIKADO', W / 2, 16, '#ffd23f', 1, null);
  const zbir = ig.strele.reduce((a, s) => a + s.p, 0);
  glyphs('STRELICA ' + Math.min(ig.strele.length + 1, 3) + '/3', 24, 28, '#ffffff', 1);
  glyphs('POENI: ' + zbir, W - 24 - tw('POENI: ' + zbir), 28, '#ffd23f', 1);
  blob(cx, cy, 44, '#1a1a1e');
  for (const [r, c] of [[40, '#2a2a30'], [33, '#f0e0b0'], [25, '#c8302a'], [17, '#f0e0b0'], [9, '#2a8a3a'], [4, '#d43a3a']]) blob(cx, cy, r, c);
  for (let a = 0; a < 6.28; a += 0.785) for (let d = 5; d < 40; d += 2) R(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1, 1, 'rgba(0,0,0,0.25)');
  for (const s of ig.strele) { const x = Math.round(cx + s.x), y = Math.round(cy + s.y); R(x - 1, y - 1, 3, 3, '#1a1a1e'); R(x, y, 1, 1, '#ffd23f'); R(x + 1, y - 6, 1, 5, '#5a3418'); R(x, y - 8, 3, 3, '#3fa0e0'); }
  if (ig.pauza <= 0 && ig.kraj <= 0 && ig.strele.length < 3) {
    const x = Math.round(cx + ig.rx), y = Math.round(cy + ig.ry);
    for (const [dx, dy, w, h] of [[-8, 0, 5, 1], [4, 0, 5, 1], [0, -8, 1, 5], [0, 4, 1, 5]]) { R(x + dx - 1, y + dy - 1, w + 2, h + 2, '#1a1a1e'); R(x + dx, y + dy, w, h, '#ffffff'); }
    R(x, y, 1, 1, '#ff3a2a');
  }
  if (ig.pauza > 0 && ig.poruka) ctext(ig.poruka, W / 2, cy - 60 > 34 ? cy - 60 : 36, '#ffd23f', 2, '#1a0a0a');
  ctext(input.touch ? 'DODIRNI DA BACIŠ STRELICU' : 'SPACE - BACI STRELICU', W / 2, H - 22, '#e8e0ff', 1, null);
  glyphs('ESC - PREKINI', 22, H - 18, '#8a7a9a', 1);
}

// ----- penali: nišan levo-desno, pa visina, golman se baca -----
const PEN_GX = 90;     // pola širine gola na ekranu
function pocniPenale() { SFX.pistaljka(); igrica = { tip: 'penal', sut: 0, golovi: 0, faza: 'nisani', t: Math.random() * 3, ax: 0, ay: 0, gz: 0, lt: 0, poruka: '', rez: [] }; }
const penZona = ax => ax < -0.34 ? -1 : ax > 0.34 ? 1 : 0;
function updatePenal(dt) {
  const ig = igrica; ig.t += dt;
  if (isHit('Escape')) { igrica = null; return; }
  if (ig.faza === 'nisani') { ig.ax = Math.sin(ig.t * 2.3) * 1.25; if (klikIgra()) { ig.faza = 'visina'; ig.t = 0; SFX.blip(); } }
  else if (ig.faza === 'visina') { ig.ay = 0.5 - Math.cos(ig.t * 3.2) * 0.5; if (klikIgra()) { ig.faza = 'let'; ig.lt = 0; ig.gz = pick([-1, 0, 1]); SFX.sut(); } }
  else if (ig.faza === 'let') {
    ig.lt += dt;
    if (ig.lt >= 0.6) {
      let r;
      if (Math.abs(ig.ax) > 1 || ig.ay > 0.88) { r = 'PROMAŠAJ!'; SFX.fail(); }
      else if (penZona(ig.ax) === ig.gz && ig.ay < 0.78) { r = 'ODBRANA!'; SFX.hit(); }
      else { r = 'GOOOL!'; ig.golovi++; SFX.navijanje(); }
      ig.poruka = r; ig.rez.push(r === 'GOOOL!'); ig.faza = 'rez'; ig.lt = 1.1;
    }
  } else if (ig.faza === 'rez') {
    ig.lt -= dt;
    if (ig.lt <= 0) { ig.sut++; if (ig.sut >= 5) krajPenala(); else { ig.faza = 'nisani'; ig.t = Math.random() * 3; } }
  }
}
function krajPenala() {
  const n = igrica.golovi, p = posle(); igrica = null;
  if (n >= 3) dnevniNapredak('penal');
  const nag = n >= 3 && p.penalDan !== S.dan;
  if (nag) { p.penalDan = S.dan; dodajPare(PENAL_NAGRADA); }
  save();
  openDialog([say('marko', n >= 3 ? n + ' od 5! Kakvi šutevi!' + (nag ? ' Evo ti ' + PENAL_NAGRADA + ' dinara, pošteno.' : ' Ali nagradu si danas već uzeo.') : 'Samo ' + n + ' od 5. Ja sam zid, ha-ha! Probaj opet.')]);
}
function renderPenal() {
  const ig = igrica, top = 52, ground = 136, cx = Math.round(W / 2);
  for (let y = 0; y < H; y += 12) R(0, y, W, 12, (y / 12) % 2 ? '#4aa03e' : '#55ad46');
  R(0, 0, W, 30, '#8fd0f0'); R(0, 26, W, 4, '#3a7a2e');
  for (let i = 0; i < 40; i++) R((i * 37) % W, 18 + (i * 7) % 8, 3, 6, ['#d43a3a', '#2f64d6', '#f0c030', '#f4f4f4'][i % 4]);   // publika
  R(cx - PEN_GX - 30, ground, (PEN_GX + 30) * 2, 1, '#f4f4f4');
  for (let x = cx - PEN_GX; x <= cx + PEN_GX; x += 8) R(x, top, 1, ground - top, 'rgba(255,255,255,0.3)');
  for (let y = top; y <= ground; y += 8) R(cx - PEN_GX, y, PEN_GX * 2, 1, 'rgba(255,255,255,0.3)');
  R(cx - PEN_GX - 3, top - 3, PEN_GX * 2 + 6, 3, '#f4f4f4'); R(cx - PEN_GX - 3, top, 3, ground - top, '#f4f4f4'); R(cx + PEN_GX, top, 3, ground - top, '#f4f4f4');
  // golman
  let kx = cx + Math.sin(T * 2) * 6, ky = ground + 6;
  if (ig.faza === 'let' || ig.faza === 'rez') { const k = Math.min(1, (ig.faza === 'let' ? ig.lt : 0.6) / 0.35); kx = cx + ig.gz * 60 * k; ky = ground + 6 - (ig.gz ? 8 * k : 0); }
  chibi(Math.round(kx), Math.round(ky), LOOK.marko, 'down', 0, 2);
  // lopta
  const bx0 = cx, by0 = H - 26, tx = cx + ig.ax * PEN_GX, ty = ground - ig.ay * (ground - top + 10);
  let bx = bx0, by = by0, br = 6;
  if (ig.faza === 'let') { const k = Math.min(1, ig.lt / 0.6); bx = bx0 + (tx - bx0) * k; by = by0 + (ty - by0) * k - Math.sin(k * Math.PI) * 14; br = 6 - 3 * k; }
  else if (ig.faza === 'rez') { bx = tx; by = ty; br = 3; }
  blob(Math.round(bx), Math.round(by), Math.round(br) + 1, '#1a1a1e'); blob(Math.round(bx), Math.round(by), Math.round(br), '#ffffff'); R(Math.round(bx) - 1, Math.round(by) - 1, 2, 2, '#1a1a1e');
  // nišan
  if (ig.faza === 'nisani') { const x = Math.round(cx + ig.ax * PEN_GX); for (let y = top - 6; y < ground; y += 4) R(x, y, 1, 2, '#ffd23f'); glyphs('V', x - 2, top - 14, '#ffd23f', 1); }
  if (ig.faza === 'visina') { const x = Math.round(tx), y = Math.round(ty); for (let k = top - 6; k < ground; k += 4) R(x, k, 1, 2, 'rgba(255,210,63,0.5)'); R(x - 8, y, 17, 1, '#ffd23f'); R(x - 1, y - 1, 3, 3, '#ff3a2a'); }
  // tabla
  panel(4, 4, 104, 22, '#2e2838');
  glyphs('ŠUT ' + Math.min(ig.sut + 1, 5) + '/5   GOLOVI: ' + ig.golovi, 9, 9, '#ffffff', 1);
  ig.rez.forEach((ok, i) => R(9 + i * 8, 18, 5, 4, ok ? '#3fbf4a' : '#d43a3a'));
  if (ig.faza === 'rez') ctext(ig.poruka, W / 2, 70, ig.poruka === 'GOOOL!' ? '#7fe08a' : '#ff8a7a', 2, '#1a0a0a');
  ctext(ig.faza === 'nisani' ? (input.touch ? 'DODIRNI: GDE ŠUTIRAŠ' : 'SPACE: IZABERI STRANU') : ig.faza === 'visina' ? (input.touch ? 'DODIRNI: VISINA ŠUTA' : 'SPACE: IZABERI VISINU (VISOKO = GOLMAN NE DOHVATI)') : '', W / 2, H - 12, '#ffffff', 1, '#1a0a0a');
}

// =====================================================================
//  CRTEŽI
// =====================================================================
function terenArt(t) {
  const w = t.x1 - t.x0, h = t.y1 - t.y0;
  for (let x = t.x0; x < t.x1; x += 32) R(x, t.y0, 16, h, 'rgba(0,0,0,0.06)');
  const L = (x, y, w2, h2) => R(x, y, w2, h2, '#f4f4f4');
  L(t.x0, t.y0, w, 1); L(t.x0, t.y1 - 1, w, 1); L(t.x0, t.y0, 1, h); L(t.x1 - 1, t.y0, 1, h);
  L(t.x0 + w / 2, t.y0, 1, h);
  for (let a = 0; a < 6.28; a += 0.08) R(t.x0 + w / 2 + Math.cos(a) * 18, t.y0 + h / 2 + Math.sin(a) * 18, 1, 1, '#f4f4f4');
  for (const [x, s] of [[t.x0, 1], [t.x1 - 1, -1]]) { const y0 = t.y0 + h / 2 - 30; L(Math.min(x, x + s * 40), y0, 40, 1); L(Math.min(x, x + s * 40), y0 + 60, 40, 1); L(x + s * 40, y0, 1, 61); R(x + s * 28 - 1, t.y0 + h / 2 - 1, 2, 2, '#f4f4f4'); }
}
function golArt(desni) {
  R(0, 4, 14, 44, '#d8d8e0'); for (let y = 6; y < 46; y += 4) R(1, y, 12, 1, 'rgba(255,255,255,0.6)'); for (let x = 1; x < 13; x += 4) R(x, 5, 1, 42, 'rgba(255,255,255,0.6)');
  R(desni ? 0 : 11, 4, 3, 44, '#ffffff'); R(0, 4, 14, 2, '#ffffff'); R(0, 46, 14, 2, '#ffffff');
}
function tablaArt() {
  R(4, 14, 3, 26, '#3a2418'); R(27, 14, 3, 26, '#3a2418');
  R(0, 0, 34, 24, '#2a1a10'); R(1, 1, 32, 22, '#8a5a30'); R(2, 2, 30, 20, '#b07a4a');
  for (const [x, y, c] of [[4, 4, '#f4f4f4'], [14, 3, '#f8f0a0'], [24, 5, '#f4f4f4'], [6, 13, '#f8d0d0'], [18, 12, '#f4f4f4']]) { R(x, y, 8, 8, c); R(x + 1, y + 2, 6, 1, '#8a8a96'); R(x + 1, y + 4, 4, 1, '#8a8a96'); R(x + 3, y, 2, 1, '#d43a3a'); }
}
function celijaArt() {
  R(0, 0, 84, 56, 'rgba(0,0,0,0)');
  R(4, 26, 34, 8, '#5a4a3a'); R(4, 34, 3, 6, '#3a2a1a'); R(35, 34, 3, 6, '#3a2a1a');      // ležaj
  R(0, 2, 84, 3, '#3a3a44'); R(0, 52, 84, 3, '#3a3a44');
  for (let x = 0; x < 84; x += 6) { R(x, 2, 2, 53, '#2a2a30'); R(x, 2, 1, 53, '#9a9aa6'); }
  R(56, 26, 6, 5, '#d8b020');                                                               // brava
}
function poternicaArt(x, y) {
  R(x, y, 26, 24, '#e8dcc0'); R(x, y, 26, 1, '#c8b890');
  glyphs('TRAŽI', x + 3, y + 2, '#c8302a', 1);
  R(x + 8, y + 9, 10, 10, '#c8a070'); R(x + 9, y + 9, 8, 3, '#3a2a1a'); R(x + 10, y + 13, 2, 1, '#1a1a1a'); R(x + 14, y + 13, 2, 1, '#1a1a1a'); R(x + 10, y + 16, 6, 1, '#3a2a1a');
}
function sandukArt(k) {
  const h = 14 + k * 12;
  for (let i = 0; i < k; i++) {
    const y = h - 12 * (i + 1) - 2;
    R(1, y, 24, 13, '#3a2410'); R(2, y + 1, 22, 11, '#a8783e'); R(2, y + 1, 22, 2, '#c8985a');
    R(2, y + 6, 22, 1, '#7a5028'); R(12, y + 1, 1, 11, '#7a5028');
  }
}
function pikadoMaliArt() {
  R(1, 1, 26, 26, '#2a1a10'); blob(14, 14, 11, '#1a1a1e'); blob(14, 14, 9, '#f0e0b0'); blob(14, 14, 6, '#c8302a'); blob(14, 14, 3, '#2a8a3a'); R(14, 14, 1, 1, '#d43a3a');
  R(20, 8, 1, 4, '#3fa0e0'); R(8, 17, 1, 4, '#3fa0e0');
}

// =====================================================================
//  PROBNA SCENA: samo poslednji zadatak (index.html?scena=policija)
//  poseban save, prava igra se ne dira (ime i izgled se samo čitaju)
// =====================================================================
function pocniScenuPolicija() {
  let pravi = null;
  try { pravi = JSON.parse(localStorage.getItem(PRAVI_SAVE)); } catch (e) { pravi = null; }
  startGame(true, pravi && pravi.lik ? { ime: pravi.name, lik: pravi.lik } : null);
  showControls = false; dialog = null;
  for (const id of ZADACI) S.q[id] = id === 'ljubica' ? 3 : 2;
  Object.assign(S.flags, { svinjaPobegla: true, svinjaPala: true, bankaCista: true, more: false });
  S.dozvola = true; S.karta = true; S.money = 600; S.dan = 4; S.time = 8 * 60;
  S.posle = { dzep: 2, sef: 0 };
  S.zuca = !!(pravi && pravi.zuca);
  S.inv = new Array(BROJ_SLOTOVA).fill(null);
  [['pendrek', 1], ['hrast', 1], ['pita', 4], ['sok', 2]].forEach(([t, n], i) => S.inv[i] = { t, n });
  S.equip = { glava: 'kaciga', telo: 'prsluk', noge: 'cizme' };
  S.sel = 0; S.hp = MAX_HP; S.en = MAX_EN;
  const m = MESTA.policija; SV = MAPE.grad; player.x = m.x; player.y = m.y + 28; player.dir = 'up';
  napraviLikove(); updateCam(0, true); S.prati = null;
  openDialog([
    say(null, 'PROBNA SCENA: svima u gradu si pomogao, uhvatio si džeparoša, imaš vozački i kartu. Ovo je poseban save, tvoja prava igra se ne dira.'),
    say(null, 'Ostao je poslednji zadatak: šef bande je pobegao! Policija je odmah ispred tebe. Javi se inspektorki Mileni, sredi šefa u starom magacinu, pa kod Vesne i na more!'),
  ]);
  save();
}