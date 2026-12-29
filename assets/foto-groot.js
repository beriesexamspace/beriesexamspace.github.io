/* Foto's groot bekijken: BES.fotoGroot(lijst, index).
   lijst = [{ src, alt, bron }]; bron is de kleine foto op de pagina, daar groeit de grote foto uit en krimpt hij naar terug. */
(() => {
  'use strict';
  const rustig = window.matchMedia('(prefers-reduced-motion: reduce)');
  const VERLOOP = 'cubic-bezier(.2,.8,.2,1)';
  const MAX = 4;
  const klem = (waarde, min, max) => Math.min(max, Math.max(min, waarde));
  const maak = (soort, klas) => { const n = document.createElement(soort); if (klas) n.className = klas; return n; };
  const knop = (klas, naam, pad) => {
    const n = maak('button', 'fg-knop ' + klas);
    n.type = 'button';
    n.setAttribute('aria-label', naam);
    n.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + pad + '"/></svg>';
    return n;
  };

  let venster, beeld, teller, vorige, volgende;
  let lijst = [], nu = 0, schaal = 1, x = 0, y = 0, sluit = false, wissel = 0;
  const vingers = new Map();
  let begin = null;

  const zet = (zacht = false) => {
    beeld.classList.toggle('is-zacht', zacht);
    beeld.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + schaal + ')';
    venster.classList.toggle('is-ingezoomd', schaal > 1.01);
  };
  // Ingezoomd mag je niet verder schuiven dan de rand van de foto.
  const grens = () => {
    const mx = Math.max(0, (beeld.offsetWidth * schaal - venster.clientWidth) / 2);
    const my = Math.max(0, (beeld.offsetHeight * schaal - venster.clientHeight) / 2);
    x = klem(x, -mx, mx);
    y = klem(y, -my, my);
  };
  // Zoomt naar een punt op het scherm: wat onder je vinger of muis zit, blijft daar.
  const zoom = (naar, px, py, zacht) => {
    naar = klem(naar, 1, MAX);
    const dx = px - venster.clientWidth / 2;
    const dy = py - venster.clientHeight / 2;
    x = dx - (dx - x) * naar / schaal;
    y = dy - (dy - y) * naar / schaal;
    schaal = naar;
    grens();
    zet(zacht);
  };
  // Zo groot als past, met ruimte voor de knoppen.
  const maat = () => {
    if (!beeld.naturalWidth) return;
    const smal = venster.clientWidth < 700;
    const b = venster.clientWidth - (smal ? 24 : 176);
    const h = venster.clientHeight - (smal ? 144 : 128);
    const f = Math.min(b / beeld.naturalWidth, h / beeld.naturalHeight);
    beeld.style.width = Math.round(beeld.naturalWidth * f) + 'px';
    beeld.style.height = Math.round(beeld.naturalHeight * f) + 'px';
  };
  // Waar de kleine foto precies staat, zonder de lege randen eromheen.
  const klein = () => {
    const bron = lijst[nu]?.bron;
    if (!bron?.isConnected || !bron.naturalWidth) return null;
    const r = bron.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > window.innerHeight) return null;
    const kies = getComputedStyle(bron).objectFit === 'cover' ? Math.max : Math.min;
    const f = kies(r.width / bron.naturalWidth, r.height / bron.naturalHeight);
    return 'translate(' + (r.x + r.width / 2 - venster.clientWidth / 2) + 'px,' + (r.y + r.height / 2 - venster.clientHeight / 2) + 'px) scale(' + bron.naturalWidth * f / beeld.offsetWidth + ')';
  };
  const laad = async () => {
    const mijn = ++wissel;
    const item = lijst[nu];
    schaal = 1; x = 0; y = 0;
    beeld.src = item.src;
    beeld.alt = item.alt || '';
    teller.textContent = lijst.length > 1 ? (nu + 1) + ' van ' + lijst.length : '';
    vorige.hidden = volgende.hidden = lijst.length < 2;
    vorige.disabled = nu === 0;
    volgende.disabled = nu === lijst.length - 1;
    try { await beeld.decode(); } catch {}
    if (mijn !== wissel) return false;
    maat();
    zet();
    return true;
  };
  const ga = async stap => {
    const naar = nu + stap;
    if (sluit) return;
    if (naar < 0 || naar >= lijst.length) { x = 0; y = 0; zet(true); return; }
    const mijn = ++wissel;
    if (!rustig.matches) {
      const van = beeld.style.transform;
      await beeld.animate([{ transform: van, opacity: 1 }, { transform: 'translate(' + (x - stap * 80) + 'px,0)', opacity: 0 }], { duration: 130, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
      if (mijn !== wissel || sluit) return;
    }
    nu = naar;
    const goed = await laad();
    beeld.getAnimations().forEach(a => a.cancel());
    if (goed && !rustig.matches) beeld.animate([{ transform: 'translate(' + stap * 80 + 'px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: VERLOOP });
  };
  const dicht = async () => {
    if (sluit || !venster.open) return;
    sluit = true;
    wissel++;
    venster.classList.remove('is-open');
    if (!rustig.matches) {
      const naar = klein();
      const van = beeld.style.transform || 'none';
      const eind = naar ? { transform: naar, opacity: 1 } : { transform: 'scale(.96)', opacity: 0 };
      beeld.classList.remove('is-zacht');
      await beeld.animate([{ transform: van, opacity: 1 }, eind], { duration: 260, easing: VERLOOP, fill: 'forwards' }).finished.catch(() => {});
    }
    venster.close();
    beeld.getAnimations().forEach(a => a.cancel());
    beeld.removeAttribute('src');
    vingers.clear();
    begin = null;
    sluit = false;
    lijst[nu]?.bron?.closest('button')?.focus({ preventScroll: true });
  };

  const punt = () => { const p = [...vingers.values()]; return p.length < 2 ? { ...p[0], d: 0 } : { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) }; };
  const start = () => { const p = punt(); begin = { ...p, bx: x, by: y, schaal, bewogen: begin?.bewogen || false }; };
  const bouw = () => {
    venster = maak('dialog', 'foto-groot');
    venster.setAttribute('aria-label', 'Foto van het boek');
    beeld = maak('img', 'fg-beeld');
    beeld.draggable = false;
    beeld.referrerPolicy = 'no-referrer';
    teller = maak('p', 'fg-teller');
    teller.setAttribute('aria-live', 'polite');
    const weg = knop('fg-sluit', 'Sluiten', 'M6 6l12 12M18 6L6 18');
    vorige = knop('fg-vorige', 'Vorige foto', 'M15 5l-7 7 7 7');
    volgende = knop('fg-volgende', 'Volgende foto', 'M9 5l7 7-7 7');
    venster.append(maak('div', 'fg-vlak'), beeld, teller, vorige, volgende, weg);
    document.body.append(venster);
    weg.addEventListener('click', dicht);
    vorige.addEventListener('click', () => ga(-1));
    volgende.addEventListener('click', () => ga(1));
    venster.addEventListener('cancel', e => { e.preventDefault(); dicht(); });
    venster.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') ga(-1);
      else if (e.key === 'ArrowRight') ga(1);
      else if (e.key === '+' || e.key === '=') zoom(schaal * 1.5, venster.clientWidth / 2, venster.clientHeight / 2, true);
      else if (e.key === '-') zoom(schaal / 1.5, venster.clientWidth / 2, venster.clientHeight / 2, true);
      else return;
      e.preventDefault();
    });
    venster.addEventListener('wheel', e => { e.preventDefault(); if (!sluit) zoom(schaal * Math.exp(-e.deltaY * .002), e.clientX, e.clientY, true); }, { passive: false });
    venster.addEventListener('pointerdown', e => {
      if (sluit || e.button || e.target.closest('.fg-knop')) return;
      if (!vingers.size) begin = null;
      vingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      venster.setPointerCapture(e.pointerId);
      start();
      if (vingers.size > 1) begin.bewogen = true;
    });
    venster.addEventListener('pointermove', e => {
      if (!vingers.has(e.pointerId) || sluit) return;
      vingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const p = punt();
      if (!begin.bewogen && Math.hypot(p.x - begin.x, p.y - begin.y) < 8) return;
      begin.bewogen = true;
      if (vingers.size > 1 && begin.d) {
        const naar = klem(begin.schaal * p.d / begin.d, 1, MAX);
        const mx = venster.clientWidth / 2, my = venster.clientHeight / 2;
        x = p.x - mx - (begin.x - mx - begin.bx) * naar / begin.schaal;
        y = p.y - my - (begin.y - my - begin.by) * naar / begin.schaal;
        schaal = naar;
        grens();
      } else if (schaal > 1.01) {
        x = begin.bx + p.x - begin.x;
        y = begin.by + p.y - begin.y;
        grens();
      } else {
        x = p.x - begin.x;
        y = 0;
      }
      zet();
    });
    const los = e => {
      if (!vingers.delete(e.pointerId) || sluit) return;
      if (vingers.size) { start(); return; }
      const { bewogen } = begin;
      if (e.type === 'pointercancel') { if (schaal <= 1.01) { x = 0; y = 0; } zet(true); return; }
      if (!bewogen) {
        const r = beeld.getBoundingClientRect();
        const op = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!op) dicht();
        else if (schaal > 1.01) { schaal = 1; x = 0; y = 0; zet(true); }
        else zoom(2.5, e.clientX, e.clientY, true);
        return;
      }
      if (schaal > 1.01) return;
      schaal = 1;
      if (Math.abs(x) > 60) ga(x < 0 ? 1 : -1);
      else { x = 0; y = 0; zet(true); }
    };
    venster.addEventListener('pointerup', los);
    venster.addEventListener('pointercancel', los);
    window.addEventListener('resize', () => { if (!venster.open || sluit) return; schaal = 1; x = 0; y = 0; maat(); zet(); });
  };

  window.BES = window.BES || {};
  window.BES.fotoGroot = async (fotos, index = 0) => {
    if (!fotos?.length) return;
    if (!venster) bouw();
    if (venster.open) return;
    lijst = fotos;
    nu = klem(index, 0, fotos.length - 1);
    beeld.style.opacity = '0';
    venster.showModal();
    requestAnimationFrame(() => venster.classList.add('is-open'));
    const goed = await laad();
    beeld.style.opacity = '';
    if (!goed || rustig.matches) return;
    const van = klein();
    beeld.animate([van ? { transform: van } : { transform: 'scale(.96)', opacity: 0 }, { transform: 'none' }], { duration: 320, easing: VERLOOP });
  };
})();
