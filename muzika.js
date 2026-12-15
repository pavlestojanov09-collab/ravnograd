'use strict';
// =====================================================================
//  MUZIKA, ZVUCI OKOLINE I NOVI ZVUČNI EFEKTI (sve se pravi kodom, bez fajlova)
//  Isti sistem kao u Lukićevu, ali sa novim, originalnim pesmama za Ravnograd.
//  Zapis: 16 koraka = 1 takt. 'A4' nota, 'C4+E4+G4' akord, '-' drži notu, '.' pauza.
//  Bubnjevi: k = bas bubanj, s = doboš, h = činela, o = otvorena činela
// =====================================================================
const MUZIKA_JACINA = 0.45;     // ukupna jačina muzike (0 - 1)
const MUZIKA_PRELAZ = 0.9;      // sekundi za prelaz između pesama
const BORBA_DRZI = 4;           // koliko sekundi muzika za borbu traje posle poslednjeg napada

// ----- instrumenti -----
const INS = {
  pluck:  { w: 'square',   v: 0.032, a: 0.004, d: 0.12, s: 0.25, r: 0.08, lp: 2600 },
  bell:   { w: 'sine',     v: 0.07,  a: 0.004, d: 0.4,  s: 0.3,  r: 0.5 },
  pad:    { w: 'triangle', v: 0.016, a: 0.25,  d: 0.5,  s: 0.8,  r: 0.5 },
  bass:   { w: 'triangle', v: 0.11,  a: 0.004, d: 0.2,  s: 0.6,  r: 0.06 },
  arp:    { w: 'triangle', v: 0.03,  a: 0.004, d: 0.1,  s: 0.3,  r: 0.08 },
  lead:   { w: 'square',   v: 0.03,  a: 0.004, d: 0.08, s: 0.55, r: 0.05, lp: 3200 },
  tiho:   { w: 'square',   v: 0.022, a: 0.02,  d: 0.2,  s: 0.5,  r: 0.2, lp: 1400, vib: 6 },
  grit:   { w: 'sawtooth', v: 0.05,  a: 0.004, d: 0.08, s: 0.5,  r: 0.04, lp: 900 },
  stab:   { w: 'sawtooth', v: 0.014, a: 0.004, d: 0.06, s: 0.3,  r: 0.05, lp: 1800, dual: 7 },
  ep:     { w: 'sine',     v: 0.032, a: 0.006, d: 0.3,  s: 0.4,  r: 0.2 },
  drone:  { w: 'sawtooth', v: 0.026, a: 1.0,   d: 1,    s: 1,    r: 1.0, lp: 300 },
};

// pomoćne: ponavljanje taktova
const rep = (s, n) => Array(n).fill(s).join(' ');
const HOLD = (ch) => ch + ' ' + rep('-', 15);
const UDAR = ['kh . h . sh . h . kh . kh . sh . h .', 'kh . h . sh . h . kh . kh . sh . h .', 'kh . h . sh . h . kh . kh . sh . h .', 'kh . h . sh . h . s s s s s s s s'];

const PESME = {
  // ----- MENI: veselo, F-dur -----
  meni: { bpm: 116, parts: [
    { ins: 'lead', p: [
      'C5 - F5 - A5 - C6 - A5 - F5 - G5 - - -',
      'A5 - G5 - F5 - D5 - C5 - D5 - F5 - - -',
      'Bb5 - A5 - G5 - E5 - C5 - E5 - G5 - Bb5 -',
      'A5 - - - F5 - - - . . . . . . . .',
      'D6 - C6 - A5 - F5 - G5 - A5 - Bb5 - - -',
      'C6 - Bb5 - A5 - G5 - F5 - G5 - A5 - - -',
      'G5 - A5 - Bb5 - G5 - E5 - G5 - C6 - Bb5 -',
      'A5 - - - C6 - - - F5 - - - . . . .' ] },
    { ins: 'bass', p: [
      'F2 . C3 . F2 . C3 . F2 . C3 . F2 . A2 .',
      'D2 . A2 . D2 . A2 . D2 . A2 . D2 . F2 .',
      'C2 . G2 . C2 . G2 . C2 . G2 . C2 . E2 .',
      'F2 . C3 . F2 . C3 . F2 . . . F1 . . .' ] },
    { ins: 'pad', p: [ HOLD('F3+A3+C4'), HOLD('D3+F3+A3'), HOLD('C3+E3+G3+Bb3'), HOLD('F3+A3+C4') ] },
    { dr: true, p: [ 'kh . h . sh . h . kh . h . sh . h h' ] },
  ] },

  // ----- GRAD DANJU: šetnja, G-dur, malo njihanja -----
  dan: { bpm: 96, swing: 0.12, parts: [
    { ins: 'pluck', p: [
      'G4 . B4 . D5 - . . E5 . D5 . B4 . . .',
      'C5 . . . E5 . G5 - . . E5 . C5 . . .',
      'A4 . C5 . F#5 - . . E5 . D5 . C5 . A4 .',
      'B4 - - . D5 . . . G4 - - - . . . .',
      'D5 . E5 . G5 . . . B5 - A5 . G5 . . .',
      'E5 . . . C5 . E5 . G5 - - . . . . .',
      'F#5 . E5 . D5 . C5 . A4 . . . D5 . F#5 .',
      'G5 - - - . . D5 . B4 . G4 - - - . .' ] },
    { ins: 'bass', p: [
      'G2 - . . D2 . . . G2 - . . B1 . . .',
      'C2 - . . G2 . . . C2 - . . E2 . . .',
      'D2 - . . A1 . . . D2 - . . F#2 . . .',
      'G1 - . . D2 . . . G2 - . . D2 . . .' ] },
    { ins: 'pad', p: [ HOLD('G3+B3+D4'), HOLD('C4+E4+G4'), HOLD('D4+F#4+A4+C5'), HOLD('G3+B3+D4') ] },
    { dr: true, v: 0.55, p: [ 'k . h . s . h . k . h k s . h .' ] },
  ] },

  // ----- GRAD NOĆU: mirno, e-mol -----
  noc: { bpm: 70, parts: [
    { ins: 'bell', p: [
      'B4 - - - . . . . E5 - - - . . . .',
      'G5 - - - F#5 - - - E5 - - - . . . .',
      'C5 - - - . . . . E5 - G5 - . . . .',
      'B4 - - - - - - - . . . . . . . .',
      'E5 - - - . . . . B5 - - - A5 - - -',
      'G5 - - - . . . . E5 - - - . . . .',
      'A4 - - - C5 - - - E5 - - - D5 - - -',
      'B4 - - - - - - - D#5 - - - - - - -' ] },
    { ins: 'arp', p: [
      'E3 . G3 . B3 . G3 . E3 . G3 . B3 . G3 .',
      'E3 . G3 . B3 . G3 . E3 . G3 . B3 . G3 .',
      'C3 . E3 . G3 . E3 . C3 . E3 . G3 . E3 .',
      'B2 . D#3 . F#3 . D#3 . B2 . D#3 . F#3 . A3 .' ] },
    { ins: 'bass', p: [ HOLD('E2'), HOLD('E2'), HOLD('C2'), HOLD('B1') ] },
    { dr: true, v: 0.4, p: [ 'k . . . . . h . . . k . . . h .' ] },
  ] },

  // ----- KAFE KORZO: lagani džez -----
  kafe: { bpm: 108, swing: 0.2, parts: [
    { ins: 'ep', p: [
      'F5 . E5 . D5 - C5 . A4 - . . . . . .',
      'B4 . D5 . F5 . A5 - G5 - . . . . . .',
      'E5 - - . G5 . B5 . . . A5 . G5 - E5 .',
      'C#5 - . . E5 . G5 . . . A5 - - - . .' ] },
    { ins: 'bass', p: [
      'D2 . . . F2 . . . A2 . . . C3 . . .',
      'G2 . . . B2 . . . D3 . . . F2 . . .',
      'C2 . . . E2 . . . G2 . . . B2 . . .',
      'A1 . . . C#2 . . . E2 . . . G2 . . .' ] },
    { ins: 'pad', v: 0.8, p: [ HOLD('D3+F3+A3+C4'), HOLD('F3+B3+D4'), HOLD('C3+E3+G3+B3'), HOLD('C#3+E3+G3+A3') ] },
    { dr: true, v: 0.5, p: [ 'h . . h k . h . h . . h k . h .' ] },
  ] },

  // ----- RADNJE I ZGRADE: muzika iz zvučnika -----
  radnja: { bpm: 96, swing: 0.1, parts: [
    { ins: 'ep', p: [
      'C5 - E5 - G5 - E5 - . . . . . . . .',
      'D5 - F5 - A5 - G5 - F5 - - - . . . .',
      'E5 - G5 - B5 - A5 - G5 - - - . . . .',
      'F5 - - - E5 - - - D5 - - - . . . .' ] },
    { ins: 'bass', p: [
      'C2 . . . . . G1 . C2 . . . E2 . . .',
      'D2 . . . . . A1 . D2 . . . F2 . . .',
      'E2 . . . . . B1 . E2 . . . G2 . . .',
      'G1 . . . . . D2 . G1 . . . B1 . . .' ] },
    { ins: 'pad', p: [ HOLD('C4+E4+G4'), HOLD('D4+F4+A4'), HOLD('E4+G4+B4'), HOLD('G3+B3+D4+F4') ] },
    { dr: true, v: 0.35, p: [ 'k . h . . . h . k . h . . . h .' ] },
  ] },

  // ----- POLICIJA I STARI MAGACIN: napeto, d-mol -----
  napeto: { bpm: 88, parts: [
    { ins: 'tiho', p: [
      '. . . . A4 - - - . . . . F4 - - -',
      '. . . . G4 - A4 - . . . . D4 - - -',
      '. . . . F4 - - - D5 - - - C5 - Bb4 -',
      'A4 - - - - - - - C#5 - - - E5 - - -' ] },
    { ins: 'arp', p: [
      'D3 . F3 . A3 . F3 . D3 . F3 . A3 . F3 .',
      'D3 . F3 . A3 . F3 . D3 . F3 . A3 . F3 .',
      'Bb2 . D3 . F3 . D3 . Bb2 . D3 . F3 . D3 .',
      'A2 . C#3 . E3 . C#3 . A2 . C#3 . E3 . G3 .' ] },
    { ins: 'drone', p: [ HOLD('D2+A2'), HOLD('D2+A2'), HOLD('Bb1+F2'), HOLD('A1+E2') ] },
    { dr: true, v: 0.5, p: [ 'k . . . . . . . k . k . s . . .' ] },
  ] },

  // ----- BORBA: brzo, a-mol -----
  borba: { bpm: 150, parts: [
    { ins: 'lead', p: [
      'A4 . C5 . E5 . A5 - G5 . E5 . C5 . D5 .',
      'E5 - - - . . A4 . C5 . D5 . E5 . G5 .',
      'F5 - - . E5 . D5 . C5 - D5 . E5 . F5 .',
      'G#5 - - - B5 - - - E5 - - - G#4 . B4 .' ] },
    { ins: 'grit', p: [
      'A2 . A2 . A3 . A2 . A2 . A3 . A2 . G2 .',
      'A2 . A2 . A3 . A2 . C3 . C3 . E3 . G3 .',
      'F2 . F2 . F3 . F2 . F2 . F3 . F2 . E2 .',
      'E2 . E2 . E3 . E2 . E2 . E3 . G#2 . B2 .' ] },
    { dr: true, p: UDAR },
  ] },

  // ----- MINI IGRE I TAKMIČENJE: poskočno, C-dur -----
  igrica: { bpm: 140, parts: [
    { ins: 'lead', p: [
      'C5 . E5 . G5 . C6 . G5 . E5 . G5 . . .',
      'A5 . F5 . D5 . F5 . A5 . G5 . F5 . . .',
      'G5 . E5 . C5 . E5 . G5 . A5 . B5 . . .',
      'C6 - - . G5 . E5 . C5 - - - . . . .' ] },
    { ins: 'bass', p: [
      'C2 . C3 . C2 . C3 . C2 . C3 . C2 . C3 .',
      'F2 . F3 . F2 . F3 . F2 . F3 . F2 . F3 .',
      'G2 . G3 . G2 . G3 . G2 . G3 . G2 . G3 .',
      'C2 . C3 . G2 . G3 . C2 . . . . . . .' ] },
    { dr: true, v: 0.8, p: [ 'k . h . s . h . k . k . s . h .' ] },
  ] },

  // ----- MORE I PUTOVANJE: tropski ritam, D-dur -----
  more: { bpm: 100, swing: 0.15, parts: [
    { ins: 'bell', v: 0.8, p: [
      'F#5 - A5 - . . F#5 . E5 - D5 - . . . .',
      'B4 - D5 - . . E5 . F#5 - E5 - . . . .',
      'G5 - F#5 - E5 - D5 - E5 - . . A4 - . .',
      'D5 - - - - - - - . . . . . . . .' ] },
    { ins: 'stab', p: [
      '. . . . D4+F#4+A4 . . . . . . . D4+F#4+A4 . . .',
      '. . . . B3+D4+F#4 . . . . . . . B3+D4+F#4 . . .',
      '. . . . G3+B3+D4 . . . . . . . G3+B3+D4 . . .',
      '. . . . A3+C#4+E4 . . . . . . . A3+C#4+E4 . . .' ] },
    { ins: 'bass', p: [
      'D2 - . . . . A1 . D2 . . . F#2 . . .',
      'B1 - . . . . F#2 . B1 . . . D2 . . .',
      'G1 - . . . . D2 . G1 . . . B1 . . .',
      'A1 - . . . . E2 . A1 . . . C#2 . . .' ] },
    { dr: true, v: 0.55, p: [ 'k . . . . . . . s . . . . . h .' ] },
  ] },
};

// ----- note -----
const NOTE_IDX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function noteFreq(n) {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(n);
  if (!m) return 0;
  const semi = NOTE_IDX[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12;
  return 440 * Math.pow(2, (semi - 69) / 12);
}
// pretvara takt-tekst u listu {step, notes, len}
function parsePart(bars) {
  const tok = bars.join(' ').trim().split(/\s+/), ev = [];
  for (let i = 0; i < tok.length; i++) {
    const t = tok[i];
    if (t === '-' || t === '.') continue;
    let len = 1; while (tok[i + len] === '-') len++;
    ev.push({ step: i, notes: t.split('+'), len });
  }
  return { ev, n: tok.length };
}
for (const k in PESME) for (const p of PESME[k].parts) {
  p.parsed = parsePart(p.p);
  if (p.parsed.n % 16) console.warn('Pesma ' + k + ': deo nema pun takt (' + p.parsed.n + ' koraka)');
}

// ----- zvuk instrumenata -----
let musBus = null, noiseBuf = null;
function musInit() {
  if (musBus || !AC) return;
  musBus = AC.createGain(); musBus.gain.value = MUZIKA_JACINA; musBus.connect(master);
  const len = AC.sampleRate; noiseBuf = AC.createBuffer(1, len, AC.sampleRate);
  const ch = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
}
function playNote(out, ins, f, t, dur, vol) {
  const gn = AC.createGain(), v = ins.v * vol, oscs = [];
  const mk = det => { const o = AC.createOscillator(); o.type = ins.w; o.frequency.value = f; o.detune.value = det; oscs.push(o); return o; };
  let dst = gn;
  if (ins.lp) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = ins.lp; fl.connect(gn); dst = fl; }
  mk(0).connect(dst); if (ins.dual) mk(ins.dual).connect(dst);
  if (ins.vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 5.5; lg.gain.value = ins.vib; l.connect(lg); oscs.forEach(o => lg.connect(o.detune)); oscs.push(l); }
  gn.gain.setValueAtTime(0.0001, t);
  gn.gain.linearRampToValueAtTime(v, t + ins.a);
  gn.gain.setTargetAtTime(v * ins.s, t + ins.a, ins.d);
  gn.gain.setTargetAtTime(0.0001, t + Math.max(dur, ins.a), ins.r / 3);
  gn.connect(out);
  const end = t + Math.max(dur, ins.a) + ins.r * 2;
  oscs.forEach(o => { o.start(t); o.stop(end); });
}
function playDrum(out, d, t, vol) {
  if (d === 'k') {
    const o = AC.createOscillator(), gn = AC.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    gn.gain.setValueAtTime(0.32 * vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(gn); gn.connect(out); o.start(t); o.stop(t + 0.25);
    return;
  }
  const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain();
  s.buffer = noiseBuf;
  const L = d === 's' ? 0.13 : d === 'o' ? 0.2 : 0.035;
  fl.type = d === 's' ? 'bandpass' : 'highpass'; fl.frequency.value = d === 's' ? 1800 : 7000;
  gn.gain.setValueAtTime((d === 's' ? 0.16 : 0.05) * vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + L);
  s.connect(fl); fl.connect(gn); gn.connect(out);
  s.start(t, Math.random() * 0.5, L + 0.02);
  if (d === 's') { const o = AC.createOscillator(), g2 = AC.createGain(); o.type = 'triangle'; o.frequency.value = 190; g2.gain.setValueAtTime(0.06 * vol, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.connect(g2); g2.connect(out); o.start(t); o.stop(t + 0.1); }
}

// ----- plejer -----
const MUZ = { on: true, cur: null, name: null, borbaT: 0 };
try { MUZ.on = localStorage.getItem('ravnograd_muzika') !== '0'; } catch (e) { /* nema veze */ }
function musToggle() {
  MUZ.on = !MUZ.on;
  try { localStorage.setItem('ravnograd_muzika', MUZ.on ? '1' : '0'); } catch (e) { /* nema veze */ }
  if (!MUZ.on) musStart(null);
}
function musStart(name) {
  if (!AC) return;
  musInit();
  if (MUZ.name === name && (MUZ.cur || !name)) return;
  const now = AC.currentTime;
  if (MUZ.cur) { const old = MUZ.cur.gain; old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(old.gain.value, now); old.gain.linearRampToValueAtTime(0, now + MUZIKA_PRELAZ); setTimeout(() => old.disconnect(), (MUZIKA_PRELAZ + 1.5) * 1000); }
  MUZ.cur = null; MUZ.name = name;
  if (!name || !PESME[name]) return;
  const gn = AC.createGain(); gn.gain.setValueAtTime(0, now); gn.gain.linearRampToValueAtTime(1, now + MUZIKA_PRELAZ); gn.connect(musBus);
  MUZ.cur = { song: PESME[name], gain: gn, step: 0, t: now + 0.08 };
}
// zakazuje note malo unapred (zove se svaki frejm)
function musSchedule() {
  const c = MUZ.cur; if (!c) return;
  const song = c.song, stepLen = 60 / song.bpm / 4, ahead = AC.currentTime + 0.18;
  if (c.t < AC.currentTime - 0.5) c.t = AC.currentTime + 0.05;     // posle pauze taba ne sviraj sve odjednom
  while (c.t < ahead) {
    const sw = song.swing && c.step % 2 ? song.swing * stepLen : 0;
    for (const p of song.parts) {
      const P = p.parsed, at = c.step % P.n;
      for (const e of P.ev) if (e.step === at) {
        if (p.dr) for (const d of e.notes[0]) playDrum(c.gain, d, c.t + sw, p.v || 1);
        else for (const n of e.notes) playNote(c.gain, INS[p.ins], noteFreq(n), c.t + sw, e.len * stepLen * 0.95, p.v || 1);
      }
    }
    c.step++; c.t += stepLen;
  }
}

// ----- koja pesma sad treba -----
const BORBA_ST = ['chase', 'wind', 'juris', 'frk', 'udaren'];
function uBorbi() {
  if (state !== 'igra' || !S || !player) return false;
  if (typeof dvoboj !== 'undefined' && dvoboj) return true;
  if (NEPR.some(e => e.mapa === SV.id && e.ziv !== false && e.hp > 0 && BORBA_ST.includes(e.st) && dist(e.x, e.y, player.x, player.y) < 190)) return true;
  return SV.id === 'grad' && ZIVOTINJE.some(z => z.kind === 'guska' && BORBA_ST.includes(z.st) && dist(z.x, z.y, player.x, player.y) < 150);
}
function izaberiPesmu() {
  if (state === 'meni' || state === 'kreator') return 'meni';
  if (state === 'let' || state === 'kraj') return 'more';
  if (state !== 'igra' || !S) return null;
  if (MUZ.borbaT > 0) return 'borba';
  if (igrica || (typeof takm !== 'undefined' && takm)) return 'igrica';
  const id = SV.id;
  if (id === 'kafe') return 'kafe';
  if (id === 'policija' || id === 'magacin') return 'napeto';
  if (id === 'aerodrom') return 'more';
  if (SV.indoor) return id === 'kuca' && darkness() > 0.3 ? 'noc' : 'radnja';
  return darkness() > 0.3 ? 'noc' : 'dan';
}
function musUpdate(dt) {
  if (!AC) return;
  if (uBorbi()) MUZ.borbaT = BORBA_DRZI; else MUZ.borbaT = Math.max(0, MUZ.borbaT - dt);
  if (MUZ.on) musStart(izaberiPesmu());
  musSchedule();
  ambUpdate(dt);
}

// ----- zvuci okoline (samo napolju, i samo kad je muzika uključena) -----
let ambT = 2, ambSat = -1;
const REKA_Y = 70 * 16;
function ambUpdate(dt) {
  if (state !== 'igra' || !S || !player || SV.id !== 'grad' || paused || !MUZ.on) { ambSat = -1; return; }
  // crkveno zvono svakog punog sata, danju
  const sat = Math.floor((S.time % 1440) / 60);
  if (ambSat >= 0 && sat !== ambSat && sat >= 7 && sat <= 21) SFX.zvono();
  ambSat = sat;
  ambT -= dt; if (ambT > 0) return;
  const noc = darkness() > 0.3, kodReke = Math.abs(player.y - REKA_Y) < 140;
  if (kodReke && Math.random() < 0.45) {                    // voda
    noise(0.5, 0.025, 600); noise(0.4, 0.018, 900, 0.3);
    if (!noc && Math.random() < 0.3) { tone(1500, 0.18, 'sine', 0.02, 1100); tone(1700, 0.22, 'sine', 0.02, 1200, 0.22); }   // galeb
    ambT = 1.5 + Math.random() * 2.5;
  } else if (noc) {                                          // cvrčci
    for (let i = 0; i < 3; i++) tone(4200 + Math.random() * 300, 0.025, 'square', 0.006, null, i * 0.07);
    ambT = 0.7 + Math.random() * 1.6;
  } else {                                                   // ptice
    const f = 2200 + Math.random() * 900, n = 2 + (Math.random() * 3 | 0);
    for (let i = 0; i < n; i++) tone(f + i * 120, 0.06, 'sine', 0.018, f * 1.35, i * 0.1);
    ambT = 2.5 + Math.random() * 4;
  }
}

// ----- novi zvučni efekti -----
Object.assign(SFX, {
  zvono()   { for (let i = 0; i < 3; i++) { tone(392, 1.2, 'sine', 0.05, null, i * 0.9); tone(784, 0.8, 'sine', 0.015, null, i * 0.9); } },
  zvonce()  { tone(2100, 0.18, 'triangle', 0.05); tone(2100, 0.25, 'triangle', 0.05, null, 0.2); },     // bicikl
  gutljaj() { tone(320, 0.06, 'sine', 0.08, 210); tone(280, 0.07, 'sine', 0.08, 190, 0.14); },
  pistaljka() { for (let i = 0; i < 8; i++) tone(2350 + (i % 2) * 200, 0.045, 'square', 0.035, null, i * 0.045); },
  navijanje() { noise(0.9, 0.07, 1300); noise(0.7, 0.06, 900, 0.2); noise(0.5, 0.05, 1600, 0.45); tone(523, 0.12, 'square', 0.04, null, 0.1); tone(784, 0.2, 'square', 0.04, null, 0.22); },
  sut()     { tone(140, 0.08, 'triangle', 0.13, 55); noise(0.04, 0.12, 1500); },
  strelica() { noise(0.03, 0.18, 2600); tone(240, 0.05, 'square', 0.05, 120, 0.02); },
});
