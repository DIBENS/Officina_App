// Versione offline: le app create sono nel database del telefono (IndexedDB).
{
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const apri = new Promise((ok, no) => {
  const r = indexedDB.open('officina-app', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('doc'); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const su = async (st, modo, f) => { const t = (await apri).transaction(st, modo), fine = new Promise((ok, no) => { t.oncomplete = ok; t.onabort = t.onerror = () => no({ code: t.error?.name === 'QuotaExceededError' ? 'quota_exceeded' : 'unavailable' }); }); const x = await req(f(t.objectStore(st))); await fine; return x; };
const snap = (id, d) => ({ id, exists: d !== undefined, data: () => d });
const asc = [];
const lista = async c => { const r = IDBKeyRange.bound(c + '/', c + '/\uffff'), [k, v] = await Promise.all([su('doc', 'readonly', s => s.getAllKeys(r)), su('doc', 'readonly', s => s.getAll(r))]); const n = c.split('/').length + 1; return { docs: k.map((x, i) => [x, v[i]]).filter(([x]) => x.split('/').length === n).map(([x, d]) => snap(x.split('/').pop(), d)) }; };
const avvisa = p => { const c = p.split('/').slice(0, -1).join('/'); for (const [k, f] of asc) if (k === c) lista(c).then(f); };
const db = {
  doc: p => ({ get: async () => snap(p.split('/').pop(), await su('doc', 'readonly', s => s.get(p))), set: async d => { await su('doc', 'readwrite', s => s.put(d, p)); avvisa(p); }, delete: async () => { await su('doc', 'readwrite', s => s.delete(p)); avvisa(p); } }),
  collection: c => ({ onSnapshot: (f, err) => { asc.push([c, f]); lista(c).then(f, err); } })
};
window.claude = { use: async n => n === 'db' ? apri.then(() => db) : n === 'downloads' ? { save: async ({ filename, data }) => { const a = document.createElement('a'), u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return { status: 'saved' }; } } : null };
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e));
}
}
