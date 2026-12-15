'use strict';
// =====================================================================
//  ZADACI, PREDMETI, RAZGOVORI I MINI IGRE
// =====================================================================

// ----- predmeti -----
// tip: hrana (pojedeš), alat, zadatak (ne može da se baci), namirnica, roba (prodaje se), semenke
const ITEMS = {
  pita:       { ime: 'PITA OD JABUKA', tip: 'hrana', hp: 30, en: 50, stack: true, opis: '+30 ŽIVOTA, +50 ENERGIJE' },
  kifla:      { ime: 'KIFLA', tip: 'hrana', hp: 10, en: 25, stack: true, opis: '+25 ENERGIJE' },
  kruske:     { ime: 'KRUŠKE', tip: 'hrana', hp: 5, en: 15, stack: true, opis: '+15 ENERGIJE' },
  med:        { ime: 'TEGLA MEDA', tip: 'hrana', hp: 10, en: 60, stack: true, opis: '+60 ENERGIJE' },
  cokoladica: { ime: 'ČOKOLADICA', tip: 'hrana', hp: 5, en: 35, stack: true, opis: '+35 ENERGIJE' },
  sok:        { ime: 'SOK', tip: 'hrana', hp: 5, en: 40, stack: true, opis: '+40 ENERGIJE' },
  pecaljka:   { ime: 'STARI ŠTAP ZA PECANJE', tip: 'alat', opis: 'STANI KOD VODE I PRITISNI SPACE' },
  crvi:       { ime: 'CRVI', tip: 'zadatak', stack: true, opis: 'MAMAC ZA ČIKA PERU' },
  pismo:      { ime: 'PISMO', tip: 'zadatak', stack: true, opis: 'RAZNESI PO ULICI LIPA' },
  jabuke:     { ime: 'JABUKE', tip: 'namirnica', stack: true, opis: 'NAMIRNICA' },
  paradajz:   { ime: 'PARADAJZ', tip: 'namirnica', stack: true, opis: 'NAMIRNICA' },
  paprika:    { ime: 'PAPRIKA', tip: 'namirnica', stack: true, opis: 'NAMIRNICA' },
  sir:        { ime: 'SIR', tip: 'namirnica', stack: true, opis: 'NAMIRNICA' },
  kajmak:     { ime: 'KAJMAK', tip: 'namirnica', stack: true, opis: 'NAMIRNICA' },
  jaja:       { ime: 'JAJA', tip: 'namirnica', stack: true, opis: 'NAMIRNICA' },
  semenke:    { ime: 'SEMENKE', tip: 'semenke', stack: true, opis: 'PRITISNI SPACE BLIZU GOLUBOVA' },
  riba:       { ime: 'ŠARAN', tip: 'roba', stack: true, opis: 'ČIKA PERA GA KUPUJE ZA ' + 50 + ' DIN' },
  som:        { ime: 'SOM', tip: 'roba', stack: true, opis: 'ČIKA PERA GA KUPUJE ZA ' + 150 + ' DIN' },
  // oružje (SPACE ili klik = udarac)
  stap:       { ime: 'ŠTAP', tip: 'oruzje', dmg: 5, dom: 20, cd: 0.4, ruka: 'stap', opis: 'ŠTETA 5' },
  oklagija:   { ime: 'OKLAGIJA', tip: 'oruzje', dmg: 7, dom: 18, cd: 0.4, ruka: 'stap', opis: 'ŠTETA 7' },
  kisobran:   { ime: 'KIŠOBRAN', tip: 'oruzje', dmg: 6, dom: 22, cd: 0.45, ruka: 'stap', opis: 'ŠTETA 6, DUGAČAK' },
  hrast:      { ime: 'HRASTOV ŠTAP', tip: 'oruzje', dmg: 9, dom: 22, cd: 0.4, ruka: 'stap', opis: 'ŠTETA 9 (ŠONETOV)' },
  vile:       { ime: 'VILE', tip: 'oruzje', dmg: 11, dom: 28, cd: 0.55, ruka: 'vile', opis: 'ŠTETA 11, NAJDUŽE' },
  pendrek:    { ime: 'PENDREK', tip: 'oruzje', dmg: 13, dom: 18, cd: 0.32, ruka: 'stap', opis: 'ŠTETA 13, BRZ' },
  // oprema (klik = stavi na sebe)
  kaciga:     { ime: 'KACIGA ZA BICIKL', tip: 'oprema', mesto: 'glava', odbrana: 2, opis: 'ODBRANA +2' },
  kacket:     { ime: 'KAČKET', tip: 'oprema', mesto: 'glava', odbrana: 1, opis: 'ODBRANA +1' },
  prsluk:     { ime: 'POLICIJSKI PRSLUK', tip: 'oprema', mesto: 'telo', odbrana: 3, opis: 'ODBRANA +3' },
  cizme:      { ime: 'GUMENE ČIZME', tip: 'oprema', mesto: 'noge', odbrana: 2, opis: 'ODBRANA +2' },
  // predmeti za zadatke
  novcanik:   { ime: 'NOVČANIK', tip: 'zadatak', opis: 'ODNESI GA POLICAJCU BANETU' },
  olovka:     { ime: 'OLOVKA ZA CRTANJE', tip: 'zadatak', opis: 'ODNESI JE SLIKARU FILIPU' },
  kljuc:      { ime: 'KLJUČ OD TORNJA', tip: 'zadatak', opis: 'OTVARA SAT NA CRKVI' },
  karta:      { ime: 'AVIONSKA KARTA', tip: 'zadatak', opis: 'KARTA ZA MORE!' },
  dozvola:    { ime: 'VOZAČKA DOZVOLA', tip: 'zadatak', opis: 'POLOŽENA VOŽNJA' },
};
const OPREMA_MESTA = [['glava', 'GLAVA'], ['telo', 'TELO'], ['noge', 'NOGE']];
const PESNICA = { dmg: 3, dom: 15, cd: 0.3 };
const CENA_RIBE = { riba: 50, som: 150 };
const CENA_KARTE = 2000, CENA_AUTOSKOLE = 800, CENA_PONOVO = 200;
// svi ljudi kojima treba pomoći (glavni cilj)
const ZADACI = ['ljubica', 'rade', 'smilja', 'zika', 'pera', 'deca', 'ana', 'bane', 'stevan', 'filip', 'svinja', 'dvoboj', 'banka'];
const IME_ZADATKA = { ljubica: 'BABA LJUBICA', rade: 'PEKAR RADE', smilja: 'TETA SMILJA', zika: 'POŠTAR ŽIKA', pera: 'ČIKA PERA', deca: 'LUKA I MAŠA', ana: 'KONOBARICA ANA', bane: 'POLICAJAC BANE', stevan: 'CRKVENJAK STEVAN', filip: 'SLIKAR FILIP', svinja: 'ŠUMAR MITAR', dvoboj: 'DVOBOJ SA ŠONETOM', banka: 'BAKA DESA I BANKA' };
const DVOBOJ_POSLE = 3, BANKA_POSLE = 6;          // posle koliko pomoći se pojave Šone i baka Desa
const tri = n => { const a = []; while (a.length < 3) { const k = Math.floor(Math.random() * n); if (!a.includes(k)) a.push(k); } return a; };
const zavrsen = id => S.q[id] === (id === 'ljubica' ? 3 : 2);
const brojPomoci = () => ZADACI.filter(zavrsen).length;
const BROJ_SLOTOVA = 8;
const SMILJA_SPISAK = ['jabuke', 'paradajz', 'sir', 'jaja'];
const PISMA_ADRESE = [3, 7, 13, 15, 19];
const HUMKE_SA_CRVIMA = [0, 2, 3];

function addItem(t, n = 1) {
  const d = ITEMS[t];
  if (d.stack) { const s = S.inv.find(s => s && s.t === t); if (s) { s.n += n; return true; } }
  const i = S.inv.findIndex(s => !s);
  if (i < 0) return false;
  S.inv[i] = { t, n: d.stack ? n : 1 };
  return true;
}
function imaMesta(t) { return S.inv.some(s => !s) || (ITEMS[t].stack && S.inv.some(s => s && s.t === t)); }
function koliko(t) { const s = S.inv.find(s => s && s.t === t); return s ? s.n : 0; }
function hasItem(t) { return koliko(t) > 0; }
function removeItem(t, n = 1) {
  const i = S.inv.findIndex(s => s && s.t === t);
  if (i < 0) return;
  S.inv[i].n -= n;
  if (S.inv[i].n <= 0) S.inv[i] = null;
}
function dajPredmet(t, n = 1) {
  if (addItem(t, n)) { SFX.pickup(); toast('DOBIO SI: ' + ITEMS[t].ime + (n > 1 ? ' X' + n : ''), '#7fe08a'); return true; }
  toast('TORBA JE PUNA!', '#ff9a7a'); SFX.fail(); return false;
}
function dodajPare(n) { S.money += n; SFX.coin(); efekti.push({ t: 'broj', x: player.x, y: player.y - 36, s: '+' + n + ' DIN', life: 1.4 }); }

// =====================================================================
//  RAZGOVOR (isti prozor kao u Lukićevu)
// =====================================================================
let dialog = null;
const say = (who, text, extra) => Object.assign({ who, text }, extra || {});
function imeLika(id) { const n = NPCS.find(n => n.id === id); return n ? n.ime : ''; }
function openDialog(list) {
  const q = [];
  for (const it of list) {
    const name = it.ime || (it.who ? imeLika(it.who) : '');
    const look = it.look || (it.who ? LOOK[it.who] : null);
    const max = Math.floor((W - 12 - (look ? 52 : 12) - 10) / 4);
    const lines = wrap(it.text, max);
    for (let i = 0; i < lines.length; i += 3) {
      const last = i + 3 >= lines.length;
      q.push({ name, look, lines: lines.slice(i, i + 3), choices: last ? it.choices : null, fn: last ? it.fn : null });
    }
  }
  dialog = { q, shown: 0, sel: 0 };
}
function dialogLayout() {
  const h = 50, y = H - h - 4, cur = dialog.q[0];
  const L = { x: 6, y, w: W - 12, h, choices: [] };
  if (cur.choices && dialog.shown >= cur.lines.join('').length) {
    const rh = input.touch ? 15 : 12, cw = Math.max(...cur.choices.map(c => tw(c.t))) + 22, ch = cur.choices.length * rh + 6;   // na telefonu veći redovi
    const cx = W - 6 - cw, cy = y - 6 - ch;
    L.cbox = { x: cx, y: cy, w: cw, h: ch };
    cur.choices.forEach((c, i) => L.choices.push({ x: cx + 3, y: cy + 3 + i * rh, w: cw - 6, h: rh }));
  }
  return L;
}
function updateDialog(dt) {
  const d = dialog, cur = d.q[0], total = cur.lines.join('').length;
  const before = Math.floor(d.shown);
  d.shown = Math.min(total, d.shown + dt * 60);
  if (Math.floor(d.shown) !== before && Math.floor(d.shown) % 3 === 0) SFX.blip();
  const ok = isHit('KeyE', 'Space', 'Enter');
  if (cur.choices && d.shown >= total) {
    const L = dialogLayout();
    if (isHit('KeyW', 'ArrowUp')) { d.sel = (d.sel + cur.choices.length - 1) % cur.choices.length; SFX.select(); }
    if (isHit('KeyS', 'ArrowDown')) { d.sel = (d.sel + 1) % cur.choices.length; SFX.select(); }
    if (input.usingMouse) L.choices.forEach((r, i) => { if (input.mx >= r.x && input.mx < r.x + r.w && input.my >= r.y && input.my < r.y + r.h) d.sel = i; });
    let chosen = ok ? d.sel : -1;
    if (input.tap) L.choices.forEach((r, i) => { if (input.tap.x >= r.x && input.tap.x < r.x + r.w && input.tap.y >= r.y && input.tap.y < r.y + r.h) chosen = i; });
    if (isHit('Escape')) chosen = cur.choices.length - 1;
    if (chosen >= 0) {
      SFX.select();
      const c = cur.choices[chosen];
      d.q.shift(); if (!d.q.length) dialog = null; else { d.shown = 0; d.sel = 0; }
      if (c.fn) c.fn();
    }
    return;
  }
  if (ok || input.tap || isHit('Escape')) {
    if (d.shown < total && !isHit('Escape')) d.shown = total;
    else {
      d.q.shift();
      if (!d.q.length) dialog = null; else { d.shown = 0; d.sel = 0; }
      if (cur.fn) cur.fn();
    }
  }
}
function renderDialog() {
  const L = dialogLayout(), cur = dialog.q[0];
  panel(L.x, L.y, L.w, L.h, '#2e2838');
  let tx = L.x + 9;
  if (cur.look) {
    panel(L.x + 5, L.y + 5, 40, 40, '#6b5a8a');
    g.save(); g.beginPath(); g.rect(L.x + 6, L.y + 6, 38, 38); g.clip(); chibi(L.x + 25, L.y + 84, cur.look, 'down', 0, 3, { noShadow: true }); g.restore();
    tx = L.x + 52;
  }
  if (cur.name) { const nw = tw(cur.name) + 10; panel(tx - 3, L.y - 7, nw, 12, '#ffd23f'); glyphs(cur.name, tx + 2, L.y - 4, '#2a1a10', 1); }
  let left = Math.floor(dialog.shown);
  cur.lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; glyphs(s, tx, L.y + 11 + i * 10, '#f4f0ff', 1); });
  if (L.cbox) {
    panel(L.cbox.x, L.cbox.y, L.cbox.w, L.cbox.h, '#2e2838');
    cur.choices.forEach((c, i) => { const r = L.choices[i], sel = i === dialog.sel; if (sel) R(r.x, r.y, r.w, r.h, '#55497a'); glyphs((sel ? '> ' : '  ') + c.t, r.x + 4, r.y + Math.floor((r.h - 4) / 2), sel ? '#ffd23f' : '#e8e0ff', 1); });
  } else if (dialog.shown >= cur.lines.join('').length && Math.sin(T * 6) > 0) glyphs('>', L.x + L.w - 10, L.y + L.h - 10, '#ffd23f', 1);
}

function questStart(id, t) {
  S.prati = id; toast('NOVI ZADATAK: ' + t, '#ffe07a'); SFX.quest();
  const d = NPC_DEF[LIK_ZADATKA[id]]; if (d && d.vreme) toast(d.ime + ' JE TU SAMO ' + (d.gdeOpis || radnoVreme(LIK_ZADATKA[id])), '#9fd8ff');
  save();
}
function questGotov(t) { toast('ZADATAK ZAVRŠEN: ' + t, '#7fe08a'); SFX.quest(); save(); }
const pick = a => a[Math.floor(Math.random() * a.length)];

// ----- kupovina -----
function kupi(who, t, cena) {
  if (S.money < cena) { openDialog([say(who, 'Nemaš dovoljno para. Treba ' + cena + ' dinara.')]); return false; }
  if (!imaMesta(t)) { openDialog([say(who, 'Torba ti je puna! Napravi mesta pa dođi.')]); return false; }
  S.money -= cena; addItem(t); SFX.coin();
  efekti.push({ t: 'broj', x: player.x, y: player.y - 36, s: '-' + cena + ' DIN', c: '#ff9a7a', life: 1.2 });
  toast('KUPIO SI: ' + ITEMS[t].ime, '#7fe08a');
  return true;
}
function ponuda(who, roba, pozdrav) {
  const ch = roba.map(([t, c]) => ({ t: ITEMS[t].ime + '  ' + c + ' DIN', fn: () => { if (kupi(who, t, c)) ponuda(who, roba, 'Hvala! Još nešto?'); } }));
  ch.push({ t: 'NIŠTA, HVALA', fn: null });
  openDialog([say(who, pozdrav, { choices: ch })]);
}

// =====================================================================
//  RAZGOVORI SA LIKOVIMA
// =====================================================================
function talk(n) {
  n.dir = dirFrom(player.x - n.x, player.y - n.y);
  const q = S.q;
  if (n.prodavac) { ponuda(n.id, n.prodavac.roba, pick(['Sve sveže, sve domaće! Šta ćeš?', 'Izvoli, komšija! Šta treba?', 'Najbolje na pijaci, kunem se!'])); return; }

  if (n.id === 'ljubica') {
    if (q.ljubica === 0) openDialog([
      say('ljubica', 'Jao, sine, dobro da te vidim! Nestala mi je mačka Mica. Narandžasta, debela, jede ko vuk.'),
      say('ljubica', 'Od jutros je nema. Ako mi je nađeš, ispeći ću ti pitu od jabuka.', { choices: [
        { t: 'POTRAŽIĆU JE', fn: () => { q.ljubica = 1; S.flags.micaMesto = Math.floor(Math.random() * MICA_MESTA.length); questStart('ljubica', 'NAĐI BABINU MAČKU MICU'); } },
        { t: 'NEMAM VREMENA', fn: () => openDialog([say('ljubica', 'Dobro, sine. Ako je vidiš, javi babi.')]) },
      ] }),
    ]);
    else if (q.ljubica === 1) openDialog([say('ljubica', 'Još nema Mice? Ona voli mirna mesta: park, pijacu, reku... Gde god ima nešto da se pojede.')]);
    else if (q.ljubica === 2) {
      const mica = zivotinja('mica');
      if (dist(mica.x, mica.y, n.x, n.y) > 90) { openDialog([say('ljubica', 'Našao si je? Pa gde je? Dovedi mi je ovamo!')]); return; }
      if (!imaMesta('pita')) { openDialog([say('ljubica', 'Mica! Hvala ti, sine! Ali torba ti je puna, nemam gde da ti stavim pitu. Napravi mesta pa dođi.')]); return; }
      openDialog([
        say('ljubica', 'MICA! Dođi kod babe, mace moje! Gde si bila, bitango jedna?'),
        say('ljubica', 'Hvala ti, sine. Evo ti pita od jabuka, taman je izašla iz rerne.', { fn: () => { q.ljubica = 3; dajPredmet('pita'); questGotov('BABINA MAČKA JE KOD KUĆE'); } }),
      ]);
    } else openDialog([say('ljubica', pick(['Mica spava ko top. Hvala ti još jednom!', 'Jesi li pojeo pitu? Nemoj da si gladan, sine.', 'Kad sam bila mlada, ova ulica je bila puna dece.']))]);
  }

  else if (n.id === 'rade') {
    if (q.rade === 0) openDialog([
      say('rade', 'Dobar dan! Ja sam Rade, pekar. Šegrt mi se razboleo, a testo za kifle čeka.'),
      say('rade', 'Možeš li da mi pomogneš da ga umesim? Treba samo malo snage i dobro oko.', { choices: [
        { t: 'MOŽE, POMOĆI ĆU', fn: () => { q.rade = 1; questStart('rade', 'UĐI U PEKARU I UMESI TESTO'); openDialog([say('rade', 'Odlično! Uđi u pekaru, čekam te kod stola za mešenje.')]); } },
        { t: 'NE SAD', fn: () => openDialog([say('rade', 'Važi, ali nemoj dugo. Testo ne čeka nikoga!')]) },
      ] }),
    ]);
    else if (q.rade === 1) openDialog([say('rade', 'Sto je spreman. Recept je na tabli, a ruke operi... ma dobro, može i ovako. Krećemo?', { choices: [
      { t: 'KRENI', fn: () => pocniTesto() }, { t: 'SAČEKAJ MALO', fn: null }] })]);
    else ponuda('rade', [['kifla', 30], ['pita', 90]], pick(['Sveže kifle, tople! Izvoli.', 'Kad god hoćeš, za tebe uvek ima nešto toplo.']));
  }

  else if (n.id === 'smilja') {
    if (q.smilja === 0) {
      if (!PIJACA_RADI()) { openDialog([say('smilja', 'Sad se malo odmaram. Dođi ujutru na pijacu, imaću jednu molbu.')]); return; }
      openDialog([
        say('smilja', 'Dušo, kolena me izdala, ne mogu da obiđem sve tezge. A treba mi za ručak.'),
        say('smilja', 'Kupi mi JABUKE, PARADAJZ, SIR i JAJA. Evo ti 300 dinara, a kusur je tvoj.', { choices: [
          { t: 'MOŽE', fn: () => { q.smilja = 1; dodajPare(300); questStart('smilja', 'KUPI NAMIRNICE ZA TETA SMILJU'); } },
          { t: 'NE SAD', fn: () => openDialog([say('smilja', 'Dobro, dobro. Biću ovde do tri.')]) },
        ] }),
      ]);
    } else if (q.smilja === 1) {
      const fali = SMILJA_SPISAK.filter(t => !hasItem(t));
      if (fali.length) openDialog([say('smilja', 'Fali još: ' + fali.map(t => ITEMS[t].ime).join(', ') + '. Tezge su odmah tu.')]);
      else openDialog([
        say('smilja', 'Sve si kupio! I jabuke su lepe, nisu crvljive. Bravo, dušo.'),
        say('smilja', 'Kusur zadrži. Svima ću reći kako si vredan!', { fn: () => { SMILJA_SPISAK.forEach(t => removeItem(t)); q.smilja = 2; questGotov('NAMIRNICE ZA TETA SMILJU'); } }),
      ]);
    } else openDialog([say('smilja', pick(['Ručak je bio odličan, hvala ti!', 'Paradajz je ove godine sladak ko šećer.', 'Pazi kako trošiš pare, dušo!']))]);
  }

  else if (n.id === 'zika') {
    if (q.zika === 0) {
      if (!imaMesta('pismo')) { openDialog([say('zika', 'Imao bih posla za tebe, ali torba ti je puna. Napravi mesta pa dođi.')]); return; }
      openDialog([
        say('zika', 'Pozdrav! Ja sam Žika, poštar. Noga me boli, a imam pet pisama za Ulicu lipa.'),
        say('zika', 'Ako ih razneseš, dajem ti svoj bicikl da bude brže. Brojevi su na plavim tablicama kuća.', { choices: [
          { t: 'MOŽE', fn: () => {
            q.zika = 1; S.bicikl = true; S.naBiciklu = false; S.biciklPoz = { mapa: 'grad', x: n.x + 18, y: n.y + 4 };
            S.pisma = PISMA_ADRESE.slice(); addItem('pismo', PISMA_ADRESE.length); SFX.pickup();
            questStart('zika', 'RAZNESI PISMA PO ULICI LIPA');
            openDialog([say('zika', 'Bicikl stoji tu pored mene. Priđi mu i pritisni E da sedneš, a B da siđeš. Gde siđeš, tu ostaje. Adrese: ' + PISMA_ADRESE.join(', ') + '.')]);
          } },
          { t: 'NE SAD', fn: () => openDialog([say('zika', 'Važi. Pisma ne beže, ali ljudi čekaju!')]) },
        ] }),
      ]);
    } else if (q.zika === 1) {
      if (S.pisma.length) openDialog([say('zika', 'Još ' + S.pisma.length + ' pisama. Adrese: ULICA LIPA ' + S.pisma.join(', ') + '. Pismo ubaci kroz vrata ili u sanduče.')]);
      else openDialog([
        say('zika', 'Sva pisma su stigla? Svaka čast, brže nego ja!'),
        say('zika', 'Bicikl zadrži, meni ionako treba novi. Evo ti 100 dinara i moja stara kaciga, da ne lupiš glavom!', { fn: () => { q.zika = 2; dodajPare(100); dajPredmet('kaciga'); questGotov('PISMA SU RAZNESENA'); } }),
      ]);
    } else openDialog([say('zika', pick(['Kako bicikl, vozi li?', 'Danas samo računi. Niko više ne piše pisma...', 'Ako vidiš psa bez povoca, javi. Poštari i psi, znaš već.']))]);
  }

  else if (n.id === 'pera') {
    if (q.pera === 0) openDialog([
      say('pera', 'Ej, mladi! Nemam crva za mamac, a leđa me ne slušaju da kopam.'),
      say('pera', 'Nađi mi tri crva. Kopaj po humkama zemlje u parku i preko reke. Daću ti za to svoj stari štap za pecanje.', { choices: [
        { t: 'MOŽE', fn: () => { q.pera = 1; S.flags.crvi = tri(MESTA.humke.length); questStart('pera', 'NAĐI TRI CRVA ZA ČIKA PERU'); } },
        { t: 'NE SAD', fn: () => openDialog([say('pera', 'Ništa, ja ću ovde još malo da gledam u vodu.')]) },
      ] }),
    ]);
    else if (q.pera === 1) {
      if (koliko('crvi') < 3) openDialog([say('pera', 'Imaš ' + koliko('crvi') + ' od 3 crva. Humke su u parku i na drugoj obali, preko mosta.')]);
      else if (!imaMesta('pecaljka') && koliko('crvi') > 3) openDialog([say('pera', 'Torba ti je puna, nemam gde da ti dam štap.')]);
      else openDialog([
        say('pera', 'E, to su crvi! Debeli ko kobasice.'),
        say('pera', 'Evo ti moj stari štap. Stani na keju okrenut ka vodi i pritisni SPACE. Kad zagrize, klikni dok je crta u zelenom!', { fn: () => {
          removeItem('crvi', 3); q.pera = 2; dajPredmet('pecaljka'); questGotov('CRVI ZA ČIKA PERU');
          const i = S.inv.findIndex(s => s && s.t === 'pecaljka'); if (i >= 0) S.sel = i;
        } }),
      ]);
    } else {
      const ch = [];
      const ukupno = koliko('riba') * CENA_RIBE.riba + koliko('som') * CENA_RIBE.som;
      if (ukupno) ch.push({ t: 'PRODAJ SVU RIBU  +' + ukupno + ' DIN', fn: () => { removeItem('riba', koliko('riba')); removeItem('som', koliko('som')); dodajPare(ukupno); } });
      ch.push({ t: 'ĆAO, ČIKA PERO', fn: null });
      openDialog([say('pera', ch.length > 1 ? 'Ulovio si nešto? Kupujem sve!' : pick(['Riba najbolje grize u zoru.', 'Som je ovde jednom povukao čoveka u vodu. Ali to je bilo davno.', 'Strpljenje, mladi. Riba oseti kad žuriš.']), { choices: ch })]);
    }
  }

  else if (n.id === 'mile') ponuda('mile', [['semenke', 20], ['cokoladica', 60], ['sok', 50], ['kacket', 80], ['kisobran', 150]], pick(['Novine, sokovi, semenke za golubove! Šta će biti?', 'Izvoli, šta ti treba?']));
  else talk2(n);
}

// ----- drugi deo likova -----
function talk2(n) {
  const q = S.q;
  if (n.id === 'luka') {
    if (q.deca === 0) openDialog([
      say('luka', 'Ćao! Igramo se žmurke, ali Ivan, Sara i Nikola su se sakrili tako dobro da ih ne možemo naći ceo dan!'),
      say('masa', 'Pomozi nam da ih nađemo! Rekli su da su negde po centru grada.', { choices: [
        { t: 'NAĆI ĆU IH', fn: () => { q.deca = 1; S.nadjena = []; S.flags.skrovista = tri(MESTA.skrovista.length); questStart('deca', 'NAĐI SAKRIVENU DECU'); openDialog([say('masa', 'Samo pazi: ako trčiš, čuju te i pobegnu na drugo mesto! Šunjaj se.')]); } },
        { t: 'NE SAD', fn: () => openDialog([say('luka', 'Ok... mi ćemo da brojimo do hiljadu.')]) },
      ] }),
    ]);
    else if (q.deca === 1) {
      if (S.nadjena.length < 3) openDialog([say('luka', 'Našao si ' + S.nadjena.length + ' od 3. Kriju se svuda: kod crkve, fontane, kioska, na korzou, u Ulici lipa, kod reke... I ne trči, čuju te!')]);
      else openDialog([
        say('luka', 'Svi su nađeni! Ti si najbolji tražilac u gradu!'),
        say('masa', 'Evo ti naša čokoladica. Čuvali smo je za pobednika!', { fn: () => { q.deca = 2; dajPredmet('cokoladica'); questGotov('ŽMURKE SA DECOM'); } }),
      ]);
    } else openDialog([say('luka', pick(['Hoćeš opet da se igramo? Šalim se, ne mogu više da trčim.', 'Žuća je najbolji pas na svetu!', 'Kad porastem, biću poštar kao Žika.']))]);
  }
  else if (n.id === 'masa') openDialog([say('masa', q.deca === 1 ? 'Požuri, pre nego što padne mrak!' : pick(['Ljuljaška je moja!', 'Luka uvek vara kad broji.', 'Volim čokoladu više od svega.']))]);
  else if (DECA_SKRIVENA.includes(n.id)) {
    if (q.deca === 1 && !S.nadjena.includes(n.id)) {
      S.nadjena.push(n.id); SFX.pickup();
      openDialog([say(n.id, pick(['Ma kako si me našao?!', 'Uh, uhvaćen sam!', 'Dobro, dobro, izlazim!']) + ' Idem nazad u park.')]);
      toast('NAŠAO SI ' + S.nadjena.length + ' OD 3 DETETA.', '#7fe08a');
      if (S.nadjena.length >= 3) toast('SVI SU NAĐENI! JAVI SE LUKI I MAŠI U PARKU.', '#ffe07a');
      save();
    } else openDialog([say(n.id, pick(['Sledeći put me nećeš naći!', 'Ovaj park je najbolji.', 'Hajde još jednom!']))]);
  }

  else if (n.id === 'ana') {
    if (q.ana === 2) { openDialog([say('ana', pick(['Bašta je opet puna, ali sad sam spremna!', 'Kafa? Pivo? Ma šalim se, ti si sad naš majstor za točenje.']))]); return; }
    openDialog([
      say('ana', q.ana === 0 ? 'Joj, spasi me! Bašta je puna, a kolega nije došao. Treba mi pet piva, natočenih kako treba.' : 'Hoćeš opet da probaš? Gosti su još žedni!'),
      say('ana', 'Drži SPACE (ili dodir) da toči, i pusti kad je pivo u zelenoj crti. Ne preteraj, pena curi!', { choices: [
        { t: 'TOČIM!', fn: () => { if (!q.ana) { q.ana = 1; questStart('ana', 'NATOČI PIVA ZA ANU'); } pocniPivo(); } },
        { t: 'NE SAD', fn: () => { if (!q.ana) { q.ana = 1; questStart('ana', 'NATOČI PIVA ZA ANU'); } } },
      ] }),
    ]);
  }

  else if (n.id === 'bane') {
    if (q.bane === 0) openDialog([
      say('bane', 'Dobar dan. Jedna baka je prijavila da je izgubila novčanik negde na keju, istočno od mostova.'),
      say('bane', 'Ja ne smem da napustim most. Možeš li ti da ga potražiš?', { choices: [
        { t: 'POTRAŽIĆU', fn: () => { q.bane = 1; S.flags.novcanikMesto = Math.floor(Math.random() * MESTA.novcanikMesta.length); S.flags.pretrazeno = []; questStart('bane', 'NAĐI IZGUBLJENI NOVČANIK'); } },
        { t: 'NE SAD', fn: () => openDialog([say('bane', 'U redu. Ali baka je baš tužna.')]) },
      ] }),
    ]);
    else if (q.bane === 1) {
      if (!hasItem('novcanik')) openDialog([say('bane', 'Baka kaže da je sedela na keju, skroz na istoku, kod robne kuće. Pretraži gomile lišća tamo, vetar ga je sigurno zatrpao.')]);
      else openDialog([
        say('bane', 'To je taj novčanik! Sve pare su unutra. Pošteno od tebe.'),
        say('bane', 'Evo ti 200 dinara nagrade i moj stari prsluk. Trebaće mi neko pošten kao ti, javiću ti se.', { fn: () => { removeItem('novcanik'); q.bane = 2; S.flags.baneVeruje = true; dodajPare(200); dajPredmet('prsluk'); questGotov('NOVČANIK JE VRAĆEN'); } }),
      ]);
    } else openDialog([say('bane', pick(['Mirno je danas. Tako i treba.', 'Ako vidiš nešto sumnjivo, javi mi.', 'Pazi se onih gusaka preko reke. Ozbiljno.']))]);
  }

  else if (n.id === 'stevan') {
    if (q.stevan === 0) openDialog([
      say('stevan', 'Pomaže Bog, sine. Sat na tornju kasni, a ključ od tornja je ostao kod portira u Gradskoj kući.'),
      say('stevan', 'Donesi mi ključ, pa ćemo zajedno da ga namestimo. Ja sam star za trčanje po gradu.', { choices: [
        { t: 'DONEĆU KLJUČ', fn: () => { q.stevan = 1; questStart('stevan', 'DONESI KLJUČ OD TORNJA'); } },
        { t: 'NE SAD', fn: () => openDialog([say('stevan', 'Dobro. Sat ionako kasni, pa nema žurbe.')]) },
      ] }),
    ]);
    else if (q.stevan === 1) {
      if (!hasItem('kljuc')) openDialog([say('stevan', 'Portir je na glavnim vratima Gradske kuće. Pokucaj tamo.')]);
      else openDialog([say('stevan', 'Imaš ključ! Popni se gore i namesti kazaljke na tačno vreme. Pogledaj na svoj sat.', { choices: [
        { t: 'NAMESTI SAT', fn: () => pocniSat() }, { t: 'SAČEKAJ', fn: null }] })]);
    } else openDialog([say('stevan', pick(['Sad sat kuca ko nov. Bog te poživeo!', 'Zvona zvone u podne, ne zaboravi.', 'Stare čizme su ti dobre? Bile su mi za sneg.']))]);
  }

  else if (n.id === 'filip') {
    if (q.filip === 0) openDialog([
      say('filip', 'Gledaj ovu svetlost na reci! A ja nemam čime da crtam. Zaboravio sam olovku na klupi na keju.'),
      say('filip', 'Donesi mi je, molim te, pre nego što sunce zađe!', { choices: [
        { t: 'DONEĆU', fn: () => { q.filip = 1; questStart('filip', 'NAĐI FILIPOVU OLOVKU'); } },
        { t: 'NE SAD', fn: () => openDialog([say('filip', 'Ah, umetnost mora da čeka...')]) },
      ] }),
    ]);
    else if (q.filip === 1) {
      if (!hasItem('olovka')) openDialog([say('filip', 'Klupa je na keju, istočno od Mosta ljubavi. Kod one sa lampom.')]);
      else openDialog([say('filip', 'Moja olovka! Sad mogu da nacrtam reku. Evo ti 150 dinara, a kad budem slavan, reći ću svima za tebe.', { fn: () => { removeItem('olovka'); q.filip = 2; dodajPare(150); questGotov('FILIP CRTA REKU'); } })]);
    } else openDialog([say('filip', pick(['Reka je danas plava kao more. Jesi li bio na moru?', 'Crtam, crtam, ne smetaj... ma šalim se.', 'Svetlo u sumrak je najlepše.']))]);
  }

  else if (n.id === 'jocke') razgovorJocke();
  else if (n.id === 'vesna') razgovorVesna();
  else talkBorba(n);
}

// ----- ostale radnje (kopanje, pisma, mačka, pas) -----
function kopaj(i) {
  S.kopano.push(i); SFX.hit();
  if ((S.flags.crvi || HUMKE_SA_CRVIMA).includes(i)) {
    if (addItem('crvi')) { efekti.push({ t: 'broj', x: player.x, y: player.y - 36, s: 'CRV!', c: '#f08a9a', life: 1.4 }); SFX.pickup(); }
    if (koliko('crvi') >= 3) toast('IMAŠ 3 CRVA! ODNESI IH ČIKA PERI NA KEJ.', '#7fe08a');
  } else toast('OVDE NEMA CRVA. PROBAJ DRUGU HUMKU.');
  save();
}
function ubaciPismo(n) {
  S.pisma = S.pisma.filter(a => a !== n); removeItem('pismo'); SFX.select();
  toast('PISMO JE STIGLO NA ADRESU LIPA ' + n + '.', '#7fe08a');
  if (!S.pisma.length) toast('SVA PISMA SU RAZNESENA! JAVI SE POŠTARU ŽIKI.', '#ffe07a');
  save();
}

// =====================================================================
//  PECANJE
// =====================================================================
const PECANJE_ZONA = 0.15, PECANJE_BRZINA = 3.2, PECANJE_VREME = 3;
let fishing = null;
const DIRV = { down: { x: 0, y: 1 }, up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
function startFishing() {
  if (S.naBiciklu) { toast('SIĐI SA BICIKLA DA BI PECAO (B).'); return; }
  const f = DIRV[player.dir];
  for (let d = 10; d <= 40; d += 4) {
    const px = player.x + f.x * d, py = player.y - 3 + f.y * d;
    if (tileAt(px, py) === TL.WATER) {
      fishing = { ph: 'wait', t: 0, wait: 1.8 + Math.random() * 3.2, bx: px, by: py + (f.y > 0 ? 4 : 0), zone: 0.15 + Math.random() * 0.6, spd: PECANJE_BRZINA + Math.random() * 1.2 };
      SFX.splash(); return;
    }
  }
  toast('STANI KOD VODE I OKRENI SE KA NJOJ.');
}
function fishingClick() {
  const f = fishing;
  if (f.ph === 'wait') { fishing = null; toast('PRERANO! NIŠTA NIJE ZAGRIZLO.'); return; }
  const m = 0.5 + Math.sin(f.t * f.spd) * 0.5;
  fishing = null;
  if (m >= f.zone && m <= f.zone + PECANJE_ZONA) {
    const t = Math.random() < 0.2 ? 'som' : 'riba';
    if (addItem(t)) { SFX.catch(); efekti.push({ t: 'broj', x: player.x, y: player.y - 36, s: t === 'som' ? 'SOM!' : 'ŠARAN!', c: '#7fe08a', life: 1.4 }); }
    else { toast('TORBA JE PUNA! PUSTIO SI RIBU.', '#ffb070'); SFX.fail(); }
  } else { SFX.fail(); efekti.push({ t: 'broj', x: player.x, y: player.y - 36, s: 'POBEGLA!', c: '#ff8a7a', life: 1.2 }); }
}
function updateFishing(dt) {
  const f = fishing;
  if (!f) return;
  if (!S.inv[S.sel] || S.inv[S.sel].t !== 'pecaljka') { fishing = null; return; }
  f.t += dt;
  if (f.ph === 'wait' && f.t > f.wait) { f.ph = 'bite'; f.t = 0; SFX.bite(); }
  else if (f.ph === 'bite' && f.t > PECANJE_VREME) { fishing = null; SFX.fail(); efekti.push({ t: 'broj', x: player.x, y: player.y - 36, s: 'POBEGLA!', c: '#ff8a7a', life: 1.2 }); }
}
function drawFishingLine() {
  const f = fishing; if (!f) return;
  const dv = DIRV[player.dir];
  const tipx = player.x + (player.dir === 'left' ? -8 : player.dir === 'right' ? 8 : 14), tipy = player.y - 22;
  const bob = f.ph === 'bite' ? (Math.sin(T * 25) > 0 ? 2 : 0) : Math.round(Math.sin(T * 4));
  line(tipx, tipy, f.bx, f.by - 2 + bob, 'rgba(240,240,240,0.9)', dv.y === 0 ? 5 : 2);
  R(f.bx - 1, f.by - 3 + bob, 3, 3, '#e33'); R(f.bx - 1, f.by + bob, 3, 1, '#fff');
}
function renderFishingUi() {
  const f = fishing, w = 150, x = Math.round(W / 2 - w / 2);
  const psy = player.y - Math.round(cam.y);
  let y = psy - 76; if (y < 40) y = Math.min(H - 64, psy + 8);
  panel(x, y, w, f.ph === 'bite' ? 30 : 16, '#2e2838');
  if (f.ph === 'wait') { ctext('ČEKAŠ DA ZAGRIZE' + '.'.repeat(1 + Math.floor(T * 2) % 3), W / 2, y + 5, '#e8e0ff', 1, null); return; }
  if (Math.sin(T * 10) > -0.3) ctext('ZAGRIZLA! KLIKNI U ZELENO!', W / 2, y + 5, '#ffd23f', 1, null);
  const bx = x + 7, bw = w - 14;
  R(bx, y + 16, bw, 8, '#0d0b10'); R(bx + 1, y + 17, bw - 2, 6, '#241f2c');
  const zx = bx + 1 + Math.round((bw - 2) * f.zone), zw = Math.round((bw - 2) * PECANJE_ZONA);
  R(zx, y + 17, zw, 6, '#3fbf4a'); R(zx, y + 17, zw, 1, '#7fe08a');
  const m = 0.5 + Math.sin(f.t * f.spd) * 0.5, mx = bx + 1 + Math.round((bw - 3) * m);
  R(mx - 1, y + 14, 3, 12, '#0d0b10'); R(mx, y + 15, 1, 10, '#ffffff');
}

// =====================================================================
//  MINI IGRA: MEŠENJE TESTA (u pekari)
// =====================================================================
const TESTO_RECEPT = ['BRAŠNO', 'VODA', 'KVASAC', 'SO'];
const TESTO_VREME_MESENJA = 12;    // sekundi za mešenje
const TESTO_KIFLI = 5, TESTO_MAX_KRIVIH = 4, TESTO_ZONA = 0.22, TESTO_BRZINA = 3;
let igrica = null;
function pocniTesto() {
  const dugmad = TESTO_RECEPT.slice().sort(() => Math.random() - 0.5);
  igrica = { tip: 'testo', faza: 'sastojci', dugmad, korak: 0, poruka: '', porukaT: 0, mesi: 0, vreme: TESTO_VREME_MESENJA, zadnja: null, squish: 0, ok: 0, krive: 0, t: 0, zona: 0.3, gotovoT: 0, tresi: 0 };
}
function testoPoruka(s) { igrica.poruka = s; igrica.porukaT = 1.6; }
function testoRect() { return { x: 16, y: 14, w: W - 32, h: H - 28 }; }
function testoDugme(i) { const P = testoRect(), bw = Math.floor((P.w - 30) / 4); return { x: P.x + 10 + i * (bw + 3), y: P.y + P.h - 30, w: bw, h: 20 }; }
function updateTesto(dt) {
  const ig = igrica;
  ig.t += dt; ig.porukaT -= dt; ig.squish *= Math.pow(0.02, dt); ig.tresi = Math.max(0, ig.tresi - dt);
  if (isHit('Escape')) { igrica = null; toast('TESTO ČEKA. VRATI SE KOD STOLA KAD BUDEŠ SPREMAN.'); return; }
  const tap = input.tap, P = testoRect();
  if (ig.faza === 'sastojci') {
    let izbor = -1;
    ['Digit1', 'Digit2', 'Digit3', 'Digit4'].forEach((k, i) => { if (isHit(k)) izbor = i; });
    if (tap) for (let i = 0; i < 4; i++) { const r = testoDugme(i); if (tap.x >= r.x && tap.x < r.x + r.w && tap.y >= r.y && tap.y < r.y + r.h) izbor = i; }
    if (izbor >= 0) {
      if (ig.dugmad[izbor] === TESTO_RECEPT[ig.korak]) { ig.korak++; SFX.pickup(); ig.squish = 1; if (ig.korak >= 4) { ig.faza = 'mesi'; testoPoruka('SAD MESI! NAIZMENIČNO LEVO I DESNO!'); } }
      else { SFX.fail(); ig.tresi = 0.3; testoPoruka('NE! POGLEDAJ RECEPT: SADA IDE ' + TESTO_RECEPT[ig.korak] + '.'); }
    }
  } else if (ig.faza === 'mesi') {
    let strana = null;
    if (isHit('ArrowLeft', 'KeyA')) strana = 'L';
    if (isHit('ArrowRight', 'KeyD')) strana = 'D';
    if (tap) strana = tap.x < P.x + P.w / 2 ? 'L' : 'D';
    if (strana) {
      if (strana !== ig.zadnja) { ig.mesi = Math.min(1, ig.mesi + 0.055); ig.squish = strana === 'L' ? -1 : 1; SFX.step(); }
      else { ig.mesi = Math.max(0, ig.mesi - 0.02); }
      ig.zadnja = strana;
    }
    const gotovo = ig.mesi >= 1;
    ig.mesi = Math.max(0, ig.mesi - dt * 0.04);
    ig.vreme -= dt;
    if (gotovo) { ig.faza = 'oblikuj'; ig.t = 0; ig.zona = 0.15 + Math.random() * 0.6; SFX.quest(); testoPoruka('TESTO JE GLATKO! SAD OBLIKUJ KIFLE.'); }
    else if (ig.vreme <= 0) { SFX.fail(); ig.mesi = 0; ig.vreme = TESTO_VREME_MESENJA; ig.zadnja = null; testoPoruka('TESTO JE JOŠ LEPLJIVO. PROBAJ PONOVO, BRŽE!'); }
  } else if (ig.faza === 'oblikuj') {
    if (isHit('Space', 'KeyE', 'Enter') || tap) {
      const m = 0.5 + Math.sin(ig.t * TESTO_BRZINA) * 0.5;
      if (m >= ig.zona && m <= ig.zona + TESTO_ZONA) { ig.ok++; SFX.coin(); testoPoruka('SAVRŠENA KIFLA!'); }
      else { ig.krive++; SFX.fail(); ig.tresi = 0.25; testoPoruka('KRIVA KIFLA...'); }
      ig.zona = 0.12 + Math.random() * 0.66; ig.t = Math.random() * 3;
      if (ig.ok >= TESTO_KIFLI) { ig.faza = 'gotovo'; ig.gotovoT = 2.2; SFX.catch(); }
      else if (ig.krive >= TESTO_MAX_KRIVIH) { ig.ok = 0; ig.krive = 0; testoPoruka('PREVIŠE KRIVIH. RADE KAŽE: JOŠ JEDNOM!'); }
    }
  } else if (ig.faza === 'gotovo') {
    ig.gotovoT -= dt;
    if (ig.gotovoT <= 0) {
      igrica = null; S.q.rade = 2;
      openDialog([
        say('rade', 'Svaka čast! Ruke ti kao u pravog pekara. Ove kifle idu pravo u peć.'),
        say('rade', 'Evo ti 150 dinara, dve tople kifle i moja stara oklagija. Njom sam terao mačke iz pekare!', { fn: () => { dodajPare(150); dajPredmet('kifla', 2); dajPredmet('oklagija'); questGotov('TESTO JE UMEŠENO'); } }),
      ]);
    }
  }
}
function renderTesto() {
  const ig = igrica, P = testoRect();
  g.fillStyle = 'rgba(10,8,14,0.75)'; g.fillRect(0, 0, W, H);
  const sx = ig.tresi > 0 ? Math.round(Math.sin(T * 80) * 2) : 0;
  panel(P.x + sx, P.y, P.w, P.h, '#3a2e2a');
  ctext('MEŠENJE TESTA', W / 2, P.y + 6, '#ffd23f', 1, null);
  // sto i testo
  const cx = W / 2, cy = P.y + 78;
  R(P.x + 40, cy + 12, P.w - 80, 22, '#8a5a30'); R(P.x + 40, cy + 12, P.w - 80, 3, '#c8965a');
  const sq = ig.squish, rx = Math.round(26 + Math.abs(sq) * 6 + (ig.faza === 'sastojci' ? ig.korak * 2 : 8)), ry = Math.round(14 - Math.abs(sq) * 3);
  if (ig.faza !== 'oblikuj' && ig.faza !== 'gotovo') {
    ell(cx + sq * 4, cy + 10, rx + 2, ry + 2, '#5a3a1a'); ell(cx + sq * 4, cy + 9, rx, ry, ig.faza === 'sastojci' ? '#f0e4c8' : '#f4e0b0');
    ell(cx + sq * 4 - 8, cy + 4, 8, 3, '#fff4dc');
    if (ig.faza === 'mesi') for (let i = 0; i < 6; i++) R(cx - 20 + hrand(i, 1) * 40, cy + 2 + hrand(i, 2) * 12, 2, 1, ig.mesi > 0.6 ? '#f8ead0' : '#d8c8a0');
  } else {
    // kifle na plehu
    R(cx - 70, cy, 140, 20, '#3a3a44'); R(cx - 68, cy + 2, 136, 16, '#6a6a74');
    for (let i = 0; i < ig.ok; i++) { const kx = cx - 56 + i * 34; R(kx, cy + 6, 22, 8, '#5a2e10'); R(kx + 1, cy + 7, 20, 6, '#e8c890'); R(kx - 3, cy + 9, 4, 5, '#5a2e10'); R(kx + 21, cy + 9, 4, 5, '#5a2e10'); R(kx + 7, cy + 7, 1, 6, '#c8a060'); R(kx + 14, cy + 7, 1, 6, '#c8a060'); }
  }
  // ruke
  if (ig.faza === 'mesi') { const h = Math.round(sq * 6); blob(cx - 26 + h, cy, 7, '#1a1214'); blob(cx - 26 + h, cy, 6, '#f1c093'); blob(cx + 26 + h, cy, 7, '#1a1214'); blob(cx + 26 + h, cy, 6, '#f1c093'); }

  if (ig.faza === 'sastojci') {
    // recept na tabli
    panel(P.x + 10, P.y + 18, 86, 58, '#2a3a2a');
    glyphs('RECEPT:', P.x + 16, P.y + 23, '#ffd23f', 1);
    TESTO_RECEPT.forEach((s, i) => glyphs((i + 1) + '. ' + s, P.x + 16, P.y + 34 + i * 9, i < ig.korak ? '#7fe08a' : '#f4f4f4', 1));
    ctext('DODAJ SASTOJKE PO REDU (TASTERI 1-4 ILI DODIR)', W / 2, P.y + P.h - 42, '#e8e0ff', 1, null);
    ig.dugmad.forEach((s, i) => { const r = testoDugme(i); panel(r.x, r.y, r.w, r.h, '#55497a'); ctext((i + 1) + ' ' + s, r.x + r.w / 2, r.y + 7, '#ffffff', 1, null); });
  } else if (ig.faza === 'mesi') {
    ctext(input.touch ? 'DODIRUJ NAIZMENIČNO LEVU I DESNU STRANU!' : 'PRITISKAJ NAIZMENIČNO  <-  I  ->  (ILI A I D)!', W / 2, P.y + P.h - 44, '#e8e0ff', 1, null);
    const bw = P.w - 60, bx = P.x + 30, by = P.y + P.h - 30;
    R(bx, by, bw, 10, '#0d0b10'); R(bx + 1, by + 1, Math.round((bw - 2) * ig.mesi), 8, '#e8b860'); R(bx + 1, by + 1, Math.round((bw - 2) * ig.mesi), 2, '#ffe0a0');
    glyphs('VREME: ' + Math.ceil(ig.vreme), P.x + P.w - 60, P.y + 18, ig.vreme < 4 ? '#ff7a6a' : '#ffffff', 1);
    glyphs('<', P.x + 30, cy + 2, Math.sin(T * 8) > 0 ? '#ffd23f' : '#8a7a6a', 2); glyphs('>', P.x + P.w - 38, cy + 2, Math.sin(T * 8) < 0 ? '#ffd23f' : '#8a7a6a', 2);
  } else if (ig.faza === 'oblikuj') {
    ctext('PRITISNI SPACE (ILI DODIR) KAD JE CRTA U ZELENOM', W / 2, P.y + P.h - 44, '#e8e0ff', 1, null);
    glyphs('KIFLE: ' + ig.ok + '/' + TESTO_KIFLI + '   KRIVE: ' + ig.krive + '/' + TESTO_MAX_KRIVIH, P.x + 12, P.y + 18, '#ffffff', 1);
    const bw = P.w - 60, bx = P.x + 30, by = P.y + P.h - 30;
    R(bx, by, bw, 10, '#0d0b10'); R(bx + 1, by + 1, bw - 2, 8, '#241f2c');
    R(bx + 1 + Math.round((bw - 2) * ig.zona), by + 1, Math.round((bw - 2) * TESTO_ZONA), 8, '#3fbf4a');
    const m = 0.5 + Math.sin(ig.t * TESTO_BRZINA) * 0.5, mx = bx + 1 + Math.round((bw - 3) * m);
    R(mx - 1, by - 3, 3, 16, '#0d0b10'); R(mx, by - 2, 1, 14, '#ffffff');
  } else {
    ctext('KIFLE IDU U PEĆ!', W / 2, P.y + P.h - 36, '#7fe08a', 2, null);
  }
  if (ig.porukaT > 0) ctext(ig.poruka, W / 2, P.y + 104 + 18, '#ffd23f', 1, '#1a0a0a');
  glyphs('ESC - PREKINI', P.x + 6, P.y + P.h - 8, '#8a7a9a', 1);
}

// =====================================================================
//  DNEVNIK ZADATAKA, OZNAKE I STRELICA
// =====================================================================
// koji lik daje koji zadatak (za radno vreme)
const LIK_ZADATKA = { ljubica: 'ljubica', rade: 'rade', smilja: 'smilja', zika: 'zika', pera: 'pera', deca: 'luka', ana: 'ana', bane: 'bane', svinja: 'sumar', dvoboj: 'sone', banka: 'desa', stevan: 'stevan', filip: 'filip' };
function spisakZadataka() {
  const q = S.q, L = [];
  const z = (id, ime, stanje, opis) => {
    const d = NPC_DEF[LIK_ZADATKA[id]];         // radno vreme lika uz aktivan zadatak
    if (stanje === 'aktivan' && d) opis += ' ' + d.ime + ' JE TU ' + (d.gdeOpis || radnoVreme(LIK_ZADATKA[id])) + '.';
    L.push({ id, ime, stanje, opis });
  };
  if (q.ljubica) z('ljubica', 'BABINA MAČKA MICA', q.ljubica === 3 ? 'gotov' : 'aktivan',
    q.ljubica === 1 ? 'MICA SE NEGDE SAKRILA. VOLI MIRNA MESTA: PARK, PIJACU, KEJ.' : 'MICA TE PRATI. ODVEDI JE BABI LJUBICI U ULICU LIPA.');
  if (q.rade) z('rade', 'TESTO ZA KIFLE', q.rade === 2 ? 'gotov' : 'aktivan', 'UĐI U PEKARU ZORA NA KORZOU I UMESI TESTO SA RADETOM.');
  if (q.smilja) z('smilja', 'NAMIRNICE ZA TETA SMILJU', q.smilja === 2 ? 'gotov' : 'aktivan',
    'KUPI NA PIJACI: ' + SMILJA_SPISAK.map(t => ITEMS[t].ime + (hasItem(t) ? ' (OK)' : '')).join(', ') + '.');
  if (q.zika) z('zika', 'PISMA ZA ULICU LIPA', q.zika === 2 ? 'gotov' : 'aktivan',
    S.pisma.length ? 'ADRESE: ULICA LIPA ' + S.pisma.join(', ') + '. BICIKL: PRIĐI I E, SIĐEŠ NA B.' : 'SVA PISMA SU STIGLA. JAVI SE ŽIKI.');
  if (q.pera) z('pera', 'CRVI ZA ČIKA PERU', q.pera === 2 ? 'gotov' : 'aktivan', 'IMAŠ ' + koliko('crvi') + '/3 CRVA. KOPAJ HUMKE U PARKU I PREKO REKE. PAZI NA GUSKE!');
  if (q.deca) z('deca', 'ŽMURKE SA DECOM', q.deca === 2 ? 'gotov' : 'aktivan',
    S.nadjena.length < 3 ? 'NAĐENO ' + S.nadjena.length + '/3. KRIJU SE PO CELOM GRADU. AKO TRČIŠ BLIZU, ČUJU TE I POBEGNU!' : 'SVI SU NAĐENI. JAVI SE LUKI I MAŠI U PARKU.');
  if (q.ana) z('ana', 'PIVA ZA ANU', q.ana === 2 ? 'gotov' : 'aktivan', 'ANA JE ISPRED KAFEA KORZO. NATOČI 5 PIVA, BAR 4 SAVRŠENA.');
  if (q.bane) z('bane', 'IZGUBLJENI NOVČANIK', q.bane === 2 ? 'gotov' : 'aktivan', hasItem('novcanik') ? 'ODNESI NOVČANIK BANETU NA VELIKI MOST.' : 'NOVČANIK JE ZATRPAN LIŠĆEM NA ISTOČNOM KEJU. PRETRAŽI GOMILE LIŠĆA.');
  if (q.svinja) z('svinja', 'DIVLJA SVINJA U PARKU', q.svinja === 2 ? 'gotov' : 'aktivan', S.flags.svinjaPala ? 'SVINJA JE SAVLADANA. JAVI SE ŠUMARU MITRU.' : 'SVINJA JE U GRADSKOM PARKU. KAD JURNE, SKLONI SE; KAD SE UMORI, UDRI. KAD BEŽI, JURI JE (SHIFT)!');
  if (q.dvoboj) z('dvoboj', 'DVOBOJ NA TRGU', q.dvoboj === 2 ? 'gotov' : 'aktivan', 'ŠONE TE ČEKA NA TRGU. KAD SE ZAMAHNE, ODMAKNI SE, PA UDRI!');
  if (q.banka) z('banka', 'PLJAČKA BANKE', q.banka === 2 ? 'gotov' : 'aktivan', S.flags.bankaCista ? 'LOPOVI SU SAVLADANI. JAVI SE BAKI DESI.' : 'U BANCI NA OBALSKOJ SU LOPOVI. PONESI NAJJAČE ORUŽJE, OPREMU I HRANU. NAJTEŽA MISIJA!');
  if (q.stevan) z('stevan', 'SAT NA TORNJU', q.stevan === 2 ? 'gotov' : 'aktivan', hasItem('kljuc') ? 'IMAŠ KLJUČ. JAVI SE STEVANU ISPRED CRKVE.' : 'KLJUČ JE NEGDE U GRADSKOJ KUĆI (7-19H). UĐI, PITAJ PORTIRA I PRETRAŽI KANCELARIJE.');
  if (q.filip) z('filip', 'FILIPOVA OLOVKA', q.filip === 2 ? 'gotov' : 'aktivan', hasItem('olovka') ? 'ODNESI OLOVKU FILIPU NA MOST LJUBAVI.' : 'OLOVKA JE NA KLUPI NA KEJU, ISTOČNO OD MOSTA LJUBAVI.');
  return L;
}
// kratki redovi za ekran
function redoviZadataka() {
  if (SV.id === 'aerodrom') return aerodromRed();
  const q = S.q, r = [];
  if (q.ljubica === 1) r.push('NAĐI MAČKU MICU');
  if (q.ljubica === 2) r.push('ODVEDI MICU BABI LJUBICI');
  if (q.rade === 1) r.push('UMESI TESTO U PEKARI');
  if (q.smilja === 1) { const n = SMILJA_SPISAK.filter(hasItem).length; r.push(n < 4 ? 'NAMIRNICE ZA SMILJU (' + n + '/4)' : 'ODNESI NAMIRNICE SMILJI'); }
  if (q.zika === 1) r.push(S.pisma.length ? 'RAZNESI PISMA (' + (PISMA_ADRESE.length - S.pisma.length) + '/' + PISMA_ADRESE.length + ')' : 'JAVI SE POŠTARU ŽIKI');
  if (q.pera === 1) r.push(koliko('crvi') < 3 ? 'NAĐI CRVE (' + koliko('crvi') + '/3)' : 'ODNESI CRVE ČIKA PERI');
  if (q.deca === 1) r.push(S.nadjena.length < 3 ? 'NAĐI DECU (' + S.nadjena.length + '/3)' : 'JAVI SE LUKI I MAŠI');
  if (q.ana === 1) r.push('NATOČI PIVA ZA ANU');
  if (q.bane === 1) r.push(hasItem('novcanik') ? 'VRATI NOVČANIK BANETU' : 'NAĐI NOVČANIK NA KEJU');
  if (q.stevan === 1) r.push(hasItem('kljuc') ? 'NAMESTI SAT SA STEVANOM' : 'NAĐI KLJUČ U GRADSKOJ KUĆI');
  if (q.filip === 1) r.push(hasItem('olovka') ? 'VRATI OLOVKU FILIPU' : 'NAĐI FILIPOVU OLOVKU');
  if (q.svinja === 1) r.push(S.flags.svinjaPala ? 'JAVI SE ŠUMARU MITRU' : 'SAVLADAJ DIVLJU SVINJU');
  if (q.dvoboj === 1) r.push('POBEDI ŠONETA NA TRGU');
  if (q.banka === 1) r.push(S.flags.bankaCista ? 'JAVI SE BAKI DESI' : 'ZAUSTAVI LOPOVE U BANCI');
  return r.slice(0, 4).concat(r.length > 4 ? ['+ JOŠ ' + (r.length - 4) + ' (J)'] : []);
}
// znak iznad glave: '!' novi zadatak, '?' možeš da završiš
function znakLika(n) {
  const q = S.q;
  if (n.id === 'ljubica') return q.ljubica === 0 ? '!' : q.ljubica === 2 ? '?' : null;
  if (n.id === 'rade') return q.rade === 0 ? '!' : q.rade === 1 ? '?' : null;
  if (n.id === 'smilja') return q.smilja === 0 && PIJACA_RADI() ? '!' : q.smilja === 1 && SMILJA_SPISAK.every(hasItem) ? '?' : null;
  if (n.id === 'zika') return q.zika === 0 ? '!' : q.zika === 1 && !S.pisma.length ? '?' : null;
  if (n.id === 'pera') return q.pera === 0 ? '!' : q.pera === 1 && koliko('crvi') >= 3 ? '?' : null;
  if (n.id === 'luka') return q.deca === 0 ? '!' : q.deca === 1 && S.nadjena.length >= 3 ? '?' : null;
  if (n.id === 'ana') return q.ana === 0 ? '!' : q.ana === 1 ? '?' : null;
  if (n.id === 'bane') return q.bane === 0 ? '!' : q.bane === 1 && hasItem('novcanik') ? '?' : null;
  if (n.id === 'stevan') return q.stevan === 0 ? '!' : q.stevan === 1 && hasItem('kljuc') ? '?' : null;
  if (n.id === 'filip') return q.filip === 0 ? '!' : q.filip === 1 && hasItem('olovka') ? '?' : null;
  if (n.id === 'sumar') return q.svinja === 0 ? '!' : q.svinja === 1 && S.flags.svinjaPala ? '?' : null;
  if (n.id === 'sone') return q.dvoboj < 2 ? '!' : null;
  if (n.id === 'desa') return q.banka === 0 ? '!' : q.banka === 1 && S.flags.bankaCista ? '?' : null;
  if (n.id === 'jocke') return !S.dozvola && brojPomoci() >= 3 ? '!' : null;
  if (n.id === 'vesna') return (!S.karta && S.money >= CENA_KARTE) || sveSpremno() ? '!' : null;
  return null;
}
let ciljNijeTu = null;   // npr. 'KONOBARICA ANA DOLAZI U 12H'
// cilj za strelicu: { mapa, x, y } ili null
function ciljZadatka() {
  if (SV.id === 'aerodrom') { ciljNijeTu = null; return aerodromCilj(); }
  const q = S.q, akt = i => q[i] === 1 || (i === 'ljubica' && q.ljubica === 2);
  // prati poslednji započeti zadatak; ako je gotov, prvi sledeći aktivan
  const id = akt(S.prati) ? S.prati : ZADACI.find(akt);
  ciljNijeTu = null;
  const lik = i => {
    const n = NPCS.find(n => n.id === i); if (n && n.vidljiv) return { mapa: n.mapa, x: n.x, y: n.y - 30 };
    const p = dolaziU(i); if (p) ciljNijeTu = NPC_DEF[i].ime + ' ' + p;   // nije tu zbog sata
    return null;
  };
  const tacka = (p, dy = 30) => ({ mapa: 'grad', x: p.x, y: p.y - dy });
  let c = null;
  if (id === 'ljubica' && q.ljubica === 2) c = lik('ljubica') || tacka(MESTA.ljubicaKuca);
  else if (id === 'rade' && q.rade === 1) c = { mapa: 'pekara', x: MESTA.pekaraSto.x, y: MESTA.pekaraSto.y - 40 };
  else if (id === 'smilja' && q.smilja === 1) {
    const fali = SMILJA_SPISAK.find(t => !hasItem(t));
    if (fali) { const p = PRODAVCI.find(p => p.roba.some(r => r[0] === fali)), t = MESTA.tezge[p.tezga]; c = { mapa: 'grad', x: t.x, y: t.y - 44 }; }
    else c = lik('smilja');
  } else if (id === 'zika' && q.zika === 1) {
    if (S.pisma.length) { let b = null, bd = 1e9; for (const n of S.pisma) { const a = MESTA.adrese[n], d = dist(a.x, a.y, player.x, player.y); if (d < bd) { bd = d; b = a; } } c = tacka(b, 34); }
    else c = lik('zika');
  } else if (id === 'pera' && q.pera === 1) {
    if (koliko('crvi') < 3) { let b = null, bd = 1e9; MESTA.humke.forEach((h, i) => { if (S.kopano.includes(i)) return; const d = dist(h.x, h.y, player.x, player.y); if (d < bd) { bd = d; b = h; } }); if (b) c = tacka(b, 18); }
    else c = lik('pera');
  } else if (id === 'deca' && q.deca === 1) {
    if (S.nadjena.length >= 3) c = lik('luka');          // decu moraš sam da nađeš, strelica ne pomaže
  } else if (id === 'ana' && q.ana === 1) c = lik('ana') || tacka(MESTA.kafe, -10);
  else if (id === 'bane' && q.bane === 1) c = hasItem('novcanik') ? lik('bane') : tacka(MESTA.novcanik, 40);
  else if (id === 'svinja' && q.svinja === 1) { const sv = NEPR.find(e => e.kind === 'svinja'); c = S.flags.svinjaPala ? lik('sumar') : sv ? { mapa: 'grad', x: sv.x, y: sv.y - 26 } : null; }
  else if (id === 'dvoboj' && q.dvoboj === 1) c = dvoboj ? null : lik('sone');
  else if (id === 'banka' && q.banka === 1) c = S.flags.bankaCista ? lik('desa') : SV.id === 'banka' ? null : { mapa: 'banka', x: 144, y: 120 };
  else if (id === 'stevan' && q.stevan === 1) c = hasItem('kljuc') ? lik('stevan') : SV.id === 'gradskaKuca' ? null : { mapa: 'gradskaKuca', x: 160, y: 100 };
  else if (id === 'filip' && q.filip === 1) c = hasItem('olovka') ? lik('filip') : tacka(MESTA.kejKlupa, 20);
  else if (!id) {
    // nema aktivnih zadataka: strelica vodi ka glavnom cilju
    if (brojPomoci() === ZADACI.length && !S.dozvola) c = lik('jocke');
    else if (sveSpremno() || (!S.karta && S.money >= CENA_KARTE && S.dozvola && brojPomoci() === ZADACI.length)) c = lik('vesna');
  }
  if (!c) return null;
  if (c.mapa === SV.id) return c;
  if (SV.id === 'grad') { const v = vrataZaMapu(c.mapa); return { mapa: 'grad', x: v.x, y: v.y - 30 }; }
  const u = ulazZaMapu(SV.id);
  return { mapa: SV.id, x: u.x, y: u.y - 20 };
}

let dnevnikOtvoren = false;
function renderDnevnik() {
  g.fillStyle = 'rgba(10,8,14,0.82)'; g.fillRect(0, 0, W, H);
  const pw = Math.min(W - 20, 360), px = Math.round(W / 2 - pw / 2), sir = Math.floor((pw - 24) / 4);
  panel(px, 6, pw, H - 12, '#2e2838');
  ctext('DNEVNIK', W / 2, 11, '#ffd23f', 1, null);
  // glavni cilj
  panel(px + 6, 20, pw - 12, 55, '#3a2e4a');
  glyphs('GLAVNI CILJ: PUTOVANJE NA MORE', px + 11, 24, '#7fe0ff', 1);
  const ck = (ok, s, y) => { R(px + 11, y, 5, 5, ok ? '#7fe08a' : '#5a4a6a'); if (ok) R(px + 12, y + 1, 3, 3, '#2a5a2a'); glyphs(s, px + 20, y, ok ? '#7fe08a' : '#f4f0ff', 1); };
  ck(brojPomoci() === ZADACI.length, 'POMOZI SVIM LJUDIMA U GRADU: ' + brojPomoci() + '/' + ZADACI.length, 34);
  ck(S.dozvola, 'POLOŽI VOZAČKI (AUTOŠKOLA, INSTRUKTOR JOCKE)', 43);
  ck(S.karta, 'AVIONSKA KARTA: ' + (S.karta ? 'KUPLJENA' : S.money + '/' + CENA_KARTE + ' DIN (AGENCIJA MORE)'), 52);
  ck(posle().sef === 2, 'POLICIJA: DŽEPAROŠ' + (posle().dzep === 2 ? ' (UHVAĆEN)' : '') + ', PA POSLEDNJI: ŠEF BANDE', 61);
  let y = 81;
  const L = spisakZadataka(), akt = L.filter(z => z.stanje === 'aktivan'), got = L.filter(z => z.stanje === 'gotov');
  if (!akt.length) { glyphs(got.length === ZADACI.length ? 'SVIMA SI POMOGAO! JOŠ POLICIJA, VOZAČKI I KARTA.' : 'NEMA AKTIVNIH ZADATAKA. TRAŽI LJUDE SA ! IZNAD GLAVE.', px + 11, y, '#a89ec0', 1); y += 12; }
  for (const z of akt) {
    const lines = wrap(z.opis, sir);
    if (y + 10 + lines.length * 8 > H - 40) { glyphs('...', px + 16, y, '#a89ec0', 1); y += 10; break; }
    R(px + 8, y + 1, 4, 4, z.id === S.prati ? '#ffd23f' : '#e8e0ff');
    glyphs(z.ime, px + 16, y, '#ffd23f', 1);
    lines.forEach((l, i) => glyphs(l, px + 16, y + 9 + i * 8, '#e8e0ff', 1));
    y += 12 + lines.length * 8;
  }
  const pom = ZADACI.filter(zavrsen).map(id => IME_ZADATKA[id]);
  if (pom.length) wrap('POMOGAO SI: ' + pom.join(', '), sir).slice(0, 3).forEach((l, i) => glyphs(l, px + 11, Math.max(y + 2, H - 42) + i * 8, '#7fe08a', 1));
  ctext('J ILI DODIR ZA ZATVARANJE', W / 2, H - 15, '#a89ec0', 1, null);
}