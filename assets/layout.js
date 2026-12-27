// Verander layout: de startpagina zoomt iets uit en elk blok en elke widget is te verplaatsen.
// De volgorde van de blokken staat op dit toestel (bes_hub_layout).
(() => {
  'use strict';
  const start = document.getElementById('hub-start'), kop = start?.querySelector('.pagina-kop');
  if (!start || !kop) return;
  // ?widgetnieuws=1 op je eigen computer toont de pagina zoals voor een nieuw account.
  const PROEF = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)$/.test(window.location.hostname) && new URLSearchParams(window.location.search).has('widgetnieuws');
  const SLEUTEL = PROEF ? 'bes_hub_layout_proef' : 'bes_hub_layout', ZOOM = window.matchMedia('(max-width: 619px)').matches ? .92 : .86;
  if (PROEF) try { window.localStorage.removeItem(SLEUTEL); } catch {}
  const rustig = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lees = () => { try { return JSON.parse(window.localStorage.getItem(SLEUTEL)) || []; } catch { return []; } };
  const schrijf = lijst => { try { lijst ? window.localStorage.setItem(SLEUTEL, JSON.stringify(lijst)) : window.localStorage.removeItem(SLEUTEL); } catch {} };
  const el = (tag, klasse, tekst) => { const n = document.createElement(tag); if (klasse) n.className = klasse; if (tekst !== undefined) n.textContent = tekst; return n; };
  const naamVan = blok => blok.id || blok.getAttribute('aria-labelledby');
  const NAMEN = { 'ga-verder': 'Ga verder', 'kies-je-jaar': 'Kies je jaar', 'widgets-kop': 'Widgets', 'tools-kop': 'Tools', 'hoe-werkt-het': 'Hoe werkt het', 'wie-is-berie': 'Over mij', nieuw: 'Wat is nieuw' };
  const blokken = () => [...start.children].filter(b => b.tagName === 'SECTION');
  const begin = blokken().map(naamVan);
  const schaal = () => (start.offsetWidth ? start.getBoundingClientRect().width / start.offsetWidth : 1) || 1;

  const zetVolgorde = namen => namen.forEach(naam => { const blok = blokken().find(b => naamVan(b) === naam); if (blok) start.append(blok); });
  zetVolgorde(lees());

  // Vloeiend naar de nieuwe plek: oude plek meten, veranderen, en het verschil laten uitlopen.
  const lopend = new WeakMap();
  const vloei = (verander, behalve) => {
    const boven = start.getBoundingClientRect().top;
    const eerst = new Map(blokken().map(b => [b, (b.getBoundingClientRect().top - boven) / schaal()]));
    verander();
    blokken().forEach(b => {
      if (b === behalve) return;
      lopend.get(b)?.cancel();
      lopend.delete(b);
      const dy = eerst.get(b) - b.offsetTop;
      if (rustig.matches || !b.animate || !b.offsetParent || Math.abs(dy) < 1) return;
      const loop = b.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' });
      lopend.set(b, loop);
      loop.finished.catch(() => {}).then(() => { if (lopend.get(b) === loop) lopend.delete(b); });
    });
  };
  const slaOp = () => schrijf(blokken().map(naamVan));
  const schuif = (blok, kant) => {
    const zichtbaar = blokken().filter(b => b.offsetParent), buur = zichtbaar[zichtbaar.indexOf(blok) + kant];
    if (!buur) return;
    vloei(() => (kant < 0 ? buur.before(blok) : buur.after(blok)));
    slaOp();
    blok.querySelector(kant < 0 ? '.l-op' : '.l-neer')?.focus();
  };

  // Pak je een blok op, dan zoomt de pagina verder uit tot alle blokken in beeld passen. Zo is elke plek dichtbij.
  // Laat je los, dan zoomt hij terug naar het blok dat je verplaatst hebt.
  let bezig = null;
  const zachter = d => (d < .5 ? 4 * d ** 3 : 1 - (2 - 2 * d) ** 3 / 2);
  const sleep = blok => {
    const volg = () => {
      const r = start.getBoundingClientRect(), s = schaal();
      blok.style.transform = `translateY(${(bezig.my - r.top) / s - bezig.greep - blok.offsetTop}px)`;
    };
    const zoek = () => {
      const y = bezig.my;
      if (bezig.wissel !== undefined && Math.abs(y - bezig.wissel) < 14) return;
      const doel = blokken().find(b => { if (b === blok || !b.offsetParent) return false; const r = b.getBoundingClientRect(); return y > r.top && y < r.bottom; });
      if (!doel) return;
      const r = doel.getBoundingClientRect(), erna = blok.compareDocumentPosition(doel) & Node.DOCUMENT_POSITION_FOLLOWING;
      // Een klein stukje over het andere blok heen is genoeg om te wisselen.
      const drempel = Math.min(r.height / 2, 44);
      if (erna ? y < r.top + drempel : y > r.bottom - drempel) return;
      vloei(() => (erna ? doel.after(blok) : doel.before(blok)), blok);
      bezig.wissel = y;
    };
    const stap = nu => {
      if (!bezig || bezig.blok !== blok) return;
      if (bezig.bewogen) {
        if (!bezig.sinds) {
          bezig.sinds = nu;
          bezig.scroll = window.scrollY;
          bezig.top = window.scrollY + start.getBoundingClientRect().top;
          bezig.klein = Math.max(.3, Math.min(ZOOM, (window.innerHeight - 48) / start.offsetHeight));
          blok.classList.add('l-sleept');
          document.body.classList.add('l-overzicht');
        }
        const deel = rustig.matches ? 1 : zachter(Math.min(1, (nu - bezig.sinds) / 520));
        start.style.transform = `scale(${ZOOM + (bezig.klein - ZOOM) * deel})`;
        if (deel < 1 || !bezig.er) window.scrollTo({ top: bezig.scroll + (Math.max(0, bezig.top - 20) - bezig.scroll) * deel, behavior: 'instant' });
        bezig.er = deel === 1;
        if (bezig.er) zoek();
        volg();
      }
      window.requestAnimationFrame(stap);
    };
    const beweeg = event => {
      if (!bezig || event.pointerId !== bezig.vinger) return;
      bezig.my = event.clientY;
      if (Math.abs(event.clientY - bezig.y) > 5) bezig.bewogen = true;
    };
    const los = event => {
      if (!bezig || (event.pointerId !== undefined && event.pointerId !== bezig.vinger)) return;
      const was = bezig;
      window.removeEventListener('pointermove', beweeg);
      ['pointerup', 'pointercancel', 'blur'].forEach(soort => window.removeEventListener(soort, los));
      if (was.er && event.type === 'pointerup') zoek();
      bezig = null;
      if (!was.sinds) return;
      slaOp();
      // Terug: het blok loopt naar zijn plek terwijl de pagina weer inzoomt en het in beeld houdt.
      const van = { s: schaal(), scroll: window.scrollY, y: parseFloat(blok.style.transform.slice(11)) || 0 }, sinds = window.performance.now();
      const h = window.innerHeight, naar = Math.max(0, was.top + blok.offsetTop * ZOOM - Math.max(90, (h - blok.offsetHeight * ZOOM) / 2));
      const terug = nu => {
        if (bezig) return;
        const deel = rustig.matches ? 1 : zachter(Math.min(1, Math.max(0, (nu - sinds) / 620)));
        start.style.transform = `scale(${van.s + (ZOOM - van.s) * deel})`;
        blok.style.transform = `translateY(${van.y * (1 - deel)}px)`;
        window.scrollTo({ top: van.scroll + (naar - van.scroll) * deel, behavior: 'instant' });
        if (deel < 1) { window.requestAnimationFrame(terug); return; }
        start.style.transform = blok.style.transform = '';
        blok.classList.remove('l-sleept');
        document.body.classList.remove('l-overzicht');
      };
      window.requestAnimationFrame(terug);
    };
    // Met de muis pak je het hele blok vast (bij Widgets de balk), met je vinger de hele balk.
    blok.addEventListener('pointerdown', event => {
      if (event.button || bezig || document.body.classList.contains('l-overzicht') || !document.body.classList.contains('layout-aan')) return;
      const vrij = event.pointerType === 'mouse' && !event.target.closest('button, #widgets, .widgets-kop');
      if (!event.target.closest('.l-greep') && !vrij && (event.target.closest('button') || !event.target.closest('.l-balk'))) return;
      const r = start.getBoundingClientRect();
      bezig = { blok, vinger: event.pointerId, y: event.clientY, my: event.clientY, greep: (event.clientY - r.top) / schaal() - blok.offsetTop };
      window.addEventListener('pointermove', beweeg);
      ['pointerup', 'pointercancel', 'blur'].forEach(soort => window.addEventListener(soort, los));
      window.requestAnimationFrame(stap);
      event.preventDefault();
    });
  };

  const GREEP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
  const knop = (klasse, inhoud, naam, doe) => { const k = el('button', klasse); k.type = 'button'; k.innerHTML = inhoud; k.setAttribute('aria-label', naam); k.title = naam; if (doe) k.addEventListener('click', doe); return k; };
  blokken().forEach(blok => {
    const naam = NAMEN[naamVan(blok)] || 'Blok', balk = el('div', 'l-balk'), greep = knop('l-greep', GREEP, 'Sleep ' + naam);
    balk.append(greep, el('span', 'l-naam', naam), knop('l-op', '↑', 'Zet ' + naam + ' hoger', () => schuif(blok, -1)), knop('l-neer', '↓', 'Zet ' + naam + ' lager', () => schuif(blok, 1)));
    blok.classList.add('l-blok');
    blok.prepend(balk);
    sleep(blok);
  });

  // De knop bovenaan en de balk die in beeld blijft zolang je de layout verandert.
  const open = el('button', 'l-open', 'Verander layout');
  open.type = 'button';
  kop.append(open);
  const vast = el('div', 'l-vast');
  vast.hidden = true;
  const terug = el('button', 'l-terug', 'Zet terug'), klaar = el('button', 'l-klaar', 'Klaar');
  terug.type = klaar.type = 'button';
  vast.append(el('span', 'l-uitleg', 'Sleep de blokken en widgets naar de plek die jij wilt.'), terug, klaar);
  document.body.append(vast);

  // Uitgezoomd neemt de pagina minder ruimte in; de lege strook eronder halen we weg.
  const pasHoogte = () => { start.style.marginBottom = document.body.classList.contains('layout-aan') ? -Math.round(start.offsetHeight * (1 - ZOOM)) + 'px' : ''; };
  const kijker = window.ResizeObserver ? new ResizeObserver(pasHoogte) : null;
  const zet = aan => {
    // Een blok dat verhuist mag zijn binnenkom-animatie niet opnieuw spelen: die houdt het blok vast tijdens het slepen.
    start.classList.add('l-vrij');
    document.body.classList.toggle('layout-aan', aan);
    vast.hidden = !aan;
    open.hidden = aan;
    const pas = document.querySelector('.w-pas');
    if (pas && (pas.getAttribute('aria-pressed') === 'true') !== aan) pas.click();
    pasHoogte();
    if (kijker) aan ? kijker.observe(start) : kijker.disconnect();
    if (aan) klaar.focus({ preventScroll: true }); else open.focus({ preventScroll: true });
  };
  open.addEventListener('click', () => zet(true));

  // Net als op je telefoon: houd een widget even ingedrukt en de layout gaat open.
  const rooster = document.getElementById('widgets');
  let wacht = 0, punt = null;
  const stop = () => { window.clearTimeout(wacht); punt = null; };
  rooster?.addEventListener('pointerdown', event => {
    if (event.button || document.body.classList.contains('layout-aan') || document.body.classList.contains('w-licht') || !event.target.closest('.widget') || event.target.closest('input, textarea, select')) return;
    punt = { x: event.clientX, y: event.clientY };
    wacht = window.setTimeout(() => {
      punt = null;
      // De klik die bij het loslaten hoort mag niets openen.
      zet(true);
      const eet = klik => { klik.preventDefault(); klik.stopPropagation(); };
      window.addEventListener('click', eet, { capture: true, once: true });
      window.addEventListener('pointerup', () => window.setTimeout(() => window.removeEventListener('click', eet, { capture: true }), 80), { once: true });
      window.getSelection()?.removeAllRanges();
    }, 550);
  });
  rooster?.addEventListener('pointermove', event => { if (punt && Math.hypot(event.clientX - punt.x, event.clientY - punt.y) > 8) stop(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(soort => rooster?.addEventListener(soort, stop));
  window.addEventListener('scroll', stop, { passive: true });
  klaar.addEventListener('click', () => zet(false));
  terug.addEventListener('click', () => { vloei(() => zetVolgorde(begin)); schrijf(null); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && document.body.classList.contains('layout-aan')) zet(false); });
})();
