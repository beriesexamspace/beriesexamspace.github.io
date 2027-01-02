// Eenmalig venster: vraagt studenten van de VUB om de brief aan de opleidingen te tekenen.
// Niet voor nieuwe accounts (die krijgen al de kennismaking) en nooit een tweede keer. Zelf bekijken: hub.html?petitie=1
(() => {
  const SLEUTEL = 'bes_petitie_gezien';
  const DRIE_DAGEN = 3 * 24 * 60 * 60 * 1000;
  const proef = new URLSearchParams(window.location.search).get('petitie') === '1';
  const lees = sleutel => { try { return window.localStorage.getItem(sleutel); } catch { return 'geen-opslag'; } };
  const bewaar = () => { if (!proef) { try { window.localStorage.setItem(SLEUTEL, '1'); } catch {} } };

  function toon() {
    if (document.querySelector('dialog[open]')) return;
    const venster = document.createElement('dialog');
    venster.className = 'petitie';
    venster.setAttribute('aria-labelledby', 'petitie-kop');
    venster.innerHTML = `
      <div class="petitie-beeld" aria-hidden="true">
        <div class="petitie-vel"><i></i><i></i><i></i><i></i>
          <svg viewBox="0 0 132 52"><path pathLength="1" d="M6 38C14 10 26 4 27 14S12 44 20 42s14-20 20-20-4 16 2 16 10-16 16-16-4 17 3 16 9-17 15-16-3 15 3 15 12-12 20-13 14 4 25 1"/></svg>
        </div>
      </div>
      <div class="petitie-tekst">
        <h2 id="petitie-kop">Teken je mee voor elk vak van de VUB?</h2>
        <p>We willen dat elk vak van de VUB op de site komt. Daarvoor vragen we docenten om hun leerstof te delen. Hoe meer studenten tekenen, hoe sterker de vraag.</p>
        <div class="petitie-knoppen">
          <a class="knop" href="steunbrief.html">Lees de brief →</a>
          <button class="knop-secundair" type="button">Niet nu</button>
        </div>
      </div>`;
    document.body.append(venster);
    const sluit = () => { window.BES?.sluitDialoog ? window.BES.sluitDialoog(venster) : venster.close(); };
    venster.querySelector('button').addEventListener('click', sluit);
    venster.addEventListener('click', event => { if (event.target === venster) sluit(); });
    venster.addEventListener('close', () => venster.remove());
    venster.showModal();
    bewaar();
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (proef) { window.setTimeout(toon, 700); return; }
    if (lees(SLEUTEL) || lees('bes_steunbrief')) return;
    const auth = window.BES?.auth;
    try {
      await auth?.gereed;
      const gebruiker = await auth?.gebruiker?.();
      const gemaakt = Date.parse(gebruiker?.created_at || '');
      if (!Number.isFinite(gemaakt) || Date.now() - gemaakt < DRIE_DAGEN) return;
      // Alleen voor de VUB: de richting van het account, of anders het jaar dat op dit toestel gekozen is.
      const richting = await auth.richting().catch(() => null);
      if (richting ? !richting.startsWith('vub-') : !/^([123]ba|crim[123])$/.test(lees('bes_jaar') || '')) return;
      // Op een ander toestel al getekend: dan niet meer vragen. Lukt het ophalen niet, dan vragen we het een andere keer.
      const { data, error } = await auth.client.rpc('brief_stand');
      if (error || !data) return;
      if (data.mijn) { bewaar(); return; }
      window.setTimeout(toon, 1200);
    } catch {}
  });
})();
