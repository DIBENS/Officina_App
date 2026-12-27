{
const $ = s => document.querySelector(s), IC = window.ICONE;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), clone = x => JSON.parse(JSON.stringify(x));
const P = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, ico = n => P(IC[n] || IC.stella);
let tt; const toast = m => { $('#toast').textContent = m; clearTimeout(tt); tt = setTimeout(() => $('#toast').textContent = '', 4500); };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, su = h => lum(h) > .36 ? '#111111' : '#ffffff';

/* ---------- tipi di blocco ---------- */
const TIPI = {
  elenco: ['Elenco', 'Dati da aggiungere, cercare, spuntare', 'lista', { titolo: 'Nuovo elenco', campi: [{ nome: 'Nome', tipo: 'testo' }, { nome: 'Nota', tipo: 'nota' }] }],
  testo: ['Testo', 'Spiegazioni, elenchi, formule', 'libro', { titolo: 'Titolo', testo: 'Scrivi qui.' }],
  calcolatrice: ['Calcolatrice', 'Valori in ingresso e risultati', 'calcolo', { titolo: 'Calcolo', ingressi: [{ id: 'a', nome: 'Primo valore', valore: 10 }, { id: 'b', nome: 'Secondo valore', valore: 5 }], risultati: [{ nome: 'Somma', formula: 'a+b' }] }],
  grafico: ['Grafico', 'Barre calcolate da un elenco', 'grafico', { titolo: 'Grafico' }],
  flashcard: ['Flashcard', 'Carte fronte e retro', 'carte', { titolo: 'Flashcard', carte: [{ fronte: 'Domanda', retro: 'Risposta' }] }],
  quiz: ['Quiz', 'Domande a scelta multipla', 'spunta', { titolo: 'Quiz', domande: [{ domanda: 'Quanto fa 2 + 2?', opzioni: ['4', '3', '5'], giusta: 0 }] }],
  timer: ['Timer', 'Conto alla rovescia', 'orologio', { titolo: 'Timer', minuti: 25 }],
  obiettivo: ['Obiettivo', 'Contatore quotidiano e giorni di fila', 'cuore', { titolo: 'Obiettivo di oggi', meta: 5, unita: 'volte' }],
  pulsante: ['Pulsante', "Porta a una schermata o a un sito", 'spunta', { etichetta: 'Apri' }],
  personalizzato: ['Su misura', 'Qualsiasi funzione, con codice libero o Claude', 'stella', { titolo: 'Su misura', html: '<p>Chiedi a Claude di creare questo blocco.</p>' }]
};
const TC = { testo: 'Testo breve', nota: 'Testo lungo', numero: 'Numero', data: 'Data', scelta: 'Scelta da lista', spunta: 'Casella da spuntare' };
const EDIT = { // campi mostrati nell'editor di ogni blocco
  testo: [['testo', 'Testo', 'area', 'Grassetto: **parola**. Elenco: righe che iniziano con "- ". Formule LaTeX tra simboli $.']],
  pulsante: [['etichetta', 'Scritta', 'testo'], ['vai', 'Porta alla schermata', 'scherm'], ['link', 'Oppure a un indirizzo https', 'testo']],
  elenco: [['campi', 'Campo', 'rep', [['nome', 'Nome', 'testo'], ['tipo', 'Tipo', 'sel', Object.entries(TC)], ['opzioni', 'Opzioni, separate da virgola', 'opz', c => c.tipo === 'scelta'], ['unita', 'Unità di misura', 'testo', c => c.tipo === 'numero'], ['totale', 'Mostra il totale', 'check', c => c.tipo === 'numero']], { nome: 'Nuovo campo', tipo: 'testo' }]],
  grafico: [['fonte', "Prendi i dati dall'elenco", 'fonte'], ['categoria', 'Una barra per ogni', 'campo'], ['valore', 'Somma i valori di', 'campoN']],
  flashcard: [['carte', 'Carta', 'rep', [['fronte', 'Fronte', 'area'], ['retro', 'Retro', 'area']], { fronte: '', retro: '' }]],
  quiz: [['domande', 'Domanda', 'rep', [['domanda', 'Testo', 'area'], ['opzioni', 'Risposte, una per riga', 'righe'], ['giusta', 'Risposta giusta', 'giusta'], ['spiega', 'Spiegazione', 'area']], { domanda: '', opzioni: ['Sì', 'No'], giusta: 0 }]],
  calcolatrice: [['ingressi', 'Ingresso', 'rep', [['nome', 'Nome', 'testo'], ['id', 'Nome nella formula', 'var'], ['valore', 'Valore iniziale', 'num'], ['unita', 'Unità', 'testo']], { nome: 'Nuovo valore', valore: 0 }], ['risultati', 'Risultato', 'rep', [['nome', 'Nome', 'testo'], ['formula', 'Formula', 'formula'], ['decimali', 'Decimali', 'num'], ['unita', 'Unità', 'testo']], { nome: 'Risultato', formula: '' }]],
  timer: [['minuti', 'Minuti', 'num']], obiettivo: [['meta', 'Traguardo al giorno', 'num'], ['passo', 'Quanto aggiunge ogni tocco', 'num'], ['unita', 'Unità', 'testo']], personalizzato: [['pieno', 'Occupa tutta la schermata, se è l\'unico blocco', 'check'], ['html', 'Codice HTML, CSS e JavaScript', 'area', 'Per salvare dati: app.leggi(chiave, predefinito) e app.salva(chiave, valore). Non può usare internet.']]
};

/* ---------- controllo della definizione: vale per modelli, Claude e dati salvati ---------- */
const tx = (v, n = 300) => v == null ? '' : String(v).slice(0, n), arr = (v, n) => Array.isArray(v) ? v.filter(x => x && typeof x === 'object').slice(0, n) : [];
const idV = s => { s = tx(s, 30).toLowerCase().normalize('NFD').replace(/[^\w]/g, '').replace(/^\d+/, ''); return s || 'v'; };
function norma(a) {
  const vis = new Set(), nid = (x, p) => { let i = /^[\w-]{1,60}$/.test(x || '') && !vis.has(x) ? x : uid(p); vis.add(i); return i; };
  const uni = (L, f) => { const s = new Set(); for (const x of L) { let i = f(x), n = 2; const b = i; while (s.has(i)) i = b + n++; s.add(i); x.id = i; } return L; };
  const nu = (v, d, lo, hi) => { v = parseFloat(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  const o = { id: a.id || uid('a'), nome: tx(a.nome, 40).trim() || 'La mia app', icona: IC[a.icona] ? a.icona : 'stella', colore: /^#[0-9a-f]{6}$/i.test(a.colore) ? a.colore : '#0b1f4b', tema: ['auto', 'chiaro', 'scuro'].includes(a.tema) ? a.tema : 'auto', angoli: ['netti', 'morbidi', 'tondi'].includes(a.angoli) ? a.angoli : 'morbidi', testo: a.testo === 'grande' ? 'grande' : 'normale' };
  o.schermate = arr(a.schermate, 5).map(s => ({ id: nid(s.id, 's'), nome: tx(s.nome, 24) || 'Schermata', icona: IC[s.icona] ? s.icona : 'casa', blocchi: arr(s.blocchi, 30).filter(b => Object.hasOwn(TIPI, b.tipo)).map(b => {
    const x = { id: nid(b.id, 'b'), tipo: b.tipo, titolo: tx(b.titolo, 80) }; if (b.largo) x.largo = true;
    if (b.tipo === 'testo') x.testo = tx(b.testo, 20000);
    if (b.tipo === 'pulsante') { x.etichetta = tx(b.etichetta, 60) || 'Apri'; x.vai = tx(b.vai, 60); x.link = tx(b.link, 500); }
    if (b.tipo === 'elenco') { x.campi = uni(arr(b.campi, 12).map(c => ({ id: c.id, nome: tx(c.nome, 60) || 'Campo', tipo: TC[c.tipo] ? c.tipo : 'testo', ...(c.tipo === 'scelta' ? { opzioni: (Array.isArray(c.opzioni) ? c.opzioni : []).map(z => tx(z, 60).trim()).filter(Boolean).slice(0, 30) } : {}), ...(c.tipo === 'numero' ? { unita: tx(c.unita, 12), totale: !!c.totale } : {}) })), c => /^[\w-]{1,40}$/.test(c.id || '') && c.id !== '_' ? c.id : idV(c.nome)); if (!x.campi.length) x.campi = [{ id: 'nome', nome: 'Nome', tipo: 'testo' }]; for (const c of x.campi) if (c.opzioni && !c.opzioni.length) c.opzioni = ['Opzione 1', 'Opzione 2']; x.esempi = arr(b.esempi, 50).map(e => Object.fromEntries(x.campi.map(c => [c.id, c.tipo === 'spunta' ? !!e[c.id] : c.tipo === 'numero' ? (e[c.id] == null || e[c.id] === '' ? '' : nu(e[c.id], '', -1e15, 1e15)) : tx(e[c.id], 2000)]))); }
    if (b.tipo === 'grafico') { x.fonte = tx(b.fonte, 60); x.categoria = tx(b.categoria, 40); x.valore = tx(b.valore, 40); }
    if (b.tipo === 'flashcard') x.carte = arr(b.carte, 300).map(c => ({ fronte: tx(c.fronte, 3000), retro: tx(c.retro, 3000) }));
    if (b.tipo === 'quiz') x.domande = arr(b.domande, 200).map(q => { const z = (Array.isArray(q.opzioni) ? q.opzioni : []).map(v => tx(v, 500)).slice(0, 8); return { domanda: tx(q.domanda, 3000), opzioni: z.length ? z : ['Sì', 'No'], giusta: Math.min(Math.max(0, parseInt(q.giusta) || 0), Math.max(0, z.length - 1)), spiega: tx(q.spiega, 3000) }; });
    if (b.tipo === 'calcolatrice') { x.ingressi = uni(arr(b.ingressi, 20).map(i => ({ id: i.id, nome: tx(i.nome, 60) || 'Valore', valore: nu(i.valore, 0, -1e15, 1e15), unita: tx(i.unita, 12) })), i => idV(i.id || i.nome)); x.risultati = arr(b.risultati, 20).map(r => ({ ...(r.id ? { id: idV(r.id) } : {}), nome: tx(r.nome, 60) || 'Risultato', formula: tx(r.formula, 500), unita: tx(r.unita, 12), decimali: nu(r.decimali, 2, 0, 8) })); }
    if (b.tipo === 'timer') x.minuti = nu(b.minuti, 25, .1, 1440);
    if (b.tipo === 'obiettivo') { x.meta = nu(b.meta, 5, .01, 1e9); x.passo = nu(b.passo, 1, .01, 1e9); x.unita = tx(b.unita, 30); }
    if (b.tipo === 'personalizzato') { x.html = tx(b.html, 90000); if (b.pieno) x.pieno = true; }
    return x; }) }));
  if (!o.schermate.length) o.schermate = [{ id: uid('s'), nome: 'Inizio', icona: 'casa', blocchi: [] }];
  return o;
}
const fissa = (o, da) => { // LaTeX rovinato da escape JSON mancanti
  if (typeof o === 'string') return /\$/.test(o) ? o.replace(/\f/g, '\\f').replace(/\x08/g, '\\b').replace(/\t(?=[a-z])/g, '\\t').replace(/\r(?=[a-z])/g, '\\r') : o;
  if (o && typeof o === 'object') for (const k in o) if (k !== 'html') o[k] = fissa(o[k]); return o; };
const usaTex = a => /\$/.test(JSON.stringify({ ...a, schermate: a.schermate.map(s => ({ ...s, blocchi: s.blocchi.map(b => ({ ...b, html: '' })) })) }));

/* ---------- stato e salvataggio ---------- */
let S = { app: null, t: 'contenuti', sc: 0, sel: null, dev: 'tel', rot: false, mod: true, cfr: false }, APPS = new Map(), db = null, sample = null, down = null, pronto = !window.claude, ann = [], rif = [], tSalva, sporca = false, scrive = false, src = {};
const dbP = window.claude?.use ? claude.use('db').catch(() => null) : Promise.resolve(null);
dbP.then(d => { db = d; pronto = true; if (!d) return mie(); d.collection('app').onSnapshot(q => { APPS = new Map(q.docs.map(s => [s.id, s.data()])); mie(); }, () => toast('Collegamento ai dati interrotto. Ricarica la pagina.')); });
if (window.claude?.use) { claude.use('sample').then(s => { sample = s; }).catch(() => {}); claude.use('downloads').then(d => { down = d; if (S.app) pan(); else mie(); }).catch(() => {}); }
async function salva() {
  if (!S.app || scrive || !sporca) return; clearTimeout(tSalva); scrive = true; sporca = false; let ok = true; const a = clone(S.app); APPS.set(a.id, { app: a, agg: Date.now() }); await dbP;
  if (db) try { await db.doc('app/' + a.id).set({ app: a, agg: Date.now() }); } catch (e) { sporca = true; ok = false; toast(e.code === 'invalid_argument' ? "L'app è troppo grande per essere salvata: riduci i contenuti." : 'Salvataggio non riuscito. Riprovo alla prossima modifica.'); }
  scrive = false; if (sporca && ok) await salva();
}
const chiudiSalva = async () => { while (scrive) await new Promise(r => setTimeout(r, 40)); await salva(); };
const segna = () => { sporca = true; clearTimeout(tSalva); tSalva = setTimeout(salva, 700); };
document.addEventListener('visibilitychange', () => document.hidden && salva());
let ultimo = 0, chiave = '';
function cambia(f, k = '') { // k uguale e ravvicinata: un solo passo di annullamento
  const t = Date.now(); if (!k || k !== chiave || t - ultimo > 1500) { ann.push(JSON.stringify(S.app)); if (ann.length > 40) ann.shift(); } ultimo = t; chiave = k; rif = [];
  f(S.app); segna(); manda(); testa();
}
const passo = (da, a) => { if (!da.length) return; a.push(JSON.stringify(S.app)); S.app = JSON.parse(da.pop()); S.sc = Math.min(S.sc, S.app.schermate.length - 1); if (!trova(S.sel)) S.sel = null; chiave = ''; segna(); manda(); tutto(); };
const trova = id => S.app.schermate.flatMap(s => s.blocchi).find(b => b.id === id);

/* ---------- anteprima ---------- */
const DEV = { min: ['Telefono piccolo', 360, 640], tel: ['Telefono', 390, 844], max: ['Telefono grande', 430, 932], pie: ['Pieghevole aperto', 720, 820], tab: ['Tablet', 820, 1180], pc: ['Computer', 1280, 800] };
const fonti = Promise.all(['runtime.css', 'comune.js', 'runtime.js'].map(f => fetch(f).then(r => { if (!r.ok) throw 0; return r.text(); }))).then(([css, com, run]) => src = { ...src, css, com, run });
let tx0; const conTex = () => tx0 ||= Promise.all(['formule.css', 'formule.js'].map(f => fetch(f).then(r => { if (!r.ok) throw 0; return r.text(); }))).then(([c, k]) => src.tex = '<style>' + c + '</style>\n<script>' + k.replace(/<\/script/gi, '<\\/script') + '</' + 'script>').catch(() => { tx0 = null; src.tex = ''; });
const js = o => JSON.stringify(o).replace(/</g, '\\u003c');
const pagina = (a, testa, prev, coda = '') => '<!DOCTYPE html>\n<html lang="it">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>' + esc(a.nome) + '</title>\n' + testa + '\n<style>\n' + src.css + '</style>\n<body>\n<script>window.APP=' + js(a) + (prev ? ';window.PREV=1' : '') + '</' + 'script>\n<script>\n' + src.com + '</' + 'script>\n<script>\n' + src.run + '</' + 'script>\n' + coda;
let FR = [];
const cornice = (d, app, scala, nome) => { const [n, w, h] = d; const e = document.createElement('div'); e.className = 'dev'; e.innerHTML = `${nome ? `<p>${n}</p>` : ''}<div class="cor" style="width:${w * scala + 14}px;height:${h * scala + 14}px"><iframe sandbox="allow-scripts" title="Anteprima ${n}" style="width:${w}px;height:${h}px;transform:scale(${scala})"></iframe></div>`; const f = e.querySelector('iframe'); f.srcdoc = pagina(app, usaTex(app) ? src.tex || '' : '', true); return [e, f]; };
async function palco() {
  if (!S.app || !$('#sta').clientWidth) return; try { await fonti; if (usaTex(S.app)) await conTex(); if (!S.app) return; } catch { return $('#sta').innerHTML = '<p>Anteprima non disponibile. Ricarica la pagina.</p>'; }
  const ruota = ([n, w, h]) => S.rot ? [n, h, w] : [n, w, h], L = (S.cfr ? ['tel', 'pie', 'tab'] : [S.dev]).map(k => ruota(DEV[k])), W = $('#sta').clientWidth - 46, H = $('#sta').clientHeight - 62;
  const sc = S.cfr ? Math.min(1, H / Math.max(...L.map(d => d[2])), innerWidth < 900 ? 1 : (W - 26 * 3) / L.reduce((a, d) => a + d[1], 0)) : Math.min(1, W / L[0][1], H / L[0][2]);
  $('#sta').innerHTML = ''; FR = L.map(d => { const [e, f] = cornice(d, S.app, sc, true); $('#sta').append(e); return f; }); palco.tex = usaTex(S.app);
}
const manda = (x = {}) => { if (S.app && usaTex(S.app) !== palco.tex && FR.length) return palco(); for (const f of FR) f.contentWindow?.postMessage({ app: S.app, mod: S.mod, sel: S.sel, nav: S.sc, ...x }, '*'); };
addEventListener('message', e => { const f = FR.find(f => f.contentWindow === e.source), d = e.data || {}; if (!f || !S.app) return;
  if (d.pronto) manda(); if (Number.isInteger(d.nav) && S.app.schermate[d.nav]) { S.sc = d.nav; S.sel = null; for (const g of FR) if (g !== f) g.contentWindow.postMessage({ nav: d.nav, sel: null }, '*'); pan(); }
  if (typeof d.sel === 'string' && trova(d.sel)) { S.sel = d.sel; S.sc = S.app.schermate.findIndex(s => s.blocchi.some(b => b.id === d.sel)); S.t = 'contenuti'; tutto(); $('#pan').scrollTop = 0; } });
let tr; new ResizeObserver(() => { clearTimeout(tr); tr = setTimeout(palco, 150); }).observe($('#sta'));

/* ---------- interfaccia ---------- */
const TAB = [['contenuti', 'Contenuti', IC.lista], ['aspetto', 'Aspetto', IC.sole], ['claude', 'Claude', IC.stella], ['anteprima', 'Anteprima', 'M7 2h10v20H7zM11 18h2'], ['esporta', 'Installa', 'M12 3v12M7 10l5 5 5-5M4 20h16']];
const btn = (l, a, d = {}, k = '') => `<button class="b ${k}" data-a="${a}" ${Object.entries(d).map(([x, y]) => `data-${x}="${esc(y)}"`).join(' ')}>${l}</button>`;
const qb = (p, a, l, d = {}, x = '') => `<button class="q" data-a="${a}" aria-label="${l}" title="${l}" ${Object.entries(d).map(([k, y]) => `data-${k}="${esc(y)}"`).join(' ')} ${x}>${P(p)}</button>`;
const IND = 'M15 5l-7 7 7 7', SUG = 'M6 15l6-6 6 6', GIU = 'M6 9l6 6 6-6';
const icona = a => `<span class="ic" style="background:${a.colore};color:${su(a.colore)}">${ico(a.icona)}</span>`;
const testa = () => $('#tb').innerHTML = qb(IND, 'casa', 'Tutte le app') + `<b>${esc(S.app.nome)}</b>` + qb('M9 7L4 12l5 5M4 12h11a5 5 0 010 7', 'annulla', 'Annulla', {}, ann.length ? '' : 'disabled') + qb('M15 7l5 5-5 5M20 12H9a5 5 0 000 7', 'ripeti', 'Ripeti', {}, rif.length ? '' : 'disabled');
function tutto() {
  $('#home').hidden = !!S.app; $('#ed').hidden = !S.app; if (!S.app) return mie(); testa(); $('#ed').dataset.t = S.t;
  $('#tabs').innerHTML = TAB.map(([t, l, p]) => `<button data-a="tab" data-t="${t}" ${S.t === t ? 'aria-current="page"' : ''}>${P(p)}${l}</button>`).join('');
  $('#bar').innerHTML = `<select id="dev" aria-label="Formato dello schermo" ${S.cfr ? 'disabled' : ''}>${Object.entries(DEV).map(([k, d]) => `<option value="${k}" ${k === S.dev ? 'selected' : ''}>${d[0]}, ${d[1]} × ${d[2]}</option>`).join('')}</select>` + qb('M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5', 'ruota', 'Ruota lo schermo') + qb('M3 5h5v14H3zM10 5h11v14H10z', 'cfr', 'Confronta i formati', {}, `aria-pressed="${S.cfr}"`) + `<button class="b" data-a="mod" style="margin-left:auto">${S.mod ? "Usa l'app" : 'Modifica'}</button>`;
  pan();
}
const mie = () => { if (S.app) return; $('#pj').hidden = !down || !APPS.size; const L = [...APPS].sort((a, b) => b[1].agg - a[1].agg); $('#mie').innerHTML = L.length ? `<h2>Le tue app</h2><div class="gr">${L.map(([id, x]) => { const a = norma({ ...x.app, id }); return `<button class="it" data-a="apri" data-id="${id}">${icona(a)}<span class="g"><b>${esc(a.nome)}</b><small>${a.schermate.length === 1 ? '1 schermata' : a.schermate.length + ' schermate'}, ${new Date(x.agg).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}</small></span></button>`; }).join('')}</div>` : pronto && !db ? '<p class="m">In questa visualizzazione le app non vengono conservate.</p>' : ''; };
const PAN = {
  contenuti() {
    const b = S.sel && trova(S.sel); if (b) return editBlocco(b); const s = S.app.schermate[S.sc];
    if (S.agg) return `<div style="display:flex;align-items:center">${qb(IND, 'agg', 'Indietro', { v: '' })}<h2>Che cosa aggiungi?</h2></div>${Object.entries(TIPI).map(([k, [n, d, i]]) => `<button class="it" data-a="nuovo" data-k="${k}"><span class="ic" style="background:var(--wash)">${ico(i)}</span><span class="g"><b>${n}</b><small>${d}</small></span></button>`).join('')}`;
    return `<h2>Schermate</h2><div class="sc" style="margin-top:10px">${S.app.schermate.map((x, i) => `<button class="chip" data-a="sch" data-i="${i}" aria-pressed="${i === S.sc}">${ico(x.icona)}${esc(x.nome)}</button>`).join('')}${S.app.schermate.length < 5 ? '<button class="chip" data-a="sch+">Aggiungi</button>' : ''}</div>` +
      `<div class="box"><label for="sn" style="margin-top:0">Nome della schermata</label><input id="sn" data-p="schermate.${S.sc}.nome" maxlength="24" value="${esc(s.nome)}"><details style="margin-top:10px"><summary>Icona, ordine, elimina</summary><div class="sw" style="margin-top:12px">${icone(s.icona, 'icS')}</div><div class="r">${btn('Prima', 'schM', { v: -1 })}${btn('Dopo', 'schM', { v: 1 })}${S.app.schermate.length > 1 ? btn('Elimina', 'schX', {}, 'no') : ''}</div></details></div>` +
      `<h2 style="margin-top:24px">Blocchi</h2><p class="m">Tocca un blocco qui o nell'anteprima per modificarlo.</p>${s.blocchi.map((b, i) => `<div class="bl"><button class="it" data-a="sel" data-id="${b.id}">${ico(TIPI[b.tipo][2])}<span class="g"><b>${esc(b.titolo || b.etichetta || TIPI[b.tipo][0])}</b><small>${TIPI[b.tipo][0]}</small></span></button>${qb(SUG, 'sposta', 'Sposta su', { i, v: -1 }, i ? '' : 'disabled')}${qb(GIU, 'sposta', 'Sposta giù', { i, v: 1 }, i < s.blocchi.length - 1 ? '' : 'disabled')}</div>`).join('')}<div class="r">${btn('Aggiungi blocco', 'agg', { v: 1 }, 'p')}</div>`;
  },
  aspetto() {
    const a = S.app, sg = (k, L) => `<select id="a-${k}" data-p="${k}">${L.map(([v, l]) => `<option value="${v}" ${a[k] === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    return `<h2>Aspetto</h2><label for="a-nome">Nome dell'app</label><input id="a-nome" data-p="nome" maxlength="40" value="${esc(a.nome)}"><label>Colore</label><div class="sw">${['#0b5d63', '#1c4fa1', '#0b1f4b', '#5b2a86', '#a3195b', '#b3261e', '#b3400f', '#f2b705', '#2f6b2f', '#22262b'].map(c => `<button data-a="col" data-c="${c}" aria-label="Colore ${c}" aria-pressed="${a.colore === c}" style="background:${c}"></button>`).join('')}</div><label for="a-colore">Colore a scelta</label><input type="color" id="a-colore" data-p="colore" value="${a.colore}"><label>Icona</label><div class="sw">${icone(a.icona, 'icA')}</div><label for="a-tema">Sfondo</label>${sg('tema', [['auto', 'Segue il telefono'], ['chiaro', 'Sempre chiaro'], ['scuro', 'Sempre scuro']])}<label for="a-angoli">Angoli</label>${sg('angoli', [['netti', 'Netti'], ['morbidi', 'Morbidi'], ['tondi', 'Tondi']])}<label for="a-testo">Dimensione del testo</label>${sg('testo', [['normale', 'Normale'], ['grande', 'Grande']])}`;
  },
  claude: () => `<h2>Chiedi una modifica</h2><p class="m">Claude cambia l'app aperta. Se il risultato non ti piace, tocca Annulla in alto.</p><label for="ric">Che cosa vuoi cambiare?</label><textarea id="ric" placeholder="Es. aggiungi una schermata con 10 flashcard sul CAPM"></textarea><div class="r">${btn('Modifica con Claude', 'modifica', {}, 'p')}</div><h3 style="margin-top:20px">Idee</h3>${['Aggiungi una schermata con le statistiche', 'Rendi i testi più brevi e chiari', "Aggiungi un blocco su misura con una funzione che ancora manca"].map(x => `<button class="it" data-a="idea">${x}</button>`).join('')}`,
  anteprima: () => '',
  esporta: () => `<h2>Installa sul telefono</h2>${down ? `<div class="r">${btn("Scarica l'app installabile", 'zip', {}, 'p')}</div><p class="m">Un file zip con icona e uso senza rete. Per installarla serve caricarla su un sito, per esempio GitHub Pages.</p><ol><li>Estrai lo zip.</li><li>Su github.com crea un repository pubblico, per esempio <b>${esc(slug())}</b>.</li><li>Scegli Add file, poi Upload files. Carica i file estratti e conferma con Commit changes.</li><li>In Settings, Pages scegli il ramo main e la cartella / (root), poi Save.</li><li>Dopo qualche minuto apri <b>https://TUONOME.github.io/${esc(slug())}/</b> in Chrome.</li><li>Menu ⋮, Aggiungi a schermata Home, Installa.</li></ol><p class="m">Per aggiornarla carica i nuovi file nello stesso repository: i dati sul telefono restano.</p><h3 style="margin-top:26px">Solo per provarla</h3><p class="m">Un unico file da aprire nel browser. Non ha icona e il browser potrebbe non conservare i dati.</p>${btn('Scarica un file HTML', 'html')}` : `<p>Il download non è disponibile in questa visualizzazione. Apri Officina app in un browser con il tuo account Claude.</p>`}<h3 style="margin-top:30px">Gestisci</h3><div class="r">${down ? btn('Salva progetto', 'prog') : ''}${btn('Duplica app', 'dupA')}${btn('Elimina app', 'delA', {}, 'no')}</div>`
};
const icone = (x, a) => Object.keys(IC).map(k => `<button data-a="${a}" data-k="${k}" aria-label="Icona ${k}" aria-pressed="${k === x}">${ico(k)}</button>`).join('');
const slug = () => S.app.nome.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'app';
function campo(p, [k, l, t, x], o, b) {
  const id = 'f-' + (p + k).replace(/\./g, '-'), v = o[k], L = `<label for="${id}">${l}</label>`, at = `id="${id}" data-p="${p + k}"`, sel = O => L + `<select ${at} data-t="${t}">${O.map(([a, n]) => `<option value="${esc(a)}" ${String(v ?? '') === String(a) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  if (typeof x === 'function' && !x(o)) return '';
  if (t === 'area') return L + `<textarea ${at}>${esc(v)}</textarea>${typeof x === 'string' ? `<p class="m">${esc(x)}</p>` : ''}`;
  if (t === 'sel') return sel(x); if (t === 'check') return `<label class="ck"><input type="checkbox" ${at} data-t="check" ${v ? 'checked' : ''}>${l}</label>`;
  if (t === 'opz') return L + `<input ${at} data-t="opz" value="${esc((v || []).join(', '))}">`; if (t === 'righe') return L + `<textarea ${at} data-t="righe">${esc((v || []).join('\n'))}</textarea>`;
  if (t === 'num') return L + `<input ${at} data-t="num" inputmode="decimal" value="${esc(String(v ?? '').replace('.', ','))}">`;
  if (t === 'var') return L + `<input ${at} data-t="var" autocapitalize="off" value="${esc(v)}">`;
  if (t === 'giusta') return sel((o.opzioni || []).map((z, i) => [i, `${i + 1}. ${z}`])); if (t === 'scherm') return sel([['', 'Nessuna'], ...S.app.schermate.map(s => [s.id, s.nome])]);
  if (t === 'fonte') return sel([['', 'Scegli'], ...S.app.schermate.flatMap(s => s.blocchi).filter(z => z.tipo === 'elenco').map(z => [z.id, z.titolo || 'Elenco'])]);
  if (t === 'campo' || t === 'campoN') { const f = trova(o.fonte); return f ? sel([['', t === 'campoN' ? 'Conta le voci' : 'Scegli'], ...f.campi.filter(c => t === 'campo' || c.tipo === 'numero').map(c => [c.id, c.nome])]) : ''; }
  if (t === 'formula') return L + `<input ${at} data-t="formula" autocapitalize="off" autocomplete="off" value="${esc(v)}"><p class="m" data-chk>${chk(v, b)}</p>`;
  return L + `<input ${at} value="${esc(v)}">`;
}
const chk = (f, b) => { const v = {}; b.ingressi.forEach((i, n) => v[i.id] = 1.37 + n); b.risultati.forEach(r => { if (r.id) v[r.id] = 2.1; }); const e = Number.isNaN(CALCOLA(f, v)); return (e && f ? 'Formula non valida. ' : '') + 'Puoi usare: ' + esc(b.ingressi.map(i => i.id).join(', ')) + ' e + - * / ^ ( ) sqrt ln exp min max.'; };
const editBlocco = b => { const base = `schermate.${S.sc}.blocchi.${S.app.schermate[S.sc].blocchi.indexOf(b)}.`;
  return `<div style="display:flex;align-items:center">${qb(IND, 'desel', 'Torna ai blocchi')}<h2>${TIPI[b.tipo][0]}</h2></div>` + (b.tipo === 'pulsante' ? '' : campo(base, ['titolo', 'Titolo', 'testo'], b, b)) + EDIT[b.tipo].map(f => f[2] !== 'rep' ? campo(base, f, b, b) : `<h3 style="margin-top:22px">${{ campi: 'Campi', carte: 'Carte', domande: 'Domande', ingressi: 'Valori in ingresso', risultati: 'Risultati' }[f[0]]}</h3>${b[f[0]].map((o, i) => `<div class="box"><div style="display:flex;align-items:center"><b style="flex:1">${f[1]} ${i + 1}</b>${qb(SUG, 'ord', 'Sposta su', { k: f[0], i }, i ? '' : 'disabled')}${qb('M5 5l14 14M19 5L5 19', 'togli', 'Togli', { k: f[0], i })}</div>${f[3].map(g => campo(`${base}${f[0]}.${i}.`, g, o, b)).join('')}</div>`).join('')}${btn('Aggiungi ' + f[1].toLowerCase(), 'piu', { k: f[0] })}`).join('') +
    (`<h3 style="margin-top:24px">${b.tipo === 'personalizzato' ? 'Descrivi che cosa deve fare' : 'Oppure chiedi a Claude'}</h3><label for="rb">Richiesta per questo blocco</label><textarea id="rb" placeholder="${b.tipo === 'personalizzato' ? 'Es. un simulatore Monte Carlo con grafico della distribuzione' : 'Es. aggiungi altre 5 voci'}"></textarea><div class="r">${btn(b.tipo === 'personalizzato' ? 'Crea il blocco' : 'Modifica il blocco', 'modB', {}, 'p')}</div>`) +
    `<label class="ck" style="margin-top:20px"><input type="checkbox" id="f-largo" data-p="${base}largo" data-t="check" ${b.largo ? 'checked' : ''}>Occupa tutta la larghezza su tablet e pieghevoli</label><div class="r">${btn('Duplica', 'dupB')}${btn('Elimina blocco', 'delB', {}, 'no')}</div>`; };
function pan() { if (S.app) $('#pan').innerHTML = PAN[S.t](); }

/* ---------- Claude ---------- */
const SPEC = () => `Un'app è un oggetto JSON:
{"nome","icona","colore":"#rrggbb","tema":"auto|chiaro|scuro","angoli":"netti|morbidi|tondi","testo":"normale|grande","schermate":[{"id","nome" (max 12 caratteri),"icona","blocchi":[...]}]}
Da 1 a 5 schermate. Icone possibili: ${Object.keys(IC).join(', ')}.
Ogni blocco ha "id" (unico nell'app, lettere e cifre), "tipo", "titolo" e, se deve occupare tutta la larghezza su schermi grandi, "largo":true. Tipi:
- elenco: "campi":[{"id","nome","tipo":"testo|nota|numero|data|scelta|spunta","opzioni":[..] se scelta,"unita","totale":true se numero da sommare}], "esempi":[{idCampo: valore}] con date AAAA-MM-GG. L'utente aggiunge, modifica, cerca, filtra ed elimina le voci.
- grafico: "fonte": id di un blocco elenco, "categoria": id campo, "valore": id campo numero oppure "" per contare le voci. Le date sono raggruppate per mese.
- calcolatrice: "ingressi":[{"id" minuscolo senza accenti,"nome","valore","unita"}], "risultati":[{"id","nome","formula","unita","decimali"}]. Formule con id, numeri con il punto, + - * / ^ ( ) e sqrt ln log exp abs min max round floor ceil. Un risultato può usare gli id dei risultati precedenti. Percentuali: dividi per 100 nella formula.
- flashcard: "carte":[{"fronte","retro"}]
- quiz: "domande":[{"domanda","opzioni":[..],"giusta": indice da 0,"spiega"}]
- timer: "minuti". obiettivo: "meta","passo","unita" (contatore quotidiano).
- testo: "testo" con **grassetto**, righe "- " per gli elenchi, formule LaTeX tra $...$ o $$...$$.
- pulsante: "etichetta" e "vai": id schermata oppure "link": indirizzo https.
- personalizzato: "html": frammento HTML con <style> e <script> per ciò che gli altri blocchi non fanno (grafici speciali, simulatori, giochi). È isolato e senza rete: nessuna libreria né file esterno, niente localStorage, alert o link. Per salvare usa app.leggi(chiave, predefinito) e app.salva(chiave, valore). Usa i colori var(--accento) var(--testo) var(--sfondo) var(--carta) var(--linea). Deve funzionare da 280px di larghezza in su, a tocco, con controlli alti almeno 44px, e avere altezza naturale, mai 100vh. Eccezione: con "pieno":true, ammesso solo se è l'unico blocco della schermata, riempie tutto lo spazio e può usare altezza 100%: usalo per giochi, lavagne, mappe disegnate, strumenti complessi. Inserisci i dati dell'utente nel DOM solo con textContent.
L'app può avere qualsiasi scopo. Preferisci i blocchi standard quando bastano; se non bastano, costruisci la funzione con uno o più blocchi personalizzati completi e funzionanti. Testi in italiano, contenuti reali e corretti, calcoli ricontrollati. Nel JSON ogni barra inversa di LaTeX va raddoppiata.`;
const ERR = { not_granted: "Claude non è autorizzato qui. Ricarica la pagina e consenti l'accesso.", rate_limited: 'Hai raggiunto il limite di utilizzo. Riprova più tardi.', refused: 'Claude non può creare questa app. Prova a cambiare la richiesta.', invalid_json: 'La risposta era incompleta. Riprova chiedendo meno cose per volta.', session_expired: 'Accedi di nuovo a Claude.' };
let ctl;
const leggiJson = t => { let s = String(t).trim(); const a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a < 0 || b < a) return null; s = s.slice(a, b + 1); for (const x of [s, s.replace(/\\\\|\\(?!["\\/bfnrtu])/g, m => m.length > 1 ? m : '\\\\')]) try { return JSON.parse(x); } catch {} return null; };
const copia = async (t, el) => { try { await navigator.clipboard.writeText(t); return true; } catch { el.focus(); el.select(); try { return document.execCommand('copy'); } catch { return false; } } };
function ponte(t, p) { // senza Claude integrato: la richiesta si copia nella chat e la risposta si incolla qui
  return new Promise(fine => {
    p += ' Scrivilo per intero in un unico blocco di codice nella chat, senza creare artifact o file e senza abbreviazioni.';
    $('#ov').hidden = false; $('#ov').innerHTML = `<div style="text-align:left;max-width:520px;max-height:92vh;overflow:auto"><h2>${t} con Claude</h2><ol><li>Copia la richiesta già pronta.<textarea id="pr" readonly style="display:block;min-height:64px;height:64px;margin:8px 0;color:var(--ink);font-size:13px"></textarea><button class="b" id="pc">Copia la richiesta</button></li><li>Apri <a href="https://claude.ai/new" target="_blank" rel="noopener" style="color:#fff">claude.ai</a>, incollala e invia.</li><li>Copia tutta la risposta e incollala qui.<textarea id="pi" aria-label="Risposta di Claude" style="display:block;margin:8px 0;color:var(--ink)"></textarea></li></ol><p id="pe" role="alert"></p><div class="r"><button class="b" id="px">Annulla</button><button class="b p" id="pk" style="background:var(--btn)">Usa la risposta</button></div></div>`;
    const via = x => { $('#ov').hidden = true; $('#ov').innerHTML = ''; fine(x); }; $('#pr').value = p;
    $('#pc').onclick = async () => { $('#pc').textContent = await copia(p, $('#pr')) ? 'Copiata' : 'Seleziona il testo e copialo'; }; $('#px').onclick = () => via(null);
    $('#pk').onclick = () => { const j = leggiJson($('#pi').value); if (!j) return $('#pe').textContent = 'Non riesco a leggere la risposta. Copiala per intero, dalla prima { all\'ultima }. Se Claude si è fermato, scrivigli "continua" e unisci i pezzi.'; via(fissa(j)); };
  });
}
async function chiedi(t, p) {
  if (!sample) return ponte(t, p);
  ctl = new AbortController(); $('#ov').hidden = false; $('#ov').innerHTML = `<h2>${t}</h2><p id="ovs">Claude sta progettando. Può servire qualche minuto.</p>${btn('Interrompi', 'ferma')}`;
  try { return fissa(await sample.json(p, { modelTier: 'complex', cache: false, signal: ctl.signal, onText: ({ text }) => { const n = (text.match(/"tipo"\s*:\s*"(elenco|grafico|calcolatrice|flashcard|quiz|timer|obiettivo|testo|pulsante|personalizzato)"/g) || []).filter(x => !/testo/.test(x)).length; const e = $('#ovs'); if (e) e.textContent = n ? `Blocchi scritti finora: ${n}` : 'Claude sta scrivendo…'; } })); }
  catch (e) { if (e.code !== 'cancelled') toast(ERR[e.code] || 'Richiesta non riuscita. Riprova.'); return null; } finally { $('#ov').hidden = true; }
}
const senzaId = a => ({ ...a, id: undefined });
const apri = a => { S.app = a; S.sc = 0; S.sel = null; S.agg = 0; S.mod = true; S.t = innerWidth < 900 ? 'anteprima' : 'contenuti'; ann = []; rif = []; chiave = ''; tutto(); palco(); };
const crea = a => { apri(norma({ ...clone(a), id: undefined })); segna(); };
const scher = () => S.app.schermate[S.sc];
const conferma = (b, f) => { if (b.dataset.ok) return f(); b.dataset.ok = 1; const t = b.textContent; b.textContent = 'Tocca di nuovo per confermare'; setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = t; } }, 3500); };

/* ---------- esportazione ---------- */
const TAV = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = u => { let c = ~0; for (const x of u) c = TAV[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
function zip(F) { // archivio senza compressione
  const P = [], C = []; let off = 0; const d = new Date(), ora = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, gg = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
  const rec = (sig, z, n, u, c, extra) => { const b = new DataView(new ArrayBuffer(z)); b.setUint32(0, sig, true); let o = 4; if (extra) { b.setUint16(o, 20, true); o += 2; } b.setUint16(o, 20, true); b.setUint16(o + 6, ora, true); b.setUint16(o + 8, gg, true); b.setUint32(o + 10, c, true); b.setUint32(o + 14, u.length, true); b.setUint32(o + 18, u.length, true); b.setUint16(o + 22, n.length, true); if (extra) b.setUint32(42, off, true); return b.buffer; };
  for (const [nome, u] of F) { const n = new TextEncoder().encode(nome), c = crc(u); P.push(rec(0x04034b50, 30, n, u, c), n, u); C.push(rec(0x02014b50, 46, n, u, c, true), n); off += 30 + n.length + u.length; }
  const cs = C.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, F.length, true); e.setUint16(10, F.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...P, ...C, e.buffer], { type: 'application/zip' });
}
async function png(a, n) { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = a.colore; x.fillRect(0, 0, n, n); x.translate(n * .25, n * .25); x.scale(n / 48, n / 48); x.strokeStyle = su(a.colore); x.lineWidth = 1.7; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(IC[a.icona])); return new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer()); }
async function pacchetto(a) {
  await fonti; const enc = s => new TextEncoder().encode(s), t = usaTex(a), F = [];
  F.push(['index.html', enc(pagina(a, `<link rel="manifest" href="manifest.json">\n<link rel="icon" href="icona-192.png">\n<link rel="apple-touch-icon" href="icona-192.png">\n<meta name="theme-color" content="${a.colore}">` + (t ? '\n<link rel="stylesheet" href="formule.css">\n<script src="formule.js"></' + 'script>' : ''), false, "<script>navigator.serviceWorker?.register('sw.js').catch(()=>{})</" + 'script>\n'))]);
  F.push(['manifest.json', enc(JSON.stringify({ name: a.nome, short_name: a.nome.slice(0, 12).trim(), lang: 'it', id: './', start_url: './', scope: './', display: 'standalone', background_color: a.colore, theme_color: a.colore, icons: [192, 512].flatMap(n => ['any', 'maskable'].map(p => ({ src: `icona-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: p }))) }, null, 1))]);
  for (const n of [192, 512]) F.push([`icona-${n}.png`, await png(a, n)]);
  if (t) for (const [f, n] of [['formule.css', 'formule.css'], ['formule.js', 'formule.js']]) { const r = await fetch(f); if (!r.ok) throw Error(f); F.push([n, new Uint8Array(await r.arrayBuffer())]); }
  const k = 'app-' + a.id + '-';
  F.push(['sw.js', enc(`// Conserva i file sul telefono e li serve anche senza rete.\nconst K='${k}',V=K+'${Date.now().toString(36)}',F=${JSON.stringify(['./', ...F.map(f => f[0])])};\nself.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'}))))));\nself.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(K)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));\nself.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;e.respondWith(caches.open(V).then(async c=>(e.request.mode==='navigate'?await c.match('./'):await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))});\n`)]);
  return zip(F);
}
async function unico(a) { await fonti; if (usaTex(a)) { await conTex(); if (!src.tex) throw 0; } return new Blob([pagina(a, usaTex(a) ? src.tex : '', false)], { type: 'text/html' }); }
const scarica = async (n, f) => { let d; try { d = await f(); } catch { return toast('Non riesco a preparare il file. Riprova.'); } try { await down.save({ filename: n, data: d }); toast('File pronto: ' + n); } catch (e) { if (e.code !== 'declined') toast(e.code === 'host_unavailable' ? "Questa app non può salvare file: apri Officina app in Chrome con il tuo account Claude." : 'Download non riuscito. Riprova.'); } };

/* ---------- azioni ---------- */
const A = {
  mod0: d => crea(MODELLI[+d.i]), apri: async d => apri(norma({ ...clone(APPS.get(d.id).app), id: d.id })), casa: async () => { await chiudiSalva(); S.app = null; FR = []; $('#sta').innerHTML = ''; tutto(); },
  genera: async () => { const q = $('#idea').value.trim(); if (!q) return toast("Descrivi in una frase l'app che vuoi."); const a = await chiedi('Creo la tua app', `Progetta un'app per telefono completa e pronta all'uso, che si adatta anche a tablet e pieghevoli.\n${SPEC()}\n\nRICHIESTA DELL'UTENTE:\n${q}\n\nRispondi solo con il JSON dell'app.`); if (a) { if (!arr(a.schermate, 5).length) return toast('La risposta non conteneva una app. Riprova.'); crea(a); toast('App creata. Toccala per modificarla.'); } },
  modifica: async () => { const q = $('#ric').value.trim(); if (!q) return toast('Scrivi che cosa vuoi cambiare.'); const a = await chiedi("Modifico l'app", `Modifica l'app seguente secondo la richiesta. Conserva tutto il resto e tutti gli id esistenti, perché i dati dell'utente dipendono dagli id.\n${SPEC()}\n\nAPP ATTUALE:\n${JSON.stringify(senzaId(S.app))}\n\nRICHIESTA:\n${q}\n\nRispondi solo con il JSON dell'app intera.`); if (!a) return; if (!arr(a.schermate, 5).length) return toast('La risposta non era utilizzabile. Riprova.'); const n = norma({ ...a, id: S.app.id }); cambia(() => { S.app = n; }); S.sc = Math.min(S.sc, n.schermate.length - 1); S.sel = null; S.t = innerWidth < 900 ? 'anteprima' : 'claude'; tutto(); manda(); toast('Modifica applicata. Puoi annullarla in alto.'); },
  modB: async () => { const q = $('#rb').value.trim(), b = trova(S.sel), i = S.sc, j = scher().blocchi.indexOf(b); if (!q) return toast('Scrivi che cosa deve fare il blocco.'); const r = await chiedi('Lavoro sul blocco', `Riscrivi un solo blocco di un'app secondo la richiesta. Conserva id, tipo e id dei campi esistenti.\n${SPEC()}\n\nAPP (contesto): ${S.app.nome}, schermate: ${S.app.schermate.map(s => s.nome).join(', ')}\nBLOCCO ATTUALE:\n${JSON.stringify(b)}\n\nRICHIESTA:\n${q}\n\nRispondi solo con il JSON del blocco.`); if (!r) return; const n = norma({ schermate: [{ blocchi: [{ ...(r.blocco || r), id: b.id, tipo: b.tipo }] }] }).schermate[0].blocchi[0]; cambia(a => { a.schermate[i].blocchi[j] = n; }); if (innerWidth < 900) S.t = 'anteprima'; tutto(); toast('Blocco aggiornato.'); },
  idea: (d, b) => { $('#ric').value = b.textContent; $('#ric').focus(); }, ferma: () => ctl?.abort(), annulla: () => passo(ann, rif), ripeti: () => passo(rif, ann),
  tab: d => { S.t = d.t; S.sel = null; S.agg = 0; tutto(); if (FR.length) manda(); $('#pan').scrollTop = 0; }, ruota: () => { S.rot = !S.rot; palco(); }, cfr: () => { S.cfr = !S.cfr; tutto(); palco(); }, mod: () => { S.mod = !S.mod; S.sel = null; tutto(); manda(); },
  sel: d => { S.sel = d.id; tutto(); manda(); $('#pan').scrollTop = 0; }, desel: () => { S.sel = null; tutto(); manda(); }, agg: d => { S.agg = +d.v; pan(); $('#pan').scrollTop = 0; },
  nuovo: d => { const t = clone(TIPI[d.k][3]); if (d.k === 'grafico') { const e = S.app.schermate.flatMap(s => s.blocchi).find(b => b.tipo === 'elenco'); if (!e) return toast('Prima aggiungi un elenco: il grafico usa i suoi dati.'); t.fonte = e.id; t.categoria = (e.campi.find(c => c.tipo === 'scelta') || e.campi[0]).id; t.valore = e.campi.find(c => c.tipo === 'numero')?.id || ''; } const b = norma({ schermate: [{ blocchi: [{ ...t, tipo: d.k }] }] }).schermate[0].blocchi[0]; S.agg = 0; S.sel = b.id; cambia(() => scher().blocchi.push(b)); tutto(); $('#pan').scrollTop = 0; },
  sposta: d => { cambia(() => { const L = scher().blocchi, [x] = L.splice(+d.i, 1); L.splice(+d.i + +d.v, 0, x); }); pan(); },
  sch: d => { S.sc = +d.i; pan(); manda(); }, 'sch+': () => { cambia(a => { a.schermate.push({ id: uid('s'), nome: 'Nuova', icona: 'stella', blocchi: [] }); S.sc = a.schermate.length - 1; }); pan(); },
  schM: d => { const j = S.sc + +d.v; if (!S.app.schermate[j]) return; cambia(a => { const [x] = a.schermate.splice(S.sc, 1); a.schermate.splice(j, 0, x); S.sc = j; }); pan(); }, schX: (d, b) => conferma(b, () => { cambia(a => { a.schermate.splice(S.sc, 1); S.sc = Math.max(0, S.sc - 1); }); pan(); }),
  icS: d => { cambia(() => scher().icona = d.k); pan(); }, icA: d => { cambia(a => a.icona = d.k); pan(); }, col: d => { cambia(a => a.colore = d.c); pan(); },
  piu: d => { const b = trova(S.sel), f = EDIT[b.tipo].find(f => f[0] === d.k); cambia(() => { const o = clone(f[4]); if (d.k === 'ingressi') { let n = 1; while (b.ingressi.some(i => i.id === 'v' + n)) n++; o.id = 'v' + n; } if (d.k === 'campi') o.id = uid('c'); b[d.k].push(o); }); pan(); $('#pan').querySelector(`[data-p$="${d.k}.${b[d.k].length - 1}.${f[3][0][0]}"]`)?.focus(); },
  togli: d => { const b = trova(S.sel); if (d.k === 'campi' && b.campi.length < 2) return toast('Serve almeno un campo.'); cambia(() => b[d.k].splice(+d.i, 1)); pan(); }, ord: d => { cambia(() => { const L = trova(S.sel)[d.k], [x] = L.splice(+d.i, 1); L.splice(d.i - 1, 0, x); }); pan(); },
  dupB: () => { const b = trova(S.sel), n = { ...clone(b), id: uid('b') }; cambia(() => scher().blocchi.splice(scher().blocchi.indexOf(b) + 1, 0, n)); S.sel = n.id; tutto(); manda(); toast('Blocco duplicato.'); }, delB: () => { cambia(() => { scher().blocchi = scher().blocchi.filter(b => b.id !== S.sel); }); S.sel = null; tutto(); toast('Blocco eliminato. Puoi annullare in alto.'); },
  zip: () => scarica(slug() + '-installabile.zip', () => pacchetto(S.app)), html: () => scarica(slug() + '.html', () => unico(S.app)),
  prog: () => scarica(slug() + '.officina.json', async () => JSON.stringify({ officina: 1, apps: [S.app] })), tutti: () => scarica('mie-app.officina.json', async () => JSON.stringify({ officina: 1, apps: [...APPS].map(([id, x]) => ({ ...x.app, id })) })), importa: () => $('#impo').click(),
  dupA: async () => { await chiudiSalva(); const a = clone(S.app); a.nome = (a.nome + ' copia').slice(0, 40); crea(a); toast('Ora stai modificando la copia.'); },
  delA: (d, b) => conferma(b, async () => { const id = S.app.id; clearTimeout(tSalva); sporca = false; while (scrive) await new Promise(r => setTimeout(r, 40)); S.app = null; FR = []; $('#sta').innerHTML = ''; APPS.delete(id); tutto(); await dbP; if (db) await db.doc('app/' + id).delete().catch(() => toast('Eliminazione non riuscita. Riprova.')); toast('App eliminata.'); })
};
let occ = false;
document.addEventListener('click', async e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (b.dataset.a === 'ferma') return A.ferma(); if (occ) return; occ = true; try { await A[b.dataset.a](b.dataset, b); } catch (x) { console.error(x); toast('Qualcosa non ha funzionato. Riprova.'); } finally { occ = false; } });
document.addEventListener('input', e => {
  const t = e.target, p = t.dataset.p; if (!p || !S.app) return; let v = t.type === 'checkbox' ? t.checked : t.value; const ty = t.dataset.t;
  if (ty === 'num') { v = parseFloat(v.replace(/\s/g, '').replace(',', '.')); if (!Number.isFinite(v) || (/minuti|meta|passo/.test(p) && v <= 0) || (/decimali/.test(p) && (v < 0 || v > 8))) return; }
  if (ty === 'opz') v = v.split(',').map(s => s.trim()).filter(Boolean); if (ty === 'righe') v = v.split('\n').filter(s => s.trim()); if (/opz|righe/.test(ty || '') && !v.length) return;
  if (ty === 'giusta') v = +v; if (ty === 'var') { v = idV(v); }
  const ks = p.split('.'), k = ks.pop();
  cambia(a => { const o = ks.reduce((x, y) => x[y], a);
    if (ty === 'var') { const b = trova(S.sel); if (b.ingressi.some(i => i !== o && i.id === v)) return toast('Nome già usato.'); const re = new RegExp('\\b' + o.id + '\\b', 'gi'); b.risultati.forEach(r => r.formula = r.formula.replace(re, v)); }
    o[k] = v; if (k === 'tipo' && v === 'scelta' && !o.opzioni?.length) o.opzioni = ['Opzione 1', 'Opzione 2']; if (k === 'opzioni' && 'giusta' in o) o.giusta = Math.min(o.giusta, v.length - 1); if (k === 'fonte') { const f = trova(v); o.categoria = f?.campi[0].id || ''; o.valore = ''; } }, p);
  if (ty === 'formula') t.nextElementSibling.textContent = chk(v, trova(S.sel)).replace(/&\w+;/g, '');
});
async function importa(f) {
  let j; try { j = JSON.parse(await f.text()); } catch {} const L = j?.officina ? arr(j.apps, 200).filter(a => arr(a.schermate, 5).length) : []; if (!L.length) return toast('Questo file non è un progetto di Officina app.');
  await dbP; let n = 0, k = 0; for (const x of L) { const a = norma({ ...x, id: /^[\w-]{1,60}$/.test(x.id || '') ? x.id : undefined }), c = APPS.get(a.id); if (c) { if (JSON.stringify(norma({ ...clone(c.app), id: a.id })) === JSON.stringify(a)) { k++; continue; } a.id = uid('a'); a.nome = (a.nome + ' importata').slice(0, 40); } const v = { app: a, agg: Date.now() + n }; try { if (db) await db.doc('app/' + a.id).set(v); } catch { return toast('Importazione non riuscita. Riprova.'); } APPS.set(a.id, v); n++; }
  mie(); toast(`App importate: ${n}.` + (k ? ` Già presenti: ${k}.` : ''));
}
document.addEventListener('change', e => { const t = e.target; if (t.id === 'impo') { if (t.files[0]) importa(t.files[0]); t.value = ''; return; } if (t.id === 'dev') { S.dev = t.value; return palco(); } if (t.dataset.p && (t.tagName === 'SELECT' || /var|righe|opz/.test(t.dataset.t || '') || t.type === 'color')) { const y = $('#pan').scrollTop; pan(); $('#pan').scrollTop = y; } });

/* ---------- avvio ---------- */
$('#mod').innerHTML = MODELLI.map((m, i) => `<button class="it" data-a="mod0" data-i="${i}">${icona(m)}<span class="g"><b>${esc(m.nome)}</b><small>${esc(m.desc)}</small></span></button>`).join('');
fonti.then(() => { const a = norma(clone(MODELLI[0])), s = innerWidth < 900 ? .56 : .66; for (const k of ['tel', 'pie']) $('#duo').append(cornice(DEV[k], a, s)[0]); $('#duo').querySelectorAll('iframe').forEach(f => f.tabIndex = -1); $('#duo').style.pointerEvents = 'none'; }).catch(() => {});
const start = d => { if (d?.S?.app) { S = d.S; ann = d.ann || []; tutto(); palco(); } else tutto(); for (const i of ['idea', 'ric', 'rb']) if (d?.f?.[i] && $('#' + i)) $('#' + i).value = d.f[i]; };
window.claude?.hot?.snapshot(() => ({ S, ann: ann.slice(-10), f: Object.fromEntries(['idea', 'ric', 'rb'].map(i => [i, $('#' + i)?.value || ''])) }));
window.claude?.hot?.ready ? claude.hot.ready(start) : start();
window.__o = { norma, pacchetto, unico, get S() { return S; } };
}
