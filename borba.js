'use strict';
// =====================================================================
//  BORBA: neprijatelji (lopovi, Šone), divlja svinja,
//  dvoboj štapovima na trgu i pljačka banke
// =====================================================================

// ----- podešavanja (slobodno menjaj) -----
const SVINJA = { hp: 90, udarac: 10, juris: 165, beg: 82, primeti: 110 };
const PARK = { x: 40, y: 400, w: 240, h: 470 };        // gde svinja luta
const ARENA = { x: 736, y: 832, r: 62 };               // krug za dvoboj, na trgu ispod fontane
const SONE = { hp: 70, dmg: 10, brz: 58, wind: 0.45, pauza: 1.0, kombo: 0.25, izdrz: 3 };
const LOPOV = { hairStyle: 'short', hair: '#1a1a1a', hat: 'cap', hatC: '#1a1a1e', shirt: '#2a2a30', pants: '#1a1a22', shoes: '#0d0d10' };
const SEF_BANDE = { hairStyle: 'bald', hair: '#2a1a10', mustache: true, mustacheC: '#1a1a1a', shirt: '#5a1a1a', vest: '#1a1a1e', pants: '#1a1a22', shoes: '#0d0d10' };
// talasi lopova u banci: [x, y, hp, šteta, ...]
const TALASI = [
  [{ x: 110, y: 130, hp: 30, dmg: 8 }, { x: 180, y: 130, hp: 30, dmg: 8 }],
  [{ x: 40, y: 110, hp: 34, dmg: 9 }, { x: 250, y: 110, hp: 34, dmg: 9 }, { x: 144, y: 92, hp: 34, dmg: 9 }],
  [{ x: 144, y: 74, hp: 140, dmg: 13, sef: true }],
];

let NEPR = [], dvoboj = null, banka = null;

function noviBorac(o) {
  return Object.assign({ kind: 'covek', x: 0, y: 0, dir: 'down', step: 0, stepT: 0, cw: 9, ch: 5, hp: 30, dmg: 6, brz: 48, domet: 17, wind: 0.45, pauza: 1,
    cd: 0.8, st: 'idle', flash: 0, kx: 0, ky: 0, atkT: 0, t: 0, tm: 0, mapa: 'grad', izdrz: 1, udaraca: 0, ziv: true, aggro: 150, ruka: null,
    ug: Math.random() * 6.28, face: 1, moving: false }, o, { max: o.hp || 30 });
}
function novaSvinja() { return noviBorac({ kind: 'svinja', id: 'svinja', x: PARK.x + 60, y: PARK.y + 80, hp: SVINJA.hp, dmg: SVINJA.udarac, cw: 16, ch: 6, st: 'luta', wait: 0, tx: 0, ty: 0, naPad: svinjaPala }); }

// =====================================================================
//  AŽURIRANJE
// =====================================================================
function updateBorba(dt) {
  // divlja svinja pobegne iz šume drugog dana
  if (S.dan >= 2 && !S.flags.svinjaPobegla) { S.flags.svinjaPobegla = true; toast('VESTI: DIVLJA SVINJA JE POBEGLA IZ ŠUME U GRADSKI PARK!', '#ffb070'); }
  if (S.flags.svinjaPobegla && S.q.svinja < 2 && !NEPR.some(e => e.kind === 'svinja')) {
    const s = novaSvinja(); if (S.flags.svinjaPala) { s.ziv = false; s.hp = 0; } NEPR.push(s);
  }
  if (SV.id === 'banka' && S.q.banka === 1 && !S.flags.bankaCista && !banka) { banka = { talas: -1, pauza: 0.6 }; }
  if (banka && SV.id === 'banka') updateBanka(dt);
  const mirno = dialog || igrica || prelaz > 0;
  for (const e of NEPR) {
    if (e.mapa !== SV.id) continue;
    e.t += dt; e.flash = Math.max(0, e.flash - dt); e.atkT = Math.max(0, e.atkT - dt);
    if (!e.ziv) { e.moving = false; e.step = 0; continue; }
    moveEnt(e, e.kx * dt, e.ky * dt);
    e.kx -= e.kx * Math.min(1, dt * 9); e.ky -= e.ky * Math.min(1, dt * 9);
    if (mirno) { e.step = 0; e.moving = false; continue; }
    if (e.kind === 'svinja') updateSvinja(e, dt); else updateCovek(e, dt);
    if (dvoboj) uKrugu(e);
  }
  if (dvoboj) updateDvoboj(dt);
}

function updateCovek(e, dt) {
  e.cd -= dt;
  const d = dist(e.x, e.y, player.x, player.y);
  e.moving = false;
  if (e.st === 'idle') { e.step = 0; if (d < e.aggro) { e.st = 'chase'; if (e.povik) efekti.push({ t: 'tekst', x: e.x, y: e.y - 34, s: e.povik, life: 1.4 }); } return; }
  if (e.st === 'udaren') { e.tm -= dt; e.step = 0; if (e.tm <= 0) e.st = 'chase'; return; }
  if (e.st === 'wind') {
    e.tm -= dt; e.dir = dirFrom(player.x - e.x, player.y - e.y); e.step = 0;
    if (e.tm <= 0) {
      e.atkT = 0.2; SFX.swing();
      if (dist(e.x, e.y, player.x, player.y) < e.domet + 9) povrediIgraca(e.dmg, e);
      if (e.kombo && !e.uKombu && Math.random() < e.kombo) { e.uKombu = true; e.st = 'wind'; e.tm = 0.22; return; }   // odmah još jedan udarac
      e.uKombu = false; e.st = 'chase'; e.cd = e.pauza * (0.7 + Math.random() * 0.6);
    }
    return;
  }
  // prilazi igraču, svaki sa svoje strane, pa zamahne
  if (d < e.domet + 3) {
    e.step = 0; e.dir = dirFrom(player.x - e.x, player.y - e.y);
    if (e.cd <= 0) { e.st = 'wind'; e.tm = e.wind; }
    return;
  }
  if (Math.random() < dt * 0.4) e.ug += (Math.random() - 0.5) * 2;
  const tx = player.x + Math.cos(e.ug) * (d > 50 ? 0 : e.domet * 0.8), ty = player.y + Math.sin(e.ug) * (d > 50 ? 0 : e.domet * 0.5);
  walkTo(e, tx, ty, e.brz, dt); e.moving = true;
  e.dir = dirFrom(player.x - e.x, player.y - e.y);
}

function updateSvinja(e, dt) {
  const d = dist(e.x, e.y, player.x, player.y);
  e.cd -= dt; e.moving = false;
  if (e.st === 'luta') {
    e.wait -= dt;
    const vanParka = e.x < PARK.x || e.x > PARK.x + PARK.w || e.y < PARK.y || e.y > PARK.y + PARK.h;
    if (e.wait <= 0 || vanParka) { e.tx = PARK.x + Math.random() * PARK.w; e.ty = PARK.y + Math.random() * PARK.h; e.wait = 3 + Math.random() * 3; }
    if (!walkTo(e, e.tx, e.ty, vanParka ? 60 : 22, dt)) { e.moving = true; e.face = e.tx < e.x ? -1 : 1; } else e.wait = Math.min(e.wait, 1);
    if (d < SVINJA.primeti && e.cd <= 0 && !dvoboj) { e.st = 'frk'; e.tm = 0.7; SFX.honk(); efekti.push({ t: 'tekst', x: e.x, y: e.y - 26, s: 'FRKK!', life: 0.9 }); }
  } else if (e.st === 'frk') {                 // kopa nogom, pa jurne
    e.tm -= dt; e.face = player.x < e.x ? -1 : 1;
    if (e.tm <= 0) { const a = Math.atan2(player.y - e.y, player.x - e.x); e.vx = Math.cos(a) * SVINJA.juris; e.vy = Math.sin(a) * SVINJA.juris; e.st = 'juris'; e.tm = 0.8; e.pogodila = false; }
  } else if (e.st === 'juris') {
    e.tm -= dt; e.moving = true;
    const ox = e.x, oy = e.y; moveEnt(e, e.vx * dt, e.vy * dt); e.face = e.vx < 0 ? -1 : 1;
    if (!e.pogodila && dist(e.x, e.y, player.x, player.y) < 17) { e.pogodila = true; povrediIgraca(e.dmg, e); }
    if (e.tm <= 0 || (Math.abs(e.x - ox) + Math.abs(e.y - oy) < 0.5)) { e.st = 'umorna'; e.tm = 1.5; efekti.push({ t: 'tekst', x: e.x, y: e.y - 26, s: 'UMORNA!', life: 1 }); }
  } else if (e.st === 'umorna') {
    e.tm -= dt;
    if (e.tm <= 0) { e.st = 'bezi'; e.tm = 2.6; }
  } else if (e.st === 'bezi') {                // beži, a ti je juri
    e.tm -= dt;
    const tx = clamp(e.x + (e.x - player.x) / (d || 1) * 60, PARK.x, PARK.x + PARK.w), ty = clamp(e.y + (e.y - player.y) / (d || 1) * 60, PARK.y, PARK.y + PARK.h);
    if (!walkTo(e, tx, ty, SVINJA.beg, dt)) { e.moving = true; e.face = tx < e.x ? -1 : 1; }
    if (e.tm <= 0) { e.st = 'luta'; e.cd = 1.4; e.wait = 0; }
  }
}

function udariNeprijatelja(e, dmg, ax, ay) {
  if (!e.ziv) return;
  let k = dmg;
  if (e.kind === 'svinja' && e.st === 'umorna') k = Math.round(dmg * 1.5);
  e.hp -= k; e.flash = 0.15; e.udaraca++;
  const odb = e.sef ? 50 : e.kind === 'svinja' ? 70 : e.izdrz > 1 ? 80 : 150;
  e.kx = ax * odb; e.ky = ay * odb;
  efekti.push({ t: 'broj', x: e.x, y: e.y - 34, s: '-' + k, c: k > dmg ? '#ffd23f' : '#ffffff', life: 0.8 });
  SFX.hit();
  if (e.st === 'idle') e.st = 'chase';
  if (e.kind === 'svinja' && e.st === 'luta') { e.st = 'frk'; e.tm = 0.5; }
  // šef ne prekida zamah kad ga udariš
  if (e.kind === 'covek' && e.udaraca % e.izdrz === 0 && e.st !== 'udaren' && !(e.sef && e.st === 'wind')) { e.st = 'udaren'; e.tm = 0.3; }
  if (e.hp <= 0) {
    e.hp = 0; e.ziv = false; e.st = 'pao'; SFX.catch();
    efekti.push({ t: 'tekst', x: e.x, y: e.y - 30, s: e.kind === 'svinja' ? 'KVIIIK!' : pick(['AUUU!', 'DOSTA, DOSTA!', 'PREDAJEM SE!']), life: 1.4 });
    if (e.naPad) e.naPad(e);
  }
}
// svi neprijatelji na mapi koje udarac stiže
function udarNaNeprijatelje(pogodi, w, ax, ay) {
  for (const e of NEPR) if (e.mapa === SV.id && e.ziv && pogodi(e.x, e.y)) udariNeprijatelja(e, w.dmg, ax, ay);
}

// =====================================================================
//  DIVLJA SVINJA (šumar Mitar)
// =====================================================================
function svinjaPala() {
  S.flags.svinjaPala = true; save();
  toast('SVINJA JE SAVLADANA! JAVI SE ŠUMARU MITRU.', '#7fe08a');
}

// =====================================================================
//  DVOBOJ ŠTAPOVIMA NA TRGU (Šone)
// =====================================================================
function pocniDvoboj() {
  dvoboj = { publika: [], lazni: [], navijT: 1, izlazT: 0 };
  if (S.naBiciklu) { S.naBiciklu = false; S.biciklPoz = { mapa: 'grad', x: player.x, y: player.y }; }
  prelaz = 0.8; fishing = null;
  player.x = ARENA.x - 34; player.y = ARENA.y; player.dir = 'right';
  const e = noviBorac({ id: 'sone', look: LOOK.sone, x: ARENA.x + 34, y: ARENA.y, hp: SONE.hp, dmg: SONE.dmg, brz: SONE.brz, wind: SONE.wind, pauza: SONE.pauza, kombo: SONE.kombo, izdrz: SONE.izdrz, domet: 19, ruka: 'stap', aggro: 999, st: 'chase', cd: 1.2 });
  e.naPad = () => krajDvoboja(true);
  NEPR.push(e);
  // publika: ko je u gradu dođe da gleda, ostalo su prolaznici
  const ljudi = NPCS.filter(n => n.vidljiv && n.mapa === 'grad' && !n.prodavac && n.id !== 'sone' && !(DECA_SKRIVENA.includes(n.id) && S.q.deca === 1 && !S.nadjena.includes(n.id)));
  let i = 0;
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2, px = Math.round(ARENA.x + Math.cos(a) * (ARENA.r + 24)), py = Math.round(ARENA.y + Math.sin(a) * (ARENA.r + 16));
    if (py < 770) continue;                                    // tu je fontana
    const n = ljudi[i++];
    if (n) { n.x = px; n.y = py; dvoboj.publika.push(n); }
    else dvoboj.lazni.push({ x: px, y: py, look: PROLAZNICI[k % PROLAZNICI.length], dir: dirFrom(ARENA.x - px, ARENA.y - py), skok: Math.random() * 6 });
  }
  toast('DVOBOJ ŠTAPOVIMA! CEO GRAD JE DOŠAO DA GLEDA.', '#ffe07a'); SFX.quest();
}
function uKrugu(e) {
  const d = dist(e.x, e.y, ARENA.x, ARENA.y);
  if (d > ARENA.r) { e.x = ARENA.x + (e.x - ARENA.x) / d * ARENA.r; e.y = ARENA.y + (e.y - ARENA.y) / d * ARENA.r; }
}
function updateDvoboj(dt) {
  const d = dist(player.x, player.y, ARENA.x, ARENA.y);
  dvoboj.izlazT -= dt;
  if (d > ARENA.r) {
    player.x = ARENA.x + (player.x - ARENA.x) / d * ARENA.r; player.y = ARENA.y + (player.y - ARENA.y) / d * ARENA.r;
    if (dvoboj.izlazT <= 0) { dvoboj.izlazT = 2.5; toast('NEMA BEŽANJA! OSTANI U KRUGU.', '#ffb070'); }
  }
  dvoboj.navijT -= dt;
  if (dvoboj.navijT <= 0) {
    dvoboj.navijT = 0.7 + Math.random() * 1.2;
    const sve = dvoboj.publika.concat(dvoboj.lazni), n = pick(sve);
    if (n) efekti.push({ t: 'tekst', x: n.x, y: n.y - 32, s: pick(['AJMOOO!', 'UUUU!', 'BRAVO!', 'DAJ, DAJ!', 'ŠONE, ŠONE!', 'MOŽEŠ TI TO!', 'OPA!']), life: 1.1 });
  }
}
function krajDvoboja(pobeda) {
  const e = NEPR.find(e => e.id === 'sone');
  NEPR = NEPR.filter(x => x !== e);
  for (const n of dvoboj.publika) n.kljuc = '';                 // svi se vraćaju svojim poslom
  dvoboj = null;
  if (pobeda) openDialog([
    say('sone', 'Dosta, dosta! Predajem se! Ruka ti je ko u kovača.'),
    say('sone', 'Evo ti moj hrastov štap, pošteno si ga zaradio. A i publika ti je nabacala para!', { fn: () => { S.q.dvoboj = 2; dajPredmet('hrast'); dodajPare(300); questGotov('POBEDIO SI ŠONETA U DVOBOJU'); } }),
  ]);
  else { S.hp = 25; openDialog([say('sone', 'Ha! Na zemlji si! Vrati se kad ojačaš, ja sam na trgu svaki dan.')]); }
}

// =====================================================================
//  PLJAČKA BANKE (baka Desa) - najteža misija
// =====================================================================
function updateBanka(dt) {
  if (NEPR.some(e => e.mapa === 'banka' && e.ziv)) return;
  banka.pauza -= dt;
  if (banka.pauza > 0 || dialog) return;
  banka.talas++;
  if (banka.talas >= TALASI.length) {           // svi su savladani
    banka = null; S.flags.bankaCista = true; save();
    NEPR = NEPR.filter(e => e.mapa !== 'banka');
    SFX.quest();
    openDialog([say(null, 'Lopovi su savladani i vezani! Napolju se čuje sirena, stiže policija. Izađi i javi se baki Desi.')]);
    return;
  }
  for (const o of TALASI[banka.talas]) {
    const e = noviBorac({ mapa: 'banka', x: o.x, y: o.y, hp: o.hp, dmg: o.dmg, maska: !o.sef, look: o.sef ? SEF_BANDE : LOPOV, ruka: o.sef ? 'stap' : null,
      brz: o.sef ? 46 : 52, wind: o.sef ? 0.55 : 0.45, pauza: o.sef ? 1.1 : 1, izdrz: o.sef ? 3 : o.izdrz || 1, kombo: o.sef ? 0.25 : 0, sef: !!o.sef, domet: o.sef ? 20 : 17, aggro: 999, st: 'chase', cd: 1 + Math.random() });
    NEPR.push(e);
  }
  banka.pauza = 1.2;
  if (banka.talas === 0) openDialog([say(null, 'LOPOV: Ej, ko si sad ti?! Momci, sredite klinca!')]);
  else if (banka.talas === 1) { toast('IZA ŠALTERA IZLAZE JOŠ TROJICA!', '#ff9a7a'); SFX.hurt(); }
  else openDialog([say(null, 'ŠEF BANDE: Ko mi to dira momke?! E sad si nastradao! (Šef je jak: udara jako i ne zaustavlja ga svaki udarac.)')]);
}

// =====================================================================
//  PORAZ, NESVESTICA I CRTANJE
// =====================================================================
// vraća true ako je poraz rešen (dvoboj), inače igrač pada u nesvest
function borbaPoraz() {
  if (dvoboj) { krajDvoboja(false); return true; }
  return false;
}
// posle nesvestice: banka kreće ispočetka, svinja se odmori
function resetBorbe() {
  NEPR = NEPR.filter(e => e.mapa !== 'banka');
  banka = null;
  for (const e of NEPR) if (e.kind === 'svinja' && e.ziv) { e.hp = e.max; e.st = 'luta'; e.x = PARK.x + 60; e.y = PARK.y + 80; }
}

function neprijateljiZaCrtanje(list, u) {
  for (const e of NEPR) {
    if (e.mapa !== SV.id || !u(e.x, e.y)) continue;
    if (e.kind === 'svinja') { list.push({ y: e.y, f: () => { svinjaArt(e); trakaZivota(e, 28); } }); continue; }
    list.push({ y: e.y, f: () => crtajBorca(e) });
  }
  if (dvoboj && SV.id === 'grad') {
    list.push({ y: ARENA.y - ARENA.r - 30, f: () => { g.globalAlpha = 0.35; for (let a = 0; a < 6.28; a += 0.12) R(ARENA.x + Math.cos(a) * ARENA.r - 1, ARENA.y + Math.sin(a) * ARENA.r * 0.9 - 1, 3, 2, '#ffffff'); g.globalAlpha = 1; } });
    for (const p of dvoboj.lazni) list.push({ y: p.y, f: () => chibi(p.x, p.y - Math.max(0, Math.sin(T * 6 + p.skok) * 2), p.look, p.dir, 0, 1) });
  }
}
function crtajBorca(e) {
  if (!e.ziv) {
    // leži na podu, iznad glave zvezdice
    g.save(); g.translate(Math.round(e.x), Math.round(e.y)); g.rotate(-Math.PI / 2); chibi(0, 0, e.look, 'down', 0, 1, { noShadow: true }); g.restore();
    for (let i = 0; i < 3; i++) { const a = T * 4 + i * 2.1; R(e.x - 14 + Math.cos(a) * 6, e.y - 10 + Math.sin(a) * 2, 2, 2, '#ffd23f'); }
    return;
  }
  const izg = e.flash > 0 ? Object.assign({}, e.look, { shirt: '#ffffff', pants: '#ffffff' }) : e.look;
  chibi(e.x, e.y, izg, e.dir, e.moving ? e.step : 0, 1, { item: e.ruka, attack: e.atkT > 0 || e.st === 'wind' && e.tm < 0.12 });
  if (e.maska) maskaArt(e.x, e.y, e.dir);
  if (e.st === 'wind') { const y = Math.round(e.y - 42); R(e.x - 3, y, 7, 10, '#1a0a0a'); R(e.x - 2, y + 1, 5, 8, '#ff5a3a'); R(e.x, y + 2, 1, 4, '#fff'); R(e.x, y + 7, 1, 1, '#fff'); }
  trakaZivota(e, 36);
}
function trakaZivota(e, h) {
  if (!e.ziv || (e.hp >= e.max && !dvoboj && !e.sef)) return;
  const w = e.sef || e.kind === 'svinja' ? 30 : 20, x = Math.round(e.x - w / 2), y = Math.round(e.y - h - 6);
  R(x - 1, y - 1, w + 2, 4, '#1a0a0a'); R(x, y, w, 2, '#4a1a1a'); R(x, y, Math.round(w * e.hp / e.max), 2, e.sef ? '#ff8a2a' : '#e8443a');
}

// =====================================================================
//  RAZGOVORI: šumar Mitar, Šone, baka Desa
// =====================================================================
function talkBorba(n) {
  const q = S.q;
  if (n.id === 'sumar') {
    const nagrada = () => openDialog([
      say('sumar', 'Svaka ti čast! Sad ću je lepo vezati i vratiti u šumu, gde joj je mesto.'),
      say('sumar', 'Evo ti moje vile i 300 dinara. Vile su dugačke, dohvatiš ih izdaleka!', { fn: () => {
        q.svinja = 2; NEPR = NEPR.filter(e => e.kind !== 'svinja'); dodajPare(300); dajPredmet('vile'); questGotov('DIVLJA SVINJA JE VRAĆENA U ŠUMU');
      } }),
    ]);
    if (S.flags.svinjaPala) { nagrada(); return; }
    if (q.svinja === 0) openDialog([
      say('sumar', 'Ja sam Mitar, šumar. Divlja svinja mi je pobegla iz šume i sad rije po Gradskom parku. Ljudi se boje da prođu!'),
      say('sumar', 'Kad počne da kopa nogom, jurnuće. Skloni se u stranu! Posle jurnjave se umori, tad je udri. Kad beži, juri je (SHIFT).', { choices: [
        { t: 'SAVLADAĆU JE', fn: () => { q.svinja = 1; questStart('svinja', 'SAVLADAJ DIVLJU SVINJU U PARKU'); } },
        { t: 'NE SAD', fn: () => openDialog([say('sumar', 'Dobro, ali pazi kad prolaziš kroz park.')]) },
      ] }),
    ]);
    else openDialog([say('sumar', pick(['Svinja je još u parku. Kad se umori, udri je jače, tad ne može da se brani!', 'Ne stoj ispred nje kad kopa nogom!', 'Ako te povredi, pojedi nešto pa nastavi.']))]);
  }
  else if (n.id === 'sone') {
    if (q.dvoboj === 2) { openDialog([say('sone', pick(['E, šampione! Niko me nije tako izudarao.', 'Kad hoćeš revanš, znaš gde sam. Šalim se, ne treba mi.', 'Hrastov štap ti dobro stoji.']))]); return; }
    openDialog([
      say('sone', q.dvoboj === 0 ? 'Ej, ti! Čujem da svima pomažeš, junače. Ajde da vidimo koliko si jak. Dvoboj štapovima, ovde na trgu, pred celim gradom!' : 'Opet ti? Ajde, publika jedva čeka!'),
      say('sone', 'Pravila: samo štapovi, ne izlaziš iz kruga. Kad zamahnem, imaš pola sekunde da se pomeriš. Može?', { choices: [
        { t: 'PRIHVATAM!', fn: () => {
          if (!q.dvoboj) { q.dvoboj = 1; questStart('dvoboj', 'POBEDI ŠONETA U DVOBOJU'); }
          if (S.hp < 50) { openDialog([say('sone', 'Jedva stojiš na nogama. Pojedi nešto ili se naspavaj, pa dođi. Ne tučem se sa slabićima!')]); return; }
          pocniDvoboj();
        } },
        { t: 'NE SAD', fn: () => { if (!q.dvoboj) { q.dvoboj = 1; questStart('dvoboj', 'POBEDI ŠONETA U DVOBOJU'); } openDialog([say('sone', 'Ha! Znao sam da se plašiš. Tu sam kad skupiš hrabrost.')]); } },
      ] }),
    ]);
  }
  else if (n.id === 'desa') {
    if (q.banka === 0) openDialog([
      say('desa', 'Sine, pomagaj! U banci su lopovi! Videla sam ih kroz izlog, maske na glavama! A policija kasni...'),
      say('desa', 'Unutra su ljudi! Ti si jedini koji je dovoljno hrabar. Ali pazi, ima ih mnogo, a šef im je ogroman!', { choices: [
        { t: 'ZAUSTAVIĆU IH', fn: () => { q.banka = 1; questStart('banka', 'ZAUSTAVI LOPOVE U BANCI'); openDialog([say('desa', 'Bog te čuvao! Ponesi najjače što imaš i pojedi nešto pre nego što uđeš.')]); } },
        { t: 'NISAM SPREMAN', fn: () => openDialog([say('desa', 'Požuri, sine, dok nisu sve odneli!')]) },
      ] }),
    ]);
    else if (q.banka === 1 && !S.flags.bankaCista) openDialog([say('desa', 'Vrata su otvorena, uđi! Ako ti bude teško, izađi i odmori se. Ako padneš, lopovi se priberu, pa ispočetka.')]);
    else if (q.banka === 1) openDialog([
      say('desa', 'Živ si! I sve si ih savladao! Cela ulica je gledala kroz izlog!'),
      say('bane', 'Svaka čast. Ja sam stigao na vreme samo da ih vežem. Direktor banke ti šalje 800 dinara, a ja ti dajem svoj pendrek. Zaslužio si.', { fn: () => {
        q.banka = 2; dodajPare(800); dajPredmet('pendrek'); questGotov('BANKA JE SPAŠENA');
      } }),
    ]);
    else openDialog([say('desa', pick(['Ti si junak ovog grada, sine!', 'Sad ne idem u banku bez tebe, hi-hi.', 'Ispričala sam svim komšinicama!']))]);
  }
}