// De widgets van de Admin-pagina (admin.html). De motor (slepen, maten, kiezen) staat in assets/admin-widgets.js.
// Alle cijfers komen van functies die alleen de beheerder antwoord geven. Zonder dat recht blijft de pagina leeg.
(() => {
  'use strict';
  const bes = window.BES = window.BES || {};
  const MINUUT = 60000, DAG = 86400000;
  const status = document.getElementById('admin-status');
  const live = { online: null, leren: null, vandaag: null, kan: true };
  let hulp = null;

  const meld = tekst => { status.textContent = tekst; status.hidden = !tekst; };
  const vandaagBegin = () => hulp.begin(new Date());
  const geleden = t => {
    const min = Math.floor((Date.now() - t) / MINUUT);
    if (min < 1) return 'net';
    if (min < 60) return min + ' min';
    if (t >= vandaagBegin()) return new Date(t).toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' });
    if (t >= vandaagBegin() - DAG) return 'gisteren';
    return new Date(t).toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' });
  };
  const wie = a => a.naam || a.bijnaam || String(a.email || '').split('@')[0] || 'Zonder naam';
  const studenten = c => c.accounts.filter(a => !a.beheerder);

  const richtingNaam = id => {
    if (!id) return 'Geen keuze gemaakt';
    const cat = window.BES_CATALOGUS, r = cat?.richting?.(id), s = r ? cat.school(r.school) : null;
    return r ? r.naam + (s ? ' · ' + (s.kort?.[0] || s.naam) : '') : id;
  };

  // Een groot getal met een regel uitleg eronder.
  const groot = (kaart, n, woord, uitleg) => {
    const p = hulp.el('p', 'w-groot');
    p.append(hulp.el('b', '', typeof n === 'number' ? hulp.getal(n) : n), ' ' + woord);
    kaart.append(p);
    if (uitleg) kaart.append(hulp.el('p', 'w-tekst', uitleg));
  };
  // Regels met links een naam en rechts een tijd of aantal. Meer regels als de widget groot is.
  const regels = (kaart, rijen, niets) => {
    if (!rijen.length) { hulp.leeg(kaart, niets); return; }
    const lijst = hulp.el('ul', 'a-lijst');
    rijen.slice(0, 12).forEach(([links, onder, rechts]) => {
      const li = hulp.el('li'), naam = hulp.el('span', '', links);
      if (onder) naam.append(hulp.el('small', '', onder));
      li.append(naam, hulp.el('b', '', rechts));
      lijst.append(li);
    });
    kaart.append(lijst);
  };
  const grafiek = (kaart, dagen, woord, uitleg) => {
    const meest = Math.max(0, ...dagen.map(d => d.n)), blok = hulp.el('div', 'w-dagen a-dagen');
    blok.setAttribute('role', 'img');
    blok.setAttribute('aria-label', woord + ' per dag: ' + dagen.map(d => d.d.toLocaleDateString('nl-BE', { day: 'numeric', month: 'long' }) + ' ' + d.n).join(', '));
    dagen.forEach((d, i) => {
      const dag = hulp.el('span', 'w-dag' + (d.n ? ' heeft' : '') + (i === dagen.length - 1 ? ' vandaag' : '')), staaf = hulp.el('i');
      dag.style.setProperty('--i', i);
      staaf.style.setProperty('--deel', meest ? d.n / meest : 0);
      if (d.n) dag.append(hulp.el('span', '', hulp.getal(d.n)));
      dag.append(staaf, hulp.el('span', '', String(d.d.getDate())));
      blok.append(dag);
    });
    kaart.append(blok, hulp.el('p', 'w-tekst', uitleg));
  };
  const balken = (kaart, rijen, niets) => {
    if (!rijen.length) { hulp.leeg(kaart, niets); return; }
    const meest = Math.max(...rijen.map(r => r[1])), lijst = hulp.el('ul', 'a-lijst a-balken');
    rijen.slice(0, 6).forEach(([naam, n]) => {
      const li = hulp.el('li'), balk = hulp.el('span', 'w-balk'), vul = hulp.el('i');
      vul.style.width = Math.round(n / meest * 100) + '%';
      balk.append(vul);
      li.append(hulp.el('span', '', naam), hulp.el('b', '', hulp.getal(n)), balk);
      lijst.append(li);
    });
    kaart.append(lijst);
  };

  // De live widgets lezen steeds dezelfde stand; toonLive zet hem in elke kaart die op de pagina staat.
  const toonLive = () => document.querySelectorAll('[data-live]').forEach(b => {
    const n = live[b.dataset.live], tekst = n === null ? '–' : hulp.getal(n);
    if (b.textContent === tekst) return;
    const eerst = b.textContent === '–';
    b.textContent = tekst;
    if (!eerst && b.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) b.animate([{ opacity: .3, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
  });
  const liveKaart = (kaart, soort, woord, uitleg) => {
    const p = hulp.el('p', 'w-groot'), b = hulp.el('b', '', '–');
    b.dataset.live = soort;
    p.append(b, ' ' + woord);
    const stip = hulp.el('span', 'a-live', 'Live');
    kaart.querySelector('.widget-kop')?.append(stip);
    kaart.append(p, hulp.el('p', 'w-tekst', live.kan ? uitleg : 'Werkt zodra de live teller is aangezet.'));
    if (!live.kan) stip.remove();
    toonLive();
  };

  const WIDGETS = {
    online: { naam: 'Nu online', uitleg: 'Hoeveel studenten nu op de site zijn. Telt vanzelf mee.', bouw: kaart => liveKaart(kaart, 'online', 'op de site', 'Jij telt zelf niet mee.') },
    leren: { naam: 'Nu aan het leren', uitleg: 'Hoeveel studenten nu bezig zijn in een vak. Telt vanzelf mee.', bouw: kaart => liveKaart(kaart, 'leren', 'in een vak', 'Bezig met vragen in de laatste twee minuten.') },
    bezoek: { naam: 'Vandaag op de site', uitleg: 'Hoeveel studenten er vandaag langs kwamen.', bouw: kaart => liveKaart(kaart, 'vandaag', 'studenten', 'Ook wie al ingelogd was.') },
    accounts: {
      naam: 'Accounts', uitleg: 'Hoeveel accounts er zijn en hoeveel erbij kwamen.',
      bouw(kaart, c) { groot(kaart, c.o.accounts.totaal, 'accounts', `${c.o.accounts.vandaag} nieuw vandaag, ${c.o.accounts.week} deze week.`); hulp.voet(kaart, 'Alle accounts', '#accounts'); }
    },
    ingelogd: {
      naam: 'Vandaag ingelogd', uitleg: 'Hoeveel studenten vandaag opnieuw inlogden.',
      bouw(kaart, c) {
        const n = vanaf => studenten(c).filter(a => a.laatst_ingelogd && Date.parse(a.laatst_ingelogd) >= vanaf).length;
        groot(kaart, n(vandaagBegin()), n(vandaagBegin()) === 1 ? 'student' : 'studenten', `${n(vandaagBegin() - 6 * DAG)} in 7 dagen. Wie ingelogd bleef, telt hier niet mee.`);
      }
    },
    wie: {
      naam: 'Wie logde in', uitleg: 'De laatste studenten die inlogden, met de tijd erbij.', maat: 'b',
      bouw(kaart, c) {
        regels(kaart, studenten(c).filter(a => a.laatst_ingelogd).sort((a, b) => Date.parse(b.laatst_ingelogd) - Date.parse(a.laatst_ingelogd)).map(a => [wie(a), a.vragen ? hulp.getal(Number(a.vragen)) + ' vragen gemaakt' : 'Nog niet geoefend', geleden(Date.parse(a.laatst_ingelogd))]), 'Nog niemand ingelogd.');
      }
    },
    nieuwste: {
      naam: 'Nieuwste accounts', uitleg: 'Wie er het laatst een account maakte.', maat: 'b',
      bouw(kaart, c) { regels(kaart, studenten(c).map(a => [wie(a), a.over?.studie || (a.bevestigd ? 'E-mail bevestigd' : 'E-mail nog niet bevestigd'), geleden(Date.parse(a.gemaakt))]), 'Nog geen accounts.'); }
    },
    oefenaars: {
      naam: 'Studenten per dag', uitleg: 'Hoeveel studenten er elke dag leerden.', periode: '14 dagen', maat: 'b',
      bouw(kaart, c) {
        if (!c.dagen) { hulp.leeg(kaart, 'De dagcijfers konden niet laden. Vernieuw de pagina.'); return; }
        const d = c.dagen.slice(-14).map(x => ({ d: new Date(x.dag + 'T00:00'), n: x.oefenaars || 0 }));
        grafiek(kaart, d, 'Studenten', `${d.at(-1)?.d.toDateString() === new Date().toDateString() ? 'Vandaag' : 'Gisteren'} leerden er ${d.at(-1)?.n || 0}. In 7 dagen waren het ${c.o.accounts.actief_week} verschillende studenten.`);
      }
    },
    nieuw: {
      naam: 'Nieuwe accounts per dag', uitleg: 'Een grafiek met de nieuwe accounts.', periode: '14 dagen', maat: 'b',
      bouw(kaart, c) {
        const d = (c.o.accounts.per_dag || []).map(x => ({ d: new Date(x.dag + 'T00:00'), n: x.nieuw || 0 }));
        grafiek(kaart, d, 'Nieuwe accounts', hulp.getal(d.reduce((n, x) => n + x.n, 0)) + ' nieuwe accounts in 14 dagen.');
      }
    },
    vragen: {
      naam: 'Vragen gemaakt', uitleg: 'Hoeveel vragen iedereen samen maakte deze week.', periode: '7 dagen',
      bouw(kaart, c) { groot(kaart, Number(c.o.oefenen.vragen_week) || 0, 'vragen', c.o.oefenen.score_week === null ? 'Nog geen score.' : `${c.o.oefenen.score_week}% goed, in ${hulp.getal(c.o.oefenen.sessies_week)} rondes.`); }
    },
    topvakken: {
      naam: 'Populairste vakken', uitleg: 'Welke vakken het meest geoefend worden.', periode: '30 dagen', maat: 'b',
      bouw(kaart, c) { balken(kaart, (c.o.oefenen.top_vakken || []).map(v => [hulp.vakVan(v.vak)?.naam || v.vak, v.sessies]), 'Nog geen rondes in de laatste 30 dagen.'); }
    },
    richtingen: {
      naam: 'Richtingen', uitleg: 'Hoeveel accounts elke richting heeft.', maat: 'b',
      bouw(kaart, c) { balken(kaart, (c.richtingen || []).map(r => [richtingNaam(r.richting), r.aantal]), 'Nog niet beschikbaar.'); }
    },
    insturen: {
      naam: 'Ingestuurd', uitleg: 'Materiaal van studenten dat nog op jou wacht.',
      bouw(kaart, c) { groot(kaart, c.insturen ?? '–', 'wachten op jou', c.insturen === 0 ? 'Je bent helemaal bij.' : ''); hulp.voet(kaart, 'Bekijken', '#ingestuurd'); }
    },
    feedback: {
      naam: 'Feedback', uitleg: 'Meldingen die je nog niet hebt weggezet.',
      bouw(kaart, c) {
        const open = (c.feedback || []).filter(f => !f.afgehandeld_op);
        groot(kaart, open.length, open.length === 1 ? 'open melding' : 'open meldingen', open[0] ? 'Laatste: ' + String(open[0].tekst).slice(0, 70) + (String(open[0].tekst).length > 70 ? '…' : '') : 'Je bent helemaal bij.');
        hulp.voet(kaart, 'Lezen', '#feedback');
      }
    },
    handtekeningen: {
      naam: 'Handtekeningen', uitleg: 'Wie de brief aan de VUB tekende.', maat: 'b',
      bouw(kaart, c) {
        const lijst = c.handtekeningen;
        if (!lijst) { hulp.leeg(kaart, 'De handtekeningen konden niet laden. Vernieuw de pagina.'); return; }
        const telt = lijst.filter(h => !h.test && !h.weggelaten);
        groot(kaart, telt.length, telt.length === 1 ? 'handtekening' : 'handtekeningen');
        if (telt.length) regels(kaart, telt.slice(0, 3).map(h => [h.naam, h.opleiding, geleden(Date.parse(h.gemaakt))]), '');
        else kaart.append(hulp.el('p', 'w-tekst', 'Nog niemand heeft getekend.'));
        hulp.voet(kaart, 'Bekijk iedereen', 'handtekeningen.html');
      }
    },
    boeken: {
      naam: 'Boeken', uitleg: 'Hoeveel boeken te koop staan en verkocht zijn.',
      bouw(kaart, c) { const m = (c.o.boeken.meldingen || []).length; groot(kaart, c.o.boeken.te_koop, 'te koop', `${c.o.boeken.verkocht} verkocht. ${m === 1 ? '1 melding' : m + ' meldingen'}.`); hulp.voet(kaart, 'Bekijken', '#boeken'); }
    }
  };

  // Alleen op je eigen computer zonder account: verzonnen cijfers en verzonnen namen.
  const voorbeeld = () => {
    const nu = Date.now(), iso = t => new Date(t).toISOString(), dag = i => { const d = new Date(nu - i * DAG); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const rij = [9, 12, 8, 15, 18, 11, 7, 14, 19, 22, 17, 13, 21, 16], er = [1, 0, 2, 3, 1, 0, 1, 4, 2, 5, 3, 1, 2, 3];
    Object.assign(live, { online: 7, leren: 4, vandaag: 31 });
    return {
      voorbeeld: true, wie: 'admin_voorbeeld', nu, richtingen: [{ richting: 'Psychologie', aantal: 118 }, { richting: 'Criminologie', aantal: 17 }, { richting: 'Rechten', aantal: 9 }], insturen: 2,
      handtekeningen: [['Student A', 'Psychologie', 12], ['Student B', 'Rechten', 190], ['Student C', 'Psychologie', 1600]].map(([naam, opleiding, min]) => ({ naam, opleiding, gemaakt: iso(nu - min * MINUUT) })),
      feedback: [{ tekst: 'Bij vraag 12 staat een typfout.' }, { tekst: 'Mooi vak.' }, { tekst: 'Oud', afgehandeld_op: iso(nu) }],
      dagen: rij.map((n, i) => ({ dag: dag(13 - i), oefenaars: n })),
      accounts: [3, 14, 38, 95, 260, 700, 1500, 1800, 2900, 4100, 5000, 7000].map((min, i) => ({ naam: 'Student ' + 'ABCDEFGHIJKL'[i], laatst_ingelogd: iso(nu - min * MINUUT), gemaakt: iso(nu - (min + 200 * i) * MINUUT), vragen: [320, 45, 0, 810, 120, 60, 15, 240, 0, 95, 500, 30][i], score: [78, 64, null, 85, 71, 55, 60, 80, null, 69, 74, 62][i], bevestigd: true })),
      o: {
        accounts: { totaal: 144, vandaag: 3, week: 21, actief_week: 48, per_dag: er.map((n, i) => ({ dag: dag(13 - i), nieuw: n })) },
        oefenen: { vragen_week: 2380, score_week: 73, sessies_week: 164, top_vakken: [['socpsy', 61], ['stat1', 48], ['biopsy1', 37], ['ontwikkeling', 22], ['sociologie', 14]].map(([vak, sessies]) => ({ vak, sessies })) },
        comit: { vandaag: 18, week: 96, mensen_week: 23 }, boeken: { te_koop: 12, verkocht: 5, meldingen: [] }
      }
    };
  };

  const openTabs = c => {
    bes.adminTabs.tel('ingestuurd', c.insturen);
    bes.adminTabs.tel('feedback', c.feedback.filter(f => !f.afgehandeld_op).length);
    bes.adminTabs.open();
  };

  const haalLive = async (client, eerste = false) => {
    if (document.hidden && !eerste) return;
    try {
      const { data, error } = await client.rpc('beheer_online');
      if (error || !data) { if (live.online === null) live.kan = false; return; }
      Object.assign(live, { online: data.online, leren: data.leren, vandaag: data.vandaag, kan: true });
      toonLive();
    } catch {}
  };

  // Een nieuwe widget komt één keer vanzelf bij je eigen indeling. Haal je hem weg, dan blijft hij weg.
  const zetErbij = (account, id) => {
    try {
      const sleutel = 'bes_widgets_admin_' + account, gezien = sleutel + '_' + id;
      if (window.localStorage.getItem(gezien)) return;
      window.localStorage.setItem(gezien, '1');
      const lijst = JSON.parse(window.localStorage.getItem(sleutel));
      if (!Array.isArray(lijst) || lijst.some(x => (x?.id || x) === id)) return;
      window.localStorage.setItem(sleutel, JSON.stringify([...lijst, { id, maat: 'b', p: {} }]));
    } catch {}
  };

  bes.widgetSet = {
    sleutel: 'admin_',
    standaard: ['online', 'leren', 'accounts', 'ingelogd', 'handtekeningen', 'wie', 'oefenaars', 'nieuw', 'topvakken', 'vragen', 'insturen', 'feedback'],
    maak: hulpjes => { hulp = hulpjes; return WIDGETS; },
    async haal(user, lokaal) {
      const inhoud = document.getElementById('admin-inhoud');
      if (!user && lokaal) {
        const c = voorbeeld();
        meld(''); inhoud.hidden = false; openTabs(c);
        // Een klein beetje leven in het voorbeeld, zodat je de teller ziet lopen.
        window.setInterval(() => { live.online = Math.max(3, Math.min(14, live.online + (Math.random() < .5 ? -1 : 1))); live.leren = Math.min(live.online, Math.max(1, live.leren + (Math.random() < .5 ? -1 : 1))); toonLive(); }, 4000);
        return c;
      }
      if (!user) { meld('Log in om deze pagina te zien.'); return null; }
      const client = bes.auth.client;
      // Log je uit of wissel je van account, dan verdwijnen de cijfers meteen.
      client.auth.onAuthStateChange((soort, sessie) => { if (soort === 'SIGNED_OUT' || (sessie && sessie.user.id !== user.id)) window.location.reload(); });
      const [o, dagen, richtingen, feedback, insturen, handtekeningen] = await Promise.all([
        client.rpc('beheer_overzicht'), client.rpc('studie_dagcijfers', { p_dagen: 14 }), client.rpc('beheer_richtingen'), client.rpc('beheer_feedback'),
        client.from('insturingen').select('id', { count: 'exact', head: true }).is('gearchiveerd_op', null).is('samengevoegd_naar', null),
        client.rpc('beheer_handtekeningen'),
        haalLive(client, true)
      ]);
      if (o.error) { meld('Laden is niet gelukt. Vernieuw de pagina.'); return null; }
      if (!o.data) { meld('Deze pagina is alleen voor de beheerder.'); return null; }
      meld(''); inhoud.hidden = false;
      zetErbij(user.id, 'handtekeningen');
      if (live.kan) {
        window.setInterval(() => haalLive(client), 15000);
        document.addEventListener('visibilitychange', () => haalLive(client));
      }
      const c = { wie: user.id, nu: Date.now(), o: o.data, accounts: o.data.accounts.nieuwste || [], dagen: dagen.error ? null : dagen.data || [], richtingen: richtingen.data || [], feedback: Array.isArray(feedback.data) ? feedback.data : o.data.feedback.nieuwste || [], insturen: insturen.error ? null : insturen.count, handtekeningen: Array.isArray(handtekeningen.data) ? handtekeningen.data : null };
      openTabs(c);
      return c;
    }
  };
})();
