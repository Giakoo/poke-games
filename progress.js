// Punti, livelli, missioni del giorno, obiettivi, negozio e personalizzazioni (va caricato dopo common.js)
const PRO = (() => {
  const { store, esc } = PX, li = () => PX.lang === 'it' ? 0 : 1;
  const NAMES = { heardle: ['Heardle', 'Heardle'], classic: ['Classico', 'Classic'], dex: ['Pokédex', 'Pokédex'], shadow: ['Sagoma', 'Silhouette'], cry: ['Verso', 'Cry'], ident: ['Identikit', 'Profile'], palette: ['Palette', 'Palette'], duel: ['Più o meno', 'Higher or lower'] };
  // icone originali dei giochi: 'i:nome' = strumento, 'b:id' = medaglia di palestra
  const SPR = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/';
  const GYM = { first: 1, one: 3, all: 4, week: 20, month: 6, ear: 9, prof: 46, time: 35, paint: 24, duel: 17, legend: 16, perfect: 50, sniper: 37, ten: 14, shiny: 40, fest: 23, owl: 12, mis3: 8, shop: 18, lv10: 7, saf10: 2, saf100: 5, safshi: 10, safleg: 11, safreg: 13 };
  const pic = ic => ic[0] === 't' && ic[1] === ':' ? `<i class="disc d${ic[2]}"></i>` : ic[1] !== ':' ? esc(ic) : `<img class="spr" src="${SPR}${ic[0] === 'b' ? 'badges/' + GYM[ic.slice(2)] : 'items/' + ic.slice(2)}.png" alt="">`;
  const stat = (k, m) => store.get(k === 'heardle' ? (m === 'd' ? 'h-daily' : 'h-inf') : 'p-' + k + '-' + m, {});
  const sum = f => PX.KINDS.reduce((t, k) => t + (f(k) || 0), 0);
  const wins = () => sum(k => (stat(k, 'd').won || 0) + (k === 'duel' ? 0 : stat(k, 'i').won || 0));
  const todayN = () => PX.KINDS.filter(k => PX.dayGet(k, PX.dayKey())?.over).length;

  /* ---------- stato salvato ---------- */
  let S;
  function load() {
    S = store.get('prog', null);
    if (!S) { // prima volta: un regalo in base a quanto si è già giocato
      const d = sum(k => stat(k, 'd').played), g = Math.min(600, wins() * 5 + d * 5);
      S = { xp: g, coins: g, cnt: { d }, day: null, got: {}, own: [] };
    }
    if (S.day?.date !== PX.dayKey()) S.day = { date: PX.dayKey(), ev: {}, mis: [] };
    return S;
  }
  const save = () => { store.set('prog', S); clearTimeout(meT); meT = setTimeout(me, 0) };
  let meT;
  const give = n => { S.xp += n; S.coins += n };
  const level = PX.level, need = l => 50 * l * (l - 1); // punti totali per arrivare al livello l

  /* ---------- Safari: ball da lanciare, vinte giocando (la pagina è in safari.js) ---------- */
  // b = Safari Ball, m = Master Ball, f = bacche, got = quante volte è uscito ogni Pokémon, sh = shiny
  let Z, won3 = { b: 0, m: 0 };
  function safari() { Z = store.get('saf', null) || { b: 10, m: 0, f: 0, n: 0, p: 0, l: 0, got: {}, sh: {}, ms: {}, lg: 0, rg: 0, g: 1 }; return Z }
  const safSave = () => store.set('saf', Z);
  const balls = (b, m = 0) => { safari(); Z.b += b; Z.m += m; won3.b += b; won3.m += m; safSave() };
  const has = id => { const s = id[0] === 's', z = store.get('saf', null); return !!(z && (s ? z.sh[id.slice(1)] : z.got[id])) };
  // giorni di fila con almeno una sfida giornaliera: al settimo una Master Ball, poi si ricomincia
  const GIFT = [1, 1, 2, 2, 3, 3, 5];
  const prev = () => { const d = new Date(); d.setDate(d.getDate() - 1); return PX.dayKey(d) };
  function days() { load(); const c = S.cnt, today = c.sd === PX.dayKey(); return { n: today || c.sd === prev() ? c.sn || 0 : 0, today } }

  // la prima volta: le ball per quello che si era già fatto prima che ci fosse il Safari (sfide e missioni di oggi, obiettivi, livelli)
  const GOALB = [2, 4, 8];
  function arrears() {
    load(); safari(); if (Z.r) return 0;
    const at = d => PX.KINDS.map(k => PX.dayGet(k, d)).filter(x => x?.over && !x.late), now = at(PX.dayKey()), c = S.cnt;
    let b = 3 * (level(S.xp) - 1) + Object.values(S.got).reduce((t, n) => t + GOALB.slice(0, n).reduce((x, y) => x + y, 0), 0), m = 0;
    if (!c.sd) { // mai giocato da quando c'è il Safari: si ricostruiscono anche i giorni di fila
      let n = 0; const d = new Date(); if (!now.length) d.setDate(d.getDate() - 1);
      const last = PX.dayKey(d); while (n < 400 && at(PX.dayKey(d)).length) { n++; d.setDate(d.getDate() - 1) }
      if (n) { c.sd = last; c.sn = c.sx = n }
      if (now.length) { const i = (n - 1) % 7; b += GIFT[i] + now.reduce((t, x) => t + (x.won ? 2 : 1), 0) + (now.length === 8 ? 3 : 0); m = i === 6 ? 1 : 0 }
      b += S.day.mis.length + (S.day.mis.length === 3 ? 2 : 0);
    }
    Z.r = 1; Z.b += b; Z.m += m; safSave(); save();
    if (b) { const go = () => document.getElementById('phxN') ? setTimeout(go, 1500) : show([[m ? 'i:master-ball' : 'i:safari-ball', T[PX.lang].old, 0, '+' + b + ' Ball' + (m ? ' +1 Master' : '')]]); setTimeout(go, 1800) }
    return b;
  }

  /* ---------- missioni del giorno: una facile, una su un gioco, una difficile; uguali per tutti ---------- */
  const EASY = [
    { ic: 'i:journal', max: 3, r: 15, v: () => todayN(), n: ['Completa 3 sfide giornaliere', 'Finish 3 daily challenges'] },
    { ic: 'i:x-attack', max: 2, r: 15, v: e => e.win, n: ['Vinci 2 partite qualsiasi', 'Win any 2 games'] },
    { ic: 'i:vs-seeker', max: 4, r: 15, v: e => PX.KINDS.filter(k => e['p-' + k]).length, n: ['Gioca a 4 giochi diversi', 'Play 4 different games'] },
    { ic: 'i:ether', max: 2, r: 15, v: e => e.wi, n: ['Vinci 2 partite in Infinito', 'Win 2 Infinite games'] },
    { ic: 'i:town-map', max: 4, r: 20, v: () => todayN(), n: ['Completa 4 sfide giornaliere', 'Finish 4 daily challenges'] }
  ];
  const HARD = [
    { ic: 'i:quick-claw', max: 2, r: 30, v: e => e.fast, n: ['Vinci 2 partite in 3 tentativi o meno', 'Win 2 games in 3 guesses or fewer'] },
    { ic: 'i:rainbow-wing', max: 4, r: 30, v: e => e.pal, n: ['Indovina almeno 4 palette su 5 in una partita', 'Guess at least 4 palettes out of 5 in one game'] },
    { ic: 'i:choice-band', max: 8, r: 30, v: e => e.duel, n: ['Fai 8 di fila in Più o meno, modalità Infinito', 'Get 8 in a row in Higher or lower, Infinite mode'] },
    { ic: 'i:amulet-coin', max: 6, r: 30, v: e => e.win, n: ['Vinci 6 partite qualsiasi', 'Win any 6 games'] },
    { ic: 'i:star-piece', max: 8, r: 35, v: () => todayN(), n: ['Completa tutte e 8 le sfide giornaliere', 'Finish all 8 daily challenges'] }
  ];
  const ALL3 = 20;
  function todays() {
    const r = PX.rng(PX.hash('mis-' + S.day.date)), of = a => a[r() * a.length | 0], k = of(PX.KINDS);
    return [of(EASY), { ic: 'i:' + { heardle: 'poke-flute', classic: 'poke-ball', dex: 'fame-checker', shadow: 'silph-scope', cry: 'gb-sounds', ident: 'card-key', palette: 'pokeblock-case', duel: 'macho-brace' }[k], max: 1, r: 20, v: e => e['w-' + k], n: ['Vinci una partita a ' + NAMES[k][0], 'Win a game of ' + NAMES[k][1]] }, of(HARD)];
  }
  function missions() {
    load();
    return todays().map((m, i) => { const done = S.day.mis.includes(i); return { ic: m.ic, name: m.n[li()], max: m.max, v: done ? m.max : Math.min(m.max, m.v(S.day.ev) || 0), r: m.r, b: 1, done } });
  }

  /* ---------- obiettivi a tappe: bronzo, argento, oro ---------- */
  const TIER = [25, 75, 200];
  const bestDaily = () => Math.max(0, ...PX.KINDS.map(k => stat(k, 'd').best || 0));
  const GOALS = [
    { id: 'mon', ic: 'i:poke-radar', t: [10, 50, 200], v: () => sum(k => k === 'heardle' || k === 'duel' || k === 'palette' ? 0 : (stat(k, 'd').won || 0) + (stat(k, 'i').won || 0)), n: ['Pokémon indovinati', 'Pokémon guessed'] },
    { id: 'song', ic: 'i:poke-flute', t: [5, 25, 100], v: () => (stat('heardle', 'd').won || 0) + (stat('heardle', 'i').won || 0), n: ['Brani indovinati', 'Songs guessed'] },
    { id: 'pal', ic: 'i:rainbow-wing', t: [10, 50, 200], v: () => (stat('palette', 'd').won || 0) + (stat('palette', 'i').won || 0), n: ['Palette indovinate', 'Palettes guessed'] },
    { id: 'daily', ic: 'i:journal', t: [10, 50, 250], v: () => S.cnt.d, n: ['Sfide giornaliere completate', 'Daily challenges finished'] },
    { id: 'streak', ic: 'i:flame-orb', t: [3, 14, 50], v: bestDaily, n: ['Vittorie giornaliere di fila', 'Daily wins in a row'] },
    { id: 'full', ic: 'i:star-piece', t: [1, 10, 50], v: () => S.cnt.full, n: ['Giornate con tutte e 8 le sfide', 'Days with all 8 challenges'] },
    { id: 'fast', ic: 'i:quick-claw', t: [5, 25, 100], v: () => S.cnt.fast, n: ['Vittorie in 3 tentativi o meno', 'Wins in 3 guesses or fewer'] },
    { id: 'duel', ic: 'i:choice-band', t: [8, 15, 25], v: () => stat('duel', 'i').best, n: ['Record in Più o meno', 'Higher or lower record'] },
    { id: 'mis', ic: 'i:vs-seeker', t: [5, 30, 150], v: () => S.cnt.mis, n: ['Missioni completate', 'Missions completed'] },
    { id: 'lv', ic: 'i:rare-candy', t: [5, 10, 25], v: () => level(S.xp), n: ['Livello raggiunto', 'Level reached'] },
    { id: 'saf', ic: 'i:safari-ball', t: [25, 150, 600], v: () => Object.keys(safari().got).length, n: ['Pokémon diversi presi nel Safari', 'Different Pokémon caught in the Safari'] },
    { id: 'sd', ic: 'i:soothe-bell', t: [7, 30, 100], v: () => S.cnt.sx, n: ['Giorni di fila con una sfida', 'Days in a row with a challenge'] }
  ];
  function goals() {
    load();
    return GOALS.map(g => { const at = S.got[g.id] || 0, max = g.t[Math.min(at, 2)]; return { ic: g.ic, name: g.n[li()], tier: at, max, v: Math.min(max, g.v() || 0), r: TIER[at] || 0, b: GOALB[at] || 0 } });
  }

  /* ---------- fine partita ---------- */
  const T = {
    it: { win: 'Vittoria', played: 'Partita finita', full: 'Tutte e 8 le sfide di oggi!', saf: 'Per il Safari', old: 'Per il Safari: ball per quello che hai già fatto', days: n => n + ' giorni di fila!', mis: 'Missione: ', all3: 'Tutte e 3 le missioni!', goal: ['Bronzo', 'Argento', 'Oro'], lv: 'Livello ', bad: 'Medaglia: ', cap: 'Infinito: punti di oggi finiti', open: 'Apri il profilo', close: 'Chiudi' },
    en: { win: 'Win', played: 'Game over', full: 'All 8 of today’s challenges!', saf: 'For the Safari', old: 'For the Safari: balls for what you’ve already done', days: n => n + ' days in a row!', mis: 'Mission: ', all3: 'All 3 missions!', goal: ['Bronze', 'Silver', 'Gold'], lv: 'Level ', bad: 'Badge: ', cap: 'Infinite: no more points today', open: 'Open profile', close: 'Close' }
  };
  const CAP = 100; // punti massimi al giorno dalla modalità Infinito
  // o = { k: gioco, m: 'd' giornaliero | 'i' infinito | 'a' archivio, score, shiny }
  function end(won, tries, o) {
    load();
    const c = S.cnt, e = S.day.ev, lv0 = level(S.xp), rows = [], inc = (x, k, n = 1) => { x[k] = (x[k] || 0) + n }, t = T[PX.lang];
    inc(e, 'play'); e['p-' + o.k] = 1;
    if (won) { inc(e, 'win'); inc(e, 'w-' + o.k); if (o.m === 'i') inc(e, 'wi') }
    if (won && tries && tries <= 3) { inc(e, 'fast'); inc(c, 'fast') }
    if (won && tries === 1) inc(c, 'one');
    if (o.k === 'palette') e.pal = Math.max(e.pal || 0, o.score);
    if (o.k === 'duel' && o.m === 'i') e.duel = Math.max(e.duel || 0, o.score);
    if (o.k === 'duel' && o.m === 'd' && o.score === 10) c.ten = 1;
    if (o.shiny) inc(c, 'shiny', o.shiny);
    if (new Date().getHours() < 5) c.owl = 1;
    if (o.m === 'd' && typeof FEST !== 'undefined' && FEST.id && FEST.id !== 'normale') { c.fests = c.fests || []; if (!c.fests.includes(FEST.id)) c.fests.push(FEST.id) }
    // ball per il Safari: 1 per ogni giornaliera, 2 se la vinci; 1 ogni 2 vittorie in Infinito, fino a 5 al giorno
    if (o.m === 'd') {
      balls(won ? 2 : 1);
      if (c.sd !== PX.dayKey()) { c.sn = c.sd === prev() ? (c.sn || 0) + 1 : 1; c.sd = PX.dayKey(); c.sx = Math.max(c.sx || 0, c.sn); const i = (c.sn - 1) % 7; balls(GIFT[i], i === 6 ? 1 : 0); if (c.sn > 1) rows.push(['i:soothe-bell', t.days(c.sn), 0]) }
    } else if (won && o.m === 'a') balls(1);
    else if (won && e.wi % 2 === 0 && e.wi <= 10) balls(1);
    // punti della partita
    let p = o.m === 'a' ? (won ? 8 : 2) : o.m === 'd' ? (o.k === 'palette' ? 5 + o.score * 6 : o.k === 'duel' ? 5 + o.score * 3 : won ? 20 + Math.max(0, 25 - 5 * tries) : 5)
      : o.k === 'duel' ? Math.min(20, o.score) : o.k === 'palette' ? o.score * 2 : won ? (tries <= 3 ? 8 : 5) : 0;
    if (o.m === 'i') { const left = CAP - (e.inf || 0); if (p > left) { p = left; if (!p) rows.push(['i:ether', t.cap, 0]) } e.inf = (e.inf || 0) + p }
    if (p) { give(p); rows.push([won ? 'i:poke-ball' : 'i:repel', (won ? t.win : t.played) + ' · ' + NAMES[o.k][li()], p]) }
    if (o.m === 'd') {
      inc(c, 'd');
      if (todayN() === 8 && S.day.full !== 1) { S.day.full = 1; inc(c, 'full'); give(50); balls(3); rows.push(['i:star-piece', t.full, 50]); if (PX.KINDS.every(k => PX.dayGet(k, PX.dayKey())?.won)) c.perfect = 1 }
    }
    save(); sweep(rows, lv0);
    if (typeof ONLINE !== 'undefined') { ONLINE.count(['g_' + o.k + '_' + o.m]); if (o.m === 'd') ONLINE.push() }
  }
  // premia tutto quello che è stato raggiunto e non ancora premiato
  function sweep(rows = [], lv0) {
    if (!rows.length) load();
    lv0 = lv0 ?? level(S.xp); const t = T[PX.lang];
    todays().forEach((m, i) => {
      if (S.day.mis.includes(i) || (m.v(S.day.ev) || 0) < m.max) return;
      S.day.mis.push(i); S.cnt.mis = (S.cnt.mis || 0) + 1; give(m.r); balls(1); rows.push([m.ic, t.mis + m.n[li()], m.r]);
      if (S.day.mis.length === 3) { S.cnt.mis3 = 1; give(ALL3); balls(2); rows.push(['i:gold-bottle-cap', t.all3, ALL3]) }
    });
    for (let again = true; again;) { // un premio può far salire di livello e sbloccarne un altro
      again = false;
      for (const g of GOALS) { const at = S.got[g.id] || 0; if (at < 3 && (g.v() || 0) >= g.t[at]) { S.got[g.id] = at + 1; give(TIER[at]); balls(GOALB[at]); rows.push(['t:' + at, g.n[li()] + ' · ' + t.goal[at], TIER[at]]); again = true } }
    }
    save();
    for (const b of PX.badges(true).fresh) rows.push(['b:' + b.id, t.bad + b[PX.lang][0], 0]);
    if (level(S.xp) > lv0) { rows.push(['i:rare-candy', t.lv + level(S.xp) + '!', 0]); balls(3 * (level(S.xp) - lv0)) }
    if (won3.b || won3.m) { rows.splice(1, 0, [won3.m ? 'i:master-ball' : 'i:safari-ball', t.saf, 0, '+' + won3.b + ' Ball' + (won3.m ? ' +1 Master' : '')]); won3 = { b: 0, m: 0 } }
    if (rows.length) show(rows);
    return rows.length;
  }

  /* ---------- riquadro dei premi ---------- */
  const st = document.createElement('style');
  st.textContent = `
#phxN{position:fixed;right:16px;bottom:16px;z-index:45;width:min(340px,calc(100vw - 20px));background:#18181c;color:#fff;border:3px solid var(--acc);border-radius:16px;padding:10px 12px;box-shadow:0 12px 34px #0009;animation:nIn .45s cubic-bezier(.3,1.5,.5,1)}
@keyframes nIn{from{transform:translateY(120%)}}
#phxN ul{list-style:none;margin:0;padding:0;display:grid;gap:5px}
#phxN li{display:grid;grid-template-columns:32px minmax(0,1fr) auto;gap:8px;align-items:center;font-weight:700;font-size:15px;line-height:1.25}
#phxN li span{text-align:center}#phxN li em{font-style:normal;color:var(--acc);white-space:nowrap}
#phxN .nb{display:flex;gap:8px;margin-top:10px}#phxN .nb>*{min-height:36px;font-size:14px;border-radius:10px;font-weight:800}
#phxN .nb a{flex:1;display:grid;place-items:center;background:var(--acc);color:#18181c;text-decoration:none}
#phxN .nb button{background:#33333c;color:#fff}
@media(max-width:700px){#phxN{right:10px;bottom:10px}}
@media(prefers-reduced-motion:reduce){#phxN{animation:none!important}}
img.spr{width:30px;height:30px;object-fit:contain;image-rendering:pixelated;vertical-align:middle}
.disc{display:inline-block;width:20px;height:20px;border-radius:50%;background:var(--d);border:2px solid #18181c;box-shadow:inset 0 0 0 3px #fff6;vertical-align:middle}.d0{--d:#b8703a}.d1{--d:#b9c2cf}.d2{--d:#f2b71f}
.av{box-shadow:0 0 0 2px #18181c;position:relative;display:inline-grid;place-items:center;border-radius:50%;padding:var(--bw,3px);background:var(--fr,#8886);flex:none;vertical-align:middle}
.av>span{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;overflow:hidden;background:linear-gradient(#dfe8f1 0 62%,#aebfd4 62%)}
.av img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
.av.big img{image-rendering:auto}
.av .bdg{position:absolute;right:-4%;bottom:-4%;width:40%;height:40%;border-radius:50%;border:2px solid #18181c;background:#f1f4f8 50%/76% no-repeat;image-rendering:pixelated}
@keyframes avH{to{filter:hue-rotate(360deg)}}`;
  document.head.appendChild(st);
  let nT;
  function show(rows) {
    document.getElementById('phxN')?.remove(); clearTimeout(nT);
    const t = T[PX.lang], d = document.createElement('div'), more = rows.length - 6; d.id = 'phxN'; d.setAttribute('role', 'status');
    const here = /profilo\.html$/.test(location.pathname);
    d.innerHTML = `<ul>${rows.slice(0, 6).map(([ic, tx, p, x]) => `<li><span aria-hidden="true">${pic(ic)}</span>${x && !here ? `<a href="profilo.html#safari" style="color:inherit">${esc(tx)}</a>` : esc(tx)}<em>${x ? esc(x) : p ? '+' + p + ' ₽' : ''}</em></li>`).join('')}${more > 0 ? `<li><span></span>+${more}<em></em></li>` : ''}</ul><div class="nb">${here ? '' : `<a href="profilo.html">${esc(t.open)}</a>`}<button>${esc(t.close)}</button></div>`;
    d.querySelector('button').onclick = () => d.remove();
    d.onpointerenter = () => clearTimeout(nT); d.onpointerleave = () => { nT = setTimeout(() => d.remove(), 3000) };
    document.body.appendChild(d); nT = setTimeout(() => d.remove(), 7000);
  }

  /* ---------- negozio ---------- */
  // c = categoria, p = prezzo (0 = già tuo)
  const IMG = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
  // i loghi stanno in loghi.js, caricato solo dalla pagina Profilo
  const LG = typeof LOGHI !== 'undefined' ? LOGHI : { logo: {}, grunt: {} };
  const it2 = n => `url(${SPR}items/${n}.png) 50%/150% no-repeat`;
  // logo del team: sulla cornice (con il colore di fondo del bollino) e sullo sfondo della tessera
  const mark = t => `url(${LG.logo[t]})`, logo = (t, bg = '#f1f4f8') => `${mark(t)} 50%/74% no-repeat,linear-gradient(${bg},${bg})`;
  // sfondi di lotta dei giochi; --ov e le altre variabili le decide la tessera del profilo
  const SHOT = 'https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/play.pokemonshowdown.com/fx/bg-';
  const shot = n => `var(--ov,linear-gradient(#0000,#0000)),url(${SHOT}${n}.png) 50% 55%/cover`;
  const team = (t, n) => `url(${LG.grunt[t]}) var(--gp,100% 100%)/auto var(--gs,96%) no-repeat,${shot(n)}`;
  // bordo a due toni, senza sfumature
  const E = (a, b) => `linear-gradient(135deg,${a} 50%,${b} 50%)`;
  const ITEMS = [];
  const put = (c, list) => list.forEach(([id, p, it, en, x, m]) => ITEMS.push({ id, c, p, n: [it, en], x, m }));
  const mon = (p, s) => s.split(' ').map(x => { const [i, n] = x.split(':'), sh = i[0] === 's'; return [i, p, n + (sh ? ' shiny' : ''), (sh ? 'Shiny ' : '') + n] });
  put('av', [...mon(0, '1:Bulbasaur 4:Charmander 7:Squirtle'), ...mon(80, '25:Pikachu 133:Eevee 39:Jigglypuff 54:Psyduck 132:Ditto 129:Magikarp'), ...mon(150, '143:Snorlax 94:Gengar 448:Lucario 131:Lapras 778:Mimikyu 700:Sylveon'),
    ...mon(250, '6:Charizard 9:Blastoise 3:Venusaur 149:Dragonite 658:Greninja 637:Volcarona'), ...mon(400, '479:Rotom 384:Rayquaza 150:Mewtwo 249:Lugia 250:Ho-Oh 487:Giratina'), ...mon(600, 's25:Pikachu s94:Gengar s130:Gyarados s6:Charizard s384:Rayquaza s151:Mew')]);
  put('ti', [['t0', 0, 'Allenatore alle prime armi', 'Rookie Trainer'], ['t1', 60, 'Fan dei pantaloncini', 'Shorts Enthusiast'], ['t2', 60, 'Pigliamosche', 'Bug Catcher'], ['t3', 100, 'Pescatore di Magikarp', 'Magikarp Fisher'], ['t4', 100, 'Compagno di sonno di Snorlax', 'Snorlax’s Nap Buddy'], ['t5', 150, 'Orecchio fino', 'Sharp Ear'], ['t6', 150, 'Detective delle sagome', 'Silhouette Detective'], ['t7', 200, 'Stagista del Team Rocket', 'Team Rocket Intern'], ['t8', 200, 'Prof in pantofole', 'Professor in Slippers'],
    ['t9', 250, 'A caccia di shiny', 'Shiny Hunter'], ['t10', 250, 'Asso dell’Heardle', 'Heardle Ace'], ['t11', 300, 'Domatore di Rotom', 'Rotom Tamer'], ['t12', 400, 'Capopalestra', 'Gym Leader'], ['t13', 600, 'Superquattro', 'Elite Four'], ['t14', 1000, 'Campione della Lega', 'League Champion'], ['t15', 2000, 'Leggenda vivente', 'Living Legend']]);
  put('fr', [['f0', 0, 'Semplice', 'Plain', E('#c9d0db', '#8f98a8')], ['f1', 80, 'Fuoco', 'Fire', E('#ff9a3c', '#e2421d'), it2('fire-stone')], ['f2', 80, 'Acqua', 'Water', E('#6cb8ff', '#2a6fd6'), it2('water-stone')], ['f3', 80, 'Erba', 'Grass', E('#a5dd4c', '#3c9440'), it2('leaf-stone')], ['f4', 200, 'Spettro', 'Ghost', E('#9a7bd0', '#4a3480'), it2('dusk-stone')], ['f5', 250, 'Elettro', 'Electric', E('#ffe45c', '#e0a800'), it2('thunder-stone')], ['f6', 300, 'Oro', 'Gold', E('#ffe28a', '#c98a12'), it2('nugget')], ['f7', 400, 'Folletto', 'Fairy', E('#ffc4e2', '#e878b4'), it2('shiny-stone')], ['f8', 600, 'Ala d’Iride', 'Rainbow Wing', 'conic-gradient(#e8443a 0 14.3%,#f59a2e 0 28.6%,#f7d63c 0 42.9%,#58b84a 0 57.2%,#3fa0e8 0 71.5%,#4a5fd0 0 85.8%,#9a58c8 0)', it2('rainbow-wing')],
    ['f9', 150, 'Poké Ball', 'Poké Ball', 'linear-gradient(#e8443a 0 44%,#18181c 44% 56%,#fff 56%)', it2('poke-ball')], ['f10', 350, 'Master Ball', 'Master Ball', 'linear-gradient(#8a45d8 0 44%,#18181c 44% 56%,#fff 56%)', it2('master-ball')], ['f11', 200, 'Drago', 'Dragon', E('#8f7bff', '#4a35b8'), it2('dragon-scale')],
    ['f12', 300, 'Team Rocket', 'Team Rocket', E('#4a4a54', '#1c1c22'), logo('rocket')], ['f13', 300, 'Team Idro', 'Team Aqua', E('#4aa0e8', '#1a4f9c'), logo('aqua', '#1a4f9c')], ['f14', 300, 'Team Magma', 'Team Magma', E('#e8503a', '#8c1c18'), logo('magma')], ['f15', 300, 'Team Galassia', 'Team Galactic', E('#d6dde8', '#6f8aa0'), logo('galactic', '#3a4a60')],
    ['f16', 300, 'Team Plasma', 'Team Plasma', 'linear-gradient(90deg,#e9edf3 50%,#26262e 50%)', logo('plasma')], ['f17', 300, 'Team Flare', 'Team Flare', E('#ff7a2e', '#c4261c'), logo('flare')], ['f18', 300, 'Team Skull', 'Team Skull', E('#f0f0f3', '#2a2a32'), logo('skull', '#5a6470')], ['f19', 300, 'Team Yell', 'Team Yell', E('#e83a80', '#26262e'), logo('yell', '#26262e')], ['f20', 300, 'Team Star', 'Team Star', E('#f2bd2e', '#6a3fb0'), logo('star', '#3b2466')]]);
  put('bg', [['b0', 0, 'Percorso', 'Route', shot('route')], ['b1', 80, 'Prato', 'Meadow', shot('meadow')], ['b2', 80, 'Spiaggia', 'Beach', shot('beach')], ['b9', 80, 'Bosco', 'Forest', shot('forest')], ['b10', 80, 'Deserto', 'Desert', shot('desert')], ['b11', 150, 'Montagna', 'Mountain', shot('mountain')], ['b12', 150, 'Fiume', 'River', shot('river')], ['b4', 150, 'Città', 'City', shot('city')], ['b5', 200, 'Grotta di ghiaccio', 'Ice Cave', shot('icecave')], ['b3', 200, 'Grotta vulcanica', 'Volcano Cave', shot('volcanocave')], ['b13', 200, 'Grotta umida', 'Damp Cave', shot('dampcave')], ['b6', 250, 'Fondale marino', 'Deep Sea', shot('deepsea')], ['b7', 250, 'Pianura dei tuoni', 'Thunder Plains', shot('thunderplains')], ['b8', 250, 'Grotta terrosa', 'Earthy Cave', shot('earthycave')],
    ['b14', 300, 'Team Rocket', 'Team Rocket', team('rocket', 'city'), mark('rocket')], ['b15', 300, 'Team Idro', 'Team Aqua', team('aqua', 'deepsea'), mark('aqua')], ['b16', 300, 'Team Magma', 'Team Magma', team('magma', 'volcanocave'), mark('magma')], ['b17', 300, 'Team Galassia', 'Team Galactic', team('galactic', 'dampcave'), mark('galactic')], ['b18', 300, 'Team Plasma', 'Team Plasma', team('plasma', 'icecave'), mark('plasma')], ['b19', 300, 'Team Flare', 'Team Flare', team('flare', 'desert'), mark('flare')], ['b20', 300, 'Team Skull', 'Team Skull', team('skull', 'beach'), mark('skull')], ['b21', 300, 'Team Yell', 'Team Yell', team('yell', 'route'), mark('yell')], ['b22', 300, 'Team Star', 'Team Star', team('star', 'deepsea'), mark('star')]]);
  put('fx', [['x0', 0, 'Coriandoli', 'Confetti'], ['leaf', 150, 'Foglie', 'Leaves'], ['bubble', 150, 'Petali', 'Petals'], ['heart', 150, 'Cuori', 'Hearts'], ['star', 200, 'Pezzi di stella', 'Star Pieces'], ['flame', 250, 'Fuocofatuo', 'Will-O-Wisp'], ['ball', 300, 'Poké Ball', 'Poké Balls'], ['coin', 300, 'Monete antiche', 'Relic Coins'], ['badge', 500, 'Medaglie', 'Gym Badges']]);
  put('ball', [['auto', 0, 'Segui il tema', 'Follow the theme'], ['poke', 100, 'Poké Ball', 'Poké Ball'], ['mega', 150, 'Mega Ball', 'Great Ball'], ['premier', 200, 'Premier Ball', 'Premier Ball'], ['ultra', 250, 'Ultra Ball', 'Ultra Ball'], ['natale', 250, 'Friend Ball', 'Friend Ball'], ['valentino', 250, 'Love Ball', 'Love Ball'], ['epifania', 300, 'Luna Ball', 'Moon Ball'], ['ferragosto', 300, 'Sub Ball', 'Dive Ball'], ['aprile', 300, 'Esca Ball', 'Lure Ball'], ['primavera', 300, 'Cura Ball', 'Heal Ball'], ['halloween', 400, 'Scuro Ball', 'Dusk Ball'], ['capodanno', 400, 'Chic Ball', 'Luxury Ball'], ['lunare', 500, 'Pregio Ball', 'Cherish Ball'], ['pokemonday', 1000, 'Master Ball', 'Master Ball']]);
  put('rot', [['r0', 0, 'Un colore per gioco', 'One color per game', ['#e8544a', '#3a8ff0', '#9ccb3b']], ['shade', 300, 'Ombra', 'Shadow', ['#5a4a7a', '#2a2140', '#a08ad0']], ['gold', 400, 'Dorato', 'Golden', ['#ffd75a', '#d99a00', '#fff1a8']], ['rainbow', 800, 'Arcobaleno', 'Rainbow', ['#ff5a5a', '#5aff9a', '#8a7aff']]]);
  // quanto ingrandire e spostare ogni Pokémon per averlo al centro del cerchio: sprite piccolo, disegno grande
  const POS = Object.fromEntries('1:2.49 4 4,0.99 -3 0|4:2.12 4 -6,1.01 6 -2|7:2.23 4 -4,0.98 1 -3|25:1.90 4 1,0.99 1 3|133:2.03 5 4,1.04 9 0|39:2.27 -6 4,1.04 2 -1|54:1.99 -2 1,1.10 0 -2|132:2.51 0 -4,1.01 -1 -5|129:1.65 6 2,1.10 6 -2|143:1.29 -4 -5,1.06 0 -7|94:1.52 2 1,1.04 3 2|448:1.42 0 -4,1.03 2 -2|131:1.18 -1 -5,0.94 1 -9|778:1.95 8 -5,1.22 6 -5|700:1.55 0 1,1.05 9 0|6:1.12 -1 0,1.06 0 0|9:1.28 1 1,0.94 5 -2|3:1.13 2 -3,1.17 0 1|149:1.15 4 0,1.10 6 -2|658:1.16 4 -4,1.00 1 0|637:1.21 2 1,1.06 2 0|479:1.45 -1 -11,0.96 6 -5|384:0.87 4 0,0.91 5 -1|150:1.25 -8 -1,1.04 -1 -1|249:0.86 -3 4,1.01 -3 -3|250:0.94 -2 1,0.98 9 -1|487:1.00 -1 3,0.94 0 0|130:1.02 0 1,1.06 -1 -2|151:1.73 -3 4,0.97 -3 0'.split('|').map(r => { const [n, v] = r.split(':'); return [n, v.split(',').map(q => { const [s, x, y] = q.split(' '); return `transform:translate(${x}%,${y}%) scale(${s})${s < 1.6 ? ';image-rendering:auto' : ''}` })] }));
  const DEF = { av: '1', ti: 't0', fr: 'f0', bg: 'b0', fx: 'x0', ball: 'auto', rot: 'r0' };
  // gli avatar fuori dal negozio sono i Pokémon presi nel Safari
  const item = (c, id) => ITEMS.find(i => i.c === c && i.id === id) || (c === 'av' && /^s?[1-9]\d{0,3}$/.test(id) ? { id, c, p: 1, n: ['', ''], saf: 1 } : ITEMS.find(i => i.c === c));
  const key = i => i.c + '/' + i.id;
  const owned = i => !i.p || (S.all && i.c !== 'av') || S.own.includes(key(i)) || (i.c === 'av' && has(i.id));
  function eq() { const e = { ...DEF, ...store.get('eq', {}) }; load(); for (const c in DEF) { const i = item(c, e[c]); e[c] = owned(i) ? i.id : DEF[c] } return e }
  function use(c, id) { const i = item(c, id); load(); if (!owned(i)) return false; store.set('eq', { ...eq(), [c]: i.id }); return true }
  function buy(c, id) {
    const i = item(c, id); load();
    if (c === 'av' || owned(i) || S.coins < i.p) return false; // gli avatar non si comprano più: si prendono nel Safari
    S.coins -= i.p; S.own.push(key(i)); S.cnt.shop = S.own.length; save(); use(c, id); return true;
  }
  // codici regalo: in data/codici.json ci sono solo le impronte, i codici veri non sono nel sito
  async function redeem(code) {
    const k = String(code).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (k.length < 8) return { err: 'bad' };
    const list = await (await fetch('data/codici.json?v=1')).json(), en = s => new TextEncoder().encode(s);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: en('phx-codici'), iterations: 150000 }, await crypto.subtle.importKey('raw', en(k), 'PBKDF2', false, ['deriveBits']), 256);
    const all = [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join(''), h = all.slice(0, 32), hit = list.find(x => x[0] === h);
    if (!hit) return { err: 'bad' };
    load(); S.cod = S.cod || []; if (S.cod.includes(h)) return { err: 'used' };
    if (hit[1] === 'tutto' && S.all) return { err: 'have' };
    if (!await ONLINE.claim(all.slice(32))) return { err: 'gone' }; // la seconda metà dell'impronta non è scritta nel sito
    load(); S.cod = S.cod || []; S.cod.push(h); if (hit[1] === 'tutto') S.all = 1; else S.coins += hit[1]; // i punti regalati non fanno salire di livello
    save(); return { v: hit[1] };
  }
  // tutti gli avatar che si possono usare: quelli gratis, quelli comprati quando erano in vendita e quelli presi nel Safari
  const avatars = () => { load(); safari(); return [...new Set([...ITEMS.filter(i => i.c === 'av' && owned(i)).map(i => i.id), ...Object.keys(Z.got), ...Object.keys(Z.sh).map(i => 's' + i)])] };
  // centra nel cerchio i Pokémon che non hanno una posizione in POS, misurando la figura
  const FIT = {};
  function fit(m) {
    if (!FIT[m.src]) try {
      const N = 64, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m, 0, 0, N, N);
      const d = g.getImageData(0, 0, N, N).data, P = []; let a = N, b = 0, u = N, v = 0;
      for (let i = 0; i < N * N; i++) if (d[i * 4 + 3] > 60) { const x = i % N, y = i / N | 0; P.push([x, y]); a = Math.min(a, x); b = Math.max(b, x); u = Math.min(u, y); v = Math.max(v, y) }
      const x = (a + b + 1) / 2, y = (u + v + 1) / 2, r = Math.max(...P.map(p => Math.hypot(p[0] + .5 - x, p[1] + .5 - y))), s = Math.min(2.5, N / 2 * 1.06 / r);
      FIT[m.src] = `translate(${((.5 - x / N) * s * 100).toFixed(1)}%,${((.5 - y / N) * s * 100).toFixed(1)}%) scale(${s.toFixed(2)})`;
    } catch { FIT[m.src] = 'none' }
    m.style.transform = FIT[m.src]; m.style.opacity = 1;
  }
  const avatar = (av, fr, px, big) => {
    const a = item('av', av).id, f = item('fr', fr), sh = a[0] === 's', n = sh ? a.slice(1) : a;
    return `<span class="av${big ? ' big' : ''}" style="width:${px}px;height:${px}px;--fr:${f.x};--bw:${Math.max(3, px / 13 | 0)}px"><span><img src="${IMG}${big ? 'other/official-artwork/' : ''}${sh ? 'shiny/' : ''}${n}.png" alt="" ${POS[n] ? `loading="lazy" style="${POS[n][+!!big]}"` : 'crossorigin="anonymous" onload="PRO.fit(this)" style="opacity:0"'}></span>${f.m && px >= 40 ? `<i class="bdg" style="background:${f.m} #f1f4f8${+f.id.slice(1) > 11 ? ';image-rendering:auto' : ''}"></i>` : ''}</span>`;
  };

  /* ---------- nome e punteggio per la classifica ---------- */
  const NAME = /^[A-Za-z0-9 _.-]{3,16}$/;
  const name = () => store.get('name', '') || (PX.lang === 'it' ? 'Allenatore' : 'Trainer');
  const BAD = /cazz|merd|stronz|puttan|troia|negr|froci|vaffan|fuck|shit|bitch|nigg|hitler|nazi|penis|porn|rape/;
  const clean = n => !BAD.test(n.toLowerCase().replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/[^a-z]/g, ''));
  function setName(n) { n = String(n).trim().replace(/\s+/g, ' '); if (!NAME.test(n) || !clean(n)) return false; store.set('name', n); return true }
  // da 0 a 100 per ogni sfida giornaliera fatta nel suo giorno (l'archivio non conta)
  function points(k, s) {
    if (!s?.over || s.late) return 0;
    if (k === 'palette') return (s.score || 0) * 20;
    if (k === 'duel') return (s.score || 0) * 10;
    const n = s.guesses.length;
    return !s.won ? 0 : k === 'heardle' ? [100, 85, 70, 55, 40, 25][n - 1] || 0 : Math.max(20, 110 - 10 * n);
  }
  function score(pre = '') { // pre = giorno, mese "2026-12" oppure niente per il totale
    return sum(k => {
      const all = { ...store.get('arch-' + k, {}) }, c = store.get(k === 'heardle' ? 'h-day' : 'p-day-' + k, null);
      if (c) all[c.date] = c;
      return Object.keys(all).filter(d => d.startsWith(pre)).reduce((t, d) => t + points(k, all[d]), 0);
    });
  }
  /* ---------- pulsante del profilo in alto a destra, in tutte le pagine tranne il Profilo ---------- */
  function me() {
    const h = document.querySelector('header'); if (!h || /profilo\.html$/.test(location.pathname)) return;
    let a = document.getElementById('me');
    if (!a) { a = document.createElement('a'); a.id = 'me'; a.href = 'profilo.html'; const s = h.querySelector('.sfx') || h.querySelector('.lang'); s ? s.after(a) : h.appendChild(a) }
    const e = eq(), it = PX.lang === 'it', p = it ? 'Profilo' : 'Profile', l = (it ? 'Liv. ' : 'Lv. ') + level(S.xp), n = store.get('name', '');
    a.setAttribute('aria-label', `${it ? 'Il tuo profilo' : 'Your profile'}: ${n ? n + ', ' : ''}${l}, ${S.coins} ₽`);
    a.innerHTML = `${avatar(e.av, e.fr, 40)}<span class="mt"><b><span class="mn">${esc(n || p)}</span><span class="mp">${p}</span></b><small>${l} · ${S.coins} ₽</small></span>`;
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', me) : me(); PX.onLang(me);
  load(); save(); safari(); safSave(); arrears();
  return { redeem, avatars, fit, safari, safSave, balls, days, GIFT, IMG, shot, give: n => { load(); give(n); save() }, pic, load, end, sweep, missions, goals, level, need, eq, use, buy, owned: i => (load(), owned(i)), item, avatar, name, setName, clean, NAME, score, wins, bestDaily, ITEMS, ALL3, CAP };
})();
