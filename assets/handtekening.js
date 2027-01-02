// Getekende handtekeningen: inpakken voor de database en weer tonen als svg (steunbrief.html, admin.html, handtekeningen.html).
// Vorm: { b: breedte gedeeld door hoogte van het tekenvak, l: [[[x, y], ...], ...] } met x en y van 0 tot 1.
(() => {
  'use strict';
  const BES = window.BES = window.BES || {};
  const MEEST = 1500;
  const rond = n => Math.round(n * 1000) / 1000;

  // Punten die bijna op elkaar liggen gaan eruit, zodat een handtekening klein blijft.
  const inpakken = (lijnen, verhouding) => {
    for (let marge = .004; ; marge *= 1.5) {
      const l = lijnen.map(punten => {
        const uit = [];
        punten.forEach(([x, y], i) => {
          const vorige = uit[uit.length - 1];
          if (!vorige || i === punten.length - 1 || Math.hypot((x - vorige[0]) * verhouding, y - vorige[1]) >= marge) uit.push([rond(x), rond(y)]);
        });
        return uit;
      });
      if (l.reduce((som, punten) => som + punten.length, 0) <= MEEST || marge > .2) return { b: Math.round(verhouding * 100) / 100, l };
    }
  };

  // Alleen echte getallen binnen het vak; al het andere valt weg. Geeft lijnen in een vak van (100 x verhouding) bij 100.
  const uitpakken = inkt => {
    const b = Math.min(12, Math.max(.5, Number(inkt?.b) || 2.5));
    const ok = n => typeof n === 'number' && n >= 0 && n <= 1;
    return (Array.isArray(inkt?.l) ? inkt.l : [])
      .map(punten => (Array.isArray(punten) ? punten : []).filter(p => Array.isArray(p) && ok(p[0]) && ok(p[1])).map(([x, y]) => [x * b * 100, y * 100]))
      .filter(punten => punten.length);
  };

  // Het vak strak om de inkt, met een beetje lucht.
  const vak = lijnen => {
    const alle = lijnen.flat(), xs = alle.map(p => p[0]), ys = alle.map(p => p[1]);
    const x = Math.min(...xs) - 4, y = Math.min(...ys) - 4;
    return { x, y, b: Math.max(...xs) + 4 - x, h: Math.max(...ys) + 4 - y };
  };

  const NS = 'http://www.w3.org/2000/svg';
  const pad = punten => {
    const r = n => n.toFixed(1);
    let d = `M${r(punten[0][0])} ${r(punten[0][1])}`;
    if (punten.length === 1) return d + 'l.1 0';
    for (let i = 1; i < punten.length - 1; i++) d += `Q${r(punten[i][0])} ${r(punten[i][1])} ${r((punten[i][0] + punten[i + 1][0]) / 2)} ${r((punten[i][1] + punten[i + 1][1]) / 2)}`;
    const eind = punten[punten.length - 1];
    return d + `L${r(eind[0])} ${r(eind[1])}`;
  };
  // Vult een svg met de handtekening. Geeft false als er niets getekend is.
  const vul = (svg, inkt) => {
    const lijnen = uitpakken(inkt);
    if (!lijnen.length) { svg.replaceChildren(); return false; }
    const v = vak(lijnen);
    svg.setAttribute('viewBox', `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.b.toFixed(1)} ${v.h.toFixed(1)}`);
    svg.replaceChildren(...lijnen.map(punten => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', pad(punten));
      p.setAttribute('pathLength', '1');
      return p;
    }));
    return true;
  };

  BES.inkt = { inpakken, uitpakken, vak, vul };
})();
