// Motore delle app: disegna la definizione APP e conserva i dati. Usato nell'anteprima e nell'app esportata.
{
let APP = window.APP, mod = false, sel = null, nav = 0;
const PREV = window.PREV, $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IC = window.ICONE;
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n] || IC.stella}"/></svg>`;

/* dati: memoria nell'anteprima, localStorage nell'app */
const mem = {}, KEY = () => 'app:' + APP.id + ':';
const leggi = (k, d) => { try { const v = PREV ? mem[k] : localStorage.getItem(KEY() + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const scrivi = (k, v) => { try { v = JSON.stringify(v); PREV ? mem[k] = v : localStorage.setItem(KEY() + k, v); return true; } catch { avviso('Spazio esaurito: elimina qualche elemento.'); return false; } };
let ta; const avviso = t => { $('#av').textContent = t; clearTimeout(ta); ta = setTimeout(() => $('#av').textContent = '', 3500); };
const oggi = (d = new Date()) => d.toLocaleDateString('sv');
const num = (x, n) => Number.isFinite(x) ? x.toLocaleString('it-IT', { maximumFractionDigits: n ?? 2, minimumFractionDigits: n ?? 0 }) : '–';
const dataIt = s => { const [y, m, d] = String(s).split('-').map(Number); return d ? new Date(y, m - 1, d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const mesc = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* testo con grassetto, elenchi e LaTeX */
const tex = (s, d) => { try { return katex.renderToString(s, { displayMode: d, throwOnError: false }); } catch { return '<code>' + esc(s) + '</code>'; } };
function rt(src) {
  const m = [], put = (s, d) => '\u0001' + (m.push([s, d]) - 1) + '\u0002';
  let s = String(src ?? '').replace(/[\u0001\u0002]/g, '').replace(/\$\$([\s\S]+?)\$\$/g, (_, x) => put(x, true)).replace(/\$([^$\n]+?)\$/g, (_, x) => put(x, false));
  s = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/\n{2,}/).map(p => p.split('\n').every(l => /^\s*[-•] /.test(l)) ? '<ul>' + p.split('\n').map(l => '<li>' + l.replace(/^\s*[-•] /, '') + '</li>').join('') + '</ul>' : '<p>' + p.replace(/\n/g, '<br>') + '</p>').join('');
  return s.replace(/\u0001(\d+)\u0002/g, (_, i) => tex(...m[i]));
}
const rl = s => rt(s).replace(/^<p>|<\/p>$/g, '');

const calcola = window.CALCOLA;

/* blocchi */
const U = {}, blocchi = () => APP.schermate.flatMap(s => s.blocchi), trova = id => blocchi().find(b => b.id === id);
const st = b => (U[b.id] ||= {}), righe = b => leggi(b.id, null) ?? (b.esempi || []).map((e, i) => ({ ...e, _: 'e' + i }));
const btn = (l, a, d = {}, k = '') => `<button type="button" class="b ${k}" data-a="${a}" ${Object.entries(d).map(([x, y]) => `data-${x}="${esc(y)}"`).join(' ')}>${l}</button>`;
const mostra = (c, v) => c.tipo === 'numero' ? (v === '' || v == null ? '' : num(+v) + (c.unita ? ' ' + esc(c.unita) : '')) : c.tipo === 'data' ? dataIt(v) : c.tipo === 'spunta' ? '' : esc(v);
const TP = {
  testo: b => rt(b.testo),
  pulsante: b => /^https:\/\//.test(b.link || '') ? `<a class="b p" style="display:block;text-align:center;text-decoration:none" target="_blank" rel="noopener" href="${esc(b.link)}">${esc(b.etichetta)}</a>` : `<button class="b p" style="width:100%" data-a="vai" data-s="${esc(b.vai)}">${esc(b.etichetta)}</button>`,
  elenco(b) {
    const u = st(b), C = b.campi, sc = C.find(c => c.tipo === 'scelta'), sp = C.find(c => c.tipo === 'spunta'), ti = C.find(c => c.tipo === 'testo') || C[0]; let R = righe(b); const tutte = R.length;
    if (u.f) R = R.filter(r => r[sc?.id] === u.f); if (u.q) R = R.filter(r => C.some(c => String(r[c.id] ?? '').toLowerCase().includes(u.q)));
    const da = C.find(c => c.tipo === 'data'); R = [...R]; if (da) R.sort((x, y) => String(y[da.id] || '').localeCompare(String(x[da.id] || ''))); if (sp) R.sort((x, y) => !!x[sp.id] - !!y[sp.id]);
    const V = R.slice(0, u.n || 30);
    return (sc && tutte > 3 ? `<div class="r" style="gap:8px">${['', ...sc.opzioni].map(o => `<button class="chip" data-a="filtra" data-v="${esc(o)}" aria-pressed="${(u.f || '') === o}">${esc(o || 'Tutti')}</button>`).join('')}</div>` : '') + (tutte > 7 ? `<input type="search" data-q placeholder="Cerca" aria-label="Cerca" id="q-${b.id}" value="${esc(u.q || '')}" style="margin-bottom:10px">` : '') +
      `<div>${V.map(r => `<div class="v ${sp && r[sp.id] ? 'ok' : ''}">${sp ? `<input type="checkbox" data-a="spunta" data-r="${esc(r._)}" data-c="${esc(sp.id)}" ${r[sp.id] ? 'checked' : ''} aria-label="${esc(sp.nome)}">` : ''}<button data-a="riga" data-r="${esc(r._)}"><span>${mostra(ti, r[ti.id]) || 'Senza nome'}</span><small>${C.filter(c => c !== ti).map(c => mostra(c, r[c.id])).filter(Boolean).join(' · ')}</small></button></div>`).join('') || '<p class="m">Ancora niente qui.</p>'}</div>` + (R.length > V.length ? btn('Mostra altri', 'altri') : '') +
      C.filter(c => c.tipo === 'numero' && c.totale).map(c => `<div class="out"><span>Totale ${esc(c.nome.toLowerCase())}</span><b>${num(R.reduce((a, r) => a + (+r[c.id] || 0), 0))} ${esc(c.unita || '')}</b></div>`).join('') + `<div class="r">${btn('Aggiungi', 'riga', {}, 'p')}</div>`;
  },
  grafico(b) {
    const f = trova(b.fonte); if (f?.tipo !== 'elenco') return '<p class="m">Scegli da quale elenco prendere i dati.</p>';
    const g = {}, c = f.campi.find(x => x.id === b.categoria), v = f.campi.find(x => x.id === b.valore);
    for (const r of righe(f)) { let k = r[c?.id]; if (k == null || k === '') k = 'Altro'; if (c?.tipo === 'data') k = String(k).slice(0, 7); g[k] = (g[k] || 0) + (v ? +r[v.id] || 0 : 1); }
    let E = Object.entries(g); if (!E.length) return '<p class="m">Il grafico compare quando aggiungi dati.</p>'; E = c?.tipo === 'data' ? E.sort((a, z) => a[0].localeCompare(z[0])).slice(-12) : E.sort((a, z) => z[1] - a[1]).slice(0, 10);
    const M = Math.max(...E.map(e => Math.abs(e[1])), 1e-9);
    return E.map(([k, x]) => `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;gap:10px"><span>${esc(c?.tipo === 'data' && /^\d{4}-\d\d$/.test(k) ? new Date(k + '-15').toLocaleDateString('it-IT', { month: 'short', year: 'numeric' }) : k)}</span><b>${num(x)} ${esc(v?.unita || '')}</b></div><div class="bar"><i style="width:${Math.abs(x) / M * 100}%"></i></div></div>`).join('');
  },
  flashcard(b) {
    const u = st(b), D = leggi(b.id, { mie: [], voti: {} }), C = [...b.carte.map((c, i) => ({ ...c, k: 'b' + i })), ...D.mie]; if (!C.length) return '<p class="m">Nessuna carta.</p>' + btn('Aggiungi carta', 'carta');
    if (!u.o || u.o.some(k => !C.find(c => c.k === k))) { u.o = mesc(C).sort((x, y) => (D.voti[x.k] ?? 0) - (D.voti[y.k] ?? 0)).map(c => c.k); u.i = 0; u.g = 0; }
    if (u.i >= u.o.length) return `<p>Mazzo finito. Ne sapevi ${u.ok || 0} su ${u.o.length}.</p>${btn('Ricomincia', 'ricarte', {}, 'p')}`;
    const c = C.find(c => c.k === u.o[u.i]);
    return `<p class="m">${u.i + 1} di ${u.o.length}</p><button class="f" data-a="gira"><span>${rt(u.g ? c.retro : c.fronte)}</span></button><div class="r">${u.g ? btn('Da rivedere', 'vc', { v: 0 }) + btn('La sapevo', 'vc', { v: 1 }, 'p') : btn('Mostra risposta', 'gira', {}, 'p') + btn('Aggiungi carta', 'carta')}</div>`;
  },
  quiz(b) {
    const u = st(b), Q = b.domande; if (!Q.length) return '<p class="m">Nessuna domanda.</p>'; u.i ??= 0; u.p ??= 0; const best = leggi(b.id, null);
    if (u.i >= Q.length) return `<div class="big">${u.p}/${Q.length}</div><p class="m">Miglior risultato: ${+best || 0}/${Q.length}</p>${btn('Riprova', 'requiz', {}, 'p')}`;
    const q = Q[u.i];
    return `<p class="m">Domanda ${u.i + 1} di ${Q.length}</p>${rt(q.domanda)}${q.opzioni.map((o, i) => `<button class="op ${u.s == null ? '' : i === q.giusta ? 'si' : i === u.s ? 'no' : ''}" data-a="risp" data-i="${i}">${rl(o)}</button>`).join('')}` + (u.s != null ? `<p><b>${u.s === q.giusta ? 'Giusto.' : 'Non è questa.'}</b> ${rl(q.spiega || '')}</p>${btn('Avanti', 'avq', {}, 'p')}` : '');
  },
  calcolatrice(b) { const v = leggi(b.id, {}); return b.ingressi.map(x => `<label for="${b.id}-${x.id}">${esc(x.nome)}${x.unita ? ` (${esc(x.unita)})` : ''}</label><input id="${b.id}-${x.id}" data-ing="${esc(x.id)}" type="text" inputmode="decimal" value="${esc(v[x.id] ?? String(x.valore ?? '').replace('.', ','))}">`).join('') + `<div data-out style="margin-top:14px">${esiti(b)}</div>`; },
  timer(b) { const t = leggi(b.id, {}), r = resta(b); return `<div class="big" data-tempo="${b.id}">${hms(r)}</div><div class="r">${t.fine ? btn('Pausa', 'tp') : btn(r < b.minuti * 60 && r > 0 ? 'Riprendi' : 'Avvia', 'tv', {}, 'p')}${btn('Azzera', 'tz')}</div>`; },
  obiettivo(b) {
    const D = leggi(b.id, {}), n = +D[oggi()] || 0, G = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; }); let s = 0; for (const d = new Date(); ; d.setDate(d.getDate() - 1)) { if ((+D[oggi(d)] || 0) >= b.meta) s++; else if (oggi(d) !== oggi()) break; if (s > 3650) break; }
    return `<div style="display:flex;justify-content:space-between;align-items:end;gap:12px"><div><span class="big">${num(n)}</span> <span class="m">di ${num(b.meta)} ${esc(b.unita)}</span></div><span class="m">${s} ${s === 1 ? 'giorno' : 'giorni'} di fila</span></div><div class="r">${btn('−', 'ob', { v: -1 })}${btn('+', 'ob', { v: 1 }, 'p')}</div><div class="gg">${G.map(d => `<div><i style="--h:${Math.min(100, (+D[oggi(d)] || 0) / b.meta * 100)}%"></i>${d.toLocaleDateString('it-IT', { weekday: 'short' })}</div>`).join('')}</div>`;
  },
  personalizzato: b => `<iframe data-pers="${b.id}" sandbox="allow-scripts" title="${esc(b.titolo || 'Contenuto')}"></iframe>`
};
const valori = b => { const v = leggi(b.id, {}); return Object.fromEntries(b.ingressi.map(x => [x.id, parseFloat(String(v[x.id] ?? x.valore ?? '').replace(/\s/g, '').replace(',', '.'))])); };
const esiti = b => { const v = valori(b); return b.risultati.map(r => { const x = calcola(r.formula, v); if (r.id) v[r.id] = x; return `<div class="out"><span>${esc(r.nome)}</span><b>${num(x, r.decimali ?? 2)} ${esc(r.unita || '')}</b></div>`; }).join(''); };
const hms = s => { s = Math.ceil(s); const h = s / 3600 | 0; return (h ? h + ':' : '') + [(s / 60 | 0) % 60, s % 60].map(x => String(x).padStart(2, '0')).join(':'); };
const resta = b => { const t = leggi(b.id, {}); return t.fine ? Math.max(0, (t.fine - Date.now()) / 1000) : t.resta ?? b.minuti * 60; };
setInterval(() => { for (const e of document.querySelectorAll('[data-tempo]')) { const b = trova(e.dataset.tempo); if (!b || !leggi(b.id, {}).fine) continue; const r = resta(b); e.textContent = hms(r); if (!r) { scrivi(b.id, {}); navigator.vibrate?.([300, 150, 300]); avviso((b.titolo || 'Timer') + ': tempo scaduto.'); blocco(b); } } }, 500);

/* blocchi personalizzati: isolati, senza rete, con salvataggio tramite messaggi */
function montaPers() {
  for (const f of document.querySelectorAll('iframe[data-pers]')) { if (f.srcdoc) continue; const b = trova(f.dataset.pers), c = getComputedStyle(document.body), h = document.createElement('i'); h.style.color = 'var(--forte)'; document.body.append(h); const forte = getComputedStyle(h).color; h.style.color = 'var(--linea)'; const linea = getComputedStyle(h).color; h.style.color = 'var(--carta)'; const carta = getComputedStyle(h).color; h.remove();
    f.srcdoc = `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data:"><meta name="viewport" content="width=device-width"><style>:root{color-scheme:${matchMedia('(prefers-color-scheme:dark)').matches && APP.tema !== 'chiaro' || APP.tema === 'scuro' ? 'dark' : 'light'};--accento:${forte};--testo:${c.color};--sfondo:${c.backgroundColor};--linea:${linea};--carta:${carta}}*{box-sizing:border-box}body{margin:0;padding:1px 0;background:var(--sfondo);color:var(--testo);font:${c.fontSize}/1.5 system-ui,sans-serif;overflow-wrap:anywhere}${b.pieno ? 'html,body{height:100%}body{padding:0}' : ''}button,input,select,textarea{font:inherit;min-height:44px}</style><script>const app={d:${JSON.stringify(leggi(b.id, {})).replace(/</g, '\\u003c')},leggi(k,x){return this.d[k]===undefined?x:this.d[k]},salva(k,v){this.d[k]=v;parent.postMessage({salva:this.d},'*')}};addEventListener('load',()=>new ResizeObserver(()=>parent.postMessage({alto:document.body.scrollHeight},'*')).observe(document.body))<\/script><body>${b.html}`; }
}
addEventListener('message', e => {
  if (PREV && e.source === parent) { const d = e.data || {}; if (d.app) { APP = d.app; } if ('mod' in d) mod = d.mod; if ('sel' in d) sel = d.sel; if ('nav' in d) nav = d.nav; if ('carica' in d) Object.assign(mem, d.carica); const y = $('main')?.scrollTop; tutto(); if (y) $('main').scrollTop = y; if (d.sel) document.querySelector('.k.sel')?.scrollIntoView({ block: 'nearest' }); return; }
  for (const f of document.querySelectorAll('iframe[data-pers]')) if (f.contentWindow === e.source) { if (e.data?.alto > 0) f.style.height = Math.min(4000, +e.data.alto) + 'px'; if (e.data?.salva && typeof e.data.salva === 'object') scrivi(f.dataset.pers, e.data.salva); }
});

/* disegno */
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const corpo = b => { let h; try { h = (TP[b.tipo] || (() => ''))(b); } catch { h = '<p class="m">Questo blocco è incompleto.</p>'; } return (b.titolo ? `<h2>${esc(b.titolo)}</h2>` : '') + h; };
const blocco = b => { const e = document.querySelector(`.k[data-id="${b.id}"]`); if (e) { e.innerHTML = corpo(b); montaPers(); } for (const g of APP.schermate[nav].blocchi) if (g.tipo === 'grafico' && g.fonte === b.id) blocco(g); };
function tutto() {
  const R = document.documentElement; R.dataset.tema = APP.tema || 'auto'; R.style.setProperty('--acc', APP.colore); R.style.setProperty('--on', lum(APP.colore) > .36 ? '#111' : '#fff'); R.style.setProperty('--r', { netti: '3px', morbidi: '10px', tondi: '18px' }[APP.angoli] || '10px'); R.style.setProperty('--f', APP.testo === 'grande' ? '18px' : '16px');
  document.title = APP.nome; document.body.className = mod ? 'mod' : ''; nav = Math.max(0, Math.min(nav, APP.schermate.length - 1)); const s = APP.schermate[nav];
  $('#top').innerHTML = `${ico(APP.icona)}<b>${esc(APP.schermate.length > 1 && nav ? s.nome : APP.nome)}</b>${PREV ? '' : `<button data-a="menu" aria-label="Menu">${'<svg class="i" viewBox="0 0 24 24"><path d="M12 5h.1M12 12h.1M12 19h.1" stroke-width="3"/></svg>'}</button>`}`;
  $('nav').innerHTML = APP.schermate.length > 1 ? APP.schermate.map((x, i) => `<button data-a="nav" data-i="${i}" ${i === nav ? 'aria-current="page"' : ''}>${ico(x.icona)}${esc(x.nome)}</button>`).join('') : '';
  $('main').className = s.blocchi.length === 1 && s.blocchi[0].pieno ? 'pieno' : '';
  $('main').innerHTML = `<div id="g" class="${s.blocchi.length < 3 ? 'poche' : ''}">${s.blocchi.map(b => `<section class="k ${b.largo ? 'largo' : ''} ${b.tipo === 'testo' && !b.titolo || b.tipo === 'pulsante' ? 'nudo' : ''} ${b.id === sel && mod ? 'sel' : ''}" data-id="${b.id}">${corpo(b)}</section>`).join('') || '<p class="m">Schermata vuota.</p>'}</div>`;
  montaPers();
}
const dlg = (h, ok) => { $('#dlg').innerHTML = `<form>${h}</form>`; $('#dlg').hidden = false; const f = $('#dlg form'), v = () => { if (ok(new FormData(f)) !== false) chiudi(); }; f.onsubmit = e => e.preventDefault(); f.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); v(); } }; const b = f.querySelector('[data-ok]'); if (b) b.onclick = v; }, chiudi = () => { $('#dlg').hidden = true; $('#dlg').innerHTML = ''; };

const A = {
  nav: d => { nav = +d.i; chiudi(); tutto(); $('main').scrollTop = 0; if (PREV) parent.postMessage({ nav }, '*'); }, vai: d => { const i = APP.schermate.findIndex(s => s.id === d.s); if (i >= 0) A.nav({ i }); },
  chiudi, filtra: (d, b) => { st(b).f = d.v; blocco(b); }, altri: (d, b) => { st(b).n = (st(b).n || 30) + 50; blocco(b); },
  spunta: (d, b) => { const R = clona(righe(b)); const r = R.find(x => x._ === d.r); r[d.c] = !r[d.c]; scrivi(b.id, R); blocco(b); },
  riga: (d, b) => { const r = righe(b).find(x => x._ === d.r) || {};
    dlg(`<h2>${d.r ? 'Modifica' : 'Aggiungi'}</h2>${b.campi.map(c => { const v = r[c.id] ?? (c.tipo === 'data' && !d.r ? oggi() : ''), n = `id="c-${esc(c.id)}" name="${esc(c.id)}"`; return c.tipo === 'spunta' ? `<label style="display:flex;gap:12px;align-items:center"><input type="checkbox" ${n} ${v ? 'checked' : ''}>${esc(c.nome)}</label>` : `<label for="c-${esc(c.id)}">${esc(c.nome)}${c.unita ? ` (${esc(c.unita)})` : ''}</label>` + (c.tipo === 'nota' ? `<textarea ${n}>${esc(v)}</textarea>` : c.tipo === 'scelta' ? `<select ${n}>${c.opzioni.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>` : c.tipo === 'data' ? `<input type="date" ${n} value="${esc(v)}">` : c.tipo === 'numero' ? `<input type="text" inputmode="decimal" ${n} value="${esc(String(v).replace('.', ','))}">` : `<input ${n} value="${esc(v)}">`); }).join('')}<div class="r"><button type="button" class="b p" data-ok>Salva</button>${btn('Annulla', 'chiudi')}</div>${d.r ? btn('Elimina', 'via', { r: d.r, id: b.id }) : ''}`, F => {
      const o = { _: r._ || uid() }; for (const c of b.campi) { let v = c.tipo === 'spunta' ? F.has(c.id) : String(F.get(c.id) ?? '').trim(); if (c.tipo === 'numero' && v !== '') { v = parseFloat(v.replace(/\s/g, '').replace(',', '.')); if (!Number.isFinite(v)) { avviso(`${c.nome}: scrivi un numero.`); return false; } } o[c.id] = v; }
      if (!b.campi.some(c => c.tipo !== 'data' && c.tipo !== 'scelta' && o[c.id] !== '' && o[c.id] !== false)) { avviso('Compila almeno un campo.'); return false; }
      const R = clona(righe(b)), i = R.findIndex(x => x._ === o._); i < 0 ? R.unshift(o) : R[i] = o; if (!scrivi(b.id, R)) return false; blocco(b); }); },
  via: d => { const b = trova(d.id); scrivi(b.id, righe(b).filter(x => x._ !== d.r)); chiudi(); blocco(b); },
  gira: (d, b) => { st(b).g = !st(b).g; blocco(b); }, ricarte: (d, b) => { U[b.id] = {}; blocco(b); },
  vc: (d, b) => { const u = st(b), D = clona(leggi(b.id, { mie: [], voti: {} })), k = u.o[u.i]; D.voti[k] = +d.v ? (D.voti[k] || 0) + 1 : -1; scrivi(b.id, D); u.ok = (u.ok || 0) + +d.v; u.i++; u.g = 0; blocco(b); },
  carta: (d, b) => dlg(`<h2>Nuova carta</h2><label for="fr">Fronte</label><textarea id="fr" name="a" required></textarea><label for="re">Retro</label><textarea id="re" name="b" required></textarea><div class="r"><button type="button" class="b p" data-ok>Salva</button>${btn('Annulla', 'chiudi')}</div>`, F => { if (!F.get('a').trim() || !F.get('b').trim()) { avviso('Compila fronte e retro.'); return false; } const D = clona(leggi(b.id, { mie: [], voti: {} })), k = uid(); D.mie.push({ k, fronte: F.get('a'), retro: F.get('b') }); scrivi(b.id, D); if (st(b).o) st(b).o.push(k); blocco(b); }),
  risp: (d, b) => { const u = st(b); if (u.s != null) return; u.s = +d.i; if (u.s === b.domande[u.i].giusta) u.p++; blocco(b); }, avq: (d, b) => { const u = st(b); u.i++; u.s = null; if (u.i >= b.domande.length) scrivi(b.id, Math.max(u.p, +leggi(b.id, 0) || 0)); blocco(b); }, requiz: (d, b) => { U[b.id] = {}; blocco(b); },
  tv: (d, b) => { scrivi(b.id, { fine: Date.now() + (resta(b) || b.minuti * 60) * 1000 }); blocco(b); }, tp: (d, b) => { scrivi(b.id, { resta: resta(b) }); blocco(b); }, tz: (d, b) => { scrivi(b.id, {}); blocco(b); },
  ob: (d, b) => { const D = clona(leggi(b.id, {})); D[oggi()] = Math.max(0, (+D[oggi()] || 0) + d.v * (b.passo || 1)); scrivi(b.id, D); blocco(b); },
  menu: () => dlg(`<h2>${esc(APP.nome)}</h2><p class="m">I dati sono salvati solo su questo dispositivo. Esporta ogni tanto una copia.</p><input type="file" id="imp" hidden><div class="r">${btn('Esporta dati', 'esporta', {}, 'p')}${btn('Importa dati', 'importa')}</div>${btn('Chiudi', 'chiudi')}`, () => {}),
  esporta: () => { const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(KEY())) d[k.slice(KEY().length)] = JSON.parse(localStorage.getItem(k)); } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: APP.id, dati: d })], { type: 'application/json' })); a.download = `dati-${oggi()}.json`; document.body.append(a); a.click(); a.remove(); chiudi(); },
  importa: () => $('#imp').click()
};
const clona = x => JSON.parse(JSON.stringify(x));
document.addEventListener('click', e => {
  const k = e.target.closest('.k'); if (mod && k) { e.preventDefault(); sel = k.dataset.id; document.querySelectorAll('.k').forEach(x => x.classList.toggle('sel', x === k)); return parent.postMessage({ sel }, '*'); }
  const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset, k && trova(k.dataset.id));
});
document.addEventListener('input', e => { const t = e.target, k = t.closest('.k'), b = k && trova(k.dataset.id); if (!b) return;
  if (t.dataset.ing) { const v = { ...leggi(b.id, {}), [t.dataset.ing]: t.value }; scrivi(b.id, v); k.querySelector('[data-out]').innerHTML = esiti(b); }
  if ('q' in t.dataset) { st(b).q = t.value.toLowerCase(); const p = t.selectionStart; blocco(b); const n = k.querySelector('[data-q]'); if (n) { n.focus(); n.setSelectionRange(p, p); } } });
document.addEventListener('change', async e => { if (e.target.id !== 'imp' || !e.target.files[0]) return; try { const j = JSON.parse(await e.target.files[0].text()); if (j.app !== APP.id || !j.dati) throw 0; for (const k in j.dati) scrivi(k, j.dati[k]); chiudi(); tutto(); avviso('Dati importati.'); } catch { avviso("Questo file non contiene dati di quest'app."); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });
document.body.innerHTML = '<div id="top"></div><div id="mid"><main></main><nav aria-label="Schermate"></nav></div><div id="dlg" hidden></div><div id="av" role="status"></div>';
tutto();
if (PREV) parent.postMessage({ pronto: 1 }, '*'); else navigator.storage?.persist?.().catch(() => {});
}
