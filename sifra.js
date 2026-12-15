'use strict';
// =====================================================================
//  ŠIFRA IGRE: napredak se prenosi kao tekst (kopiraj / nalepi)
//  Pomaže kad pregledač (npr. Safari na itch.io) zaboravi sačuvanu igru.
//  Isti fajl je u Ravnogradu i u Lukićevu; ne zavisi od ostatka igre.
// =====================================================================
const SIFRA = {
  otvoren: false,     // dok je prozor otvoren, igra ne prima tastere
  ucitano: null,      // poslednja učitana igra (ako pregledač ne da da se upiše)

  // igra -> tekst
  napravi(prefiks, obj) {
    const json = JSON.stringify(obj);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    return prefiks + ':' + b64;
  },
  // tekst -> igra (ili null ako šifra ne valja)
  procitaj(prefiks, tekst) {
    try {
      let t = String(tekst || '').replace(/\s+/g, '');
      if (t.toUpperCase().startsWith(prefiks + ':')) t = t.slice(prefiks.length + 1);
      else if (t.includes(':')) return null;               // šifra iz neke druge igre
      return JSON.parse(decodeURIComponent(escape(atob(t))));
    } catch (e) { return null; }
  },

  // ----- prozor preko igre -----
  _prozor(naslov, opis) {
    SIFRA.zatvori();
    SIFRA.otvoren = true;
    const pozadina = document.createElement('div');
    pozadina.id = 'sifra-prozor';
    pozadina.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(10,8,14,0.78);display:flex;align-items:center;justify-content:center;font-family:monospace;';
    const kutija = document.createElement('div');
    kutija.style.cssText = 'background:#2e2838;border:3px solid #55497a;border-radius:8px;padding:14px;width:min(92vw,460px);color:#e8e0ff;box-sizing:border-box;';
    kutija.innerHTML = '<div style="color:#ffd23f;font-size:18px;font-weight:bold;margin-bottom:8px"></div><div style="font-size:13px;line-height:1.4;margin-bottom:10px"></div>';
    kutija.children[0].textContent = naslov;
    kutija.children[1].textContent = opis;
    const polje = document.createElement('textarea');
    polje.style.cssText = 'width:100%;height:120px;box-sizing:border-box;background:#1a1420;color:#ffe07a;border:2px solid #55497a;border-radius:4px;font-family:monospace;font-size:12px;padding:6px;resize:none;word-break:break-all;';
    polje.spellcheck = false; polje.autocapitalize = 'off'; polje.autocomplete = 'off';
    const poruka = document.createElement('div');
    poruka.style.cssText = 'min-height:18px;font-size:13px;margin:6px 0;color:#7fe08a;';
    const dugmad = document.createElement('div');
    dugmad.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;';
    kutija.append(polje, poruka, dugmad); pozadina.append(kutija);
    // tasteri iz prozora ne idu igri (da W/A/S/D i SPACE rade u polju za tekst)
    for (const ev of ['keydown', 'keyup', 'keypress']) pozadina.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'keydown' && e.key === 'Escape') SIFRA.zatvori(); });
    pozadina.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === pozadina) SIFRA.zatvori(); });
    document.body.append(pozadina);
    return { polje, poruka, dugmad };
  },
  _dugme(roditelj, tekst, glavno, fn) {
    const b = document.createElement('button');
    b.textContent = tekst;
    b.style.cssText = 'font-family:monospace;font-size:14px;font-weight:bold;padding:9px 14px;border-radius:5px;cursor:pointer;border:2px solid ' + (glavno ? '#ffd23f;background:#55497a;color:#ffd23f' : '#55497a;background:#1a1420;color:#e8e0ff') + ';';
    b.addEventListener('click', fn);
    roditelj.append(b); return b;
  },
  zatvori() {
    const p = document.getElementById('sifra-prozor'); if (p) p.remove();
    SIFRA.otvoren = false;
    const c = document.querySelector('canvas'); if (c) { try { c.focus({ preventScroll: true }); } catch (e) { /* nema veze */ } }
  },

  // prikaži šifru da je igrač kopira
  pokaziIzvoz(prefiks, obj) {
    const sifra = SIFRA.napravi(prefiks, obj);
    const { polje, poruka, dugmad } = SIFRA._prozor('ŠIFRA TVOJE IGRE',
      'Kopiraj ovu šifru i sačuvaj je negde (npr. u beleške ili pošalji sebi poruku). Kad pregledač zaboravi igru, na početnom ekranu izaberi UČITAJ ŠIFRU i nalepi je.');
    polje.value = sifra; polje.readOnly = true;
    polje.addEventListener('focus', () => polje.select());
    SIFRA._dugme(dugmad, 'ZATVORI', false, SIFRA.zatvori);
    SIFRA._dugme(dugmad, 'KOPIRAJ', true, async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(sifra); ok = true; } catch (e) { /* stari pregledač */ }
      if (!ok) { try { polje.focus(); polje.select(); polje.setSelectionRange(0, sifra.length); ok = document.execCommand('copy'); } catch (e) { ok = false; } }
      poruka.style.color = ok ? '#7fe08a' : '#ffb070';
      poruka.textContent = ok ? 'KOPIRANO! Sad je nalepi negde gde je čuvaš.' : 'Označi celu šifru i kopiraj je ručno.';
    });
  },

  // polje za nalepljivanje šifre; proveri(obj) kaže da li je igra ispravna, uspeh(obj) je pokreće
  pokaziUvoz(prefiks, proveri, uspeh) {
    const { polje, poruka, dugmad } = SIFRA._prozor('UČITAJ ŠIFRU',
      'Nalepi šifru koju si ranije sačuvao. Pažnja: ovo zamenjuje igru koja je sad sačuvana u ovom pregledaču.');
    polje.placeholder = prefiks + ':...';
    SIFRA._dugme(dugmad, 'ODUSTANI', false, SIFRA.zatvori);
    SIFRA._dugme(dugmad, 'UČITAJ', true, () => {
      const obj = SIFRA.procitaj(prefiks, polje.value);
      if (!obj || !proveri(obj)) { poruka.style.color = '#ff8a7a'; poruka.textContent = 'Ova šifra ne valja. Proveri da si nalepio celu šifru za ovu igru.'; return; }
      SIFRA.ucitano = obj;
      SIFRA.zatvori();
      uspeh(obj);
    });
    setTimeout(() => polje.focus(), 50);
  },
};
