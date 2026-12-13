// De deur: deze pagina is alleen voor ingelogde accounts.
// Laad dit bestand in de <head> (zonder defer) op elke pagina die achter de deur hoort.
// Zonder sessie in de browser: meteen naar inloggen.html met de weg terug. Met sessie: pagina even verborgen tot auth.js het account bevestigt.
(() => {
  // Alleen op je eigen computer: ?demo=1 laat een testversie zien zonder in te loggen.
  if (/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) && new URLSearchParams(window.location.search).get('demo') === '1') return;
  const script = document.currentScript;
  const prefix = (script?.getAttribute('src') || '').split('assets/deur.js')[0];
  const terug = window.location.pathname.split('/').slice(-1 - (prefix.split('../').length - 1)).join('/') + window.location.search + window.location.hash;
  const naarInloggen = () => {
    try { window.sessionStorage.setItem('bes_terug', terug); } catch {}
    window.location.replace(prefix + 'inloggen.html?terug=' + encodeURIComponent(terug));
  };
  window.BES_DEUR = { prefix, naarInloggen };
  let sessie = false;
  try {
    sessie = Object.keys(window.localStorage).some(key => key.startsWith('sb-') && key.endsWith('-auth-token'));
  } catch {}
  if (!sessie) { naarInloggen(); return; }
  const root = document.documentElement;
  root.classList.add('deur-check');
  // Vangnet: na 4 seconden gaat de deur hoe dan ook open (rustig, zie deur-open in style.css).
  window.setTimeout(() => {
    if (!root.classList.contains('deur-check')) return;
    root.classList.add('deur-open');
    root.classList.remove('deur-check');
  }, 4000);
})();
