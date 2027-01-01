(() => {
  'use strict';

  const BES = window.BES = window.BES || {};
  // Waar vak.js staat: zo vindt de pagina klaarmeter.js, los van de map van het vak.
  const scriptBron = document.currentScript?.src || window.location.href;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Na een echte klik zacht naar de volgende stap scrollen; niet bij verminderde beweging en niet als het doel al in beeld staat.
  // Schuift het doel nog open (BES.toon), geef dan `wacht` mee (ms): pas na de beweging is de hoogte bekend.
  const scrollNaar = (element, wacht = 0) => {
    if (!element || reducedMotion.matches) return;
    if (wacht) { window.setTimeout(() => scrollNaar(element), wacht); return; }
    const rect = element.getBoundingClientRect();
    const boven = 88;
    if (rect.top >= boven && rect.bottom <= window.innerHeight) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const years = { '1ba': '1ste bachelor', '2ba': '2de bachelor', '3ba': '3de bachelor' };
  const fades = new Set();
  const create = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const countText = amount => `${amount} ${amount === 1 ? 'vraag' : 'vragen'}`;
  const timestamp = value => Number.isFinite(Date.parse(value)) ? Date.parse(value) : 0;
  const integer = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  // Een antwoord als "geen van bovenstaande" klopt alleen onderaan: dat blijft na het schudden dus het laatste.
  // Zelfde regel in duel-start.js en duel-podium.js.
  const HOORT_ONDERAAN = /^(al(le|les)?|geen|niets)\b.{0,20}\bbovenstaande\b|^(all|none) of (the above|these)\b|^geen van deze opties\b/i;
  const schudOpties = (lijst, tekstVan) => {
    const geschud = shuffle(lijst);
    const onderaan = item => HOORT_ONDERAAN.test(tekstVan(item).trim());
    return [...geschud.filter(item => !onderaan(item)), ...geschud.filter(onderaan)];
  };

  function fade(element) {
    element.getAnimations?.().forEach(animation => animation.cancel());
    element.hidden = false;
    if (reducedMotion.matches || !element.animate) return;
    const easing = window.getComputedStyle(element).getPropertyValue('--ease').trim();
    const animation = element.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 200, easing });
    fades.add(animation);
    animation.finished.catch(() => {}).finally(() => fades.delete(animation));
  }

  reducedMotion.addEventListener?.('change', () => {
    if (reducedMotion.matches) fades.forEach(animation => animation.finish());
  });

  // Blokken die verschijnen of verdwijnen schuiven open of dicht met de gedeelde BES.toon en BES.verberg (app.js), zodat de pagina niet springt.
  // Moet een blok weer open terwijl het nog dichtschuift, dan schuift BES.toon het vanaf die plek weer open.
  function toonBlok(element) {
    if (BES.toon) BES.toon(element);
    else element.hidden = false;
  }

  function verbergBlok(element, klaar) {
    if (!BES.verberg) { element.hidden = true; klaar?.(); return; }
    BES.verberg(element, klaar);
  }

  const zetBlok = (element, open, klaar) => (open ? toonBlok(element) : verbergBlok(element, klaar));

  function checkmark() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 64 64');
    svg.setAttribute('class', 'vinkje vinkje-klein');
    svg.setAttribute('aria-hidden', 'true');
    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', '32');
    circle.setAttribute('cy', '32');
    circle.setAttribute('r', '30');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M20 33 l9 9 l17 -18');
    svg.append(circle, path);
    return svg;
  }

  // Een bestaande balk bijwerken (en niet opnieuw maken) laat de breedte en de kleur vloeiend meelopen.
  function setProgress(bar, good, total) {
    const percentage = total ? Math.min(100, good / total * 100) : 0;
    bar.classList.toggle('is-afgerond', total > 0 && good === total);
    bar.setAttribute('aria-valuemax', String(total || 1));
    bar.setAttribute('aria-valuenow', String(good));
    bar.firstElementChild.style.width = `${percentage}%`;
  }

  function progressBar(good, total) {
    const bar = create('span', 'voortgang-balk');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', 'Goed beantwoord');
    bar.setAttribute('aria-valuemin', '0');
    bar.append(create('span'));
    setProgress(bar, good, total);
    return bar;
  }

  function readData(raw) {
    if (!raw || typeof raw.id !== 'string' || !/^[a-z0-9_-]+$/i.test(raw.id) || !years[raw.jaar] || typeof raw.naam !== 'string' || !raw.naam.trim() || !Array.isArray(raw.hoofdstukken) || !Array.isArray(raw.vragen)) return null;
    const chapters = new Set();
    for (const chapter of raw.hoofdstukken) {
      if (!chapter || typeof chapter.id !== 'string' || !chapter.id || chapters.has(chapter.id) || typeof chapter.naam !== 'string' || !chapter.naam.trim()) return null;
      chapters.add(chapter.id);
    }
    const invalidQuestion = question => {
      if (!question || !chapters.has(question.h) || typeof question.q !== 'string' || !question.q.trim() || typeof question.u !== 'string' || !Array.isArray(question.o)) return true;
      const multiple = Array.isArray(question.a);
      const answers = multiple ? question.a : [question.a];
      return question.o.length < 2 || question.o.length > (multiple ? 10 : 5) || question.o.some(option => typeof option !== 'string' || !option.trim()) || new Set(question.o.map(option => option.trim())).size !== question.o.length || !answers.length || new Set(answers).size !== answers.length || answers.some(index => !Number.isInteger(index) || index < 0 || index >= question.o.length) || (question.kies !== undefined && question.kies !== 'fout');
    };
    if (raw.vragen.some(invalidQuestion)) return null;
    const hardQuestions = Array.isArray(raw.hardVragen) && !raw.hardVragen.some(invalidQuestion) ? raw.hardVragen : [];
    // Hard mode-vragen staan in Supabase (supabase/hard-vragen.sql); data.js heeft alleen hardPerHoofdstuk.
    // Tot ze voor het ingelogde account geladen zijn, staan er plaatshouders per hoofdstuk, zodat keuzes en aantallen kloppen.
    const placeholders = !hardQuestions.length && raw.hardPerHoofdstuk && typeof raw.hardPerHoofdstuk === 'object'
      ? Object.entries(raw.hardPerHoofdstuk)
        .filter(([chapter, count]) => chapters.has(chapter) && Number.isInteger(count) && count > 0 && count <= 500)
        .flatMap(([chapter, count]) => Array.from({ length: count }, () => ({ h: chapter, q: '', o: [], a: 0, u: '', plaatshouder: true })))
      : [];
    return {
      ...raw,
      vraagOngeldig: invalidQuestion,
      vragen: raw.vragen.map((question, id) => ({ ...question, id })),
      hardVragen: (hardQuestions.length ? hardQuestions : placeholders).map((question, id) => ({ ...question, id: `hard:${id}` })),
      hacks: (Array.isArray(raw.hacks) ? raw.hacks : []).filter(item => item && (item.h === 'algemeen' || chapters.has(item.h)) && typeof item.t === 'string'),
      theorie: (Array.isArray(raw.theorie) ? raw.theorie : []).filter(item => item && (item.h === 'algemeen' || chapters.has(item.h)) && typeof item.kop === 'string' && Array.isArray(item.items) && item.items.every(point => typeof point === 'string'))
    };
  }

  function initialize() {
    const byId = id => document.getElementById(id);
    const data = readData(window.BES_VAK);
    if (!data) {
      // Terug werkt ook zonder bruikbare vakdata: naar het jaar als dat bekend is, anders naar de hub.
      const jaar = window.BES_VAK?.jaar;
      const eigen = window.BES_VAK?.terug;
      const terug = typeof eigen === 'string' && /^jaar-[a-z0-9]+.html$/.test(eigen) ? `../../${eigen}` : Object.keys(years).includes(jaar) ? `../../jaar-${jaar}.html` : '../../hub.html';
      byId('vak-terug').dataset.terug = terug;
      byId('vak-terug').href = terug;
      byId('vak-fout').textContent = 'Dit vak kan niet worden geladen. Ga terug naar het jaar en probeer later opnieuw.';
      byId('vak-fout').hidden = false;
      byId('vak-tabs').hidden = true;
      byId('paneel-oefenen').hidden = true;
      return;
    }

    const hasLevels = Boolean(document.querySelector('main.vak-pagina[data-niveaus]'));
    const showLevelStep = hasLevels && data.hardVragen.length > 0;
    const levels = hasLevels ? ['normaal', 'hard'] : ['normaal'];
    const levelLabel = value => value === 'hard' ? 'Hard mode' : 'Normaal';
    const modeLabel = value => value === 'simulatie' ? 'Examensimulatie' : 'Examen Training';
    const courseKey = value => value === 'hard' ? `${data.id}__hard` : data.id;
    const questionsFor = value => value === 'hard' && hasLevels ? data.hardVragen : data.vragen;
    const countsFor = value => Object.fromEntries(data.hoofdstukken.map(chapter => [chapter.id, questionsFor(value).filter(question => question.h === chapter.id).length]));
    const selections = new Map(levels.map(value => [value, new Set(questionsFor(value).map(question => question.h))]));
    const banks = new Map(levels.map(value => [value, new Map()]));
    let level = 'normaal';
    let counts = countsFor(level);
    const chapterNames = Object.fromEntries(data.hoofdstukken.map(chapter => [chapter.id, chapter.naam]));
    let selected = selections.get(level);
    // Comit-onderdelen die bij Plus horen (assets/plan.js).
    let plusOk = false;
    // Foutenlijst (supabase/fouten.sql): open fouten van dit vak, als sleutels. ?fouten=1 begint meteen met oefenen.
    let openFouten = new Set();
    let foutenUitUrl = new URLSearchParams(window.location.search).get('fouten') === '1';
    // Plan van het account: 'free' of 'plus' (een oud 'pro' telt als 'plus'). Zolang het niet bekend is, geldt Free maar nog zonder simulatielimiet.
    const planVan = plan => plan && (plan.plan === 'plus' || plan.plan === 'pro') ? 'plus' : 'free';
    let accountPlan = 'free';
    let planBekend = false;
    // Free: twee examensimulaties per dag per vak (beslist 04-10-2026). Teller van vandaag voor dit account (tabel sessies plus dit toestel).
    const FREE_SIMULATIES_PER_DAG = 5;
    let simTeller = { dag: '', eigenaar: null, aantal: 0 };
    let context = null;
    let authGeneration = 0;
    let mode = 'training';
    let session = null;
    let screen = 'keuzes';
    let currentTab = 'paneel-oefenen';
    let chapterFromUrl = new URL(window.location.href).searchParams.get('hoofdstuk');
    // Vanaf de kaart Ga verder op de startpagina: ?verder=1 begint meteen dezelfde soort ronde als de vorige keer.
    let verderUitUrl = new URL(window.location.href).searchParams.get('verder') === '1';
    const gaVerderSleutel = () => `bes_ga_verder_${context?.owner || 'gast'}`;
    let lastRun = null;
    let loggedSyncError = false;
    let lastSyncSent = 0;
    let timed = false;
    let secondsPerQuestion = 75;
    let clockTimer = 0;
    const choiceHint = create('p', 'vak-hint vraag-keuze-hint');
    choiceHint.id = 'vraag-keuze-hint';
    choiceHint.hidden = true;
    byId('opties').before(choiceHint);
    const checkAnswer = create('button', 'knop', 'Controleer →');
    checkAnswer.id = 'controleer-antwoord';
    checkAnswer.type = 'button';
    checkAnswer.hidden = true;
    byId('volgende-vraag').before(checkAnswer);
    // Naast "Vraag 4 van 10": hoeveel vragen er nog komen en hoeveel er goed waren.
    const tellerRij = create('div', 'teller-rij');
    byId('vraag-teller').before(tellerRij);
    const nogTeller = create('span', 'teller-nog');
    tellerRij.append(byId('vraag-teller'), nogTeller);
    // De uitleg wordt voorgelezen via een live-region die altijd in de pagina staat; een blok dat pas bij het tonen verschijnt, wordt vaak niet aangekondigd.
    // De kaart zelf is geen live-region meer, zodat de gedeelde melding-animatie (app.js) hem niet laat knipperen bij elke tekstwissel.
    const uitlegLive = create('p', 'vak-sr-only');
    uitlegLive.id = 'uitleg-live';
    uitlegLive.setAttribute('role', 'status');
    uitlegLive.setAttribute('aria-live', 'polite');
    uitlegLive.setAttribute('aria-atomic', 'true');
    byId('uitleg').before(uitlegLive);
    byId('uitleg').removeAttribute('role');
    byId('uitleg').removeAttribute('aria-live');

    // Een melding blijft bij de vraag: de lopende oefening en gekozen antwoorden blijven staan.
    const reportDialog = create('dialog', 'vraag-melding');
    reportDialog.setAttribute('aria-labelledby', 'vraag-melding-kop');
    const reportForm = create('form');
    reportForm.noValidate = true;
    const reportHeading = create('h2', '', 'Meld een fout');
    reportHeading.id = 'vraag-melding-kop';
    const reportContext = create('p', 'vraag-melding-context');
    const reportQuestion = create('p', 'vraag-melding-vraag');
    // De vraag scrolt als hij lang is; met tabindex kan dat ook met het toetsenbord.
    reportQuestion.tabIndex = 0;
    reportQuestion.setAttribute('role', 'group');
    reportQuestion.setAttribute('aria-label', 'De vraag');
    const reportHint = create('p', 'vak-hint');
    const reportLabel = create('label', '', 'Wat klopt er niet?');
    reportLabel.htmlFor = 'vraag-melding-tekst';
    const reportText = create('textarea', 'auth-input');
    reportText.id = 'vraag-melding-tekst';
    reportText.rows = 4;
    reportText.setAttribute('aria-describedby', 'vraag-melding-teller vraag-melding-fout');
    const reportCounter = create('p', 'vak-hint');
    reportCounter.id = 'vraag-melding-teller';
    const reportError = create('p', 'auth-error');
    reportError.id = 'vraag-melding-fout';
    reportError.setAttribute('role', 'alert');
    const reportSuccess = create('p', 'vraag-melding-gelukt');
    reportSuccess.setAttribute('role', 'status');
    const reportActions = create('div', 'vak-knoppen');
    const reportClose = create('button', 'knop-secundair', 'Annuleren');
    reportClose.type = 'button';
    const reportSubmit = create('button', 'knop', 'Versturen →');
    reportSubmit.type = 'submit';
    reportActions.append(reportClose, reportSubmit);
    reportForm.append(reportHeading, reportContext, reportQuestion, reportHint, reportLabel, reportText, reportCounter, reportError, reportSuccess, reportActions);
    reportDialog.append(reportForm);
    document.body.append(reportDialog);
    let report = null;
    let reportSource = null;

    const updateReportCounter = () => { reportCounter.textContent = `${reportText.value.length} / ${reportText.maxLength}`; };
    const reportFailure = message => {
      reportError.textContent = message;
      reportError.hidden = !message;
    };
    function openReport(question, runLevel, runMode, source) {
      if (!context.owner || reportDialog.open) return;
      const number = Number(String(question.id).replace('hard:', '')) + 1;
      const label = `${levelLabel(runLevel)} · ${chapterNames[question.h]}`;
      // Het bronnummer en de sleutel blijven gelijk wanneer vragen en opties geschud worden.
      const prefix = `${data.naam.slice(0, 150)}\n${label.slice(0, 200)}\n${modeLabel(runMode)} · Bronvraag ${number} · ${vraagSleutel(question)}\nVraag: ${question.q.slice(0, 600)}\n\nMelding: `;
      report = { owner: context.owner, prefix, busy: false };
      reportSource = source;
      reportContext.textContent = label;
      reportQuestion.textContent = question.q;
      reportHint.textContent = screen === 'oefenen' && session?.durationMs
        ? 'Je oefening blijft open. De klok loopt door terwijl je een fout meldt.'
        : 'Vak, niveau en vraag worden automatisch meegestuurd.';
      reportText.value = '';
      reportText.maxLength = 2000 - prefix.length;
      reportText.readOnly = false;
      reportText.style.minHeight = '';
      reportText.removeAttribute('aria-invalid');
      [reportLabel, reportText, reportCounter, reportSubmit].forEach(element => { element.hidden = false; });
      reportSubmit.disabled = false;
      reportSubmit.textContent = 'Versturen →';
      reportClose.textContent = 'Annuleren';
      reportSuccess.hidden = true;
      reportSuccess.textContent = '';
      reportForm.removeAttribute('aria-busy');
      reportFailure('');
      updateReportCounter();
      reportDialog.showModal();
      reportText.focus();
    }
    function reportButton(question, runLevel, runMode) {
      const button = create('button', 'vak-tekstknop vraag-melden', 'Meld een fout');
      button.type = 'button';
      button.addEventListener('click', () => openReport(question, runLevel, runMode, button));
      return button;
    }
    const currentReportButton = create('button', 'vak-tekstknop vraag-melden', 'Meld een fout');
    currentReportButton.type = 'button';
    currentReportButton.id = 'vraag-melden';
    currentReportButton.addEventListener('click', () => {
      if (!session || screen !== 'oefenen' || timeExpired()) return;
      openReport(session.questions[session.index].question, session.level, session.mode, currentReportButton);
    });
    byId('volgende-vraag').parentElement.prepend(currentReportButton);
    reportClose.addEventListener('click', () => BES.sluitDialoog(reportDialog));
    reportDialog.addEventListener('cancel', event => { event.preventDefault(); BES.sluitDialoog(reportDialog); });
    reportDialog.addEventListener('close', () => {
      if (reportDialog.open) return;
      report = null;
      const target = reportSource?.isConnected && reportSource.getClientRects().length
        ? reportSource : byId(screen === 'einde' ? 'score-kop' : 'start-oefening');
      target.focus({ preventScroll: true });
    });
    reportText.addEventListener('input', () => {
      updateReportCounter();
      reportText.removeAttribute('aria-invalid');
      reportFailure('');
    });
    reportForm.addEventListener('submit', async event => {
      event.preventDefault();
      const active = report;
      if (!active || active.busy) return;
      const message = reportText.value.trim();
      if (message.length < 5 || message.length > reportText.maxLength) {
        reportFailure(message.length < 5 ? 'Schrijf kort wat er niet klopt, minstens 5 tekens.' : 'Maak je melding iets korter.');
        reportText.setAttribute('aria-invalid', 'true');
        reportText.focus();
        return;
      }
      active.busy = true;
      reportSubmit.disabled = true;
      reportText.readOnly = true;
      reportSubmit.textContent = 'Even geduld…';
      reportClose.textContent = 'Sluiten';
      reportForm.setAttribute('aria-busy', 'true');
      reportFailure('');
      try {
        const user = await BES.auth?.gebruiker?.();
        if (report !== active || !reportDialog.open) return;
        if (!user || user.id !== active.owner || context.owner !== active.owner || !BES.auth?.client) throw new Error('Geen account');
        const { error } = await BES.auth.client.from('feedback').insert({
          user_id: user.id,
          naam: BES.auth.naamGegevens?.(user)?.volledig || user.user_metadata?.naam || null,
          email: user.email || null,
          soort: 'fout', vak: data.id,
          tekst: active.prefix + message,
          pagina: window.location.pathname
        });
        if (error) throw error;
        if (report !== active || !reportDialog.open) return;
        // Label, tekstvak en teller schuiven dicht terwijl het bericht opent; het tekstvak heeft een minimumhoogte die eerst weg moet.
        reportText.style.minHeight = '0';
        [reportLabel, reportText, reportCounter].forEach(element => verbergBlok(element));
        reportSubmit.hidden = true;
        reportSuccess.textContent = 'Bedankt! Je melding is verstuurd.';
        toonBlok(reportSuccess);
        reportClose.textContent = screen === 'oefenen' ? 'Verder oefenen' : 'Sluiten';
        reportClose.focus();
      } catch {
        if (report === active && reportDialog.open) reportFailure('Versturen is niet gelukt. Je tekst blijft staan. Probeer het opnieuw.');
      } finally {
        active.busy = false;
        if (report === active) {
          reportSubmit.disabled = false;
          reportText.readOnly = false;
          reportSubmit.textContent = 'Versturen →';
          if (reportSuccess.hidden) reportClose.textContent = 'Annuleren';
          reportForm.removeAttribute('aria-busy');
        }
      }
    });

    const steps = ['modus', ...(showLevelStep ? ['niveau'] : []), 'tijd', 'hoofdstukken'];
    steps.forEach((name, index) => {
      byId(`stap-${name}`).querySelector('.keuze-stap').textContent = `Stap ${index + 1}`;
    });

    // Hoeveel vragen in een training: 10, 20 of alles. De keuze blijft op dit toestel bewaard.
    const rondes = [10, 20];
    let ronde = 0;
    try { ronde = Number(window.localStorage.getItem('bes_ronde')) || 0; } catch {}
    if (!rondes.includes(ronde)) ronde = 0;
    const rondeStap = create('section', 'sectie oefen-stap');
    rondeStap.id = 'stap-ronde';
    rondeStap.setAttribute('aria-labelledby', 'ronde-kop');
    const rondeKop = create('h2', 'sectie-kop', 'Hoeveel vragen wil je?');
    rondeKop.id = 'ronde-kop';
    const rondeKeuzes = create('div', 'niveau-keuzes');
    rondeKeuzes.id = 'ronde-keuzes';
    rondeKeuzes.setAttribute('role', 'radiogroup');
    rondeKeuzes.setAttribute('aria-labelledby', 'ronde-kop');
    const rondeKnoppen = [...rondes, 0].map(aantal => {
      const knop = create('button', 'niveau-keuze', aantal ? String(aantal) : 'Alles');
      knop.type = 'button';
      knop.setAttribute('role', 'radio');
      knop.dataset.ronde = String(aantal);
      knop.addEventListener('click', () => kiesRonde(aantal));
      rondeKeuzes.append(knop);
      return knop;
    });
    const rondeHint = create('p', 'vak-hint');
    rondeHint.id = 'ronde-hint';
    rondeKeuzes.setAttribute('aria-describedby', 'ronde-hint');
    rondeStap.append(create('p', 'keuze-stap', `Stap ${steps.length + 1}`), rondeKop, rondeKeuzes, rondeHint);
    byId('stap-start').before(rondeStap);
    function toonRonde() {
      rondeKnoppen.forEach(knop => {
        const actief = Number(knop.dataset.ronde) === ronde;
        knop.setAttribute('aria-checked', String(actief));
        knop.tabIndex = actief ? 0 : -1;
      });
    }
    function setRonde(aantal) {
      ronde = aantal;
      toonRonde();
      updateStart();
    }
    function kiesRonde(aantal) {
      setRonde(aantal);
      try { window.localStorage.setItem('bes_ronde', String(aantal)); } catch {}
    }
    toonRonde();
    rondeKeuzes.addEventListener('keydown', event => {
      const nu = rondeKnoppen.indexOf(document.activeElement);
      if (nu < 0 || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const stap = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? rondeKnoppen.length - 1 : (nu + stap + rondeKnoppen.length) % rondeKnoppen.length;
      kiesRonde(Number(rondeKnoppen[index].dataset.ronde));
      rondeKnoppen[index].focus({ preventScroll: true });
    });

    // Telefoon: Start staat vast onderaan in beeld tot de echte startkaart zichtbaar is.
    const startBalk = create('div', 'start-balk');
    const startBalkTekst = create('span', 'start-balk-tekst');
    const startBalkKnop = create('button', 'knop', 'Start →');
    startBalkKnop.type = 'button';
    startBalkKnop.addEventListener('click', () => byId('start-oefening').click());
    startBalk.append(startBalkTekst, startBalkKnop);
    byId('stap-start').before(startBalk);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        const weg = entry.isIntersecting || entry.boundingClientRect.top < 0;
        startBalk.classList.toggle('is-weg', weg);
        startBalk.inert = weg;
      }).observe(byId('stap-start'));
    } else startBalk.hidden = true;

    function revealStep(name, scroll = true) {
      const step = byId(`stap-${name}`);
      if (step.hidden) {
        step.hidden = false;
        if (!reducedMotion.matches) {
          step.classList.add('is-nieuw');
          step.addEventListener('animationend', () => step.classList.remove('is-nieuw'), { once: true });
        }
      }
      if (scroll) scrollNaar(step);
    }

    function chooseMode(value) {
      // Free met de simulaties van vandaag al gedaan: rustige melding, Training blijft gekozen.
      if (value === 'simulatie' && simulatieOp()) { toonSimSlot(true); return; }
      if (byId('sim-slot')) verbergBlok(byId('sim-slot'));
      setMode(value);
      revealStep(showLevelStep ? 'niveau' : 'tijd');
    }

    // Free: twee examensimulaties per dag per vak; Plus onbeperkt, Training altijd.
    const vandaag = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
    const eigenaarNu = () => context?.owner ?? null;
    const simVandaag = () => simTeller.dag === vandaag() && simTeller.eigenaar === eigenaarNu() ? simTeller.aantal : 0;
    const simulatieOp = () => planBekend && accountPlan === 'free' && simVandaag() >= FREE_SIMULATIES_PER_DAG;

    // popup: true als de bezoeker zelf een simulatie wilde starten; dan komt ook de pop-up Kies je plan (app.js).
    function toonSimSlot(popup = false) {
      let melding = byId('sim-slot');
      if (!melding) {
        melding = create('p', 'vak-hint plus-slot sim-slot');
        melding.id = 'sim-slot';
        melding.setAttribute('role', 'status');
        melding.hidden = true;
        byId('modus-keuzes').after(melding);
      }
      const reden = `Je ${FREE_SIMULATIES_PER_DAG} simulaties van vandaag voor dit vak heb je gedaan. Met Plus oefen je onbeperkt.`;
      const link = create('a', '', 'oefen onbeperkt met Plus');
      link.href = '../../abonnement.html';
      link.dataset.kiesPlan = 'plus';
      link.dataset.reden = reden;
      melding.replaceChildren(`Je ${FREE_SIMULATIES_PER_DAG} simulaties van vandaag voor dit vak heb je gedaan. Morgen kan je weer, of `, link, '.');
      toonBlok(melding);
      if (popup) BES.kiesPlan?.({ nodig: 'plus', reden });
      return melding;
    }

    // Het kaartje Examensimulatie zegt vooraf hoe het zit voor Free; de melding verdwijnt zodra het weer mag.
    function markeerSimulatie() {
      const detail = byId('modus-keuzes')?.querySelector('[data-modus="simulatie"] .modus-detail');
      if (detail) {
        if (detail.dataset.origineel === undefined) detail.dataset.origineel = detail.textContent;
        const free = planBekend && accountPlan === 'free';
        detail.textContent = simulatieOp() ? 'Vandaag gedaan, morgen weer' : free ? `${detail.dataset.origineel}, ${FREE_SIMULATIES_PER_DAG} keer per dag` : detail.dataset.origineel;
      }
      if (!simulatieOp() && byId('sim-slot')) verbergBlok(byId('sim-slot'));
    }

    // Terug bij de keuzes met Simulatie gekozen terwijl het vandaag niet meer mag: terug naar Training, met de melding erbij.
    function controleerSimulatie() {
      markeerSimulatie();
      if (screen !== 'keuzes' || mode !== 'simulatie' || !simulatieOp()) return;
      setMode('training');
      toonSimSlot();
    }

    async function laadSimTeller() {
      const owner = eigenaarNu();
      const dag = vandaag();
      let aantal = 0;
      try {
        const lokaal = JSON.parse(window.localStorage.getItem(`bes_simulaties_${data.id}`));
        if (lokaal && lokaal.dag === dag && lokaal.eigenaar === owner) aantal = integer(lokaal.aantal);
      } catch {}
      // Wat dit toestel al weet, geldt meteen; de telling uit sessies komt er daarna bij.
      if (aantal > simVandaag()) {
        simTeller = { dag, eigenaar: owner, aantal };
        controleerSimulatie();
      }
      const client = BES.auth?.client;
      if (owner && client && accountPlan === 'free') {
        const middernacht = new Date();
        middernacht.setHours(0, 0, 0, 0);
        try {
          const { count, error } = await client.from('sessies').select('id', { count: 'exact', head: true })
            .eq('user_id', owner).eq('vak', data.id).eq('modus', 'simulatie').gte('gemaakt_op', middernacht.toISOString());
          if (!error && Number.isSafeInteger(count)) aantal = Math.max(aantal, count);
        } catch {}
      }
      if (eigenaarNu() !== owner || vandaag() !== dag) return;
      simTeller = { dag, eigenaar: owner, aantal: Math.max(aantal, simVandaag()) };
      controleerSimulatie();
    }

    // Na een afgeronde simulatie: meteen meetellen, ook als de rij in sessies nog onderweg is.
    function telSimulatie() {
      simTeller = { dag: vandaag(), eigenaar: eigenaarNu(), aantal: simVandaag() + 1 };
      try { window.localStorage.setItem(`bes_simulaties_${data.id}`, JSON.stringify(simTeller)); } catch {}
      markeerSimulatie();
    }

    function planToepassen(plan) {
      // Er is geen abonnement meer: iedereen krijgt wat Plus had, dus geen simulatielimiet en alle hulp van Comit.
      accountPlan = 'plus';
      plusOk = true;
      planBekend = Boolean(plan);
      markeerSimulatie();
    }

    // Hard mode-vragen uit Supabase voor elk ingelogd account. Elke plaatshouder krijgt de
    // vraag van hetzelfde hoofdstuk op dezelfde plek, zodat lijsten die al gemaakt zijn meteen de echte vragen tonen.
    let hardBelofte = null;
    const hardGeladen = () => !data.hardVragen.some(question => question.plaatshouder);
    function laadHardVragen() {
      const client = BES.auth?.client;
      if (!context?.authReady || !context.owner || !client) return Promise.resolve(false);
      if (hardGeladen()) return Promise.resolve(true);
      if (hardBelofte) return hardBelofte;
      hardBelofte = Promise.resolve(client.rpc('hard_vragen_voor', { p_vak: data.id })).then(({ data: lijst, error }) => {
        if (error || !Array.isArray(lijst)) return false;
        // Eén kapotte vraag mag niet heel Hard mode tegenhouden: die vraag valt weg, de rest werkt gewoon.
        const perHoofdstuk = new Map();
        lijst.filter(question => !data.vraagOngeldig(question)).forEach(question => {
          if (!perHoofdstuk.has(question.h)) perHoofdstuk.set(question.h, []);
          perHoofdstuk.get(question.h).push(question);
        });
        data.hardVragen.forEach(plek => {
          const echt = plek.plaatshouder && perHoofdstuk.get(plek.h)?.shift();
          if (!echt) return;
          delete plek.plaatshouder;
          Object.assign(plek, echt, { id: plek.id });
        });
        toonFoutenKnop();
        return hardGeladen();
      }, () => false).then(gelukt => {
        if (!gelukt) hardBelofte = null;
        return gelukt;
      });
      return hardBelofte;
    }

    // Korte vaste hash van een tekst (FNV-1a), als 8 hextekens.
    function tekstHash(tekst) {
      let hash = 0x811c9dc5;
      for (const teken of tekst) { hash ^= teken.codePointAt(0); hash = Math.imul(hash, 0x01000193) >>> 0; }
      return hash.toString(16).padStart(8, '0');
    }

    // Korte vaste sleutel per vraag: hash van de vraagtekst, met h: voor Hard mode en n: voor Normaal.
    // Is een vraagtekst later verbeterd, dan houdt question.sleutel de hash van de oude tekst vast, zodat foutenlijsten blijven kloppen.
    function vraagSleutel(question) {
      return (String(question.id).startsWith('hard:') ? 'h:' : 'n:') + (question.sleutel || tekstHash(question.q));
    }

    const foutVragen = () => questionsFor(level).filter(question => openFouten.has(vraagSleutel(question)));

    function toonFoutenKnop() {
      const vragen = foutVragen();
      let blok = byId('fouten-blok');
      if (!vragen.length) { if (blok) verbergBlok(blok); return; }
      if (!blok) {
        blok = create('div', 'kaart fouten-blok');
        blok.id = 'fouten-blok';
        blok.hidden = true;
        const tekst = create('div', 'fouten-tekst');
        tekst.append(create('p', 'kaart-titel', 'Je foutenlijst'), create('p', 'kaart-sub'));
        const knop = create('button', 'knop-secundair', 'Oefen je fouten');
        knop.type = 'button';
        knop.addEventListener('click', () => {
          const lijst = foutVragen();
          if (!lijst.length) return;
          setMode('training');
          start(shuffle(lijst), 'training', level, 0);
        });
        blok.append(tekst, knop);
        // Onder de Klaar-meter als die er staat, anders bovenaan de keuzes.
        if (byId('klaar-meter')) byId('klaar-meter').after(blok);
        else byId('vak-instellingen').prepend(blok);
      }
      blok.querySelector('.kaart-sub').textContent = `${countText(vragen.length)}${hasLevels ? ` in ${levelLabel(level)}` : ''} die je fout had en nog niet goed beantwoordde.`;
      toonBlok(blok);
    }

    async function laadFouten() {
      const client = BES.auth?.client;
      const plan = BES.plan ? await BES.plan() : null;
      planToepassen(plan);
      renderVoorJou();
      renderKlaarMeter();
      laadSimTeller();
      const owner = context?.owner;
      if (!owner || !client) { openFouten = new Set(); toonFoutenKnop(); return; }
      const { data: rijen, error } = await client.from('fouten').select('sleutel').eq('user_id', owner).eq('vak', data.id).eq('opgelost', false);
      if (error || context?.owner !== owner) return;
      openFouten = new Set((rijen || []).map(rij => rij.sleutel));
      toonFoutenKnop();
      if (foutenUitUrl && screen === 'keuzes') {
        foutenUitUrl = false;
        const url = new URL(window.location.href);
        url.searchParams.delete('fouten');
        window.history.replaceState(window.history.state, '', url);
        // Fouten in Hard mode herken je pas aan de echte vraagtekst.
        await laadHardVragen();
        if (screen !== 'keuzes' || context?.owner !== owner) return;
        if (!foutVragen().length && hasLevels && data.hardVragen.some(question => openFouten.has(vraagSleutel(question)))) setLevel(level === 'hard' ? 'normaal' : 'hard');
        const lijst = foutVragen();
        if (lijst.length) { setMode('training'); start(shuffle(lijst), 'training', level, 0); }
      }
    }

    // Na een ronde: foute antwoorden op de lijst, goede eraf. Voor elk account dat ingelogd is.
    function bewaarFouten(answers, correct) {
      const client = BES.auth?.client;
      if (!context.owner || !client) return;
      const fout = new Map();
      const goed = new Set();
      answers.forEach(entry => {
        const sleutel = vraagSleutel(entry.question);
        if (correct(entry)) goed.add(sleutel);
        else fout.set(sleutel, { s: sleutel, h: entry.question.h });
      });
      fout.forEach((_, sleutel) => goed.delete(sleutel));
      if (!fout.size && !goed.size) return;
      fout.forEach((_, sleutel) => openFouten.add(sleutel));
      goed.forEach(sleutel => openFouten.delete(sleutel));
      toonFoutenKnop();
      client.rpc('fouten_bijwerken', { p_vak: data.id, p_fout: [...fout.values()], p_goed: [...goed] }).then(() => {}, () => {});
    }

    function chooseLevel(value) {
      setLevel(value);
      revealStep('tijd');
    }

    function setTime(value, reveal = false) {
      timed = value === 'met';
      byId('tijd-keuzes').querySelectorAll('[data-tijd]').forEach(button => {
        const active = (button.dataset.tijd === 'met') === timed;
        button.setAttribute('aria-checked', String(active));
        button.tabIndex = active ? 0 : -1;
      });
      zetBlok(byId('tijd-instellingen'), timed);
      updateStart();
      if (reveal) {
        revealStep('hoofdstukken', false);
        revealStep('start', false);
        scrollNaar(timed ? byId('tijd-instellingen') : byId('stap-hoofdstukken'), timed ? 240 : 0);
      }
    }

    function stopClock() {
      window.clearInterval(clockTimer);
      clockTimer = 0;
    }

    function timeExpired() {
      if (!session || screen !== 'oefenen' || session.endedAt !== null || !session.durationMs) return false;
      if (Date.now() < session.startedAt + session.durationMs) return false;
      finish(true);
      return true;
    }

    function updateClock() {
      if (!session || screen !== 'oefenen' || session.endedAt !== null || !session.durationMs) return;
      if (timeExpired()) return;
      const seconds = Math.max(0, Math.ceil((session.startedAt + session.durationMs - Date.now()) / 1000));
      const clock = byId('tijdklok');
      const text = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
      if (clock.textContent !== text) clock.textContent = text;
      clock.classList.toggle('is-bijna-om', seconds <= 60);
      // Bij een sprong over beide grenzen meldt de klok alleen de meest dringende waarschuwing.
      const warnings = [300, 60].filter(limit => session.durationMs >= limit * 1000 && seconds <= limit && !session.warnings.has(limit));
      if (warnings.length) {
        warnings.forEach(limit => session.warnings.add(limit));
        byId('tijd-melding').textContent = warnings.includes(60) ? 'Nog 1 minuut' : 'Nog 5 minuten';
      }
    }

    function cleanProgress(raw) {
      const result = Object.create(null);
      data.hoofdstukken.forEach(chapter => {
        const record = raw?.[chapter.id];
        if (!record || !timestamp(record.bijgewerkt)) return;
        const answered = integer(record.beantwoord);
        const total = integer(record.laatstTotaal);
        result[chapter.id] = {
          beantwoord: answered,
          goed: Math.min(answered, integer(record.goed)),
          laatstGoed: Math.min(total, integer(record.laatstGoed)),
          laatstTotaal: total,
          bijgewerkt: new Date(timestamp(record.bijgewerkt)).toISOString()
        };
      });
      return result;
    }

    function cleanSimulation(raw) {
      if (!raw || !integer(raw.totaal) || !timestamp(raw.bijgewerkt)) return null;
      return { goed: Math.min(integer(raw.goed), raw.totaal), totaal: raw.totaal, bijgewerkt: new Date(timestamp(raw.bijgewerkt)).toISOString() };
    }

    function newContext(owner, value, chapters = {}, simulation = null) {
      return { owner, level: value, chapters: cleanProgress(chapters), simulation: cleanSimulation(simulation), pending: new Map(), timer: 0, sending: false, loaded: !owner };
    }

    levels.forEach(value => {
      const bank = banks.get(value);
      let stored = null;
      try { stored = JSON.parse(window.localStorage.getItem(`bes_voortgang_${courseKey(value)}`)); } catch {}
      if (stored && typeof stored === 'object') {
        if (stored.profielen && typeof stored.profielen === 'object') {
          Object.values(stored.profielen).forEach(profile => {
            if (!profile || typeof profile !== 'object' || !(profile.eigenaar === null || typeof profile.eigenaar === 'string')) return;
            bank.set(profile.eigenaar, newContext(profile.eigenaar, value, profile.hoofdstukken, profile.laatsteSimulatie));
          });
        }
        const owner = typeof stored.eigenaar === 'string' ? stored.eigenaar : null;
        const active = newContext(owner, value, stored.hoofdstukken || stored, stored.laatsteSimulatie);
        bank.set(owner, active);
        if (value === level) context = active;
      } else {
        const guest = newContext(null, value);
        bank.set(null, guest);
        if (value === level) context = guest;
      }
    });

    function save(target = context) {
      try {
        const profiles = Object.fromEntries([...banks.get(target.level)].map(([owner, profile]) => [owner === null ? 'gast' : `account:${owner}`, {
          eigenaar: owner, hoofdstukken: profile.chapters, laatsteSimulatie: profile.simulation
        }]));
        window.localStorage.setItem(`bes_voortgang_${courseKey(target.level)}`, JSON.stringify({ eigenaar: target.owner, hoofdstukken: target.chapters, laatsteSimulatie: target.simulation, profielen: profiles }));
      } catch {}
    }

    function syncError() {
      if (loggedSyncError) return;
      loggedSyncError = true;
      console.info('Voortgang wordt op dit toestel bewaard; synchroniseren is nu niet beschikbaar.');
    }

    function scheduleSync(target = context) {
      if (!target.owner || !target.loaded || !target.pending.size || target.sending || target.timer || target.owner !== context.owner || !BES.auth?.client) return;
      const delay = Math.max(0, 2000 - (Date.now() - lastSyncSent));
      target.timer = window.setTimeout(() => {
        target.timer = 0;
        flush(target);
      }, delay);
    }

    async function flush(target) {
      if (target.owner !== context.owner || !target.owner || !target.loaded || target.sending || !target.pending.size || !BES.auth?.client) return;
      if (Date.now() - lastSyncSent < 2000) { scheduleSync(target); return; }
      const generation = authGeneration;
      const batch = [...target.pending.entries()];
      const rows = batch.map(([chapter, record]) => ({
        user_id: target.owner, vak: courseKey(target.level), hoofdstuk: chapter,
        beantwoord: record.beantwoord, goed: record.goed,
        laatst_goed: record.laatstGoed, laatst_totaal: record.laatstTotaal, bijgewerkt: record.bijgewerkt
      }));
      target.sending = true;
      lastSyncSent = Date.now();
      let succeeded = false;
      try {
        const { error } = await BES.auth.client.from('voortgang').upsert(rows, { onConflict: 'user_id,vak,hoofdstuk' });
        if (error) throw error;
        succeeded = true;
        if (generation !== authGeneration || target.owner !== context.owner) return;
        batch.forEach(([chapter, record]) => {
          if (target.pending.get(chapter)?.bijgewerkt === record.bijgewerkt) target.pending.delete(chapter);
        });
      } catch { syncError(); }
      finally {
        target.sending = false;
        if (succeeded) scheduleSync(target);
      }
    }

    async function loadRemote(target, generation) {
      const client = BES.auth?.client;
      if (!target.owner || !client) { target.loaded = true; return; }
      try {
        const { data: rows, error } = await client.from('voortgang').select('hoofdstuk,beantwoord,goed,laatst_goed,laatst_totaal,bijgewerkt').eq('user_id', target.owner).eq('vak', courseKey(target.level));
        if (error) throw error;
        if (generation !== authGeneration || target.owner !== context.owner) return;
        const remote = cleanProgress(Object.fromEntries((rows || []).map(row => [row.hoofdstuk, {
          beantwoord: row.beantwoord, goed: row.goed, laatstGoed: row.laatst_goed, laatstTotaal: row.laatst_totaal, bijgewerkt: row.bijgewerkt
        }])));
        data.hoofdstukken.forEach(({ id }) => {
          const local = target.chapters[id];
          if (remote[id] && (!local || timestamp(remote[id].bijgewerkt) > timestamp(local.bijgewerkt))) {
            target.chapters[id] = remote[id];
            target.pending.delete(id);
          } else if (local && (!remote[id] || timestamp(local.bijgewerkt) > timestamp(remote[id].bijgewerkt))) {
            target.pending.set(id, local);
          }
        });
        save(target);
        if (target === context) renderChapters();
        if (target.level === 'normaal') renderKlaarMeter();
      } catch { syncError(); }
      finally {
        if (generation === authGeneration && target.owner === context.owner) {
          target.loaded = true;
          scheduleSync(target);
        }
      }
    }

    function setAccount(user) {
      const owner = user?.id || null;
      if (owner === context.owner && context.authReady) return;
      if (reportDialog.open) BES.sluitDialoog(reportDialog);
      report = null;
      const previous = context;
      authGeneration += 1;
      banks.forEach((bank, value) => {
        bank.forEach(profile => { window.clearTimeout(profile.timer); profile.timer = 0; });
        if (!bank.has(owner)) bank.set(owner, newContext(owner, value));
        const target = bank.get(owner);
        const guest = bank.get(null);
        if (owner && !previous.owner && guest) {
          Object.entries(guest.chapters).forEach(([chapter, record]) => {
            if (!target.chapters[chapter] || timestamp(record.bijgewerkt) > timestamp(target.chapters[chapter].bijgewerkt)) target.chapters[chapter] = { ...record };
          });
          if (guest.simulation && (!target.simulation || timestamp(guest.simulation.bijgewerkt) > timestamp(target.simulation.bijgewerkt))) target.simulation = { ...guest.simulation };
          guest.chapters = {};
          guest.simulation = null;
          guest.pending.clear();
        }
        target.authReady = true;
        target.loaded = !owner;
        save(target);
      });
      context = banks.get(level).get(owner);
      if (owner) laadHardVragen();
      if (previous !== context) {
        stopClock();
        session = null;
        lastRun = null;
        if (screen !== 'keuzes') showScreen('keuzes');
      }
      renderChapters();
      renderSimulation();
      updateStart();
      banks.forEach(bank => loadRemote(bank.get(owner), authGeneration));
      // Vanaf het weekoverzicht: ?hoofdstuk=<id> begint meteen een training van dat hoofdstuk.
      if (owner && chapterFromUrl && data.hoofdstukken.some(chapter => chapter.id === chapterFromUrl)) {
        const questions = data.vragen.filter(question => question.h === chapterFromUrl);
        chapterFromUrl = null;
        setLevel('normaal');
        setMode('training');
        start(questions, 'training', 'normaal', 0);
        const url = new URL(window.location.href);
        url.searchParams.delete('hoofdstuk');
        window.history.replaceState(window.history.state, '', url);
      }
      if (verderUitUrl) {
        verderUitUrl = false;
        gaVerder();
      }
      laadFouten();
    }

    // Kaart Ga verder: zelfde modus, niveau, tijd en hoofdstukken als de vorige ronde van dit vak.
    function gaVerder() {
      let vorige = null;
      try { vorige = JSON.parse(window.localStorage.getItem(gaVerderSleutel())); } catch {}
      const url = new URL(window.location.href);
      url.searchParams.delete('verder');
      window.history.replaceState(window.history.state, '', url);
      if (!vorige || vorige.vak !== data.id) return;
      setLevel(vorige.niveau === 'hard' && hasLevels && data.hardVragen.length ? 'hard' : 'normaal');
      setMode(vorige.modus === 'simulatie' ? 'simulatie' : 'training');
      const pool = questionsFor(level);
      let questions;
      if (mode === 'simulatie') questions = shuffle(pool).slice(0, 20);
      else {
        const ids = new Set(Array.isArray(vorige.hoofdstukken) ? vorige.hoofdstukken : []);
        questions = pool.filter(question => ids.has(question.h));
        if (questions.length) {
          selected.clear();
          ids.forEach(id => { if (counts[id]) selected.add(id); });
          renderChapters();
        } else questions = pool.filter(question => selected.has(question.h));
      }
      const seconden = Number(vorige.sec) || 0;
      if (seconden) {
        secondsPerQuestion = seconden;
        if (byId('tijd-per-vraag')) byId('tijd-per-vraag').value = String(seconden);
        setTime('met');
      }
      setRonde(mode === 'training' && rondes.includes(vorige.aantal) ? vorige.aantal : 0);
      const kort = mode === 'training' && ronde > 0 && questions.length > ronde;
      if (kort) questions = shuffle(questions).slice(0, ronde);
      start(questions, mode, level, seconden, kort);
    }

    function setLevel(value) {
      if (!hasLevels || !levels.includes(value) || (value === 'hard' && !data.hardVragen.length) || screen !== 'keuzes') return;
      if (level !== value) {
        const previous = context;
        level = value;
        counts = countsFor(level);
        selected = selections.get(level);
        const bank = banks.get(level);
        if (!bank.has(previous.owner)) bank.set(previous.owner, newContext(previous.owner, level));
        context = bank.get(previous.owner);
        context.authReady = previous.authReady;
        if (context.authReady) {
          save();
          if (context.loaded) scheduleSync(context);
        }
      }
      byId('niveau-keuzes')?.querySelectorAll('[data-niveau]').forEach(button => {
        const active = button.dataset.niveau === level;
        button.disabled = button.dataset.niveau === 'hard' && !data.hardVragen.length;
        if (button.dataset.niveau === 'hard') button.classList.toggle('komt-binnenkort', button.disabled);
        button.setAttribute('aria-checked', String(active));
        button.tabIndex = active ? 0 : -1;
        button.classList.toggle('is-gekozen', active);
      });
      if (byId('niveau-uitleg')) {
        byId('niveau-uitleg').textContent = !data.hardVragen.length
          ? 'Hard mode komt binnenkort voor dit vak. Oefen nu met Normaal.'
          : level === 'hard'
            ? `Eerste set: ${countText(data.hardVragen.length)} waarin je kennis toepast en begrippen combineert. Alleen hoofdstukken met Hard mode-vragen zijn beschikbaar.`
            : 'Oefen met de bestaande vragen. Hard mode heeft een eigen vragenreeks en aparte voortgang.';
      }
      if (byId('voortgang-niveau')) byId('voortgang-niveau').textContent = `Voortgang: ${levelLabel(level)}`;
      toonFoutenKnop();
      const simulationDescription = byId('modus-keuzes').querySelector('[data-modus="simulatie"] .kaart-sub');
      if (simulationDescription) simulationDescription.textContent = `${countText(Math.min(20, questionsFor(level).length))}, uitslag en uitleg aan het einde.`;
      renderChapters();
      renderSimulation();
      updateStart();
    }

    // Voortgang van een hoofdstuk: dezelfde balk en tekst bij Oefenen (stap 4) en in de tab Hoofdstukken.
    // update(record) werkt de balk en tekst bij en geeft terug of het hoofdstuk afgerond is.
    function progressBlock(record) {
      const bottom = create('span', 'hoofdstuk-voortgang');
      const bar = progressBar(0, 0);
      const text = create('span', 'voortgang-tekst');
      bottom.append(bar, text);
      const update = value => {
        // Een of twee vragen goed (korte ronde) is nog geen afgerond hoofdstuk.
        const complete = Boolean(value?.laatstTotaal >= 3 && value.laatstGoed === value.laatstTotaal);
        setProgress(bar, value?.laatstGoed || 0, value?.laatstTotaal || 0);
        text.textContent = !value ? 'Nog niet geoefend' : `${value.laatstGoed} van ${value.laatstTotaal} goed${complete ? ' · Afgerond ✓' : ''}`;
        return complete;
      };
      return { bottom, complete: update(record), update };
    }

    // De rijen van stap 4 worden één keer gemaakt en daarna bijgewerkt: zo lopen het vinkje en de balk vloeiend en blijft de hover staan.
    const chapterRows = new Map();
    function chapterRow(chapter) {
      let entry = chapterRows.get(chapter.id);
      if (entry) return entry;
      const row = create('button', 'hoofdstuk kaart');
      row.type = 'button';
      row.dataset.hoofdstuk = chapter.id;
      row.setAttribute('role', 'checkbox');
      const checkbox = create('span', 'vinkvak', '✓');
      checkbox.setAttribute('aria-hidden', 'true');
      const body = create('span', 'hoofdstuk-inhoud');
      const top = create('span', 'hoofdstuk-boven');
      const amount = create('span', 'hoofdstuk-aantal');
      top.append(create('span', 'hoofdstuk-kop', chapter.naam), amount);
      const progress = progressBlock(null);
      body.append(top, progress.bottom);
      row.append(checkbox, body);
      row.addEventListener('click', () => {
        const aangevinkt = !selected.has(chapter.id);
        if (aangevinkt) selected.add(chapter.id);
        else selected.delete(chapter.id);
        renderChapters();
        updateStart();
      });
      byId('hoofdstukken').append(row);
      entry = { row, amount, progress };
      chapterRows.set(chapter.id, entry);
      return entry;
    }

    function renderChapters() {
      data.hoofdstukken.forEach(chapter => {
        const total = counts[chapter.id];
        const chosen = hasLevels && mode === 'simulatie' ? Boolean(total) : selected.has(chapter.id);
        const record = context.authReady || !context.owner ? context.chapters[chapter.id] : null;
        const { row, amount, progress } = chapterRow(chapter);
        row.setAttribute('aria-checked', String(chosen));
        row.disabled = !total || mode === 'simulatie';
        row.classList.toggle('is-gekozen', chosen);
        row.classList.toggle('is-afgerond', progress.update(record));
        row.classList.toggle('is-leeg', !total);
        amount.textContent = total ? countText(total) : level === 'hard' ? 'Nog geen Hard mode-vragen' : 'Nog geen vragen';
      });
      renderHoofdstukken();
    }

    // Tab Hoofdstukken: overzicht van alle hoofdstukken (Normaal) en per hoofdstuk kernpunten, hacks en oefenen.
    let openHoofdstuk = null;
    function renderHoofdstukken() {
      const root = byId('hoofdstukken-inhoud');
      if (!root) return;
      // Tijdens een bezoek aan de tab niet opnieuw tekenen als het een detailweergave is: de focus blijft dan staan.
      if (openHoofdstuk && root.childElementCount && currentTab === 'paneel-hoofdstukken') return;
      if (openHoofdstuk && !data.hoofdstukken.some(chapter => chapter.id === openHoofdstuk)) openHoofdstuk = null;
      root.replaceChildren();
      if (openHoofdstuk) { renderHoofdstukDetail(root, data.hoofdstukken.find(chapter => chapter.id === openHoofdstuk)); return; }
      const normaal = countsFor('normaal');
      const owner = context?.owner ?? null;
      const bank = banks.get('normaal')?.get(owner);
      const list = create('div', 'kaart-rij hoofdstuk-lijst');
      data.hoofdstukken.forEach(chapter => {
        const total = normaal[chapter.id];
        const record = bank && (bank.authReady || !owner) ? bank.chapters[chapter.id] : null;
        const { bottom, complete } = progressBlock(record);
        const card = create('button', 'hoofdstuk hoofdstuk-open kaart');
        card.type = 'button';
        card.dataset.kaart = chapter.id;
        card.classList.toggle('is-afgerond', complete);
        const body = create('span', 'hoofdstuk-inhoud');
        const top = create('span', 'hoofdstuk-boven');
        top.append(create('span', 'hoofdstuk-kop', chapter.naam), create('span', 'hoofdstuk-aantal', total ? countText(total) : 'Nog geen vragen'));
        body.append(top, bottom);
        const pijl = create('span', 'hoofdstuk-pijl', '→');
        pijl.setAttribute('aria-hidden', 'true');
        card.append(body, pijl);
        card.addEventListener('click', () => {
          openHoofdstuk = chapter.id;
          root.replaceChildren();
          renderHoofdstukDetail(root, chapter);
          fade(root);
          const kop = byId('hoofdstuk-detail-kop');
          kop.focus({ preventScroll: true });
          scrollNaar(kop);
        });
        list.append(card);
      });
      root.append(list);
    }

    function renderHoofdstukDetail(root, chapter) {
      const back = create('button', 'terug vak-tekstknop', '← Alle hoofdstukken');
      back.type = 'button';
      back.addEventListener('click', () => {
        const id = chapter.id;
        openHoofdstuk = null;
        renderHoofdstukken();
        fade(root);
        const card = [...root.querySelectorAll('[data-kaart]')].find(item => item.dataset.kaart === id);
        if (card) { card.focus({ preventScroll: true }); scrollNaar(card); }
      });
      const heading = create('h2', 'hoofdstuk-detail-kop', chapter.naam);
      heading.id = 'hoofdstuk-detail-kop';
      heading.tabIndex = -1;
      root.append(back, heading);
      const blocks = data.theorie.filter(item => item.h === chapter.id);
      const tips = data.hacks.filter(item => item.h === chapter.id);
      const points = create('section', 'theorie-groep');
      points.append(create('h3', 'hoofdstuk-subkop', 'Kernpunten'));
      if (!blocks.length) points.append(create('p', 'gedimde-tekst', 'Voor dit hoofdstuk staat nog geen theorie klaar.'));
      blocks.forEach(item => {
        const card = create('article', 'theorie-kaart kaart');
        const ul = create('ul');
        item.items.forEach(point => ul.append(create('li', '', point)));
        // De subkop zegt al "Kernpunten"; alleen een andere kop tonen we nog in de kaart.
        if (typeof item.kop === 'string' && item.kop.trim() && item.kop.trim() !== 'Kernpunten') card.append(create('h3', '', item.kop.trim()));
        card.append(ul);
        points.append(card);
      });
      root.append(points);
      if (tips.length) {
        const group = create('section', 'hack-groep');
        group.append(create('h3', 'hoofdstuk-subkop', 'Studie-hacks'));
        tips.forEach(item => {
          const row = create('div', 'hack-regel kaart');
          const tick = create('span', 'hack-vink', '✓');
          tick.setAttribute('aria-hidden', 'true');
          const tekst = create('div', 'hack-tekst');
          if (typeof item.kop === 'string' && item.kop.trim()) tekst.append(create('strong', '', item.kop.trim()));
          tekst.append(create('p', '', item.t));
          row.append(tick, tekst);
          group.append(row);
        });
        root.append(group);
      }
      const oefen = create('button', 'knop hoofdstuk-oefen', 'Oefen dit hoofdstuk →');
      oefen.type = 'button';
      oefen.disabled = !data.vragen.some(question => question.h === chapter.id);
      oefen.addEventListener('click', () => oefenHoofdstuk(chapter.id));
      root.append(oefen);
    }

    // Oefenen starten voor één hoofdstuk: Examen Training, Normaal, zonder tijd, alleen dit hoofdstuk.
    function oefenHoofdstuk(id) {
      const vragen = data.vragen.filter(question => question.h === id);
      if (!vragen.length || screen === 'oefenen') return;
      // Na een afgeronde ronde (eindscherm) eerst terug naar de keuzes, net als Terug naar het vak; daarna start de training zoals altijd.
      if (screen === 'einde') { session = null; showScreen('keuzes'); }
      selectTab(byId('tab-oefenen'));
      if (level !== 'normaal') setLevel('normaal');
      setMode('training');
      setTime('zonder');
      selected.clear();
      selected.add(id);
      renderChapters();
      updateStart();
      start(vragen, 'training', 'normaal', 0);
      if (screen === 'keuzes') {
        [...(showLevelStep ? ['niveau'] : []), 'tijd', 'hoofdstukken', 'start'].forEach(name => revealStep(name, false));
        scrollNaar(byId('stap-start'));
      }
    }

    function renderSimulation() {
      const result = context.authReady || !context.owner ? context.simulation : null;
      byId('laatste-simulatie').hidden = !result;
      byId('laatste-simulatie').textContent = result ? `Laatste simulatie${hasLevels ? ` (${levelLabel(level)})` : ''}: ${result.goed} van ${result.totaal}` : '';
    }

    function updateStart() {
      const emptySelection = mode !== 'simulatie' && !selected.size;
      const pool = questionsFor(level);
      const beschikbareVragen = pool.filter(question => selected.has(question.h)).length;
      const kort = mode === 'training' && ronde > 0 && beschikbareVragen > ronde;
      const amount = mode === 'simulatie' ? Math.min(20, pool.length) : kort ? ronde : beschikbareVragen;
      zetBlok(rondeStap, mode === 'training' && beschikbareVragen > rondes[0]);
      rondeHint.textContent = kort ? `Je krijgt ${ronde} willekeurige vragen uit de ${beschikbareVragen} die je koos.` : `Je krijgt alle ${countText(beschikbareVragen)} die je koos.`;
      // Hard mode heeft weinig vragen per hoofdstuk: een training vraagt daar minstens 8 vragen (nu 4 hoofdstukken)
      const minimumHard = 8;
      const tooFewHard = level === 'hard' && mode === 'training' && selected.size > 0 && amount > 0 && amount < minimumHard && pool.length >= minimumHard;
      byId('start-oefening').disabled = emptySelection || !amount || tooFewHard || !context.authReady;
      // De tekst blijft staan tot de melding dichtgeschoven is (en verdwijnt dan, voor aria-describedby).
      const hint = byId('start-hint');
      const hintTekst = emptySelection
        ? 'Kies minstens één hoofdstuk.'
        : tooFewHard ? `Kies voor Hard mode minstens ${minimumHard} vragen, dus meer hoofdstukken (nu ${countText(amount)}).` : '';
      if (hintTekst) hint.textContent = hintTekst;
      zetBlok(hint, Boolean(hintTekst), () => { hint.textContent = ''; });
      startBalkKnop.disabled = byId('start-oefening').disabled;
      startBalkTekst.textContent = emptySelection ? 'Kies een hoofdstuk' : tooFewHard ? 'Kies meer hoofdstukken' : countText(amount);
      // Bij veel hoofdstukken geen lange opsomming: alle, de namen bij hooguit drie, anders een aantal.
      const gekozen = data.hoofdstukken.filter(chapter => selected.has(chapter.id));
      const beschikbaar = data.hoofdstukken.filter(chapter => counts[chapter.id]).length;
      const chapters = mode === 'simulatie' ? 'Alle beschikbare hoofdstukken' : !gekozen.length
        ? 'Nog geen hoofdstukken gekozen'
        : gekozen.length === beschikbaar && beschikbaar > 3 ? `Alle ${beschikbaar} hoofdstukken`
          : gekozen.length <= 3 ? gekozen.map(chapter => chapter.naam).join(', ')
            : `${gekozen.length} van ${beschikbaar} hoofdstukken`;
      const minutes = Math.ceil(amount * secondsPerQuestion / 60);
      const duration = `${minutes} ${minutes === 1 ? 'minuut' : 'minuten'}`;
      const perQuestion = secondsPerQuestion < 60 ? `${secondsPerQuestion} sec per vraag`
        : `${Math.floor(secondsPerQuestion / 60)} min${secondsPerQuestion % 60 ? ` ${secondsPerQuestion % 60}` : ''} per vraag`;
      byId('tijd-waarde').textContent = perQuestion;
      byId('tijd-per-vraag').setAttribute('aria-valuetext', perQuestion);
      byId('tijd-totaal').textContent = `${countText(amount)}, ${duration}`;
      const summary = [['Modus', modeLabel(mode)], ['Niveau', levelLabel(level)], ['Tijd', timed ? `${duration}, ${perQuestion}` : 'Zonder tijd'], ['Hoofdstukken', chapters]];
      byId('keuze-samenvatting').replaceChildren(...summary.flatMap(([label, value]) => [create('dt', '', label), create('dd', '', value)]));
      byId('keuze-aantal').textContent = `${countText(amount)}${mode === 'simulatie' ? ' · Uitslag en uitleg aan het einde.' : ' · Uitleg na ieder antwoord.'}`;
      byId('simulatie-uitleg').textContent = `De simulatie kiest ${countText(amount)} uit alle hoofdstukken, in ${levelLabel(level)}. Je uitslag en uitleg krijg je aan het einde.`;
    }

    function setMode(value) {
      mode = value;
      const simulation = mode === 'simulatie';
      byId('modus-keuzes').querySelectorAll('[data-modus]').forEach(button => {
        button.setAttribute('aria-checked', String(button.dataset.modus === mode));
        button.tabIndex = button.dataset.modus === mode ? 0 : -1;
        button.classList.toggle('is-gekozen', button.dataset.modus === mode);
      });
      // Simulatie: geen grijze lijst meer, maar een kleine balk dat alle hoofdstukken meedoen.
      zetBlok(byId('hoofdstuk-selectie'), !simulation);
      zetBlok(byId('hoofdstuk-acties'), !simulation);
      byId('hoofdstukken-kop').textContent = simulation ? 'Alle hoofdstukken' : 'Kies je hoofdstukken';
      zetBlok(byId('simulatie-uitleg'), simulation);
      byId('kies-alles').disabled = simulation;
      byId('kies-niets').disabled = simulation;
      renderChapters();
      updateStart();
    }

    function showScreen(value) {
      if (value !== 'oefenen') stopClock();
      screen = value;
      byId('stop-bevestiging').hidden = true;
      // Tijdens het oefenen alleen de vraag en Stop in beeld; bij een simulatie ook zonder navigatiebalk.
      document.documentElement.classList.toggle('is-oefenen', value === 'oefenen');
      document.documentElement.classList.toggle('is-examen', value === 'oefenen' && session?.mode === 'simulatie');
      [['keuzes', 'vak-keuzes'], ['oefenen', 'oefenscherm'], ['einde', 'eindscherm']].forEach(([name, id]) => {
        byId(id).hidden = name !== value;
        if (name === value) fade(byId(id));
      });
      if (value === 'keuzes') {
        controleerSimulatie();
        renderKlaarMeter();
      }
    }

    function start(questions, runMode = mode, runLevel = level, runSeconds = timed ? secondsPerQuestion : 0, kort = false) {
      if (!questions.length || !context.authReady || runLevel !== level || (runLevel === 'hard' && !context.owner)) return;
      // Hard mode: eerst de echte vragen uit Supabase; lukt dat niet, dan niet starten.
      if (questions.some(question => question.plaatshouder)) {
        const knop = byId('start-oefening');
        const hint = byId('start-hint');
        if (knop.disabled) return;
        knop.disabled = true;
        hint.textContent = 'Hard mode laden.';
        toonBlok(hint);
        laadHardVragen().then(() => {
          updateStart();
          const echte = questions.filter(question => !question.plaatshouder);
          if (echte.length) { start(echte, runMode, runLevel, runSeconds, kort); return; }
          hint.textContent = 'Hard mode laden lukte niet. Probeer het zo opnieuw.';
          toonBlok(hint);
        });
        return;
      }
      // Free: geen tweede simulatie vandaag voor dit vak. Terug naar de keuzes met de melding bij de modus.
      if (runMode === 'simulatie' && simulatieOp()) {
        if (screen !== 'keuzes') { session = null; showScreen('keuzes'); }
        if (mode === 'simulatie') setMode('training');
        const melding = toonSimSlot();
        byId('modus-keuzes').querySelector('[data-modus="training"]')?.focus({ preventScroll: !reducedMotion.matches });
        scrollNaar(byId('stap-modus'));
        BES.kiesPlan?.({ nodig: 'plus', reden: melding.querySelector('a')?.dataset.reden });
        return;
      }
      if (context.owner) {
        try { window.localStorage.setItem(`bes_laatst_geoefend_${context.owner}`, JSON.stringify({ vak: data.id, t: new Date().toISOString() })); } catch {}
      }
      try {
        const ids = [...new Set(questions.map(question => question.h))];
        const beschikbaar = data.hoofdstukken.filter(chapter => questionsFor(runLevel).some(question => question.h === chapter.id)).length;
        window.localStorage.setItem(gaVerderSleutel(), JSON.stringify({
          vak: data.id, naam: data.naam, pad: window.location.pathname, modus: runMode, niveau: runLevel, sec: runSeconds,
          hoofdstukken: ids, hoofdstukNaam: ids.length === 1 ? chapterNames[ids[0]] || '' : '', alle: ids.length >= beschikbaar, aantal: kort ? questions.length : 0,
          t: new Date().toISOString()
        }));
      } catch {}
      stopClock();
      session = {
        mode: runMode, level: runLevel, owner: context, index: 0, kort,
        secondsPerQuestion: runSeconds, startedAt: Date.now(), durationMs: questions.length * runSeconds * 1000,
        endedAt: null, warnings: new Set(),
        questions: shuffle(questions).map(question => {
          const answers = Array.isArray(question.a) ? question.a : [question.a];
          return { question, options: schudOpties(question.o.map((text, index) => ({ text, correct: answers.includes(index) })), option => option.text), pending: new Set(), selected: null };
        }),
        chapters: Object.fromEntries(data.hoofdstukken.map(({ id }) => [id, { answered: 0, good: 0, total: questions.filter(question => question.h === id).length }]))
      };
      byId('tijdklok').hidden = !runSeconds;
      byId('tijdklok').textContent = '';
      byId('tijdklok').classList.remove('is-bijna-om');
      byId('tijd-melding').textContent = '';
      if (hasLevels && byId('niveau-status')) byId('niveau-status').textContent = `${modeLabel(runMode)} · ${levelLabel(runLevel)}`;
      showScreen('oefenen');
      renderQuestion();
      if (runSeconds) {
        updateClock();
        clockTimer = window.setInterval(updateClock, 250);
      }
    }

    function renderQuestion() {
      if (!session) return;
      const current = session.questions[session.index];
      byId('vraag-teller').textContent = `Vraag ${session.index + 1} van ${session.questions.length} · ${chapterNames[current.question.h]}`;
      byId('vraag-tekst').textContent = current.question.q;
      byId('vraag-balk').setAttribute('aria-valuemin', '0');
      byId('vraag-balk').setAttribute('aria-valuemax', String(session.questions.length));
      byId('vraag-balk').setAttribute('aria-valuenow', String(session.index));
      tekenBalk();
      byId('simulatie-melding').hidden = session.mode !== 'simulatie';
      byId('uitleg').hidden = true;
      byId('uitleg-tekst').textContent = '';
      uitlegLive.textContent = '';
      byId('volgende-vraag').hidden = true;
      byId('volgende-vraag').textContent = session.index === session.questions.length - 1 ? 'Bekijk je uitslag →' : 'Volgende →';
      checkAnswer.hidden = true;
      const multiple = Array.isArray(current.question.a);
      choiceHint.hidden = !multiple;
      const amount = multiple ? current.question.a.length : 1;
      choiceHint.textContent = multiple ? (current.question.kies === 'fout' ? (amount === 1 ? 'Kies 1 fout antwoord.' : `Kies de ${amount} foute antwoorden.`) : `Kies ${amount} ${amount === 1 ? 'antwoord' : 'antwoorden'}.`) : '';
      if (multiple) byId('opties').setAttribute('aria-describedby', choiceHint.id);
      else byId('opties').removeAttribute('aria-describedby');
      byId('opties').replaceChildren();
      current.options.forEach((option, index) => {
        const button = create('button', multiple ? 'optie optie-meervoudig' : 'optie');
        button.type = 'button';
        button.setAttribute('aria-keyshortcuts', String((index + 1) % 10));
        if (multiple) {
          button.setAttribute('role', 'checkbox');
          button.setAttribute('aria-checked', 'false');
        }
        const letter = create('span', 'optie-letter', multiple ? '' : String.fromCharCode(65 + index));
        letter.setAttribute('aria-hidden', 'true');
        button.append(letter, create('span', 'optie-tekst', option.text));
        button.addEventListener('click', () => answer(index));
        byId('opties').append(button);
      });
      fade(byId('opties'));
      byId('vraag-tekst').focus({ preventScroll: true });
      byId('oefenscherm').scrollIntoView({ block: 'start', behavior: 'instant' });
    }

    // Balk met een blokje per vraag (goed, fout, nu). Bij meer dan 40 vragen één doorlopende balk in de kleuren goed en fout.
    // In een simulatie zie je geen goed of fout, alleen welke vragen af zijn.
    function tekenBalk() {
      if (!session) return;
      const balk = byId('vraag-balk');
      const training = session.mode === 'training';
      const totaal = session.questions.length;
      const standen = session.questions.map((entry, index) => entry.selected !== null
        ? (!training ? 'klaar' : correctAnswer(entry) ? 'goed' : 'fout')
        : index === session.index ? 'nu' : '');
      const beantwoord = standen.filter(stand => stand && stand !== 'nu').length;
      const goed = standen.filter(stand => stand === 'goed').length;
      if (totaal <= 40) {
        balk.classList.add('is-delen');
        if (balk.children.length !== totaal || balk.firstElementChild?.tagName !== 'I') balk.replaceChildren(...standen.map(() => create('i')));
        [...balk.children].forEach((deel, index) => { deel.className = standen[index] ? `is-${standen[index]}` : ''; });
      } else {
        balk.classList.remove('is-delen');
        if (balk.children.length !== 1 || balk.firstElementChild.tagName !== 'SPAN') balk.replaceChildren(create('span'));
        const deel = balk.firstElementChild;
        deel.style.width = `${beantwoord / totaal * 100}%`;
        const grens = beantwoord ? goed / beantwoord * 100 : 0;
        deel.style.background = training ? `linear-gradient(90deg, var(--teal) ${grens}%, var(--fout) ${grens}%)` : '';
      }
      const over = totaal - beantwoord;
      nogTeller.textContent = (over ? `nog ${over} ${over === 1 ? 'vraag' : 'vragen'}` : 'alle vragen gedaan') + (training ? ` · ${goed} goed` : '');
    }

    function answer(index) {
      if (!session || screen !== 'oefenen' || currentTab !== 'paneel-oefenen' || !byId('stop-bevestiging').hidden) return;
      if (timeExpired()) return;
      const current = session.questions[session.index];
      if (!current.options[index]) return;
      if (current.selected !== null) {
        // In een simulatie mag je tot Volgende nog van antwoord wisselen; in Training ligt het vast (je zag de uitleg al).
        if (session.mode === 'training') return;
        // Het bevestigde antwoord blijft bewaard tot je opnieuw bevestigt (ook als de tijd intussen afloopt of je stopt).
        current.bevestigd = current.selected;
        current.pending = new Set(Array.isArray(current.question.a) ? current.selected : []);
        current.selected = null;
        [...byId('opties').children].forEach(button => { button.classList.remove('is-gekozen'); button.removeAttribute('aria-label'); });
        if (Array.isArray(current.question.a)) {
          if (document.activeElement === byId('volgende-vraag')) byId('opties').children[index]?.focus({ preventScroll: true });
          byId('volgende-vraag').hidden = true;
          byId('vraag-balk').setAttribute('aria-valuenow', String(session.index));
          tekenBalk();
        }
      }
      if (Array.isArray(current.question.a)) {
        if (current.pending.has(index)) current.pending.delete(index);
        else current.pending.add(index);
        [...byId('opties').children].forEach((button, optionIndex) => {
          const chosen = current.pending.has(optionIndex);
          button.classList.toggle('is-gekozen', chosen);
          button.setAttribute('aria-checked', String(chosen));
          button.querySelector('.optie-letter').textContent = chosen ? '✓' : '';
        });
        checkAnswer.hidden = current.pending.size !== current.question.a.length;
      } else {
        current.pending = new Set([index]);
        confirmAnswer();
      }
    }

    function correctAnswer(entry) {
      return entry.selected !== null && entry.options.every((option, index) => option.correct === entry.selected.includes(index));
    }

    function confirmAnswer() {
      if (!session || screen !== 'oefenen' || currentTab !== 'paneel-oefenen' || !byId('stop-bevestiging').hidden) return;
      if (timeExpired()) return;
      const current = session.questions[session.index];
      const expected = Array.isArray(current.question.a) ? current.question.a.length : 1;
      if (current.selected !== null || current.pending.size !== expected) return;
      current.selected = [...current.pending];
      current.bevestigd = null;
      checkAnswer.hidden = true;
      const training = session.mode === 'training';
      [...byId('opties').children].forEach((button, optionIndex) => {
        const chosen = current.selected.includes(optionIndex);
        // Simulatie: knoppen blijven klikbaar, zodat je nog kunt wisselen.
        button.disabled = training;
        if (!training) {
          button.classList.toggle('is-gekozen', chosen);
          if (chosen) button.setAttribute('aria-label', `${current.options[optionIndex].text}, gekozen`);
        } else if (current.options[optionIndex].correct) {
          button.classList.add('is-goed');
          button.querySelector('.optie-letter').replaceChildren(checkmark());
          button.setAttribute('aria-label', `${current.options[optionIndex].text}, juiste keuze`);
        } else if (chosen) {
          button.classList.add('is-fout');
          if (Array.isArray(current.question.a)) button.querySelector('.optie-letter').textContent = '✕';
          button.setAttribute('aria-label', `${current.options[optionIndex].text}, onjuiste keuze`);
        }
      });
      byId('vraag-balk').setAttribute('aria-valuenow', String(session.index + 1));
      tekenBalk();
      if (training) {
        byId('uitleg-tekst').textContent = current.question.u;
        toonHackBijFout(current);
        toonWaarom(current);
        toonBlok(byId('uitleg'));
        // Op een telefoon kan de uitleg onder de vouw staan; scrollNaar slaat over als hij al in beeld is.
        scrollNaar(byId('uitleg'), 240);
        uitlegLive.textContent = `Waarom: ${current.question.u}${byId('uitleg-hack').hidden ? '' : ` ${byId('uitleg-hack').textContent}`}`;
        recordAnswer(current.question.h, correctAnswer(current));
      }
      fade(byId('volgende-vraag'));
      byId('volgende-vraag').focus({ preventScroll: true });
    }

    function recordAnswer(chapter, correct) {
      if (session.owner !== context) return;
      const run = session.chapters[chapter];
      run.answered += 1;
      run.good += correct ? 1 : 0;
      const previous = context.chapters[chapter];
      // Een korte ronde met een paar vragen overschrijft de score van een grotere ronde niet.
      const houdVorige = session.kort && previous?.laatstTotaal > run.total;
      const record = {
        beantwoord: (previous?.beantwoord || 0) + 1,
        goed: (previous?.goed || 0) + (correct ? 1 : 0),
        laatstGoed: houdVorige ? previous.laatstGoed : run.good, laatstTotaal: houdVorige ? previous.laatstTotaal : run.total,
        bijgewerkt: new Date(Math.max(Date.now(), timestamp(previous?.bijgewerkt) + 1)).toISOString()
      };
      context.chapters[chapter] = record;
      context.pending.set(chapter, record);
      save();
      renderChapters();
      scheduleSync();
    }

    function next() {
      if (!session || screen !== 'oefenen' || session.questions[session.index].selected === null || !byId('stop-bevestiging').hidden) return;
      if (timeExpired()) return;
      if (session.index === session.questions.length - 1) finish();
      else { session.index += 1; renderQuestion(); }
    }

    // Simulatie: was je aan het wisselen zonder opnieuw te bevestigen, dan telt je vorige bevestigde antwoord.
    function herstelBevestigd() {
      session?.questions.forEach(entry => {
        if (entry.selected === null && entry.bevestigd) { entry.selected = entry.bevestigd; entry.pending = new Set(entry.bevestigd); }
        entry.bevestigd = null;
      });
    }

    function finish(expired = false) {
      if (!session || session.owner !== context || screen !== 'oefenen' || session.endedAt !== null) return;
      stopClock();
      const now = Date.now();
      expired = expired || Boolean(session.durationMs && now >= session.startedAt + session.durationMs);
      session.endedAt = session.durationMs ? Math.min(now, session.startedAt + session.durationMs) : now;
      const answers = session.questions;
      herstelBevestigd();
      if (expired) {
        answers.filter(entry => entry.selected === null).forEach(entry => {
          entry.unanswered = true;
          entry.selected = [];
          entry.pending.clear();
          if (session.mode === 'training') recordAnswer(entry.question.h, false);
        });
      }
      byId('tijd-om').hidden = !expired;
      // Tijd van elke ronde; met een klok ook hoeveel tijd er was.
      byId('tijd-resultaat').hidden = false;
      const beschikbaar = Math.ceil(session.durationMs / 60000);
      byId('tijd-resultaat').textContent = `Je deed er ${duurTekst(session.endedAt - session.startedAt)} over${session.durationMs ? ` van de ${beschikbaar === 1 ? 'ene minuut' : `${beschikbaar} minuten`}` : ''}.`;
      const correct = correctAnswer;
      const good = answers.filter(correct).length;
      const name = typeof BES.naamOphalen === 'function' ? (BES.naamOphalen() || '').trim() : '';
      const procent = answers.length ? Math.round(good / answers.length * 100) : 0;
      byId('score-kop').textContent = `${good} van ${answers.length} goed.`;
      try {
        const vorige = JSON.parse(window.localStorage.getItem(gaVerderSleutel()));
        if (vorige?.vak === data.id) window.localStorage.setItem(gaVerderSleutel(), JSON.stringify({ ...vorige, goed: good, totaal: answers.length, t: new Date().toISOString() }));
      } catch {}
      toonScoreBericht(procent, name);
      if (hasLevels && byId('score-niveau')) byId('score-niveau').textContent = `${modeLabel(session.mode)} · ${levelLabel(session.level)}`;
      byId('score-hoofdstukken').replaceChildren();
      data.hoofdstukken.forEach(chapter => {
        const group = answers.filter(entry => entry.question.h === chapter.id);
        if (!group.length) return;
        const amount = group.filter(correct).length;
        const row = create('div', 'score-rij');
        const top = create('div', 'score-boven');
        top.append(create('span', '', chapter.naam), create('span', '', `${amount} van ${group.length}`));
        row.append(top, progressBar(amount, group.length));
        byId('score-hoofdstukken').append(row);
      });
      lastRun = { kort: session.kort, mode: session.mode, level: session.level, secondsPerQuestion: session.secondsPerQuestion, questions: answers.map(entry => entry.question), wrong: answers.filter(entry => !correct(entry)).map(entry => entry.question) };
      byId('fouten-opnieuw').hidden = !lastRun.wrong.length;
      const simulation = session.mode === 'simulatie';
      byId('simulatie-overzicht').hidden = !simulation;
      byId('simulatie-overzicht').open = false;
      byId('overzicht-vragen').replaceChildren();
      if (simulation) {
        context.simulation = { goed: good, totaal: answers.length, bijgewerkt: new Date().toISOString() };
        save();
        renderSimulation();
        answers.forEach((entry, index) => {
          const item = create('article', 'overzicht-vraag kaart');
          item.append(create('h3', '', `${index + 1}. ${entry.question.q}`));
          if (entry.unanswered) item.append(create('p', 'antwoord-fout', 'Niet beantwoord.'));
          if (Array.isArray(entry.question.a)) {
            entry.options.forEach((option, optionIndex) => {
              const chosen = entry.selected.includes(optionIndex);
              if (!chosen && !option.correct) return;
              const label = chosen ? (option.correct ? 'Juiste keuze' : 'Onjuiste keuze') : 'Niet gekozen, wel nodig';
              item.append(create('p', option.correct ? 'antwoord-goed' : 'antwoord-fout', `${label}: ${option.text}`));
            });
          } else {
            if (!entry.unanswered) item.append(create('p', correct(entry) ? 'antwoord-goed' : 'antwoord-fout', `Jouw antwoord: ${entry.options[entry.selected[0]].text}`));
            item.append(create('p', '', `Juiste antwoord: ${entry.question.o[entry.question.a]}`));
          }
          item.append(create('p', '', entry.question.u));
          if (waaromKan(entry)) item.append(waaromBlok(entry));
          item.append(reportButton(entry.question, session.level, session.mode));
          byId('overzicht-vragen').append(item);
        });
        telSimulatie();
      }
      renderComit(answers, correct);
      toonVooruitgang(good, answers.length, session);
      bewaarSessie(good, answers.length, answers, correct);
      bewaarFouten(answers, correct);
      renderKlaarMeter();
      showScreen('einde');
      toonScoreRing(procent);
      if (reportDialog.open) reportHint.textContent = 'De tijd is om. Je uitslag staat klaar zodra je deze melding sluit.';
      else byId('score-kop').focus({ preventScroll: true });
      byId('eindscherm').scrollIntoView({ block: 'start', behavior: 'instant' });
      scheduleSync();
    }

    // Duur van een ronde in gewone woorden: "45 seconden" of "4 minuten en 12 seconden".
    function duurTekst(ms) {
      const seconden = Math.max(1, Math.round(ms / 1000));
      const sec = waarde => `${waarde} ${waarde === 1 ? 'seconde' : 'seconden'}`;
      if (seconden < 60) return sec(seconden);
      const minuten = Math.floor(seconden / 60);
      const rest = seconden % 60;
      return `${minuten} ${minuten === 1 ? 'minuut' : 'minuten'}${rest ? ` en ${sec(rest)}` : ''}`;
    }

    // Eindscherm: een ring rond het percentage in plaats van het vaste vinkje, en een zin met icoon die bij de score past.
    const ringOmtrek = 2 * Math.PI * 52;
    const ringIcoonPaden = {
      laag: 'M12 21v-9 M12 12c0-4-3-7-8-7 0 4 3 7 8 7z M12 10c0-3 2.5-6 7-6 0 3.5-2.5 6-7 6z',
      midden: 'M3 17l6-6 4 4 8-8 M15 7h6v6',
      goed: 'M7 11v9H4v-9h3z M7 11l4-7c1.6 0 2.6 1.2 2.3 2.8L12.7 10H18a2 2 0 0 1 2 2.3l-1.2 5.9A2.2 2.2 0 0 1 16.6 20H7',
      top: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z'
    };
    const ringTrede = procent => procent >= 85 ? 'top' : procent >= 70 ? 'goed' : procent >= 50 ? 'midden' : 'laag';
    const ring = create('div', 'score-ring');
    ring.id = 'score-ring';
    ring.setAttribute('role', 'img');
    const ringSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ringSvg.setAttribute('viewBox', '0 0 120 120');
    ringSvg.setAttribute('aria-hidden', 'true');
    const ringSpoor = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    const ringBoog = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    [ringSpoor, ringBoog].forEach(cirkel => {
      cirkel.setAttribute('cx', '60');
      cirkel.setAttribute('cy', '60');
      cirkel.setAttribute('r', '52');
    });
    ringSpoor.setAttribute('class', 'score-ring-spoor');
    ringBoog.setAttribute('class', 'score-ring-boog');
    ringBoog.setAttribute('transform', 'rotate(-90 60 60)');
    ringBoog.style.strokeDasharray = String(ringOmtrek);
    ringBoog.style.strokeDashoffset = String(ringOmtrek);
    ringSvg.append(ringSpoor, ringBoog);
    const ringGetal = create('span', 'score-ring-getal');
    ringGetal.setAttribute('aria-hidden', 'true');
    ring.append(ringSvg, ringGetal);
    const vastVinkje = byId('eindscherm').querySelector('svg.vinkje');
    if (vastVinkje) vastVinkje.replaceWith(ring); else byId('eindscherm').prepend(ring);
    // De zin bij de score staat meteen onder "X van Y goed.".
    byId('score-kop').after(byId('score-tekst'));
    let ringTeller = 0;
    let feestTimer = 0;

    function toonScoreBericht(procent, naam) {
      const trede = ringTrede(procent);
      const [begin, teken, rest] = {
        laag: ['Nog even doorzetten', '.', ' Elke ronde helpt.'],
        midden: ['Op de goede weg', '.', ''],
        goed: ['Sterk gedaan', '.', ''],
        top: ['Uitstekend', '!', '']
      }[trede];
      const icoon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icoon.setAttribute('viewBox', '0 0 24 24');
      icoon.setAttribute('class', 'score-icoon');
      icoon.setAttribute('aria-hidden', 'true');
      const pad = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pad.setAttribute('d', ringIcoonPaden[trede]);
      icoon.append(pad);
      const tekst = byId('score-tekst');
      tekst.dataset.trede = trede;
      tekst.replaceChildren(icoon, create('span', '', `${begin}${naam ? `, ${naam}` : ''}${teken}${rest}`));
    }

    function toonScoreRing(procent) {
      const trede = ringTrede(procent);
      ring.dataset.trede = trede;
      ring.setAttribute('aria-label', `${procent} procent goed`);
      ring.classList.remove('is-feest');
      ring.querySelectorAll('.score-deeltje').forEach(deeltje => deeltje.remove());
      window.cancelAnimationFrame(ringTeller);
      window.clearTimeout(feestTimer);
      ringBoog.getAnimations?.().forEach(animatie => animatie.cancel());
      const doel = ringOmtrek * (1 - procent / 100);
      ringBoog.style.opacity = procent > 0 ? '1' : '0';
      ringBoog.style.strokeDashoffset = String(doel);
      if (reducedMotion.matches || !ringBoog.animate) { ringGetal.textContent = `${procent}%`; return; }
      const duur = 900;
      const easing = window.getComputedStyle(ring).getPropertyValue('--ease').trim() || 'ease-out';
      ringBoog.animate([{ strokeDashoffset: ringOmtrek }, { strokeDashoffset: doel }], { duration: duur, easing });
      const begin = performance.now();
      const stap = tijd => {
        const t = Math.min(1, (tijd - begin) / duur);
        ringGetal.textContent = `${Math.round(procent * (1 - Math.pow(1 - t, 3)))}%`;
        if (t < 1) ringTeller = window.requestAnimationFrame(stap);
      };
      ringGetal.textContent = '0%';
      ringTeller = window.requestAnimationFrame(stap);
      if (trede !== 'top') return;
      // 85 procent en meer: een korte gloed en een handvol deeltjes, samen hooguit 1,2 seconde.
      ring.classList.add('is-feest');
      for (let i = 0; i < 12; i += 1) {
        const hoek = (i / 12) * Math.PI * 2 + (i % 2 ? .2 : 0);
        const afstand = 76 + (i % 3) * 8;
        const deeltje = create('span', 'score-deeltje');
        deeltje.setAttribute('aria-hidden', 'true');
        deeltje.style.setProperty('--dx', `${Math.round(Math.cos(hoek) * afstand)}px`);
        deeltje.style.setProperty('--dy', `${Math.round(Math.sin(hoek) * afstand)}px`);
        deeltje.dataset.kleur = String(i % 3);
        ring.append(deeltje);
      }
      feestTimer = window.setTimeout(() => {
        ring.classList.remove('is-feest');
        ring.querySelectorAll('.score-deeltje').forEach(deeltje => deeltje.remove());
      }, 1250);
    }

    // Eén rij per afgeronde ronde in de tabel sessies (voor de inzichten op Profiel). Alleen de score, geen antwoorden.
    // Na een simulatie de vergelijking met je vorige simulatie van dit vak en niveau (tabel sessies), voor elk account.
    async function toonVooruitgang(goed, totaal, sessie) {
      let regel = byId('sim-vooruitgang');
      if (!regel) {
        regel = create('p', 'vak-hint sim-vooruitgang');
        regel.id = 'sim-vooruitgang';
        byId('tijd-resultaat').after(regel);
      }
      regel.hidden = true;
      const client = BES.auth?.client;
      const owner = context.owner;
      if (!sessie || sessie.mode !== 'simulatie' || !owner || !client || !totaal) return;
      const { data: rijen } = await client.from('sessies').select('goed,totaal')
        .eq('user_id', owner).eq('vak', data.id).eq('niveau', sessie.level || 'normaal').eq('modus', 'simulatie')
        .lt('gemaakt_op', new Date(sessie.startedAt).toISOString()).order('gemaakt_op', { ascending: false }).limit(1);
      const nu = Math.round(goed / totaal * 100);
      const vorige = rijen && rijen[0];
      if (!vorige || !vorige.totaal) {
        regel.textContent = `Je eerste simulatie hier: ${nu}%. Na je volgende simulatie zie je of je vooruitgaat.`;
      } else {
        const toen = Math.round(vorige.goed / vorige.totaal * 100);
        const verschil = nu - toen;
        regel.textContent = verschil > 0
          ? `Vooruitgang: ${nu}% tegenover ${toen}% bij je vorige simulatie, ${verschil} punten beter.`
          : verschil < 0
            ? `${nu}% tegenover ${toen}% bij je vorige simulatie. Doe je zwakste hoofdstukken nog eens in Training.`
            : `Even goed als je vorige simulatie: ${nu}%.`;
      }
      toonBlok(regel);
    }

    // Ook per hoofdstuk van deze ronde: [{ h, goed, totaal }] (supabase/sessie-hoofdstukken.sql), voor de groei per hoofdstuk later.
    function bewaarSessie(goed, totaal, answers, correct) {
      const owner = context.owner;
      const client = BES.auth?.client;
      if (!owner || !client || !session || !totaal) return;
      const rij = { user_id: owner, vak: data.id, niveau: session.level || 'normaal', modus: session.mode, goed, totaal };
      const hoofdstukken = data.hoofdstukken.map(chapter => {
        const group = answers.filter(entry => entry.question.h === chapter.id);
        return { h: chapter.id, goed: group.filter(correct).length, totaal: group.length };
      }).filter(item => item.totaal > 0);
      // Alleen opnieuw zonder hoofdstukken als de kolom ontbreekt (PGRST204) of de vorm niet klopt (23514), nooit bij een netwerkfout (anders dubbele ronde).
      client.from('sessies').insert({ ...rij, hoofdstukken }).then(({ error }) => {
        if (error && (error.code === 'PGRST204' || error.code === '23514')) return client.from('sessies').insert(rij);
      }).then(() => {}, () => {});
    }

    // Comit-basis met vaste regels: sterke en zwakke hoofdstukken uit deze ronde, plus één tip met een knop.
    function renderComit(answers, correct) {
      const kaart = byId('comit');
      if (!kaart) return;
      const perHoofdstuk = data.hoofdstukken.map(chapter => {
        const group = answers.filter(entry => entry.question.h === chapter.id);
        return { chapter, totaal: group.length, goed: group.filter(correct).length };
      }).filter(item => item.totaal);
      const sterk = perHoofdstuk.filter(item => item.goed === item.totaal);
      const zwak = perHoofdstuk.filter(item => item.goed < item.totaal).sort((a, b) => (a.goed / a.totaal) - (b.goed / b.totaal));
      const namen = lijst => lijst.map(item => item.chapter.naam);
      const opsomming = lijst => lijst.length <= 1 ? lijst.join('') : lijst.slice(0, -1).join(', ') + ' en ' + lijst[lijst.length - 1];
      const regels = [];
      let tip = '';
      let knopTekst = '';
      let knopActie = null;
      if (!zwak.length) {
        regels.push(perHoofdstuk.length === 1 ? `Alles goed in ${perHoofdstuk[0].chapter.naam}.` : `Alles goed: ${opsomming(namen(sterk))}.`);
        const hardKan = hasLevels && session.level !== 'hard' && data.hardVragen.length >= 8;
        tip = hardKan ? 'Klaar voor een stap verder? Probeer dezelfde stof in Hard mode.' : 'Kies een volgend hoofdstuk, of doe deze ronde over een paar dagen nog eens; dan blijft het zitten.';
        knopTekst = 'Terug naar het vak';
        knopActie = () => { session = null; showScreen('keuzes'); byId('start-oefening').focus({ preventScroll: true }); scrollNaar(byId('vak-keuzes')); };
      } else {
        if (sterk.length) regels.push(`Sterk: ${opsomming(namen(sterk))}.`);
        const eerste = zwak[0];
        regels.push(`Nog even oefenen: ${eerste.chapter.naam}, ${eerste.goed} van ${eerste.totaal} goed${zwak.length > 1 ? `, en ook ${opsomming(namen(zwak.slice(1, 3)))}` : ''}.`);
        const vragen = questionsFor(session.level).filter(question => question.h === eerste.chapter.id);
        if (session.mode === 'simulatie') tip = `Doe ${eerste.chapter.naam} nog eens in Training. Daar krijg je bij elke vraag meteen uitleg.`;
        else if (eerste.goed / eerste.totaal < .5) tip = `Lees eerst de theorie van ${eerste.chapter.naam} en doe het hoofdstuk daarna opnieuw.`;
        else tip = `Bijna. Doe ${eerste.chapter.naam} nog één keer, dan zit het.`;
        knopTekst = `Oefen ${eerste.chapter.naam} →`;
        knopActie = () => start(vragen, 'training', lastRun.level, lastRun.secondsPerQuestion);
      }
      byId('comit-regels').replaceChildren(...regels.map(regel => create('p', '', regel)));
      byId('comit-tip').textContent = tip;
      const knop = byId('comit-knop');
      knop.textContent = knopTekst;
      knop.onclick = knopActie;
    }

    function renderContent() {
      const hacks = byId('hacks-inhoud');
      const theory = byId('theorie-inhoud');
      hacks.replaceChildren();
      theory.replaceChildren();
      // Algemene leertips staan op leren.html; de link staat boven de tips van dit vak
      const algemeen = create('p', 'hacks-algemeen');
      const algemeenLink = create('a', 'tekstlink', 'Algemene leertips: slim leren, focus en hulp →');
      algemeenLink.href = '../../leren.html';
      algemeen.append(algemeenLink);
      hacks.append(algemeen);
      if (!data.hacks.length) hacks.append(create('p', 'gedimde-tekst', 'Voor dit vak zijn er nog geen studie-hacks.'));
      if (!data.theorie.length) theory.append(create('p', 'gedimde-tekst', 'Voor dit vak staat nog geen theorie klaar.'));
      // Hacks en theorie met h: 'algemeen' horen bij het hele vak en komen bovenaan
      const groepen = [{ id: 'algemeen', naam: 'Voor het hele vak' }, ...data.hoofdstukken];
      groepen.forEach(chapter => {
        const tips = data.hacks.filter(item => item.h === chapter.id);
        if (tips.length) {
          const section = create('section', 'hack-groep');
          section.append(create('h2', '', chapter.id === 'algemeen' ? 'Slim leren' : chapter.naam));
          tips.forEach(item => {
            const row = create('div', 'hack-regel kaart');
            const tick = create('span', 'hack-vink', '✓');
            tick.setAttribute('aria-hidden', 'true');
            const tekst = create('div', 'hack-tekst');
            if (typeof item.kop === 'string' && item.kop.trim()) tekst.append(create('strong', '', item.kop.trim()));
            tekst.append(create('p', '', item.t));
            row.append(tick, tekst);
            section.append(row);
          });
          hacks.append(section);
        }
        const blocks = data.theorie.filter(item => item.h === chapter.id);
        if (blocks.length) {
          const section = create('section', 'theorie-groep');
          section.append(create('h2', '', chapter.id === 'algemeen' ? 'Algemeen' : chapter.naam));
          blocks.forEach(item => {
            const card = create('article', 'theorie-kaart kaart');
            const list = create('ul');
            item.items.forEach(point => list.append(create('li', '', point)));
            card.append(create('h3', '', item.kop), list);
            section.append(card);
          });
          theory.append(section);
        }
      });
    }

    // Studie-hacks "Voor jou" (voor elk account): je zwakste hoofdstukken in dit vak (Normaal, minstens 3 vragen, onder 80 procent)
    // met hun eigen hacks, of anders de eerste kernpunten uit de theorie. De ezelsbruggetjes van Comit per hoofdstuk zitten in Plus.
    function renderVoorJou() {
      const hacks = byId('hacks-inhoud');
      if (!hacks) return;
      byId('hack-voorjou')?.remove();
      const blok = create('section', 'hack-voorjou kaart');
      blok.id = 'hack-voorjou';
      const kop = create('div', 'hack-voorjou-kop');
      kop.append(create('h2', '', 'Voor jou'));
      blok.append(kop);
      const plek = hacks.querySelector('.hacks-algemeen');
      if (plek) plek.after(blok); else hacks.prepend(blok);
      const voortgang = banks.get('normaal')?.get(context?.owner ?? null)?.chapters || {};
      const zwak = data.hoofdstukken
        .map(chapter => { const rij = voortgang[chapter.id]; return rij && rij.laatstTotaal >= 3 ? { chapter, score: rij.laatstGoed / rij.laatstTotaal } : null; })
        .filter(item => item && item.score < .8)
        .sort((a, b) => a.score - b.score)
        .slice(0, 3);
      if (!zwak.length) {
        blok.append(create('p', 'kaart-sub', 'Nog geen zwakke hoofdstukken in dit vak. Oefen eerst een paar hoofdstukken, dan zie je hier waar je het meest wint.'));
        return;
      }
      blok.append(create('p', 'kaart-sub', 'Je zwakste hoofdstukken in dit vak, met wat je moet onthouden.'));
      zwak.forEach(({ chapter, score }) => {
        const punt = create('article', 'hack-voorjou-punt');
        const titel = create('h3', '', chapter.naam);
        titel.append(create('span', '', `${Math.round(score * 100)}% goed`));
        punt.append(titel);
        const lijst = create('ul');
        const eigen = data.hacks.filter(item => item.h === chapter.id);
        if (eigen.length) eigen.slice(0, 3).forEach(item => lijst.append(create('li', '', (item.kop ? item.kop.trim() + ': ' : '') + item.t)));
        else (data.theorie.find(item => item.h === chapter.id)?.items || []).slice(0, 3).forEach(tekst => lijst.append(create('li', '', tekst)));
        if (lijst.children.length) punt.append(lijst);
        const knoppen = create('div', 'hack-voorjou-knoppen');
        const oefen = create('button', 'knop-secundair', 'Oefen dit hoofdstuk');
        oefen.type = 'button';
        oefen.addEventListener('click', () => {
          const vragen = data.vragen.filter(question => question.h === chapter.id);
          if (!vragen.length || screen === 'oefenen') return;
          // Na een afgeronde ronde eerst terug naar de keuzes; setLevel en start werken alleen vanaf de keuzes.
          if (screen === 'einde') { session = null; showScreen('keuzes'); }
          selectTab(byId('tab-oefenen'));
          if (level !== 'normaal') setLevel('normaal');
          setMode('training');
          start(vragen, 'training', 'normaal', 0);
        });
        const brug = create('button', 'knop-secundair', 'Ezelsbruggetjes van Comit');
        brug.type = 'button';
        if (planBekend && !plusOk) brug.append(create('span', 'label', 'Plus'));
        const uitkomst = create('p', 'hack-brug');
        uitkomst.setAttribute('aria-live', 'polite');
        brug.addEventListener('click', () => maakEzelsbrug(chapter, brug, uitkomst));
        knoppen.append(oefen, brug);
        punt.append(knoppen, uitkomst);
        blok.append(punt);
      });
    }

    // Comit-onderdelen die in Plus zitten (ezelsbruggetjes en "Waarom niet mijn antwoord?"): de reden met een link
    // naar Abonnement, en de pop-up Kies je plan (app.js).
    function toonComitSlot(uitkomst, reden) {
      const link = create('a', 'tekstlink', 'Probeer Plus een maand');
      link.href = '../../abonnement.html';
      link.dataset.kiesPlan = 'plus';
      link.dataset.reden = reden;
      uitkomst.replaceChildren(reden + ' ', link);
      BES.kiesPlan?.({ nodig: 'plus', reden });
    }

    // Vraag aan de Edge Function comit. Geeft { tekst, limiet, plus } terug: plus is true als de functie zegt dat dit
    // in Plus zit (status 403 met fout 'plus', of het oude 'pro'); tekst is dan de uitleg van de functie.
    // Bij een andere fout is tekst leeg. Zonder verbinding gooit de aanroep.
    async function vraagComit(client, body) {
      const { data: antwoord, error } = await client.functions.invoke('comit', { body });
      let inhoud = error ? null : antwoord;
      // Bij status 4xx of 5xx zit het antwoord van de functie in error.context (een Response).
      if (error) {
        try { inhoud = typeof error.context?.json === 'function' ? await error.context.json() : null; } catch { inhoud = null; }
      }
      const plus = inhoud?.fout === 'plus' || inhoud?.fout === 'pro';
      const tekst = typeof inhoud?.tekst === 'string' && (plus || (!error && !inhoud.fout)) ? inhoud.tekst.trim() : '';
      return { tekst, limiet: Boolean(!error && inhoud?.limiet), plus };
    }

    async function maakEzelsbrug(chapter, knop, uitkomst) {
      const reden = 'Ezelsbruggetjes van Comit zitten in Plus.';
      if (planBekend && !plusOk) { toonComitSlot(uitkomst, reden); return; }
      const client = BES.auth?.client;
      if (!client) return;
      knop.disabled = true;
      uitkomst.textContent = 'Comit denkt even na.';
      let achtergrond = '';
      data.vragen.filter(question => question.h === chapter.id).slice(0, 5).forEach(question => {
        const juist = Array.isArray(question.a) ? question.a.map(index => question.o[index]).join(', ') : question.o[question.a];
        const stuk = `Vraag: ${question.q}\nJuiste antwoord: ${juist}\n\n`;
        if (achtergrond.length + stuk.length <= 1500) achtergrond += stuk;
      });
      try {
        const antwoord = await vraagComit(client, { soort: 'ezelsbrug', vraag: `Ezelsbruggetjes voor het hoofdstuk ${chapter.naam} van ${data.naam}.`, context: achtergrond });
        if (antwoord.plus) toonComitSlot(uitkomst, antwoord.tekst || reden);
        else uitkomst.textContent = antwoord.tekst || 'Comit kan nu even niet nadenken. Probeer het zo opnieuw.';
      } catch {
        uitkomst.textContent = 'Comit kan nu even niet nadenken. Probeer het zo opnieuw.';
      }
      knop.disabled = false;
    }

    // Bij een fout antwoord in Training meteen de hack van dat hoofdstuk, als die bestaat (voor elk account).
    function toonHackBijFout(entry) {
      let regel = byId('uitleg-hack');
      if (!regel) {
        regel = create('p', 'uitleg-hack');
        regel.id = 'uitleg-hack';
        byId('uitleg-tekst').after(regel);
      }
      const hack = !correctAnswer(entry) ? data.hacks.find(item => item.h === entry.question.h) : null;
      regel.hidden = !hack;
      if (hack) regel.textContent = `Hack: ${hack.kop ? hack.kop.trim() + '. ' : ''}${hack.t}`;
    }

    // "Waarom niet mijn antwoord?" (Plus): bij een fout antwoord op een vraag met één juist antwoord legt Comit uit waarom
    // jouw keuze niet klopt. Antwoorden blijven op dit toestel bewaard per vak, vraag en gekozen optie, dus een herhaling kost niets.
    // Het ene juiste antwoord van een vraag (ook "Kies 1 antwoord" als lijst), of null bij meerdere juiste antwoorden.
    const enigJuist = question => Array.isArray(question.a) ? (question.a.length === 1 ? question.a[0] : null) : question.a;
    const waaromKan = entry => enigJuist(entry.question) !== null && !entry.unanswered && entry.selected?.length === 1 && !correctAnswer(entry);

    function toonWaarom(entry) {
      byId('waarom-blok')?.remove();
      if (!waaromKan(entry)) return;
      const blok = waaromBlok(entry);
      blok.id = 'waarom-blok';
      byId('uitleg').append(blok);
    }

    function waaromBlok(entry) {
      const blok = create('div', 'waarom-blok');
      const knop = create('button', 'knop-secundair waarom-knop', 'Waarom niet mijn antwoord?');
      knop.type = 'button';
      if (planBekend && !plusOk) knop.append(create('span', 'label', 'Plus'));
      const uitkomst = create('p', 'waarom-antwoord');
      // De uitleg is zelf geen live-region meer, dus het antwoord van Comit meldt zich overal zelf.
      uitkomst.setAttribute('aria-live', 'polite');
      knop.addEventListener('click', () => vraagWaarom(entry, knop, uitkomst));
      blok.append(knop, uitkomst);
      return blok;
    }

    const waaromBewaarSleutel = `bes_waarom_${data.id}`;
    function leesWaarom() {
      try {
        const bewaard = JSON.parse(window.localStorage.getItem(waaromBewaarSleutel));
        return bewaard && typeof bewaard === 'object' ? bewaard : {};
      } catch { return {}; }
    }
    function bewaarWaarom(sleutel, tekst) {
      try {
        const bewaard = leesWaarom();
        delete bewaard[sleutel];
        bewaard[sleutel] = tekst;
        // Alleen de laatste 40 antwoorden per vak.
        const sleutels = Object.keys(bewaard);
        sleutels.slice(0, Math.max(0, sleutels.length - 40)).forEach(oud => delete bewaard[oud]);
        window.localStorage.setItem(waaromBewaarSleutel, JSON.stringify(bewaard));
      } catch {}
    }

    // Vraag, opties, keuze, juist antwoord en de bestaande uitleg; samen hooguit 1500 tekens.
    function waaromContext(question, gekozen) {
      const opties = question.o.map((optie, index) => `${index + 1}) ${optie.slice(0, 200)}`).join('\n');
      const basis = [
        `Vak: ${data.naam.slice(0, 100)}`,
        `Oefenvraag: ${question.q.slice(0, 500)}`,
        ...(question.kies === 'fout' ? ['Bij deze vraag moest de student de foute uitspraak kiezen.'] : []),
        `Opties:\n${opties}`,
        `Gekozen antwoord van de student: ${gekozen.slice(0, 200)}`,
        `Juiste antwoord: ${question.o[enigJuist(question)].slice(0, 200)}`
      ].join('\n');
      const ruimte = 1500 - basis.length - 22;
      return (ruimte > 40 ? `${basis}\nUitleg bij de vraag: ${question.u.slice(0, ruimte)}` : basis).slice(0, 1500);
    }

    async function vraagWaarom(entry, knop, uitkomst) {
      // Bezig vanaf de eerste klik, ook tijdens het opvragen van het plan: twee snelle klikken geven één aanroep.
      if (knop.getAttribute('aria-busy') === 'true') return;
      knop.setAttribute('aria-busy', 'true');
      try {
        const reden = 'Met Plus legt Comit uit waarom jouw antwoord niet klopt.';
        const plan = BES.plan ? await BES.plan().catch(() => null) : null;
        if (planVan(plan) !== 'plus') {
          uitkomst.classList.add('is-slot');
          toonComitSlot(uitkomst, reden);
          return;
        }
        uitkomst.classList.remove('is-slot');
        const gekozen = entry.options[entry.selected[0]]?.text;
        if (!gekozen) return;
        const sleutel = `${vraagSleutel(entry.question)}|${tekstHash(gekozen)}`;
        const bewaard = leesWaarom()[sleutel];
        if (typeof bewaard === 'string' && bewaard) { uitkomst.textContent = bewaard; return; }
        const fout = 'Comit kan nu even niet antwoorden. Probeer het later opnieuw.';
        const client = BES.auth?.client;
        if (!client?.functions) { uitkomst.textContent = fout; return; }
        knop.setAttribute('aria-disabled', 'true');
        uitkomst.classList.add('is-laden');
        uitkomst.textContent = 'Comit denkt even na.';
        const vraag = 'Leg in hooguit 4 zinnen uit waarom het gekozen antwoord van de student niet klopt bij deze oefenvraag, en wat het juiste antwoord anders maakt. Baseer je alleen op de oefenvraag, de opties en de uitleg die je meekrijgt.';
        try {
          const antwoord = await vraagComit(client, { vraag, context: waaromContext(entry.question, gekozen) });
          const tekst = antwoord.tekst;
          // Zit dit volgens Comit in Plus: de uitleg met de link naar Abonnement, niet bewaren.
          if (antwoord.plus) { uitkomst.classList.add('is-slot'); toonComitSlot(uitkomst, tekst || reden); }
          // Daglimiet van Comit: de melding tonen, maar niet bewaren.
          else if (tekst && antwoord.limiet) uitkomst.textContent = tekst;
          else if (tekst) { uitkomst.textContent = tekst; bewaarWaarom(sleutel, tekst); }
          else uitkomst.textContent = fout;
        } catch {
          uitkomst.textContent = fout;
        }
      } finally {
        knop.removeAttribute('aria-busy');
        knop.removeAttribute('aria-disabled');
        uitkomst.classList.remove('is-laden');
      }
    }

    // Klaar-meter (voor elk account): bovenaan Oefenen hoe klaar je bent voor dit vak op Normaal, van 0 tot 100
    // (assets/klaarmeter.js), met de twee snelste stappen omhoog. Zonder account niets.
    let klaarScript = null;
    function laadKlaarMeterScript() {
      if (typeof BES.klaarMeter === 'function') return Promise.resolve();
      if (!klaarScript) {
        klaarScript = new Promise((klaar, mislukt) => {
          const script = document.createElement('script');
          // Zelfde cachenummer als vak.js, zodat het meeloopt als de pagina's een nieuw nummer krijgen.
          const versie = /[?&]v=(\d+)/.exec(scriptBron)?.[1];
          script.src = new URL(`klaarmeter.js${versie ? `?v=${versie}` : ''}`, scriptBron).href;
          script.onload = () => (typeof BES.klaarMeter === 'function' ? klaar() : mislukt());
          script.onerror = () => { klaarScript = null; mislukt(); };
          document.head.append(script);
        });
      }
      return klaarScript;
    }

    function renderKlaarMeter() {
      const plek = byId('vak-instellingen');
      if (!plek) return;
      const owner = context?.owner;
      let kaart = byId('klaar-meter');
      if (!owner || !data.vragen.length || !context.authReady) { if (kaart) verbergBlok(kaart); return; }
      if (typeof BES.klaarMeter !== 'function') {
        if (kaart) verbergBlok(kaart);
        laadKlaarMeterScript().then(renderKlaarMeter, () => {});
        return;
      }
      // De kaart wordt één keer gemaakt en daarna bijgewerkt, zodat de balk vloeiend meegroeit; de kaart zelf schuift open als hij verschijnt.
      if (!kaart) {
        kaart = create('section', 'kaart klaar-meter');
        kaart.id = 'klaar-meter';
        kaart.setAttribute('aria-labelledby', 'klaar-kop');
        kaart.hidden = true;
        const kop = create('div', 'klaar-kop');
        const titel = create('h2', '', 'Klaar-meter');
        titel.id = 'klaar-kop';
        kop.append(titel);
        const getal = create('p', 'klaar-getal');
        getal.append(create('strong'), create('span', '', ' van 100'));
        const balk = create('span', 'klaar-balk');
        balk.setAttribute('aria-hidden', 'true');
        balk.append(create('span'));
        const score = create('div', 'klaar-score');
        score.append(getal, balk, create('p', 'klaar-noot', `${hasLevels ? 'Op Normaal. ' : ''}Geen voorspelling van je examencijfer.`));
        const inhoud = create('div', 'klaar-inhoud');
        inhoud.append(score, create('div', 'klaar-stappen'));
        kaart.append(kop, inhoud);
        plek.prepend(kaart);
      }
      const hoofdstukken = banks.get('normaal')?.get(owner)?.chapters || {};
      const rijen = Object.entries(hoofdstukken).map(([hoofdstuk, rij]) => ({
        hoofdstuk, beantwoord: rij.beantwoord, goed: rij.goed, laatst_goed: rij.laatstGoed, laatst_totaal: rij.laatstTotaal, bijgewerkt: rij.bijgewerkt
      }));
      const meter = BES.klaarMeter(data, rijen, Date.now());
      kaart.querySelector('.klaar-getal strong').textContent = String(meter.score);
      kaart.querySelector('.klaar-balk > span').style.width = `${meter.score}%`;
      const stappen = kaart.querySelector('.klaar-stappen');
      stappen.replaceChildren();
      if (meter.stappen.length) {
        stappen.append(create('p', 'klaar-stappen-kop', meter.stappen.length === 1 ? 'Snelste stap omhoog' : 'Twee snelste stappen omhoog'));
        const lijst = create('div', 'klaar-stappen-lijst');
        meter.stappen.forEach(stap => {
          const knop = create('button', 'klaar-stap');
          knop.type = 'button';
          knop.append(create('span', 'klaar-stap-tekst', BES.klaarStapTekst(stap)), create('span', 'klaar-stap-winst', `tot +${stap.winst}`));
          knop.setAttribute('aria-label', `${BES.klaarStapTekst(stap)}. Tot ${stap.winst} punten erbij. Start een training van dit hoofdstuk.`);
          knop.addEventListener('click', () => {
            const vragen = data.vragen.filter(question => question.h === stap.hoofdstuk);
            if (!vragen.length || screen !== 'keuzes') return;
            if (level !== 'normaal') setLevel('normaal');
            setMode('training');
            start(vragen, 'training', 'normaal', 0);
          });
          lijst.append(knop);
        });
        stappen.append(lijst);
      } else {
        stappen.append(create('p', 'klaar-stappen-kop', 'Je zit goed in dit vak'), create('p', 'klaar-noot', 'Herhaal af en toe een hoofdstuk, dan blijft het zitten.'));
      }
      toonBlok(kaart);
    }

    function selectTab(tab, focus = false) {
      // Opnieuw klikken op de tab die al open is, laat het paneel niet opnieuw invaden of knipperen.
      if (tab.getAttribute('aria-selected') !== 'true') {
        currentTab = tab.getAttribute('aria-controls');
        if (currentTab === 'paneel-hacks') renderVoorJou();
        if (currentTab === 'paneel-hoofdstukken') renderHoofdstukken();
        byId('vak-tabs').querySelectorAll('[role="tab"]').forEach(button => {
          const active = button === tab;
          button.setAttribute('aria-selected', String(active));
          button.tabIndex = active ? 0 : -1;
          button.classList.toggle('is-actief', active);
          const panel = byId(button.getAttribute('aria-controls'));
          panel.hidden = !active;
          if (active) fade(panel);
        });
      }
      if (focus) tab.focus();
      try { tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reducedMotion.matches ? 'auto' : 'smooth' }); } catch {}
    }

    document.title = `${data.naam} | Berie's Exam Space`;
    // Vakken van een andere richting (Maastricht): eigen label en terug naar de hub in plaats van naar een Psychologie-jaar.
    const terugNaar = typeof data.terug === 'string' && /^jaar-[a-z0-9]+.html$/.test(data.terug) ? `../../${data.terug}` : `../../jaar-${data.jaar}.html`;
    byId('vak-jaar').textContent = data.label || years[data.jaar];
    byId('vak-naam').textContent = data.naam;
    byId('vak-aantallen').textContent = `${countText(data.vragen.length)} over ${data.hoofdstukken.length} ${data.hoofdstukken.length === 1 ? 'hoofdstuk' : 'hoofdstukken'}.`;
    byId('vak-terug').dataset.terug = terugNaar;
    byId('vak-terug').href = terugNaar;
    if (!data.vragen.length) {
      byId('vak-instellingen').hidden = true;
      const empty = byId('vak-leeg');
      empty.replaceChildren(create('p', '', 'Voor dit vak staan nog geen vragen klaar.'));
      const back = create('a', 'terug', '← Terug naar het jaar');
      back.href = terugNaar;
      empty.append(back);
      empty.hidden = false;
    }

    const tabs = [...byId('vak-tabs').querySelectorAll('[role="tab"]')];
    tabs.forEach(tab => tab.addEventListener('click', () => selectTab(tab)));
    byId('vak-tabs').addEventListener('keydown', event => {
      const index = tabs.indexOf(document.activeElement);
      if (index < 0) return;
      const target = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
      if (target === null) return;
      event.preventDefault();
      selectTab(tabs[target], true);
    });
    // Het kaartje Duel met vrienden (duel-start.js) is geen modus maar opent een venster: het heeft geen data-modus.
    byId('modus-keuzes').addEventListener('click', event => {
      const button = event.target.closest('[data-modus]');
      if (button) chooseMode(button.dataset.modus);
    });
    byId('modus-keuzes').addEventListener('keydown', event => {
      const modeButtons = [...byId('modus-keuzes').querySelectorAll('[data-modus]')];
      const current = modeButtons.indexOf(document.activeElement);
      if (current < 0 || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? modeButtons.length - 1 : (current + step + modeButtons.length) % modeButtons.length;
      chooseMode(modeButtons[index].dataset.modus);
      // Mag de simulatie vandaag niet meer (Free), dan blijft de focus op de gekozen modus.
      (modeButtons.find(button => button.dataset.modus === mode) || modeButtons[index]).focus({ preventScroll: true });
    });
    if (hasLevels && byId('niveau-keuzes')) {
      const levelButtons = [...byId('niveau-keuzes').querySelectorAll('[data-niveau]')];
      levelButtons.forEach(button => button.addEventListener('click', () => {
        if (button.disabled) return;
        chooseLevel(button.dataset.niveau);
      }));
      byId('niveau-keuzes').addEventListener('keydown', event => {
        const enabled = levelButtons.filter(button => !button.disabled);
        const current = enabled.indexOf(document.activeElement);
        if (current < 0 || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
        const index = event.key === 'Home' ? 0 : event.key === 'End' ? enabled.length - 1 : (current + step + enabled.length) % enabled.length;
        chooseLevel(enabled[index].dataset.niveau);
        enabled[index].focus({ preventScroll: true });
      });
      setLevel('normaal');
    }
    if (BES.plan) BES.plan().then(planToepassen, () => {});
    const timeButtons = [...byId('tijd-keuzes').querySelectorAll('[data-tijd]')];
    timeButtons.forEach(button => button.addEventListener('click', () => setTime(button.dataset.tijd, true)));
    byId('tijd-keuzes').addEventListener('keydown', event => {
      const current = timeButtons.indexOf(document.activeElement);
      if (current < 0 || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? timeButtons.length - 1 : (current + 1) % timeButtons.length;
      setTime(timeButtons[index].dataset.tijd, true);
      timeButtons[index].focus({ preventScroll: true });
    });
    byId('tijd-per-vraag').addEventListener('input', event => {
      secondsPerQuestion = Number(event.target.value);
      updateStart();
    });
    byId('kies-alles').addEventListener('click', () => { data.hoofdstukken.forEach(({ id }) => { if (counts[id]) selected.add(id); }); renderChapters(); updateStart(); });
    byId('kies-niets').addEventListener('click', () => { selected.clear(); renderChapters(); updateStart(); });
    byId('start-oefening').addEventListener('click', () => {
      const pool = questionsFor(level);
      const gekozen = pool.filter(question => selected.has(question.h));
      const kort = mode === 'training' && ronde > 0 && gekozen.length > ronde;
      const questions = mode === 'simulatie' ? shuffle(pool).slice(0, 20) : kort ? shuffle(gekozen).slice(0, ronde) : gekozen;
      start(questions, mode, level, timed ? secondsPerQuestion : 0, kort);
    });
    byId('volgende-vraag').addEventListener('click', next);
    checkAnswer.addEventListener('click', confirmAnswer);
    byId('stop-oefening').addEventListener('click', () => { if (timeExpired()) return; toonBlok(byId('stop-bevestiging')); byId('stop-nee').focus(); });
    byId('stop-nee').addEventListener('click', () => { verbergBlok(byId('stop-bevestiging')); byId('stop-oefening').focus(); });
    byId('stop-ja').addEventListener('click', () => {
      if (timeExpired()) return;
      // Ook een afgebroken ronde: de fouten tot nu toe komen op de foutenlijst (alleen vragen met een bevestigd antwoord).
      herstelBevestigd();
      if (session?.owner === context) bewaarFouten(session.questions.filter(entry => entry.selected !== null), correctAnswer);
      session = null;
      showScreen('keuzes');
      byId('start-oefening').focus();
      scheduleSync();
    });
    byId('fouten-opnieuw').addEventListener('click', () => { if (lastRun) start(lastRun.wrong, 'training', lastRun.level, lastRun.secondsPerQuestion, lastRun.kort); });
    byId('opnieuw').addEventListener('click', () => {
      if (!lastRun) return;
      const questions = lastRun.mode === 'simulatie' ? shuffle(questionsFor(lastRun.level)).slice(0, 20) : lastRun.questions;
      start(questions, lastRun.mode, lastRun.level, lastRun.secondsPerQuestion, lastRun.kort);
    });
    window.addEventListener('focus', updateClock);
    document.addEventListener('visibilitychange', updateClock);
    byId('terug-vak').addEventListener('click', () => { session = null; showScreen('keuzes'); byId('start-oefening').focus(); });
    document.addEventListener('keydown', event => {
      if (reportDialog.open || !session || screen !== 'oefenen' || currentTab !== 'paneel-oefenen' || event.repeat || event.ctrlKey || event.metaKey || event.altKey || !byId('stop-bevestiging').hidden) return;
      const target = event.target;
      if (target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      if (/^[0-9]$/.test(event.key)) { event.preventDefault(); answer(event.key === '0' ? 9 : Number(event.key) - 1); }
      // Enter op een antwoord bij een vraag met meerdere antwoorden: bevestigen in plaats van de optie weer uit te zetten.
      else if (event.key === 'Enter' && (!target.closest?.('a, button, summary, [role="tab"], [role="radio"], [role="checkbox"]') || (target.closest?.('#opties') && !checkAnswer.hidden))) {
        event.preventDefault();
        if (!checkAnswer.hidden) confirmAnswer();
        else next();
      }
    });

    renderChapters();
    renderSimulation();
    renderContent();
    setMode('training');
    setTime('zonder');
    // Training, Normaal en Zonder tijd staan al klaar: meteen alle stappen tonen, zodat je direct per hoofdstuk kan kiezen.
    steps.slice(1).forEach(name => revealStep(name, false));
    revealStep('start', false);
    let authEvents = 0;
    window.addEventListener('bes:auth', event => { authEvents += 1; setAccount(event.detail?.user); });
    const initialEvents = authEvents;
    Promise.resolve(BES.auth?.gereed).then(() => BES.auth?.gebruiker?.()).then(user => {
      if (initialEvents === authEvents) setAccount(user);
    }).catch(() => { if (initialEvents === authEvents) setAccount(null); });
    BES.vak = {
      get niveau() { return level; },
      get voortgang() { return structuredClone(context.chapters); },
      get laatsteSimulatie() { return context.simulation ? { ...context.simulation } : null; },
      schud: shuffle
    };
    // Duel met vrienden (assets/duel-start.js): het vak en de gekozen hoofdstukken, als begin van de keuze in het venster.
    window.BES.vakKeuze = () => ({ vak: data.id, hoofdstukken: [...selected] });
    // duel-toegang.js eerst: die zegt of dit account het duel mag zien (async = false houdt de volgorde vast).
    ['duel-toegang.js?v=2', 'duel-start.js?v=12'].forEach(bestand => {
      const duelScript = document.createElement('script');
      duelScript.src = new URL(bestand, scriptBron).href;
      duelScript.async = false;
      document.head.append(duelScript);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
