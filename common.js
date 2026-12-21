// Funzioni condivise da tutte le pagine
const PX = (() => {
  const store = {
    get(k, d) { try { const v = localStorage.getItem('phx-' + k); return v ? JSON.parse(v) : d } catch { return d } },
    set(k, v) { try { localStorage.setItem('phx-' + k, JSON.stringify(v)) } catch {} }
  };
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const pad = n => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d) };
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  function untilMidnight() { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const s = Math.max(0, Math.floor((m - n) / 1000)); return pad(s / 3600 | 0) + ':' + pad((s % 3600) / 60 | 0) + ':' + pad(s % 60) }
  let msgT;
  function toast(t) { let m = $('msg'); if (!m) { m = document.createElement('div'); m.id = 'msg'; document.body.appendChild(m) } m.textContent = t; m.hidden = false; clearTimeout(msgT); msgT = setTimeout(() => m.hidden = true, 3500) }
  let lang = store.get('lang', 'it');
  const listeners = [];
  function applyStatic(D) {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(e => { const v = D[lang][e.dataset.t]; if (v != null) e.textContent = v });
    document.querySelectorAll('[data-tp]').forEach(e => { const v = D[lang][e.dataset.tp]; if (v != null) e.placeholder = v });
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
  }
  function setupLang(D, onChange) {
    document.querySelectorAll('.lang button').forEach(b => b.onclick = () => {
      lang = b.dataset.l; store.set('lang', lang); applyStatic(D); onChange && onChange();
    });
    applyStatic(D);
  }
  async function copy(text, okMsg, failMsg) {
    try { await navigator.clipboard.writeText(text); toast(okMsg) }
    catch { toast(failMsg) }
  }
  // statistiche con serie giornaliera
  function addResult(key, won, slot, daily) {
    const st = store.get(key, { played: 0, won: 0, streak: 0, best: 0, dist: [], last: '' });
    st.played++;
    if (daily && st.last && st.last !== yesterday() && st.last !== dayKey()) st.streak = 0;
    if (won) { st.won++; st.streak++; st.best = Math.max(st.best, st.streak) } else st.streak = 0;
    st.dist[slot] = (st.dist[slot] || 0) + 1;
    if (daily) st.last = dayKey();
    store.set(key, st); return st;
  }
  return { store, $, esc, norm, dayKey, hash, rng, untilMidnight, toast, setupLang, copy, addResult, get lang() { return lang } };
})();
