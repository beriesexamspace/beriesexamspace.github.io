// Beheer in de Admin-pagina: accounts, ingestuurd materiaal, feedback, boeken en cijfers (admin.html, tabs in assets/admin-tabs.js).
// Cijfers uit beheer_overzicht (supabase/beheer-overzicht.sql) en de dagcijfers (supabase/account-en-beheer.sql). Alleen voor beheerders.
// Begint pas als je voor het eerst een ander tabblad dan Overzicht opent.
(window.BES = window.BES || {}).startBeheer = () => {
  const tel = (tab, aantal) => window.BES.adminTabs?.tel(tab, aantal);
  const auth = window.BES.auth;
  const status = document.getElementById('beheer-status');
  const inhoud = document.getElementById('beheer-inhoud');
  const $ = (id) => document.getElementById(id);
  const el = (tag, klasse, tekst) => { const node = document.createElement(tag); if (klasse) node.className = klasse; if (tekst !== undefined) node.textContent = String(tekst); return node; };
  const kort = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'short' });
  const lang = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const vakNaam = new Map((window.BES_VAKKEN || []).map((vak) => [vak.id, vak.naam]));
  const redenen = { klaar: 'Klaar met de opleiding', 'gebruik-niet': 'Gebruikt het niet meer', 'te-weinig-vakken': 'Vakken staan er niet bij', 'werkt-niet': 'Iets werkt niet goed', anders: 'Een andere reden' };

  // Bevestigingen, kaarten en de accountlijst schuiven rustig open en dicht (BES.toon en BES.verberg uit app.js).
  const toonBlok = (element) => { if (window.BES.toon) window.BES.toon(element); else element.hidden = false; };
  const verbergBlok = (element, klaar) => { if (window.BES.verberg) window.BES.verberg(element, klaar); else { element.hidden = true; if (klaar) klaar(); } };
  // "Even laden." schuift dicht in plaats van te verdwijnen. Staat er intussen een andere tekst, dan blijft die staan.
  const wisStatus = () => {
    const tekst = status.textContent;
    if (!tekst) return;
    verbergBlok(status, () => { status.hidden = false; if (status.textContent === tekst) status.textContent = ''; });
  };

  const cijfers = (plek, lijst) => $(plek).replaceChildren(...lijst.map(([getal, uitleg]) => {
    const tegel = el('div', 'kaart beheer-cijfer');
    tegel.append(el('span', 'getal', getal ?? 0), el('span', 'uitleg', uitleg));
    return tegel;
  }));
  const rijen = (plek, items, leeg) => $(plek).replaceChildren(...(items.length ? items : [el('li', 'beheer-leeg', leeg)]));
  const balken = (plek, lijst, sleutel, label) => {
    const max = Math.max(1, ...lijst.map((rij) => rij[sleutel]));
    $(plek).replaceChildren(...lijst.map((rij) => {
      const li = el('li');
      const dag = el('span', 'dag', kort.format(new Date(rij.dag + 'T12:00:00')));
      const balk = el('span', 'balk');
      const vul = el('i');
      // Begint op 0 en loopt twee frames later naar de waarde, zodat de overgang echt loopt.
      vul.style.width = '0%';
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => { vul.style.width = (rij[sleutel] / max * 100) + '%'; }));
      balk.append(vul);
      li.append(dag, balk, el('span', 'aantal', rij[sleutel]));
      li.setAttribute('aria-label', dag.textContent + ': ' + rij[sleutel] + ' ' + label);
      return li;
    }));
  };

  let accounts = [];
  let totaalAccounts = 0;
  let laadVersie = 0;
  let beheerderId = null;
  let boekBezig = false;
  let sluitBoekBevestiging = null;
  const boekStatus = $('beheer-boek-status');
  const boekKnoppen = (bezig) => {
    $('beheer-boeken').setAttribute('aria-busy', String(bezig));
    $('beheer-boek-meldingen').querySelectorAll('button').forEach((knop) => { knop.disabled = bezig; });
  };
  const boekMelding = (rij, index) => {
    const li = el('li');
    const titel = instToon(rij.titel);
    li.append(el('strong', '', titel), el('small', '', lang.format(new Date(rij.gemaakt))), el('p', '', instToon(rij.reden)));
    const acties = el('div', 'beheer-boek-acties');
    const wis = el('button', 'beheer-inst-wis', 'Wis dit boek');
    wis.type = 'button';
    wis.disabled = boekBezig;
    wis.setAttribute('aria-expanded', 'false');
    const bevestiging = el('div', 'beheer-boek-bevestiging');
    bevestiging.id = 'beheer-boek-bevestiging-' + index;
    bevestiging.hidden = true;
    bevestiging.setAttribute('role', 'group');
    const vraag = el('p', '', 'Wil je "' + titel + '" wissen? Het boek en de bijbehorende meldingen verdwijnen uit het overzicht.');
    vraag.id = bevestiging.id + '-vraag';
    bevestiging.setAttribute('aria-labelledby', vraag.id);
    wis.setAttribute('aria-controls', bevestiging.id);
    const keuze = el('div', 'beheer-boek-acties');
    const ja = el('button', 'knop', 'Ja, wis dit boek');
    const nee = el('button', 'knop-secundair', 'Annuleren');
    ja.type = nee.type = 'button';
    ja.disabled = nee.disabled = boekBezig;
    // Of de bevestiging open is, lees ik uit aria-expanded: bij het dichtschuiven staat hidden er nog niet op.
    const sluit = (focus = true) => {
      wis.setAttribute('aria-expanded', 'false');
      verbergBlok(bevestiging, () => { if (wis.getAttribute('aria-expanded') === 'true') bevestiging.hidden = false; });
      if (sluitBoekBevestiging === sluit) sluitBoekBevestiging = null;
      if (focus && wis.isConnected) wis.focus();
    };
    wis.addEventListener('click', () => {
      if (boekBezig || !beheerderId) return;
      if (wis.getAttribute('aria-expanded') === 'true') { sluit(); return; }
      if (sluitBoekBevestiging) sluitBoekBevestiging(false);
      sluitBoekBevestiging = sluit;
      boekStatus.textContent = '';
      toonBlok(bevestiging);
      wis.setAttribute('aria-expanded', 'true');
      nee.focus();
    });
    nee.addEventListener('click', () => { if (!boekBezig) sluit(); });
    bevestiging.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !boekBezig) { event.preventDefault(); sluit(); }
    });
    ja.addEventListener('click', async () => {
      if (boekBezig || !beheerderId || wis.getAttribute('aria-expanded') !== 'true') return;
      const eigenaar = beheerderId;
      boekBezig = true;
      boekKnoppen(true);
      ja.textContent = 'Bezig met wissen.';
      boekStatus.textContent = '';
      try {
        const user = await auth.gebruiker();
        if (!user || user.id !== eigenaar || beheerderId !== eigenaar) { await laadOverzicht(); return; }
        // De RPC controleert de beheerder en kan ook verlopen of verkochte boeken wissen.
        const resultaat = await auth.client.rpc('beheer_boek_wissen', { p_boek_id: rij.boek_id });
        if (resultaat.error) throw resultaat.error;
        const huidig = await auth.gebruiker();
        if (!huidig || huidig.id !== eigenaar) return;
        // Alleen de boeken vernieuwen: de rest van de pagina, de inzendingen en de scrollpositie blijven staan.
        const vernieuwd = await vernieuwBoeken();
        if (vernieuwd && beheerderId === eigenaar) {
          boekStatus.textContent = resultaat.data === false ? 'Dit boek was al gewist. Het overzicht is bijgewerkt.' : 'Het boek is gewist.';
          $('boeken-kop').focus();
        } else if (vernieuwd === false && beheerderId === eigenaar) {
          sluit(false);
          boekStatus.textContent = 'Het boek is gewist, maar het overzicht kon niet worden bijgewerkt. Vernieuw de pagina.';
        }
      } catch {
        if (beheerderId === eigenaar && li.isConnected) {
          boekStatus.textContent = 'Wissen is niet gelukt. Probeer het opnieuw.';
          sluit(false);
        }
      } finally {
        boekBezig = false;
        boekKnoppen(false);
        ja.textContent = 'Ja, wis dit boek';
        if (li.isConnected && wis.getAttribute('aria-expanded') !== 'true' && !inhoud.hidden) wis.focus();
      }
    });
    acties.append(wis);
    keuze.append(ja, nee);
    bevestiging.append(vraag, keuze);
    li.append(acties, bevestiging);
    return li;
  };
  // De cijfers en meldingen van Boeken; ook los te vernieuwen na het wissen van een boek.
  const toonBoeken = (o) => {
    cijfers('beheer-boeken-cijfers', [
      [o.boeken ? o.boeken.te_koop : '-', 'te koop'],
      [o.boeken ? o.boeken.verkocht : '-', 'verkocht']
    ]);
    rijen('beheer-boek-meldingen', (o.boeken?.meldingen || []).map(boekMelding), o.boeken ? 'Nog geen boekmeldingen.' : 'Boekenbeheer is nog niet ingeschakeld.');
  };
  // Haalt alleen het overzicht van de boeken opnieuw op. true = bijgewerkt, false = mislukt, null = intussen is de hele pagina opnieuw geladen.
  const vernieuwBoeken = async () => {
    const versie = laadVersie;
    try {
      const overzicht = await auth.client.rpc('beheer_overzicht');
      if (versie !== laadVersie) return null;
      if (overzicht.error || !overzicht.data) return false;
      sluitBoekBevestiging = null;
      toonBoeken(overzicht.data);
      return true;
    } catch {
      return versie === laadVersie ? false : null;
    }
  };
  // Keuzelijsten: na een muisklik geen blauwe rand laten staan, bij het toetsenbord wel.
  document.querySelectorAll('.beheer-sorteer select').forEach((keuze) => {
    keuze.addEventListener('pointerdown', () => { keuze.dataset.muis = ''; });
    keuze.addEventListener('keydown', () => { delete keuze.dataset.muis; });
    keuze.addEventListener('blur', () => { delete keuze.dataset.muis; });
  });
  const zoek = $('beheer-zoek');
  const telAccounts = () => {
    const term = zoek.value.trim().toLowerCase();
    let zichtbaar = 0;
    accounts.forEach((li) => { li.hidden = Boolean(term) && !li.dataset.zoek.includes(term); if (!li.hidden) zichtbaar += 1; });
    // Is de lijst afgekapt, dan klopt "niemand gevonden" niet: het account kan er gewoon niet in staan.
    $('beheer-geen').textContent = totaalAccounts > accounts.length ? 'Niet gevonden in de ' + accounts.length + ' nieuwste accounts. Oudere accounts staan niet in dit overzicht.' : 'Niemand gevonden met die naam of dat e-mailadres.';
    $('beheer-geen').hidden = !term || zichtbaar > 0;
    const afgekapt = totaalAccounts > accounts.length ? ' (de ' + accounts.length + ' nieuwste van ' + totaalAccounts + ')' : '';
    $('beheer-zoek-aantal').textContent = (term ? zichtbaar + ' van ' + accounts.length : accounts.length + (accounts.length === 1 ? ' account' : ' accounts')) + afgekapt;
  };
  zoek.addEventListener('input', telAccounts);

  // Sorteren op elk gegeven van een account. Lege waarden (nog nooit, geen score) staan altijd onderaan.
  const sorteerOp = $('beheer-sorteer-op');
  const sorteerRichting = $('beheer-sorteer-richting');
  const sorteerSoort = { gemaakt: 'datum', ingelogd: 'datum', geoefend: 'datum', naam: 'tekst', via: 'tekst', bevestigd: 'ja', plan: 'plan' };
  const richtingTekst = (veld, af) => {
    const soort = sorteerSoort[veld] || 'getal';
    if (soort === 'datum') return af ? '↓ Nieuwste eerst' : '↑ Oudste eerst';
    if (soort === 'tekst') return af ? '↓ Z tot A' : '↑ A tot Z';
    if (soort === 'ja') return af ? '↓ Ja eerst' : '↑ Nee eerst';
    if (soort === 'plan') return af ? '↓ Plus eerst' : '↑ Free eerst';
    return af ? '↓ Meeste eerst' : '↑ Minste eerst';
  };
  let sorteerAf = true;
  try {
    const bewaard = JSON.parse(window.localStorage.getItem('bes_beheer_sorteer') || 'null');
    if (bewaard && [...sorteerOp.options].some((optie) => optie.value === bewaard.op)) { sorteerOp.value = bewaard.op; sorteerAf = bewaard.af !== false; }
  } catch {}
  const sorteer = () => {
    const veld = sorteerOp.value;
    sorteerRichting.textContent = richtingTekst(veld, sorteerAf);
    sorteerRichting.setAttribute('aria-label', 'Volgorde: ' + richtingTekst(veld, sorteerAf).slice(2) + '. Klik om om te draaien.');
    try { window.localStorage.setItem('bes_beheer_sorteer', JSON.stringify({ op: veld, af: sorteerAf })); } catch {}
    if (!accounts.length) return;
    accounts.sort((a, b) => {
      const x = a.sorteer?.[veld], y = b.sorteer?.[veld];
      const xLeeg = x === null || x === undefined || x === '', yLeeg = y === null || y === undefined || y === '';
      if (xLeeg || yLeeg) return xLeeg === yLeeg ? 0 : xLeeg ? 1 : -1;
      const verschil = typeof x === 'string' ? x.localeCompare(y, 'nl') : x - y;
      return sorteerAf ? -verschil : verschil;
    });
    $('beheer-nieuwste').append(...accounts);
  };
  sorteerOp.addEventListener('change', () => { sorteerAf = !['naam', 'via'].includes(sorteerOp.value); sorteer(); });
  sorteerRichting.addEventListener('click', () => { sorteerAf = !sorteerAf; sorteer(); });
  sorteer();

  const accountsBlok = $('accounts-blok');
  const zoekBalk = accountsBlok.querySelector('.beheer-zoek');
  // Plakt de zoekbalk onder het menu? Dan dekt hij de ruimte erboven af en vervagen de kaarten eronder.
  const balkVast = () => {
    const stijl = window.getComputedStyle(zoekBalk);
    // Zolang de pagina nog laadt is de balk onzichtbaar (geen vakjes): dan telt hij niet als vast.
    const plakt = !accountsBlok.hidden && zoekBalk.getClientRects().length > 0 && stijl.position === 'sticky' && zoekBalk.getBoundingClientRect().top <= parseFloat(stijl.top) + 0.5;
    zoekBalk.classList.toggle('is-vast', plakt);
  };
  let balkFrame = 0;
  const balkLater = () => { if (!balkFrame) balkFrame = window.requestAnimationFrame(() => { balkFrame = 0; balkVast(); }); };
  window.addEventListener('scroll', balkLater, { passive: true });
  window.addEventListener('resize', balkLater);

  // Ingestuurd materiaal (supabase/insturingen.sql): tabel insturingen en de privé bucket 'insturingen'.
  // Lezen en wissen mag alleen de beheerder (RLS met public.is_beheerder()). Alles wat studenten intypten gaat via textContent.
  const INST_EMMER = 'insturingen';
  const INST_MAX = 500;
  const instUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  // Zelfde vorm als de upload-policy: <map>/<nr>-<naam>.<ext>
  const instPadVorm = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9]{1,2}-[A-Za-z0-9_-]{1,60}\.(pdf|docx|pptx|jpg|jpeg|png|txt)$/;
  const instMailVorm = /^[^\s@?&#%<>"'\\/:;,()[\]]+@[^\s@?&#%<>"'\\/:;,()[\]]+\.[^\s@?&#%<>"'\\/:;,()[\]]+$/;
  const instDatum = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const instStatus = $('inst-status');
  const instLosseStatus = $('inst-losse-status');
  const schermStatus = $('scherm-status');
  // Open inzendingen en weggezette (gearchiveerd_op gezet: klaar, maar niet gewist). Beide nieuwste eerst.
  let instRijen = [];
  let instKlaar = [];
  let instAfgekapt = false;
  let instBezig = false;
  let sluitInstBevestiging = null;
  let instVolgnummer = 0;

  const instAantal = (aantal, een, meer) => aantal + ' ' + (aantal === 1 ? een : meer);
  // Tekst om te tonen: zonder stuurtekens en zonder tekens die de leesrichting omdraaien.
  const instToon = (waarde) => typeof waarde === 'string' ? waarde.replace(/[\u0000-\u001f\u007f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().replace(/\s+/g, ' ') : '';
  const instSleutel = (waarde) => instToon(waarde).toLocaleLowerCase('nl');
  const instGrootte = (bytes) => {
    const getal = bytes === null || bytes === undefined || bytes === '' ? NaN : Number(bytes);
    if (!Number.isFinite(getal) || getal < 0) return 'grootte onbekend';
    const opmaak = (waarde, cijfers) => new Intl.NumberFormat('nl-BE', { maximumFractionDigits: cijfers }).format(waarde);
    if (getal < 1024 * 1024) { const kb = getal ? Math.max(getal / 1024, .1) : 0; return opmaak(kb, kb < 10 ? 1 : 0) + ' kB'; }
    return opmaak(getal / 1024 / 1024, 1) + ' MB';
  };
  const instExt = (pad) => /\.([a-z]+)$/.exec(pad)?.[1] || '';
  // Naam voor de download: veilige tekens, en altijd de extensie uit het opslagpad (een getypte naam als 'x.bat' wordt dus 'x.txt').
  const instDownloadNaam = (naam, pad) => {
    const basis = instToon(naam).normalize('NFC').replace(/\.[^.]*$/, '').replace(/[()[\]{}]+/g, '').replace(/[^\p{L}\p{N} ._-]+/gu, '_').replace(/^[ ._-]+|[ ._-]+$/g, '').slice(0, 120);
    return (basis || pad.split('/').pop().replace(/\.[^.]*$/, '')) + '.' + instExt(pad);
  };
  const instNietGevonden = (fout) => /not.?found/i.test(String(fout?.message || '')) || [fout?.status, fout?.statusCode].some((code) => Number(code) === 404);
  const instIcoon = () => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const lijn = document.createElementNS(ns, 'path');
    lijn.setAttribute('d', 'M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14');
    svg.append(lijn);
    return svg;
  };

  // Download via een tijdelijke link (5 minuten) die het bestand als bijlage geeft: de pagina blijft staan, geen pop-upblokkering.
  const instDownload = async (knop, pad, naam, melding) => {
    if (knop.getAttribute('aria-busy') === 'true' || !beheerderId) return;
    melding.textContent = '';
    knop.setAttribute('aria-busy', 'true');
    try {
      const { data, error } = await auth.client.storage.from(INST_EMMER).createSignedUrl(pad, 300, { download: instDownloadNaam(naam, pad) });
      if (error || !/^https?:\/\//i.test(data?.signedUrl || '')) throw error || new Error('Geen downloadlink.');
      window.location.assign(data.signedUrl);
    } catch (fout) {
      if (knop.isConnected) melding.textContent = instNietGevonden(fout) ? 'Dit bestand staat niet meer in de opslag.' : 'Downloaden is niet gelukt. Probeer het opnieuw.';
    } finally {
      window.setTimeout(() => knop.removeAttribute('aria-busy'), 1000);
    }
  };

  // Eén bestand: vel met het type, naam, grootte en een downloadknop. Een pad buiten de eigen map krijgt geen knop.
  // opgegeven: de grootte komt uit wat de student meestuurde; echt() zet daarna de grootte uit de opslag zelf.
  const instBestand = (pad, naam, grootte, melding, opgegeven = false) => {
    const geldig = typeof pad === 'string' && instPadVorm.test(pad);
    const li = el('li', 'beheer-inst-bestand');
    const ext = geldig ? instExt(pad) : '';
    const typeNaam = ext ? (ext === 'jpeg' ? 'JPG' : ext.toUpperCase()) : '';
    const type = el('span', 'beheer-inst-type', typeNaam || '?');
    type.setAttribute('aria-hidden', 'true');
    const toonNaam = instToon(naam) || (geldig ? pad.split('/').pop() : 'Naamloos bestand');
    const wat = el('div', 'beheer-inst-bestand-wat');
    const metType = (tekst) => tekst + (typeNaam ? ', ' + typeNaam : '');
    const gegeven = instGrootte(grootte);
    const gegevenOk = gegeven !== instGrootte(NaN);
    const maat = el('small', '', geldig ? metType(gegeven + (opgegeven && gegevenOk ? ' opgegeven' : '')) : 'Ongeldig opslagpad, niet te downloaden');
    wat.append(el('span', 'beheer-inst-bestand-naam', toonNaam), maat);
    li.append(type, wat);
    let knop = null;
    if (geldig) {
      knop = el('button', 'beheer-inst-download');
      knop.type = 'button';
      knop.setAttribute('aria-label', 'Download ' + toonNaam);
      knop.append(instIcoon(), el('span', '', 'Download'));
      knop.addEventListener('click', () => instDownload(knop, pad, naam, melding));
      li.append(knop);
    }
    const markeer = () => {
      li.classList.add('is-gewist');
      maat.textContent = 'Gewist uit de opslag';
      knop?.remove();
    };
    // bytes: de echte grootte, of null als het bestand niet in de opslag staat. Een groot verschil met wat er opgegeven was, staat erbij.
    const echt = (bytes) => {
      if (!geldig || li.classList.contains('is-gewist')) return;
      if (bytes === null) { maat.textContent = metType('Niet gevonden in de opslag'); return; }
      const verschil = gegevenOk && Math.abs(Number(grootte) - bytes) > Math.max(1024, bytes * .01);
      maat.textContent = metType(instGrootte(bytes)) + (verschil ? ' (opgegeven ' + gegeven + ')' : '');
    };
    return { li, pad: geldig ? pad : null, markeer, echt };
  };

  // Tijdens wissen of wegzetten: alle wis- en wegzetknoppen uit, en ook de downloads van de kaart waar het om gaat.
  // Ook het instuurscherm kan dan niet open: het zou nog de inzending tonen die net verdwijnt.
  const instKnoppen = (bezig, kaart) => {
    ['beheer-inst', 'inst-scherm'].forEach((id) => $(id).setAttribute('aria-busy', String(bezig)));
    document.querySelectorAll('button[data-wis]').forEach((knop) => { knop.disabled = bezig; });
    $('inst-scherm-knop').disabled = bezig;
    kaart?.querySelectorAll('.beheer-inst-download').forEach((knop) => { knop.disabled = bezig; });
  };
  // Wisknop met een eigen bevestiging, zoals bij Boeken. opWissen geeft true als alles weg is.
  const instBevestiging = ({ knopTekst, vraagTekst, jaTekst, opWissen }) => {
    const id = 'beheer-inst-bevestiging-' + (++instVolgnummer);
    const acties = el('div', 'beheer-inst-acties');
    const wis = el('button', 'beheer-inst-wis', knopTekst);
    const bevestiging = el('div', 'beheer-inst-bevestiging');
    bevestiging.id = id;
    bevestiging.hidden = true;
    bevestiging.setAttribute('role', 'group');
    const vraag = el('p', '', vraagTekst);
    vraag.id = id + '-vraag';
    bevestiging.setAttribute('aria-labelledby', vraag.id);
    wis.setAttribute('aria-controls', id);
    wis.setAttribute('aria-expanded', 'false');
    const keuze = el('div', 'beheer-inst-acties');
    const ja = el('button', 'knop', jaTekst);
    const nee = el('button', 'knop-secundair', 'Annuleren');
    [wis, ja, nee].forEach((knop) => { knop.type = 'button'; knop.dataset.wis = ''; knop.disabled = instBezig; });
    // Of de bevestiging open is, lees ik uit aria-expanded: bij het dichtschuiven staat hidden er nog niet op.
    const sluit = (focus = true) => {
      wis.setAttribute('aria-expanded', 'false');
      verbergBlok(bevestiging, () => { if (wis.getAttribute('aria-expanded') === 'true') bevestiging.hidden = false; });
      if (sluitInstBevestiging === sluit) sluitInstBevestiging = null;
      if (focus && wis.isConnected) wis.focus();
    };
    wis.addEventListener('click', () => {
      if (instBezig || !beheerderId) return;
      if (wis.getAttribute('aria-expanded') === 'true') { sluit(); return; }
      if (sluitInstBevestiging) sluitInstBevestiging(false);
      sluitInstBevestiging = sluit;
      instStatus.textContent = '';
      instLosseStatus.textContent = '';
      toonBlok(bevestiging);
      wis.setAttribute('aria-expanded', 'true');
      nee.focus();
    });
    nee.addEventListener('click', () => { if (!instBezig) sluit(); });
    bevestiging.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !instBezig) { event.preventDefault(); sluit(); }
    });
    ja.addEventListener('click', async () => {
      if (instBezig || !beheerderId || wis.getAttribute('aria-expanded') !== 'true') return;
      const kaart = wis.closest('.beheer-inst');
      instBezig = true;
      instKnoppen(true, kaart);
      ja.textContent = 'Bezig met wissen.';
      let gelukt = false;
      try { gelukt = await opWissen(); } catch { gelukt = false; }
      finally {
        instBezig = false;
        instKnoppen(false, kaart);
        ja.textContent = jaTekst;
        if (!gelukt && wis.isConnected) { sluit(false); if (!inhoud.hidden) wis.focus(); }
      }
    });
    acties.append(wis);
    keuze.append(ja, nee);
    bevestiging.append(vraag, keuze);
    return [acties, bevestiging];
  };

  // Wat er nu in een map van de bucket ligt (alleen bestanden, geen submappen).
  const instInMap = async (map) => {
    const { data, error } = await auth.client.storage.from(INST_EMMER).list(map, { limit: 100 });
    if (error) throw error;
    return (data || []).filter((bestand) => bestand && bestand.id).map((bestand) => map + '/' + bestand.name);
  };
  // Vraagt de server zelf of dit account nog beheerder is. Zonder rechten geeft RLS geen fout, alleen lege antwoorden,
  // dus een lege lijst na het wissen bewijst niets zonder deze controle.
  const INST_GEEN_RECHT = 'Wissen is niet gelukt: dit account heeft geen beheerrechten meer. Er is niets gewist.';
  const instIsBeheerder = async () => {
    const { data, error } = await auth.client.rpc('is_beheerder');
    if (error) throw error;
    return data === true;
  };
  // Wist de paden en controleert daarna of de map echt leeg is (zonder wisrecht geeft Supabase geen fout, maar wist het niets).
  const instMapLegen = async (map, paden, regels) => {
    if (!paden.length) return { over: 0 };
    const weg = await auth.client.storage.from(INST_EMMER).remove(paden);
    if (weg.error) return { fout: true };
    // Niets gewist volgens de server: of alles was al weg, of de rechten zijn intussen ingetrokken.
    if (!(weg.data || []).length && !(await instIsBeheerder())) return { geenRecht: true };
    const gewist = new Set((weg.data || []).map((bestand) => bestand.name));
    regels.forEach((regel) => { if (regel.pad && gewist.has(regel.pad)) regel.markeer(); });
    const over = (await instInMap(map)).length;
    if (!over) regels.forEach((regel) => { if (regel.pad) regel.markeer(); });
    return { over, gewist: gewist.size };
  };
  const instNietMeerBeheerder = async (eigenaar, versie) => {
    const user = await auth.gebruiker();
    if (user && user.id === eigenaar && beheerderId === eigenaar && versie === laadVersie) return false;
    laadOverzicht();
    return true;
  };

  const instWisInzending = async (item) => {
    const eigenaar = beheerderId;
    const versie = laadVersie;
    item.melding.textContent = '';
    let stap = 'controle';
    try {
      if (await instNietMeerBeheerder(eigenaar, versie)) return false;
      if (!(await instIsBeheerder())) { item.melding.textContent = INST_GEEN_RECHT; return false; }
      // Alle bestanden: die uit de inzending plus alles wat verder nog in dezelfde map ligt.
      const paden = [...new Set([...item.paden, ...(instUuid.test(item.map) ? await instInMap(item.map) : [])])];
      stap = 'bestanden';
      if (paden.length) {
        const leeg = await instMapLegen(item.map, paden, item.regels);
        if (leeg.geenRecht) { item.melding.textContent = INST_GEEN_RECHT; return false; }
        if (leeg.fout) { item.melding.textContent = 'Wissen is niet gelukt. De inzending staat er nog; probeer het opnieuw.'; return false; }
        if (leeg.over) {
          item.melding.textContent = (leeg.gewist ? 'Niet alle bestanden konden gewist worden: ' + instAantal(leeg.over, 'bestand staat', 'bestanden staan') + ' er nog.' : 'Er is niets gewist.') + ' De inzending zelf staat er ook nog; probeer het opnieuw.';
          return false;
        }
      }
      stap = 'rij';
      const rij = await auth.client.from('insturingen').delete().eq('id', item.rij.id).select('id');
      if (rij.error) throw rij.error;
      const rijWeg = (rij.data || []).length > 0;
      // Geen rij gewist: al weg, of geen rechten meer (dan staat de inzending er nog).
      if (!rijWeg && !(await instIsBeheerder())) throw new Error('Geen beheerrechten meer.');
      if (versie !== laadVersie || !item.li.isConnected) return true;
      instNaWeg(item, rijWeg ? 'De inzending is gewist, met al haar bestanden.' : 'Deze inzending was al gewist. Het overzicht is bijgewerkt.', null);
      return true;
    } catch {
      if (!item.li.isConnected) return false;
      if (stap === 'controle') item.melding.textContent = 'Wissen is niet gelukt. Er is niets gewist; probeer het opnieuw.';
      else if (stap === 'rij') {
        item.regels.forEach((regel) => { if (regel.pad) regel.markeer(); });
        item.melding.textContent = 'De bestanden zijn gewist, maar de inzending zelf niet. Probeer het opnieuw om ook de inzending te wissen.';
      } else item.melding.textContent = 'Het is niet zeker of alles gewist is. Vernieuw de pagina om te zien wat er nog staat.';
      return false;
    } finally {
      // Half gelukt: de teller telt de doorgestreepte bestanden niet meer mee.
      if (versie === laadVersie && item.li.isConnected) instTellen();
    }
  };

  // Eén inzending als kaart.
  const instKaart = (rij) => {
    const map = typeof rij.map === 'string' ? rij.map.toLowerCase() : '';
    const richting = instToon(rij.richting) || 'Onbekende richting';
    const li = el('li', 'kaart beheer-inst');
    const melding = el('p', 'beheer-inst-melding');
    melding.setAttribute('role', 'status');
    const item = { rij, li, map, richting, sleutel: instSleutel(richting), melding, regels: [], paden: [] };

    const kop = el('div', 'beheer-inst-kop');
    const moment = rij.gemaakt ? new Date(rij.gemaakt) : null;
    const tijd = el('time', 'beheer-inst-datum', moment && !Number.isNaN(moment.getTime()) ? instDatum.format(moment) : 'Datum onbekend');
    if (moment && !Number.isNaN(moment.getTime())) tijd.dateTime = moment.toISOString();
    kop.append(el('span', 'beheer-inst-richting', richting), tijd);

    const lijst = Array.isArray(rij.bestanden) ? rij.bestanden.filter((bestand) => bestand && typeof bestand === 'object') : [];
    const samen = lijst.reduce((som, bestand) => som + (Number.isFinite(Number(bestand.grootte)) && bestand.grootte !== null ? Math.max(0, Number(bestand.grootte)) : 0), 0);
    const gegevens = el('dl', 'beheer-inst-gegevens');
    const paar = (term, waarde) => {
      const blok = el('div');
      const dd = el('dd');
      dd.append(waarde);
      blok.append(el('dt', '', term), dd);
      gegevens.append(blok);
    };
    const vak = instToon(rij.vak);
    paar('Vak', vak ? el('span', '', vak) : el('span', 'beheer-inst-geen', 'geen vak opgegeven'));
    const email = instToon(rij.email);
    if (email && instMailVorm.test(email)) {
      const mail = el('a', 'beheer-account-mail', email);
      mail.href = 'mailto:' + email;
      paar('E-mail', mail);
    } else paar('E-mail', el('span', email ? '' : 'beheer-inst-geen', email || 'geen'));
    // Eerst de grootte die de student opgaf; instControleer zet er de echte grootte uit de opslag voor in de plaats.
    const totaal = el('span', '', instAantal(lijst.length, 'bestand', 'bestanden') + (lijst.length ? ', samen ' + instGrootte(samen) + ' opgegeven' : ''));
    item.zetSamen = (bytes) => { totaal.textContent = instAantal(lijst.length, 'bestand', 'bestanden') + (bytes === null ? ', niet gevonden in de opslag' : ', samen ' + instGrootte(bytes)); };
    paar('Bestanden', totaal);

    const bestanden = el('ul', 'beheer-inst-bestanden');
    bestanden.setAttribute('aria-label', 'Bestanden');
    lijst.forEach((bestand) => {
      // Alleen paden in de eigen map tellen; de rest wordt getoond maar niet gedownload.
      const pad = typeof bestand.pad === 'string' && map && bestand.pad.startsWith(map + '/') ? bestand.pad : null;
      const regel = instBestand(pad, bestand.naam, bestand.grootte, melding, true);
      item.regels.push(regel);
      if (regel.pad) item.paden.push(regel.pad);
      bestanden.append(regel.li);
    });
    if (!lijst.length) bestanden.append(el('li', 'beheer-inst-bestand is-leeg', 'Geen bestanden in deze inzending.'));

    const [acties, bevestiging] = instBevestiging({
      knopTekst: 'Wis deze inzending',
      vraagTekst: 'Wil je de inzending voor "' + richting + '" wissen? ' + (lijst.length ? (lijst.length === 1 ? 'Het bestand' : 'De ' + lijst.length + ' bestanden') + ' en de inzending zelf verdwijnen voorgoed.' : 'De inzending verdwijnt voorgoed.'),
      jaTekst: 'Ja, wis deze inzending',
      opWissen: () => instWisInzending(item)
    });
    // Klaar met een inzending: wegzetten haalt haar uit de open lijst zonder iets te wissen; terugzetten kan altijd.
    const zet = el('button', 'beheer-inst-zet');
    zet.type = 'button';
    zet.dataset.wis = '';
    zet.disabled = instBezig;
    item.zetKnop = zet;
    item.zetTekst = () => { zet.textContent = item.rij.gearchiveerd_op ? 'Zet terug' : 'Klaar, zet weg'; };
    item.zetTekst();
    zet.addEventListener('click', () => instZetWeg(item));
    acties.prepend(zet);
    li.append(kop, gegevens, bestanden, acties, bevestiging, melding);
    return item;
  };

  // Wegzetten of terugzetten: alleen gearchiveerd_op verandert, de bestanden blijven staan.
  const instZetWeg = async (item) => {
    if (instBezig || !beheerderId || !item.li.isConnected) return;
    const weg = !item.rij.gearchiveerd_op;
    const eigenaar = beheerderId;
    const versie = laadVersie;
    if (sluitInstBevestiging) sluitInstBevestiging(false);
    // De melding bovenaan blijft staan tot er een nieuwe komt: leegmaken zou alles eronder laten opschuiven.
    item.melding.textContent = '';
    instBezig = true;
    instKnoppen(true, item.li);
    item.zetKnop.setAttribute('aria-busy', 'true');
    item.zetKnop.textContent = weg ? 'Bezig met wegzetten.' : 'Bezig met terugzetten.';
    let gelukt = false;
    try {
      if (await instNietMeerBeheerder(eigenaar, versie)) return;
      const moment = weg ? new Date().toISOString() : null;
      const { data, error } = await auth.client.from('insturingen').update({ gearchiveerd_op: moment }).eq('id', item.rij.id).select('id');
      if (error) throw error;
      // Geen rij terug: de inzending is intussen gewist, of dit account is geen beheerder meer.
      if (!(data || []).length) {
        item.melding.textContent = (await instIsBeheerder()) ? 'Deze inzending staat er niet meer. Vernieuw de pagina.' : 'Dit account heeft geen beheerrechten meer. Er is niets veranderd.';
        return;
      }
      if (versie !== laadVersie) return;
      item.rij.gearchiveerd_op = moment;
      gelukt = true;
    } catch {
      item.melding.textContent = (weg ? 'Wegzetten' : 'Terugzetten') + ' is niet gelukt. Er is niets veranderd; probeer het opnieuw.';
    } finally {
      instBezig = false;
      instKnoppen(false, item.li);
      item.zetKnop.removeAttribute('aria-busy');
      // De tekst wisselt pas als de kaart al uit beeld is, zodat er niets springt.
      if (!gelukt) item.zetTekst();
    }
    if (gelukt) instNaWeg(item, weg ? 'Weggezet. Je vindt deze inzending terug onder Weggezet, onderaan bij Alle scholen.' : 'Teruggezet bij de open inzendingen.', weg ? 'klaar' : 'open');
  };

  // Na wissen (naar = null), wegzetten (naar = 'klaar') of terugzetten (naar = 'open'): de kaart schuift weg,
  // de lijsten en tellers kloppen meteen, en het scherm tekent zich opnieuw op dezelfde hoogte. Open vakken blijven open.
  const nieuwsteEerst = (a, b) => String(b.rij.gemaakt || '').localeCompare(String(a.rij.gemaakt || ''));
  const instNaWeg = (item, tekst, naar) => {
    instKijker?.unobserve(item.li);
    const plekVak = item.li.closest('[data-vak]')?.dataset.vak || '';
    instRijen = instRijen.filter((ander) => ander !== item);
    instKlaar = instKlaar.filter((ander) => ander !== item);
    if (naar) (naar === 'klaar' ? instKlaar : instRijen).push(item);
    instRijen.sort(nieuwsteEerst);
    instKlaar.sort(nieuwsteEerst);
    instTellen();
    schermStatus.textContent = tekst;
    if (!instRijen.length && !instKlaar.length) { instStatus.textContent = tekst; schermNaLaden(); return; }
    verbergBlok(schermWegBlok(item.li), () => {
      item.li.remove();
      item.li.hidden = false;
      item.zetTekst();
      schermHerteken(plekVak);
    });
  };

  // Echte grootte uit de opslag. Per kaart pas als die in beeld komt, met hoogstens 4 verzoeken tegelijk.
  const instControleer = async (item, versie) => {
    if (!instUuid.test(item.map) || !item.paden.length) return;
    try {
      const { data, error } = await auth.client.storage.from(INST_EMMER).list(item.map, { limit: 100 });
      if (error || versie !== laadVersie || !item.li.isConnected) return;
      const maten = new Map((data || []).filter((bestand) => bestand && bestand.id).map((bestand) => [item.map + '/' + bestand.name, Number(bestand.metadata?.size)]));
      let som = 0;
      let gevonden = 0;
      item.regels.forEach((regel) => {
        if (!regel.pad) return;
        const bytes = maten.has(regel.pad) ? maten.get(regel.pad) : null;
        regel.echt(bytes);
        if (bytes !== null) gevonden += 1;
        if (Number.isFinite(bytes)) som += bytes;
      });
      item.zetSamen(gevonden ? som : null);
    } catch {}
  };
  const instWachtrij = [];
  let instActief = 0;
  const instVolgende = () => {
    while (instActief < 4 && instWachtrij.length) {
      const [item, versie] = instWachtrij.shift();
      if (versie !== laadVersie) continue;
      // Intussen dichtgeklapt: bij het volgende openen opnieuw in de rij.
      if (!item.li.isConnected) { item.gemeten = false; continue; }
      instActief += 1;
      instControleer(item, versie).finally(() => { instActief -= 1; instVolgende(); });
    }
  };
  const instItemVan = new WeakMap();
  const instKijker = 'IntersectionObserver' in window ? new IntersectionObserver((waarnemingen) => {
    waarnemingen.forEach((waarneming) => {
      if (!waarneming.isIntersecting) return;
      instKijker.unobserve(waarneming.target);
      const item = instItemVan.get(waarneming.target);
      if (item) { item.gemeten = true; instWachtrij.push([item, laadVersie]); }
    });
    instVolgende();
  }, { rootMargin: '400px 0px' }) : null;
  // Een kaart staat pas in de pagina als haar vak openklapt; dan pas de grootte nakijken, één keer per kaart.
  const instMeet = (item) => {
    if (item.gemeten) return;
    if (instKijker) { instKijker.observe(item.li); return; }
    item.gemeten = true;
    instWachtrij.push([item, laadVersie]);
    instVolgende();
  };

  // Teller bij de kop op Beheer: de open inzendingen met hun bestanden, en hoeveel er weggezet zijn.
  const instTellen = () => {
    // Bestanden die bij een half gelukte wis al weg zijn, tellen niet meer mee.
    const bestanden = instRijen.reduce((som, item) => som + item.regels.filter((regel) => !regel.li.classList.contains('is-gewist')).length, 0);
    const leeg = !instRijen.length && !instKlaar.length;
    tel('ingestuurd', instRijen.length);
    // De knop naar het instuurscherm schuift rustig open of dicht.
    const schermRij = $('inst-scherm-rij');
    if (leeg && !schermRij.hidden) verbergBlok(schermRij);
    else if (!leeg && schermRij.hidden) toonBlok(schermRij);
    $('inst-leeg').hidden = !leeg;
    if (leeg) $('inst-leeg').textContent = 'Nog niets ingestuurd.';
    $('inst-teller').textContent = leeg ? '' : samenvatting(
      instRijen.length ? instAantal(instRijen.length, 'inzending', 'inzendingen') + ' · ' + instAantal(bestanden, 'bestand', 'bestanden') : 'niets open',
      instKlaar.length ? instKlaar.length + ' weggezet' : ''
    ) + (instAfgekapt ? ' (de ' + (instRijen.length + instKlaar.length) + ' nieuwste)' : '');
  };

  // Losse bestanden: mappen in de bucket zonder inzending (bv. een upload die halverwege stopte).
  const instWisLosse = async (map, regels, li, melding) => {
    const eigenaar = beheerderId;
    const versie = laadVersie;
    melding.textContent = '';
    let stap = 'controle';
    try {
      if (await instNietMeerBeheerder(eigenaar, versie)) return false;
      if (!instUuid.test(map)) return false;
      if (!(await instIsBeheerder())) { melding.textContent = INST_GEEN_RECHT; return false; }
      // Intussen toch een inzending voor deze map? Dan niet wissen.
      const check = await auth.client.from('insturingen').select('id').eq('map', map).limit(1);
      if (check.error) throw check.error;
      if ((check.data || []).length) { melding.textContent = 'Deze map hoort intussen bij een inzending en is niet gewist. Vernieuw de pagina.'; return false; }
      const paden = [...new Set([...(await instInMap(map)), ...regels.map((regel) => regel.pad).filter(Boolean)])];
      stap = 'bestanden';
      const leeg = await instMapLegen(map, paden, regels);
      if (leeg.geenRecht) { melding.textContent = INST_GEEN_RECHT; return false; }
      if (leeg.fout) { melding.textContent = 'Wissen is niet gelukt. De bestanden staan er nog; probeer het opnieuw.'; return false; }
      if (leeg.over) {
        melding.textContent = (leeg.gewist ? 'Niet alle bestanden konden gewist worden: ' + instAantal(leeg.over, 'bestand staat', 'bestanden staan') + ' er nog.' : 'Er is niets gewist.') + ' Probeer het opnieuw.';
        return false;
      }
      if (versie !== laadVersie || !li.isConnected) return true;
      // De kaart schuift weg (nog even in de lijst); was het de laatste, dan schuift het hele blok weg.
      if ($('inst-losse-lijst').children.length > 1) {
        verbergBlok(li, () => li.remove());
        instLosseStatus.textContent = 'De map is gewist.';
        $('inst-losse-kop').focus();
      } else {
        verbergBlok($('inst-losse'), () => li.remove());
        instStatus.textContent = 'De losse map is gewist. Er zijn geen losse bestanden meer.';
        $('inst-kop').focus();
      }
      return true;
    } catch {
      if (!li.isConnected) return false;
      melding.textContent = stap === 'controle' ? 'Wissen is niet gelukt. Er is niets gewist; probeer het opnieuw.' : 'Het is niet zeker of alles gewist is. Vernieuw de pagina om te zien wat er nog staat.';
      return false;
    }
  };
  const instLosseKaart = (map, bestanden) => {
    const li = el('li', 'kaart beheer-inst');
    const melding = el('p', 'beheer-inst-melding');
    melding.setAttribute('role', 'status');
    const nieuwste = Math.max(0, ...bestanden.map((bestand) => new Date(bestand.created_at || bestand.updated_at || 0).getTime() || 0));
    const kop = el('div', 'beheer-inst-kop');
    const tijd = el('time', 'beheer-inst-datum', nieuwste ? instDatum.format(new Date(nieuwste)) : 'Datum onbekend');
    if (nieuwste) tijd.dateTime = new Date(nieuwste).toISOString();
    kop.append(el('span', 'beheer-inst-richting', 'Map ' + map.slice(0, 8)), tijd);
    const samen = bestanden.reduce((som, bestand) => som + (Number(bestand.metadata?.size) || 0), 0);
    const gegevens = el('dl', 'beheer-inst-gegevens');
    [['Bestanden', instAantal(bestanden.length, 'bestand', 'bestanden') + ', samen ' + instGrootte(samen)], ['Volledige map', map]].forEach(([term, waarde]) => {
      const blok = el('div');
      blok.append(el('dt', '', term), el('dd', '', waarde));
      gegevens.append(blok);
    });
    li.append(kop, gegevens);
    if (nieuwste && Date.now() - nieuwste < 60 * 60 * 1000) li.append(el('p', 'beheer-inst-let', 'Minder dan een uur oud: misschien is iemand nog aan het insturen. Wacht liever even voor je deze map wist.'));
    const lijst = el('ul', 'beheer-inst-bestanden');
    lijst.setAttribute('aria-label', 'Bestanden');
    const regels = bestanden.map((bestand) => instBestand(map + '/' + bestand.name, bestand.name, bestand.metadata?.size, melding));
    lijst.append(...regels.map((regel) => regel.li));
    const [acties, bevestiging] = instBevestiging({
      knopTekst: 'Wis deze map',
      vraagTekst: 'Wil je map ' + map.slice(0, 8) + ' met ' + instAantal(bestanden.length, 'bestand', 'bestanden') + ' wissen? Ze horen bij geen inzending en verdwijnen voorgoed.',
      jaTekst: 'Ja, wis deze map',
      opWissen: () => instWisLosse(map, regels, li, melding)
    });
    li.append(lijst, acties, bevestiging, melding);
    li.nieuwste = nieuwste;
    return li;
  };
  const laadLosse = async (versie, bekend) => {
    try {
      const opslag = auth.client.storage.from(INST_EMMER);
      // De hoofdmap pagina per pagina (1000 per keer, op naam), zodat ook bij veel inzendingen geen map ontbreekt.
      const PAGINA = 1000;
      const wortel = [];
      let teVeel = false;
      for (let offset = 0; ; offset += PAGINA) {
        const pagina = await opslag.list('', { limit: PAGINA, offset });
        if (versie !== laadVersie) return;
        if (pagina.error) throw pagina.error;
        const items = pagina.data || [];
        wortel.push(...items);
        if (items.length < PAGINA) break;
        if (offset + PAGINA >= 50 * PAGINA) { teVeel = true; break; }
      }
      // Mappen hebben geen id; alleen mapnamen in de vorm van een uuid tellen.
      let mappen = wortel.filter((item) => item && !item.id && instUuid.test(item.name) && !bekend.has(item.name)).map((item) => item.name);
      // Meer dan 500 inzendingen: oudere mappen eerst nog in de tabel opzoeken.
      if (instAfgekapt && mappen.length) {
        const gevonden = new Set();
        for (let i = 0; i < mappen.length; i += 100) {
          const { data, error } = await auth.client.from('insturingen').select('map').in('map', mappen.slice(i, i + 100));
          if (error) throw error;
          (data || []).forEach((rij) => gevonden.add(String(rij.map).toLowerCase()));
        }
        if (versie !== laadVersie) return;
        mappen = mappen.filter((map) => !gevonden.has(map));
      }
      const inhoudMappen = await Promise.all(mappen.slice(0, 50).map(async (map) => {
        const { data, error } = await opslag.list(map, { limit: 100 });
        if (error) throw error;
        return [map, (data || []).filter((bestand) => bestand && bestand.id)];
      }));
      if (versie !== laadVersie) return;
      const kaarten = inhoudMappen.filter(([, bestanden]) => bestanden.length).map(([map, bestanden]) => instLosseKaart(map, bestanden)).sort((a, b) => b.nieuwste - a.nieuwste);
      $('inst-losse-lijst').replaceChildren(...kaarten);
      instLosseStatus.textContent = mappen.length > 50 ? 'Hier staan 50 van de ' + mappen.length + ' mappen. Wis er een paar en vernieuw de pagina voor de rest.'
        : teVeel ? 'Alleen de eerste ' + new Intl.NumberFormat('nl-BE').format(wortel.length) + ' mappen in de opslag zijn nagekeken; er staan er nog meer.' : '';
      $('inst-losse').hidden = !kaarten.length && !teVeel;
    } catch {
      if (versie !== laadVersie) return;
      $('inst-losse-lijst').replaceChildren();
      instLosseStatus.textContent = 'Controleren op losse bestanden is niet gelukt. Vernieuw de pagina om het opnieuw te proberen.';
      $('inst-losse').hidden = false;
    }
  };

  const laadInsturingen = async (versie) => {
    try {
      const { data, error } = await auth.client.from('insturingen')
        .select('id,map,richting,vak,email,bestanden,gemaakt,school_id,school_tekst,richting_id,richting_tekst,gearchiveerd_op')
        .order('gemaakt', { ascending: false })
        .limit(INST_MAX);
      if (versie !== laadVersie) return;
      if (error) throw error;
      const rijen = Array.isArray(data) ? data : [];
      instAfgekapt = rijen.length >= INST_MAX;
      const items = rijen.map(instKaart);
      items.forEach((item) => instItemVan.set(item.li, item));
      instRijen = items.filter((item) => !item.rij.gearchiveerd_op);
      instKlaar = items.filter((item) => item.rij.gearchiveerd_op);
      instTellen();
      schermNaLaden();
    } catch {
      if (versie !== laadVersie) return;
      instRijen = [];
      instKlaar = [];
      $('inst-scherm-rij').hidden = true;
      schermNaLaden();
      $('inst-teller').textContent = '';
      $('inst-leeg').hidden = false;
      $('inst-leeg').textContent = 'Ingestuurd materiaal laden is niet gelukt. Staat de SQL voor insturingen al in het project? Vernieuw anders de pagina om het opnieuw te proberen.';
      return;
    }
    await laadLosse(versie, new Set([...instRijen, ...instKlaar].map((item) => item.map)));
  };
  const instLeegmaken = () => {
    instKijker?.disconnect();
    instWachtrij.length = 0;
    instRijen = [];
    instKlaar = [];
    instAfgekapt = false;
    sluitInstBevestiging = null;
    $('inst-losse-lijst').replaceChildren();
    $('inst-losse').hidden = true;
    $('inst-scherm-rij').hidden = true;
    sluitScherm(false);
    schermOpen.clear();
    $('inst-teller').textContent = '';
    instStatus.textContent = '';
    instLosseStatus.textContent = '';
    schermStatus.textContent = '';
    $('inst-leeg').hidden = false;
    $('inst-leeg').textContent = 'Even laden.';
  };

  // Instuurscherm: een eigen scherm binnen Beheer, achter de knop bij Ingestuurd materiaal. Eerst alle scholen die iets
  // instuurden, dan per school de vakken (per richting) en per vak de inzendingen met hun bestanden. Alleen hier staan de
  // inzendingen zelf: downloaden, wegzetten als je klaar bent, en wissen. Weggezette staan onderaan bij de scholen.
  // De terugknop van de browser gaat een stap terug (history.state.instScherm). Alles wat studenten intypten gaat via textContent.
  const CAT = window.BES_CATALOGUS || null;
  const wrap = document.querySelector('.beheer-wrap');
  const scherm = $('inst-scherm');
  const schermTitel = $('scherm-titel');
  const schermSub = $('scherm-sub');
  const schermInhoud = $('scherm-inhoud');
  const schermTerug = $('scherm-terug');
  const schermKnop = $('inst-scherm-knop');
  const schermDatum = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'short' });
  const paginaTitel = document.title;
  let schermView = null;
  let beheerScroll = 0;
  let scholenScroll = 0;
  // Hoeveel wissels er nu lopen; zolang er een loopt, telt een tik op een school of terug niet mee.
  let schermWissels = 0;
  // Welke vakken (en Weggezet) openstaan, zodat ze open blijven als het scherm zich opnieuw tekent.
  const schermOpen = new Set();

  // De schrijfwijze die het vaakst voorkomt; bij gelijke stand de nieuwste (de rijen staan nieuwste eerst).
  const meesteNaam = (namen) => { let naam = ''; let meeste = 0; namen.forEach((aantal, variant) => { if (aantal > meeste) { meeste = aantal; naam = variant; } }); return naam; };
  const telNaam = (namen, naam) => namen.set(naam, (namen.get(naam) || 0) + 1);
  const groep = (lijst, sleutel, nieuw) => { if (!lijst.has(sleutel)) lijst.set(sleutel, nieuw()); return lijst.get(sleutel); };
  const opNaam = (a, b) => a.naam.localeCompare(b.naam, 'nl', { sensitivity: 'base' });
  // Oudere rijen hebben alleen 'richting', in de vorm "Richting, School".
  const splitsRichting = (tekst) => { const t = instToon(tekst); const i = t.lastIndexOf(', '); return i > 0 ? [t.slice(0, i), t.slice(i + 2)] : [t, '']; };
  // School en richting: de naam uit de catalogus als de student er een koos, anders wat hij zelf typte.
  const schoolVan = (rij) => {
    const uitCatalogus = CAT && typeof rij.school_id === 'string' ? CAT.school(rij.school_id) : null;
    return (uitCatalogus ? uitCatalogus.naam : instToon(rij.school_tekst) || splitsRichting(rij.richting)[1]) || 'School onbekend';
  };
  const richtingVan = (rij) => {
    const uitCatalogus = CAT && typeof rij.richting_id === 'string' ? CAT.richting(rij.richting_id) : null;
    return (uitCatalogus ? uitCatalogus.naam : instToon(rij.richting_tekst) || splitsRichting(rij.richting)[0]) || 'Richting onbekend';
  };
  // School > richting > vak. Een getypte naam die gelijk is aan een naam uit de catalogus komt in dezelfde groep.
  const schermGroepen = () => {
    const scholen = new Map();
    instRijen.forEach((item) => {
      const rij = item.rij;
      const schoolNaam = schoolVan(rij);
      const richtingNaam = richtingVan(rij);
      const vakNaam = instToon(rij.vak);
      const moment = rij.gemaakt ? new Date(rij.gemaakt).getTime() : NaN;
      const tijd = Number.isFinite(moment) ? moment : 0;
      const bestanden = Array.isArray(rij.bestanden) ? rij.bestanden.filter((bestand) => bestand && typeof bestand === 'object').length : 0;
      const school = groep(scholen, instSleutel(schoolNaam), () => ({ sleutel: instSleutel(schoolNaam), namen: new Map(), inzendingen: 0, bestanden: 0, laatste: 0, richtingen: new Map() }));
      const richting = groep(school.richtingen, instSleutel(richtingNaam), () => ({ sleutel: instSleutel(richtingNaam), namen: new Map(), inzendingen: 0, vakken: new Map() }));
      const vak = groep(richting.vakken, instSleutel(vakNaam), () => ({ sleutel: instSleutel(vakNaam), namen: new Map(), items: [], bestanden: 0, laatste: 0 }));
      telNaam(school.namen, schoolNaam);
      telNaam(richting.namen, richtingNaam);
      if (vakNaam) telNaam(vak.namen, vakNaam);
      school.inzendingen += 1;
      school.bestanden += bestanden;
      school.laatste = Math.max(school.laatste, tijd);
      richting.inzendingen += 1;
      vak.items.push(item);
      vak.bestanden += bestanden;
      vak.laatste = Math.max(vak.laatste, tijd);
    });
    return scholen;
  };
  const samenvatting = (...delen) => delen.filter(Boolean).join(' · ');
  // Vaste spaties, zodat "laatste 1 nov" nooit over twee regels breekt.
  const laatste = (tijd) => tijd ? 'laatste ' + schermDatum.format(tijd).replace(/ /g, ' ') : '';
  const pijl = () => { const teken = el('span', 'pijl', '→'); teken.setAttribute('aria-hidden', 'true'); return teken; };

  const tekenScholen = () => {
    const scholen = [...schermGroepen().values()].map((school) => ({ ...school, naam: meesteNaam(school.namen) }))
      .sort((a, b) => b.inzendingen - a.inzendingen || opNaam(a, b));
    schermTitel.textContent = 'Instuurscherm';
    schermSub.textContent = 'Alle scholen met open inzendingen, met het meeste materiaal bovenaan. Tik op een school om te zien welke vakken er binnenkwamen. Klaar met een inzending? Zet haar weg, dan staat ze onderaan bij Weggezet.'
      + (instAfgekapt ? ' Alleen de ' + (instRijen.length + instKlaar.length) + ' nieuwste inzendingen tellen mee.' : '');
    const lijst = el('ul', 'beheer-scherm-lijst');
    lijst.setAttribute('aria-label', 'Scholen');
    scholen.forEach((school) => {
      let vakken = 0;
      school.richtingen.forEach((richting) => richting.vakken.forEach((vak) => { if (vak.sleutel) vakken += 1; }));
      const knop = el('button', 'kaart kaart-pijl beheer-scherm-school');
      knop.type = 'button';
      const tekst = el('span', 'kaart-tekst');
      tekst.append(el('span', 'kaart-titel', school.naam), el('span', 'kaart-sub', samenvatting(instAantal(school.inzendingen, 'inzending', 'inzendingen'), vakken ? instAantal(vakken, 'vak', 'vakken') : '', laatste(school.laatste))));
      knop.append(tekst, pijl());
      knop.addEventListener('click', () => schermNaar({ view: 'school', school: school.sleutel }));
      const li = el('li');
      li.append(knop);
      lijst.append(li);
    });
    const delen = [scholen.length ? lijst : el('p', 'beheer-scherm-geen', 'Alles is weggezet. Er staat niets meer open.')];
    if (instKlaar.length) {
      const weg = el('section', 'beheer-scherm-weggezet');
      weg.setAttribute('aria-label', 'Weggezet');
      const wegLijst = el('ul', 'beheer-scherm-lijst');
      wegLijst.append(schermVouw('weggezet', 'Weggezet', samenvatting(instAantal(instKlaar.length, 'inzending', 'inzendingen'), 'klaar, niets gewist'), instKlaar, ' is-weggezet'));
      weg.append(wegLijst);
      delen.push(weg);
    }
    schermInhoud.replaceChildren(...delen);
  };

  // Een vak (of Weggezet) klapt open met zijn inzendingen, nieuwste eerst: per inzending de gegevens, de bestanden met hun
  // downloadknop, wegzetten en wissen. De kaarten komen pas bij het eerste openen in de pagina. sleutel: om open te blijven na hertekenen.
  const schermVouw = (sleutel, titel, sub, items, klasse = '') => {
    const li = el('li', 'kaart beheer-scherm-vak' + klasse);
    li.dataset.vak = sleutel;
    const id = 'scherm-vak-' + (++instVolgnummer);
    const open = schermOpen.has(sleutel);
    const knop = el('button', 'beheer-scherm-vakknop');
    knop.type = 'button';
    knop.setAttribute('aria-expanded', String(open));
    knop.setAttribute('aria-controls', id);
    const tekst = el('span', 'kaart-tekst');
    tekst.append(el('span', 'kaart-titel' + (titel ? '' : ' beheer-inst-geen'), titel || 'Geen vak opgegeven'), el('span', 'kaart-sub', sub));
    knop.append(tekst, pijl());
    const paneel = el('div', 'beheer-scherm-paneel');
    paneel.id = id;
    paneel.hidden = !open;
    const lijst = el('ul', 'beheer-inst-lijst');
    lijst.setAttribute('aria-label', 'Inzendingen');
    paneel.append(lijst);
    let gevuld = false;
    const vul = () => {
      if (gevuld) return;
      gevuld = true;
      lijst.append(...items.map((item) => item.li));
      items.forEach(instMeet);
    };
    if (open) vul();
    knop.addEventListener('click', () => {
      const nuOpen = knop.getAttribute('aria-expanded') !== 'true';
      knop.setAttribute('aria-expanded', String(nuOpen));
      if (nuOpen) {
        schermOpen.add(sleutel);
        vul();
        toonBlok(paneel);
      } else {
        schermOpen.delete(sleutel);
        if (sluitInstBevestiging && !instBezig && paneel.contains(document.activeElement)) sluitInstBevestiging(false);
        verbergBlok(paneel, () => { if (knop.getAttribute('aria-expanded') === 'true') paneel.hidden = false; });
      }
    });
    li.append(knop, paneel);
    return li;
  };
  const schermVak = (school, richting, vak) => schermVouw(school + '|' + richting + '|' + vak.sleutel, vak.naam,
    samenvatting(instAantal(vak.items.length, 'inzending', 'inzendingen'), instAantal(vak.bestanden, 'bestand', 'bestanden'), laatste(vak.laatste)), vak.items);
  // Na wegzetten of wissen: de kaart (of het vak of de richting die er leeg door wordt) schuift weg, dan tekent het scherm
  // zich opnieuw op dezelfde hoogte en krijgt het vak waar de kaart stond de focus. Is de school leeg, dan fadet het naar de scholen.
  const schermWegBlok = (li) => {
    const vak = li.closest('[data-vak]');
    if (!vak || vak.querySelectorAll('.beheer-inst').length > 1) return li;
    const groep = vak.closest('.beheer-scherm-richting, .beheer-scherm-weggezet');
    return groep && groep.querySelectorAll('[data-vak]').length === 1 ? groep : vak;
  };
  const schermHerteken = (plekVak) => {
    if (!wrap.classList.contains('toont-scherm')) return;
    const stand = schermStand() || { view: 'scholen' };
    const van = schermView;
    const teken = () => {
      const plek = window.scrollY;
      schermView = tekenView(stand);
      if (van === schermView) window.scrollTo(0, plek);
      else {
        // De school is leeg: het scherm staat weer bij de scholen, en de geschiedenis zegt dat dan ook.
        zetStand({ view: 'scholen' }, false);
        window.scrollTo(0, scholenScroll);
      }
      const vak = plekVak && [...schermInhoud.querySelectorAll('[data-vak]')].find((blok) => blok.dataset.vak === plekVak);
      (vak?.querySelector('.beheer-scherm-vakknop') || schermTitel).focus({ preventScroll: true });
    };
    if (van === 'school' && stand.view === 'school' && !schermGroepen().has(stand.school)) {
      schermWissels += 1;
      wissel(scherm, teken).finally(() => { schermWissels -= 1; });
    } else teken();
  };
  // Geeft false als de school er niet meer is (bv. alles gewist); dan toont het scherm de scholen.
  const tekenSchool = (sleutel) => {
    const school = schermGroepen().get(sleutel);
    if (!school) return false;
    schermTitel.textContent = meesteNaam(school.namen);
    schermSub.textContent = instAantal(school.inzendingen, 'open inzending', 'open inzendingen') + ' met samen ' + instAantal(school.bestanden, 'bestand', 'bestanden') + '. Tik op een vak om de bestanden te zien.';
    const richtingen = [...school.richtingen.values()].map((richting) => ({ ...richting, naam: meesteNaam(richting.namen) }))
      .sort((a, b) => b.inzendingen - a.inzendingen || opNaam(a, b));
    schermInhoud.replaceChildren(...richtingen.map((richting) => {
      const id = 'scherm-richting-' + (++instVolgnummer);
      const blok = el('section', 'beheer-scherm-richting');
      blok.setAttribute('aria-labelledby', id);
      const kop = el('h2', 'sectie-kop', richting.naam);
      kop.id = id;
      const lijst = el('ul', 'beheer-scherm-lijst');
      [...richting.vakken.values()].map((vak) => ({ ...vak, naam: meesteNaam(vak.namen) }))
        // Vakken met het meeste materiaal eerst; inzendingen zonder vak onderaan.
        .sort((a, b) => (a.sleutel === '') - (b.sleutel === '') || b.items.length - a.items.length || opNaam(a, b))
        .forEach((vak) => lijst.append(schermVak(sleutel, richting.sleutel, vak)));
      blok.append(kop, lijst);
      return blok;
    }));
    return true;
  };
  const tekenView = (stand) => {
    const view = stand.view === 'school' && tekenSchool(stand.school) ? 'school' : (tekenScholen(), 'scholen');
    schermTerug.textContent = view === 'school' ? '← Alle scholen' : '← Terug naar Ingestuurd';
    return view;
  };

  // Stand in de geschiedenis: { view, school, diepte }. diepte telt hoeveel stappen het scherm boven Beheer ligt.
  const schermStand = () => (history.state && history.state.instScherm) || null;
  const zonderScherm = () => { const { instScherm, ...rest } = history.state || {}; return Object.keys(rest).length ? rest : null; };
  const zetStand = (stand, nieuw) => {
    const diepte = ((schermStand() && schermStand().diepte) || 0) + (nieuw ? 1 : 0);
    history[nieuw ? 'pushState' : 'replaceState']({ ...(history.state || {}), instScherm: { ...stand, diepte } }, '', '#instuurscherm');
  };
  // Kort uitfaden, wisselen terwijl niets zichtbaar is, en weer infaden (BES.wissel uit app.js). Zonder app.js meteen.
  const wissel = (element, verander) => (window.BES.wissel ? window.BES.wissel(element, verander) : Promise.resolve().then(verander));
  const toonStand = async (stand) => {
    schermWissels += 1;
    try {
      if (!wrap.classList.contains('toont-scherm')) {
        // Van Beheer naar het scherm: Beheer faadt uit en het scherm faadt in, bovenaan de pagina.
        const plek = window.scrollY;
        await wissel(wrap, () => {
          beheerScroll = plek;
          schermView = tekenView(stand);
          wrap.classList.add('toont-scherm');
          $('inhoud').setAttribute('aria-labelledby', 'scherm-titel');
          document.title = 'Instuurscherm | Berie\'s Exam Space';
          window.scrollTo(0, 0);
        });
      } else {
        // Van scholen naar een school en terug, en terug bij de scholen op dezelfde hoogte.
        const van = schermView;
        await wissel(scherm, () => {
          if (van === 'scholen') scholenScroll = window.scrollY;
          schermStatus.textContent = '';
          schermView = tekenView(stand);
          if (van !== schermView) window.scrollTo(0, schermView === 'scholen' ? scholenScroll : 0);
        });
      }
      if (wrap.classList.contains('toont-scherm')) schermTitel.focus({ preventScroll: true });
    } finally {
      schermWissels -= 1;
    }
  };
  // Een tweede tik tijdens een wissel telt niet mee, anders komen er dubbele stappen in de geschiedenis.
  const schermNaar = (stand) => {
    if (schermWissels) return;
    zetStand(stand, true);
    toonStand(stand);
  };
  // herstel: Beheer faadt weer in, op de plek waar je was, met de focus op de knop. Zonder herstel meteen (bv. bij een ander account).
  function sluitScherm(herstel = true) {
    if (!wrap.classList.contains('toont-scherm')) return;
    const terug = () => {
      wrap.classList.remove('toont-scherm');
      $('inhoud').setAttribute('aria-labelledby', 'admin-titel');
      document.title = paginaTitel;
      schermView = null;
      schermInhoud.replaceChildren();
      schermStatus.textContent = '';
      if (herstel) window.scrollTo(0, beheerScroll);
    };
    if (!herstel) { terug(); return; }
    schermWissels += 1;
    wissel(wrap, terug).finally(() => {
      schermWissels -= 1;
      if (!wrap.classList.contains('toont-scherm') && !$('inst-scherm-rij').hidden && !schermKnop.disabled) schermKnop.focus({ preventScroll: true });
    });
  }
  // Na het laden: een open scherm krijgt de nieuwe cijfers. Kom je binnen met #instuurscherm (vernieuwen, terugknop), dan gaat het open.
  function schermNaLaden() {
    if (!instRijen.length && !instKlaar.length) {
      if (location.hash === '#instuurscherm') history.replaceState(zonderScherm(), '', '#ingestuurd');
      sluitScherm();
      return;
    }
    if (wrap.classList.contains('toont-scherm')) { schermView = tekenView(schermStand() || { view: 'scholen' }); return; }
    if (location.hash !== '#instuurscherm') return;
    if (!schermStand()) zetStand({ view: 'scholen' }, false);
    toonStand(schermStand());
  }

  schermKnop.addEventListener('click', () => schermNaar({ view: 'scholen' }));
  schermTerug.addEventListener('click', () => {
    if (schermWissels) return;
    const stand = schermStand();
    const diepte = (stand && stand.diepte) || 0;
    if (schermView === 'school') {
      // Een school ligt altijd een stap boven de scholen, ook na vernieuwen: dan doet terug hetzelfde als de terugknop van de browser.
      if (stand && stand.view === 'school' && diepte >= 1) history.back();
      else { zetStand({ view: 'scholen' }, false); toonStand({ view: 'scholen' }); }
    } else if (diepte > 0) history.go(-diepte);
    else { history.replaceState(zonderScherm(), '', '#ingestuurd'); sluitScherm(); }
  });
  window.addEventListener('popstate', () => {
    const stand = schermStand();
    if (stand && beheerderId && (instRijen.length || instKlaar.length)) toonStand(stand);
    else sluitScherm();
  });

  const laad = async (versie) => {
    await auth.gereed;
    const user = await auth.gebruiker();
    if (versie !== laadVersie) return null;
    if (!user) { status.textContent = 'Log in om dit overzicht te zien.'; return false; }
    status.textContent = 'Even laden.';
    const [overzicht, dagen] = await Promise.all([
      auth.client.rpc('beheer_overzicht'),
      auth.client.rpc('studie_dagcijfers', { p_dagen: 30 })
    ]);
    if (versie !== laadVersie) return null;
    if (overzicht.error) { status.textContent = 'Laden is niet gelukt. Staat de SQL voor het beheeroverzicht al in het project?'; return false; }
    const o = overzicht.data;
    if (!o) { status.textContent = 'Dit overzicht is alleen voor de beheerder.'; return false; }

    $('tegel-accounts').textContent = o.accounts.totaal;
    $('tegel-nieuw').textContent = o.accounts.week;
    $('tegel-week').textContent = o.accounts.actief_week;
    // Pro bestaat niet meer: 'plus' telt Plus en oud Pro samen, 'pro' is 0 (een oudere SQL telde Pro nog apart).
    $('tegel-plus').textContent = (o.plannen.plus || 0) + (o.plannen.pro || 0);

    cijfers('beheer-abo', [
      [o.plannen.in_proef, 'in een proefmaand'],
      [o.plannen.betaald, 'betalend'],
      [o.plannen.opgezegd, 'opgezegd, loopt nog'],
      [(o.plannen.proeven_plus || 0) + (o.plannen.proeven_pro || 0), 'proefmaanden ooit']
    ]);

    // Accounts per richting (aparte SQL beheer_richtingen). Zonder keuze = account van voor de kaart.
    auth.client.rpc('beheer_richtingen').then(({ data, error }) => {
      if (versie !== laadVersie) return;
      if (error || !Array.isArray(data)) { $('beheer-richtingen').replaceChildren(el('p', 'sub', 'Nog niet beschikbaar: de SQL beheer-richtingen staat nog niet in het project.')); return; }
      const cat = window.BES_CATALOGUS || null;
      const naam = (id) => {
        if (!id) return 'nog geen richting gekozen (account van voor de kaart)';
        const r = cat ? cat.richting(id) : null; const s = r ? cat.school(r.school) : null;
        return r ? r.naam + (s ? ' · ' + ((s.kort && s.kort[0]) || s.naam) : '') : id;
      };
      cijfers('beheer-richtingen', data.map((rij) => [rij.aantal, naam(rij.richting)]));
    }, () => {});

    // Elk account met naam, e-mail en gegevens; zoeken op naam of e-mail. Een oude rij met 'pro' toont als Plus.
    const wanneer = (moment) => moment ? lang.format(new Date(moment)) : 'Nog nooit';
    const planId = (plan) => plan === 'plus' || plan === 'pro' ? 'plus' : 'free';
    const planTekst = (rij) => {
      if (planId(rij.plan) !== 'plus') return 'Free';
      const soort = rij.plan_status === 'proef' ? 'proefmaand' : rij.plan_status === 'opgezegd' ? 'opgezegd' : 'betaald';
      return 'Plus, ' + soort + (rij.plan_tot ? ' tot ' + kort.format(new Date(rij.plan_tot)) : '');
    };
    const inlogNamen = { google: 'Google', email: 'E-mail en wachtwoord' };
    const jaarNamen = { '1ba': '1ste bachelor', '2ba': '2de bachelor', '3ba': '3de bachelor', master: 'Master', anders: 'Anders' };
    accounts = (o.accounts.nieuwste || []).map((rij) => {
      const li = el('li', 'kaart beheer-account');
      li.dataset.plan = planId(rij.plan);
      // Waarden om op te sorteren; null betekent leeg (komt onderaan).
      const tijd = (moment) => moment ? new Date(moment).getTime() : null;
      const planRang = planId(rij.plan) !== 'plus' ? 0 : rij.plan_status === 'opgezegd' ? 1 : rij.plan_status === 'proef' ? 2 : 3;
      li.sorteer = {
        gemaakt: tijd(rij.gemaakt), ingelogd: tijd(rij.laatst_ingelogd), geoefend: tijd(rij.laatst_geoefend),
        naam: (rij.naam || rij.email || '').trim().toLowerCase() || null,
        via: (Array.isArray(rij.via) ? rij.via : [rij.via || 'email']).map((p) => inlogNamen[p] || p).join(', ').toLowerCase(),
        bevestigd: rij.bevestigd ? 1 : 0, plan: planRang,
        rondes: Number(rij.rondes) || 0, vragen: Number(rij.vragen) || 0,
        score: rij.score === null || rij.score === undefined ? null : Number(rij.score),
        fouten: Number(rij.open_fouten) || 0
      };
      li.dataset.zoek = [rij.naam, rij.bijnaam, rij.email].filter(Boolean).join(' ').toLowerCase();
      // Wat iemand intypte: zonder stuurtekens en zonder tekens die de leesrichting omdraaien; een mailadres met vreemde tekens wordt geen link.
      const naamTekst = instToon(rij.naam);
      const bijnaamTekst = instToon(rij.bijnaam);
      const mailTekst = instToon(rij.email);
      const naam = (naamTekst || 'Geen naam') + (bijnaamTekst ? ' (' + bijnaamTekst + ')' : '');
      const kop = el('div', 'beheer-account-kop');
      const letter = el('span', 'beheer-account-letter', (Array.from(naamTekst || mailTekst || '?')[0] || '?').toUpperCase());
      letter.setAttribute('aria-hidden', 'true');
      const wie = el('div', 'beheer-account-wie');
      wie.append(el('span', 'beheer-account-naam', naam));
      if (mailTekst && instMailVorm.test(mailTekst)) {
        const mail = el('a', 'beheer-account-mail', mailTekst);
        mail.href = 'mailto:' + mailTekst;
        wie.append(mail);
      } else if (mailTekst) wie.append(el('span', 'beheer-inst-geen', mailTekst));
      const labels = el('div', 'beheer-account-labels');
      const plan = el('span', 'beheer-plan', planId(rij.plan) === 'plus' ? 'Plus' : 'Free');
      plan.dataset.plan = planId(rij.plan);
      labels.append(plan);
      const benJij = Boolean(rij.email && user.email && rij.email.toLowerCase() === user.email.toLowerCase());
      if (benJij || rij.beheerder) labels.append(el('span', 'beheer-plan is-beheerder', benJij ? 'Jij' : 'Beheerder'));
      kop.append(letter, wie, labels);
      li.append(kop);
      const gegevens = el('dl', 'beheer-account-gegevens');
      [
        ['Account gemaakt', lang.format(new Date(rij.gemaakt))],
        ['Laatst ingelogd', wanneer(rij.laatst_ingelogd)],
        ['Inloggen via', (Array.isArray(rij.via) ? rij.via : [rij.via || 'email']).map((p) => inlogNamen[p] || p).join(', ')],
        ['E-mail bevestigd', rij.bevestigd ? 'Ja' : 'Nee'],
        ['Plan', planTekst(rij)],
        ['Geoefend', rij.rondes + (rij.rondes === 1 ? ' ronde, ' : ' rondes, ') + rij.vragen + (rij.vragen === 1 ? ' vraag' : ' vragen') + (rij.score === null ? '' : ', ' + rij.score + '% goed')],
        ['Laatst geoefend', wanneer(rij.laatst_geoefend)],
        ['Open fouten', rij.open_fouten]
      ].forEach(([term, waarde]) => {
        const paar = el('div');
        paar.append(el('dt', '', term), el('dd', '', waarde));
        gegevens.append(paar);
      });
      li.append(gegevens);
      // Wat iemand over zichzelf vertelde (optioneel), als platte tekst.
      const over = rij.over && typeof rij.over === 'object' ? rij.over : null;
      // Stuurtekens en tekens die de leesrichting omdraaien eruit; bij de lange tekst blijven de regeleinden staan (white-space: pre-line).
      const overTekst = (waarde, max, regels) => typeof waarde === 'string' ? (regels ? waarde.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '') : instToon(waarde)).trim().slice(0, max) : '';
      const overJaar = over && Object.hasOwn(jaarNamen, over.jaar) ? jaarNamen[over.jaar] : '';
      if (over && (overTekst(over.studie, 60) || overJaar || overTekst(over.tekst, 300, true))) {
        const blok = el('div', 'beheer-over');
        blok.append(el('p', 'beheer-over-kop', over.openbaar === true ? 'Over zichzelf, openbaar' : 'Over zichzelf, alleen voor jou'));
        const regel = [overTekst(over.studie, 60), overJaar].filter(Boolean).join(' · ');
        if (regel) blok.append(el('p', 'beheer-over-regel', regel));
        if (overTekst(over.tekst, 300, true)) blok.append(el('p', 'beheer-over-tekst', overTekst(over.tekst, 300, true)));
        li.append(blok);
      }
      return li;
    });
    totaalAccounts = o.accounts.totaal || accounts.length;
    $('accounts-teller').textContent = totaalAccounts;
    rijen('beheer-nieuwste', accounts, 'Nog geen accounts.');
    sorteer();
    telAccounts();

    cijfers('beheer-oefenen', [
      [o.oefenen.sessies_week, 'rondes deze week'],
      [o.oefenen.vragen_week, 'vragen deze week'],
      [o.oefenen.score_week === null ? '-' : o.oefenen.score_week + '%', 'goed deze week'],
      [o.oefenen.open_fouten, 'open fouten'],
      [o.oefenen.examens, 'examens ingevuld']
    ]);
    rijen('beheer-vakken', (o.oefenen.top_vakken || []).map((rij) => {
      const li = el('li');
      li.append(el('span', '', vakNaam.get(rij.vak) || rij.vak), el('small', '', rij.sessies + (rij.sessies === 1 ? ' ronde' : ' rondes') + ' in 30 dagen'));
      return li;
    }), 'De laatste 30 dagen nog niet geoefend.');

    cijfers('beheer-feedback-cijfers', [
      [o.feedback.week, 'deze week'],
      [o.feedback.totaal, 'in totaal']
    ]);
    toonFeedback((o.feedback.nieuwste || []), null);
    // Alle meldingen met wegzetten (aparte SQL feedback-wegzetten). Zonder die SQL blijft de lijst van 5 hierboven staan.
    auth.client.rpc('beheer_feedback').then(({ data, error }) => {
      if (versie !== laadVersie || error || !Array.isArray(data)) return;
      toonFeedback(data, versie);
    }, () => {});

    toonBoeken(o);

    rijen('beheer-vertrek', Object.entries(o.vertrek || {}).sort((a, b) => b[1] - a[1]).map(([reden, aantal]) => {
      const li = el('li');
      li.append(el('span', '', redenen[reden] || reden), el('small', '', aantal + ' keer'));
      return li;
    }), 'Nog niemand heeft zijn account gewist.');

    if (!dagen.error) balken('beheer-lijst', dagen.data || [], 'oefenaars', 'oefenaars');
    else $('beheer-lijst').replaceChildren(el('li', 'beheer-leeg', 'De dagcijfers laden is niet gelukt.'));
    balken('beheer-nieuw-lijst', o.accounts.per_dag || [], 'nieuw', 'nieuwe accounts');

    wisStatus();
    beheerderId = user.id;
    inhoud.hidden = false;
    balkVast();
    // Pas nu de beheerder bevestigd is; laadt los van de rest, met een eigen melding als het mislukt.
    laadInsturingen(versie).catch(() => {});
    return true;
  };

  // Feedback: open meldingen, en weggezette die bewaard blijven. Met versie = null is wegzetten er nog niet.
  const feedbackSoorten = { fout: 'Fout in een vraag', idee: 'Idee', anders: 'Iets anders' };
  const feedbackTekst = (tekst) => String(tekst || '').split(/\r?\n/).map(instToon).filter(Boolean).join('\n');
  const toonFeedback = (lijst, versie) => {
    const kan = versie !== null;
    const knop = $('beheer-feedback-toon');
    const weg = $('beheer-feedback-weg');
    const melding = $('beheer-feedback-status');
    let bezig = false;
    const teken = () => {
      const open = lijst.filter((rij) => !rij.afgehandeld_op);
      const klaar = lijst.filter((rij) => rij.afgehandeld_op);
      rijen('beheer-feedback', open.map(maak), kan && lijst.length ? 'Alles is afgehandeld.' : 'Nog geen feedback.');
      rijen('beheer-feedback-klaar', klaar.map(maak), 'Nog niets weggezet.');
      if (!kan) return;
      tel('feedback', open.length);
      $('beheer-feedback-uitleg').textContent = open.length === 1 ? '1 open melding' : open.length + ' open meldingen';
      knop.hidden = !klaar.length;
      if (!klaar.length) { weg.hidden = true; knop.setAttribute('aria-expanded', 'false'); }
      knop.textContent = (knop.getAttribute('aria-expanded') === 'true' ? 'Verberg' : 'Toon') + ' weggezet (' + klaar.length + ')';
    };
    const maak = (rij) => {
      const li = el('li');
      li.append(el('small', '', (feedbackSoorten[rij.soort] || rij.soort) + (rij.vak ? ' · ' + (vakNaam.get(rij.vak) || rij.vak) : '') + ' · ' + lang.format(new Date(rij.gemaakt))), el('p', '', feedbackTekst(rij.tekst)));
      if (!kan) return li;
      const zet = el('button', 'beheer-inst-zet', rij.afgehandeld_op ? 'Zet terug' : 'Klaar, zet weg');
      zet.type = 'button';
      zet.addEventListener('click', async () => {
        if (bezig || versie !== laadVersie) return;
        const wordtKlaar = !rij.afgehandeld_op;
        bezig = true;
        zet.setAttribute('aria-busy', 'true');
        melding.textContent = '';
        let gelukt = false;
        try {
          const { data, error } = await auth.client.rpc('beheer_feedback_zet', { p_id: rij.id, p_klaar: wordtKlaar });
          gelukt = !error && data === true;
        } catch {}
        bezig = false;
        if (versie !== laadVersie) return;
        if (!gelukt) {
          zet.removeAttribute('aria-busy');
          melding.textContent = (wordtKlaar ? 'Wegzetten' : 'Terugzetten') + ' is niet gelukt. Er is niets veranderd; probeer het opnieuw.';
          return;
        }
        rij.afgehandeld_op = wordtKlaar ? new Date().toISOString() : null;
        melding.textContent = wordtKlaar ? 'Weggezet. De melding blijft bewaard.' : 'Teruggezet bij de open meldingen.';
        const verder = () => { teken(); const doel = $('beheer-feedback').querySelector('button') || knop; if (!doel.hidden) doel.focus({ preventScroll: true }); };
        verbergBlok(li, verder);
      });
      li.append(zet);
      return li;
    };
    if (kan) knop.onclick = () => {
      const open = knop.getAttribute('aria-expanded') !== 'true';
      knop.setAttribute('aria-expanded', String(open));
      if (open) toonBlok(weg); else verbergBlok(weg);
      teken();
    };
    teken();
  };

  const laadOverzicht = () => {
    const versie = ++laadVersie;
    beheerderId = null;
    inhoud.hidden = true;
    sluitBoekBevestiging = null;
    boekStatus.textContent = '';
    $('beheer-boek-meldingen').replaceChildren();
    instLeegmaken();
    return laad(versie).catch(() => {
      if (versie !== laadVersie) return null;
      status.textContent = 'Laden is niet gelukt. Probeer het later opnieuw.';
      return false;
    });
  };
  // Zelfde account (tokenverversing, tabblad terug): niets doen, zodat de pagina en een open bevestiging blijven staan.
  window.addEventListener('bes:auth', (event) => {
    const id = event.detail?.uitloggen ? null : event.detail?.user?.id || null;
    if (beheerderId && id === beheerderId) return;
    laadOverzicht();
  });
  laadOverzicht();
  return { sluitScherm: () => sluitScherm(false) };
};

// Bekijk als student: eerst de school, dan de richting.
(() => {
  const cat = window.BES_CATALOGUS;
  let r = null; try { r = localStorage.getItem('bes_bekijk_als'); } catch {}
  const stop = document.getElementById('bekijk-stop');
  if (r) {
    const x = cat && cat.richting(r); const s = x && cat.school(x.school);
    document.getElementById('bekijk-nu').textContent = 'Je bekijkt de site nu als: ' + (x ? x.naam + (s ? ' (' + (s.kort[0] || s.naam) + ')' : '') : r) + '.';
    stop.hidden = false;
  }
  stop.addEventListener('click', () => { try { localStorage.removeItem('bes_bekijk_als'); } catch {} location.reload(); });

  // Richting veranderen: eerst de school, dan de richting. Alleen hier in Beheer, zonder de kaart.
  const knop = document.getElementById('bekijk-kies-knop');
  const paneel = document.getElementById('bekijk-kies');
  const vraag = document.getElementById('bekijk-kies-vraag');
  const lijst = document.getElementById('bekijk-kies-lijst');
  if (!cat) { knop.hidden = true; return; }
  const knopje = (tekst, extra, klik, klas) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = tekst;
    if (klas) b.className = klas;
    if (extra) { const e = document.createElement('span'); e.className = 'bekijk-kies-extra'; e.textContent = extra; b.append(e); }
    b.addEventListener('click', klik); return b;
  };
  const zoek = document.getElementById('bekijk-kies-zoek');
  const plat = (t) => (cat.plat ? cat.plat(t) : String(t).toLowerCase()).trim();
  let school = null;
  const aantalLive = (id) => cat.richtingen.filter((x) => x.school === id && x.status === 'live').length;
  const statusTekst = (x) => x.status === 'live' ? 'live' : (x.status === 'binnenkort' ? 'binnenkort' : 'nog leeg');
  const kiesRichting = (x) => () => { try { localStorage.setItem('bes_bekijk_als', x.id); } catch {} location.href = 'hub.html'; };
  const kiesSchool = (s) => () => { school = s; zoek.value = ''; teken(); zoek.focus({ preventScroll: true }); };
  const kort = (s) => (s.kort && s.kort[0]) || s.naam;
  // Eén lijst onder elkaar. Zonder school: scholen (en bij zoeken ook richtingen van alle scholen). Met school: de richtingen ervan.
  const teken = () => {
    const q = plat(zoek.value);
    const rijen = [];
    if (school) {
      vraag.textContent = 'Kies een richting van ' + school.naam + '.';
      rijen.push(knopje('← Andere school', '', () => { school = null; zoek.value = ''; teken(); }, 'is-terug'));
      cat.richtingenVan(school.id).filter((x) => !q || plat(x.naam).includes(q)).forEach((x) => rijen.push(knopje(x.naam, statusTekst(x), kiesRichting(x))));
    } else {
      vraag.textContent = q ? 'Scholen en richtingen die passen.' : 'Kies een school.';
      cat.scholen.filter((s) => !q || [s.naam, s.stad, ...(s.kort || [])].some((v) => plat(v).includes(q)))
        .sort((a, b) => (aantalLive(b.id) - aantalLive(a.id)) || a.naam.localeCompare(b.naam, 'nl'))
        .forEach((s) => { const n = aantalLive(s.id); rijen.push(knopje(s.naam, n ? n + ' live' : '', kiesSchool(s))); });
      if (q) cat.richtingen.filter((x) => plat(x.naam).includes(q))
        .sort((a, b) => ((a.status === 'live' ? 0 : 1) - (b.status === 'live' ? 0 : 1)) || a.naam.localeCompare(b.naam, 'nl'))
        .forEach((x) => { const s = cat.school(x.school); rijen.push(knopje(x.naam + (s ? ' · ' + kort(s) : ''), statusTekst(x), kiesRichting(x))); });
    }
    if (rijen.length === (school ? 1 : 0)) { const p = document.createElement('p'); p.className = 'bekijk-kies-leeg'; p.textContent = 'Niets gevonden.'; rijen.push(p); }
    lijst.replaceChildren(...rijen);
  };
  zoek.addEventListener('input', teken);
  knop.addEventListener('click', () => {
    const open = paneel.hidden;
    paneel.hidden = !open; knop.setAttribute('aria-expanded', String(open));
    if (open) { school = null; zoek.value = ''; teken(); lijst.classList.remove('is-wissel'); void lijst.offsetWidth; lijst.classList.add('is-wissel'); zoek.focus({ preventScroll: true }); paneel.classList.remove('is-erin'); void paneel.offsetWidth; paneel.classList.add('is-erin'); }
  });
})();
