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
      lang = b.dataset.l; store.set('lang', lang); applyStatic(D); listeners.forEach(f => f()); onChange && onChange();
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
  /* ---------- effetti sonori 8-bit (Web Audio, nessun file) ---------- */
  let ctx = null, sOn = store.get('sfx-on', true), sVol = store.get('sfx-vol', 50);
  const SOUNDS = {
    click: [[740, 0, .09, 'triangle', .9, 1100]],
    ok: [[659, 0, .08], [988, .08, .16]],
    bad: [[311, 0, .11], [233, .11, .2]],
    skip: [[523, 0, .07, 'triangle'], [392, .07, .12, 'triangle']],
    win: [[523, 0, .1], [659, .1, .1], [784, .2, .1], [1047, .3, .35]],
    lose: [[392, 0, .16, 'triangle'], [330, .16, .16, 'triangle'], [262, .32, .4, 'triangle']]
  };
  function tone(f, t0, d, type, g, f2) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d * 0.6);
    a.gain.setValueAtTime(0.0001, t0);
    a.gain.linearRampToValueAtTime(0.16 * g * sVol / 100, t0 + 0.008);
    a.gain.setValueAtTime(0.16 * g * sVol / 100, t0 + d * 0.35);
    a.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(a).connect(ctx.destination); o.start(t0); o.stop(t0 + d + 0.05);
  }
  function getCtx() {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)() } catch { return null }
    return ctx;
  }
  function sfx(name) {
    if (!sOn || !sVol || !SOUNDS[name] || !getCtx()) return;
    const go = () => {
      const t = ctx.currentTime + 0.03;
      for (const [f, s, d, ty, g, f2] of SOUNDS[name]) tone(f, t + s, d, ty || 'square', g ?? 1, f2);
    };
    // se l'audio è "addormentato" aspetta che sia sveglio, così il suono non parte tagliato
    if (ctx.state !== 'running') ctx.resume().then(go).catch(() => {}); else go();
  }
  // tiene l'audio sveglio: lo riattiva al primo tocco, prima ancora del clic
  addEventListener('pointerdown', () => { if (sOn && sVol && getCtx() && ctx.state !== 'running') ctx.resume().catch(() => {}) }, true);
  /* ---------- musica di sottofondo: motivetto 8-bit originale in loop ---------- */
  let mOn = store.get('mus-on', true), mVol = store.get('mus-vol', 30), mTimer = null, mStep = 0, mNext = 0, mOut = null, hold = false, wanted = false;
  const STEP = 60 / 112 / 4; // sedicesimi a 112 bpm
  // accordi (arpeggio), basso e melodia per 8 battute: La-, Fa, Do, Sol, La-, Fa, Sol, Mi
  const CH = [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]];
  const BASS = [45, 41, 48, 43, 45, 41, 43, 40];
  const MEL = [
    [[0, 76, 2], [2, 74, 2], [4, 72, 3], [8, 69, 4], [12, 72, 2], [14, 74, 2]],
    [[0, 72, 4], [4, 69, 2], [6, 65, 2], [8, 69, 3], [12, 72, 4]],
    [[0, 76, 2], [2, 79, 2], [4, 76, 2], [6, 74, 2], [8, 72, 4], [12, 76, 4]],
    [[0, 74, 4], [4, 71, 2], [6, 67, 2], [8, 71, 3], [12, 74, 4]],
    [[0, 81, 2], [2, 79, 2], [4, 76, 3], [8, 72, 2], [10, 74, 2], [12, 76, 4]],
    [[0, 77, 2], [2, 76, 2], [4, 72, 3], [8, 69, 4], [12, 72, 2], [14, 74, 2]],
    [[0, 74, 3], [4, 71, 2], [6, 74, 2], [8, 79, 4], [12, 77, 2], [14, 76, 2]],
    [[0, 76, 4], [4, 71, 2], [6, 68, 2], [8, 64, 6]]
  ];
  function mNote(m, t, d, type, g) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.01);
    a.gain.setValueAtTime(g, t + d * 0.5); a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(a).connect(mOut); o.start(t); o.stop(t + d + 0.05);
  }
  function schedule() {
    while (mNext < ctx.currentTime + 0.2) {
      const bar = (mStep >> 4) % 8, s = mStep % 16, t = mNext;
      if (s % 2 === 0) mNote(CH[bar][[0, 1, 2, 1][(s / 2) % 4]] + 12, t, STEP * 1.6, 'square', 0.035);
      if (s === 0 || s === 6 || s === 8 || s === 14) mNote(BASS[bar], t, STEP * 1.8, 'triangle', 0.2);
      for (const [st, m, l] of MEL[bar]) if (st === s) mNote(m, t, STEP * l * 0.95, 'square', 0.06);
      mStep++; mNext += STEP;
    }
  }
  function musicPlay() {
    if (!mOn || !mVol || hold || mTimer || !wanted || document.hidden || !getCtx()) return;
    if (ctx.state !== 'running') { ctx.resume().then(() => { if (!mTimer) musicPlay() }).catch(() => {}); return }
    if (!mOut) { mOut = ctx.createGain(); mOut.connect(ctx.destination) }
    mOut.gain.cancelScheduledValues(ctx.currentTime); mOut.gain.setTargetAtTime(mVol / 100, ctx.currentTime, 0.3);
    mNext = ctx.currentTime + 0.08; mTimer = setInterval(schedule, 40); schedule();
  }
  function musicStop() {
    clearInterval(mTimer); mTimer = null;
    if (mOut) { mOut.gain.cancelScheduledValues(ctx.currentTime); mOut.gain.setTargetAtTime(0, ctx.currentTime, 0.04) }
  }
  // il browser permette l'audio solo dopo un'interazione: la musica parte al primo tocco/tasto
  const wake = () => { if (!wanted) { wanted = true; musicPlay() } };
  addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
  document.addEventListener('visibilitychange', () => document.hidden ? musicStop() : musicPlay());
  function musicHold(b) { hold = b; b ? musicStop() : musicPlay(); if ($('musHold')) $('musHold').hidden = !hold }

  const SL = {
    it: ['Effetti sonori', 'Volume effetti', 'Musica', 'Volume musica', 'Audio', 'In questa pagina la musica è in pausa per non disturbare i brani.'],
    en: ['Sound effects', 'Effects volume', 'Music', 'Music volume', 'Audio', 'Music is paused on this page so it doesn’t clash with the songs.']
  };
  function mountSfx() {
    const h = document.querySelector('header'); if (!h) return;
    const w = document.createElement('div'); w.className = 'sfx';
    w.innerHTML = '<button id="sfxBtn" aria-expanded="false" data-nosfx></button><div class="sfxpop" id="sfxPop" hidden>'
      + '<label><input type="checkbox" id="sfxOn"> <span id="sfxL"></span></label><label class="sv"><span aria-hidden="true">🔉</span><input type="range" id="sfxVol" min="0" max="100" step="5"><span id="sfxN"></span></label>'
      + '<label><input type="checkbox" id="musOn"> <span id="musL"></span></label><label class="sv"><span aria-hidden="true">🎵</span><input type="range" id="musVol" min="0" max="100" step="5"><span id="musN"></span></label>'
      + '<p class="note" id="musHold" hidden></p></div>';
    const lg = h.querySelector('.lang'); lg ? lg.after(w) : h.appendChild(w);
    const draw = () => {
      const T = SL[lang];
      $('sfxBtn').textContent = (sOn && sVol) || (mOn && mVol) ? '🔊' : '🔇';
      $('sfxBtn').setAttribute('aria-label', T[4]);
      $('sfxL').textContent = T[0]; $('sfxVol').setAttribute('aria-label', T[1]);
      $('musL').textContent = T[2]; $('musVol').setAttribute('aria-label', T[3]); $('musHold').textContent = T[5]; $('musHold').hidden = !hold;
      $('sfxOn').checked = sOn; $('sfxVol').value = sVol; $('sfxN').textContent = sVol; $('sfxVol').disabled = !sOn;
      $('musOn').checked = mOn; $('musVol').value = mVol; $('musN').textContent = mVol; $('musVol').disabled = !mOn;
    };
    draw(); listeners.push(draw);
    $('sfxBtn').onclick = e => { e.stopPropagation(); const p = $('sfxPop'); p.hidden = !p.hidden; $('sfxBtn').setAttribute('aria-expanded', !p.hidden) };
    $('sfxOn').onchange = () => { sOn = $('sfxOn').checked; store.set('sfx-on', sOn); draw(); sfx('click') };
    $('sfxVol').oninput = () => { sVol = +$('sfxVol').value; store.set('sfx-vol', sVol); draw() };
    $('sfxVol').onchange = () => sfx('ok');
    $('musOn').onchange = () => { mOn = $('musOn').checked; store.set('mus-on', mOn); draw(); wanted = true; mOn ? musicPlay() : musicStop() };
    $('musVol').oninput = () => {
      mVol = +$('musVol').value; store.set('mus-vol', mVol); draw();
      if (!mVol) musicStop(); else if (!mTimer) { wanted = true; musicPlay() } else if (mOut) mOut.gain.setTargetAtTime(mVol / 100, ctx.currentTime, 0.05);
    };
    document.addEventListener('click', e => { if (!w.contains(e.target)) { $('sfxPop').hidden = true; $('sfxBtn').setAttribute('aria-expanded', 'false') } });
  }
  // clic sui controlli: un piccolo "bip" (tranne quelli che hanno già un suono proprio)
  document.addEventListener('click', e => {
    const el = e.target.closest('button,a,summary,input[type=checkbox],input[type=radio]');
    if (!el || el.closest('[data-nosfx]') || el.disabled) return;
    sfx('click');
    // link verso un'altra pagina: aspetta che il bip finisca prima di cambiare pagina
    if (el.tagName === 'A' && sOn && sVol && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && el.target !== '_blank') {
      const u = new URL(el.href, location.href);
      if (u.origin === location.origin && u.pathname !== location.pathname) { e.preventDefault(); setTimeout(() => location.href = u.href, 140) }
    }
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountSfx); else mountSfx();
  const sfxActive = () => sOn && sVol > 0;

  return { store, $, esc, norm, dayKey, hash, rng, untilMidnight, toast, setupLang, copy, addResult, sfx, sfxActive, musicHold, get lang() { return lang } };
})();
