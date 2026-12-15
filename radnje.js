'use strict';
// =====================================================================
//  RADNJE I ZGRADE U KOJE MOŽEŠ DA UĐEŠ
//  gradska kuća, banka, kafe, robna kuća, salon, burek, apoteka,
//  knjižara, pošta, autoškola, agencija
// =====================================================================

// ----- nove stvari za kupovinu -----
Object.assign(ITEMS, {
  burek:    { ime: 'BUREK SA MESOM', tip: 'hrana', hp: 45, en: 40, stack: true },
  burekSir: { ime: 'BUREK SA SIROM', tip: 'hrana', hp: 40, en: 45, stack: true },
  jogurt:   { ime: 'JOGURT', tip: 'hrana', hp: 5, en: 20, stack: true },
  kafa:     { ime: 'KAFA', tip: 'hrana', hp: 0, en: 55, stack: true },
  limunada: { ime: 'LIMUNADA', tip: 'hrana', hp: 10, en: 35, stack: true },
  kolac:    { ime: 'KOLAČ', tip: 'hrana', hp: 25, en: 25, stack: true },
  sirup:    { ime: 'SIRUP', tip: 'hrana', hp: 60, en: 0, stack: true },
  vitamini: { ime: 'VITAMINI', tip: 'hrana', hp: 15, en: 70, stack: true },
  flaster:  { ime: 'FLASTER', tip: 'hrana', hp: 25, en: 0, stack: true },
});
function ikona3(n, x, y) {
  if (n === 'burek' || n === 'burekSir') { R(x, y + 4, 12, 8, '#5a2e10'); R(x + 1, y + 5, 10, 6, n === 'burek' ? '#d89a48' : '#e8c070'); for (let k = 0; k < 3; k++) R(x + 2, y + 6 + k * 2, 8, 1, '#b07028'); R(x + 1, y + 11, 10, 1, '#c0c0c8'); return true; }
  if (n === 'jogurt') { R(x + 3, y + 2, 6, 10, '#3a3a44'); R(x + 4, y + 3, 4, 8, '#f4f4f8'); R(x + 4, y + 6, 4, 2, '#2f64d6'); R(x + 4, y + 2, 4, 1, '#2f64d6'); return true; }
  if (n === 'kafa') { R(x + 2, y + 5, 8, 6, '#1a1a1e'); R(x + 3, y + 6, 6, 4, '#f4f4f4'); R(x + 3, y + 6, 6, 1, '#5a3010'); R(x + 9, y + 6, 2, 3, '#1a1a1e'); R(x + 4, y + 2, 1, 2, '#c8c8d0'); R(x + 7, y + 1, 1, 2, '#c8c8d0'); return true; }
  if (n === 'limunada') { R(x + 3, y + 2, 7, 10, '#3a3a44'); R(x + 4, y + 3, 5, 8, '#f8f0a0'); R(x + 4, y + 3, 5, 2, '#ffffff'); blob(x + 9, y + 3, 2, '#f0d020'); R(x + 6, y, 1, 4, '#e04a4a'); return true; }
  if (n === 'kolac') { R(x + 1, y + 5, 10, 7, '#5a2e10'); R(x + 2, y + 6, 8, 2, '#f4e0f0'); R(x + 2, y + 8, 8, 3, '#7a3a1a'); blob(x + 6, y + 4, 2, '#d43a3a'); return true; }
  if (n === 'sirup') { R(x + 3, y + 3, 6, 9, '#3a1a1a'); R(x + 4, y + 4, 4, 7, '#c0392b'); R(x + 4, y + 7, 4, 2, '#f4f4f4'); R(x + 4, y + 1, 4, 3, '#f4f4f4'); return true; }
  if (n === 'vitamini') { R(x + 2, y + 3, 8, 9, '#1a3a1a'); R(x + 3, y + 4, 6, 7, '#f0a020'); R(x + 3, y + 6, 6, 2, '#ffffff'); R(x + 2, y + 1, 8, 3, '#3f9a4a'); return true; }
  if (n === 'flaster') { R(x + 1, y + 4, 10, 5, '#8a6a4a'); R(x + 2, y + 5, 8, 3, '#e8c8a0'); R(x + 4, y + 5, 4, 3, '#f4f4f4'); return true; }
  return false;
}

// ----- garderoba (samo izgled, bez odbrane) -----
const ODECA_DELOVI = [['majica', 'MAJICA'], ['jakna', 'JAKNA'], ['pantalone', 'PANTALONE'], ['patike', 'PATIKE'], ['kapa', 'KAPA'], ['naocare', 'NAOČARE'], ['lancic', 'LANČIĆ']];
const ODECA = {
  m_crvena:   { ime: 'CRVENA MAJICA', deo: 'majica', cena: 150, o: { shirt: '#d83a3a', short: true } },
  m_zuta:     { ime: 'ŽUTA MAJICA', deo: 'majica', cena: 150, o: { shirt: '#f0c030', short: true } },
  m_crna:     { ime: 'CRNA MAJICA', deo: 'majica', cena: 150, o: { shirt: '#1d1d22', short: true } },
  m_bela:     { ime: 'BELA KOŠULJA', deo: 'majica', cena: 250, o: { shirt: '#f4f4f4' } },
  m_havaj:    { ime: 'HAVAJSKA KOŠULJA', deo: 'majica', cena: 300, o: { shirt: '#f07a2a', short: true, sleeve: '#3f9a4a' } },
  m_trenerka: { ime: 'GORNJI DEO TRENERKE', deo: 'majica', cena: 350, o: { shirt: '#1a2a6a', stripe: true } },
  j_koza:     { ime: 'KOŽNA JAKNA', deo: 'jakna', cena: 600, o: { vest: '#2a1a12' } },
  j_teksas:   { ime: 'TEKSAS JAKNA', deo: 'jakna', cena: 450, o: { vest: '#3a5a9a' } },
  j_strik:    { ime: 'ŠTRIKANI PRSLUK', deo: 'jakna', cena: 300, o: { vest: '#8a3a3a' } },
  p_farmerke: { ime: 'FARMERKE', deo: 'pantalone', cena: 300, o: { pants: '#2f4a8a' } },
  p_crne:     { ime: 'CRNE PANTALONE', deo: 'pantalone', cena: 300, o: { pants: '#1a1a1a' } },
  p_bez:      { ime: 'BEŽ PANTALONE', deo: 'pantalone', cena: 250, o: { pants: '#c8b080' } },
  p_trenerka: { ime: 'DONJI DEO TRENERKE', deo: 'pantalone', cena: 250, o: { pants: '#1a2a6a' } },
  s_bele:     { ime: 'BELE PATIKE', deo: 'patike', cena: 200, o: { shoes: '#f4f4f4' } },
  s_crvene:   { ime: 'CRVENE PATIKE', deo: 'patike', cena: 200, o: { shoes: '#d83a3a' } },
  s_crne:     { ime: 'CRNE CIPELE', deo: 'patike', cena: 250, o: { shoes: '#1a1a1a' } },
  s_zute:     { ime: 'ŽUTE PATIKE', deo: 'patike', cena: 200, o: { shoes: '#f0c030' } },
  k_crveni:   { ime: 'CRVENI KAČKET', deo: 'kapa', cena: 150, o: { hat: 'cap', hatC: '#d43a3a' } },
  k_unazad:   { ime: 'KAČKET UNAZAD', deo: 'kapa', cena: 150, o: { hat: 'capBack', hatC: '#1d1d22' } },
  k_sajkaca:  { ime: 'ŠAJKAČA', deo: 'kapa', cena: 350, o: { hat: 'sajkaca' } },
  k_marama:   { ime: 'MARAMA', deo: 'kapa', cena: 120, o: { hat: 'marama', hatC: '#2f64d6' } },
  n_sunce:    { ime: 'NAOČARE ZA SUNCE', deo: 'naocare', cena: 250, o: { glasses: true } },
  l_zlatni:   { ime: 'ZLATNI LANČIĆ', deo: 'lancic', cena: 500, o: { chain: true } },
};
function odeca() { if (!S.odeca) S.odeca = { imam: [], nosi: {} }; return S.odeca; }
function primeniOdecu(o) {
  if (!S || !S.odeca) return o;
  for (const d in S.odeca.nosi) { const id = S.odeca.nosi[d]; if (id && ODECA[id]) Object.assign(o, ODECA[id].o); }
  return o;
}

// =====================================================================
//  POPIS ZGRADA: vrata u gradu, radno vreme, ulaz unutra
// =====================================================================
const RADNJE = {
  gradskaKuca: { ime: 'GRADSKA KUĆA', vrata: () => MESTA.gradskaKuca, od: 7, do: 19 },
  banka:       { ime: 'BANKA', vrata: () => MESTA.banka, od: 8, do: 20 },
  kafe:        { ime: 'KAFE KORZO', vrata: () => MESTA.kafe, od: 7, do: 23 },
  robna:       { ime: 'ROBNA KUĆA', vrata: () => MESTA.robna, od: 9, do: 21 },
  salon:       { ime: 'SALON NADA', vrata: () => MESTA.salon, od: 9, do: 19 },
  burek:       { ime: 'BUREK', vrata: () => MESTA.burek, od: 6, do: 22 },
  apoteka:     { ime: 'APOTEKA', vrata: () => MESTA.apoteka, od: 7, do: 21 },
  knjizara:    { ime: 'KNJIŽARA', vrata: () => MESTA.knjizara, od: 9, do: 20 },
  posta:       { ime: 'POŠTA', vrata: () => MESTA.posta, od: 7, do: 19 },
  autoskola:   { ime: 'AUTOŠKOLA', vrata: () => MESTA.autoskola, od: 8, do: 18 },
  agencija:    { ime: 'AGENCIJA MORE', vrata: () => MESTA.agencija, od: 8, do: 20 },
};
// gde su vrata mape u gradu i gde staneš kad uđeš (i za stare mape)
function vrataZaMapu(id) {
  if (id === 'pekara') return MESTA.pekaraVrata;
  if (id === 'kuca') return MESTA.mojaKuca;
  if (id === 'aerodrom') return MESTA.agencija;
  return RADNJE[id] ? RADNJE[id].vrata() : MESTA.mojaKuca;
}
function ulazZaMapu(id) {
  if (id === 'pekara') return MESTA.pekaraUlaz;
  if (id === 'kuca') return MESTA.kucaUlaz;
  if (id === 'banka') return MESTA.bankaUlaz;
  const m = MAPE[id]; return m && m.ulaz ? m.ulaz : MESTA.kucaUlaz;
}
function bankaPljacka() { return S.q.banka === 1 && !S.flags.bankaCista; }
function udjiU(id) {
  const r = RADNJE[id];
  if (r.zakljucan && r.zakljucan()) { toast('ZAKLJUČANO. NA VRATIMA JE VELIKI KATANAC.', '#ffb070'); SFX.fail(); return; }
  if (!(id === 'banka' && bankaPljacka()) && !izmedju(r.od, r.do)) { toast(r.ime + ' JE ZATVORENA. RADI OD ' + r.od + ' DO ' + r.do + 'H.', '#ffb070'); SFX.fail(); return; }
  const u = ulazZaMapu(id); promeniMapu(id, u.x, u.y - 4, 'up');
}

// ----- osoblje (crta se i stoji iza pulta) -----
const L_OSOBLJE = {
  portir:    { hairStyle: 'bald', hair: '#8a8a8a', mustache: true, mustacheC: '#8a8a8a', shirt: '#4a5a6a', pants: '#2a2a34', glasses: true },
  bankarka:  { hairStyle: 'slick', hair: '#1a1a1a', shirt: '#f4f4f4', vest: '#1a4a3a', pants: '#1a1a2a' },
  bankar:    { hairStyle: 'short', hair: '#6b3b1e', shirt: '#f4f4f4', vest: '#2a2a34', pants: '#2a2a34', glasses: true },
  sanker:    { hairStyle: 'curly', hair: '#1a1a1a', shirt: '#f4f4f4', apron: '#1a1a1e', pants: '#1a1a1a', stubble: true },
  prodavac:  { hairStyle: 'long', hair: '#c08a3e', shirt: '#3a5a9a', pants: '#1a1a2a', chain: true },
  frizerka:  { hairStyle: 'curly', hair: '#c0392b', shirt: '#c84a9a', apron: '#f4f4f4', pants: '#1a1a2a' },
  burekdzija:{ hairStyle: 'short', hair: '#1a1a1a', mustache: true, shirt: '#f4f4f4', apron: '#f4f4f4', pants: '#4a4a56' },
  apotekarka:{ hairStyle: 'long', hair: '#e8d070', shirt: '#f4f4f4', apron: '#f4f4f4', pants: '#3a5a9a', glasses: true },
  biblioteka:{ hairStyle: 'slick', hair: '#b9b9b9', shirt: '#8a4ad0', pants: '#33395a', glasses: true },
  postarka:  { hairStyle: 'long', hair: '#4a2f1d', shirt: '#f0c030', pants: '#1a1a2a' },
  sekretarica:{ hairStyle: 'curly', hair: '#e8d070', shirt: '#2a6ad0', pants: '#1a1a2a' },
  agent:     { hairStyle: 'slick', hair: '#4a2f1d', shirt: '#2ab0d0', pants: '#f4f4f4', glasses: true },
};
const kaze = (o, text, extra) => say(null, text, Object.assign({ ime: o.ime, look: o.look }, extra || {}));

// =====================================================================
//  ZGRADE IZNUTRA
// =====================================================================
function sobaOsnova(id, w, h, pod) {
  SV = MAPE[id] = novaMapa(id, w, h);
  SV.indoor = true; SV.tilef = pod || null;
  fillT(0, 0, w - 1, h - 1, TL.WALL);
  fillT(1, 1, w - 2, 2, TL.FACE);
  fillT(1, 3, w - 2, h - 2, TL.TILEF);
  const mx = Math.floor(w / 2) - 1; fillT(mx, h - 1, mx + 1, h - 1, TL.MAT);
  SV.ulaz = { x: w * 8, y: (h - 1) * 16 - 2 };
  SV.osoblje = []; SV.mesta = [];
  const ime = RADNJE[id].ime;
  SV.zone.push({ x0: 0, y0: 0, x1: SV.pw, y1: SV.ph, ime });
  SV.natpis = ime;
}
function sobaKraj() {
  for (const o of SV.osoblje) SV.rects.push({ x: o.x - 5, y: o.y - 5, w: 10, h: 5 });
  SV.bg = makeSpr(SV.pw, SV.ph, () => {
    for (let ty = 0; ty < SV.h; ty++) for (let tx = 0; tx < SV.w; tx++) drawTile(SV.tiles[ty * SV.w + tx], tx, ty);
    for (const d of SV.decals) d();
  });
}
// nameštaj: x levo, y dno (po dnu se sortira), rect = prepreka
function namestaj(kljuc, w, h, art, x, y, rect) { addObj(sprite(kljuc, w, h, art), null, x, y - h, y, rect || null); }
function pult(x, y, w) { namestaj('pult' + w, w + 4, 34, () => bankaPultArt(2, 32, w), x - 2, y, { x, y: y - 14, w, h: 14 }); }
function saksija(x, y) { namestaj('saksija', 16, 20, () => plantArt(8, 18), x - 8, y, { x: x - 6, y: y - 8, w: 12, h: 8 }); }
// osoba iza pulta: crta se malo više da joj se vidi glava i ramena
function osoba(ime, look, x, y, dir, tacka, label, fn, uslov) { SV.osoblje.push({ ime, look, x, y: y - 6, dir, tacka, label, fn, uslov }); }

function buildRadnje() {
  // ---- gradska kuća: portir i kancelarije gde se traži ključ ----
  sobaOsnova('gradskaKuca', 20, 12, 'drvo');
  pult(40, 132, 72);
  osoba('PORTIR', L_OSOBLJE.portir, 76, 114, 'down', { x: 76, y: 144 }, 'PRIČAJ', portirRazgovor);
  namestaj('fioka', 20, 30, () => fiokaArt(), 22, 64, { x: 22, y: 52, w: 18, h: 12 });
  namestaj('ormar', 32, 46, () => ormarArt(2, 44), 120, 64, { x: 122, y: 52, w: 28, h: 12 });
  namestaj('policaFasc', 50, 40, () => policaArt(50, 40, 'fascikle', 3), 196, 58, { x: 198, y: 46, w: 46, h: 12 });
  namestaj('stoKuca', 44, 30, () => stoKucaArt(4, 28), 234, 132, { x: 238, y: 118, w: 36, h: 14 });
  namestaj('fioka', 20, 30, () => fiokaArt(), 280, 64, { x: 280, y: 52, w: 18, h: 12 });
  namestaj('kanta', 12, 14, () => kantaArt(), 190, 150, { x: 190, y: 142, w: 12, h: 8 });
  saksija(24, 170); saksija(296, 170);
  SV.decals.push(() => { for (const x of [70, 250]) { R(x, 18, 22, 30, '#3a2418'); R(x + 2, 20, 18, 28, '#7a5a38'); R(x + 15, 34, 2, 2, '#ffd23f'); } });
  MESTA.kljucMesta = [{ x: 31, y: 76, l: 'PRETRAŽI FIOKE' }, { x: 136, y: 76, l: 'PRETRAŽI ORMAR' }, { x: 220, y: 70, l: 'PRETRAŽI POLICU' },
    { x: 256, y: 146, l: 'PRETRAŽI STO' }, { x: 289, y: 76, l: 'PRETRAŽI FIOKE' }, { x: 196, y: 160, l: 'PRETRAŽI KANTU' }];
  sobaKraj();

  // ---- banka: dodaj službenike na postojeću mapu ----
  SV = MAPE.banka; SV.osoblje = [];
  osoba('BANKARKA', L_OSOBLJE.bankarka, 68, 66, 'down', { x: 68, y: 96 }, 'ŠALTER: ŠTEDNJA', bankaRazgovor, () => !bankaPljacka());
  osoba('BANKAR', L_OSOBLJE.bankar, 220, 66, 'down', { x: 220, y: 96 }, 'PRIČAJ', o => openDialog([kaze(o, pick(['Za štednju je koleginica levo. Ja radim samo kredite, a vi ste premladi za kredit.', 'Pare u banci su na sigurnom. Pare u džepu su... pa, u džepu.', 'Posle one pljačke stavili smo novu bravu. Tri brave, zapravo.']))]), () => !bankaPljacka());
  for (const o of SV.osoblje) SV.rects.push({ x: o.x - 5, y: o.y - 5, w: 10, h: 5 });

  // ---- kafe korzo ----
  sobaOsnova('kafe', 16, 10);
  SV.decals.push(() => policaArt(96, 26, 'flase', 1, 92, 20));
  pult(84, 76, 96);
  osoba('ŠANKER LAZA', L_OSOBLJE.sanker, 132, 58, 'down', { x: 132, y: 88 }, 'NARUČI', o => ponudaRadnja(o, [['kafa', 80], ['limunada', 100], ['kolac', 120], ['sok', 70]], pick(['Izvol\'te, šta pijemo danas?', 'Kafa je sveža, kolač je od jutros!'])));
  for (const [x, y] of [[24, 110], [24, 146], [100, 146], [180, 146]]) namestaj('stoKafe', 34, 24, () => stoKafeArt(), x, y, { x: x + 6, y: y - 10, w: 22, h: 10 });
  saksija(232, 140); saksija(22, 62);
  sobaKraj();

  // ---- robna kuća: garderoba i kabina ----
  sobaOsnova('robna', 18, 11, 'aero');
  pult(20, 76, 72);
  osoba('PRODAVAČICA', L_OSOBLJE.prodavac, 56, 58, 'down', { x: 56, y: 88 }, 'KUPI GARDEROBU', prodavnicaOdece);
  for (const [x, y, s] of [[108, 78, 1], [172, 78, 2], [108, 128, 3], [172, 128, 4]]) namestaj('vesalica' + s, 50, 34, () => vesalicaArt(s), x, y, { x: x + 2, y: y - 6, w: 46, h: 6 });
  namestaj('kabina', 34, 48, () => kabinaArt(), 234, 70, { x: 234, y: 54, w: 34, h: 16 });
  namestaj('policaPatike', 50, 30, () => policaArt(50, 30, 'patike', 5), 20, 150, { x: 20, y: 138, w: 50, h: 12 });
  SV.mesta.push({ x: 251, y: 84, l: 'KABINA: PRESVUCI SE', fn: otvoriKabinu });
  sobaKraj();

  // ---- salon nada: frizura i boja kose ----
  sobaOsnova('salon', 14, 9);
  for (const x of [26, 76]) namestaj('ogledalo', 30, 42, () => ogledaloArt(), x, 66, { x: x + 4, y: 54, w: 22, h: 12 });
  osoba('FRIZERKA NADA', L_OSOBLJE.frizerka, 148, 64, 'down', { x: 148, y: 90 }, 'NOVA FRIZURA', salonRazgovor);
  namestaj('klupaAero', 82, 20, () => klupaAeroArt(), 132, 124, { x: 134, y: 114, w: 76, h: 10 });
  saksija(20, 124);
  sobaKraj();

  // ---- burek ----
  sobaOsnova('burek', 12, 9);
  pult(30, 76, 120);
  osoba('BUREKDŽIJA', L_OSOBLJE.burekdzija, 90, 58, 'down', { x: 90, y: 88 }, 'KUPI', o => ponudaRadnja(o, [['burek', 150], ['burekSir', 130], ['jogurt', 50]], pick(['Burek je vruć, sad je izašao! Sa mesom ili sa sirom?', 'Nema boljeg bureka u Ravnogradu. Ni u okrugu!'])));
  for (const [x, y] of [[14, 124], [144, 124]]) namestaj('stoKafe', 34, 24, () => stoKafeArt(), x, y, { x: x + 6, y: y - 10, w: 22, h: 10 });
  sobaKraj();

  // ---- apoteka ----
  sobaOsnova('apoteka', 12, 9, 'aero');
  SV.decals.push(() => { policaArt(56, 24, 'lekovi', 2, 18, 22); policaArt(56, 24, 'lekovi', 7, 118, 22); R(86, 24, 20, 20, '#2a7a4a'); R(93, 27, 6, 14, '#ffffff'); R(89, 31, 14, 6, '#ffffff'); });
  pult(40, 80, 112);
  osoba('APOTEKARKA', L_OSOBLJE.apotekarka, 96, 62, 'down', { x: 96, y: 92 }, 'KUPI', o => ponudaRadnja(o, [['sirup', 250], ['vitamini', 200], ['flaster', 80]], 'Dobar dan! Sirup vraća najviše života, vitamini daju energiju, a flaster je za sitne povrede.'));
  saksija(20, 124); saksija(172, 124);
  sobaKraj();

  // ---- knjižara: bibliotekarka ----
  sobaOsnova('knjizara', 14, 9, 'drvo');
  namestaj('policaKnjige1', 64, 40, () => policaArt(64, 40, 'knjige', 11), 18, 60, { x: 18, y: 48, w: 64, h: 12 });
  namestaj('policaKnjige2', 64, 40, () => policaArt(64, 40, 'knjige', 23), 142, 60, { x: 142, y: 48, w: 64, h: 12 });
  namestaj('stoKuca', 44, 30, () => stoKucaArt(4, 28), 90, 84, { x: 94, y: 70, w: 36, h: 14 });
  osoba('BIBLIOTEKARKA', L_OSOBLJE.biblioteka, 112, 64, 'down', { x: 112, y: 96 }, 'PRIČAJ', bibliotekarka);
  namestaj('policaKnjige3', 40, 30, () => policaArt(40, 30, 'knjige', 31), 18, 128, { x: 18, y: 116, w: 40, h: 12 });
  sobaKraj();

  // ---- pošta: napiši i pošalji pismo ----
  sobaOsnova('posta', 14, 9);
  pult(64, 76, 112);
  osoba('SLUŽBENICA', L_OSOBLJE.postarka, 120, 58, 'down', { x: 120, y: 88 }, 'POŠALJI PISMO', postaRazgovor);
  namestaj('sanduce', 16, 26, () => sanduceArt(), 22, 84, { x: 22, y: 74, w: 16, h: 10 });
  namestaj('vreca', 20, 22, () => vrecaArt(10, 20), 186, 124, { x: 188, y: 114, w: 16, h: 10 });
  namestaj('vreca', 20, 22, () => vrecaArt(10, 20), 168, 128, { x: 170, y: 118, w: 16, h: 10 });
  sobaKraj();

  // ---- autoškola: učionica ----
  sobaOsnova('autoskola', 14, 9);
  SV.decals.push(() => { R(60, 18, 84, 28, '#3a2418'); R(62, 20, 80, 24, '#2a4a3a'); glyphs('STOP!', 70, 24, '#f4f4f4', 1); R(108, 24, 10, 10, '#d43a3a'); R(124, 24, 10, 10, '#f0c030'); glyphs('50', 72, 34, '#f4f4f4', 1); });
  for (const [x, y] of [[36, 98], [120, 98], [36, 126], [120, 126]]) namestaj('klupaSkola', 40, 20, () => klupaSkolaArt(), x, y, { x: x + 2, y: y - 8, w: 36, h: 8 });
  namestaj('stoKuca', 44, 30, () => stoKucaArt(4, 28), 166, 76, { x: 170, y: 62, w: 36, h: 14 });
  osoba('SEKRETARICA', L_OSOBLJE.sekretarica, 188, 58, 'down', { x: 188, y: 88 }, 'VEŽBAJ TEORIJU', vezbajTeoriju);
  sobaKraj();

  // ---- agencija more ----
  sobaOsnova('agencija', 12, 9);
  SV.decals.push(() => { for (const x of [20, 140]) { R(x, 18, 32, 26, '#1a1a1e'); R(x + 1, 19, 30, 12, '#5ab8f0'); R(x + 1, 31, 30, 6, '#2a8ad0'); R(x + 1, 37, 30, 6, '#e0c890'); blob(x + 24, 24, 3, '#ffd23f'); } });
  namestaj('stoKuca', 44, 30, () => stoKucaArt(4, 28), 74, 84, { x: 78, y: 70, w: 36, h: 14 });
  osoba('AGENT RAJKO', L_OSOBLJE.agent, 96, 64, 'down', { x: 96, y: 96 }, 'PRIČAJ', agentRazgovor);
  saksija(20, 124); saksija(172, 124);
  sobaKraj();
}

// ----- šta može da se uradi (vrata u gradu, osoblje, mesta unutra) -----
function radnjeRadnje(L) {
  posleRadnje(L);            // posle.js
  if (SV.id === 'grad') {
    for (const id in RADNJE) {
      const v = RADNJE[id].vrata(); if (!v) continue;
      L.push({ x: v.x, y: v.y + 6, r: 18, lx: v.x, ly: v.y - 26, label: id === 'banka' && bankaPljacka() ? 'UĐI U BANKU' : RADNJE[id].zakljucan && RADNJE[id].zakljucan() ? 'ZAKLJUČANO' : 'UĐI: ' + RADNJE[id].ime, fn: () => udjiU(id) });
    }
    return;
  }
  for (const o of SV.osoblje || []) {
    if (o.uslov && !o.uslov()) continue;
    const t = o.tacka; L.push({ x: t.x, y: t.y, r: 24, lx: o.x, ly: o.y - 34, label: o.label, fn: () => o.fn(o) });
  }
  for (const m of SV.mesta || []) L.push({ x: m.x, y: m.y, r: 22, lx: m.x, ly: m.y - 30, label: m.l, fn: m.fn });
  if (SV.id === 'gradskaKuca' && traziKljuc()) MESTA.kljucMesta.forEach((p, i) => {
    if ((S.flags.kljucTrazeno || []).includes(i)) return;
    L.push({ x: p.x, y: p.y, r: 20, lx: p.x, ly: p.y - 26, label: p.l, fn: () => pretraziZaKljuc(i) });
  });
}
function osobljeZaCrtanje(list) {
  posleZaCrtanje(list);
  if (SV.natpis) list.push({ y: 1e9, f: () => natpisZid(SV.pw / 2, 20, SV.natpis) });     // natpis uvek preko nameštaja
  for (const o of SV.osoblje || []) { if (o.uslov && !o.uslov()) continue; list.push({ y: o.y, f: () => chibi(o.x, o.y, o.look, o.dir, 0, 1) }); }
}

// ----- kupovina kod osoblja -----
function kupiRadnja(o, t, cena) {
  if (S.money < cena) { openDialog([kaze(o, 'Nemaš dovoljno para. Treba ' + cena + ' dinara.' + (S.stednja ? ' U banci imaš ' + S.stednja + ' din.' : ''))]); return false; }
  if (!imaMesta(t)) { openDialog([kaze(o, 'Torba ti je puna! Napravi mesta pa dođi.')]); return false; }
  S.money -= cena; addItem(t); SFX.coin();
  efekti.push({ t: 'broj', x: player.x, y: player.y - 36, s: '-' + cena + ' DIN', c: '#ff9a7a', life: 1.2 });
  toast('KUPIO SI: ' + ITEMS[t].ime + ' (' + opisPredmeta(t) + ')', '#7fe08a');
  return true;
}
function ponudaRadnja(o, roba, pozdrav) {
  const ch = roba.map(([t, c]) => ({ t: ITEMS[t].ime + '  ' + c + ' DIN', fn: () => { if (kupiRadnja(o, t, c)) ponudaRadnja(o, roba, 'Hvala! Još nešto?'); } }));
  ch.push({ t: 'NIŠTA, HVALA', fn: null });
  openDialog([kaze(o, pozdrav, { choices: ch })]);
}

// ----- gradska kuća: ključ od tornja -----
function traziKljuc() { return S.q.stevan === 1 && !hasItem('kljuc') && !S.flags.kljucNadjen; }
function portirRazgovor(o) {
  if (traziKljuc()) {
    if (S.flags.kljucMesto == null) S.flags.kljucMesto = Math.floor(Math.random() * MESTA.kljucMesta.length);
    openDialog([kaze(o, 'Ključ od tornja? Za Stevana? Bio je ovde negde... Sekretarica ga je sklonila, a sad je na godišnjem.'),
      kaze(o, 'Traži po kancelarijama: fioke, ormar, polica, sto, čak i kanta. Samo nemoj da praviš nered!')]);
    return;
  }
  openDialog([kaze(o, pick(['Gradska kuća radi od 7 do 19. Posle toga samo ja i miševi.', 'Gradonačelnik nije tu. Nikad nije tu, iskreno.', 'Sat na tornju? To je Stevanova briga. Ja čuvam vrata.']))]);
}
function pretraziZaKljuc(i) {
  if (S.flags.kljucMesto == null) S.flags.kljucMesto = Math.floor(Math.random() * MESTA.kljucMesta.length);
  (S.flags.kljucTrazeno = S.flags.kljucTrazeno || []).push(i); SFX.step();
  if (i === S.flags.kljucMesto) { if (dajPredmet('kljuc')) { S.flags.kljucNadjen = true; toast('NAŠAO SI KLJUČ OD TORNJA! ODNESI GA STEVANU.', '#ffe07a'); } else S.flags.kljucTrazeno.pop(); }
  else toast(pick(['SAMO STARI PAPIRI I SPAJALICE.', 'PRAZNO. SAMO PRAŠINA.', 'NAŠAO SI ČIJU SENDVIČ OD PROŠLE NEDELJE. FUJ.', 'NEKA ŠTAMBILJ I TRI OLOVKE. NEMA KLJUČA.']));
  save();
}

// ----- banka: štednja -----
function bankaRazgovor(o) {
  const st = S.stednja || 0;
  const uplati = n => { n = Math.min(n, S.money); if (n <= 0) { openDialog([kaze(o, 'Nemate ništa kod sebe za uplatu.')]); return; } S.money -= n; S.stednja = st + n; SFX.coin(); toast('UPLATIO SI ' + n + ' DIN. U BANCI: ' + S.stednja + ' DIN', '#7fe08a'); save(); };
  const podigni = n => { n = Math.min(n, st); if (n <= 0) { openDialog([kaze(o, 'Na računu nemate ništa.')]); return; } S.stednja = st - n; S.money += n; SFX.coin(); toast('PODIGAO SI ' + n + ' DIN. U BANCI: ' + S.stednja + ' DIN', '#7fe08a'); save(); };
  openDialog([kaze(o, 'Dobar dan! Na računu imate ' + st + ' din, a kod sebe ' + S.money + ' din. Pare u banci ne gubite ni kad padnete u nesvest.', { choices: [
    { t: 'UPLATI SVE', fn: () => uplati(S.money) }, { t: 'UPLATI POLA', fn: () => uplati(Math.floor(S.money / 2)) },
    { t: 'PODIGNI SVE', fn: () => podigni(st) }, { t: 'PODIGNI 500', fn: () => podigni(500) }, { t: 'NIŠTA, HVALA', fn: null }] })]);
}

// ----- robna kuća: kupovina garderobe -----
function prodavnicaOdece(o) {
  const ch = ODECA_DELOVI.map(([d, ime]) => ({ t: ime, fn: () => ponudaOdece(o, d) }));
  ch.push({ t: 'NIŠTA, HVALA', fn: null });
  openDialog([kaze(o, 'Dobro došli! Garderoba ne štiti od udaraca, ali izgledaćete kao milion dinara. Presvlači se u kabini desno.', { choices: ch })]);
}
function ponudaOdece(o, deo) {
  const od = odeca(), ch = [];
  for (const id in ODECA) {
    const it = ODECA[id]; if (it.deo !== deo || it.nagrada) continue;
    const ima = od.imam.includes(id);
    ch.push({ t: it.ime + (ima ? '  (IMAŠ)' : '  ' + it.cena + ' DIN'), fn: () => {
      if (ima) { od.nosi[deo] = id; toast('OBUKAO SI: ' + it.ime, '#7fe08a'); SFX.select(); save(); ponudaOdece(o, deo); return; }
      if (S.money < it.cena) { openDialog([kaze(o, 'Fali vam ' + (it.cena - S.money) + ' dinara za to.')]); return; }
      S.money -= it.cena; od.imam.push(id); od.nosi[deo] = id; SFX.coin();
      efekti.push({ t: 'broj', x: player.x, y: player.y - 36, s: '-' + it.cena + ' DIN', c: '#ff9a7a', life: 1.2 });
      toast('KUPIO SI I OBUKAO: ' + it.ime, '#7fe08a'); save(); ponudaOdece(o, deo);
    } });
  }
  ch.push({ t: 'NAZAD', fn: () => prodavnicaOdece(o) });
  openDialog([kaze(o, 'Izaberite. Kupljeno odmah oblačite, a u kabini možete da se presvučete kako hoćete.', { choices: ch })]);
}

// ----- kabina: presvlačenje (samo izgled) -----
let kabina = null;
function otvoriKabinu() { odeca(); kabina = { red: 0, rot: 0 }; SFX.select(); }
function kabinaOpcije(deo) { return [null].concat(odeca().imam.filter(id => ODECA[id].deo === deo)); }
function kabinaMenjaj(red, d) {
  const deo = ODECA_DELOVI[red][0], op = kabinaOpcije(deo), od = odeca();
  const i = Math.max(0, op.indexOf(od.nosi[deo] || null));
  od.nosi[deo] = op[(i + d + op.length) % op.length]; SFX.select();
}
function kabinaRedY(i) { return 40 + i * 18; }
function kabinaGotovoRect() { return { x: 20, y: kabinaRedY(ODECA_DELOVI.length) + 2, w: 170, h: 16 }; }
function updateKabina(dt) {
  const k = kabina, N = ODECA_DELOVI.length; k.rot += dt;
  const zatvori = () => { kabina = null; SFX.select(); save(); };
  if (isHit('Escape', 'Enter', 'KeyE')) { zatvori(); return; }
  if (isHit('ArrowUp', 'KeyW')) { k.red = (k.red + N - 1) % N; SFX.blip(); }
  if (isHit('ArrowDown', 'KeyS')) { k.red = (k.red + 1) % N; SFX.blip(); }
  if (isHit('ArrowLeft', 'KeyA')) kabinaMenjaj(k.red, -1);
  if (isHit('ArrowRight', 'KeyD')) kabinaMenjaj(k.red, 1);
  const p = input.tap; if (!p) return;
  if (uPrav(p, kabinaGotovoRect())) { zatvori(); return; }
  for (let i = 0; i < N; i++) {
    const y = kabinaRedY(i); if (p.y < y - 5 || p.y >= y + 12 || p.x > 196) continue;
    k.red = i; kabinaMenjaj(i, p.x < 110 ? -1 : 1);
  }
}
function renderKabina() {
  g.fillStyle = 'rgba(10,8,14,0.8)'; g.fillRect(0, 0, W, H);
  panel(10, 10, W - 20, H - 20, '#3a3346');
  ctext('KABINA: PRESVUCI SE', W / 2, 18, '#ffd23f', 1, null);
  const od = odeca();
  ODECA_DELOVI.forEach(([deo, ime], i) => {
    const y = kabinaRedY(i), sel = kabina.red === i, id = od.nosi[deo];
    if (sel) R(14, y - 4, 184, 15, 'rgba(255,210,63,0.12)');
    glyphs(ime, 20, y, sel ? '#ffd23f' : '#e8e0ff', 1);
    panel(80, y - 4, 116, 13, '#241f2c'); glyphs('<', 84, y, '#ffd23f', 1); glyphs('>', 190, y, '#ffd23f', 1);
    const v = id ? ODECA[id].ime : (deo === 'majica' || deo === 'pantalone' || deo === 'patike' ? 'MOJE' : 'NIŠTA');
    glyphs(v.length > 18 ? v.slice(0, 18) : v, 138 - tw(v.length > 18 ? v.slice(0, 18) : v) / 2, y, '#ffffff', 1);
  });
  const r = kabinaGotovoRect(); panel(r.x, r.y, r.w, r.h, '#3f8a3a'); ctext('GOTOVO', r.x + r.w / 2, r.y + 5, '#ffffff', 1, null);
  const cx = Math.round(200 + (W - 200) / 2);
  ell(cx, 176, 36, 8, '#1a1420'); ell(cx, 174, 32, 6, '#55497a');
  const dirs = ['down', 'right', 'up', 'left'];
  chibi(cx, 172, igracIzgled(), dirs[Math.floor(((kabina.rot / 1.4) % 4 + 4) % 4)], 0, 4);
  ctext(input.touch ? 'DODIRNI LEVO / DESNO' : 'STRELICE: BIRAJ   ENTER: GOTOVO', W / 2, H - 22, '#a89ec0', 1, null);
}

// ----- salon nada: frizura, boja kose, brada -----
function salonRazgovor(o) {
  if (!S.lik) S.lik = Object.assign({}, LIK_POCETNI);
  const plati = (c, fn) => { if (S.money < c) { openDialog([kaze(o, 'To košta ' + c + ' dinara, dušo. Fali ti ' + (c - S.money) + '.')]); return; } S.money -= c; SFX.coin(); fn(); save(); };
  const IME_BOJA = ['CRNA', 'TAMNOSMEĐA', 'SMEĐA', 'RIĐA', 'PLAVA', 'SEDA', 'CRVENA'];
  openDialog([kaze(o, 'Dobro došao u Salon Nada! Šta radimo danas?', { choices: [
    { t: 'NOVA FRIZURA  200 DIN', fn: () => openDialog([kaze(o, 'Koju frizuru hoćeš?', { choices: LIK.frizure.map(([, ime], i) => ({ t: ime, fn: () => plati(200, () => { S.lik.fr = i; toast('NOVA FRIZURA: ' + ime, '#7fe08a'); openDialog([kaze(o, 'Gotovo! Pogledaj se u ogledalo. Lepota!')]); }) })).concat([{ t: 'ODUSTANI', fn: null }]) })]) },
    { t: 'FARBANJE KOSE  150 DIN', fn: () => openDialog([kaze(o, 'Koja boja?', { choices: LIK.kosa.map((c, i) => ({ t: IME_BOJA[i] || 'BOJA ' + (i + 1), fn: () => plati(150, () => { S.lik.kosa = i; toast('NOVA BOJA KOSE: ' + (IME_BOJA[i] || ''), '#7fe08a'); }) })).concat([{ t: 'ODUSTANI', fn: null }]) })]) },
    { t: 'BRADA I BRKOVI  100 DIN', fn: () => openDialog([kaze(o, 'Šta da ti uredim?', { choices: LIK.brada.map(([, ime], i) => ({ t: ime, fn: () => plati(100, () => { S.lik.brada = i; toast('BRADA: ' + ime, '#7fe08a'); }) })).concat([{ t: 'ODUSTANI', fn: null }]) })]) },
    { t: 'NIŠTA, HVALA', fn: null }] })]);
}

// ----- knjižara: bibliotekarka -----
const KNJIGE = ['„Mačka koja je pojela pijacu“', '„Sto načina da izgubiš ključ“', '„Ribolov za nestrpljive“', '„Guske: tihi neprijatelj“', '„Kako preživeti vozački ispit“', '„More, sunce i burek“'];
const SAVETI = ['Pare čuvaj u banci. Ko padne u nesvest, izgubi pola onoga što nosi kod sebe.', 'Čika Pera plaća dobro za ribu. Soma posebno.', 'U Robnoj kući ima lepe garderobe, a Nada u salonu menja frizuru.', 'Burek vraća najviše života za te pare. Sirup iz apoteke još više.', 'Guske ne napadaju ako ih ne diraš. Uglavnom.', 'Zvezde, kad padne noć, krevet je najbolji prijatelj. Spavanje traje 6 sati.'];
function bibliotekarka(o) {
  openDialog([kaze(o, pick(['Psst, ovo je knjižara, ne vičemo.', 'Dobar dan! Tražite nešto za čitanje?', 'Opet vi! Drago mi je.'])),
    kaze(o, 'Preporučujem vam ' + pick(KNJIGE) + '. Odlična je, plakala sam od smeha.'),
    kaze(o, 'A savet za danas: ' + pick(SAVETI))]);
}

// ----- pošta: napiši pismo nekome -----
function postaRazgovor(o) {
  const primaoci = ['BAKI NA SELU', 'DRUGU IZ ŠKOLE', 'TETKI U INOSTRANSTVU', 'NEKOME NA MORU'];
  const poruke = ['POZDRAV IZ RAVNOGRADA!', 'NEDOSTAJEŠ MI, JAVI SE.', 'USKORO IDEM NA MORE!', 'GUSKE SU ME NAPALE, ALI SAM DOBRO.', 'POSLAĆU TI SLIKU MAČKE MICE.'];
  openDialog([kaze(o, 'Dobar dan! Pismo sa markom je 30 dinara. Kome pišete?', { choices: primaoci.map(p => ({ t: p, fn: () =>
    openDialog([kaze(o, 'A šta da piše u pismu?', { choices: poruke.map(m => ({ t: m, fn: () => {
      if (S.money < 30) { openDialog([kaze(o, 'Marka je 30 dinara, a vi nemate dovoljno. Svratite kasnije.')]); return; }
      S.money -= 30; SFX.coin(); S.flags.pisama = (S.flags.pisama || 0) + 1; save();
      openDialog([say(null, 'Napisao si: „' + m + '“ i stavio pismo u koverat. Adresa: ' + p + '.'),
        kaze(o, 'Lepo! Lupam pečat... BUM. Stiže za par dana. Ovo vam je ' + S.flags.pisama + '. pismo kod nas.')]);
    } })).concat([{ t: 'ODUSTANI', fn: null }]) })]) })).concat([{ t: 'NIŠTA, HVALA', fn: null }]) })]);
}

// ----- autoškola: vežbanje teorije -----
function vezbajTeoriju(o) {
  const [pit, odg] = pick(PITANJA), tacno = odg[0], mes = odg.slice().sort(() => Math.random() - 0.5);
  openDialog([kaze(o, (S.dozvola ? 'Ti već imaš dozvolu, ali ponavljanje ne škodi! ' : 'Instruktor Jocke je napolju. Ajde da vežbamo! ') + pit, { choices: mes.map(a => ({ t: a, fn: () => {
    if (a === tacno) { SFX.coin(); openDialog([kaze(o, 'TAČNO! Bravo. Još jedno?', { choices: [{ t: 'DA', fn: () => vezbajTeoriju(o) }, { t: 'DOSTA ZA DANAS', fn: null }] })]); }
    else { SFX.fail(); openDialog([kaze(o, 'Netačno! Tačan odgovor je: ' + tacno + '. Probaj još jedno?', { choices: [{ t: 'DA', fn: () => vezbajTeoriju(o) }, { t: 'DOSTA ZA DANAS', fn: null }] })]); }
  } })) })]);
}

// ----- agencija more -----
function agentRazgovor(o) {
  openDialog([kaze(o, pick(['Dobro došli u agenciju MORE! Ja sam Rajko, a karte prodaje koleginica Vesna, ispred agencije.', 'More je ove godine toplo ko supa. Garantujem!', 'Let traje kraće nego red u pošti. Bukvalno.'])),
    kaze(o, S.karta ? 'Vidim da imate kartu! Kad sve završite, Vesna vas šalje na aerodrom.' : 'Karta je ' + CENA_KARTE + ' dinara. Štedite pare u banci, da ih ne izgubite usput!')]);
}

// =====================================================================
//  CRTEŽI NAMEŠTAJA
// =====================================================================
function natpisZid(cx, y, s) {
  const w = tw(s) + 10, x = Math.round(cx - w / 2);
  R(x, y - 2, w, 11, '#1a1a1e'); R(x + 1, y - 1, w - 2, 9, '#2e2838'); glyphs(s, x + 5, y + 1, '#ffd23f', 1);
}
function policaArt(w, h, tip, seed, ox = 0, oy = 0) {
  R(ox, oy, w, h, '#2a1a10'); R(ox + 1, oy + 1, w - 2, h - 2, '#6a4a30');
  const n = Math.floor((h - 2) / 10);
  for (let r = 0; r < n; r++) {
    const y = oy + 2 + r * 10; R(ox + 1, y + 8, w - 2, 2, '#3a2418');
    let x = ox + 3, k = 0;
    while (x < ox + w - 4) {
      const v = hrand(seed, r * 31 + k, 3); k++;
      if (tip === 'knjige') { const bw = 2 + Math.floor(v * 3); R(x, y + 1 + Math.floor(v * 2), bw, 7 - Math.floor(v * 2), ['#c0392b', '#2f64d6', '#3f9a4a', '#f0c030', '#8a4ad0', '#e8e0d0'][Math.floor(v * 6)]); x += bw + (v > 0.8 ? 2 : 0); }
      else if (tip === 'flase') { R(x + 1, y + 1, 2, 2, '#2a2a2a'); R(x, y + 3, 4, 5, ['#3a7a3a', '#7a3a1a', '#c8c8d0', '#d8a020'][Math.floor(v * 4)]); x += 6; }
      else if (tip === 'lekovi') { R(x, y + 2, 5, 6, ['#ffffff', '#f0a020', '#2f64d6', '#e04a4a'][Math.floor(v * 4)]); R(x + 1, y + 4, 3, 1, '#3f9a4a'); x += 7; }
      else if (tip === 'patike') { R(x, y + 4, 8, 4, ['#f4f4f4', '#d83a3a', '#1a1a1a', '#f0c030', '#2f64d6'][Math.floor(v * 5)]); R(x, y + 7, 8, 1, '#f4f4f4'); x += 11; }
      else { R(x, y + 1, 6, 7, ['#d8c890', '#a8c8e8', '#e8a8a8'][Math.floor(v * 3)]); R(x + 1, y + 2, 4, 1, '#ffffff'); x += 8; }
    }
  }
}
function fiokaArt() { R(1, 2, 18, 28, '#1a1a1e'); R(2, 3, 16, 26, '#7a7a84'); for (let i = 0; i < 3; i++) { R(3, 4 + i * 8, 14, 7, '#9a9aa4'); R(8, 7 + i * 8, 4, 1, '#3a3a44'); } }
function kantaArt() { R(1, 2, 10, 12, '#1a1a1e'); R(2, 3, 8, 10, '#5a6a7a'); R(3, 3, 6, 2, '#f4f4f4'); R(4, 2, 3, 2, '#e8e0d0'); }
function stoKafeArt() { blob(17, 12, 8, '#1a1a1e'); blob(17, 11, 7, '#c8a070'); R(16, 13, 2, 9, '#3a2418'); R(2, 12, 6, 10, '#3a2418'); R(3, 13, 4, 4, '#a8503a'); R(26, 12, 6, 10, '#3a2418'); R(27, 13, 4, 4, '#a8503a'); blob(14, 9, 2, '#f4f4f4'); }
function vesalicaArt(s) {
  R(2, 4, 46, 2, '#3a3a44'); R(2, 4, 2, 30, '#3a3a44'); R(46, 4, 2, 30, '#3a3a44'); R(0, 32, 50, 2, '#2a2a34');
  for (let i = 0; i < 6; i++) { const c = ['#d83a3a', '#f0c030', '#2f64d6', '#3f9a4a', '#1d1d22', '#f4f4f4', '#c84a9a', '#f07a2a'][(i + s * 3) % 8]; R(6 + i * 7, 6, 1, 2, '#c8c8d0'); R(4 + i * 7, 8, 6, 14, '#1a1a1e'); R(5 + i * 7, 9, 4, 12, c); }
}
function kabinaArt() { R(0, 0, 34, 48, '#1a1a1e'); R(1, 1, 32, 46, '#5a3a6a'); R(1, 1, 32, 4, '#c8a020'); for (let x = 3; x < 33; x += 5) R(x, 6, 3, 40, '#7a4a8a'); R(1, 40, 32, 6, '#3a2a44'); glyphs('KABINA', 4, 8, '#ffd23f', 1); }
function ogledaloArt() { R(4, 0, 22, 20, '#1a1a1e'); R(5, 1, 20, 18, '#c8a020'); R(7, 3, 16, 14, '#bfe0f0'); R(9, 5, 4, 6, '#e8f8ff'); R(8, 24, 14, 10, '#1a1a1e'); R(9, 25, 12, 8, '#8a2a4a'); R(14, 34, 2, 6, '#3a3a44'); R(9, 40, 12, 2, '#3a3a44'); }
function sanduceArt() { R(1, 0, 14, 20, '#1a1a1e'); R(2, 1, 12, 18, '#f0c030'); R(4, 5, 8, 2, '#1a1a1e'); R(5, 11, 6, 3, '#c8302a'); R(6, 20, 4, 6, '#3a3a44'); }
function klupaSkolaArt() { R(2, 2, 36, 8, '#1a1a1e'); R(3, 3, 34, 6, '#c8a070'); R(5, 10, 3, 8, '#3a2418'); R(32, 10, 3, 8, '#3a2418'); R(10, 4, 8, 4, '#f4f4f4'); R(22, 4, 6, 4, '#2f64d6'); }
