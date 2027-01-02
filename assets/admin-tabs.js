// De tabs van de Admin-pagina. Overzicht zijn de widgets (admin.js); de andere tabs zijn Beheer (beheer.js).
// De tab staat in het adres (admin.html#feedback), zodat de terugknop en links uit de widgets werken.
(() => {
  'use strict';
  const bes = window.BES = window.BES || {};
  const balk = document.getElementById('admin-tabs');
  const beheerBlok = document.getElementById('admin-beheer');
  const knoppen = [...balk.querySelectorAll('.a-tab')];
  const namen = knoppen.map(knop => knop.dataset.tab);
  // Oude adressen van beheer.html.
  const OUD = { 'nieuwste-kop': 'accounts', 'inst-kop': 'ingestuurd', instuurscherm: 'ingestuurd', 'feedback-kop': 'feedback', 'boeken-kop': 'boeken', 'richtingen-kop': 'cijfers', 'bekijk-kop': 'bekijk' };
  let open = false, nu = 'overzicht', beheer = null;

  const uitAdres = () => { const h = location.hash.slice(1); return OUD[h] || (namen.includes(h) ? h : 'overzicht'); };
  const toon = tab => {
    if (!open || tab === nu) return;
    if (nu === 'ingestuurd') beheer?.sluitScherm();
    // De widgets komen maar een keer binnen, niet bij elke terugkeer naar Overzicht.
    if (nu === 'overzicht') document.querySelectorAll('#widgets .widget').forEach(w => w.classList.remove('komt', 'speelt'));
    nu = tab;
    knoppen.forEach(knop => {
      const aan = knop.dataset.tab === tab, paneel = document.getElementById('paneel-' + knop.dataset.tab);
      knop.setAttribute('aria-selected', String(aan));
      knop.tabIndex = aan ? 0 : -1;
      paneel.hidden = !aan;
      paneel.classList.toggle('is-nieuw', aan);
    });
    beheerBlok.hidden = tab === 'overzicht';
    if (tab !== 'overzicht' && !beheer) beheer = bes.startBeheer();
    // De widgets en de zoekbalk meten opnieuw, want die stonden uit beeld.
    window.dispatchEvent(new Event('resize'));
    if (balk.getBoundingClientRect().top < 0) window.scrollTo(0, 0);
  };
  const naar = tab => {
    if (tab === nu) return;
    history.pushState(null, '', tab === 'overzicht' ? location.pathname + location.search : '#' + tab);
    toon(tab);
  };

  knoppen.forEach((knop, i) => {
    knop.addEventListener('click', () => naar(knop.dataset.tab));
    knop.addEventListener('keydown', event => {
      const stap = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!stap) return;
      event.preventDefault();
      const volgende = knoppen[(i + stap + knoppen.length) % knoppen.length];
      naar(volgende.dataset.tab); volgende.focus();
    });
  });
  window.addEventListener('popstate', () => toon(uitAdres()));

  bes.adminTabs = {
    // Pas als de beheerder bevestigd is.
    open() { open = true; balk.hidden = false; toon(uitAdres()); },
    // Het getal achter een tab: wat er nog op je wacht.
    tel(tab, aantal) {
      const knop = knoppen.find(k => k.dataset.tab === tab);
      let getal = knop.querySelector('.a-tab-tel');
      if (!aantal) { getal?.remove(); return; }
      if (!getal) { getal = document.createElement('span'); getal.className = 'a-tab-tel'; knop.append(getal); }
      getal.textContent = Number(aantal).toLocaleString('nl-BE');
    }
  };
})();
