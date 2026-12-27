// Icone e formule, condivise tra editor e app.
window.ICONE = { casa: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', lista: 'M9 6h11M9 12h11M9 18h11M4 6h.1M4 12h.1M4 18h.1', libro: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13', matita: 'M4 20l1-5L16 4l4 4L9 19z', carte: 'M3 8h13v11H3zM7 8V5h14v11h-5', grafico: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6', orologio: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', calcolo: 'M6 3h12v18H6zM9 7h6M9 12h.1M12 12h.1M15 12h.1M9 16h.1M12 16h.1M15 16h.1', cuore: 'M12 20C4 14 3 10 5 7s6-2 7 1c1-3 5-4 7-1s1 7-7 13z', stella: 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 17l-5.600 3 1.300-6.200L3 9.500l6.300-.7z', soldi: 'M3 6h18v12H3zM12 15a3 3 0 100-6 3 3 0 000 6z', persona: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0', sole: 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5', peso: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12', carrello: 'M3 4h3l2 11h10l2-8H7M9 20h.1M17 20h.1', spunta: 'M4 12l5 5L20 6' };
{
/* formule della calcolatrice: interprete proprio, nessun codice eseguito */
const FN = { sqrt: Math.sqrt, ln: Math.log, log: Math.log10, exp: Math.exp, abs: Math.abs, min: Math.min, max: Math.max, round: Math.round, floor: Math.floor, ceil: Math.ceil };
function calcola(src, v) {
  const t = String(src).toLowerCase().match(/\d+\.?\d*(?:e-?\d+)?|\.\d+|[a-z_]\w*|[-+*/^(),]|\S/g) || []; let i = 0;
  const E = () => { let a = T(); while (t[i] === '+' || t[i] === '-') a = t[i++] === '+' ? a + T() : a - T(); return a; };
  const T = () => { let a = U(); while (t[i] === '*' || t[i] === '/') a = t[i++] === '*' ? a * U() : a / U(); return a; };
  const U = () => t[i] === '-' ? (i++, -U()) : t[i] === '+' ? (i++, U()) : P();
  const P = () => { const a = A(); return t[i] === '^' ? (i++, a ** U()) : a; };
  const A = () => { const x = t[i++];
    if (x === '(') { const a = E(); if (t[i++] !== ')') throw 0; return a; }
    if (/^[\d.]/.test(x)) return +x;
    if (t[i] === '(' && Object.hasOwn(FN, x)) { i++; const a = [E()]; while (t[i] === ',') { i++; a.push(E()); } if (t[i++] !== ')') throw 0; return FN[x](...a); }
    if (Object.hasOwn(v, x)) return v[x]; if (x === 'pi') return Math.PI; throw 0; };
  try { const r = E(); return i === t.length ? r : NaN; } catch { return NaN; }
}
window.CALCOLA = calcola;
}
