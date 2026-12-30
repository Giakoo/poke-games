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
  // elenco dei suggerimenti: si apre sotto o sopra la casella, dove c'è spazio, senza uscire dallo schermo
  function placeSugg() {
    const u = $('sugg'), g = $('guess'); if (!u || !g || u.hidden) return;
    const r = g.getBoundingClientRect(), v = window.visualViewport, top = v ? v.offsetTop : 0, h = v ? v.height : innerHeight;
    const below = top + h - r.bottom - 14, above = r.top - top - 14, down = below >= 260 || below >= above;
    u.classList.toggle('down', down);
    if (down) { u.style.top = g.offsetTop + g.offsetHeight + 6 + 'px'; u.style.bottom = 'auto' } else { u.style.top = ''; u.style.bottom = '' }
    u.style.maxHeight = Math.max(120, Math.min(320, down ? below : above)) + 'px';
  }
  addEventListener('resize', placeSugg); addEventListener('scroll', placeSugg, { passive: true });
  if (window.visualViewport) visualViewport.addEventListener('resize', placeSugg);
  let msgT;
  function toast(t, ms = 3500) { let m = $('msg'); if (!m) { m = document.createElement('div'); m.id = 'msg'; document.body.appendChild(m) } m.textContent = t; m.hidden = false; clearTimeout(msgT); msgT = setTimeout(() => m.hidden = true, ms) }
  // prima visita: italiano a chi ha l'italiano tra le lingue del browser, inglese a tutti gli altri; poi vale la scelta fatta con IT/EN
  const mine = () => (navigator.languages?.length ? navigator.languages : [navigator.language || '']).some(l => /^it\b/i.test(l)) ? 'it' : 'en';
  let lang = store.get('lang', '') || mine();
  if (lang !== 'it' && lang !== 'en') lang = 'en';
  const listeners = [];
  function applyStatic(D) {
    document.documentElement.lang = lang;
    if (D[lang].title) document.title = D[lang].title;
    document.querySelectorAll('[data-t]').forEach(e => { const v = D[lang][e.dataset.t]; if (v != null) e.textContent = v });
    document.querySelectorAll('[data-tp]').forEach(e => { const v = D[lang][e.dataset.tp]; if (v != null) e.placeholder = v });
    document.querySelectorAll('.home').forEach(e => e.textContent = lang === 'it' ? 'Torna alla home' : 'Back to home');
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
  /* ---------- sfide giornaliere: stato di oggi + archivio ---------- */
  const KINDS = ['heardle', 'classic', 'dex', 'shadow', 'cry', 'ident', 'palette', 'duel'];
  const ARCH0 = '2026-12-01'; // primo giorno disponibile nell'archivio
  const dKey = k => k === 'heardle' ? 'h-day' : 'p-day-' + k;
  const validDay = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(new Date(d + 'T12:00')) && d >= ARCH0 && d <= dayKey();
  function dayGet(kind, date) {
    const s = store.get(dKey(kind), null);
    if (s && s.date === date) return s;
    return store.get('arch-' + kind, {})[date] || null;
  }
  function daySet(kind, s) {
    const cur = store.get(dKey(kind), null);
    const put = x => { const a = store.get('arch-' + kind, {}); a[x.date] = x; store.set('arch-' + kind, a) };
    if (cur && cur.date === s.date) store.set(dKey(kind), s);
    else if (s.date === dayKey()) { if (cur) put(cur); store.set(dKey(kind), s) }
    else put(s);
  }
  const fmtDay = (d, o) => new Date(d + 'T12:00').toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', o || { day: 'numeric', month: 'long', year: 'numeric' });
  const CT = {
    it: { title: 'Archivio', note: 'Scegli un giorno e recupera la sfida che hai perso. Le partite dell’archivio non cambiano la tua serie.', ok: 'Vinta', no: 'Persa', mid: 'Iniziata', todo: 'Da fare', prev: 'Mese precedente', next: 'Mese successivo' },
    en: { title: 'Archive', note: 'Pick a day and catch up on a challenge you missed. Archive games don’t change your streak.', ok: 'Won', no: 'Lost', mid: 'Started', todo: 'To do', prev: 'Previous month', next: 'Next month' }
  };
  let calM = null;
  function calendar(el, kind, hrefOf) {
    const T = CT[lang], today = dayKey(); calM = calM || today.slice(0, 7);
    const [y, m] = calM.split('-').map(Number), n = new Date(y, m, 0).getDate(), lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const wd = [...Array(7)].map((_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { weekday: 'short' }));
    let h = '';
    for (let i = 0; i < lead; i++) h += '<span></span>';
    for (let d = 1; d <= n; d++) {
      const k = calM + '-' + pad(d);
      if (!validDay(k)) { h += `<span class="off">${d}</span>`; continue }
      const s = dayGet(kind, k), c = s ? s.over ? s.won ? 'ok' : 'no' : s.guesses.length ? 'mid' : 'todo' : 'todo';
      h += `<a href="${hrefOf(k, k === today)}" class="${c}${k === today ? ' now' : ''}" aria-label="${esc(fmtDay(k) + ': ' + T[c])}">${d}<i>${c === 'ok' ? '✔' : c === 'no' ? '✘' : c === 'mid' ? '…' : ''}</i></a>`;
    }
    const name = new Date(y, m - 1, 1).toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { month: 'long', year: 'numeric' });
    el.innerHTML = `<div class="calh"><button class="cp" aria-label="${T.prev}" ${calM <= ARCH0.slice(0, 7) ? 'disabled' : ''}>◀</button><h3>${esc(name)}</h3><button class="cn" aria-label="${T.next}" ${calM >= today.slice(0, 7) ? 'disabled' : ''}>▶</button></div>
      <div class="calg">${wd.map(w => `<b>${esc(w)}</b>`).join('')}${h}</div>
      <div class="legend"><span><i style="background:var(--ok)"></i>${T.ok}</span><span><i style="background:var(--bad)"></i>${T.no}</span><span><i style="background:var(--mid)"></i>${T.mid}</span></div><p class="note" style="margin-top:12px">${esc(T.note)}</p>`;
    const go = s => { const d = new Date(y, m - 1 + s, 1); calM = d.getFullYear() + '-' + pad(d.getMonth() + 1); calendar(el, kind, hrefOf) };
    el.querySelector('.cp').onclick = () => go(-1); el.querySelector('.cn').onclick = () => go(1);
  }

  /* ---------- barra in alto con tutti i giochi (heardle, pokemon, sfide) ---------- */
  const NAMES = { classic: ['Classico', 'Classic'], dex: ['Pokédex', 'Pokédex'], shadow: ['Sagoma', 'Silhouette'], cry: ['Verso', 'Cry'], ident: ['Identikit', 'Profile'], palette: ['Palette', 'Palette'], duel: ['Più o meno', 'Higher or lower'], heardle: ['Heardle', 'Heardle'] };
  function gameNav() {
    const n = $('gnav'); if (!n) return;
    const file = location.pathname.split('/').pop().replace('.html', ''), h = location.hash.slice(1), m = /^([a-z]+)(?:-(.+))?$/.exec(h);
    const [here, mode] = file === 'heardle' ? ['heardle', h || 'daily'] : m && NAMES[m[1]] ? [m[1], m[2] || 'infinite'] : [file === 'sfide' ? 'palette' : 'classic', 'daily'];
    // si resta nella stessa modalità (giornaliero, infinito, archivio) passando da un gioco all'altro
    n.innerHTML = Object.keys(NAMES).map(k => `<a role="tab" data-g="${k}" aria-selected="${k === here}" href="${k === 'heardle' ? 'heardle.html#' + mode : (k === 'palette' || k === 'duel' ? 'sfide' : 'pokemon') + '.html#' + k + (mode === 'infinite' ? '' : '-' + mode)}">${NAMES[k][lang === 'it' ? 0 : 1]}</a>`).join('');
  }
  gameNav(); addEventListener('hashchange', gameNav); listeners.push(gameNav);

  /* ---------- medaglie ---------- */
  const PK = KINDS.slice(1);
  const wonOf = k => { const s = store.get(k, null); return s ? s.won ?? s.best ?? 0 : 0 };
  const archN = () => KINDS.reduce((t, k) => t + Object.values(store.get('arch-' + k, {})).filter(s => s.over && s.late).length, 0);
  const todayN = () => KINDS.filter(k => dayGet(k, dayKey())?.over).length;
  const bestDaily = () => Math.max(0, ...['h-daily', ...PK.map(k => 'p-' + k + '-d')].map(k => store.get(k, {}).best || 0));
  const pkmnWon = () => PK.filter(k => k !== 'duel').reduce((t, k) => t + wonOf('p-' + k + '-d') + wonOf('p-' + k + '-i'), 0);
  const level = xp => Math.floor((1 + Math.sqrt(1 + (xp || 0) / 12.5)) / 2); // il livello l richiede 50*l*(l-1) punti
  const pr = k => store.get('prog', {}).cnt?.[k] || 0; // contatori di progress.js
  const saf = f => { const s = store.get('saf', null); return s ? f(s) || 0 : 0 }; // raccolta del Safari
  const BADGES = [
    { id: 'first', ic: '🌱', c: '#3fa129', max: 1, v: () => wonOf('h-daily') + wonOf('h-inf') + pkmnWon(), it: ['Primo passo', 'Vinci la tua prima partita'], en: ['First step', 'Win your first game'] },
    { id: 'one', ic: '🎯', c: '#e62829', max: 1, v: () => store.get('one-shot', 0), it: ['Al primo colpo', 'Indovina al primo tentativo'], en: ['One shot', 'Guess right on the first try'] },
    { id: 'all', ic: '🌈', c: '#ef4179', max: KINDS.length, v: todayN, it: ['Giornata piena', 'Completa tutte e 8 le sfide dello stesso giorno'], en: ['Full day', 'Finish all 8 challenges on the same day'] },
    { id: 'week', ic: '🔥', c: '#ff8000', max: 7, v: bestDaily, it: ['Settimana di fuoco', 'Vinci 7 giorni di fila in una sfida giornaliera'], en: ['Week on fire', 'Win a daily challenge 7 days in a row'] },
    { id: 'month', ic: '👑', c: '#c99a00', max: 30, v: bestDaily, it: ['Costanza', 'Vinci 30 giorni di fila in una sfida giornaliera'], en: ['Dedication', 'Win a daily challenge 30 days in a row'] },
    { id: 'ear', ic: '🎧', c: '#2980ef', max: 10, v: () => wonOf('h-daily') + wonOf('h-inf'), it: ['Orecchio d’oro', 'Indovina 10 brani nell’Heardle'], en: ['Golden ear', 'Guess 10 songs in the Heardle'] },
    { id: 'prof', ic: '📘', c: '#9141cb', max: 50, v: pkmnWon, it: ['Professore', 'Indovina 50 Pokémon'], en: ['Professor', 'Guess 50 Pokémon'] },
    { id: 'time', ic: '⏳', c: '#1f8f86', max: 5, v: archN, it: ['Viaggio nel tempo', 'Completa 5 sfide dell’archivio'], en: ['Time travel', 'Finish 5 archive challenges'] },
    { id: 'paint', ic: '🎨', c: '#c2257a', max: 1, v: () => store.get('pal-perfect', 0), it: ['Occhio d’artista', 'Indovina 5 palette su 5 in una partita'], en: ['Artist’s eye', 'Guess 5 palettes out of 5 in one game'] },
    { id: 'duel', ic: '⚔️', c: '#5a7a16', max: 15, v: () => store.get('p-duel-i', {}).best || 0, it: ['Imbattibile', 'Fai 15 di fila in Più o meno'], en: ['Unbeatable', 'Get 15 in a row in Higher or lower'] },
    { id: 'legend', ic: '🐉', c: '#1f7a4d', max: 100, v: bestDaily, it: ['Leggendario', 'Vinci 100 giorni di fila in una sfida giornaliera'], en: ['Legendary', 'Win a daily challenge 100 days in a row'] },
    { id: 'perfect', ic: '💎', c: '#1aa3c4', max: 1, v: () => pr('perfect'), it: ['Giornata perfetta', 'Vinci tutte e 8 le sfide dello stesso giorno'], en: ['Perfect day', 'Win all 8 challenges on the same day'] },
    { id: 'sniper', ic: '🏹', c: '#b0322a', max: 10, v: () => pr('one'), it: ['Cecchino', 'Indovina al primo tentativo 10 volte'], en: ['Sharpshooter', 'Guess on the first try 10 times'] },
    { id: 'ten', ic: '💯', c: '#d0602a', max: 1, v: () => pr('ten'), it: ['Dieci e lode', 'Fai 10 su 10 nel Più o meno giornaliero'], en: ['Top marks', 'Get 10 out of 10 in the daily Higher or lower'] },
    { id: 'shiny', ic: '✨', c: '#c79a00', max: 10, v: () => pr('shiny'), it: ['Occhio allo shiny', 'Indovina 10 palette shiny'], en: ['Shiny eye', 'Guess 10 shiny palettes'] },
    { id: 'fest', ic: '🎉', c: '#a03fb8', max: 3, v: () => (pr('fests') || []).length, it: ['Festaiolo', 'Fai una sfida del giorno durante 3 festività diverse'], en: ['Party animal', 'Play a daily challenge during 3 different holidays'] },
    { id: 'owl', ic: '🦉', c: '#5b4636', max: 1, v: () => pr('owl'), it: ['Nottambulo', 'Finisci una partita tra mezzanotte e le 5'], en: ['Night owl', 'Finish a game between midnight and 5 am'] },
    { id: 'mis3', ic: '🎖️', c: '#3f6fb5', max: 1, v: () => pr('mis3'), it: ['Missione compiuta', 'Completa le 3 missioni dello stesso giorno'], en: ['Mission accomplished', 'Complete all 3 missions on the same day'] },
    { id: 'shop', ic: '🛍️', c: '#d1487f', max: 5, v: () => pr('shop'), it: ['Cliente fisso', 'Compra 5 cose nel negozio'], en: ['Regular customer', 'Buy 5 things in the shop'] },
    { id: 'lv10', ic: '⭐', c: '#7a52c7', max: 10, v: () => level(store.get('prog', {}).xp), it: ['Veterano', 'Arriva al livello 10'], en: ['Veteran', 'Reach level 10'] },
    { id: 'saf10', ic: '🌿', c: '#4f9a5e', max: 10, v: () => saf(s => Object.keys(s.got).length), it: ['Esploratore', 'Prendi 10 Pokémon diversi nel Safari'], en: ['Explorer', 'Catch 10 different Pokémon in the Safari'] },
    { id: 'saf100', ic: '🗺️', c: '#8a6a14', max: 100, v: () => saf(s => Object.keys(s.got).length), it: ['Collezionista', 'Prendi 100 Pokémon diversi nel Safari'], en: ['Collector', 'Catch 100 different Pokémon in the Safari'] },
    { id: 'safshi', ic: '🌟', c: '#c79a00', max: 1, v: () => saf(s => Object.keys(s.sh).length), it: ['Che luccichio!', 'Trova uno shiny nel Safari'], en: ['What a sparkle!', 'Find a shiny in the Safari'] },
    { id: 'safleg', ic: '⚡', c: '#5a63a8', max: 1, v: () => saf(s => s.lg), it: ['Faccia a faccia', 'Prendi un leggendario nel Safari'], en: ['Face to face', 'Catch a Legendary in the Safari'] },
    { id: 'safreg', ic: '🧭', c: '#2f7a45', max: 1, v: () => saf(s => s.rg), it: ['Guida esperta', 'Completa il Pokédex di una regione nel Safari'], en: ['Expert guide', 'Complete a region’s Pokédex in the Safari'] }
  ];
  function badges(quiet) {
    const got = store.get('badges', {}), fresh = [];
    const list = BADGES.map(b => {
      const v = Math.min(b.max, b.v());
      if (v >= b.max && !got[b.id]) { got[b.id] = dayKey(); fresh.push(b) }
      return { id: b.id, ic: b.ic, c: b.c, max: b.max, v: got[b.id] ? b.max : v, on: got[b.id] || '', name: b[lang][0], desc: b[lang][1] };
    });
    if (fresh.length) {
      store.set('badges', got);
      if (!quiet) setTimeout(() => toast((lang === 'it' ? '🏅 Nuova medaglia: ' : '🏅 New badge: ') + fresh.map(b => b.ic + ' ' + b[lang][0]).join(', ')), 900);
    }
    list.fresh = fresh; return list;
  }
  // da chiamare a fine partita, dopo aver salvato; o = { k, m, score, shiny } (vedi progress.js)
  function finished(won, tries, o) { if (won && tries === 1) store.set('one-shot', 1); if (typeof PRO !== 'undefined' && o) PRO.end(won, tries, o); else badges() }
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
    dispatchEvent(new CustomEvent('phx-sfx', { detail: name })); // per le animazioni (anim.js), anche a volume spento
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
  /* brani a tema (themes.js): note "Do5:4" in sedicesimi, battute separate da |, un accordo per battuta ("C/G" = metà e metà) */
  let song = null;
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pcOf = s => PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
  function parseSong(o) {
    const lead = [], L = o.len || 16; let at = 0;
    for (const bar of o.mel.split('|')) for (const k of bar.trim().split(/\s+/)) {
      const [n, d] = k.split(':'); if (n !== 'r') lead[at] = [pcOf(n) + 12 * (+n.slice(-1) + 1), +d]; at += +d;
    }
    const chords = o.ch.trim().split(/\s+/).map(b => b.split('/').map(x => {
      const r = (pcOf(x) + 12) % 12, minor = /m/.test(x), root = r < 4 ? 60 + r : 48 + r;
      return { bass: r < 4 ? 48 + r : 36 + r, notes: [root, root + (minor ? 3 : 4), root + 7] };
    }));
    return { lead, chords, L, total: at, step: 60 / o.bpm / 4, wave: o.w || 'square', style: o.st || 'arp', oct: o.oct ?? -12 };
  }
  function setSong(o) {
    const go = !!mTimer; if (go) musicStop();
    song = o ? parseSong(o) : null; mStep = 0;
    if (go) setTimeout(musicPlay, 200);
  }
  function songStep(t) {
    const { lead, chords, L, total, step: S, wave, style, oct } = song, at = mStep % total, again = Math.floor(mStep / total) % 2, s = at % L;
    const bar = chords[Math.floor(at / L)], ch = bar[bar.length > 1 && s >= L / 2 ? 1 : 0], six = L === 12 && style === 'jig';
    const stab = (l, g) => ch.notes.forEach(n => mNote(n, t, S * l, 'square', g)), bass = l => mNote(ch.bass, t, S * l, 'triangle', 0.2);
    if (style === 'arp') { if (s % 2 === 0) mNote(ch.notes[[0, 1, 2, 1][(s / 2) % 4]] + 12, t, S * 1.6, 'square', 0.028); if (s % 8 === 0) bass(5) }
    else if (style === 'full') { if (s % 2 === 0) mNote(ch.notes[[0, 1, 2, 1][(s / 2) % 4]] + 12, t, S * 1.6, 'square', 0.03); if (s === 0 || s === 6 || s === 8 || s === 14) bass(1.8); if (s === 4 || s === 12) stab(1.2, 0.01) }
    else if (style === 'box') { if (s % 2 === 0) mNote(ch.notes[[0, 2, 1, 2][(s / 2) % 4]] + 12, t, S * 3, 'sine', 0.05); if (s === 0) bass(8) }
    else if (style === 'oom') { if (s === 0 || (L === 16 && s === 8)) bass(3); else if (s % 4 === 0) stab(1.6, 0.018) }
    else if (style === 'jig') { if (s === 0 || s === 6) bass(3); else if (six && (s === 4 || s === 10)) stab(1.4, 0.018) }
    else if (style === 'off') { if (s === 0 || s === 6 || s === 8 || s === 14) bass(1.8); if (s % 4 === 2) stab(1.2, 0.016) }
    else if (style === 'sneak') { if (s % 4 === 0) mNote(ch.bass + (s % 8 ? 7 : 0), t, S * 1.6, 'triangle', 0.22) }
    const n = lead[at];
    if (n) mNote(n[0] + (again ? oct : 0), t, S * n[1] * 0.92, wave, wave === 'square' ? 0.055 : 0.15); // la seconda volta cambia ottava, per variare
    mStep++; mNext += S;
  }
  function schedule() {
    while (mNext < ctx.currentTime + 0.2) {
      if (song) { songStep(mNext); continue }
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
    it: ['Effetti sonori', 'Volume effetti', 'Musica', 'Volume musica', 'Audio', 'In questa pagina la musica è in pausa per non disturbare l’ascolto.'],
    en: ['Sound effects', 'Effects volume', 'Music', 'Music volume', 'Audio', 'Music is paused on this page so it doesn’t get in the way of listening.']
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
    // link verso un'altra pagina: prima la transizione (che lascia finire anche il bip)
    if (el.tagName === 'A' && !e.button && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && el.target !== '_blank') {
      const u = new URL(el.href, location.href);
      if (u.origin === location.origin && u.pathname !== location.pathname) { e.preventDefault(); typeof ANIM !== 'undefined' ? ANIM.go(u.href) : setTimeout(() => location.href = u.href, 140) }
    }
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountSfx); else mountSfx();
  const sfxActive = () => sOn && sVol > 0;

  return { store, $, esc, norm, dayKey, hash, rng, untilMidnight, toast, placeSugg, setupLang, copy, addResult, sfx, sfxActive, musicHold, KINDS, validDay, dayGet, daySet, fmtDay, calendar, badges, level, finished, setSong, onLang: f => listeners.push(f), get lang() { return lang } };
})();

// pulsante per installare il sito come app: compare solo dove si può fare davvero
(() => {
  const foot = document.querySelector('footer'); if (!foot || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
  const T = { it: ['Installa come app', 'Tocca il pulsante Condividi del browser, poi "Aggiungi alla schermata Home".'], en: ['Install as an app', 'Tap your browser’s Share button, then "Add to Home Screen".'] };
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const b = document.createElement('button'); b.type = 'button'; b.id = 'appBtn'; b.className = 'ftb'; b.hidden = !ios; foot.append(b);
  const text = () => b.textContent = T[PX.lang][0]; text(); PX.onLang(text);
  let ev = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; b.hidden = false });
  addEventListener('appinstalled', () => { ev = null; b.hidden = true });
  b.onclick = async () => { if (!ev) return PX.toast(T[PX.lang][1], 8000); const e = ev; ev = null; e.prompt(); const r = await e.userChoice; if (r.outcome !== 'accepted') b.hidden = true };
})();
