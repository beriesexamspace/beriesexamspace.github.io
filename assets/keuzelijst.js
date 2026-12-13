// Eigen keuzelijst in de stijl van de site, in plaats van het standaard menu van de browser.
// Gebruik: <select class="auth-input" data-mooi>. De echte select blijft bestaan (waarde, formulier, controle),
// maar is onzichtbaar; een knop en een lijst nemen zijn plaats in. Opties mogen later nog bijkomen.
(() => {
  'use strict';
  let teller = 0;
  const zacht = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const maak = select => {
    if (select.dataset.mooiKlaar) return;
    select.dataset.mooiKlaar = '1';
    const id = 'keuze-' + (++teller);
    const doos = document.createElement('div');
    doos.className = 'keuze';
    select.parentNode.insertBefore(doos, select);
    doos.append(select);
    select.classList.add('keuze-echt');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    const knop = document.createElement('button');
    knop.type = 'button';
    knop.className = 'auth-input keuze-knop';
    knop.id = id + '-knop';
    knop.setAttribute('aria-haspopup', 'listbox');
    knop.setAttribute('aria-expanded', 'false');
    knop.setAttribute('aria-controls', id + '-lijst');
    const tekst = document.createElement('span');
    tekst.className = 'keuze-tekst';
    const pijl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    pijl.setAttribute('viewBox', '0 0 24 24');
    pijl.setAttribute('aria-hidden', 'true');
    pijl.classList.add('keuze-pijl');
    pijl.innerHTML = '<path d="m6 9 6 6 6-6"/>';
    knop.append(tekst, pijl);
    const label = select.id && document.querySelector('label[for="' + select.id + '"]');
    if (label) { label.htmlFor = knop.id; knop.setAttribute('aria-labelledby', (label.id ||= id + '-label') + ' ' + knop.id); }

    const lijst = document.createElement('ul');
    lijst.className = 'keuze-lijst';
    lijst.id = id + '-lijst';
    lijst.setAttribute('role', 'listbox');
    lijst.tabIndex = -1;
    lijst.hidden = true;
    if (label) lijst.setAttribute('aria-labelledby', label.id);
    doos.append(knop, lijst);

    let actief = -1;
    const opties = () => [...lijst.querySelectorAll('[role="option"]')];
    const toonWaarde = () => {
      const gekozen = select.selectedOptions[0];
      tekst.textContent = gekozen ? gekozen.textContent : '';
      knop.classList.toggle('is-leeg', !select.value);
    };
    const bouw = () => {
      lijst.replaceChildren();
      const voegToe = (optie, inGroep) => {
        if (optie.value === '' ) return; // de lege "Kies ..." staat al op de knop
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.id = id + '-o' + optie.index;
        li.dataset.waarde = optie.value;
        li.className = 'keuze-optie' + (inGroep ? ' in-groep' : '');
        li.textContent = optie.textContent;
        li.setAttribute('aria-selected', String(optie.selected && optie.value !== ''));
        lijst.append(li);
      };
      [...select.children].forEach(kind => {
        if (kind.tagName === 'OPTGROUP') {
          const kop = document.createElement('li');
          kop.className = 'keuze-groep';
          kop.setAttribute('role', 'presentation');
          kop.textContent = kind.label;
          lijst.append(kop);
          [...kind.children].forEach(o => voegToe(o, true));
        } else voegToe(kind, false);
      });
    };
    const zetActief = index => {
      const alle = opties();
      if (!alle.length) return;
      actief = Math.max(0, Math.min(alle.length - 1, index));
      alle.forEach((o, i) => o.classList.toggle('is-actief', i === actief));
      knop.setAttribute('aria-activedescendant', alle[actief].id);
      alle[actief].scrollIntoView({ block: 'nearest' });
    };
    const open = () => {
      if (!lijst.hidden) return;
      document.dispatchEvent(new CustomEvent('keuze:open', { detail: doos }));
      bouw();
      lijst.hidden = false;
      knop.setAttribute('aria-expanded', 'true');
      doos.classList.add('is-open');
      const gekozen = opties().findIndex(o => o.getAttribute('aria-selected') === 'true');
      zetActief(gekozen >= 0 ? gekozen : 0);
      if (zacht) lijst.animate([{ opacity: 0, transform: 'translateY(-6px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
    const sluit = (focus = false) => {
      if (lijst.hidden) return;
      knop.setAttribute('aria-expanded', 'false');
      knop.removeAttribute('aria-activedescendant');
      doos.classList.remove('is-open');
      const weg = () => { lijst.hidden = true; };
      if (zacht) lijst.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-4px)' }], { duration: 120, easing: 'ease-out' }).onfinish = weg;
      else weg();
      if (focus) knop.focus();
    };
    const kies = li => {
      if (!li) return;
      select.value = li.dataset.waarde;
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
      toonWaarde();
      sluit(true);
    };

    knop.addEventListener('click', () => (lijst.hidden ? open() : sluit()));
    lijst.addEventListener('pointerdown', event => event.preventDefault());
    lijst.addEventListener('click', event => kies(event.target.closest('[role="option"]')));
    lijst.addEventListener('pointermove', event => {
      const li = event.target.closest('[role="option"]');
      if (li) zetActief(opties().indexOf(li));
    });
    let zoek = '';
    let zoekTimer = 0;
    knop.addEventListener('keydown', event => {
      const dicht = lijst.hidden;
      if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        if (dicht) { open(); return; }
        zetActief(actief + (event.key === 'ArrowDown' ? 1 : -1));
      } else if (event.key === 'Home' && !dicht) { event.preventDefault(); zetActief(0); }
      else if (event.key === 'End' && !dicht) { event.preventDefault(); zetActief(opties().length - 1); }
      else if ((event.key === 'Enter' || event.key === ' ') && !dicht) { event.preventDefault(); kies(opties()[actief]); }
      else if (event.key === 'Escape' && !dicht) { event.preventDefault(); sluit(true); }
      else if (event.key === 'Tab' && !dicht) sluit();
      else if (event.key.length === 1 && /\S/.test(event.key)) {
        if (dicht) open();
        zoek += event.key.toLowerCase();
        window.clearTimeout(zoekTimer);
        zoekTimer = window.setTimeout(() => { zoek = ''; }, 600);
        const i = opties().findIndex(o => o.textContent.toLowerCase().startsWith(zoek));
        if (i >= 0) zetActief(i);
      }
    });
    document.addEventListener('pointerdown', event => { if (!doos.contains(event.target)) sluit(); });
    document.addEventListener('keuze:open', event => { if (event.detail !== doos) sluit(); });

    // De echte select blijft de bron: bijwerken bij reset, nieuwe opties of foutmeldingen.
    select.addEventListener('change', toonWaarde);
    select.addEventListener('invalid', () => { knop.classList.add('is-fout'); knop.focus(); });
    select.addEventListener('change', () => knop.classList.remove('is-fout'));
    select.form?.addEventListener('reset', () => window.setTimeout(toonWaarde));
    new MutationObserver(toonWaarde).observe(select, { childList: true, subtree: true });
    new MutationObserver(() => { knop.disabled = select.disabled; }).observe(select, { attributes: true, attributeFilter: ['disabled'] });
    const veldset = select.closest('fieldset');
    if (veldset) new MutationObserver(() => { knop.disabled = veldset.disabled; }).observe(veldset, { attributes: true, attributeFilter: ['disabled'] });
    toonWaarde();
  };

  const start = () => document.querySelectorAll('select[data-mooi]').forEach(maak);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
