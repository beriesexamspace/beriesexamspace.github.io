// De lijst met handtekeningen (handtekeningen.html), alleen voor de beheerder, en de brief als pdf voor de VUB.
(() => {
  'use strict';
  const MAP = new URL('pdf/', document.currentScript.src).href;
  const LOKAAL = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)$/.test(window.location.hostname);
  const JAREN = ['1ste bachelor', '2de bachelor', '3de bachelor', 'Master'];
  const byId = id => document.getElementById(id);
  const el = (tag, klasse, tekst) => { const node = document.createElement(tag); if (klasse) node.className = klasse; if (tekst !== undefined) node.textContent = tekst; return node; };
  const meld = tekst => { byId('h-status').textContent = tekst; byId('h-status').hidden = !tekst; };
  const dag = t => new Date(t).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' });
  let lijst = [];
  let client = null;
  const inBrief = () => lijst.filter(h => !h.weggelaten && !h.test);

  const cijfers = () => {
    const telt = inBrief();
    byId('h-cijfers').replaceChildren(...[['in totaal', telt.length], ...JAREN.map(jaar => [jaar, telt.filter(h => h.jaar === jaar).length]).filter(([, n]) => n)].map(([woord, n]) => {
      const blok = el('div', 'kaart');
      blok.append(el('dt', '', woord), el('dd', '', n.toLocaleString('nl-BE')));
      return blok;
    }));
    const per = {};
    telt.forEach(h => { per[h.opleiding] = (per[h.opleiding] || 0) + 1; });
    const rijen = Object.entries(per).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'nl'));
    byId('h-opleidingen').hidden = !rijen.length;
    byId('h-opleidingen-lijst').replaceChildren(...rijen.map(([naam, n]) => { const li = el('li'); li.append(el('span', '', naam), el('b', '', n.toLocaleString('nl-BE'))); return li; }));
    byId('h-pdf').hidden = false;
    byId('h-pdf').disabled = !telt.length;
    meld(lijst.length ? 'In de pdf staan de brief, alle namen met hun handtekening en de redenen. Een grapnaam laat je weg met de knop ernaast.' : 'Nog niemand heeft getekend. Wie tekent, komt hier vanzelf te staan.');
  };

  const rij = h => {
    const li = el('li', 'kaart h-rij'), inkt = el('div', 'h-inkt'), tekst = el('div', 'h-tekst'), onder = el('small');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Handtekening van ' + h.naam);
    if (window.BES.inkt.vul(svg, h.inkt)) inkt.append(svg); else inkt.textContent = 'Alleen een naam';
    tekst.append(el('b', '', h.naam), onder);
    if (h.reden) tekst.append(el('p', '', h.reden));
    const knop = el('button', 'h-knop');
    knop.type = 'button';
    const toon = () => {
      li.classList.toggle('is-weg', h.weggelaten || h.test);
      onder.textContent = `${h.opleiding} · ${h.jaar} · ${dag(h.gemaakt)}` + (h.test ? ' · jouw test, telt niet mee' : h.weggelaten ? ' · niet in de brief' : '');
      knop.textContent = h.weggelaten ? 'Zet terug' : 'Laat weg';
      knop.setAttribute('aria-label', (h.weggelaten ? 'Zet terug: ' : 'Laat weg: ') + h.naam);
    };
    knop.hidden = h.test;
    knop.addEventListener('click', async () => {
      knop.disabled = true;
      const nieuw = !h.weggelaten;
      const { data, error } = client ? await client.rpc('beheer_handtekening_zet', { p_id: h.id, p_weglaten: nieuw }) : { data: true };
      knop.disabled = false;
      if (error || !data) { meld('Aanpassen is niet gelukt. Probeer het nog eens.'); return; }
      h.weggelaten = nieuw; toon(); cijfers();
    });
    toon();
    li.append(inkt, tekst, knop);
    return li;
  };

  // ---------- de pdf ----------
  let klaarzetten = null;
  const naarTekst = async adres => {
    const antwoord = await fetch(adres);
    if (!antwoord.ok) throw new Error('lettertype');
    const bytes = new Uint8Array(await antwoord.arrayBuffer());
    let uit = '';
    for (let i = 0; i < bytes.length; i += 32768) uit += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(uit);
  };
  // De tekst van de brief komt van steunbrief.html zelf, dus precies wat de studenten tekenden.
  const briefTekst = async () => {
    const antwoord = await fetch('steunbrief.html');
    if (!antwoord.ok) throw new Error('brief');
    const brief = new DOMParser().parseFromString(await antwoord.text(), 'text/html').querySelector('.sb-brief');
    return [...brief.children].filter(deel => !deel.classList.contains('sb-onder')).map(deel => ({ soort: deel.nodeName === 'H3' ? 'kop' : deel.classList.contains('sb-vraag') ? 'vraag' : deel.classList.contains('sb-brief-aan') ? 'aan' : 'tekst', tekst: deel.textContent.trim().replace(/\s+/g, ' ') }));
  };
  const zetKlaar = () => klaarzetten || (klaarzetten = Promise.all([
    new Promise((klaar, mis) => { const s = document.createElement('script'); s.src = MAP + 'jspdf.umd.min.js'; s.onload = klaar; s.onerror = () => mis(new Error('laden')); document.head.append(s); }),
    naarTekst(MAP + 'inter-400.ttf'), naarTekst(MAP + 'inter-600.ttf'), briefTekst()
  ]).then(([, gewoon, vet, brief]) => ({ gewoon, vet, brief })).catch(fout => { klaarzetten = null; throw fout; }));

  const maakPdf = async () => {
    const { gewoon, vet, brief } = await zetKlaar();
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    pdf.addFileToVFS('inter-400.ttf', gewoon); pdf.addFont('inter-400.ttf', 'Inter', 'normal');
    pdf.addFileToVFS('inter-600.ttf', vet); pdf.addFont('inter-600.ttf', 'Inter', 'bold');
    pdf.setProperties({ title: 'Een vraag aan de opleidingen van de VUB', creator: "Berie's Exam Space" });
    const LINKS = 22, RECHTS = 188, BOVEN = 24, ONDER = 272, PT = .3528;
    let y = BOVEN;
    const nieuw = () => { pdf.addPage(); y = BOVEN; };
    const letter = (grootte, dik, kleur = 29) => { pdf.setFont('Inter', dik ? 'bold' : 'normal'); pdf.setFontSize(grootte); pdf.setTextColor(kleur); };
    const schrijf = (tekst, { grootte = 10.5, dik = false, kleur = 29, hoog = 1.6, na = 3.2, x = LINKS, breed = RECHTS - LINKS } = {}) => {
      letter(grootte, dik, kleur);
      const regels = pdf.splitTextToSize(tekst, breed), stap = grootte * PT * hoog;
      if (y + Math.min(regels.length, 3) * stap > ONDER) nieuw();
      regels.forEach(regel => {
        if (y + stap > ONDER) { nieuw(); letter(grootte, dik, kleur); }
        y += stap;
        pdf.text(regel, x, y - stap * .28);
      });
      y += na;
    };

    // Bladzijde 1: de brief
    pdf.setFillColor(63, 185, 178); pdf.circle(LINKS + 3.4, 22, 3.4, 'F');
    letter(9.5, true, 255); pdf.text('B', LINKS + 3.4, 23.2, { align: 'center' });
    letter(10, true); pdf.text("Berie's Exam Space", LINKS + 9.4, 23.2);
    letter(9.5, false, 105); pdf.text(dag(Date.now()), RECHTS, 23.2, { align: 'right' });
    y = 36;
    brief.forEach(({ soort, tekst }) => {
      if (soort === 'aan') schrijf(tekst, { kleur: 105, na: .8 });
      else if (soort === 'kop') schrijf(tekst, { grootte: 17, dik: true, hoog: 1.3, na: 5 });
      else if (soort === 'vraag') {
        letter(11.5, true);
        const regels = pdf.splitTextToSize(tekst, RECHTS - LINKS - 14), hoogte = regels.length * 6.4 + 8;
        if (y + hoogte > ONDER) nieuw();
        pdf.setFillColor(230, 245, 244); pdf.roundedRect(LINKS, y, RECHTS - LINKS, hoogte, 3, 3, 'F');
        regels.forEach((regel, i) => pdf.text(regel, LINKS + 7, y + 8.4 + i * 6.4));
        y += hoogte + 4.5;
      } else schrijf(tekst);
    });
    const namen = inBrief().slice().sort((a, b) => a.opleiding.localeCompare(b.opleiding, 'nl') || a.naam.localeCompare(b.naam, 'nl'));
    const soorten = new Set(namen.map(h => h.opleiding)).size;
    schrijf((namen.length === 1 ? '1 student' : `${namen.length.toLocaleString('nl-BE')} studenten`) + ' van de VUB' + (soorten > 1 ? `, uit ${soorten} opleidingen` : ''), { dik: true, na: 0 });
    schrijf('De namen staan op de volgende bladzijde. Vragen over de site? berie007yldrm@gmail.com', { kleur: 105, grootte: 9.5 });

    // Daarna: alle namen, twee naast elkaar
    nieuw();
    schrijf('Wie deze brief tekende', { grootte: 15, dik: true, hoog: 1.3, na: 4 });
    const KOLOM = (RECHTS - LINKS - 10) / 2, HOOG = 30;
    namen.forEach((h, i) => {
      const kolom = i % 2;
      if (!kolom && i) y += HOOG;
      if (!kolom && y + HOOG > ONDER) nieuw();
      const x = LINKS + kolom * (KOLOM + 10);
      const lijnen = window.BES.inkt.uitpakken(h.inkt);
      if (lijnen.length) {
        const v = window.BES.inkt.vak(lijnen), schaal = Math.min(46 / v.b, 14 / v.h);
        pdf.setDrawColor(29); pdf.setLineWidth(.35); pdf.setLineCap('round'); pdf.setLineJoin('round');
        lijnen.forEach(punten => {
          const p = punten.map(([a, b]) => [x + (a - v.x) * schaal, y + 15 - (v.h - (b - v.y)) * schaal]);
          if (p.length === 1) p.push([p[0][0] + .05, p[0][1]]);
          pdf.lines(p.slice(1).map((punt, n) => [punt[0] - p[n][0], punt[1] - p[n][1]]), p[0][0], p[0][1]);
        });
      }
      pdf.setDrawColor(215); pdf.setLineWidth(.2); pdf.line(x, y + 16.5, x + KOLOM, y + 16.5);
      let naam = h.naam, grootte = 10;
      letter(grootte, true);
      while (grootte > 6.5 && pdf.getTextWidth(naam) > KOLOM) letter(grootte -= .5, true);
      while (naam.length > 2 && pdf.getTextWidth(naam) > KOLOM) naam = naam.replace(/.…?$/u, '') + '…';
      pdf.text(naam, x, y + 21.3);
      const onder = `${h.opleiding}, ${h.jaar}`;
      letter(grootte = 8.5, false, 105);
      while (grootte > 6 && pdf.getTextWidth(onder) > KOLOM) letter(grootte -= .5, false, 105);
      pdf.text(onder, x, y + 25.3);
    });
    y += HOOG;

    // Als laatste de redenen, met alleen het jaar erbij
    const redenen = namen.filter(h => h.reden).sort((a, b) => JAREN.indexOf(a.jaar) - JAREN.indexOf(b.jaar));
    if (redenen.length) {
      y += 6;
      if (y + 40 > ONDER) nieuw();
      schrijf('Waarom studenten tekenen', { grootte: 15, dik: true, hoog: 1.3, na: 4 });
      redenen.forEach(h => { schrijf(h.reden, { na: 0 }); schrijf('Student ' + h.jaar, { grootte: 8.5, kleur: 105, na: 4 }); });
    }

    const totaal = pdf.getNumberOfPages();
    for (let i = 1; i <= totaal; i++) {
      pdf.setPage(i);
      letter(8.5, false, 115);
      pdf.text('beriesexamspace.com', LINKS, 286);
      pdf.text(`${i} van ${totaal}`, RECHTS, 286, { align: 'right' });
    }
    return pdf;
  };

  byId('h-pdf').addEventListener('click', async () => {
    const knop = byId('h-pdf'), tekst = knop.textContent;
    knop.disabled = true; knop.textContent = 'Even maken';
    try { (await maakPdf()).save('Brief aan de VUB.pdf'); knop.textContent = 'Gedownload'; }
    catch { knop.textContent = tekst; meld('De pdf maken is niet gelukt. Probeer het nog eens.'); }
    window.setTimeout(() => { knop.textContent = tekst; knop.disabled = !inBrief().length; }, 1600);
  });

  // Op je eigen computer zonder account (?demo=1): verzonnen namen, om te zien hoe het eruitziet.
  const voorbeeld = () => {
    const krul = (s, n) => ({ b: 3.4, l: [Array.from({ length: n }, (_, i) => [.08 + .8 * i / n, .5 + .3 * Math.sin(i * (.5 + s * .07)) * Math.cos(i * .11 + s)])] });
    return ['Yıldız Şahin', 'Łukasz Žižek', 'Renée van der Böhm', 'Çağla Öztürk', 'Student met een bijzonder lange achternaam van den Abeele', 'Student F', 'Student G'].map((naam, i) => ({
      id: String(i), naam, jaar: JAREN[i % 4], opleiding: ['Psychologie', 'Criminologische Wetenschappen', 'Industriële Wetenschappen (industrieel ingenieur)'][i % 3], gemaakt: new Date(Date.now() - i * 9e7).toISOString(), weggelaten: i === 5, test: i === 6,
      inkt: i === 3 ? null : krul(i, 60), reden: i % 3 ? null : 'Ik wil voor al mijn vakken kunnen oefenen met de juiste leerstof.'
    }));
  };

  document.addEventListener('DOMContentLoaded', async () => {
    const auth = window.BES?.auth;
    const gebruiker = await auth?.gebruiker?.().catch(() => null);
    if (gebruiker) {
      client = auth.client;
      client.auth.onAuthStateChange((soort, sessie) => { if (soort === 'SIGNED_OUT' || (sessie && sessie.user.id !== gebruiker.id)) window.location.reload(); });
      const { data, error } = await client.rpc('beheer_handtekeningen');
      if (error) { meld('Laden is niet gelukt. Vernieuw de pagina.'); return; }
      if (!Array.isArray(data)) { meld('Deze pagina is alleen voor de beheerder.'); return; }
      lijst = data;
    } else if (LOKAAL) lijst = voorbeeld();
    else { meld('Log in om deze pagina te zien.'); return; }
    byId('h-inhoud').hidden = false;
    byId('h-lijst').replaceChildren(...lijst.map(rij));
    cijfers();
  });
  window.BES_HANDTEKENINGEN = { maakPdf };
})();
