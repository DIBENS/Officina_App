// Modelli di partenza. Le formule usano i nomi (id) degli ingressi.
window.MODELLI = [
{ nome: 'Ripasso esame', desc: 'Argomenti, flashcard, quiz e timer di studio', icona: 'libro', colore: '#0b5d63', schermate: [
  { nome: 'Oggi', icona: 'casa', blocchi: [
    { tipo: 'timer', titolo: 'Sessione di studio', minuti: 25 },
    { tipo: 'obiettivo', titolo: 'Esercizi svolti', meta: 5, unita: 'esercizi' },
    { tipo: 'elenco', titolo: 'Argomenti', largo: true, campi: [{ id: 'fatto', nome: 'Studiato', tipo: 'spunta' }, { id: 'nome', nome: 'Argomento', tipo: 'testo' }, { id: 'stato', nome: 'Difficoltà', tipo: 'scelta', opzioni: ['Facile', 'Medio', 'Difficile'] }], esempi: [{ nome: 'Scelta di portafoglio', stato: 'Medio' }, { nome: 'CAPM', stato: 'Facile', fatto: true }, { nome: 'Struttura a termine', stato: 'Difficile' }] }] },
  { nome: 'Carte', icona: 'carte', blocchi: [{ tipo: 'flashcard', titolo: 'Flashcard', carte: [{ fronte: 'Che cosa misura il beta?', retro: 'Il rischio sistematico: $\\beta_i=\\frac{\\mathrm{Cov}(R_i,R_M)}{\\sigma_M^2}$' }, { fronte: 'Indice di Sharpe', retro: '$S=\\frac{E[R_p]-r_f}{\\sigma_p}$' }, { fronte: 'Che cosa dice la SML?', retro: 'In equilibrio il rendimento atteso è lineare nel beta.' }] }] },
  { nome: 'Quiz', icona: 'spunta', blocchi: [{ tipo: 'quiz', titolo: 'Mettiti alla prova', domande: [{ domanda: 'Quale rischio non viene remunerato nel CAPM?', opzioni: ['Il rischio specifico', 'Il rischio sistematico', 'Il rischio di mercato'], giusta: 0, spiega: 'Si elimina con la diversificazione.' }, { domanda: 'Un titolo sopra la SML è', opzioni: ['sopravvalutato', 'sottovalutato', 'in equilibrio'], giusta: 1, spiega: 'Rende più del dovuto: il suo prezzo è basso.' }] }] }] },
{ nome: 'Spese personali', desc: 'Registro, totali, grafico per categoria', icona: 'soldi', colore: '#1c4fa1', schermate: [
  { nome: 'Spese', icona: 'lista', blocchi: [{ id: 'spese', tipo: 'elenco', titolo: 'Movimenti', campi: [{ id: 'cosa', nome: 'Descrizione', tipo: 'testo' }, { id: 'euro', nome: 'Importo', tipo: 'numero', unita: '€', totale: true }, { id: 'cat', nome: 'Categoria', tipo: 'scelta', opzioni: ['Casa', 'Cibo', 'Trasporti', 'Svago', 'Altro'] }, { id: 'quando', nome: 'Data', tipo: 'data' }], esempi: [{ cosa: 'Spesa settimanale', euro: 62.4, cat: 'Cibo', quando: '2026-12-22' }, { cosa: 'Abbonamento treno', euro: 45, cat: 'Trasporti', quando: '2026-12-20' }, { cosa: 'Cinema', euro: 9, cat: 'Svago', quando: '2026-12-19' }] }, { tipo: 'grafico', titolo: 'Per categoria', fonte: 'spese', categoria: 'cat', valore: 'euro' }, { tipo: 'grafico', titolo: 'Per mese', fonte: 'spese', categoria: 'quando', valore: 'euro' }] },
  { nome: 'Risparmio', icona: 'calcolo', blocchi: [{ tipo: 'calcolatrice', titolo: 'Quanto accumulo?', ingressi: [{ id: 'mese', nome: 'Risparmio mensile', unita: '€', valore: 200 }, { id: 'anni', nome: 'Anni', valore: 10 }, { id: 'tasso', nome: 'Rendimento annuo', unita: '%', valore: 3 }], risultati: [{ nome: 'Capitale versato', formula: 'mese*12*anni', unita: '€', decimali: 0 }, { nome: 'Capitale finale', formula: 'mese*((1+tasso/1200)^(anni*12)-1)/(tasso/1200)', unita: '€', decimali: 0 }] }] }] },
{ nome: 'Calcoli finanziari', desc: 'Rata, CAPM, valore attuale', icona: 'calcolo', colore: '#5b2a86', schermate: [
  { nome: 'Calcoli', icona: 'calcolo', blocchi: [
    { tipo: 'calcolatrice', titolo: 'Rata del mutuo', ingressi: [{ id: 'capitale', nome: 'Capitale', unita: '€', valore: 150000 }, { id: 'tan', nome: 'Tasso annuo', unita: '%', valore: 3.5 }, { id: 'anni', nome: 'Durata in anni', valore: 25 }], risultati: [{ id: 'rata', nome: 'Rata mensile', formula: 'capitale*(tan/1200)/(1-(1+tan/1200)^(-anni*12))', unita: '€' }, { nome: 'Interessi totali', formula: 'rata*anni*12-capitale', unita: '€', decimali: 0 }] },
    { tipo: 'calcolatrice', titolo: 'CAPM', ingressi: [{ id: 'rf', nome: 'Tasso privo di rischio', unita: '%', valore: 3 }, { id: 'rm', nome: 'Rendimento del mercato', unita: '%', valore: 9 }, { id: 'beta', nome: 'Beta', valore: 1.2 }], risultati: [{ nome: 'Rendimento richiesto', formula: 'rf+beta*(rm-rf)', unita: '%' }] },
    { tipo: 'calcolatrice', titolo: 'Valore attuale', ingressi: [{ id: 'flusso', nome: 'Flusso futuro', unita: '€', valore: 1000 }, { id: 'r', nome: 'Tasso di sconto', unita: '%', valore: 5 }, { id: 't', nome: 'Anni', valore: 3 }], risultati: [{ nome: 'Valore attuale', formula: 'flusso/(1+r/100)^t', unita: '€' }] }] },
  { nome: 'Formule', icona: 'libro', blocchi: [{ tipo: 'testo', titolo: 'CAPM', testo: '$$E[R_i]=r_f+\\beta_i(E[R_M]-r_f)$$' }, { tipo: 'testo', titolo: 'Valore attuale', testo: '$$VA=\\frac{F}{(1+r)^t}$$' }] }] },
{ nome: 'Allenamento', desc: 'Diario, obiettivo quotidiano, recupero', icona: 'peso', colore: '#b3400f', schermate: [
  { nome: 'Diario', icona: 'lista', blocchi: [{ id: 'serie', tipo: 'elenco', titolo: 'Serie svolte', campi: [{ id: 'es', nome: 'Esercizio', tipo: 'testo' }, { id: 'kg', nome: 'Carico', tipo: 'numero', unita: 'kg' }, { id: 'rip', nome: 'Ripetizioni', tipo: 'numero' }, { id: 'giorno', nome: 'Data', tipo: 'data' }], esempi: [{ es: 'Panca piana', kg: 60, rip: 8, giorno: '2026-12-23' }, { es: 'Squat', kg: 80, rip: 6, giorno: '2026-12-23' }] }, { tipo: 'timer', titolo: 'Recupero', minuti: 2 }] },
  { nome: 'Obiettivi', icona: 'cuore', blocchi: [{ tipo: 'obiettivo', titolo: 'Acqua', meta: 8, unita: 'bicchieri' }, { tipo: 'grafico', titolo: 'Ripetizioni per esercizio', fonte: 'serie', categoria: 'es', valore: 'rip' }] }] },
{ nome: 'Clienti e appuntamenti', desc: 'Rubrica, agenda e incassi per un\'attività', icona: 'persona', colore: '#0f5c7a', schermate: [
  { nome: 'Agenda', icona: 'orologio', blocchi: [{ id: 'agenda', tipo: 'elenco', titolo: 'Appuntamenti', campi: [{ id: 'ok', nome: 'Concluso', tipo: 'spunta' }, { id: 'cli', nome: 'Cliente', tipo: 'testo' }, { id: 'ora', nome: 'Ora e motivo', tipo: 'nota' }, { id: 'imp', nome: 'Importo', tipo: 'numero', unita: '€', totale: true }, { id: 'gg', nome: 'Data', tipo: 'data' }], esempi: [{ cli: 'Anna Esempio', ora: '10:00, prima consulenza', imp: 60, gg: '2027-01-11' }, { cli: 'Marco Prova', ora: '15:30, controllo', imp: 40, gg: '2027-01-12' }] }, { tipo: 'grafico', titolo: 'Incassi per mese', fonte: 'agenda', categoria: 'gg', valore: 'imp' }] },
  { nome: 'Clienti', icona: 'persona', blocchi: [{ tipo: 'elenco', titolo: 'Rubrica', largo: true, campi: [{ id: 'nome', nome: 'Nome', tipo: 'testo' }, { id: 'tel', nome: 'Telefono', tipo: 'testo' }, { id: 'note', nome: 'Note', tipo: 'nota' }], esempi: [{ nome: 'Anna Esempio', tel: '000 0000000', note: 'Preferisce la mattina' }] }] }] },
{ nome: 'Inventario', desc: 'Articoli, quantità, valore per reparto', icona: 'carrello', colore: '#7a4a0f', schermate: [
  { nome: 'Articoli', icona: 'lista', blocchi: [{ id: 'mag', tipo: 'elenco', titolo: 'Magazzino', campi: [{ id: 'art', nome: 'Articolo', tipo: 'testo' }, { id: 'qta', nome: 'Quantità', tipo: 'numero', unita: 'pz' }, { id: 'val', nome: 'Valore totale', tipo: 'numero', unita: '€', totale: true }, { id: 'rep', nome: 'Reparto', tipo: 'scelta', opzioni: ['Alimentari', 'Cancelleria', 'Altro'] }], esempi: [{ art: 'Quaderni', qta: 40, val: 80, rep: 'Cancelleria' }, { art: 'Caffè', qta: 12, val: 48, rep: 'Alimentari' }] }, { tipo: 'grafico', titolo: 'Valore per reparto', fonte: 'mag', categoria: 'rep', valore: 'val' }] }] },
{ nome: 'Gioco Memory', desc: 'Schermata intera scritta con codice libero', icona: 'stella', colore: '#8a1c4a', schermate: [
  { nome: 'Gioco', icona: 'stella', blocchi: [{ tipo: 'personalizzato', titolo: 'Memory', pieno: true, html: `<style>
body{display:grid;grid-template-rows:auto 1fr;gap:12px;padding:14px;max-width:620px;margin:auto}
#t{display:flex;justify-content:space-between;align-items:center;gap:10px}
#t button{background:var(--accento);color:var(--sfondo);border:0;border-radius:8px;padding:0 16px;font-weight:600}
#g{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);gap:8px;max-height:640px}
#g button{border:1px solid var(--linea);border-radius:10px;background:var(--accento);color:transparent;font-size:28px;font-weight:700}
#g .su{background:var(--carta);color:var(--testo)}#g .ok{opacity:.45}
</style>
<div id="t"><span id="s"></span><button id="n">Nuova partita</button></div><div id="g"></div>
<script>
const g = document.getElementById('g'), s = document.getElementById('s');
let su = [], mosse = 0, ok = 0, fermo = false;
const scrivi = () => { const r = app.leggi('record', 0); s.textContent = 'Mosse: ' + mosse + (r ? ', record: ' + r : ''); };
function nuova() {
  su = []; mosse = ok = 0; fermo = false; g.textContent = '';
  const c = [...'ABCDEFGH', ...'ABCDEFGH'].map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  c.forEach((x, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Carta ' + (i + 1)); b.onclick = () => gira(b, x); g.append(b); });
  scrivi();
}
function gira(b, x) {
  if (fermo || b.classList.contains('su')) return;
  b.classList.add('su'); b.textContent = x; su.push([b, x]);
  if (su.length < 2) return;
  mosse++; const [p, q] = su; su = [];
  if (p[1] === q[1]) { p[0].classList.add('ok'); q[0].classList.add('ok'); if (++ok === 8) { const r = app.leggi('record', 0); if (!r || mosse < r) app.salva('record', mosse); } }
  else { fermo = true; setTimeout(() => { for (const [e] of [p, q]) { e.classList.remove('su'); e.textContent = ''; } fermo = false; }, 750); }
  scrivi();
}
document.getElementById('n').onclick = nuova; nuova();
</script>` }] }] },
{ nome: 'App vuota', desc: 'Una schermata da riempire come vuoi', icona: 'stella', colore: '#0b1f4b', schermate: [{ nome: 'Inizio', icona: 'casa', blocchi: [] }] }
];
