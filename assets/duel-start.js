// Duel starten vanaf de vakpagina (contract deel 5): een derde kaartje "Duel met vrienden" naast Examensimulatie.
// Het kaartje is geen modus: het opent meteen een venster met een beginscherm en twee keuzes.
//   Meedoen met een code (bovenaan, meteen in beeld): een code van 6 tekens (of een geplakte link) en door naar
//   duel.html?c=CODE, waar duel-laden.js het overneemt.
//   Maak een duel (onder een "of"-lijn): schuift naar het kiesscherm met hoofdstukken en aantal vragen; Start maakt de
//   kamer met BES.duel.maak en gaat door naar duel.html?c=CODE. Terug brengt je naar het beginscherm.
// vak.js laadt dit bestand en geeft via BES.vakKeuze() het vak en de hoofdstukken die op de pagina gekozen staan (het begin van de keuze).
// De wachtkamer op duel.html laadt dit bestand ook: de maker kan daar de keuze aanpassen met dezelfde lijst
// (BES.duelStart.kiezer, vragenUit en maakVragen). Het kaartje komt er alleen op een vakpagina.
(() => {
  'use strict';

  const BES = window.BES = window.BES || {};
  if (BES.duelStart) return;

  const bron = document.currentScript?.src || new URL('../../assets/duel-start.js', window.location.href).href;
  const params = new URLSearchParams(window.location.search);
  // Met ?test=duel speelt alles op de nep-database (duel-nep.js), zonder account.
  const testDuel = params.get('test') === 'duel';
  // De vaste keuzes in de pil; daarnaast Max (alle bruikbare vragen) en Zelf kiezen (elk getal van MINIMUM tot MAXIMUM).
  // MINIMUM en MAXIMUM zijn dezelfde grenzen als in de database (duel-aantal.sql).
  const AANTALLEN = [10, 20, 30];
  const STANDAARD = 10;
  const MINIMUM = 5;
  const MAXIMUM = 200;
  const geldigAantal = n => Number.isInteger(n) && n >= MINIMUM && n <= MAXIMUM;
  // Zelfde tekens als de codes van duel_maak (geen I, L, O, 0 of 1).
  const TEKENS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const CODE_LENGTE = 6;
  const KEUZE_SLEUTEL = 'bes_duel_keuze';

  const maak = (tag, klasse, tekst) => {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (tekst !== undefined) el.textContent = tekst;
    return el;
  };
  const vragenTekst = n => `${n} ${n === 1 ? 'vraag' : 'vragen'}`;
  const minderBeweging = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function schud(lijst) {
    const uit = lijst.slice();
    for (let i = uit.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [uit[i], uit[j]] = [uit[j], uit[i]];
    }
    return uit;
  }

  // Een antwoord als "geen van bovenstaande" klopt alleen onderaan: dat blijft na het schudden dus het laatste.
  // Zelfde regel in vak.js en duel-podium.js.
  const HOORT_ONDERAAN = /^(al(le|les)?|geen|niets)\b.{0,20}\bbovenstaande\b|^(all|none) of (the above|these)\b|^geen van deze opties\b/i;
  const schudOpties = (lijst, tekstVan) => {
    const geschud = schud(lijst);
    const onderaan = item => HOORT_ONDERAAN.test(tekstVan(item).trim());
    return [...geschud.filter(item => !onderaan(item)), ...geschud.filter(onderaan)];
  };

  // Blokken rustig open en dicht (BES.toon en BES.verberg uit app.js), zodat er niets springt.
  const toon = el => (BES.toon ? BES.toon(el) : (el.hidden = false));
  const verberg = (el, klaar) => { if (BES.verberg) BES.verberg(el, klaar); else { el.hidden = true; klaar?.(); } };

  // Een belofte met een maximale wachttijd: undefined als het te lang duurt of misgaat.
  const metTijd = (belofte, ms) => Promise.race([
    Promise.resolve(belofte).catch(() => undefined),
    new Promise(klaar => window.setTimeout(() => klaar(undefined), ms))
  ]);

  // De bliksem van het duel: in het venster en (24 bij 24, zoals de andere modi) op het kaartje.
  const icoon = maat => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    if (maat) { svg.setAttribute('width', String(maat)); svg.setAttribute('height', String(maat)); }
    const pad = document.createElementNS(ns, 'path');
    pad.setAttribute('d', 'M13 2.5 4.5 13.5H11l-1 8 8.5-11H12l1-8Z');
    svg.append(pad);
    return svg;
  };

  function stijl() {
    if (document.getElementById('duel-start-stijl')) return;
    const css = maak('style');
    css.id = 'duel-start-stijl';
    css.textContent = `
/* Drie kaartjes (Training, Simulatie, Duel): naast elkaar als er plaats is, anders onder elkaar. */
#modus-keuzes.met-duel { position: relative; }
/* Alleen Training en Simulatie vormen de radiogroep; het Duel-kaartje staat ernaast. Voor het rooster telt dit vak niet mee. */
.modus-radios { display: contents; }
@media (min-width: 768px) and (max-width: 899px) { #modus-keuzes.met-duel { grid-template-columns: minmax(0, 1fr); } }
@media (min-width: 900px) { #modus-keuzes.met-duel { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
/* Het kaartje opent een venster: een pijl in plaats van een vinkje. */
.modus.duel-kaart .modus-boven { display: flex; align-items: center; justify-content: space-between; width: 100%; }
.modus.duel-kaart .pijl { width: 30px; height: 30px; font-size: 1rem; }
.modus.duel-kaart:active { transform: scale(.98); }
.modus.duel-kaart:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }

.duel-venster-icoon svg { flex-shrink: 0; fill: none; stroke: var(--accent); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }

.duel-venster.kies-plan { --duel-pad: clamp(20px, 4vw, 32px); width: min(640px, calc(100% - 32px)); padding: var(--duel-pad); }
.duel-venster-top { display: flex; align-items: center; gap: 14px; margin: 0 0 12px; }
.duel-venster-top > div { min-width: 0; }
.duel-venster.kies-plan h2 { margin: 0; font-size: 1.375rem; line-height: 1.25; }
.duel-venster.kies-plan h2:focus { outline: none; }
.duel-venster-icoon { display: inline-grid; place-items: center; flex: 0 0 48px; width: 48px; height: 48px; border-radius: 15px; background: var(--accent-zacht); }
.duel-venster-icoon svg { width: 24px; height: 24px; }
.duel-venster[open] .duel-venster-icoon svg { animation: duel-icoon-in 420ms var(--ease) 120ms both; }
@keyframes duel-icoon-in { from { opacity: 0; transform: scale(.6) rotate(-14deg); } to { opacity: 1; transform: none; } }
.duel-venster-label { margin: 0 0 2px; color: var(--accent); font-size: .8125rem; font-weight: 600; letter-spacing: .01em; }
.duel-venster .kies-plan-reden { margin: 0 0 18px; font-size: .9375rem; }

/* De keuze van het aantal vragen: een schuivende pil. */
.duel-segment { position: relative; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; padding: 4px; border: 1px solid var(--line); border-radius: var(--radius-pill); background: var(--surface); --i: 1; }
.duel-schuif { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 24px) / 5); border: 1px solid var(--line); border-radius: var(--radius-pill); background: var(--card); box-shadow: var(--shadow-soft); transform: translateX(calc(var(--i) * (100% + 4px))); transition: transform 280ms var(--ease); pointer-events: none; }
.duel-segment button { position: relative; z-index: 1; min-height: 44px; padding: 8px 4px; border: 0; border-radius: var(--radius-pill); background: var(--transparent); color: var(--ink-soft); font: inherit; font-size: 1rem; font-weight: 600; font-variant-numeric: tabular-nums; cursor: pointer; touch-action: manipulation; transition: color 180ms var(--ease), transform 150ms var(--ease), opacity 180ms var(--ease); }
.duel-segment button[aria-checked="true"] { color: var(--ink); }
:where(html.has-hover) .duel-segment button:not(:disabled):not([aria-checked="true"]):hover { color: var(--ink); }
.duel-segment button:not(:disabled):active { transform: scale(.95); }
.duel-segment button:disabled { opacity: .4; cursor: default; }
.duel-segment button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
/* Max toont het aantal eronder; Zelf kiezen wordt "Zelf" als de rij smal is. */
.duel-segment button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; min-width: 0; line-height: 1.15; white-space: nowrap; }
.duel-seg-sub { color: var(--ink-soft); font-size: .6875rem; font-weight: 500; line-height: 1.1; }
/* Leeg (te weinig vragen): de regel houdt zijn plek, zodat de rij niet verspringt. */
.duel-seg-sub:empty::before { content: "\\00a0"; }
.duel-seg-kort { display: none; }
.duel-aantal { container-type: inline-size; }
@container (max-width: 440px) {
  .duel-segment button { font-size: .9375rem; }
  .duel-seg-lang { display: none; }
  .duel-seg-kort { display: inline; }
}
/* Zelf kiezen: een rustige teller onder de pil (min, getal, plus). */
.duel-zelf { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; margin: 10px 0 0; }
.duel-zelf[hidden] { display: none; }
.duel-zelf-knop { display: inline-grid; place-items: center; flex: 0 0 44px; width: 44px; height: 44px; padding: 0; border: 1px solid var(--line); border-radius: 50%; background: var(--surface); color: var(--ink); font: inherit; font-size: 1.25rem; font-weight: 600; line-height: 1; cursor: pointer; touch-action: manipulation; transition: border-color 160ms var(--ease), background-color 160ms var(--ease), transform 150ms var(--ease), opacity 160ms var(--ease); }
:where(html.has-hover) .duel-zelf-knop:not(:disabled):hover { border-color: var(--accent); background: var(--card); }
.duel-zelf-knop:not(:disabled):active { transform: scale(.92); }
.duel-zelf-knop:disabled { opacity: .4; cursor: default; }
.duel-zelf-knop:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.duel-zelf-getal { flex: 0 0 auto; width: 84px; min-width: 0; height: 44px; padding: 0 8px; border: 1px solid var(--line); border-radius: 14px; background: var(--card); color: var(--ink); font: inherit; font-size: 1.125rem; font-weight: 600; font-variant-numeric: tabular-nums; text-align: center; transition: border-color 160ms var(--ease), box-shadow 160ms var(--ease); }
.duel-zelf-getal:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-zacht); }
.duel-zelf-uitleg { flex: 0 1 auto; min-width: 0; color: var(--ink-soft); font-size: .8125rem; font-variant-numeric: tabular-nums; white-space: nowrap; }
@container (max-width: 300px) { .duel-zelf { gap: 8px; } .duel-zelf-getal { width: 64px; } .duel-zelf-uitleg { flex-basis: 100%; text-align: center; } }

/* Beginscherm: eerst meedoen met een code, dan een rustige "of"-lijn en de keuze om zelf een duel te maken. */
.duel-venster .duel-mee-knop { display: flex; width: 100%; max-width: none; min-width: 0; min-height: 52px; margin: 16px 0 0; justify-content: center; align-items: center; }
.duel-of { display: flex; align-items: center; gap: 14px; margin: 24px 0 20px; color: var(--ink-soft); font-size: .8125rem; font-weight: 500; letter-spacing: .02em; }
.duel-of::before, .duel-of::after { content: ""; flex: 1; height: 1px; background: var(--line); }
.duel-naar-maak { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 72px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 18px; background: var(--surface); color: var(--ink); font: inherit; text-align: left; cursor: pointer; touch-action: manipulation; transition: border-color 160ms var(--ease), background-color 160ms var(--ease), transform 150ms var(--ease), box-shadow 160ms var(--ease); }
:where(html.has-hover) .duel-naar-maak:not(:disabled):hover { border-color: var(--accent); background: var(--card); box-shadow: var(--shadow-soft); }
.duel-naar-maak:not(:disabled):active { transform: scale(.985); }
.duel-naar-maak:disabled { opacity: .5; cursor: default; }
.duel-naar-maak:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.duel-naar-maak-icoon { display: inline-grid; place-items: center; flex: 0 0 40px; width: 40px; height: 40px; border-radius: 12px; background: var(--accent-zacht); }
.duel-naar-maak-icoon svg { width: 20px; height: 20px; fill: none; stroke: var(--accent); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.duel-naar-maak-tekst { display: grid; flex: 1; gap: 2px; min-width: 0; }
.duel-naar-maak-titel { font-size: 1rem; font-weight: 600; line-height: 1.3; }
.duel-naar-maak-sub { color: var(--ink-soft); font-size: .8125rem; line-height: 1.4; }
.duel-naar-maak-pijl { flex: 0 0 auto; color: var(--accent); font-size: 1.125rem; transition: transform 180ms var(--ease); }
:where(html.has-hover) .duel-naar-maak:not(:disabled):hover .duel-naar-maak-pijl { transform: translateX(3px); }

.duel-panelen { position: relative; }
.duel-paneel[hidden] { display: none; }
.duel-kop-rij { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 32px; margin: 0 0 8px; }
.duel-kop { margin: 0; color: var(--ink); font-size: .9375rem; font-weight: 600; }
.duel-kop-extra { color: var(--ink-soft); font-size: .8125rem; font-weight: 500; font-variant-numeric: tabular-nums; }
.duel-acties { display: flex; gap: 16px; }
.duel-tekstknop { min-height: 32px; padding: 4px 2px; white-space: nowrap; border: 0; border-radius: 8px; background: none; color: var(--accent); font: inherit; font-size: .875rem; font-weight: 500; cursor: pointer; transition: color 150ms var(--ease), opacity 150ms var(--ease), transform 150ms var(--ease); }
:where(html.has-hover) .duel-tekstknop:not(:disabled):hover { color: var(--ink); }
.duel-tekstknop:not(:disabled):active { transform: scale(.96); }
.duel-tekstknop:disabled { color: var(--ink-soft); opacity: .5; cursor: default; }
.duel-tekstknop:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

/* Hoofdstukken: een korte lijst die zelf scrolt, zodat Start altijd dichtbij blijft.
   Op een laag scherm scrolt alleen het venster (geen scrollvak in een scrollvak) en blijft de voet met Start staan. */
.duel-hs-lijst { display: grid; gap: 8px; max-height: min(300px, 30dvh); margin: 0 -4px 20px; padding: 4px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
@media (min-width: 600px) { .duel-hs-lijst { max-height: min(440px, 42dvh); } }
.duel-hs { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 48px; padding: 10px 14px; border: 1px solid var(--line); border-radius: 14px; background: var(--card); color: var(--ink); font: inherit; text-align: left; cursor: pointer; touch-action: manipulation; transition: background-color 160ms var(--ease), border-color 160ms var(--ease), transform 150ms var(--ease); }
.duel-hs[aria-checked="true"] { border-color: var(--accent); background: var(--accent-zacht); }
:where(html.has-hover) .duel-hs:not(:disabled):not([aria-checked="true"]):hover { border-color: var(--ink-soft); }
.duel-hs:not(:disabled):active { transform: scale(.985); }
.duel-hs:disabled { opacity: .5; cursor: default; }
.duel-hs:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.duel-hs-vink { display: inline-grid; place-items: center; flex: 0 0 22px; width: 22px; height: 22px; border: 1px solid var(--line); border-radius: 50%; background: var(--surface); color: var(--transparent); font-size: .8125rem; line-height: 1; transition: color 160ms var(--ease), background-color 160ms var(--ease), border-color 160ms var(--ease); }
.duel-hs[aria-checked="true"] .duel-hs-vink { border-color: var(--accent); background: var(--accent); color: var(--white); }
.duel-hs-naam { flex: 1; min-width: 0; font-size: .9375rem; font-weight: 600; line-height: 1.35; overflow-wrap: break-word; -webkit-hyphens: auto; hyphens: auto; }
.duel-hs-aantal { flex: 0 0 auto; color: var(--ink-soft); font-size: .8125rem; font-variant-numeric: tabular-nums; }

.duel-aantal { min-width: 0; margin: 0; }

/* Meedoen met code: zes vakjes. Eén onzichtbaar veld ligt erover, zodat je gewoon doortypt, plakt en wist. */
.duel-code-label { display: block; margin: 0 0 8px; color: var(--ink); font-size: .9375rem; font-weight: 600; }
.duel-code-vakjes { position: relative; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; max-width: 420px; margin: 0 auto; }
.duel-code-vak { position: relative; display: flex; align-items: center; justify-content: center; aspect-ratio: 5 / 6; min-height: 52px; max-height: 72px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); color: var(--ink); font: 700 1.625rem/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; transition: border-color 160ms var(--ease), box-shadow 160ms var(--ease), background-color 160ms var(--ease), transform 160ms var(--ease); }
.duel-code-vak.is-vol { background: var(--card); animation: duel-vak-erin 180ms var(--ease); }
.duel-code-vakjes.is-focus .duel-code-vak.is-actief { border-color: var(--accent); background: var(--card); box-shadow: 0 0 0 4px var(--accent-zacht); }
.duel-code-vakjes.is-focus .duel-code-vak.is-actief::after { content: ""; position: absolute; left: 50%; top: 26%; bottom: 26%; width: 2px; margin-left: -1px; border-radius: 1px; background: var(--accent); animation: duel-vak-cursor 1s steps(1) infinite; }
.duel-code-vakjes.is-compleet .duel-code-vak { border-color: var(--accent); }
.duel-code-vakjes.is-fout .duel-code-vak.is-actief { border-color: var(--fout); box-shadow: 0 0 0 4px color-mix(in srgb, var(--fout) 18%, transparent); }
.duel-code { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; border-radius: 14px; background: transparent; color: transparent; caret-color: transparent; font-size: 16px; letter-spacing: 0; text-indent: -9999px; opacity: .01; cursor: text; -webkit-text-fill-color: transparent; }
.duel-code::selection { background: transparent; }
.duel-code:focus { outline: none; }
.duel-code:focus-visible { outline: none; }
@keyframes duel-vak-erin { from { transform: scale(.92); } to { transform: scale(1); } }
@keyframes duel-vak-cursor { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
@media (max-width: 400px) { .duel-code-vakjes { gap: 6px; } .duel-code-vak { min-height: 46px; border-radius: 12px; font-size: 1.375rem; } }
.duel-code-hulp { margin: 10px 0 0; color: var(--ink-soft); font-size: .875rem; line-height: 1.5; }

.duel-info, .duel-fout { margin: 0; padding-top: 14px; font-size: .875rem; line-height: 1.5; }
.duel-info { color: var(--ink-soft); }
.duel-fout { color: var(--fout); font-weight: 500; }
.duel-venster .kies-plan-voet { position: sticky; bottom: calc(-1 * var(--duel-pad)); z-index: 2; flex-wrap: nowrap; gap: 12px; margin: 12px calc(-1 * var(--duel-pad)) calc(-1 * var(--duel-pad)); padding: 12px var(--duel-pad) var(--duel-pad); background: var(--card); }
.duel-venster .kies-plan-voet::before { content: ""; position: absolute; left: 0; right: 0; bottom: 100%; height: 12px; background: linear-gradient(to bottom, transparent, var(--card)); pointer-events: none; }
@media (max-height: 760px) { .duel-hs-lijst { max-height: none; overflow: visible; } }
.duel-venster .kies-plan-later { display: inline-flex; align-items: center; gap: 6px; border-radius: 12px; transition: color 150ms var(--ease), transform 150ms var(--ease); }
.duel-venster .kies-plan-later:active { transform: scale(.96); }
.duel-venster .kies-plan-later:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.duel-voet-knop { display: flex; justify-content: flex-end; min-width: 0; }
.duel-voet-knop .knop { width: auto; min-width: 160px; max-width: none; margin: 0; justify-content: center; }
@media (max-width: 480px) {
  .duel-venster.kies-plan { --duel-pad: 20px; }
  .duel-venster-icoon { flex-basis: 44px; width: 44px; height: 44px; border-radius: 14px; }
  .duel-voet-knop { flex: 1; }
  .duel-voet-knop .knop { width: 100%; min-width: 0; }
}
/* Kleine telefoons: iets minder rand, zodat elke keuze minstens 44px breed blijft. */
@media (max-width: 360px) {
  .duel-venster.kies-plan { --duel-pad: 14px; }
  .duel-segment { gap: 3px; padding: 3px; }
  .duel-schuif { top: 3px; bottom: 3px; left: 3px; width: calc((100% - 18px) / 5); transform: translateX(calc(var(--i) * (100% + 3px))); }
}
@media (max-width: 400px) {
  .duel-kop-rij { gap: 8px; }
  .duel-acties { gap: 12px; }
  .duel-hs { display: grid; grid-template-columns: 22px minmax(0, 1fr); column-gap: 12px; row-gap: 2px; }
  .duel-hs-vink { grid-row: span 2; }
  .duel-hs-aantal { grid-column: 2; }
}
@media (prefers-reduced-motion: reduce) {
  .duel-schuif, .duel-segment button, .duel-zelf-knop, .duel-zelf-getal, .duel-hs, .duel-tekstknop, .duel-code-vak, .duel-venster .kies-plan-later, .duel-naar-maak, .duel-naar-maak-pijl { transition: none !important; }
  .duel-venster .duel-venster-icoon svg, .duel-code-vak, .duel-code-vak::after { animation: none !important; }
  .duel-segment button:active, .duel-zelf-knop:active, .duel-hs:active, .duel-tekstknop:active, .modus.duel-kaart:active, .duel-venster .kies-plan-later:active, .duel-naar-maak:active, .duel-naar-maak:hover .duel-naar-maak-pijl { transform: none !important; }
}`;
    document.head.append(css);
  }

  // Het juiste antwoord als index: a is een getal, of een lijst met precies één getal (zo schrijven sommige vakken het).
  // Zelfde regel als naarDuelVraag in duel-podium.js ("Nog een keer").
  function juistVan(vraag) {
    const a = Array.isArray(vraag.a) ? (vraag.a.length === 1 ? vraag.a[0] : NaN) : vraag.a;
    return Number.isInteger(a) ? a : NaN;
  }

  // Bruikbare vragen voor een duel: één juist antwoord, 2 tot 6 opties, geen "kies de foute"-vragen.
  function bruikbaar(vraag) {
    if (!vraag || vraag.plaatshouder || vraag.kies !== undefined) return false;
    if (typeof vraag.h !== 'string' || typeof vraag.q !== 'string' || !vraag.q.trim()) return false;
    if (!Array.isArray(vraag.o) || vraag.o.length < 2 || vraag.o.length > 6) return false;
    if (!vraag.o.every(optie => typeof optie === 'string' && optie.trim())) return false;
    const juist = juistVan(vraag);
    return juist >= 0 && juist < vraag.o.length;
  }

  const sleutel = vraag => vraag.q.trim().replace(/\s+/g, ' ').toLowerCase();

  // Alle bruikbare vragen van deze hoofdstukken, elke vraagtekst maar één keer.
  function vragenUit(hoofdstukken) {
    const kies = new Set(hoofdstukken);
    const gezien = new Set();
    const lijst = [];
    (window.BES_VAK?.vragen || []).forEach(vraag => {
      if (!bruikbaar(vraag) || !kies.has(vraag.h)) return;
      const s = sleutel(vraag);
      if (gezien.has(s)) return;
      gezien.add(s);
      lijst.push(vraag);
    });
    return lijst;
  }

  // Willekeurige vragen in het formaat van duel_maak; de opties worden geschud en juist schuift mee.
  function maakVragen(lijst, aantal) {
    return schud(lijst).slice(0, aantal).map(vraag => {
      const volgorde = schudOpties(vraag.o.map((_, index) => index), index => vraag.o[index]);
      return {
        vraag: vraag.q.trim(),
        opties: volgorde.map(index => vraag.o[index].trim()),
        juist: volgorde.indexOf(juistVan(vraag)),
        hoofdstuk: vraag.h,
        uitleg: typeof vraag.u === 'string' ? vraag.u : ''
      };
    });
  }

  // De hoofdstukken van dit vak die bruikbare duelvragen hebben, met hun aantal.
  function beschikbareHoofdstukken() {
    const vak = window.BES_VAK;
    if (!vak || !Array.isArray(vak.hoofdstukken)) return [];
    return vak.hoofdstukken
      .map(hoofdstuk => ({ id: hoofdstuk.id, naam: hoofdstuk.naam, aantal: vragenUit([hoofdstuk.id]).length }))
      .filter(hoofdstuk => hoofdstuk.aantal > 0);
  }

  // Een code uit wat iemand typte of plakte: hoofdletters, alleen geldige tekens, ook uit een hele link (…?c=CODE)
  // of uit een stukje tekst ("Code: ABC234": dan het laatste woord van 6 geldige tekens).
  // fout: er stonden letters of cijfers in die nooit in een code zitten (I, L, O, 0, 1), of een link zonder code.
  function leesCode(tekst) {
    let ruw = String(tekst || '');
    const uitLink = ruw.match(/[?&#]c=([^&#\s]*)/i);
    if (uitLink) { try { ruw = decodeURIComponent(uitLink[1]); } catch { ruw = uitLink[1]; } }
    else if (/https?:|\/\/|\.html/i.test(ruw)) return { code: '', fout: true };
    else {
      const woorden = ruw.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
      if (woorden.length > 1) {
        const woord = woorden.filter(w => w.length === CODE_LENGTE && [...w].every(teken => TEKENS.includes(teken))).pop();
        if (woord) return { code: woord, fout: false };
      }
    }
    let code = '';
    let fout = false;
    for (const teken of ruw.toUpperCase()) {
      if (TEKENS.includes(teken)) code += teken;
      else if (/[A-Z0-9]/.test(teken)) fout = true;
    }
    return { code: code.slice(0, CODE_LENGTE), fout };
  }

  // duel.js (of duel-nep.js met ?test=duel) staat nog niet op de vakpagina: pas laden als het nodig is.
  let laadBelofte = null;
  function laadDuel() {
    if (typeof BES.duel?.maak === 'function') return Promise.resolve(BES.duel);
    if (laadBelofte) return laadBelofte;
    const script = document.createElement('script');
    laadBelofte = new Promise((klaar, mislukt) => {
      script.src = new URL(testDuel ? 'duel-nep.js?v=4' : 'duel.js?v=2', bron).href;
      script.onload = () => (typeof BES.duel?.maak === 'function' ? klaar(BES.duel) : mislukt(new Error('geen duel')));
      script.onerror = () => mislukt(new Error('niet geladen'));
      document.head.append(script);
    }).catch(fout => {
      laadBelofte = null;
      script.remove();
      throw fout;
    });
    return laadBelofte;
  }

  // Niet ingelogd: naar inloggen.html, daarna terug naar deze vakpagina met het venster weer open
  // (hetzelfde aantal via ?duel=, dezelfde hoofdstukken via sessionStorage).
  function naarInloggen(aantal, vak, hoofdstukken) {
    const thuis = new URL('../', bron).href;
    const hier = new URL(window.location.href);
    hier.hash = '';
    hier.searchParams.set('duel', String(aantal));
    const terug = hier.href.startsWith(thuis) ? hier.href.slice(thuis.length) : '';
    try {
      if (terug) window.sessionStorage.setItem('bes_terug', terug);
      window.sessionStorage.setItem(KEUZE_SLEUTEL, JSON.stringify({ vak, hoofdstukken }));
    } catch {}
    const doel = new URL('../inloggen.html', bron);
    if (terug) doel.searchParams.set('terug', terug);
    window.location.assign(doel.href);
  }

  function duelAdres(code) {
    const doel = new URL('../duel.html', bron);
    doel.searchParams.set('c', code);
    if (testDuel) {
      doel.searchParams.set('test', 'duel');
      ['speler', 'snel'].forEach(naam => { if (params.has(naam)) doel.searchParams.set(naam, params.get(naam)); });
    }
    return doel.href;
  }

  const foutTekst = fout => ({
    niet_ingelogd: 'Log eerst in om een duel te maken.',
    ongeldig: 'De vragen konden niet mee. Probeer het opnieuw.'
  })[fout] || 'Het duel maken lukte niet. Probeer het zo opnieuw.';

  // Het kaartje Duel met vrienden, in dezelfde vorm als Examen Training en Examensimulatie.
  // Het is geen keuze (geen data-modus) maar een knop die het venster opent, en staat daarom buiten de radiogroep.
  function maakKaart() {
    const kaart = maak('button', 'kaart modus duel-kaart');
    kaart.type = 'button';
    kaart.dataset.actie = 'duel';
    kaart.setAttribute('aria-haspopup', 'dialog');
    const boven = maak('span', 'modus-boven');
    boven.setAttribute('aria-hidden', 'true');
    const plaatje = maak('span', 'modus-icoon');
    plaatje.append(icoon(24));
    boven.append(plaatje, maak('span', 'pijl', '→'));
    kaart.append(boven,
      maak('span', 'kaart-titel', 'Duel met vrienden'),
      maak('span', 'kaart-sub', 'Speel live tegen je vrienden. Wie het eerst drukt, mag antwoorden.'),
      maak('span', 'modus-detail', '2 tot 10 spelers'));
    return kaart;
  }

  // De radiogroep gaat naar een eigen vak rond Training en Simulatie (display: contents, het rooster blijft gelijk),
  // zodat er geen gewone knop in een radiogroep staat.
  function scheidRadiogroep(groep) {
    if (groep.getAttribute('role') !== 'radiogroup') return;
    const radios = maak('div', 'modus-radios');
    radios.setAttribute('role', 'radiogroup');
    ['aria-labelledby', 'aria-label'].forEach(naam => {
      if (groep.hasAttribute(naam)) radios.setAttribute(naam, groep.getAttribute(naam));
      groep.removeAttribute(naam);
    });
    groep.removeAttribute('role');
    const focus = document.activeElement;
    radios.append(...groep.querySelectorAll(':scope > [data-modus]'));
    groep.prepend(radios);
    if (focus && radios.contains(focus) && document.activeElement !== focus) focus.focus({ preventScroll: true });
  }

  function plaatsKaart(groep, kaart) {
    const oud = [...groep.querySelectorAll('[data-modus]')];
    const beweeg = document.visibilityState === 'visible' && !document.documentElement.classList.contains('deur-check')
      && groep.getClientRects().length > 0 && oud.length > 0 && typeof kaart.animate === 'function'
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const maat = el => el.getBoundingClientRect();
    const voor = beweeg ? oud.map(maat) : [];
    const hoogte = beweeg ? maat(groep).height : 0;
    groep.classList.add('met-duel');
    groep.append(kaart);
    if (!beweeg) return;
    const na = oud.map(maat);
    const plek = maat(kaart);
    const vak = maat(groep);
    const verloop = getComputedStyle(groep).getPropertyValue('--ease').trim() || 'ease-out';
    const duur = 320;
    const opties = { duration: duur, easing: verloop, fill: 'forwards' };
    // De hoogte van het rooster loopt mee, zodat de stappen eronder rustig opschuiven.
    const animaties = [groep.animate([{ height: `${hoogte}px` }, { height: `${vak.height}px` }], opties)];
    // De bestaande kaartjes gaan vanaf hun oude plek en breedte naar de nieuwe (ook als ze van rij wisselen).
    oud.forEach((el, i) => {
      if (Math.abs(voor[i].left - na[i].left) < 1 && Math.abs(voor[i].top - na[i].top) < 1 && Math.abs(voor[i].width - na[i].width) < 1) return;
      animaties.push(el.animate([
        { width: `${voor[i].width}px`, transform: `translate(${voor[i].left - na[i].left}px, ${voor[i].top - na[i].top}px)` },
        { width: `${na[i].width}px`, transform: 'none' }
      ], opties));
    });
    const naast = plek.top < na[na.length - 1].bottom;
    if (naast) {
      // Naast elkaar: het nieuwe kaartje staat even los van het rooster, zodat alleen de krimpende kaartjes de hoogte bepalen.
      Object.assign(kaart.style, { position: 'absolute', top: `${plek.top - vak.top}px`, left: `${plek.left - vak.left}px`, width: `${plek.width}px`, height: `${plek.height}px` });
      animaties.push(kaart.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { ...opties, duration: 260, delay: 120, fill: 'both' }));
    } else {
      // Onder elkaar: wat nog buiten het groeiende rooster valt, blijft verborgen (de schaduw van de kaartjes niet).
      const tussen = parseFloat(getComputedStyle(groep).rowGap) || 0;
      groep.style.clipPath = `inset(-40px -40px -${tussen}px -40px)`;
      animaties.push(kaart.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { ...opties, delay: 80, fill: 'both' }));
    }
    // Alles klaar: eerst de losse plek en het knippen weg, dan pas de animaties (die de eindstand vasthouden).
    // Werd een kaartje intussen hoger of lager (bijvoorbeeld doordat een lettertype later laadde), dan schuift het
    // rooster ook dat laatste stukje rustig, in plaats van in één beeld te verspringen.
    Promise.all(animaties.map(animatie => animatie.finished)).catch(() => {}).then(() => {
      kaart.style.cssText = '';
      groep.style.clipPath = '';
      animaties.forEach(animatie => animatie.cancel());
      const echt = maat(groep).height;
      if (Math.abs(echt - vak.height) > 1) groep.animate([{ height: `${vak.height}px` }, { height: `${echt}px` }], { duration: 200, easing: verloop });
    });
  }


  // De keuze van hoofdstukken en aantal vragen: op de vakpagina (Maak een duel) en in de wachtkamer (Aanpassen).
  // Geeft de blokken terug (lijst met hoofdstukken, aantal, uitleg) en houdt zelf bij wat kan met de gekozen hoofdstukken.
  //   v: begin van de id's (uniek per pagina), zichtbaar(): staat het venster open (dan rustig wisselen),
  //   extraTekst(): een zin achter de uitleg, bijStand({ max, bezig }): na elke wijziging (bv. Start aan of uit).
  function maakKiezer({ v = 'duel', hoofdstukken = beschikbareHoofdstukken(), zichtbaar = () => true, extraTekst = () => '', bijStand = () => {} } = {}) {
    // Wat de maker koos: een vast aantal (10, 20, 30), max (alle bruikbare vragen) of zelf (een eigen getal).
    // Soort 'getal' komt van buiten (wachtkamer, ?duel=): bij de eerste stand wordt dat een vast aantal, max of zelf.
    let voorkeur = { soort: 'vast', aantal: STANDAARD };
    let zelfGetal = STANDAARD; // het laatste eigen getal (blijft staan als je even een andere keuze probeert)
    let gekozen = STANDAARD;   // wat nu kan met de vragen van zijn hoofdstukken
    let stand = null;          // { lijst, max }
    let kies = new Set(hoofdstukken.map(hoofdstuk => hoofdstuk.id));
    let bezig = false;

    const hsRij = maak('div', 'duel-kop-rij');
    const hsKop = maak('p', 'duel-kop', 'Hoofdstukken');
    hsKop.id = `${v}-hs-kop`;
    const acties = maak('div', 'duel-acties');
    const allesKnop = maak('button', 'duel-tekstknop', 'Alles kiezen');
    allesKnop.type = 'button';
    allesKnop.id = `${v}-hs-alles`;
    const nietsKnop = maak('button', 'duel-tekstknop', 'Niets');
    nietsKnop.type = 'button';
    nietsKnop.id = `${v}-hs-niets`;
    acties.append(allesKnop, nietsKnop);
    hsRij.append(hsKop, acties);
    const hsLijst = maak('div', 'duel-hs-lijst');
    hsLijst.setAttribute('role', 'group');
    hsLijst.setAttribute('aria-labelledby', hsKop.id);
    const hsKnoppen = hoofdstukken.map(hoofdstuk => {
      const rij = maak('button', 'duel-hs');
      rij.type = 'button';
      rij.dataset.hoofdstuk = hoofdstuk.id;
      rij.setAttribute('role', 'checkbox');
      rij.setAttribute('aria-checked', 'false');
      const vink = maak('span', 'duel-hs-vink', '✓');
      vink.setAttribute('aria-hidden', 'true');
      rij.append(vink, maak('span', 'duel-hs-naam', hoofdstuk.naam), maak('span', 'duel-hs-aantal', vragenTekst(hoofdstuk.aantal)));
      hsLijst.append(rij);
      return rij;
    });

    const aantalVak = maak('div', 'duel-aantal');
    const aantalRij = maak('div', 'duel-kop-rij');
    const aantalKop = maak('p', 'duel-kop', 'Aantal vragen');
    aantalKop.id = `${v}-aantal-kop`;
    const beschikbaarTekst = maak('span', 'duel-kop-extra');
    beschikbaarTekst.id = `${v}-beschikbaar`;
    aantalRij.append(aantalKop, beschikbaarTekst);
    const segment = maak('div', 'duel-segment');
    segment.setAttribute('role', 'radiogroup');
    segment.setAttribute('aria-labelledby', aantalKop.id);
    segment.setAttribute('aria-describedby', beschikbaarTekst.id);
    const schuif = maak('span', 'duel-schuif');
    schuif.setAttribute('aria-hidden', 'true');
    segment.append(schuif);
    const keuzeKnoppen = [...AANTALLEN.map(aantal => ({ soort: 'vast', aantal })), { soort: 'max' }, { soort: 'zelf' }].map(({ soort, aantal }) => {
      const optie = maak('button');
      optie.type = 'button';
      optie.setAttribute('role', 'radio');
      optie.dataset.soort = soort;
      if (soort === 'vast') {
        optie.dataset.aantal = String(aantal);
        optie.textContent = String(aantal);
        optie.setAttribute('aria-label', `${aantal} vragen`);
      } else if (soort === 'max') {
        optie.append(maak('span', 'duel-seg-label', 'Max'), maak('span', 'duel-seg-sub'));
      } else {
        optie.append(maak('span', 'duel-seg-lang', 'Zelf kiezen'), maak('span', 'duel-seg-kort', 'Zelf'));
        optie.setAttribute('aria-label', 'Zelf kiezen');
        optie.setAttribute('aria-controls', `${v}-zelf`);
      }
      segment.append(optie);
      return optie;
    });
    const maxKnop = keuzeKnoppen.find(optie => optie.dataset.soort === 'max');
    const zelfKnop = keuzeKnoppen.find(optie => optie.dataset.soort === 'zelf');

    // Zelf kiezen: min, een getal en plus. Tijdens het typen telt elk geldig getal; bij verlaten wordt het binnen de grenzen gezet.
    const zelfRij = maak('div', 'duel-zelf');
    zelfRij.id = `${v}-zelf`;
    zelfRij.hidden = true;
    const minKnop = maak('button', 'duel-zelf-knop', '−');
    minKnop.type = 'button';
    minKnop.setAttribute('aria-label', 'Een vraag minder');
    const zelfVeld = maak('input', 'duel-zelf-getal');
    zelfVeld.type = 'text';
    zelfVeld.inputMode = 'numeric';
    zelfVeld.autocomplete = 'off';
    zelfVeld.maxLength = 3;
    zelfVeld.id = `${v}-zelf-getal`;
    zelfVeld.setAttribute('aria-label', 'Aantal vragen');
    zelfVeld.setAttribute('enterkeyhint', 'done');
    const plusKnop = maak('button', 'duel-zelf-knop', '+');
    plusKnop.type = 'button';
    plusKnop.setAttribute('aria-label', 'Een vraag meer');
    const zelfUitleg = maak('span', 'duel-zelf-uitleg');
    zelfUitleg.id = `${v}-zelf-uitleg`;
    zelfVeld.setAttribute('aria-describedby', zelfUitleg.id);
    zelfRij.append(minKnop, zelfVeld, plusKnop, zelfUitleg);
    aantalVak.append(aantalRij, segment, zelfRij);
    const info = maak('p', 'duel-info');
    info.setAttribute('role', 'status');
    info.hidden = true;

    // Een tekst rustig tonen, wisselen of weghalen.
    function zetTekst(el, tekst) {
      if (!tekst) { if (!el.hidden) verberg(el, () => { el.textContent = ''; }); return; }
      if (el.hidden || !zichtbaar()) { el.textContent = tekst; toon(el); return; }
      if (el.textContent === tekst) { toon(el); return; }
      if (BES.wissel) BES.wissel(el, () => { el.textContent = tekst; });
      else el.textContent = tekst;
    }

    // Het begin van de keuze: deze hoofdstukken (alleen die met duelvragen), anders alles.
    function beginKeuze(lijst) {
      const ids = new Set(hoofdstukken.map(hoofdstuk => hoofdstuk.id));
      const uit = (Array.isArray(lijst) ? lijst : []).filter(id => ids.has(id));
      return new Set(uit.length ? uit : ids);
    }

    // Het grootste aantal dat nu kan: alle bruikbare vragen, tot MAXIMUM. 0 als er te weinig zijn voor een duel.
    const maxVan = n => (n >= MINIMUM ? Math.min(n, MAXIMUM) : 0);
    const binnen = (getal, max) => Math.min(max, Math.max(MINIMUM, getal));

    // Welke knop en welk aantal horen bij de voorkeur, nu er `max` vragen kunnen.
    function uitVoorkeur(max) {
      if (voorkeur.soort === 'getal') {
        const n = voorkeur.aantal;
        // Een vast aantal blijft vast, ook als het nu niet past: dan toont de kiezer Max tot er hoofdstukken bijkomen.
        if (AANTALLEN.includes(n)) voorkeur = { soort: 'vast', aantal: n };
        else if (n >= max) voorkeur = { soort: 'max' };
        else { zelfGetal = n; voorkeur = { soort: 'zelf' }; }
      }
      if (voorkeur.soort === 'max') return { optie: maxKnop, aantal: max };
      if (voorkeur.soort === 'zelf') return { optie: zelfKnop, aantal: binnen(zelfGetal, max) };
      // Een vast aantal dat (nog) niet kan: dan zoveel als er zijn. Komen er hoofdstukken bij, dan komt het vaste aantal terug.
      if (voorkeur.aantal > max) return { optie: maxKnop, aantal: max };
      return { optie: keuzeKnoppen.find(optie => Number(optie.dataset.aantal) === voorkeur.aantal), aantal: voorkeur.aantal };
    }

    function toonKeuze(optie, focus = false) {
      keuzeKnoppen.forEach(knopje => {
        const aan = knopje === optie;
        knopje.setAttribute('aria-checked', String(aan));
        knopje.tabIndex = aan ? 0 : -1;
      });
      segment.style.setProperty('--i', String(Math.max(0, keuzeKnoppen.indexOf(optie))));
      if (focus && optie) optie.focus();
    }

    // De teller van Zelf kiezen bijwerken (zonder het veld te overschrijven terwijl iemand typt).
    function werkZelfBij(max, open) {
      const aan = open && max > 0;
      if (aan && zelfRij.hidden) toon(zelfRij);
      else if (!aan && !zelfRij.hidden) { if (zichtbaar()) verberg(zelfRij); else zelfRij.hidden = true; }
      const waarde = max ? binnen(zelfGetal, max) : zelfGetal;
      if (document.activeElement !== zelfVeld) zelfVeld.value = String(waarde);
      zelfVeld.disabled = bezig || !max;
      minKnop.disabled = bezig || !max || waarde <= MINIMUM;
      plusKnop.disabled = bezig || !max || waarde >= max;
      zelfUitleg.textContent = max ? `van ${MINIMUM} tot ${max}` : '';
    }

    function kiesSoort(nieuw, focus = false) {
      voorkeur = nieuw;
      werkBij();
      if (focus) toonKeuze(uitVoorkeur(stand ? stand.max : 0).optie, true);
    }

    function infoTekst() {
      if (!stand) return '';
      const delen = [];
      const n = stand.lijst.length;
      if (!kies.size) delen.push('Kies minstens één hoofdstuk.');
      else if (n < MINIMUM) delen.push(`Deze hoofdstukken hebben ${vragenTekst(n)}. Een duel heeft er minstens ${MINIMUM} nodig, dus kies meer hoofdstukken.`);
      else if (n < AANTALLEN[AANTALLEN.length - 1]) delen.push(kies.size >= hoofdstukken.length
        ? `Dit vak heeft ${vragenTekst(n)} voor een duel.`
        : `Deze hoofdstukken hebben ${vragenTekst(n)}. Kies meer hoofdstukken voor een langer duel.`);
      else if (n > MAXIMUM) delen.push(`Een duel heeft hoogstens ${MAXIMUM} vragen.`);
      const extra = extraTekst();
      if (extra) delen.push(extra);
      return delen.join(' ');
    }

    function werkBij() {
      const lijst = vragenUit([...kies]);
      const max = maxVan(lijst.length);
      stand = { lijst, max };
      hsKnoppen.forEach(rij => {
        rij.setAttribute('aria-checked', String(kies.has(rij.dataset.hoofdstuk)));
        rij.disabled = bezig;
      });
      allesKnop.disabled = bezig || kies.size >= hoofdstukken.length;
      nietsKnop.disabled = bezig || !kies.size;
      keuzeKnoppen.forEach(optie => {
        optie.disabled = bezig || !max || (optie.dataset.soort === 'vast' && Number(optie.dataset.aantal) > lijst.length);
      });
      maxKnop.querySelector('.duel-seg-sub').textContent = max ? String(max) : '';
      maxKnop.setAttribute('aria-label', max ? `Max, ${max} vragen` : 'Max');
      let open = false;
      if (max) {
        const { optie, aantal } = uitVoorkeur(max);
        gekozen = aantal;
        open = optie === zelfKnop;
        toonKeuze(optie);
      } else {
        keuzeKnoppen.forEach(optie => { optie.setAttribute('aria-checked', 'false'); optie.tabIndex = -1; });
        segment.style.setProperty('--i', '0');
      }
      werkZelfBij(max, open);
      schuif.hidden = !max;
      beschikbaarTekst.textContent = `${lijst.length} beschikbaar`;
      zetTekst(info, infoTekst());
      bijStand({ max, bezig });
    }

    // Zelf kiezen: een getal zetten (binnen de grenzen als `vast`, anders zoals getypt; dat is dan al geldig).
    function zetZelf(getal, vast) {
      const max = stand ? stand.max : 0;
      if (!max || !Number.isFinite(getal)) return;
      const nieuw = vast ? binnen(Math.round(getal), max) : getal;
      zelfGetal = nieuw;
      voorkeur = { soort: 'zelf' };
      if (vast) zelfVeld.value = String(nieuw);
      werkBij();
    }

    hsKnoppen.forEach(rij => rij.addEventListener('click', () => {
      if (rij.disabled) return;
      const id = rij.dataset.hoofdstuk;
      if (kies.has(id)) kies.delete(id);
      else kies.add(id);
      werkBij();
    }));
    allesKnop.addEventListener('click', () => {
      hoofdstukken.forEach(hoofdstuk => kies.add(hoofdstuk.id));
      werkBij();
      // De knop staat nu uit: de focus naar de buurknop, zodat hij niet verloren gaat.
      nietsKnop.focus({ preventScroll: true });
    });
    nietsKnop.addEventListener('click', () => {
      kies.clear();
      werkBij();
      allesKnop.focus({ preventScroll: true });
    });
    const soortVan = optie => (optie.dataset.soort === 'vast' ? { soort: 'vast', aantal: Number(optie.dataset.aantal) } : { soort: optie.dataset.soort });
    keuzeKnoppen.forEach(optie => optie.addEventListener('click', () => {
      if (optie.disabled) return;
      kiesSoort(soortVan(optie));
    }));
    segment.addEventListener('keydown', event => {
      const actief = keuzeKnoppen.filter(optie => !optie.disabled);
      const nu = actief.indexOf(document.activeElement);
      if (nu < 0 || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const stap = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
      const doel = event.key === 'Home' ? 0 : event.key === 'End' ? actief.length - 1 : (nu + stap + actief.length) % actief.length;
      kiesSoort(soortVan(actief[doel]), true);
    });
    zelfVeld.addEventListener('input', () => {
      const schoon = zelfVeld.value.replace(/\D/g, '').slice(0, 3);
      if (schoon !== zelfVeld.value) zelfVeld.value = schoon;
      const getal = Number(schoon);
      const max = stand ? stand.max : 0;
      // Alleen een getal binnen de grenzen telt meteen; de rest wordt goed gezet bij het verlaten van het veld.
      if (schoon && getal >= MINIMUM && getal <= max) zetZelf(getal, false);
    });
    const zelfVast = () => zetZelf(zelfVeld.value.trim() ? Number(zelfVeld.value) : zelfGetal, true);
    zelfVeld.addEventListener('change', zelfVast);
    zelfVeld.addEventListener('blur', zelfVast);
    zelfVeld.addEventListener('keydown', event => {
      if (event.key === 'Enter') { event.preventDefault(); zelfVast(); }
      else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        stapZelf(event.key === 'ArrowUp' ? 1 : -1);
      }
    });
    function stapZelf(stap) {
      const max = stand ? stand.max : 0;
      if (!max) return;
      zetZelf(binnen(zelfGetal, max) + stap, true);
    }
    minKnop.addEventListener('click', () => {
      stapZelf(-1);
      if (minKnop.disabled) plusKnop.focus({ preventScroll: true });
    });
    plusKnop.addEventListener('click', () => {
      stapZelf(1);
      if (plusKnop.disabled) minKnop.focus({ preventScroll: true });
    });

    const gekozenIds = () => hoofdstukken.map(hoofdstuk => hoofdstuk.id).filter(id => kies.has(id));
    return {
      delen: [hsRij, hsLijst, aantalVak, info],
      // Begin met deze hoofdstukken en (als het kan) dit aantal.
      // Elk geldig aantal (5 tot en met 200) kan: een vast aantal, Max (als het alles is) of anders Zelf kiezen.
      zet(lijst, aantal) {
        kies = beginKeuze(lijst);
        if (geldigAantal(aantal)) voorkeur = { soort: 'getal', aantal };
      },
      zetAantal(aantal) { if (geldigAantal(aantal)) voorkeur = { soort: 'getal', aantal }; },
      werkBij,
      infoBij() { zetTekst(info, infoTekst()); },
      leegInfo() { info.hidden = true; info.textContent = ''; },
      zetBezig(aan) { bezig = aan; werkBij(); },
      hoofdstukken: gekozenIds,
      // Wat nu gekozen is: hoofdstukken, aantal en de bruikbare vragen; null als er te weinig vragen zijn.
      keuze() {
        werkBij();
        if (!stand || !stand.max) return null;
        return { hoofdstukken: gekozenIds(), aantal: binnen(gekozen, stand.max), lijst: stand.lijst };
      },
      focus() { (hsKnoppen.find(rij => !rij.disabled) || allesKnop).focus({ preventScroll: true }); }
    };
  }

  // Hulp voor de wachtkamer (duel-kamer.js) en voor tests. begin() voegt open en keuze toe op een vakpagina.
  BES.duelStart = { vragenUit, maakVragen, leesCode, bruikbaar, beschikbareHoofdstukken, kiezer: maakKiezer, stijl, icoon, AANTALLEN, MINIMUM, MAXIMUM, geldigAantal };

  function begin() {
    const start = document.getElementById('start-oefening');
    const groep = document.getElementById('modus-keuzes');
    if (!start || !groep || groep.querySelector('[data-actie="duel"]') || typeof BES.vakKeuze !== 'function') return;
    stijl();
    const kaart = maakKaart();
    scheidRadiogroep(groep);
    plaatsKaart(groep, kaart);

    const hoofdstukken = beschikbareHoofdstukken();
    const vakId = BES.vakKeuze()?.vak || window.BES_VAK?.id || '';

    // Het venster
    const venster = maak('dialog', 'kies-plan duel-venster');
    venster.setAttribute('aria-labelledby', 'duel-venster-kop');
    venster.setAttribute('aria-describedby', 'duel-venster-uitleg');
    const top = maak('div', 'duel-venster-top');
    const badge = maak('span', 'duel-venster-icoon');
    badge.append(icoon());
    const titels = maak('div');
    const kop = maak('h2', '', 'Duel met vrienden');
    kop.id = 'duel-venster-kop';
    // Eerste focusplek in het venster: op een telefoon springt zo niet meteen het toetsenbord open.
    kop.tabIndex = -1;
    titels.append(maak('p', 'duel-venster-label', 'Live met vrienden'), kop);
    top.append(badge, titels);
    const uitleg = maak('p', 'kies-plan-reden', 'Speel live met 2 tot 10 spelers. Wie het eerst drukt, mag antwoorden.');
    uitleg.id = 'duel-venster-uitleg';

    // Twee schermen in één vak: het beginscherm (meedoen of maken) en het kiesscherm (Maak een duel).
    const panelen = maak('div', 'duel-panelen');
    const maakPaneel = (naam, label) => {
      const paneel = maak('div', 'duel-paneel');
      paneel.id = `duel-paneel-${naam}`;
      paneel.dataset.paneel = naam;
      paneel.setAttribute('role', 'group');
      paneel.setAttribute('aria-label', label);
      return paneel;
    };
    const paneelBegin = maakPaneel('begin', 'Meedoen of een duel maken');
    const paneelMaak = maakPaneel('maak', 'Maak een duel');
    paneelMaak.hidden = true;

    // Beginscherm: meedoen met een code
    const codeLabel = maak('label', 'duel-code-label', 'Meedoen met een code');
    codeLabel.htmlFor = 'duel-code';
    const codeVeld = maak('input', 'duel-code');
    codeVeld.id = 'duel-code';
    codeVeld.type = 'text';
    codeVeld.maxLength = 200; // ruim: een geplakte link wordt de code
    codeVeld.setAttribute('inputmode', 'text');
    codeVeld.autocomplete = 'off';
    codeVeld.spellcheck = false;
    codeVeld.setAttribute('autocapitalize', 'characters');
    codeVeld.setAttribute('autocorrect', 'off');
    codeVeld.setAttribute('enterkeyhint', 'go');
    codeVeld.setAttribute('aria-describedby', 'duel-code-hulp');
    const codeVakjes = maak('div', 'duel-code-vakjes');
    const codeVakken = Array.from({ length: CODE_LENGTE }, () => {
      const vak = maak('span', 'duel-code-vak');
      vak.setAttribute('aria-hidden', 'true');
      return vak;
    });
    codeVakjes.append(...codeVakken, codeVeld);
    const codeHulp = maak('p', 'duel-code-hulp', 'Vraag de code aan wie het duel maakte.');
    codeHulp.id = 'duel-code-hulp';
    codeHulp.setAttribute('aria-live', 'polite');
    const meeKnop = maak('button', 'knop duel-mee-knop', 'Meedoen');
    meeKnop.type = 'button';
    meeKnop.id = 'duel-meedoen';
    meeKnop.disabled = true;

    // Beginscherm: of zelf een duel maken
    const of = maak('p', 'duel-of', 'of');
    of.setAttribute('aria-hidden', 'true');
    const naarMaak = maak('button', 'duel-naar-maak');
    naarMaak.type = 'button';
    naarMaak.id = 'duel-naar-maak';
    naarMaak.setAttribute('aria-controls', 'duel-paneel-maak');
    const naarMaakIcoon = maak('span', 'duel-naar-maak-icoon');
    naarMaakIcoon.setAttribute('aria-hidden', 'true');
    naarMaakIcoon.append(icoon());
    const naarMaakTekst = maak('span', 'duel-naar-maak-tekst');
    naarMaakTekst.append(maak('span', 'duel-naar-maak-titel', 'Maak een duel'), maak('span', 'duel-naar-maak-sub', 'Kies de hoofdstukken en deel de code met je vrienden.'));
    const naarMaakPijl = maak('span', 'duel-naar-maak-pijl', '→');
    naarMaakPijl.setAttribute('aria-hidden', 'true');
    naarMaak.append(naarMaakIcoon, naarMaakTekst, naarMaakPijl);
    paneelBegin.append(codeLabel, codeVakjes, codeHulp, meeKnop, of, naarMaak);

    let ingelogd = testDuel ? true : undefined;
    let bezig = false;
    let scherm = 'begin';
    let gekozenGezet = false; // de keuze komt pas bij het eerste openen (of bij terugkomen van inloggen)

    const voet = maak('div', 'kies-plan-voet');
    const annuleer = maak('button', 'kies-plan-later', 'Annuleren');
    annuleer.type = 'button';
    const terug = maak('button', 'kies-plan-later duel-terug');
    terug.type = 'button';
    terug.id = 'duel-terug';
    const terugPijl = maak('span', '', '←');
    terugPijl.setAttribute('aria-hidden', 'true');
    terug.append(terugPijl, 'Terug');
    terug.hidden = true;
    const voetKnop = maak('div', 'duel-voet-knop');
    const maakKnop = maak('button', 'knop', 'Start');
    maakKnop.type = 'button';
    maakKnop.id = 'duel-maak';
    voetKnop.append(maakKnop);
    voetKnop.hidden = true;
    voet.append(annuleer, terug, voetKnop);

    // Kiesscherm: hoofdstukken en aantal vragen (dezelfde kiezer als in de wachtkamer)
    const kiezer = maakKiezer({
      v: 'duel',
      hoofdstukken,
      zichtbaar: () => venster.open,
      extraTekst: () => (ingelogd === null ? 'Je logt eerst in, daarna kom je hier terug.' : ''),
      bijStand: ({ max }) => { maakKnop.disabled = !max || bezig; }
    });
    paneelMaak.append(...kiezer.delen);
    panelen.append(paneelBegin, paneelMaak);

    const fout = maak('p', 'duel-fout');
    fout.setAttribute('role', 'alert');
    fout.hidden = true;

    venster.append(top, uitleg, panelen, fout, voet);
    document.body.append(venster);

    // Een melding rustig tonen, wisselen of weghalen.
    function zetFout(tekst) {
      if (!tekst) { if (!fout.hidden) verberg(fout, () => { fout.textContent = ''; }); return; }
      if (fout.hidden || !venster.open) { fout.textContent = tekst; toon(fout); return; }
      if (fout.textContent === tekst) { toon(fout); return; }
      if (BES.wissel) BES.wissel(fout, () => { fout.textContent = tekst; });
      else fout.textContent = tekst;
    }

    function zetBezig(aan) {
      bezig = aan;
      maakKnop.textContent = aan ? 'Duel maken…' : 'Start';
      terug.disabled = aan;
      naarMaak.disabled = aan;
      kiezer.zetBezig(aan);
      if (aan) venster.setAttribute('aria-busy', 'true');
      else venster.removeAttribute('aria-busy');
    }

    // Meedoen kan pas met een volledige code. Stond er iets in dat geen code kan zijn, dan staat de uitleg eronder.
    function werkCodeBij(verkeerd = false, code = codeVeld.value) {
      const compleet = code.length === CODE_LENGTE;
      meeKnop.disabled = !compleet;
      codeVakjes.classList.toggle('is-compleet', compleet);
      codeVakjes.classList.toggle('is-fout', verkeerd);
      codeVeld.setAttribute('aria-invalid', String(verkeerd));
      // De vakjes: elk teken in zijn eigen vakje; het volgende lege vakje knippert als je typt.
      const tekens = String(code).slice(0, CODE_LENGTE);
      codeVakken.forEach((vak, i) => {
        const teken = tekens[i] || '';
        const was = vak.textContent;
        if (was !== teken) {
          vak.textContent = teken;
          vak.classList.remove('is-vol');
          if (teken) { void vak.offsetWidth; vak.classList.add('is-vol'); }
        }
        vak.classList.toggle('is-actief', i === tekens.length);
      });
      const tekst = verkeerd ? 'Een code heeft 6 tekens, zonder I, L, O, 0 of 1.' : 'Vraag de code aan wie het duel maakte.';
      if (codeHulp.textContent !== tekst) {
        if (BES.wissel && venster.open) BES.wissel(codeHulp, () => { codeHulp.textContent = tekst; });
        else codeHulp.textContent = tekst;
      }
    }

    // De voet past bij het scherm: Annuleren op het beginscherm, Terug en Start op het kiesscherm.
    function zetVoet(naam) {
      annuleer.hidden = naam !== 'begin';
      terug.hidden = naam !== 'maak';
      voetKnop.hidden = naam !== 'maak';
    }

    // Wisselen tussen de schermen: het oude faadt weg, de hoogte schuift rustig mee en het nieuwe schuift erin
    // (vooruit naar links, terug naar rechts).
    let paneelAnimaties = [];
    function kiesScherm(naam, { beweeg = true } = {}) {
      if (naam === scherm) return;
      // Een melding van het andere scherm (bijvoorbeeld een mislukt duel) hoort hier niet.
      zetFout('');
      const richting = naam === 'maak' ? 1 : -1;
      scherm = naam;
      const nieuw = naam === 'maak' ? paneelMaak : paneelBegin;
      const oud = naam === 'maak' ? paneelBegin : paneelMaak;
      // Eerst de hoogte van nu (ook midden in een vorige wissel), dan pas de vorige wissel stoppen.
      const van = panelen.getBoundingClientRect().height;
      paneelAnimaties.forEach(animatie => animatie.cancel());
      paneelAnimaties = [];
      [paneelBegin, paneelMaak].forEach(paneel => { paneel.style.cssText = ''; paneel.removeAttribute('inert'); });
      panelen.style.overflow = '';
      const animeer = beweeg && venster.open && typeof panelen.animate === 'function' && !minderBeweging();
      const verloop = getComputedStyle(venster).getPropertyValue('--ease').trim() || 'ease-out';
      nieuw.hidden = false;
      if (!animeer) {
        oud.hidden = true;
        zetVoet(naam);
        return;
      }
      // Het oude scherm staat even los bovenop, zodat alleen het nieuwe de hoogte bepaalt.
      Object.assign(oud.style, { position: 'absolute', top: '0', left: '0', right: '0', pointerEvents: 'none' });
      oud.setAttribute('inert', '');
      const naar = panelen.getBoundingClientRect().height;
      panelen.style.overflow = 'hidden';
      const hoogte = panelen.animate([{ height: `${van}px` }, { height: `${naar}px` }], { duration: 300, easing: verloop });
      const weg = oud.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-24 * richting}px)` }], { duration: 170, easing: verloop, fill: 'forwards' });
      const erin = nieuw.animate([{ opacity: 0, transform: `translateX(${24 * richting}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 90, easing: verloop, fill: 'backwards' });
      const lopend = paneelAnimaties = [hoogte, weg, erin];
      if (BES.wissel) BES.wissel(voet, () => zetVoet(scherm));
      else zetVoet(naam);
      Promise.all(lopend.map(animatie => animatie.finished)).catch(() => {}).then(() => {
        if (paneelAnimaties !== lopend) return;
        oud.hidden = true;
        oud.style.cssText = '';
        oud.removeAttribute('inert');
        panelen.style.overflow = '';
        lopend.forEach(animatie => animatie.cancel());
        paneelAnimaties = [];
      });
    }

    function fijneMuis() {
      try { return window.matchMedia('(pointer: fine)').matches; } catch { return true; }
    }

    function naarKiesscherm() {
      if (bezig || scherm === 'maak') return;
      kiezer.werkBij();
      kiesScherm('maak');
      kiezer.focus();
    }

    function naarBegin() {
      if (bezig || scherm === 'begin') return;
      kiesScherm('begin');
      naarMaak.focus({ preventScroll: true });
    }

    // Open op het beginscherm; terug van inloggen meteen op het kiesscherm.
    function open(naam = 'begin') {
      if (venster.open) return;
      if (naam !== 'maak') naam = 'begin';
      if (!gekozenGezet) { kiezer.zet(BES.vakKeuze()?.hoofdstukken); gekozenGezet = true; }
      fout.hidden = true;
      fout.textContent = '';
      kiezer.leegInfo();
      // Het venster is nog dicht: het juiste scherm staat meteen goed, zonder te bewegen.
      paneelAnimaties.forEach(animatie => animatie.cancel());
      paneelAnimaties = [];
      [paneelBegin, paneelMaak].forEach(paneel => { paneel.style.cssText = ''; paneel.removeAttribute('inert'); });
      panelen.style.overflow = '';
      scherm = naam;
      paneelBegin.hidden = naam !== 'begin';
      paneelMaak.hidden = naam !== 'maak';
      zetVoet(naam);
      kiezer.werkBij();
      werkCodeBij();
      venster.showModal();
      if (naam === 'maak') kiezer.focus();
      // Met muis meteen typen; bij aanraken de titel, zodat het toetsenbord Maak een duel niet bedekt.
      else if (fijneMuis()) codeVeld.focus({ preventScroll: true });
      else kop.focus({ preventScroll: true });
      // Alvast laden, zodat Start meteen werkt.
      laadDuel().catch(() => {});
      if (!testDuel && ingelogd === undefined) {
        metTijd(BES.auth?.gebruiker?.(), 4000).then(gebruiker => {
          if (gebruiker === undefined) return;
          ingelogd = gebruiker ? true : null;
          if (venster.open) kiezer.infoBij();
        });
      }
    }

    function sluit() {
      if (bezig) return;
      if (BES.sluitDialoog) BES.sluitDialoog(venster);
      else venster.close();
    }

    async function maakDuel() {
      if (bezig) return;
      const keuze = kiezer.keuze();
      if (!keuze) return;
      const { aantal, hoofdstukken: gekozenHoofdstukken } = keuze;
      zetBezig(true);
      zetFout('');
      try {
        if (!testDuel) {
          const gebruiker = await metTijd(BES.auth?.gebruiker?.(), 6000);
          if (gebruiker === null) { naarInloggen(aantal, vakId, gekozenHoofdstukken); return; }
          if (gebruiker) ingelogd = true;
        }
        let duel;
        try {
          duel = await laadDuel();
        } catch {
          throw Object.assign(new Error('laden'), { tekst: 'Het duel kon niet laden. Controleer je internet en probeer het opnieuw.' });
        }
        const vragen = maakVragen(keuze.lijst, aantal);
        const antwoord = await duel.maak({ vak: vakId, hoofdstukken: gekozenHoofdstukken, vragen });
        if (antwoord?.ok && typeof antwoord.code === 'string' && /^[A-Za-z0-9]{4,12}$/.test(antwoord.code)) {
          window.location.assign(duelAdres(antwoord.code.toUpperCase()));
          return;
        }
        if (antwoord?.fout === 'niet_ingelogd' && !testDuel) { naarInloggen(aantal, vakId, gekozenHoofdstukken); return; }
        throw Object.assign(new Error('maak'), { tekst: foutTekst(antwoord?.fout) });
      } catch (probleem) {
        zetBezig(false);
        const tekst = probleem?.tekst || (window.navigator.onLine === false
          ? 'Je bent niet verbonden. Controleer je internet en probeer het opnieuw.'
          : 'Het duel maken lukte niet. Probeer het zo opnieuw.');
        zetFout(tekst);
      }
    }

    // Meedoen: naar duel.html?c=CODE; daar regelt duel-laden.js inloggen, een verkeerde code of een vol duel.
    function meedoen() {
      const { code } = leesCode(codeVeld.value);
      if (code.length !== CODE_LENGTE || bezig) return;
      bezig = true;
      meeKnop.disabled = true;
      venster.setAttribute('aria-busy', 'true');
      window.location.assign(duelAdres(code));
    }

    kaart.addEventListener('click', () => open());
    annuleer.addEventListener('click', sluit);
    terug.addEventListener('click', naarBegin);
    naarMaak.addEventListener('click', naarKiesscherm);
    maakKnop.addEventListener('click', maakDuel);
    meeKnop.addEventListener('click', meedoen);

    // De code: hoofdletters, alleen geldige tekens, en een geplakte link wordt de code uit die link.
    // Toetsenborden op Android typen in een "compositie": dan de tekst nog niet aanpassen (anders loopt het typen mis),
    // maar Meedoen wel al bijwerken. Is het woord klaar (compositionend), dan wordt de tekst alsnog de code.
    const schoonCode = event => {
      const { code, fout: verkeerd } = leesCode(codeVeld.value);
      if (!event?.isComposing && codeVeld.value !== code) codeVeld.value = code;
      werkCodeBij(verkeerd, code);
    };
    codeVeld.addEventListener('input', schoonCode);
    codeVeld.addEventListener('compositionend', () => schoonCode());
    // Je typt altijd achteraan: klikken of pijltjes zetten de cursor terug aan het eind (wissen gaat zo van achteren).
    const naarEind = () => { const n = codeVeld.value.length; try { codeVeld.setSelectionRange(n, n); } catch {} };
    codeVeld.addEventListener('focus', () => { codeVakjes.classList.add('is-focus'); requestAnimationFrame(naarEind); });
    codeVeld.addEventListener('blur', () => codeVakjes.classList.remove('is-focus'));
    codeVeld.addEventListener('click', naarEind);
    codeVeld.addEventListener('select', () => { if (codeVeld.selectionStart !== 0 || codeVeld.selectionEnd !== codeVeld.value.length) naarEind(); });
    codeVeld.addEventListener('keyup', event => { if (/^(Arrow|Home|End)/.test(event.key)) naarEind(); });
    codeVeld.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      meedoen();
    });

    venster.addEventListener('cancel', event => { event.preventDefault(); sluit(); });
    venster.addEventListener('click', event => {
      if (event.target !== venster) return;
      const r = venster.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) sluit();
    });
    // Dicht: de focus terug op het kaartje. De pagina zelf veranderde niet (Training of Simulatie blijft gekozen).
    venster.addEventListener('close', () => {
      if (kaart.isConnected && kaart.getClientRects().length) kaart.focus({ preventScroll: true });
    });

    // Terug van inloggen (?duel=10): het venster weer open op het kiesscherm, met hetzelfde aantal en dezelfde hoofdstukken.
    if (params.has('duel')) {
      const terugAantal = Number(params.get('duel'));
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('duel');
        window.history.replaceState(window.history.state, '', url);
      } catch {}
      let bewaard = null;
      try {
        bewaard = JSON.parse(window.sessionStorage.getItem(KEUZE_SLEUTEL) || 'null');
        window.sessionStorage.removeItem(KEUZE_SLEUTEL);
      } catch {}
      if (bewaard && bewaard.vak === vakId && Array.isArray(bewaard.hoofdstukken)) {
        kiezer.zet(bewaard.hoofdstukken);
        gekozenGezet = true;
      }
      if (geldigAantal(terugAantal)) {
        kiezer.zetAantal(terugAantal);
        Promise.resolve(BES.auth?.gereed).then(() => BES.auth?.gebruiker?.()).then(gebruiker => {
          if (!gebruiker) return;
          ingelogd = true;
          open('maak');
        }).catch(() => {});
      }
    }

    // Terug met de knop Vorige (pagina uit het geheugen van de browser): niet meer bezig, venster dicht.
    window.addEventListener('pageshow', event => {
      if (!event.persisted) return;
      if (bezig) zetBezig(false);
      werkCodeBij();
      if (venster.open) venster.close();
    });

    Object.assign(BES.duelStart, {
      open,
      keuze: () => (gekozenGezet ? { vak: vakId, hoofdstukken: kiezer.hoofdstukken() } : null)
    });
  }

  // Het kaartje komt er alleen op een vakpagina, en alleen voor accounts die het duel mogen zien (duel-toegang.js).
  // Laadde dat bestand niet: geen kaartje.
  const beginAlsHetMag = async () => {
    if (!document.getElementById('start-oefening')) return;
    const mag = BES.duelToegang ? await BES.duelToegang() : false;
    if (mag === true) begin();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', beginAlsHetMag, { once: true });
  else beginAlsHetMag();
})();
