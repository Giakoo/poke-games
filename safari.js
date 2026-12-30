// Safari: si lanciano le ball vinte giocando e si riempie il Pokédex (solo nella pagina Profilo, dopo progress.js)
const SAFARI = (() => {
  const { esc, toast } = PX, li = () => PX.lang === 'it' ? 0 : 1, SPR = PRO.IMG, ART = SPR + 'other/official-artwork/';
  const REG = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar', 'Paldea'], REGI = { Unova: 'Unima' };
  const LAND = ['meadow', 'forest', 'route', 'mountain', 'city', 'river', 'beach', 'icecave', 'desert'];
  // rarità: comune, raro, epico, leggendario. P = probabilità, BAC = bacche per un doppione, COST = bacche per attirarlo
  const P = [62, 27, 9, 2], BAC = [1, 3, 10, 30], COST = [10, 25, 80, 200], SHINY = 50, RARE = 10, LEG = 60;
  // g = 0 vuol dire tutte le regioni insieme
  const reg = g => { if (!g) return li() ? 'All' : 'Tutte'; const n = REG[g - 1]; return li() ? n : REGI[n] || n };
  const T = {
    it: {
      intro: 'Lancia le ball che vinci giocando e completa il Pokédex di ogni regione. Quello che prendi puoi usarlo come avatar.',
      one: 'Lancia 1', ten: 'Lancia 10', mas: 'Usa la Master Ball', no: 'Ti servono altre Safari Ball: gioca una sfida!', bal: 'Safari Ball', ber: 'Bacche', maz: 'Master Ball',
      rar: ['Comune', 'Raro', 'Epico', 'Leggendario'], pool: 'Regione', half: n => 'A metà: 10 Safari Ball', full: 'Completo: 1 Master Ball e 500 ₽', got: (a, b) => a + ' su ' + b, tot: (a, b) => 'In tutto ' + a + ' su ' + b,
      str: 'Giorni di fila', strN: 'Finisci almeno una sfida giornaliera al giorno. Al settimo giorno c’è una Master Ball, poi si ricomincia.', day: 'Giorno ',
      f: ['Tutti', 'Presi', 'Mancanti', 'Shiny'], noS: 'Qui non hai ancora nessuno shiny.', neu: 'Nuovo!', dup: n => 'Doppione: +' + n + (n === 1 ? ' bacca' : ' bacche'), shi: 'Shiny!', sc: 'uno su ' + SHINY, more: 'Mostra altri', per: 'I premi valgono per ogni regione', again: 'Lancia ancora', close: 'Chiudi', skip: 'Tocca per saltare',
      use: 'Usa come avatar', useS: 'Usa lo shiny', used: 'Avatar cambiato!', lure: n => 'Attira con ' + n + ' bacche', need: n => 'Ti mancano ' + n + ' bacche', times: n => n === 1 ? 'Preso 1 volta' : 'Preso ' + n + ' volte', miss: 'Non l’hai ancora preso',
      howT: 'Come si ottengono le ball', how: ['Sfida giornaliera: 1, oppure 2 se la vinci', 'Giorni di fila: da 1 a 5 al giorno', 'Missione completata: 1, e altre 2 se le fai tutte', 'Tutte e 8 le sfide del giorno: 3', 'Infinito: 1 ogni 2 vittorie, fino a 5 al giorno', 'Archivio: 1 per ogni sfida vinta', 'Livelli e obiettivi: da 2 a 8'],
      oddT: 'Probabilità', odd: (a, b) => 'Almeno un raro ogni ' + RARE + ' lanci e un leggendario entro ' + LEG + '. Ora il leggendario è sicuro entro ' + a + (a === 1 ? ' lancio' : ' lanci') + '. Ogni lancio ha una probabilità su ' + SHINY + ' di essere shiny, anche con la Master Ball; con le bacche invece no. La Master Ball prende un epico o un leggendario che ti manca. Qui non si spendono soldi veri.',
      halfOk: r => 'Metà Pokédex di ' + r + ': +10 Safari Ball!', fullOk: r => 'Pokédex di ' + r + ' completo! +1 Master Ball e 500 ₽', load: 'Caricamento…', fail: 'Non riesco a caricare il Safari. Controlla la connessione e riprova.', none: 'Nessun Pokémon qui.'
    },
    en: {
      intro: 'Throw the balls you win by playing and complete each region’s Pokédex. Anything you catch can become your avatar.',
      one: 'Throw 1', ten: 'Throw 10', mas: 'Use the Master Ball', no: 'You need more Safari Balls: play a challenge!', bal: 'Safari Balls', ber: 'Berries', maz: 'Master Balls',
      rar: ['Common', 'Rare', 'Epic', 'Legendary'], pool: 'Region', half: n => 'Halfway: 10 Safari Balls', full: 'Complete: 1 Master Ball and 500 ₽', got: (a, b) => a + ' of ' + b, tot: (a, b) => a + ' of ' + b + ' overall',
      str: 'Days in a row', strN: 'Finish at least one daily challenge a day. Day seven gives a Master Ball, then it starts again.', day: 'Day ',
      f: ['All', 'Caught', 'Missing', 'Shiny'], noS: 'No shiny here yet.', neu: 'New!', dup: n => 'Duplicate: +' + n + (n === 1 ? ' berry' : ' berries'), shi: 'Shiny!', sc: 'one in ' + SHINY, more: 'Show more', per: 'Prizes count for each region', again: 'Throw again', close: 'Close', skip: 'Tap to skip',
      use: 'Use as avatar', useS: 'Use the shiny', used: 'Avatar changed!', lure: n => 'Lure with ' + n + ' berries', need: n => 'You need ' + n + ' more berries', times: n => n === 1 ? 'Caught once' : 'Caught ' + n + ' times', miss: 'You haven’t caught it yet',
      howT: 'How to get balls', how: ['Daily challenge: 1, or 2 if you win', 'Days in a row: 1 to 5 a day', 'Mission completed: 1, plus 2 for doing them all', 'All 8 daily challenges: 3', 'Infinite: 1 every 2 wins, up to 5 a day', 'Archive: 1 for each challenge won', 'Levels and goals: 2 to 8'],
      oddT: 'Odds', odd: (a, b) => 'At least one Rare every ' + RARE + ' throws and a Legendary within ' + LEG + '. Your next Legendary is guaranteed within ' + a + (a === 1 ? ' throw' : ' throws') + '. Every throw has a one in ' + SHINY + ' chance of being shiny, Master Balls included; berries never give a shiny. A Master Ball catches an Epic or Legendary you’re missing. No real money is ever used here.',
      halfOk: r => 'Half of the ' + r + ' Pokédex: +10 Safari Balls!', fullOk: r => r + ' Pokédex complete! +1 Master Ball and 500 ₽', load: 'Loading…', fail: 'Could not load the Safari. Check your connection and try again.', none: 'No Pokémon here.'
    }
  };
  const t = () => T[PX.lang], C = ['#7f8794', '#2f8bff', '#a855f7', '#f0a500'];
  let DB = null, filt = 0, lim = 90, box = null, dlg = null, timer = 0;
  const load = async () => DB = DB || (await (await fetch('data/safari.json?v=1')).json()).map(([id, it, en, g, r]) => ({ id, n: [it, en || it], g, r }));
  const nm = m => m.n[li()], of = a => a[Math.random() * a.length | 0], inReg = g => g ? DB.filter(m => m.g === g) : DB;
  const st = document.createElement('style');
  st.textContent = `
.sfT{border-radius:16px;padding:18px;color:#fff;background:var(--bg);image-rendering:pixelated;box-shadow:inset 0 0 0 4px #18181c,inset 0 0 0 7px #fff}
.sfT p{margin:0 0 14px;max-width:560px;font-weight:700;text-shadow:0 1px 2px #000a}
.sfW{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px;padding:0;list-style:none}.sfW li{display:flex;align-items:center;gap:4px;background:#18181ccc;border-radius:10px;padding:3px 12px 3px 6px;font-weight:800}.sfW img.spr{width:36px;height:36px}
.sfW b{font:700 24px Cifre,"Pixelify Sans",sans-serif}
.sfB{display:flex;flex-wrap:wrap;gap:8px}.sfB button{min-height:48px;font-size:17px}.sfB button:not(.pri){background:#fff;color:#18181c}
.sfP{margin:16px 0 0}.sfP .bar{height:14px;margin:6px 0}.sfP div{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-weight:800}.sfP small{color:var(--mute);font-weight:700;font-size:14px}
.sfD{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;list-style:none;margin:0;padding:0}
.sfD li{background:var(--panel2);border-radius:12px;padding:8px 4px;text-align:center;font-weight:800;font-size:14px;line-height:1.2;border:2px solid #0000}.sfD small{display:block;color:var(--mute);font-size:12px;font-weight:700}
.sfD li.ok{border-color:var(--ok)}.sfD li.now{border-color:var(--acc)}.sfD .spr{width:38px;height:38px;margin:-2px}
.sfG{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;list-style:none;margin:0;padding:0}
.sfG li{content-visibility:auto;contain-intrinsic-size:104px 132px}
.sfG button{width:100%;padding:4px 4px 8px;border-radius:12px;display:grid;justify-items:center;font-size:13px;line-height:1.2;background:var(--panel2);position:relative;border-bottom:4px solid var(--r)}
.sfG img{width:84px;height:84px;object-fit:contain;image-rendering:pixelated}.sfG .no img{filter:brightness(0) invert(.5);opacity:.55}.sfG .no{color:var(--mute);border-color:var(--line)}
.sfG span{overflow-wrap:anywhere}.sfG .spr{position:absolute;right:4px;top:4px;width:24px;height:24px}
.sfI{margin:0;padding-left:20px}.sfI li{margin:2px 0}
.sfO{display:flex;flex-wrap:wrap;gap:8px 20px;list-style:none;margin:0 0 10px;padding:0;font-weight:800}.sfO i{display:inline-block;width:14px;height:14px;border-radius:4px;background:var(--r);margin-right:6px;vertical-align:-2px}.sfO .spr{width:24px;height:24px;margin:-6px 2px -6px -4px;vertical-align:middle}
#safD{width:min(680px,calc(100vw - 20px));max-height:calc(100dvh - 20px);padding:0;border:4px solid #18181c;border-radius:18px;background:var(--panel);color:var(--ink);overflow:auto}
#safD::backdrop{background:#000b}
#safD .stg{height:min(380px,54dvh);background:var(--bg);image-rendering:pixelated;display:grid;place-items:center;position:relative;overflow:hidden}
#safD .bl{width:120px;height:120px;image-rendering:pixelated;grid-area:1/1;animation:sfFall .5s cubic-bezier(.4,0,1,1) both,sfShake .5s .6s 2 both}
#safD .big{grid-area:1/1;height:min(320px,48dvh);max-width:92%;object-fit:contain;image-rendering:auto;filter:drop-shadow(0 6px 0 #0004)}
#safD .open .big{animation:sfPop .9s cubic-bezier(.3,1.4,.5,1) both}
#safD .big.no{filter:brightness(0);opacity:.75}
#safD .g10{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;width:100%;padding:10px;align-self:stretch;align-content:center}
#safD .g10 div{display:grid;justify-items:center;text-align:center;font-weight:800;font-size:13px;line-height:1.15;color:#fff;background:#18181cb8;border-radius:10px;border-bottom:4px solid var(--r);padding:4px 2px 6px;position:relative}
#safD .g10 div>img:first-child{width:min(92px,100%);aspect-ratio:1;object-fit:contain;opacity:0}
#safD .g10 em{font-style:normal;font-size:12px;color:#ffcb05;min-height:15px}#safD .g10 .spr{position:absolute;right:2px;top:2px;width:26px;height:26px}
#safD .open .g10 div{animation:sfPop .5s calc(var(--i)*.13s) cubic-bezier(.3,1.4,.5,1) both}
#safD .hint{position:absolute;bottom:8px;left:0;right:0;text-align:center;color:#fff;font-weight:800;font-size:14px;text-shadow:0 1px 3px #000}
#safD .inf{padding:16px;text-align:center}#safD h3{margin:0 0 6px;font:800 28px/1.1 Nunito,sans-serif}#safD .tag{display:inline-block;padding:2px 12px;border-radius:99px;font-weight:800;color:#fff;background:var(--r)}#safD .tag.y{background:#ffcb05;color:#18181c}
#safD .btns{justify-content:center;margin-top:14px}#safD .inf p{margin:8px 0 0;font-weight:700}
@keyframes sfFall{from{transform:translateY(-320px) rotate(-360deg)}}
@keyframes sfShake{25%{transform:rotate(-18deg)}75%{transform:rotate(18deg)}}
@keyframes sfPop{0%{transform:scale(.2);filter:brightness(0)}55%{transform:scale(1.06);filter:brightness(0)}100%{transform:none}}
@media(max-width:700px){.sfB button{flex:1 1 40%}.sfG{grid-template-columns:repeat(3,minmax(0,1fr))}.sfD{gap:4px}.sfD li{font-size:12px;padding:6px 1px}.sfD small{font-size:11px}.sfD .spr{width:30px;height:30px}.sfT{padding:16px 14px}#safD .g10{gap:3px;padding:6px}#safD .g10 div{font-size:11px}#safD .g10 em{font-size:10px}#safD .stg{height:min(330px,50dvh)}}
@media(prefers-reduced-motion:reduce){#safD *{animation:none!important}}`;
  document.head.appendChild(st);

  /* ---------- lanci ---------- */
  // sceglie, registra e restituisce un Pokémon; want = Pokémon deciso (bacche), master = Master Ball
  function pull(Z, { want, master } = {}) {
    const pool = inReg(Z.g); let m = want;
    if (master) {
      const miss = a => a.filter(x => !Z.got[x.id]), r = Math.random() < .5 ? 3 : 2, a = pool.filter(x => x.r === r), b = pool.filter(x => x.r === 5 - r);
      m = of(miss(a).length ? miss(a) : miss(b).length ? miss(b) : a);
    } else if (!want) {
      Z.p++; Z.l++; let x = Math.random() * 100, r = x < P[3] ? 3 : x < P[3] + P[2] ? 2 : x < P[3] + P[2] + P[1] ? 1 : 0;
      if (Z.l >= LEG) r = 3; else if (Z.p >= RARE && !r) r = 1;
      if (r) Z.p = 0; if (r === 3) Z.l = 0;
      m = of(pool.filter(x => x.r === r));
    }
    const shiny = !want && Math.random() < 1 / SHINY, isNew = !Z.got[m.id], newS = shiny && !Z.sh[m.id];
    Z.n++; Z.got[m.id] = (Z.got[m.id] || 0) + 1; if (shiny) Z.sh[m.id] = 1; if (m.r === 3) Z.lg = 1;
    const f = isNew || newS ? 0 : BAC[m.r]; Z.f += f;
    return { m, shiny, isNew, f };
  }
  // premi per metà Pokédex e Pokédex completo di una regione
  function steps(g) {
    const Z = PRO.safari(), a = inReg(g), n = a.filter(m => Z.got[m.id]).length, s = Z.ms[g] || 0, msg = [];
    let b = 0, k = 0, c = 0;
    if (s < 1 && n >= a.length / 2) { Z.ms[g] = 1; b = 10; msg.push(t().halfOk(reg(g))) }
    if (s < 2 && n === a.length) { Z.ms[g] = 2; Z.rg++; k = 1; c = 500; msg.push(t().fullOk(reg(g))) }
    Z.b += b; Z.m += k; PRO.safSave(); if (c) PRO.give(c);
    return msg;
  }
  function go(n, opt = {}) {
    const Z = PRO.safari();
    if (opt.want) { if (Z.f < COST[opt.want.r]) return; Z.f -= COST[opt.want.r] }
    else if (opt.master) { if (!Z.m) return; Z.m-- }
    else { if (Z.b < n) return toast(t().no); Z.b -= n }
    const out = Array.from({ length: n }, () => pull(Z, opt)); PRO.safSave(); // salvato subito: chiudere la pagina non fa perdere niente
    const msg = [...new Set(out.map(o => o.m.g))].flatMap(steps); show(out, opt, msg);
  }

  /* ---------- finestra ---------- */
  const src = (x, art) => (art ? ART : SPR) + (x.shiny ? 'shiny/' : '') + x.m.id + '.png';
  const bg = g => PRO.shot(LAND[g - 1] || 'thunderplains').replace('var(--ov,linear-gradient(#0000,#0000)),', '');
  const star = '<img class="spr" src="' + SPR.replace('pokemon/', 'items/') + 'star-piece.png" alt="Shiny">';
  function open() {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'safD'; document.body.appendChild(dlg);
      dlg.addEventListener('close', () => { if (dlg.open) return; clearTimeout(timer); timer = 0; PRO.sweep(); SAFARI.head?.(); if (box?.isConnected && location.hash === '#safari') paint() });
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
    }
    clearTimeout(timer); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
  }
  function cry(id) {
    if (!PX.sfxActive()) return;
    const a = new Audio('https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/' + id + '.ogg'); a.volume = .25 * PX.store.get('sfx-vol', 50) / 100; a.play().catch(() => {});
  }
  function show(out, opt, msg) {
    open(); const L = t(), one = out.length === 1, x = out[0], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const ball = opt.master ? 'master-ball' : 'safari-ball', pics = out.map(o => new Promise(ok => { const i = new Image(); if (!one) i.crossOrigin = 'anonymous'; i.onload = i.onerror = ok; i.src = src(o, one) }));
    dlg.innerHTML = `<div class="stg" style="--bg:${bg(x.m.g)}"><img class="bl" src="${SPR.replace('pokemon/', 'items/')}${ball}.png" alt=""><span class="hint">${esc(L.skip)}</span></div><div class="inf" aria-live="polite"></div>`;
    const stg = dlg.querySelector('.stg'), inf = dlg.querySelector('.inf'); let done = false;
    const end = () => {
      if (done || !dlg.open) return; done = true; clearTimeout(timer); stg.classList.add('open'); if (box?.isConnected) paint(); SAFARI.head?.(); // la pagina dietro si aggiorna solo ora, per non svelare niente
      stg.innerHTML = one ? `<img class="big" src="${src(x, 1)}" alt="${esc(nm(x.m))}">` : `<div class="g10">${out.map((o, i) => `<div style="--i:${i};--r:${C[o.m.r]}"><img src="${src(o)}" alt="" crossorigin="anonymous" onload="PRO.fit(this)"><span>${esc(nm(o.m))}</span><em>${esc(o.shiny ? L.shi : o.isNew ? L.neu : '+' + o.f)}</em>${o.shiny ? star : ''}</div>`).join('')}</div>`;
      const Z = PRO.safari(), best = Math.max(...out.map(o => o.shiny ? 3 : o.m.r)), news = out.filter(o => o.isNew).length, f = out.reduce((a, o) => a + o.f, 0), n = one ? 1 : 10;
      inf.innerHTML = (one ? `<h3>${esc(nm(x.m))}</h3><span class="tag" style="--r:${C[x.m.r]}">${esc(L.rar[x.m.r])}</span> ${x.shiny ? `<span class="tag y">${esc(L.shi)}</span> ` : ''}<p>${esc(x.isNew ? L.neu : x.f ? L.dup(x.f) : L.times(Z.got[x.m.id]))}</p>`
        : `<h3>${esc(news ? (news === 1 ? '1 ' + L.neu.replace('!', '') : news + (li() ? ' new' : ' nuovi')) : L.ber)}</h3>${f ? `<p>${esc(L.dup(f).split(': ')[1])}</p>` : ''}`) + msg.map(m => `<p><b>${esc(m)}</b></p>`).join('')
        + `<div class="btns">${opt.want || opt.master || Z.b < n ? '' : `<button class="pri" data-n="${n}">${esc(L.again)} (${Z.b})</button>`}${one ? `<button data-av="${(x.shiny ? 's' : '') + x.m.id}">${esc(L.use)}</button>` : ''}<button data-x>${esc(L.close)}</button></div>`;
      wire(); PX.sfx(best >= 2 || msg.length ? 'win' : 'ok');
      setTimeout(() => { const c = document.getElementById('phxC'); if (c && dlg.open) dlg.append(c) }, 90); // coriandoli sopra la finestra
      if (one) setTimeout(() => dlg.open && done && cry(x.m.id), 500);
      inf.querySelector('button').focus({ preventScroll: true });
    };
    stg.onclick = end;
    // aspetta la ball e le immagini, ma non più di 3 secondi
    timer = setTimeout(() => Promise.race([Promise.all(pics), new Promise(k => setTimeout(k, 1400))]).then(end), calm ? 0 : 1650);
  }
  function detail(m) {
    open(); const L = t(), Z = PRO.safari(), n = Z.got[m.id] || 0, sh = Z.sh[m.id], c = COST[m.r];
    dlg.innerHTML = `<div class="stg" style="--bg:${bg(m.g)}"><img class="big${n ? '' : ' no'}" src="${ART}${sh ? 'shiny/' : ''}${m.id}.png" alt=""></div><div class="inf"><h3>${n ? esc(nm(m)) : '#' + m.id}</h3><span class="tag" style="--r:${C[m.r]}">${esc(L.rar[m.r])}</span>${sh ? ` <span class="tag y">Shiny</span>` : ''}<p>${esc(n ? L.times(n) : L.miss)}</p>
      <div class="btns">${n ? `<button class="pri" data-av="${m.id}">${esc(L.use)}</button>${sh ? `<button data-av="s${m.id}">${esc(L.useS)}</button>` : ''}` : `<button class="${Z.f >= c ? 'pri' : ''}" data-lure="${m.id}" ${Z.f < c ? 'disabled' : ''}>${esc(Z.f < c ? L.need(c - Z.f) : L.lure(c))}</button>`}<button data-x>${esc(L.close)}</button></div></div>`;
    wire(); if (n) cry(m.id);
  }
  function wire() {
    dlg.querySelectorAll('.inf button').forEach(b => b.onclick = () => {
      const d = b.dataset;
      if (d.n) go(+d.n);
      else if (d.lure) go(1, { want: DB.find(m => m.id === +d.lure) });
      else if (d.av) { if (PRO.use('av', d.av)) { b.textContent = '✔ ' + t().used; b.disabled = true; if (typeof ONLINE !== 'undefined') ONLINE.push() } }
      else dlg.close();
    });
  }

  /* ---------- pagina ---------- */
  function paint() {
    const L = t(), Z = PRO.safari(), all = inReg(Z.g), n = all.filter(m => Z.got[m.id]).length, tot = Object.keys(Z.got).length, dd = PRO.days(), pos = dd.n ? (dd.n - 1) % 7 + 1 : 0, start = dd.today || pos < 7 ? pos : 0; // giorni già presi in questa settimana
    const full = all.filter(m => !filt || (filt === 3 ? Z.sh[m.id] : (filt === 1) === !!Z.got[m.id])), list = Z.g ? full : full.slice(0, lim), y = scrollY;
    box.innerHTML = `<div class="sfT" style="--bg:linear-gradient(90deg,#0d0f16c0,#0d0f1640),${bg(Z.g)}"><p>${esc(L.intro)}</p>
      <ul class="sfW"><li>${PRO.pic('i:safari-ball')}<b>${Z.b}</b>&nbsp;${esc(Z.b === 1 ? 'Safari Ball' : L.bal)}</li>${Z.m ? `<li>${PRO.pic('i:master-ball')}<b>${Z.m}</b>&nbsp;${esc(Z.m === 1 ? 'Master Ball' : L.maz)}</li>` : ''}<li>${PRO.pic('i:razz-berry')}<b>${Z.f}</b>&nbsp;${esc(L.ber)}</li><li>${star}<b>${100 / SHINY}%</b>&nbsp;Shiny (${esc(L.sc)})</li></ul>
      <div class="sfB"><button class="pri" data-go="1">${esc(L.one)}</button><button data-go="10" ${Z.b < 10 ? 'disabled' : ''}>${esc(L.ten)}</button>${Z.m ? `<button data-go="m">${esc(L.mas)}</button>` : ''}</div></div>
     <div class="modebar" style="margin:16px 0 0" role="group" aria-label="${esc(L.pool)}">${REG.map((_, i) => `<button data-r="${i + 1}" aria-current="${Z.g === i + 1}">${esc(reg(i + 1))}</button>`).join('')}<button data-r="0" aria-current="${!Z.g}">${esc(reg(0))}</button></div>
     <div class="sfP"><div><span>${esc(reg(Z.g))}: ${esc(L.got(n, all.length))}</span>${Z.g ? `<small>${esc(L.tot(tot, DB.length))}</small>` : ''}</div><span class="bar"><i style="width:${n / all.length * 100}%"></i></span><div>${Z.g ? '' : `<small>${esc(L.per)}</small>`}<small>${(Z.ms[Z.g] || 0) > 0 ? '✔ ' : ''}${esc(L.half())}</small><small>${(Z.ms[Z.g] || 0) > 1 ? '✔ ' : ''}${esc(L.full)}</small></div></div>
     <div class="modebar" style="margin:16px 0 10px">${L.f.map((f, i) => `<button data-f="${i}" aria-current="${filt === i}">${esc(f)}${i === 3 ? ' (' + all.filter(m => Z.sh[m.id]).length + ')' : ''}</button>`).join('')}</div>
     ${list.length ? `<ul class="sfG">${list.map(m => { const h = Z.got[m.id]; return `<li><button class="${h ? '' : 'no'}" data-m="${m.id}" style="--r:${C[m.r]}" aria-label="${esc(h ? nm(m) : '#' + m.id + ', ' + L.miss)}"><img src="${SPR}${Z.sh[m.id] ? 'shiny/' : ''}${m.id}.png" alt="" loading="lazy" width="84" height="84"><span>${h ? esc(nm(m)) : '#' + m.id}</span>${Z.sh[m.id] ? star : ''}</button></li>` }).join('')}</ul>${full.length > list.length ? `<p style="text-align:center;margin:12px 0 0"><button data-more>${esc(L.more)} (${full.length - list.length})</button></p>` : ''}` : `<p class="empty">${esc(filt === 3 ? L.noS : L.none)}</p>`}
     <h2 class="sec">${esc(L.str)}<small>${dd.n}</small></h2><p class="note">${esc(L.strN)}</p><ol class="sfD">${PRO.GIFT.map((g, i) => `<li class="${i < start ? 'ok' : i === start && !dd.today ? 'now' : ''}">${PRO.pic(i === 6 ? 'i:master-ball' : 'i:safari-ball')}<br>+${g}${i === 6 ? ' +1' : ''}<small>${i < start ? '✔' : esc(L.day) + (i + 1)}</small></li>`).join('')}</ol>
     <h2 class="sec">${esc(L.howT)}</h2><ul class="sfI">${L.how.map(h => `<li>${esc(h)}</li>`).join('')}</ul>
     <h2 class="sec">${esc(L.oddT)}</h2><ul class="sfO">${L.rar.map((r, i) => `<li style="--r:${C[i]}"><i></i>${esc(r)} ${P[i]}%</li>`).join('')}<li>${star} Shiny ${100 / SHINY}%</li></ul><p class="note" style="margin:0">${esc(L.odd(LEG - Z.l))}</p>`;
    scrollTo(0, y);
  }
  async function draw(v) {
    v.innerHTML = '<div id="safV"><p class="empty">' + esc(t().load) + '</p></div>'; const my = box = v.firstChild;
    try { await load() } catch { if (my.isConnected) my.innerHTML = '<p class="empty">' + esc(t().fail) + '</p>'; return }
    if (!my.isConnected) return; paint();
    my.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.go) d.go === 'm' ? go(1, { master: true }) : go(+d.go);
      else if (d.r) { const Z = PRO.safari(); Z.g = +d.r; lim = 90; PRO.safSave(); paint() }
      else if (d.f) { filt = +d.f; lim = 90; paint() }
      else if ('more' in d) { lim += 180; paint() }
      else if (d.m) detail(DB.find(m => m.id === +d.m));
    };
  }
  return { draw, head: null, names: async () => { await load(); return new Map(DB.map(m => [m.id, nm(m)])) } };
})();
