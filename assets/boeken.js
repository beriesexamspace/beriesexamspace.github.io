(() => {
  'use strict';

  const auth = window.BES?.auth;
  const client = auth?.client;
  const byId = id => document.getElementById(id);
  const content = byId('boeken-inhoud');
  const access = byId('boeken-toegang');
  const accessText = byId('boeken-toegang-tekst');
  const login = byId('boeken-inloggen');
  const list = byId('boeken-lijst');
  const ownList = byId('mijn-boeken-lijst');
  const listStatus = byId('boeken-status');
  const ownStatus = byId('mijn-boeken-status');
  const retry = byId('boeken-opnieuw');
  const empty = byId('boeken-leeg');
  const search = byId('boeken-zoeken');
  const form = byId('boek-form');
  const fields = byId('boek-velden');
  const submit = byId('boek-plaatsen');
  const formResult = byId('boek-resultaat');
  const phone = byId('boek-whatsapp');
  const consent = byId('boek-toestemming');
  const photos = byId('boek-fotos');
  const hint = byId('boek-plaats-hint');
  const subjects = Array.isArray(window.BES_VAKKEN) ? window.BES_VAKKEN : [];
  const subjectMap = new Map(subjects.map(subject => [subject.id, subject]));
  const conditions = { nieuw: 'Nieuw', 'als-nieuw': 'Als nieuw', gebruikt: 'Gebruikt', notities: 'Met notities' };
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const phonePattern = /^\+(32|31)[0-9]{8,10}$/;
  const allowedImages = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic', 'image/heif']);
  const columns = 'id,user_id,vak,titel,staat,prijs,plek,fotos,whatsapp,contact,gemaakt,verloopt,verkocht,verkocht_op,verkoper';
  let user = null;
  let rows = [];
  let year = 'alle';
  let generation = 0;
  let request = 0;
  let authRevision = 0;
  let placing = false;
  let loaded = false;
  let expiryTimer = 0;
  let geladenOp = 0;
  let suspended = false;
  let pendingPlacement = null;
  const mutations = new Set();

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const button = (text, className = 'knop-secundair') => {
    const node = element('button', className, text);
    node.type = 'button';
    return node;
  };
  const context = () => ({ owner: user?.id, generation });
  const current = ctx => Boolean(user && ctx.owner === user.id && ctx.generation === generation);
  const assertCurrent = ctx => { if (!current(ctx)) throw new Error('session_changed'); };
  const subjectName = row => subjectMap.get(row.vak)?.naam || 'Ander vak';
  const active = row => !row.verkocht && Date.parse(row.verloopt) > Date.now();
  // Een verkocht boek blijft nog 6 uur op de markt staan met Verkocht erbij; daarna gaat het er vanzelf af.
  const VERKOCHT_ZICHTBAAR = 6 * 60 * 60 * 1000;
  const soldUntil = row => row.verkocht ? Date.parse(row.verkocht_op) + VERKOCHT_ZICHTBAAR : NaN;
  const recentSold = row => soldUntil(row) > Date.now();
  const priceText = value => Number(value).toLocaleString('nl-BE', { maximumFractionDigits: 2 }) + ' euro';
  const dateText = value => {
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? date.toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' }) : '';
  };
  // Een melding opent met de gedeelde beweging uit app.js (role="status") en sluit hier ook zacht.
  // Een lopende sluitbeweging gaat eerst weg, zodat een nieuwe tekst niet alsnog verdwijnt.
  const showResult = (node, message, failure = false) => {
    node.getAnimations().forEach(animation => animation.cancel());
    node.style.overflow = '';
    if (message) {
      node.textContent = message;
      node.classList.toggle('is-fout', failure);
      node.hidden = false;
      return;
    }
    const leeg = () => { node.textContent = ''; node.classList.remove('is-fout'); };
    if (node.hidden) leeg();
    else if (window.BES?.verberg) window.BES.verberg(node, leeg);
    else { node.hidden = true; leeg(); }
  };
  // Panelen (Meld dit boek, Prijs aanpassen) openen en sluiten in hoogte en opacity, net als de rest van de site.
  const zetPaneel = (paneel, open) => {
    paneel.getAnimations().forEach(animation => animation.cancel());
    paneel.style.overflow = '';
    if (open) { if (window.BES?.toon) window.BES.toon(paneel); else paneel.hidden = false; }
    else if (window.BES?.verberg) window.BES.verberg(paneel);
    else paneel.hidden = true;
  };
  // randomUUID bestaat niet op iOS 15.0 tot 15.3; dan komt het id uit getRandomValues.
  const nieuwId = () => typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, teken => (teken ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> teken / 4).toString(16));
  // Een verzoek dat blijft hangen mag het formulier niet vasthouden: na een minuut gaat het door de gewone foutafhandeling.
  const metLimiet = (belofte, ms = 60000) => {
    let timer = 0;
    return Promise.race([belofte, new Promise((resolve, afwijzen) => { timer = window.setTimeout(() => afwijzen(new Error('timeout')), ms); })])
      .finally(() => window.clearTimeout(timer));
  };

  // Alleen een JPEG in de map van de eigenaar kan als boekfoto worden gebruikt.
  const safePaths = row => {
    if (!uuidPattern.test(row.user_id) || !Array.isArray(row.fotos)) return [];
    const prefix = row.user_id + '/';
    return row.fotos.slice(0, 3).filter(path => typeof path === 'string' && path.startsWith(prefix) && /^[a-zA-Z0-9_-]+\.jpg$/.test(path.slice(prefix.length)));
  };
  // De bucket is privé: foto's krijgen een tijdelijke link (1 uur), alleen in het geheugen en alleen voor ingelogden.
  const signed = new Map();
  let signing = null;
  let lastSignTry = 0;
  const needsSigning = () => rows.some(row => safePaths(row).some(path => !(signed.get(path)?.until > Date.now() + 60000)));
  const signPhotos = async () => {
    if (!user || !client) return;
    const ctx = context();
    const ticket = request;
    const paths = [...new Set(rows.flatMap(safePaths))].filter(path => !(signed.get(path)?.until > Date.now() + 60000));
    for (let index = 0; index < paths.length; index += 100) {
      try {
        const { data, error } = await client.storage.from('boekfotos').createSignedUrls(paths.slice(index, index + 100), 3600);
        if (!current(ctx) || ticket !== request) return;
        if (!error && Array.isArray(data)) data.forEach(item => { if (item && !item.error && item.path && item.signedUrl) signed.set(item.path, { url: item.signedUrl, until: Date.now() + 3500000 }); });
      } catch {}
    }
  };
  const signAndRender = () => {
    if (signing || !needsSigning() || Date.now() - lastSignTry < 15000) return;
    lastSignTry = Date.now();
    signing = signPhotos().finally(() => { signing = null; render(); });
  };
  const photoUrl = (row, path) => {
    if (!user || !safePaths(row).includes(path)) return '';
    const entry = signed.get(path);
    if (!entry || entry.until <= Date.now()) return '';
    try {
      const base = new URL(window.BES_CONFIG?.supabaseUrl);
      if (!/^https?:$/.test(base.protocol)) return '';
      const actual = new URL(entry.url);
      const expected = new URL('/storage/v1/object/sign/boekfotos/' + path, base);
      const alleenToken = [...actual.searchParams.keys()].every(key => key === 'token') && actual.searchParams.has('token');
      return /^https?:$/.test(actual.protocol) && !actual.username && !actual.password && !actual.hash && alleenToken && actual.origin === expected.origin && actual.pathname === expected.pathname ? actual.href : '';
    } catch { return ''; }
  };

  const addPhotos = (card, row) => {
    const sources = safePaths(row).map(path => photoUrl(row, path)).filter(Boolean);
    if (!sources.length) {
      // Zolang de foto-links nog getekend worden: een rustig vlak zonder tekst, zodat "Geen foto" niet even opflitst.
      const wacht = safePaths(row).length > 0 && (signing || !lastSignTry);
      card.append(element('div', 'boek-geen-foto', wacht ? '' : 'Geen foto'));
      return;
    }
    const gallery = element('div', 'boek-fotos');
    const openFoto = knop => {
      const knoppen = [...gallery.children];
      window.BES.fotoGroot?.(knoppen.map(node => ({ src: node.firstChild.src, alt: node.firstChild.alt, bron: node.firstChild })), knoppen.indexOf(knop));
    };
    sources.forEach((source, index) => {
      const image = element('img');
      image.alt = 'Foto ' + (index + 1) + ' van ' + row.titel;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.referrerPolicy = 'no-referrer';
      image.addEventListener('load', () => image.classList.add('is-geladen'), { once: true });
      image.src = source;
      if (image.complete && image.naturalWidth) image.classList.add('is-geladen');
      const knop = button('', 'boek-foto-knop');
      knop.setAttribute('aria-label', 'Foto ' + (index + 1) + ' van ' + row.titel + ' groter bekijken');
      knop.addEventListener('click', () => openFoto(knop));
      knop.append(image);
      image.addEventListener('error', () => {
        knop.remove();
        if (!gallery.children.length) gallery.replaceWith(element('div', 'boek-geen-foto', 'Foto niet beschikbaar'));
      }, { once: true });
      gallery.append(knop);
    });
    card.append(gallery);
  };

  const reportPanel = (row, card) => {
    const toggle = button('Meld dit boek', 'boeken-tekstknop');
    toggle.dataset.action = 'melden';
    toggle.setAttribute('aria-expanded', 'false');
    const panel = element('form', 'boeken-paneel');
    panel.hidden = true;
    panel.id = 'boek-melden-' + row.id;
    toggle.setAttribute('aria-controls', panel.id);
    const input = element('textarea', 'auth-input');
    input.id = 'boek-reden-' + row.id;
    input.required = true;
    input.maxLength = 300;
    const label = element('label', '', 'Wat klopt er niet?');
    label.htmlFor = input.id;
    const help = element('p', 'auth-help', 'Maximaal 300 tekens.');
    const send = button('Melding versturen', 'knop-secundair');
    send.type = 'submit';
    const result = element('p', 'boeken-resultaat');
    result.setAttribute('role', 'status');
    result.hidden = true;
    panel.append(label, input, help, send, result);
    let busy = false;
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      zetPaneel(panel, open);
      toggle.setAttribute('aria-expanded', String(open));
      if (open) input.focus({ preventScroll: true });
    });
    input.addEventListener('input', () => input.setCustomValidity(''));
    panel.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy || !user) return;
      const reason = input.value.trim();
      input.setCustomValidity(!reason || reason.length > 300 ? 'Vul een reden van maximaal 300 tekens in.' : '');
      if (!panel.reportValidity()) return;
      const ctx = context();
      busy = true;
      send.disabled = true;
      input.disabled = true;
      showResult(result, 'Je melding wordt verstuurd…');
      try {
        const response = await client.from('boek_meldingen').insert({ boek_id: row.id, user_id: ctx.owner, reden: reason });
        if (response.error && response.error.code !== '23505') throw response.error;
        if (!current(ctx)) return;
        panel.replaceChildren(element('p', 'boeken-resultaat', 'Bedankt, we kijken ernaar.'));
        zetPaneel(toggle, false);
      } catch {
        if (current(ctx)) showResult(result, 'Melden is niet gelukt. Probeer het opnieuw.', true);
      } finally {
        busy = false;
        if (current(ctx)) { send.disabled = false; input.disabled = false; }
      }
    });
    card.append(toggle, panel);
  };

  // Een bericht sturen aan de verkoper, als die geen nummer wil delen. Antwoorden staan bij Berichten.
  const berichtPaneel = (row, actions) => {
    const open = button('Stuur een bericht', 'knop');
    open.setAttribute('aria-expanded', 'false');
    const panel = element('form', 'boeken-paneel boek-bericht');
    panel.hidden = true;
    panel.id = 'boek-bericht-' + row.id;
    open.setAttribute('aria-controls', panel.id);
    const input = element('textarea', 'auth-input');
    input.id = 'boek-bericht-tekst-' + row.id;
    input.required = true;
    input.maxLength = 1000;
    input.rows = 3;
    input.value = 'Hoi, ik zag je boek voor ' + subjectName(row) + '. Is het nog te koop?';
    const label = element('label', '', 'Je bericht aan de verkoper');
    label.htmlFor = input.id;
    const send = button('Versturen', 'knop');
    send.type = 'submit';
    const result = element('p', 'boeken-resultaat');
    result.setAttribute('role', 'status');
    result.hidden = true;
    panel.append(label, input, send, result);
    let busy = false;
    open.addEventListener('click', () => {
      if (!user || !active(row)) { render(); return; }
      const nu = open.getAttribute('aria-expanded') !== 'true';
      zetPaneel(panel, nu);
      open.setAttribute('aria-expanded', String(nu));
      if (nu) input.focus({ preventScroll: true });
    });
    panel.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy || !user) return;
      const tekst = input.value.trim();
      input.setCustomValidity(tekst ? '' : 'Schrijf een bericht.');
      if (!panel.reportValidity()) return;
      const ctx = context();
      busy = true;
      send.disabled = true;
      input.disabled = true;
      showResult(result, 'Je bericht wordt verstuurd…');
      try {
        const response = await metLimiet(client.from('boek_berichten').insert({ boek_id: row.id, koper_id: ctx.owner, verkoper_id: row.user_id, afzender_id: ctx.owner, tekst }));
        if (response.error) throw response.error;
        if (!current(ctx)) return;
        const klaar = element('p', 'boeken-resultaat', 'Verstuurd. De verkoper krijgt een mail. Het antwoord lees je bij ');
        const link = element('a', 'tekstlink', 'Berichten');
        link.href = (location.pathname.includes('/psy/') ? '../../' : '') + 'berichten.html';
        klaar.append(link, '.');
        panel.replaceChildren(klaar);
      } catch (failure) {
        if (current(ctx)) showResult(result, failure?.code === '54000' ? 'Je stuurde veel berichten. Probeer het over een uur opnieuw.' : 'Versturen is niet gelukt. Probeer het opnieuw.', true);
      } finally {
        busy = false;
        if (current(ctx)) { send.disabled = false; input.disabled = false; }
      }
    });
    actions.append(open, panel);
  };

  const ownActions = (row, card) => {
    const actions = element('div', 'boeken-acties');
    const sold = button(row.verkocht ? 'Verkocht' : 'Markeer als verkocht');
    sold.dataset.action = 'verkocht';
    sold.disabled = Boolean(row.verkocht);
    sold.hidden = Boolean(row.verkocht);
    const edit = button('Prijs aanpassen');
    edit.dataset.action = 'prijs';
    const extend = button('Verlengen');
    extend.dataset.action = 'verlengen';
    const remove = button('Wissen', 'boeken-tekstknop');
    remove.dataset.action = 'wissen';
    const result = element('p', 'boeken-resultaat');
    result.setAttribute('role', 'status');
    result.hidden = true;
    const priceForm = element('form', 'boeken-paneel');
    priceForm.hidden = true;
    priceForm.id = 'boek-prijs-form-' + row.id;
    edit.setAttribute('aria-controls', priceForm.id);
    edit.setAttribute('aria-expanded', 'false');
    const label = element('label', '', 'Nieuwe prijs in euro');
    const input = element('input', 'auth-input');
    input.id = 'boek-nieuwe-prijs-' + row.id;
    label.htmlFor = input.id;
    input.type = 'number';
    input.inputMode = 'decimal';
    input.min = '0';
    input.max = '500';
    input.step = '.01';
    input.required = true;
    input.value = row.prijs;
    const save = button('Prijs opslaan');
    save.type = 'submit';
    priceForm.append(label, input, save);
    actions.append(sold, edit, extend, remove);
    card.append(actions, priceForm, result);
    if (mutations.has(row.id)) card.querySelectorAll('button,input').forEach(node => { node.disabled = true; });
    let busy = false;
    const run = async (operation, success) => {
      if (busy || mutations.has(row.id) || !user || row.user_id !== user.id) return;
      const ctx = context();
      const controls = [...card.querySelectorAll('button,input')].map(node => [node, node.disabled]);
      busy = true;
      mutations.add(row.id);
      controls.forEach(([node]) => { node.disabled = true; });
      showResult(result, 'Even geduld…');
      try {
        await operation(ctx);
        if (!current(ctx)) return;
        mutations.delete(row.id);
        render();
        ownStatus.textContent = success;
        // render() bouwt de kaart opnieuw op; het toetsenbord krijgt weer een plek in de nieuwe kaart.
        ownList.querySelector('[data-boek-id="' + row.id + '"] button:not(:disabled)')?.focus();
      } catch (failure) {
        if (current(ctx)) {
          const message = failure.message === 'missing' ? 'Dit boek is al gewijzigd of gewist. Laad de pagina opnieuw.' : 'Dit is niet gelukt. Controleer je verbinding en probeer opnieuw.';
          mutations.delete(row.id);
          if (card.isConnected) showResult(result, message, true);
          else { render(); ownStatus.textContent = message; }
        }
      } finally {
        busy = false;
        if (current(ctx)) {
          mutations.delete(row.id);
          controls.forEach(([node, disabled]) => { node.disabled = disabled; });
        }
      }
    };
    const update = async (ctx, values) => {
      assertCurrent(ctx);
      const response = await client.from('boeken').update(values).eq('id', row.id).eq('user_id', ctx.owner).select('id');
      if (response.error) throw response.error;
      if (!response.data?.length) throw new Error('missing');
      assertCurrent(ctx);
      Object.assign(row, values);
    };
    sold.addEventListener('click', () => run(ctx => update(ctx, { verkocht: true }).then(() => { row.verkocht_op = new Date().toISOString(); }), 'Je boek is als verkocht gemarkeerd. Kopers zien het nog 6 uur met Verkocht erbij, daarna gaat het van de markt.'));
    extend.addEventListener('click', () => run(ctx => update(ctx, { verloopt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString() }), 'Je boek is verlengd. Het staat nu nog 60 dagen online.'));
    edit.addEventListener('click', () => {
      const open = edit.getAttribute('aria-expanded') !== 'true';
      zetPaneel(priceForm, open);
      edit.setAttribute('aria-expanded', String(open));
      if (open) input.focus({ preventScroll: true });
    });
    priceForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!priceForm.reportValidity()) return;
      run(ctx => update(ctx, { prijs: Number(input.value) }), 'Je nieuwe prijs is opgeslagen.');
    });
    remove.addEventListener('click', () => {
      if (!window.confirm('Wil je dit boek en de foto’s wissen? Dit kun je niet terugdraaien.')) return;
      run(async ctx => {
        assertCurrent(ctx);
        // Eerst de foto's wissen; bij een opslagfout blijft de advertentie beschikbaar om opnieuw te proberen.
        const paths = safePaths(row);
        if (paths.length) {
          const storage = await client.storage.from('boekfotos').remove(paths);
          if (storage.error) throw storage.error;
        }
        assertCurrent(ctx);
        const response = await client.from('boeken').delete().eq('id', row.id).eq('user_id', ctx.owner).select('id');
        if (response.error) throw response.error;
        if (!response.data?.length) throw new Error('missing');
        assertCurrent(ctx);
        rows = rows.filter(book => book.id !== row.id);
      }, 'Je boek en de foto’s zijn gewist.');
    });
  };

  const bookCard = (row, own) => {
    const card = element('article', 'kaart boek-kaart' + (!own && row.verkocht ? ' is-verkocht' : ''));
    card.dataset.boekId = row.id;
    addPhotos(card, row);
    const info = element('div', 'boek-info');
    // Het vak is de naam van het boek; de tekst van de verkoper is de beschrijving.
    info.append(element('h3', '', subjectName(row)));
    if (row.verkoper) info.append(element('p', 'boek-verkoper', 'Verkoper: ' + row.verkoper));
    info.append(element('p', 'boek-beschrijving-tekst', row.titel));
    info.append(element('p', 'boek-prijs', priceText(row.prijs)), element('p', 'boek-staat', conditions[row.staat] || 'Gebruikt'));
    if (row.plek) info.append(element('p', 'boek-plek', row.plek));
    const date = dateText(row.gemaakt);
    if (date) info.append(element('p', 'boek-datum', 'Geplaatst op ' + date));
    if (!own && row.verkocht) info.prepend(element('span', 'boek-status is-verkocht', 'Verkocht'));
    if (own) {
      info.append(element('span', 'boek-status' + (row.verkocht ? ' is-verkocht' : ''), row.verkocht ? 'Verkocht' : active(row) ? 'Te koop' : 'Verlopen'));
    }
    card.append(info);
    if (own) ownActions(row, card);
    else if (row.verkocht) card.append(element('p', 'boek-verkocht-tekst', 'Dit boek is al verkocht.'));
    else {
      const actions = element('div', 'boeken-acties');
      if (row.contact === 'berichten') berichtPaneel(row, actions);
      else if (phonePattern.test(row.whatsapp)) {
        const contact = element('a', 'knop', 'Stuur een WhatsApp');
        const message = 'Hoi, ik zag je boek voor ' + subjectName(row) + ' op Berie\'s Exam Space. Is het nog te koop?';
        contact.href = 'https://wa.me/' + row.whatsapp.slice(1) + '?text=' + encodeURIComponent(message);
        contact.addEventListener('click', event => {
          if (!user || !active(row)) { event.preventDefault(); render(); }
        });
        actions.append(contact);
        // Liever zelf een bericht sturen: het nummer staat erbij, met een knop om het te kopiëren.
        const nummer = element('button', 'knop-secundair boek-kopieer', 'Kopieer nummer');
        nummer.type = 'button';
        nummer.setAttribute('aria-label', 'Kopieer het nummer ' + row.whatsapp);
        nummer.addEventListener('click', async () => {
          if (!user || !active(row)) { render(); return; }
          try { await navigator.clipboard.writeText(row.whatsapp); nummer.textContent = 'Gekopieerd'; }
          catch { nummer.textContent = row.whatsapp; }
          window.setTimeout(() => { nummer.textContent = 'Kopieer nummer'; }, 2000);
        });
        actions.append(nummer, element('p', 'boek-nummer', row.whatsapp));
      } else actions.append(element('p', 'auth-help', 'Contact is tijdelijk niet beschikbaar.'));
      card.append(actions);
      reportPanel(row, card);
    }
    return card;
  };

  // Bij zoeken en filteren (alleenAanbod) blijft Mijn boeken staan, met zijn open panelen en getypte tekst.
  const render = alleenAanbod => {
    const eigenBlijft = alleenAanbod === true;
    window.clearTimeout(expiryTimer);
    list.replaceChildren();
    if (!eigenBlijft) ownList.replaceChildren();
    if (!user || !loaded) return;
    const query = search.value.trim().toLocaleLowerCase('nl');
    // Je eigen boeken staan onder Mijn boeken; onder Boeken te koop staan alleen die van anderen.
    const matches = rows.filter(row => row.user_id !== user.id && (active(row) || recentSold(row)) && (year === 'alle' || (subjectMap.get(row.vak)?.jaar || 'ander') === year) && (row.titel + ' ' + subjectName(row)).toLocaleLowerCase('nl').includes(query));
    matches.forEach(row => list.append(bookCard(row, false)));
    empty.hidden = matches.length !== 0;
    byId('boeken-leeg-tekst').textContent = query || year !== 'alle' ? 'Geen boeken gevonden. Probeer een ander vak of een andere zoekterm.' : 'Er staan nog geen boeken te koop. Jouw boek kan het eerste zijn.';
    listStatus.textContent = matches.length + (matches.length === 1 ? ' boek gevonden' : ' boeken gevonden');
    if (!eigenBlijft) {
      const own = rows.filter(row => row.user_id === user.id);
      own.forEach(row => ownList.append(bookCard(row, true)));
      ownStatus.textContent = own.length ? '' : 'Je hebt nog geen boeken geplaatst.';
    }
    // Ook in een lang geopend tabblad verdwijnen verlopen contactlinks tijdig.
    const deadlines = rows.filter(active).map(row => Date.parse(row.verloopt)).concat(rows.filter(recentSold).map(soldUntil));
    if (deadlines.length) expiryTimer = window.setTimeout(render, Math.min(2147483647, Math.max(50, Math.min(...deadlines) - Date.now() + 50)));
    signAndRender();
  };

  // Losse eigen foto's (van een gewiste of nooit geplaatste advertentie) weghalen: niet in een eigen boek,
  // ouder dan 15 minuten en niet van een plaatsing die nog gecontroleerd moet worden.
  const opruimen = async (ctx, ticket) => {
    try {
      const bucket = client.storage.from('boekfotos');
      const lijst = await bucket.list(user.id, { limit: 100, offset: 0 });
      if (!current(ctx) || ticket !== request || lijst.error || !Array.isArray(lijst.data)) return;
      const inGebruik = new Set(rows.filter(row => row.user_id === user.id).flatMap(safePaths));
      (pendingPlacement?.paths || []).forEach(path => inGebruik.add(path));
      const grens = Date.now() - 15 * 60 * 1000;
      const weg = lijst.data
        .filter(foto => foto && foto.id && typeof foto.name === 'string' && /^[a-zA-Z0-9_-]+\.jpg$/.test(foto.name))
        .filter(foto => Date.parse(foto.created_at) < grens)
        .map(foto => user.id + '/' + foto.name)
        .filter(path => !inGebruik.has(path));
      if (weg.length && current(ctx) && ticket === request) await bucket.remove(weg);
    } catch {}
  };

  const load = async () => {
    if (!user || !client) return;
    const ctx = context();
    const ticket = ++request;
    loaded = false;
    lastSignTry = 0;
    rows = [];
    render();
    empty.hidden = true;
    retry.hidden = true;
    list.setAttribute('aria-busy', 'true');
    listStatus.textContent = 'De boeken worden geladen…';
    ownStatus.textContent = 'Je boeken worden geladen…';
    try {
      const fetched = new Map();
      for (let offset = 0; ; offset += 250) {
        if (!current(ctx) || ticket !== request) return;
        const response = await client.from('boeken').select(columns)
          .order('gemaakt', { ascending: false }).order('id', { ascending: false }).range(offset, offset + 249);
        if (!current(ctx) || ticket !== request) return;
        if (response.error || !Array.isArray(response.data)) throw response.error || new Error('invalid_response');
        response.data.forEach(row => {
          if (uuidPattern.test(row.id) && uuidPattern.test(row.user_id) && typeof row.titel === 'string') fetched.set(row.id, row);
        });
        if (response.data.length < 250) break;
      }
      rows = [...fetched.values()];
      loaded = true;
      geladenOp = Date.now();
      render();
      opruimen(ctx, ticket);
    } catch {
      if (!current(ctx) || ticket !== request) return;
      listStatus.textContent = 'De boeken konden niet worden geladen. Probeer het zo opnieuw.';
      ownStatus.textContent = 'Je boeken konden niet worden geladen.';
      retry.hidden = false;
    } finally {
      if (current(ctx) && ticket === request) list.setAttribute('aria-busy', 'false');
    }
  };

  // Gewoon intypen zoals je het kent (0470 12 34 56 of 06 12345678); wij maken er +32 of +31 van.
  const normalPhone = () => {
    let n = phone.value.replace(/[\s.\-\/()]/g, '');
    if (n.startsWith('00')) n = '+' + n.slice(2);
    else if (/^04[0-9]{8}$/.test(n)) n = '+32' + n.slice(1);
    else if (/^06[0-9]{8}$/.test(n)) n = '+31' + n.slice(1);
    else if (/^(32|31)[0-9]{8,10}$/.test(n)) n = '+' + n;
    return n;
  };
  // De verkoper kiest: WhatsApp-nummer tonen, of alleen berichten via de site (dan geen nummer).
  const viaBerichten = () => form.querySelector('[name="contact"]:checked')?.value === 'berichten';
  // Prijs zoals je hem typt: 15, 15,50 of 15.50. Hooguit 500 euro en twee cijfers na de komma.
  const prijsWaarde = () => {
    const tekst = byId('boek-prijs').value.trim().replace(/^€\s*/, '').replace(',', '.');
    if (!/^[0-9]{1,3}([.][0-9]{1,2})?$/.test(tekst)) return NaN;
    const getal = Number(tekst);
    return getal >= 0 && getal <= 500 ? getal : NaN;
  };
  const updateForm = () => {
    byId('boek-prijs').setCustomValidity(Number.isNaN(prijsWaarde()) ? 'Vul een prijs in tot 500 euro, zoals 15 of 12,50.' : '');
    const berichten = viaBerichten();
    const nummerVeld = byId('boek-nummer-veld');
    if (nummerVeld) nummerVeld.hidden = berichten;
    phone.required = !berichten;
    const consentTekst = byId('boek-toestemming-tekst');
    if (consentTekst) consentTekst.textContent = berichten ? 'Mijn boek mag zichtbaar zijn voor ingelogde studenten. Zij sturen me een bericht via Berie\'s Exam Space.' : 'Mijn nummer mag zichtbaar zijn voor ingelogde studenten bij dit boek.';
    const validNumber = berichten || phonePattern.test(normalPhone());
    phone.setCustomValidity(validNumber ? '' : 'Vul een geldig gsm-nummer in, zoals 0470 12 34 56.');
    byId('boek-titel').setCustomValidity(byId('boek-titel').value.trim() ? '' : 'Schrijf een korte beschrijving.');
    const files = [...photos.files];
    const imageError = files.length > 3 ? 'Kies maximaal 3 foto’s.' : files.some(file => !allowedImages.has(file.type)) ? 'Kies foto’s in een ondersteund afbeeldingsformaat.' : '';
    photos.setCustomValidity(imageError);
    byId('boek-fotos-hint').textContent = imageError || 'We verkleinen je foto’s voor je ze plaatst.';
    byId('boek-fotos-hint').classList.toggle('is-fout', Boolean(imageError));
    submit.disabled = placing || !user || (!pendingPlacement && (!validNumber || !consent.checked));
    submit.textContent = pendingPlacement ? 'Controleer plaatsing' : placing ? 'Bezig…' : 'Boek plaatsen →';
    hint.textContent = pendingPlacement ? 'Controleer eerst of dit boek is geplaatst voordat je opnieuw probeert.' : placing ? 'Je boek wordt geplaatst…' : !validNumber && !consent.checked ? 'Vul je gsm-nummer in en vink het vakje aan.' : !validNumber ? 'Vul een geldig gsm-nummer in, zoals 0470 12 34 56.' : !consent.checked ? (berichten ? 'Vink aan dat je boek zichtbaar mag zijn.' : 'Vink aan dat je nummer zichtbaar mag zijn voor ingelogde studenten.') : berichten ? 'Kopers sturen je een bericht. Je leest het bij Berichten en krijgt een mail.' : 'Je nummer is alleen bij dit boek zichtbaar voor ingelogde studenten.';
  };

  const placementExists = async (ctx, id) => {
    assertCurrent(ctx);
    const response = await client.from('boeken').select('id').eq('id', id).eq('user_id', ctx.owner);
    if (response.error || !Array.isArray(response.data)) throw response.error || new Error('unknown');
    assertCurrent(ctx);
    return response.data.some(row => row.id === id);
  };
  const placementDone = async () => {
    pendingPlacement = null;
    form.reset();
    showResult(formResult, 'Je boek staat erbij. Je vindt het ook bij Mijn boeken.');
    await load();
  };
  const checkPendingPlacement = async () => {
    const pending = pendingPlacement;
    const ctx = context();
    placing = true;
    updateForm();
    showResult(formResult, 'We controleren of je boek is geplaatst…');
    try {
      if (await placementExists(ctx, pending.id)) await placementDone();
      else {
        if (pending.paths.length) {
          const cleanup = await client.storage.from('boekfotos').remove(pending.paths);
          if (cleanup.error) throw cleanup.error;
        }
        assertCurrent(ctx);
        pendingPlacement = null;
        showResult(formResult, 'Je boek is niet geplaatst. Je kunt het nu opnieuw proberen.', true);
      }
    } catch {
      if (current(ctx)) showResult(formResult, 'We kunnen de plaatsing nog niet bevestigen. Controleer het straks opnieuw. Je foto’s blijven voorlopig bewaard.', true);
    } finally {
      if (current(ctx)) {
        placing = false;
        fields.disabled = Boolean(pendingPlacement);
        updateForm();
      }
    }
  };

  const compressPhoto = async file => {
    let source;
    let objectUrl;
    try {
      if ('createImageBitmap' in window) source = await createImageBitmap(file, { imageOrientation: 'from-image' });
      else {
        objectUrl = URL.createObjectURL(file);
        source = await new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error('photo_invalid'));
          image.src = objectUrl;
        });
      }
      const width = source.width || source.naturalWidth;
      const height = source.height || source.naturalHeight;
      if (!width || !height) throw new Error('photo_invalid');
      // Zo scherp mogelijk, maar rond 700 kB per foto zodat de lijst snel blijft laden.
      let blob = null;
      for (const [maat, kwaliteit] of [[1800, .85], [1800, .75], [1500, .78], [1200, .8]]) {
        const scale = Math.min(1, maat / Math.max(width, height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const drawing = canvas.getContext('2d');
        if (!drawing) throw new Error('photo_invalid');
        drawing.imageSmoothingQuality = 'high';
        drawing.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--white').trim();
        drawing.fillRect(0, 0, canvas.width, canvas.height);
        drawing.drawImage(source, 0, 0, canvas.width, canvas.height);
        blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', kwaliteit));
        if (blob && blob.size <= 716800) break;
      }
      if (!blob || blob.type !== 'image/jpeg') throw new Error('photo_invalid');
      if (blob.size > 1048576) throw new Error('photo_large');
      return blob;
    } finally {
      source?.close?.();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  };

  form.addEventListener('input', updateForm);
  form.addEventListener('change', updateForm);
  // Gekozen foto's: aantal als tekst en kleine voorbeelden, in plaats van het standaard bestandsveld.
  const fotoNaam = byId('boek-fotos-naam');
  const fotoVoorbeeld = byId('boek-fotos-voorbeeld');
  let fotoUrls = [];
  const toonFotos = () => {
    fotoUrls.forEach(url => URL.revokeObjectURL(url));
    fotoUrls = [];
    const files = [...photos.files];
    if (fotoNaam) fotoNaam.textContent = !files.length ? 'Nog geen foto gekozen' : files.length === 1 ? '1 foto gekozen' : files.length + ' foto’s gekozen';
    if (!fotoVoorbeeld) return;
    fotoVoorbeeld.replaceChildren(...files.slice(0, 3).filter(file => allowedImages.has(file.type)).map((file, index) => {
      const img = element('img');
      const knop = button('', 'boek-foto-knop');
      knop.setAttribute('aria-label', 'Gekozen foto ' + (index + 1) + ' groter bekijken');
      knop.addEventListener('click', () => window.BES.fotoGroot?.([...fotoVoorbeeld.children].map(node => ({ src: node.firstChild.src, alt: 'Gekozen foto', bron: node.firstChild })), index));
      const url = URL.createObjectURL(file);
      fotoUrls.push(url);
      img.src = url;
      img.alt = '';
      knop.append(img);
      return knop;
    }));
  };
  photos.addEventListener('change', toonFotos);
  // De naam bij je boek komt uit je profiel: je bijnaam, anders je voornaam.
  // Alleen als je profiel nog geen naam heeft, vul je hem hier zelf in.
  const profielNaam = () => {
    const namen = user ? auth?.naamGegevens?.(user) : null;
    return Array.from(namen?.bijnaam || namen?.voornaam || (namen?.volledig || '').split(' ')[0] || '').slice(0, 30).join('').trim();
  };
  const vulNaam = () => {
    const veld = byId('boek-verkoper');
    const wrap = byId('boek-verkoper-veld');
    if (!veld || !wrap) return;
    const naam = profielNaam();
    if (naam) veld.value = naam;
    wrap.hidden = Boolean(naam);
  };
  byId('boek-verkoper')?.addEventListener('input', event => event.target.setCustomValidity(event.target.value.trim() ? '' : 'Vul je naam in.'));
  form.addEventListener('reset', () => window.setTimeout(() => { toonFotos(); vulNaam(); }));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (placing || !user || !client) return;
    if (pendingPlacement) { await checkPendingPlacement(); return; }
    updateForm();
    if (!form.reportValidity() || submit.disabled) return;
    const ctx = context();
    const payload = {
      id: nieuwId(),
      user_id: ctx.owner,
      vak: byId('boek-vak').value,
      titel: byId('boek-titel').value.trim(),
      staat: byId('boek-staat').value,
      prijs: prijsWaarde(),
      plek: byId('boek-plek').value.trim() || null,
      verkoper: byId('boek-verkoper').value.trim(),
      contact: viaBerichten() ? 'berichten' : 'whatsapp',
      whatsapp: viaBerichten() ? null : normalPhone(),
      toestemming: consent.checked,
      fotos: []
    };
    const files = [...photos.files];
    const attempted = [];
    let inserted = false;
    let insertStarted = false;
    placing = true;
    fields.disabled = true;
    updateForm();
    showResult(formResult, '');
    try {
      const blobs = [];
      for (const file of files) { assertCurrent(ctx); blobs.push(await compressPhoto(file)); }
      for (const [index, blob] of blobs.entries()) {
        assertCurrent(ctx);
        hint.textContent = 'Foto ' + (index + 1) + ' van ' + blobs.length + ' wordt verstuurd…';
        const path = ctx.owner + '/' + nieuwId() + '.jpg';
        attempted.push(path);
        const response = await metLimiet(client.storage.from('boekfotos').upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
        if (response.error) throw response.error;
        payload.fotos.push(path);
      }
      assertCurrent(ctx);
      hint.textContent = 'Je boek wordt geplaatst…';
      insertStarted = true;
      const response = await metLimiet(client.from('boeken').insert(payload));
      if (response.error) throw response.error;
      inserted = true;
      if (!current(ctx)) return;
      await placementDone();
    } catch (failure) {
      // Een verloren antwoord bewijst niet dat de INSERT mislukte. Controleer het vaste id eerst.
      if (insertStarted && !inserted) {
        try {
          if (await metLimiet(placementExists(ctx, payload.id), 20000)) {
            inserted = true;
            await placementDone();
            return;
          }
          // Na een time-out kan de plaatsing nog onderweg zijn: foto's dan niet wissen, eerst later controleren.
          if (failure?.message === 'timeout') throw failure;
        } catch {
          if (current(ctx)) {
            pendingPlacement = { id: payload.id, paths: [...attempted] };
            showResult(formResult, 'We weten nog niet of je boek is geplaatst. Controleer de plaatsing voordat je opnieuw probeert. Je foto’s blijven voorlopig bewaard.', true);
          }
          return;
        }
      }
      let cleanupFailed = false;
      // Wacht elke upload af en ruim ook eerdere uploads op als een volgende mislukt.
      if (!inserted && attempted.length) {
        try {
          const cleanup = await metLimiet(client.storage.from('boekfotos').remove(attempted), 20000);
          cleanupFailed = Boolean(cleanup.error);
        } catch { cleanupFailed = true; }
      }
      if (current(ctx)) {
        const message = failure.message === 'photo_large' ? 'Een foto blijft groter dan 1 MB. Kies een kleinere foto.' : failure.message === 'photo_invalid' || failure.name === 'InvalidStateError' ? 'Een foto kon niet worden geopend. Kies een andere foto.' : 'Plaatsen is niet gelukt. Controleer je verbinding en probeer opnieuw.';
        showResult(formResult, message + (cleanupFailed ? ' De geüploade foto’s konden nog niet worden opgeruimd.' : ''), true);
      }
    } finally {
      // Ook het tijdelijke verzoekobject houdt het nummer niet vast.
      payload.whatsapp = '';
      if (current(ctx)) {
        placing = false;
        fields.disabled = Boolean(pendingPlacement);
        updateForm();
      }
    }
  });

  Object.entries({ '1ba': '1ste bachelor', '2ba': '2de bachelor', '3ba': '3de bachelor' }).forEach(([id, name]) => {
    const group = element('optgroup');
    group.label = name;
    subjects.filter(subject => subject.jaar === id).forEach(subject => {
      const option = element('option', '', subject.naam);
      option.value = subject.id;
      group.append(option);
    });
    byId('boek-vak').append(group);
  });
  const other = element('option', '', 'Ander vak');
  other.value = 'ander';
  byId('boek-vak').append(other);
  document.querySelectorAll('.boeken-filter').forEach(filter => filter.addEventListener('click', () => {
    year = filter.dataset.jaar;
    document.querySelectorAll('.boeken-filter').forEach(node => node.setAttribute('aria-pressed', String(node === filter)));
    render(true);
  }));
  let zoekTimer = 0;
  search.addEventListener('input', () => {
    window.clearTimeout(zoekTimer);
    zoekTimer = window.setTimeout(() => render(true), 150);
  });
  retry.addEventListener('click', load);

  const applyUser = value => {
    const next = value && uuidPattern.test(value.id) ? value : null;
    // Zelfde account, maar misschien een nieuwe naam (bijvoorbeeld na Google): alleen de naam bijwerken.
    if (next?.id === user?.id && (next || !content.hidden)) { if (next) { user = next; vulNaam(); } return; }
    generation++;
    request++;
    window.clearTimeout(expiryTimer);
    rows.forEach(row => { row.whatsapp = ''; });
    rows = [];
    signed.clear();
    mutations.clear();
    user = next;
    loaded = false;
    placing = false;
    pendingPlacement = null;
    form.reset();
    fields.disabled = false;
    showResult(formResult, '');
    list.replaceChildren();
    ownList.replaceChildren();
    listStatus.textContent = '';
    ownStatus.textContent = '';
    empty.hidden = true;
    content.hidden = !user;
    access.hidden = Boolean(user);
    accessText.textContent = 'Log in om boeken te bekijken of er een te plaatsen.';
    login.hidden = false;
    vulNaam();
    updateForm();
    if (user) load();
    // Via de psy-link (psy/boeken): meteen naar het formulier om je boek te plaatsen.
    if (user && window.location.hash === '#boek-toevoegen') window.requestAnimationFrame(() => byId('boek-toevoegen')?.scrollIntoView({ block: 'start' }));
  };
  window.addEventListener('bes:auth', event => {
    authRevision++;
    applyUser(suspended || event.detail?.uitloggen ? null : event.detail?.user);
  });
  window.addEventListener('pagehide', () => {
    suspended = true;
    authRevision++;
    applyUser(null);
  });
  // Terug naar een tab die lang open stond: de boeken opnieuw ophalen, zodat net verkochte boeken kloppen.
  // Niet als je net iets aan het typen bent in een paneel.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !user || !loaded || Date.now() - geladenOp < 120000) return;
    if (document.querySelector('#boeken-lijst .boeken-paneel:not([hidden]), #mijn-boeken-lijst .boeken-paneel:not([hidden])') || placing || mutations.size) return;
    load();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) { suspended = false; initialize(); }
  });
  async function initialize() {
    const revision = authRevision;
    try {
      if (!auth || !client) throw new Error('unavailable');
      await auth.gereed;
      const initial = await auth.gebruiker();
      if (!suspended && revision === authRevision) applyUser(initial);
    } catch {
      if (revision === authRevision) applyUser(null);
    }
  }
  updateForm();
  initialize();
})();
