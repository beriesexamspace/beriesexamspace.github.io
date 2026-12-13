// Berichten: gesprekken over boeken tussen koper en verkoper (tabel boek_berichten, SQL boek-berichten.sql).
// Alleen koper en verkoper zien een gesprek (RLS). Op localhost toont ?demo=1 nepgesprekken, zonder database.
(() => {
  'use strict';

  const auth = window.BES?.auth;
  const byId = id => document.getElementById(id);
  const toegang = byId('berichten-toegang');
  const toegangTekst = byId('berichten-toegang-tekst');
  const inloggen = byId('berichten-inloggen');
  const lijstBlok = byId('berichten-lijst-blok');
  const lijst = byId('berichten-lijst');
  const leeg = byId('berichten-leeg');
  const gesprekBlok = byId('gesprek');
  const gesprekTitel = byId('gesprek-titel');
  const gesprekRol = byId('gesprek-rol');
  const berichtenVak = byId('gesprek-berichten');
  const form = byId('gesprek-form');
  const tekstVeld = byId('gesprek-tekst');
  const stuur = byId('gesprek-stuur');
  const resultaat = byId('gesprek-resultaat');
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const demo = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get('demo') === '1';
  const zacht = el => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  const maak = (tag, klasse, tekst) => {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (tekst !== undefined) el.textContent = tekst;
    return el;
  };
  const tijd = iso => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const vandaag = new Date().toDateString() === d.toDateString();
    return vandaag ? d.toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' });
  };

  let ik = null;
  let berichten = [];
  let titels = new Map();
  let open = null; // sleutel boek_id|koper_id
  let bezig = false;
  let pollTimer = 0;

  // ---- Demo: nepdata in het geheugen ----
  const DEMO_IK = '11111111-1111-4111-8111-111111111111';
  const DEMO_ANDER = '22222222-2222-4222-8222-222222222222';
  const demoNu = Date.now();
  const demoData = [
    { id: 'd1', boek_id: 'b1', koper_id: DEMO_ANDER, verkoper_id: DEMO_IK, afzender_id: DEMO_ANDER, tekst: 'Hoi, ik zag je boek "Inleiding psychologie". Is het nog te koop?', gemaakt: new Date(demoNu - 3600e3).toISOString(), gelezen: false },
    { id: 'd2', boek_id: 'b2', koper_id: DEMO_IK, verkoper_id: DEMO_ANDER, afzender_id: DEMO_IK, tekst: 'Hoi, kan ik het boek morgen op de campus ophalen?', gemaakt: new Date(demoNu - 86400e3).toISOString(), gelezen: true },
    { id: 'd3', boek_id: 'b2', koper_id: DEMO_IK, verkoper_id: DEMO_ANDER, afzender_id: DEMO_ANDER, tekst: 'Ja hoor, om 12u aan de ingang van gebouw K?', gemaakt: new Date(demoNu - 80000e3).toISOString(), gelezen: true },
  ];
  const demoTitels = new Map([['b1', 'Inleiding psychologie, 3de druk'], ['b2', 'Statistiek I, met notities']]);

  const laad = async () => {
    if (demo) { berichten = demoData.slice(); titels = demoTitels; return; }
    const r = await auth.client.from('boek_berichten')
      .select('id,boek_id,koper_id,verkoper_id,afzender_id,tekst,gemaakt,gelezen')
      .order('gemaakt', { ascending: true }).limit(1000);
    if (r.error) throw r.error;
    berichten = r.data || [];
    const ids = [...new Set(berichten.map(b => b.boek_id))].filter(id => uuid.test(id) && !titels.has(id));
    if (ids.length) {
      const t = await auth.client.from('boeken').select('id,vak,titel').in('id', ids);
      // Het vak is de naam van het boek, net als op de boekenmarkt.
      const vakken = new Map((window.BES_VAKKEN || []).map(v => [v.id, v.naam]));
      (t.data || []).forEach(b => titels.set(b.id, vakken.get(b.vak) || b.titel));
    }
  };

  const gesprekken = () => {
    const groepen = new Map();
    berichten.forEach(b => {
      const sleutel = b.boek_id + '|' + b.koper_id;
      if (!groepen.has(sleutel)) groepen.set(sleutel, []);
      groepen.get(sleutel).push(b);
    });
    return [...groepen.entries()].map(([sleutel, lijstje]) => ({ sleutel, lijstje, laatste: lijstje[lijstje.length - 1] }))
      .sort((a, b) => Date.parse(b.laatste.gemaakt) - Date.parse(a.laatste.gemaakt));
  };
  const titelVan = boekId => titels.get(boekId) || 'Boek niet meer te koop';
  const rolVan = eerste => eerste.verkoper_id === ik ? 'Je verkoopt dit boek' : 'Je wilt dit boek kopen';

  const toonLijst = () => {
    open = null;
    gesprekBlok.hidden = true;
    lijstBlok.hidden = false;
    const alle = gesprekken();
    lijst.replaceChildren();
    leeg.hidden = alle.length > 0;
    alle.forEach(g => {
      const ongelezen = g.lijstje.filter(b => b.afzender_id !== ik && !b.gelezen).length;
      const kaart = maak('button', 'kaart kaart-pijl gesprek-kaart' + (ongelezen ? ' is-nieuw' : ''));
      kaart.type = 'button';
      const tekst = maak('span', 'kaart-tekst');
      const kop = maak('span', 'kaart-titel', titelVan(g.laatste.boek_id));
      if (ongelezen) kop.append(maak('span', 'gesprek-teller', String(ongelezen)));
      tekst.append(kop, maak('span', 'gesprek-rol', rolVan(g.laatste)),
        maak('span', 'kaart-sub', (g.laatste.afzender_id === ik ? 'Jij: ' : '') + g.laatste.tekst));
      kaart.append(tekst, maak('span', 'gesprek-tijd', tijd(g.laatste.gemaakt)));
      kaart.addEventListener('click', () => toonGesprek(g.sleutel));
      lijst.append(kaart);
    });
    zacht(lijstBlok);
  };

  const tekenBerichten = () => {
    const g = gesprekken().find(x => x.sleutel === open);
    if (!g) { toonLijst(); return; }
    berichtenVak.replaceChildren(...g.lijstje.map(b => {
      const bel = maak('div', 'bericht' + (b.afzender_id === ik ? ' is-mijn' : ''));
      bel.append(maak('p', '', b.tekst), maak('span', 'bericht-tijd', tijd(b.gemaakt)));
      return bel;
    }));
    berichtenVak.scrollTop = berichtenVak.scrollHeight;
  };

  const zetGelezen = async g => {
    const nieuw = g.lijstje.filter(b => b.afzender_id !== ik && !b.gelezen);
    if (!nieuw.length) return;
    nieuw.forEach(b => { b.gelezen = true; });
    if (demo) return;
    await auth.client.from('boek_berichten').update({ gelezen: true }).in('id', nieuw.map(b => b.id));
  };

  const toonGesprek = sleutel => {
    open = sleutel;
    const g = gesprekken().find(x => x.sleutel === sleutel);
    if (!g) return;
    lijstBlok.hidden = true;
    gesprekBlok.hidden = false;
    gesprekTitel.textContent = titelVan(g.laatste.boek_id);
    gesprekRol.textContent = rolVan(g.laatste) + '.';
    resultaat.hidden = true;
    tekenBerichten();
    zacht(gesprekBlok);
    window.scrollTo({ top: 0 });
    tekstVeld.focus({ preventScroll: true });
    zetGelezen(g).catch(() => {});
  };

  byId('gesprek-terug').addEventListener('click', toonLijst);
  tekstVeld.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !matchMedia('(pointer: coarse)').matches) { event.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (bezig || !open) return;
    const tekst = tekstVeld.value.trim();
    if (!tekst) { tekstVeld.focus(); return; }
    const g = gesprekken().find(x => x.sleutel === open);
    if (!g) return;
    const rij = { boek_id: g.laatste.boek_id, koper_id: g.laatste.koper_id, verkoper_id: g.laatste.verkoper_id, afzender_id: ik, tekst };
    bezig = true;
    stuur.disabled = true;
    resultaat.hidden = true;
    try {
      if (demo) berichten.push({ ...rij, id: 'd' + Date.now(), gemaakt: new Date().toISOString(), gelezen: false });
      else {
        const r = await auth.client.from('boek_berichten').insert(rij).select('id,boek_id,koper_id,verkoper_id,afzender_id,tekst,gemaakt,gelezen').single();
        if (r.error) throw r.error;
        berichten.push(r.data);
      }
      tekstVeld.value = '';
      tekenBerichten();
    } catch (fout) {
      resultaat.textContent = fout?.code === '54000' ? 'Je stuurde veel berichten. Probeer het over een uur opnieuw.' : 'Versturen is niet gelukt. Probeer het opnieuw.';
      resultaat.classList.add('is-fout');
      resultaat.hidden = false;
    } finally {
      bezig = false;
      stuur.disabled = false;
    }
  });

  // Nieuwe berichten ophalen zolang de pagina zichtbaar is.
  const ververs = async () => {
    window.clearTimeout(pollTimer);
    if (!demo && ik && !document.hidden) {
      try {
        await laad();
        if (open) { tekenBerichten(); const g = gesprekken().find(x => x.sleutel === open); if (g) zetGelezen(g).catch(() => {}); }
        else if (!lijstBlok.hidden) toonLijst();
      } catch {}
    }
    pollTimer = window.setTimeout(ververs, 15000);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ververs(); });

  const start = async gebruiker => {
    ik = demo ? DEMO_IK : (gebruiker && uuid.test(gebruiker.id) ? gebruiker.id : null);
    if (!ik) {
      lijstBlok.hidden = true;
      gesprekBlok.hidden = true;
      toegang.hidden = false;
      toegangTekst.textContent = 'Log in om je berichten te lezen.';
      inloggen.hidden = false;
      return;
    }
    try {
      await laad();
      toegang.hidden = true;
      toonLijst();
      pollTimer = window.setTimeout(ververs, 15000);
    } catch {
      toegangTekst.textContent = 'Je berichten konden niet laden. Controleer je verbinding en probeer opnieuw.';
    }
  };

  if (demo) { start(null); return; }
  if (!auth?.client) { toegangTekst.textContent = 'Berichten zijn nu niet beschikbaar.'; return; }
  Promise.resolve(auth.gereed).then(() => auth.gebruiker()).then(start).catch(() => start(null));
  window.addEventListener('bes:auth', event => { if (!event.detail?.user || event.detail.user.id !== ik) start(event.detail?.uitloggen ? null : event.detail?.user); });
})();
