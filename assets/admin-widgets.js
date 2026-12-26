// De motor van de Admin-pagina: kaarten slepen, een maat geven, kiezen en weghalen. De widgets zelf staan in assets/admin.js.
(() => {
  const plek = document.getElementById('widgets');
  if (!plek) return;
  const bes = window.BES;
  // Ook op je telefoon via je eigen wifi (192.168...).
  const LOKAAL = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)$/.test(window.location.hostname);
  // Hiermee begint iedereen: twee kleine en één grote, alle drie nuttig vanaf je eerste dag.
  // Een andere pagina kan zijn eigen widgets meegeven (bes.widgetSet), zoals de Admin-pagina met assets/admin.js.
  const SET = bes.widgetSet;
  const STANDAARD = SET?.standaard || ['dagdoel', 'aftellen', 'vraag'];
  // hub.html?widgetnieuws=1 op je eigen computer: de pagina zoals een nieuw account hem ziet. Je eigen indeling blijft bewaard.
  const PROEF = LOKAAL && new URLSearchParams(window.location.search).has('widgetnieuws');
  // Drie maten, zoals op een telefoon: klein (1 vak), breed (2 vakken naast elkaar) en groot (2 bij 2).
  const MATEN = { k: 'Klein', b: 'Breed', g: 'Groot' };
  const DAG = 86400000;
  const VAKKEN = window.BES_VAKKEN || [];
  const vakVan = id => VAKKEN.find(vak => vak.id === String(id).replace(/__hard$/, ''));
  const el = (tag, klasse, tekst) => { const node = document.createElement(tag); if (klasse) node.className = klasse; if (tekst !== undefined) node.textContent = tekst; return node; };
  const begin = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const getal = n => n.toLocaleString('nl-BE');
  const lees = sleutel => { try { return window.localStorage.getItem(sleutel); } catch { return null; } };
  const schrijf = (sleutel, waarde) => { try { window.localStorage.setItem(sleutel, waarde); } catch {} };
  const voet = (kaart, tekst, href) => { const p = el('p', 'widget-voet'); const a = el('a', '', tekst + ' →'); a.href = href; p.append(a); kaart.append(p); };
  const leeg = (kaart, tekst) => kaart.append(el('p', 'widget-leeg', tekst));
  const eigenVak = c => vakVan(c.laatste) || VAKKEN.find(v => v.jaar === (bes.jaarOphalen?.() || '1ba')) || VAKKEN[0];

  // ---------- bewegen: elke widget speelt zijn eigen animatie als hij in beeld komt en opnieuw als je erop klikt ----------
  const rustig = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Telt een getal op van 0 naar zijn waarde. De breedte ligt vast, zodat er niets verschuift.
  const telOp = (node, wacht) => {
    const eind = node.dataset.eind || (node.dataset.eind = node.textContent);
    const deel = /^(\d+)(%?)$/.exec(eind);
    if (!deel) return;
    const beurt = node.telBeurt = (node.telBeurt || 0) + 1;
    node.textContent = eind;
    node.style.minWidth = Math.ceil(node.getBoundingClientRect().width) + 'px';
    node.textContent = '0' + deel[2];
    const start = performance.now() + wacht;
    const stap = nu => {
      if (node.telBeurt !== beurt) return;
      const x = Math.max(0, Math.min(1, (nu - start) / 700));
      node.textContent = x === 1 ? eind : Math.round(deel[1] * (1 - (1 - x) ** 3)) + deel[2];
      if (x < 1) window.requestAnimationFrame(stap);
    };
    window.requestAnimationFrame(stap);
  };
  const speel = (kaart, wacht = 0) => {
    if (rustig.matches) return;
    kaart.style.setProperty('--wacht', wacht + 'ms');
    kaart.classList.remove('speelt');
    void kaart.offsetWidth;
    kaart.classList.add('speelt');
    const beurt = kaart.speelBeurt = (kaart.speelBeurt || 0) + 1;
    window.setTimeout(() => { if (kaart.speelBeurt === beurt) kaart.classList.remove('speelt'); }, wacht + 1800);
    kaart.querySelectorAll('.w-ring b, .w-vakken b').forEach(node => telOp(node, wacht));
  };
  // Pas spelen als de widget echt te zien is; samen in beeld is om de beurt.
  const kijker = 'IntersectionObserver' in window ? new IntersectionObserver(rijen => {
    rijen.filter(r => r.isIntersecting).forEach((r, i) => {
      kijker.unobserve(r.target);
      speel(r.target, i * 80);
      r.target.classList.replace('wacht', 'komt');
      window.setTimeout(() => r.target.classList.remove('komt'), i * 80 + 500);
    });
  }, { threshold: .2 }) : null;
  // Goed antwoord: een klein sprongetje. Fout antwoord: kort schudden, daarna wijst het goede zich aan.
  const antwoordBeweegt = (opties, klopt, knop, juist) => {
    if (rustig.matches || !knop.animate) return;
    const sprong = (node, delay) => node.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 300, delay, easing: 'ease-out' });
    if (klopt) { sprong(knop, 0); return; }
    knop.animate([0, -5, 5, -3, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300, easing: 'ease-out' });
    sprong(opties.children[juist], 260);
  };
  plek.addEventListener('click', event => {
    const kaart = event.target.closest('.widget');
    if (!kaart || plek.classList.contains('bewerkt') || event.target.closest('a, button, input, form') || String(window.getSelection())) return;
    speel(kaart);
  });
  // Terug met de knop van de browser: de pagina komt dan uit het geheugen, dus opnieuw spelen.
  window.addEventListener('pageshow', event => { if (event.persisted) plek.querySelectorAll('.widget:not(.wacht)').forEach((kaart, i) => speel(kaart, i * 80)); });

  // Lijst met een balkje per vak: [{ vak, waarde (0-100), tekst, href }]
  const balkjes = (kaart, rijen) => {
    const lijst = el('ul', 'w-vakken');
    rijen.forEach(r => {
      const li = el('li');
      li.style.setProperty('--i', lijst.children.length);
      const a = el('a');
      a.href = r.href;
      const balk = el('span', 'w-balk');
      const vul = el('i');
      vul.style.width = r.waarde + '%';
      balk.append(vul);
      a.append(el('span', '', r.vak.naam), el('b', '', r.tekst), balk);
      li.append(a);
      lijst.append(li);
    });
    kaart.append(lijst);
  };

  const WIDGETS = SET.maak({ el, leeg, voet, getal, begin, vakVan });

  const haal = async user => {
    if (SET) return SET.haal(user, LOKAAL);
  };

  let cijfers = null;
  let account = null;
  const keuzeSleutel = () => (PROEF ? 'bes_widgets_proef' : 'bes_widgets_' + (SET?.sleutel || '') + cijfers.wie);
  if (PROEF) schrijf(keuzeSleutel(), '');
  const eigenMaat = id => WIDGETS[id].maat || 'k';
  // De keuze: [{ id, maat }] in de volgorde van het scherm. Een oude keuze (alleen namen) werkt nog.
  const gekozen = () => {
    try {
      const lijst = JSON.parse(lees(keuzeSleutel()));
      if (Array.isArray(lijst)) return lijst.map(x => typeof x === 'string' ? { id: x } : x).filter(x => x && WIDGETS[x.id]).map(x => ({ id: x.id, maat: MATEN[x.maat] ? x.maat : eigenMaat(x.id), p: x.p && typeof x.p === 'object' ? x.p : {} }));
    } catch {}
    return STANDAARD.map(id => ({ id, maat: eigenMaat(id), p: {} }));
  };
  const bewaar = lijst => schrijf(keuzeSleutel(), JSON.stringify(lijst));
  // ---------- indeling: elke widget heeft een eigen vakje (kolom, rij) ----------
  // Alleen wat in de weg ligt gaat aan de kant. De rest blijft staan.
  const smal = window.matchMedia('(max-width: 619px)'), midden = window.matchMedia('(max-width: 1099px)');
  // Ook op een telefoon staan er twee kleine naast elkaar.
  const kolommen = () => (smal.matches || midden.matches ? 2 : 4);
  // Tools is klein een lange lijst: die krijgt twee rijen, anders rekt hij zijn buren uit.
  const afmeting = (maat, id) => (kolommen() === 1 ? { w: 1, h: 1 } : { w: maat === 'k' ? 1 : 2, h: maat === 'g' || (maat === 'k' && (id === 'tools' || (smal.matches && ['vraag', 'jaren'].includes(id)))) ? 2 : 1 });
  const raakt = (a, b) => a.c < b.c + b.w && b.c < a.c + a.w && a.r < b.r + b.h && b.r < a.r + a.h;
  const leesrij = (a, b) => a.r - b.r || a.c - b.c;
  const kopie = lijst => lijst.map(x => ({ ...x }));
  const eersteVrij = (lijst, w, h) => {
    for (let r = 0; ; r++) for (let c = 0; c <= kolommen() - w; c++) if (!lijst.some(x => raakt(x, { c, r, w, h }))) return { c, r };
  };
  // Schuif item en alles wat daaronder in de weg ligt naar beneden.
  const duw = (lijst, item, vast) => {
    const rij = [item];
    for (let i = 0; i < rij.length && i < 500; i++) lijst.forEach(x => { if (x !== rij[i] && x !== vast && raakt(x, rij[i])) { x.r = rij[i].r + rij[i].h; rij.push(x); } });
  };
  // Geen gaten boven een widget: alles zakt omhoog tot het ergens tegenaan komt.
  const sluitAan = lijst => {
    const klaar = [];
    [...lijst].sort(leesrij).forEach(x => { while (x.r > 0 && !klaar.some(y => raakt(y, { ...x, r: x.r - 1 }))) x.r--; klaar.push(x); });
    return lijst;
  };
  // Lege plekken opvullen: de dichtstbijzijnde widget die erna komt en past, schuift erin.
  // Wat net opzij geduwd is blijft waar het heen ging. De kaart in je hand schuift alleen aan als er niets anders past.
  const vulOp = (lijst, blijft = [], hand = null) => {
    sluitAan(lijst);
    for (let beurt = 0; beurt < 200; beurt++) {
      const onder = Math.max(0, ...lijst.map(x => x.r + x.h));
      let klaar = true;
      zoek: for (let r = 0; r < onder; r++) for (let c = 0; c < kolommen(); c++) {
        if (lijst.some(x => raakt(x, { c, r, w: 1, h: 1 }))) continue;
        const kan = lijst.filter(x => !blijft.includes(x) && (x.r > r || (x.r === r && x.c > c)) && c + x.w <= kolommen() && !lijst.some(y => y !== x && raakt(y, { ...x, c, r })));
        const beste = kan.sort((a, b) => (a === hand) - (b === hand) || (a.r - r) * 4 + Math.abs(a.c - c) - (b.r - r) * 4 - Math.abs(b.c - c))[0];
        if (!beste) continue;
        Object.assign(beste, { c, r });
        sluitAan(lijst);
        klaar = false;
        break zoek;
      }
      if (klaar) break;
    }
    return lijst;
  };
  // De indeling als widget id op vakje (c, r) komt. Altijd gerekend vanaf dezelfde basis, dus terugslepen zet alles terug.
  const verleg = (basis, id, c, r, alleenDuwen) => {
    const lijst = kopie(basis), ik = lijst.find(x => x.id === id), oud = { ...ik };
    if (kolommen() === 1) {
      const rest = lijst.filter(x => x !== ik).sort(leesrij);
      rest.splice(r, 0, ik);
      rest.forEach((x, i) => { x.r = i; });
      return lijst;
    }
    ik.c = Math.max(0, Math.min(kolommen() - ik.w, c));
    ik.r = Math.max(0, r);
    if (!alleenDuwen && ik.c === oud.c && ik.r === oud.r) return lijst;
    const weg = lijst.filter(x => x !== ik && raakt(x, ik)).sort(leesrij), top = Math.min(...weg.map(x => x.r)), staat = lijst.filter(x => !weg.includes(x));
    const moetDuwen = [];
    weg.forEach(x => {
      const groter = ik.w * ik.h > x.w * x.h, wens = { c: oud.c + x.c - ik.c, r: oud.r + x.r - ik.r };
      let beste = null, kleinst = Infinity;
      const probeer = (kc, kr) => {
        const vak = { c: kc, r: kr, w: x.w, h: x.h };
        if (kc < 0 || kc + x.w > kolommen() || staat.some(y => raakt(y, vak))) return;
        const d = Math.abs(kc - wens.c) + Math.abs(kr - wens.r);
        if (d < kleinst) { kleinst = d; beste = vak; }
      };
      if (!alleenDuwen) {
        // Ruilen met de plek die vrijkomt. Een grote die opzij schuift duwt kleine juist naar beneden.
        if (!groter || ik.r !== oud.r) for (let kr = oud.r; kr + x.h <= oud.r + oud.h; kr++) for (let kc = oud.c; kc + x.w <= oud.c + oud.w; kc++) probeer(kc, kr);
        if (!beste && !groter) for (let kc = 0; kc < kolommen(); kc++) probeer(kc, x.r);
      }
      if (beste) { x.c = beste.c; x.r = beste.r; staat.push(x); } else moetDuwen.push(x);
    });
    moetDuwen.forEach(x => { x.r = ik.r + ik.h + x.r - top; });
    moetDuwen.forEach(x => duw(lijst, x, ik));
    return vulOp(lijst, moetDuwen, ik);
  };
  // De bewaarde plekken. Wie er nog geen heeft (nieuw, of een ander scherm) krijgt het eerste vrije vakje.
  const indelingVan = lijst => {
    const uit = [], later = [];
    lijst.forEach(x => {
      const vak = { id: x.id, ...afmeting(x.maat, x.id) }, p = x.p[kolommen()];
      if (Array.isArray(p) && Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= 0 && p[1] >= 0 && p[1] < 200 && p[0] + vak.w <= kolommen()) {
        [vak.c, vak.r] = p;
        while (uit.some(y => raakt(y, vak))) vak.r++;
        uit.push(vak);
      } else later.push(vak);
    });
    later.forEach(vak => { Object.assign(vak, eersteVrij(uit, vak.w, vak.h)); uit.push(vak); });
    // Een indeling van voor het opvullen: gaten een keer dichtmaken.
    return lijst.every(x => x.p.vol) ? sluitAan(uit) : vulOp(uit);
  };
  let nu = [];
  const kaartVan = id => plek.querySelector('[data-widget="' + id + '"]');
  const zetOp = (n, v) => { n.style.gridArea = (v.r + 1) + ' / ' + (v.c + 1) + ' / span ' + v.h + ' / span ' + v.w; };
  const zetPlus = () => {
    if (plus.classList.contains('alles')) { plus.classList.remove('balk'); plek.style.gridTemplateRows = ''; plus.style.gridArea = (Math.max(0, ...nu.map(x => x.r + x.h)) + 1) + ' / 1 / span 1 / -1'; return; }
    // Staat de plus alleen op een rij, dan is hij een lage balk over de hele breedte.
    const vrij = eersteVrij(nu, 1, 1), alleen = !nu.some(x => x.r <= vrij.r && x.r + x.h > vrij.r);
    plus.classList.toggle('balk', alleen);
    plek.style.gridTemplateRows = alleen && vrij.r && plek.classList.contains('bewerkt') ? `repeat(${vrij.r}, minmax(var(--rij), auto)) auto` : '';
    zetOp(plus, { ...vrij, w: alleen ? kolommen() : 1, h: 1 });
  };
  const legNeer = indeling => { nu = indeling; nu.forEach(x => { const k = kaartVan(x.id); if (k) zetOp(k, x); }); };
  const slaOp = () => {
    const oud = new Map(gekozen().map(x => [x.id, x.p]));
    bewaar([...nu].sort(leesrij).map(x => ({ id: x.id, maat: kaartVan(x.id).dataset.maat, p: { ...oud.get(x.id), vol: 1, [kolommen()]: [x.c, x.r] } })));
  };

  // ---------- beweging: elke kaart hangt aan een veer en loopt rustig naar zijn vakje ----------
  // Verandert het doel onderweg, dan buigt de beweging mee. Hij begint nooit opnieuw en verspringt niet.
  const schaal = () => (plek.offsetWidth ? plek.getBoundingClientRect().width / plek.offsetWidth : 1) || 1;
  const veren = new Map(), KRACHT = 9;
  let loopt = 0, vorigeTijd = 0, bezig = null;
  const veerVan = k => { if (!veren.has(k)) veren.set(k, { x: 0, y: 0, b: 1, h: 1, op: 1, vx: 0, vy: 0, vb: 0, vh: 0, vop: 0 }); return veren.get(k); };
  const toon = (k, v) => { k.style.translate = v.x.toFixed(2) + 'px ' + v.y.toFixed(2) + 'px'; k.style.scale = (v.b * v.op).toFixed(4) + ' ' + (v.h * v.op).toFixed(4); };
  const klaarMet = k => { veren.delete(k); k.style.translate = k.style.scale = ''; k.classList.remove('sleept'); };
  const stapVeer = (v, wat, doel, dt) => {
    const snel = 'v' + wat, af = v[wat] - doel, tempo = v[snel] + KRACHT * af, rem = Math.exp(-KRACHT * dt);
    v[wat] = doel + (af + tempo * dt) * rem;
    v[snel] = (v[snel] - KRACHT * tempo * dt) * rem;
  };
  const tik = tijd => {
    const dt = Math.min(.04, Math.max(.001, (tijd - vorigeTijd) / 1000));
    vorigeTijd = tijd;
    if (bezig) rand();
    veren.forEach((v, k) => {
      if (!k.isConnected) { veren.delete(k); return; }
      const vast = bezig?.kaart === k;
      if (vast) { const m = muisPlek(); v.x = m.x - bezig.ox - k.offsetLeft; v.y = m.y - bezig.oy - k.offsetTop; }
      else { stapVeer(v, 'x', 0, dt); stapVeer(v, 'y', 0, dt); }
      stapVeer(v, 'b', 1, dt); stapVeer(v, 'h', 1, dt); stapVeer(v, 'op', vast ? 1.04 : 1, dt);
      if (!vast && Math.abs(v.x) + Math.abs(v.y) < .3 && Math.abs(v.vx) + Math.abs(v.vy) < 4 && Math.abs(v.b - 1) + Math.abs(v.h - 1) + Math.abs(v.op - 1) < .002) klaarMet(k);
      else toon(k, v);
    });
    loopt = veren.size || bezig ? window.requestAnimationFrame(tik) : 0;
  };
  const start = () => { if (!loopt) { vorigeTijd = window.performance.now(); loopt = window.requestAnimationFrame(tik); } };
  // Meet waar alles nu staat, verander iets, en laat iedereen vanaf daar naar zijn nieuwe plek lopen.
  const vloei = verander => {
    const eerst = new Map([...plek.children].map(k => { const v = veren.get(k); return [k, { x: k.offsetLeft + k.offsetWidth / 2 + (v?.x || 0), y: k.offsetTop + k.offsetHeight / 2 + (v?.y || 0), b: k.offsetWidth * (v?.b || 1), h: k.offsetHeight * (v?.h || 1) }]; }));
    verander();
    [...plek.children].forEach(k => {
      const a = eerst.get(k);
      if (!a || !a.b || !k.offsetWidth || k === bezig?.kaart) return;
      if (rustig.matches) { klaarMet(k); return; }
      const x = a.x - k.offsetLeft - k.offsetWidth / 2, y = a.y - k.offsetTop - k.offsetHeight / 2, b = a.b / k.offsetWidth, h = a.h / k.offsetHeight;
      if (!veren.has(k) && Math.abs(x) < .5 && Math.abs(y) < .5 && Math.abs(b - 1) < .01 && Math.abs(h - 1) < .01) return;
      const v = veerVan(k);
      Object.assign(v, { x, y, b, h });
      toon(k, v);
    });
    if (veren.size) start();
  };

  // ---------- aanpassen: slepen, maat kiezen, weghalen ----------
  const merk = kaart => kaart.querySelectorAll('.w-maten button').forEach(k => k.setAttribute('aria-pressed', String(k.dataset.maat === kaart.dataset.maat)));
  const zetMaat = (kaart, maat) => {
    if (kaart.dataset.maat === maat) return;
    const id = kaart.dataset.widget, basis = kopie(nu), ik = Object.assign(basis.find(x => x.id === id), afmeting(maat, id));
    vloei(() => { kaart.dataset.maat = maat; merk(kaart); legNeer(kolommen() === 1 ? basis : verleg(basis, id, ik.c, ik.r, true)); zetPlus(); });
    slaOp();
  };
  const zelfde = (a, b) => a.every(x => { const y = b.find(z => z.id === x.id); return x.c === y.c && x.r === y.r; });
  // De pijltjes: een vakje opzij, en aan de rand naar de rij erboven of eronder.
  const schuif = (kaart, kant) => {
    const id = kaart.dataset.widget, ik = nu.find(x => x.id === id), breed = kolommen() - ik.w, onder = Math.max(...nu.map(x => x.r + x.h));
    let { c, r } = ik, nieuw = null;
    for (;;) {
      c += kant;
      if (c < 0 || c > breed) { r += kant; c = kant < 0 ? breed : 0; }
      if (r < 0 || r > onder) return;
      nieuw = verleg(nu, id, c, r);
      if (!zelfde(nu, nieuw)) break;
    }
    vloei(() => { legNeer(nieuw); zetPlus(); });
    slaOp();
    kaart.querySelector(kant < 0 ? '.w-voor' : '.w-achter').focus({ preventScroll: true });
  };
  const haalWeg = async kaart => {
    if (!rustig.matches && kaart.animate) await kaart.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 180, easing: 'ease-out' }).finished.catch(() => {});
    vloei(() => { kaart.remove(); legNeer(vulOp(kopie(nu.filter(x => x.id !== kaart.dataset.widget)))); zetPlus(); });
    slaOp();
    teken();
  };

  // ---------- slepen ----------
  const muisPlek = () => { const p = plek.getBoundingClientRect(), s = schaal(); return { x: (bezig.mx - p.left) / s, y: (bezig.my - p.top) / s }; };
  // Sleep je naar de rand van het scherm, dan schuift de pagina mee.
  const rand = () => {
    if (bezig.bewogen) {
      const y = bezig.my, zone = 90;
      const stap = y < zone ? -Math.ceil((zone - y) / 6) : y > window.innerHeight - zone ? Math.ceil((y - (window.innerHeight - zone)) / 6) : 0;
      if (stap) window.scrollBy({ top: stap, behavior: 'instant' });
    }
    zoekVak();
  };
  // Boven welk vakje hangt de kaart? Pas als je daar even blijft, gaat de rest aan de kant.
  const zoekVak = () => {
    const m = muisPlek(), kol = kolommen(), links = (m.x - bezig.ox) / bezig.stapX, boven = m.y - bezig.oy;
    const rijen = window.getComputedStyle(plek).gridTemplateRows.split(' ').map(parseFloat).filter(n => n > 0);
    let r = 0;
    for (let top = 0; r < bezig.onder; r++) { const hoog = rijen[r] || 288; if (boven < top + hoog / 2) break; top += hoog + bezig.gat; }
    let c = Math.max(0, Math.min(kol - bezig.w, Math.round(links)));
    // Net over de grens telt nog niet: zo gaat het nooit heen en weer.
    if (c !== bezig.c && Math.abs(links - bezig.c) < .58) c = bezig.c;
    if (c === bezig.c && r === bezig.r) { bezig.wens = null; return; }
    // De rijen zijn net zelf verschoven en de muis staat stil: dan niet meteen weer wisselen.
    if (bezig.net && Math.hypot(m.x - bezig.net.x, m.y - bezig.net.y) < 24) { bezig.wens = null; return; }
    if (!bezig.wens || bezig.wens.c !== c || bezig.wens.r !== r) bezig.wens = { c, r, sinds: window.performance.now() };
    if (window.performance.now() - bezig.wens.sinds >= 130) neemVak();
  };
  const neemVak = () => {
    if (!bezig.wens) return;
    ({ c: bezig.c, r: bezig.r } = bezig.wens);
    bezig.wens = null;
    bezig.net = muisPlek();
    const nieuw = verleg(bezig.basis, bezig.kaart.dataset.widget, bezig.c, bezig.r);
    if (zelfde(nu, nieuw)) return;
    vloei(() => legNeer(nieuw));
  };
  const beweeg = event => { if (!bezig || event.pointerId !== bezig.vinger) return; bezig.mx = event.clientX; bezig.my = event.clientY; bezig.bewogen = true; };
  const los = event => {
    if (!bezig || (event.pointerId !== undefined && event.pointerId !== bezig.vinger)) return;
    if (event.type === 'pointerup') { beweeg(event); zoekVak(); neemVak(); }
    window.removeEventListener('pointermove', beweeg);
    ['pointerup', 'pointercancel', 'blur'].forEach(soort => window.removeEventListener(soort, los));
    const { kaart } = bezig;
    bezig = null;
    if (rustig.matches) klaarMet(kaart);
    plek.classList.remove('sleept-nu');
    vloei(zetPlus);
    slaOp();
    start();
  };
  // Vasthouden met je vinger. Beweeg je eerder, laat je los of begint de pagina te scrollen, dan pakken we niets op.
  const HOUD = 280;
  let houdt = null;
  const stopHouden = () => { window.clearTimeout(houdt?.klok); houdt = null; };
  window.addEventListener('pointermove', event => { if (houdt && Math.hypot(event.clientX - houdt.x, event.clientY - houdt.y) > 8) stopHouden(); });
  ['pointerup', 'pointercancel', 'blur', 'scroll'].forEach(soort => window.addEventListener(soort, stopHouden, { passive: true }));
  // Heb je een kaart vast, dan mag de pagina niet meer met je vinger mee scrollen.
  plek.addEventListener('touchmove', event => { if (bezig && event.cancelable) event.preventDefault(); }, { passive: false });
  plek.addEventListener('contextmenu', event => { if (bezig || houdt) event.preventDefault(); });
  const sleep = kaart => {
    // Je pakt de hele kaart vast. Met de muis meteen, met je vinger als je even vasthoudt: een gewone veeg scrolt de pagina.
    const pak = event => {
      const ik = nu.find(x => x.id === kaart.dataset.widget), v = veerVan(kaart), gat = parseFloat(window.getComputedStyle(plek).columnGap) || 0;
      bezig = { kaart, vinger: event.pointerId, mx: event.clientX, my: event.clientY, basis: kopie(nu), c: ik.c, r: ik.r, w: ik.w, gat, stapX: (plek.offsetWidth + gat) / kolommen(), onder: Math.max(...nu.map(x => x.r + x.h)), wens: null };
      const m = muisPlek();
      bezig.ox = m.x - kaart.offsetLeft - v.x;
      bezig.oy = m.y - kaart.offsetTop - v.y;
      Object.assign(v, { vx: 0, vy: 0 });
      // Luisteren op het hele venster: zo raakt het loslaten nooit kwijt, waar de muis ook is.
      window.addEventListener('pointermove', beweeg);
      ['pointerup', 'pointercancel', 'blur'].forEach(soort => window.addEventListener(soort, los));
      plek.querySelectorAll('.sleept').forEach(k => k.classList.remove('sleept'));
      kaart.classList.add('sleept');
      plek.classList.add('sleept-nu');
      start();
    };
    kaart.addEventListener('pointerdown', event => {
      if (event.button || bezig || !plek.classList.contains('bewerkt')) return;
      const greep = event.target.closest('.w-greep');
      if (event.target.closest('button') && !greep) return;
      if (event.pointerType === 'mouse' || greep) { pak(event); event.preventDefault(); return; }
      stopHouden();
      const { pointerId, clientX, clientY } = event;
      const ik = houdt = { x: clientX, y: clientY };
      // Eén beeldje extra wachten: op een trage telefoon komt een veeg soms net na de klok binnen.
      ik.klok = window.setTimeout(() => window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        if (houdt !== ik) return;
        stopHouden();
        if (!bezig && kaart.isConnected && plek.classList.contains('bewerkt')) pak({ pointerId, clientX, clientY });
      })), HOUD);
    });
  };
  const KRUIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const GREEP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
  const bewerkBalk = (kaart, widget) => {
    const balk = el('div', 'w-bewerk'), maten = el('div', 'w-maten');
    const knop = (klasse, inhoud, naam, doe) => { const k = el('button', klasse); k.type = 'button'; k.innerHTML = inhoud; k.setAttribute('aria-label', naam); k.title = naam; if (doe) k.addEventListener('click', doe); return k; };
    const greep = knop('w-greep', GREEP, 'Versleep ' + widget.naam);
    maten.setAttribute('role', 'group');
    maten.setAttribute('aria-label', 'Grootte van ' + widget.naam);
    Object.entries(MATEN).forEach(([maat, naam]) => { const k = el('button', '', naam); k.type = 'button'; k.dataset.maat = maat; k.addEventListener('click', () => zetMaat(kaart, maat)); maten.append(k); });
    balk.append(greep, maten, knop('w-voor', '←', 'Schuif ' + widget.naam + ' naar voren', () => schuif(kaart, -1)), knop('w-achter', '→', 'Schuif ' + widget.naam + ' naar achteren', () => schuif(kaart, 1)), knop('w-weg', KRUIS, 'Haal ' + widget.naam + ' weg', () => haalWeg(kaart)));
    sleep(kaart);
    return balk;
  };
  const pasKnop = el('button', 'w-pas', 'Aanpassen');
  pasKnop.type = 'button';
  pasKnop.setAttribute('aria-pressed', 'false');
  pasKnop.addEventListener('click', () => {
    const aan = !plek.classList.contains('bewerkt');
    // De plus hoort bij het aanpassen: hij komt en gaat met de bewerkstand.
    vloei(() => { plek.classList.toggle('bewerkt', aan); zetPlus(); });
    pasKnop.setAttribute('aria-pressed', String(aan));
    pasKnop.textContent = aan ? 'Klaar' : 'Aanpassen';
    // Klaar: de volgorde in de pagina gelijk zetten aan het scherm, voor het toetsenbord en de schermlezer.
    if (!aan) teken();
  });
  document.querySelector('.widgets-kop')?.append(pasKnop);

  const maak = id => {
    const widget = WIDGETS[id];
    const kaart = el('article', 'kaart widget');
    kaart.dataset.widget = id;
    if (kijker && !rustig.matches) { kaart.classList.add('wacht'); kijker.observe(kaart); }
    kaart.append(bewerkBalk(kaart, widget));
    const kop = el('div', 'widget-kop');
    kop.append(el('h3', '', widget.naam));
    if (widget.periode) kop.append(el('span', '', widget.periode));
    kaart.append(kop);
    if (cijfers.mislukt && !['vraag', 'aftellen', 'duel', 'documenten', 'jaren', 'tools'].includes(id)) leeg(kaart, 'Je cijfers konden niet laden. Vernieuw de pagina.');
    else Promise.resolve().then(() => widget.bouw(kaart, cijfers)).catch(() => leeg(kaart, 'Deze widget kon niet laden.'));
    return kaart;
  };

  const plus = el('button', 'widget-plus');
  plus.type = 'button';
  plus.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const plusTekst = el('span', '', 'Widgets toevoegen');
  plus.append(plusTekst);
  plus.addEventListener('click', () => kies());

  // Alleen toevoegen of weghalen wat verandert, zodat de rest blijft staan.
  const teken = () => {
    const lijst = gekozen(), ids = lijst.map(x => x.id);
    ['jaren', 'tools', 'verder'].forEach(id => document.body.classList.toggle('w-heeft-' + id, ids.includes(id)));
    plek.querySelectorAll('.widget').forEach(kaart => { if (!ids.includes(kaart.dataset.widget)) kaart.remove(); });
    if (!plus.isConnected) plek.append(plus);
    const alles = ids.length === Object.keys(WIDGETS).length;
    plus.classList.toggle('alles', alles);
    plusTekst.textContent = alles ? 'Widgets kiezen' : 'Widgets toevoegen';
    // Alleen verplaatsen wat niet op zijn plek staat: een verplaatste kaart speelt zijn animatie opnieuw.
    let vorige = null;
    lijst.forEach(x => {
      const kaart = plek.querySelector(`[data-widget="${x.id}"]`) || maak(x.id);
      kaart.dataset.maat = x.maat;
      merk(kaart);
      if ((vorige ? vorige.nextElementSibling : plek.firstElementChild) !== kaart) { if (vorige) vorige.after(kaart); else plek.prepend(kaart); }
      vorige = kaart;
    });
    legNeer(indelingVan(lijst));
    zetPlus();
  };

  const venster = (titelTekst, uitlegTekst) => {
    const dialoog = el('dialog', 'w-venster');
    const titel = el('h2', '', titelTekst);
    titel.id = 'w-venster-titel';
    dialoog.setAttribute('aria-labelledby', titel.id);
    dialoog.append(titel, el('p', '', uitlegTekst));
    const sluit = () => bes.sluitDialoog(dialoog);
    dialoog.addEventListener('click', event => { if (event.target === dialoog) sluit(); });
    dialoog.addEventListener('cancel', event => { event.preventDefault(); sluit(); });
    dialoog.addEventListener('close', () => dialoog.remove());
    document.body.append(dialoog);
    return { dialoog, sluit };
  };

  const kies = naSluiten => {
    const eerst = JSON.stringify(gekozen().map(x => x.id));
    const { dialoog, sluit } = venster('Kies je widgets', 'Zet aan wat je op je startpagina wilt zien. Met Aanpassen kun je ze daarna verslepen en groter of kleiner maken.');
    dialoog.classList.add('w-galerij');
    const lijst = el('div', 'w-keuzes');
    Object.entries(WIDGETS).forEach(([id, widget]) => {
      // Elke keuze toont de widget zelf, klein, met je eigen cijfers. Het voorbeeld is alleen om te kijken.
      const tegel = el('div', 'w-tegel'), toon = el('div', 'w-toon'), mini = el('article', 'kaart widget');
      toon.inert = true;
      toon.setAttribute('aria-hidden', 'true');
      const kop = el('div', 'widget-kop');
      kop.append(el('h3', '', widget.naam));
      if (widget.periode) kop.append(el('span', '', widget.periode));
      mini.append(kop);
      Promise.resolve().then(() => widget.bouw(mini, cijfers)).catch(() => {});
      toon.append(mini);
      const knop = el('button', 'w-keuze');
      knop.type = 'button';
      knop.setAttribute('role', 'switch');
      knop.setAttribute('aria-checked', String(gekozen().some(x => x.id === id)));
      const schakel = el('span', 'w-schakel');
      schakel.setAttribute('aria-hidden', 'true');
      knop.append(el('b', '', widget.naam), el('small', '', widget.uitleg), schakel);
      const merkTegel = () => tegel.classList.toggle('aan', knop.getAttribute('aria-checked') === 'true');
      merkTegel();
      tegel.addEventListener('click', () => {
        const lijst = gekozen();
        const aan = !lijst.some(x => x.id === id);
        knop.setAttribute('aria-checked', String(aan));
        merkTegel();
        bewaar(aan ? [...lijst, { id, maat: eigenMaat(id) }] : lijst.filter(x => x.id !== id));
        vloei(teken);
      });
      tegel.append(toon, knop);
      lijst.append(tegel);
    });
    const knoppen = el('div', 'w-knoppen');
    const klaar = el('button', 'knop', 'Klaar');
    klaar.type = 'button';
    klaar.addEventListener('click', sluit);
    knoppen.append(klaar);
    if (typeof naSluiten === 'function') dialoog.addEventListener('close', () => naSluiten(JSON.stringify(gekozen().map(x => x.id)) !== eerst));
    dialoog.append(lijst, knoppen);
    dialoog.showModal();
  };

  document.addEventListener('DOMContentLoaded', async () => {
    let user = null;
    try { await bes.auth?.gereed; user = await bes.auth?.gebruiker?.(); } catch {}
    account = user || null;
    try { cijfers = await haal(user); } catch { cijfers = { wie: user?.id || 'gast', nu: Date.now(), laatste: '', sessies: [], fouten: [], mislukt: true }; }
    if (!cijfers || (SET && cijfers.mislukt)) return;
    bes.laatsteVak = cijfers.laatste;
    if (cijfers.voorbeeld) document.getElementById('widgets-voorbeeld').hidden = false;
    teken();
    // Smaller of breder scherm: andere kolommen, dus een andere indeling.
    [smal, midden].forEach(m => m.addEventListener('change', () => { if (bezig) los({ type: 'blur' }); teken(); }));
  });
})();
