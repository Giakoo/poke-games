// Animazioni: entrata, cambio pagina, vittoria, errore
const ANIM = (() => {
  // metti false per togliere un'animazione
  const SI = { palla: true, pezzi: true, cambio: true };
  const R = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ses = { get(k) { try { return sessionStorage.getItem(k) } catch { return '1' } }, set(k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v) } catch {} } };
  const COL = { home: ['#e3350d', '#b8290a'], heardle: ['#e3350d', '#8f1d06'], classic: ['#2563c9', '#14305c'], dex: ['#c8202f', '#7a0f1b'], shadow: ['#6d3bbd', '#35176a'], cry: ['#12806f', '#0a4a40'], ident: ['#d06a08', '#7a3c00'], palette: ['#c2257a', '#6d1044'], duel: ['#6b8f22', '#34480f'], profile: ['#34506b', '#1b2b3b'] };
  const EQ = () => { try { return JSON.parse(localStorage.getItem('phx-eq')) || {} } catch { return {} } }; // cose scelte nel negozio
  const N = 9;
  // Ball d'entrata. Quelle vere dei giochi: top/bot = colori, art/artB = disegni sopra e sotto, band/edge = fascia e bordo, btn/mid = pulsante, light = luce
  // Le altre: [colore sopra, luce], col sotto bianco. Disegni 1600x500 col pulsante al centro della fascia; sul telefono si vede solo la parte centrale
  const c = (x, y, r, f) => `<circle cx='${x}' cy='${y}' r='${r}' fill='${f}'/>`;
  const two = f => f(1) + f(-1), el = (s, dx, y, rx, ry, rot, f) => `<ellipse cx='${800 + s * dx}' cy='${y}' rx='${rx}' ry='${ry}' transform='rotate(${s * rot} ${800 + s * dx} ${y})' fill='${f}'/>`;
  const wave = (y, f, h = 500) => { let d = `M0 ${y}`; for (let x = 0; x < 1600; x += 400) d += 'q100 -80 200 0t200 0'; return `<path d='${d}V${h}H0z' fill='${f}'/>` };
  const BALL = {
    natale: { top: '#86c13b', light: '#ffd23f', art: c(800, 130, 66, '#ffd91f') + two(s => c(800 + s * 185, 270, 62, '#d8443c') + c(800 + s * 400, 150, 62, '#d8443c') + c(800 + s * 560, 340, 62, '#d8443c') + c(800 + s * 700, 130, 60, '#ffd91f')) }, // Friend Ball
    capodanno: { top: '#34343c', bot: '#26262c', band: '#c23a2a', edge: '#e9b52f', btn: '#e9b52f', mid: '#ffe27a', light: '#fff6c8', art: "<path d='M0 150Q800 60 1600 150V270Q800 180 0 270z' fill='#e9b52f'/><path d='M0 186Q800 96 1600 186V234Q800 144 0 234z' fill='#c23a2a'/>" }, // Chic Ball
    epifania: { top: '#4b5f88', light: '#ffe066', art: c(800, 262, 236, '#f6c62f') + c(752, 300, 204, '#45b8ea') + two(s => el(s, 640, 330, 130, 240, 10, '#3d4e73')) }, // Luna Ball
    valentino: { top: '#e283b4', light: '#ff5c8a', art: two(s => el(s, 700, 330, 210, 420, 10, '#c9609b')) + "<path d='M800 400C540 240 585 50 715 60 770 64 795 100 800 128 805 100 830 64 885 60 1015 50 1060 240 800 400z' fill='#ffc9e3' stroke='#f3a2cb' stroke-width='22'/>" }, // Love Ball
    pokemonday: { top: '#7d35c9', light: '#ff9ed0', art: two(s => el(s, 330, 150, 175, 125, 24, '#b3178a') + el(s, 316, 138, 145, 98, 24, '#ea2fae')) + "<path d='M705 360V215l95 88 95-88v145' fill='none' stroke='#fff' stroke-width='36' stroke-linejoin='round' stroke-linecap='round'/>" }, // Master Ball
    pasqua: { top: '#74b72e', light: '#fff0a0', art: two(s => `<path d='M${800 + s * 330} 20Q${800 + s * 400} 330 ${800 + s * 640} 520' fill='none' stroke='#ece58f' stroke-width='76'/>`) + "<ellipse cx='800' cy='20' rx='330' ry='230' fill='#8dcc3f' stroke='#ece58f' stroke-width='76'/>" }, // Minor Ball
    aprile: { top: '#3ba7dc', light: '#ffe066', art: two(s => el(s, 720, 330, 220, 420, 10, '#2787bd')) + "<path d='M590 0H1010V230Q1010 390 800 390T590 230z' fill='#e0525c'/><path d='M700 170v120M800 170v165M900 170v120' stroke='#ffc83d' stroke-width='44' stroke-linecap='round'/>" }, // Esca Ball
    terra: { top: '#4f9a5e', light: '#d8f08a', art: two(s => el(s, 170, 110, 130, 66, -18, '#c6b23c') + el(s, 370, 330, 150, 74, 24, '#1f6a3a') + el(s, 540, 110, 140, 74, 12, '#8a6a14') + el(s, 700, 330, 130, 80, -20, '#c6b23c')) + el(1, 40, 300, 110, 52, -12, '#8a6a14') + el(1, -150, 330, 70, 44, 20, '#c6b23c') }, // Safari Ball
    ferragosto: { top: '#eef4ff', bot: '#2b74dc', light: '#bff2ff', art: wave(130, '#a5ecfb') + wave(250, '#7cc4fb') + wave(370, '#4f9ef5'), artB: wave(250, '#1f5fc4') }, // Sub Ball
    halloween: { top: '#33323c', bot: '#2a2932', band: '#f0641e', edge: '#18181c', btn: '#f0641e', mid: '#f0641e', light: '#ffd23f', art: c(800, 500, 330, '#3f9447') + c(800, 500, 235, '#7ccb5c') + el(1, 0, 0, 270, 105, 0, '#3f9447') + el(1, 0, -10, 200, 70, 0, '#7ccb5c') + two(s => el(s, 590, 230, 130, 220, 6, '#3f9447') + el(s, 600, 230, 80, 165, 6, '#7ccb5c')), artB: c(800, 0, 330, '#34803d') + c(800, 0, 235, '#5fb04a') + two(s => el(s, 590, 300, 130, 190, -6, '#34803d')) }, // Scuro Ball
    primavera: { top: '#ff74d4', bot: '#ea55bd', band: '#6496dc', edge: '#4a78bd', btn: '#a9c4f2', mid: '#c9bdf5', light: '#fff', art: two(s => el(s, 270, 250, 105, 190, 32, '#ffe9c9') + el(s, 660, 230, 110, 230, 14, '#ffd3a8')), artB: two(s => el(s, 300, 210, 110, 170, -32, '#ffd3a8')) }, // Cura Ball
    lunare: { top: '#f23a2c', bot: '#c92a1e', band: '#e2382a', edge: '#18181c', btn: '#f23a2c', mid: '#ff5a4a', light: '#ffe066', art: two(s => el(s, 760, 330, 230, 460, 12, '#c92a1e')) + el(1, 0, -30, 420, 110, 0, '#ff7468'), artB: two(s => el(s, 740, 150, 230, 400, -12, '#a32016')) + el(1, 0, 520, 420, 100, 0, '#e2382a') }, // Cherish Ball
    ultra: { top: '#3a3a44', light: '#ffd23f', art: two(s => `<path d='M${800 + s * 250} 0L${800 + s * 330} 500H${800 + s * 480}L${800 + s * 380} 0z' fill='#ffc91f'/>`) + "<path d='M420 0H1180V60Q800 150 420 60z' fill='#ffc91f'/>" },
    poke: ['#e3350d', '#ff9a8a'],
    mega: { top: '#2f6fe0', light: '#9cc4ff', art: two(s => `<path d='M${800 + s * 170} 330L${800 + s * 330} 60L${800 + s * 470} 200L${800 + s * 330} 400z' fill='#e3350d'/>`) },
    premier: { top: '#f4f5f8', band: '#e0322a', edge: '#a81f18', btn: '#fff', mid: '#fff', light: '#ff8a80' },
    carnevale: ['#7b2fbf', '#35d0a5'], estate: ['#ffae1a', '#ff6a3c'], autunno: ['#b04c18', '#ffde59'], inverno: ['#4f9fd6', '#9be7ff']
  };
  // giorni normali: città, bosco, mare, montagna, stelle, deserto
  const LAND = [['#e3350d', '#ffcb05'], ['#2f7a45', '#c9f08a'], ['#1273b5', '#7fe3ff'], ['#5a63a8', '#9fd0ff'], ['#2a2f7a', '#ffe89a'], ['#c9651f', '#8fd05c']];
  const ballCol = () => { const my = BALL[EQ().ball]; if (my) return my; const f = typeof FEST !== 'undefined' && FEST.on ? FEST : null; return f && (BALL[f.id] || LAND[f.land]) || LAND[0] };

  const st = document.createElement('style');
  st.textContent = `
@view-transition{navigation:auto}
::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}
::view-transition-old(*){display:none}
.phxT,.phxB{position:fixed;inset:0;z-index:100;overflow:hidden}
.phxT i{position:absolute;left:0;width:100%;height:calc(100%/${N} + 1px)}
.phxT.chiudi i{animation:tIn .32s cubic-bezier(.5,0,.3,1) both}
.phxT.apri{pointer-events:none}.phxT.apri i{animation:tOut .4s cubic-bezier(.6,0,.4,1) both}
@keyframes tIn{from{transform:translateX(var(--d))}}
@keyframes tOut{to{transform:translateX(calc(var(--d)*-1))}}
.phxB{--f:14px}.phxB.col{--f:20px}
.phxB i{position:absolute;left:0;right:0;height:50.2%;background:var(--top) center/100% 100% no-repeat;animation:bSu .6s .65s cubic-bezier(.7,0,.5,1) both}
.phxB i:first-child{top:0;border-bottom:var(--f) solid var(--band);box-shadow:inset 0 -7px var(--edge)}
.phxB i:nth-child(2){bottom:0;background-color:var(--bot);border-top:var(--f) solid var(--band);box-shadow:inset 0 7px var(--edge);animation-name:bGiu}
.phxB b{position:absolute;left:50%;top:50%;width:132px;height:132px;margin:-66px;border-radius:50%;background:var(--btn);border:14px solid #18181c;animation:bBtn .75s both}
.phxB b::after{content:"";position:absolute;inset:18px;border-radius:50%;border:6px solid #18181c;background:var(--mid);animation:bLuce .65s both}
@keyframes bSu{to{transform:translateY(-102%)}}@keyframes bGiu{to{transform:translateY(102%)}}
@keyframes bBtn{0%{transform:scale(.6) rotate(0)}25%{transform:scale(1) rotate(-14deg)}45%{transform:rotate(14deg)}65%{transform:rotate(0) scale(1);opacity:1}100%{transform:scale(2.6);opacity:0}}
@keyframes bLuce{0%,55%{background:var(--mid)}75%,to{background:var(--light)}}
html.entra .hero h2,html.entra .festpill{animation:eGiu .55s calc(var(--e) + 0s) cubic-bezier(.3,1.4,.5,1) both}
html.entra .hero p{animation:eFade .6s calc(var(--e) + .2s) both}
html.entra .pics img{animation:eSalta .7s calc(var(--e) + .3s) cubic-bezier(.3,1.3,.5,1) both}
html.entra .pics img:nth-child(2){animation-delay:calc(var(--e) + .5s)}
html.entra .card{animation:eSale .6s calc(var(--e) + .45s) cubic-bezier(.3,1.3,.5,1) both}
html.entra .card:nth-child(even){animation-delay:calc(var(--e) + .6s)}
html.entra .arr,html.entra .tabs{animation:eFade .5s calc(var(--e) + .95s) both}
@keyframes eGiu{from{transform:translateY(-60px);opacity:0}}
@keyframes eFade{from{opacity:0}}
@keyframes eSalta{0%{transform:translateY(150px) scale(.6);opacity:0}60%{transform:translateY(-26px)}}
@keyframes eSale{from{transform:translateY(120px);opacity:0}}
#phxC{position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none}`;
  document.head.appendChild(st);

  /* ---------- cambio pagina: strisce come all'inizio di una lotta ---------- */
  function strips(kind, cls) {
    document.querySelector('.phxT')?.remove();
    const b = document.createElement('div'), c = COL[kind] || COL.home; b.className = 'phxT ' + cls; b.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < N; i++) { const e = document.createElement('i'); e.style.cssText = `top:${i * 100 / N}%;background:${c[i % 2]};--d:${i % 2 ? '' : '-'}101%;animation-delay:${i * 14}ms`; b.appendChild(e) }
    R.appendChild(b); return b;
  }
  const kindOf = u => /heardle\.html$/.test(u.pathname) ? 'heardle' : /(pokemon|sfide)\.html$/.test(u.pathname) ? (/^#([a-z]+)/.exec(u.hash) || [0, 'classic'])[1] : /profilo\.html$/.test(u.pathname) ? 'profile' : 'home';
  let going = false;
  function go(href) {
    const u = new URL(href, location.href);
    if (going) return;
    if (calm || !SI.cambio) { setTimeout(() => location.href = u.href, 140); return }
    going = true; const k = kindOf(u); ses.set('phx-trans', k + '|' + Date.now()); strips(k, 'chiudi');
    setTimeout(() => location.href = u.href, 440);
    setTimeout(clean, 6000); // se la pagina nuova non arriva, non si resta coperti
  }
  function clean() { going = false; document.querySelector('.phxT')?.remove() }
  addEventListener('pageshow', e => { if (e.persisted) { clean(); ses.set('phx-trans', null) } }); // tasto Indietro

  const full = B => { const o = Array.isArray(B) ? { top: B[0], light: B[1] } : B; return { ...o, bot: o.bot || '#fff', band: o.band || '#18181c', edge: o.edge || o.band || '#18181c', btn: o.btn || '#fff', mid: o.mid || '#fff', col: !!o.band } };
  function showBall(B) {
    document.querySelector('.phxB')?.remove();
    const b = document.createElement('div'), o = full(B); b.className = 'phxB' + (o.col ? ' col' : ''); b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i><i></i><b></b>';
    for (const k of ['top', 'bot', 'band', 'edge', 'btn', 'mid', 'light']) b.style.setProperty('--' + k, o[k]);
    const pic = (e, s, y) => { if (s) e.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 500' preserveAspectRatio='xMid${y} slice'>${s}</svg>`)}")` };
    pic(b.children[0], o.art, 'YMax'); pic(b.children[1], o.artB, 'YMin');
    b.addEventListener('pointerdown', () => b.remove()); R.appendChild(b); setTimeout(() => b.remove(), 1300); // un tocco la salta
  }
  // sprite originali delle ball, per il negozio
  const SPR = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/', SDFX = 'https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/play.pokemonshowdown.com/fx/';
  const ITEM = { poke: 'poke', mega: 'great', premier: 'premier', ultra: 'ultra', natale: 'friend', valentino: 'love', epifania: 'moon', ferragosto: 'dive', aprile: 'lure', primavera: 'heal', halloween: 'dusk', capodanno: 'luxury', lunare: 'cherish', pokemonday: 'master' };
  const img = (u, w) => `<img src="${u}" alt="" style="width:${w}px;height:${w}px;object-fit:contain;image-rendering:pixelated">`;
  const mini = k => ITEM[k] ? img(SPR + 'items/' + ITEM[k] + '-ball.png', 120) : ['friend', 'dusk', 'love'].map(n => img(SPR + 'items/' + n + '-ball.png', 90).replace('style="', 'style="margin:0 -24px;')).join('');

  /* ---------- arrivo sulla pagina ---------- */
  const want = new URLSearchParams(location.search).get('intro'); // ?intro=palla | pezzi | tutto per rivederle
  const tr = (ses.get('phx-trans') || '').split('|'); ses.set('phx-trans', null);
  // parte alla prima apertura del sito e ogni volta che si ricarica la home; nei giochi la ricarica non la fa ripartire
  const again = performance.getEntriesByType('navigation')[0]?.type === 'reload' && kindOf(location) === 'home';
  const first = !ses.get('phx-intro') || again; ses.set('phx-intro', '1');
  if (!calm) {
    if (!want && tr[1] && Date.now() - tr[1] < 8000) {
      const b = strips(tr[0], ''); let done = false;
      const open = () => { if (done) return; done = true; b.className = 'phxT apri'; setTimeout(() => b.remove(), 650) };
      document.addEventListener('DOMContentLoaded', () => setTimeout(open, 60)); setTimeout(open, 1200);
    } else if (want || first) {
      const ball = want ? want !== 'pezzi' : SI.palla, bits = want ? want !== 'palla' : SI.pezzi;
      if (ball) showBall(ballCol());
      if (bits) { R.style.setProperty('--e', ball ? '.85s' : '.1s'); R.classList.add('entra'); setTimeout(() => R.classList.remove('entra'), 3200) }
    }
  }
  // cambio di scheda nella stessa pagina (Classico, Pokédex…): il riquadro entra morbido
  addEventListener('hashchange', () => { if (!calm) document.querySelector('.view:not([hidden])')?.animate([{ opacity: .2, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' }) });

  /* ---------- coriandoli (o stelline per gli shiny) ---------- */
  let raf = 0;
  // immagini originali: effetti delle mosse, strumenti e medaglie
  const FX = {
    star: ['i/star-piece', 'i/stardust', 'i/comet-shard'], heart: ['f/heart'], leaf: ['f/leaf1', 'f/leaf2'], bubble: ['f/petal', 'i/pink-petal'], flame: ['f/bluefireball', 'f/fireball'],
    ball: ['i/poke-ball', 'i/great-ball', 'i/ultra-ball', 'i/master-ball'], coin: ['i/relic-gold', 'i/relic-silver', 'i/relic-copper'], badge: [1, 2, 3, 4, 5, 6, 7, 8].map(n => 'b/' + n)
  };
  const url = k => (k[0] === 'f' ? SDFX : SPR + (k[0] === 'i' ? 'items/' : 'badges/')) + k.slice(2) + '.png', cache = {};
  const load = k => cache[k] || (cache[k] = Object.assign(new Image(), { src: url(k) }));
  const fxPic = k => k === 'x0' ? img(SDFX + 'rainbow.png', 84) : FX[k].slice(0, 2).map((u, i, a) => img(url(u), a.length > 1 ? 60 : 66)).join('');
  if (FX[EQ().fx]) FX[EQ().fx].forEach(load); // pronte prima della vittoria
  function party(n, star, pick) { // pick = effetto da provare nel negozio
    if (calm) return;
    const k = pick || (star ? 'star' : EQ().fx), fx = FX[k] ? k : '';
    cancelAnimationFrame(raf); document.getElementById('phxC')?.remove();
    const c = document.createElement('canvas'); c.id = 'phxC'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d'), r = Math.random, t0 = performance.now(), DUR = 2800;
    const im = fx ? FX[fx].map(load) : [], cs = ['#ffcb05', '#e3350d', '#2f8bff', '#2fa84f', '#ef4179', '#fff'];
    const P = Array.from({ length: n }, (_, i) => { const l = i % 2, a = (l ? -1 : 1) * (.25 + r() * .75), v = H * (.75 + r() * .6); return { x: l ? W : 0, y: H * .75, vx: Math.sin(a) * v * Math.min(1, W / H + .1), vy: -Math.cos(a) * v, s: 6 + r() * 8, i, c: cs[i % cs.length], a: r() * 6, w: r() * 12 - 6 } });
    let last = t0;
    const f = t => {
      const d = Math.min(.04, (t - last) / 1000), k = (t - t0) / DUR; last = t; x.clearRect(0, 0, W, H);
      if (k >= 1) { c.remove(); return }
      x.globalAlpha = Math.min(1, (1 - k) * 3);
      for (const p of P) {
        p.vy += H * 1.5 * d; p.vx *= 1 - d; p.x += p.vx * d; p.y += p.vy * d; p.a += p.w * d;
        x.save(); x.translate(p.x, p.y); x.rotate(fx === 'flame' ? 0 : p.a); x.fillStyle = p.c;
        const g = im[p.i % im.length];
        if (g?.complete && g.naturalWidth) { const z = p.s < 10 ? 30 : 45, q = z / Math.max(g.naturalWidth, g.naturalHeight); x.imageSmoothingEnabled = g.naturalWidth > 60; if (fx === 'coin') x.scale(Math.cos(p.a * 2) || .1, 1); x.drawImage(g, -g.naturalWidth * q / 2, -g.naturalHeight * q / 2, g.naturalWidth * q, g.naturalHeight * q) }
        else if (!fx) { x.scale(1, Math.cos(p.a * 2)); x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66) }
        x.restore();
      }
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f); setTimeout(() => c.remove(), DUR + 1500);
  }
  const jump = () => document.querySelectorAll('.done .art img,.reveal img').forEach(e => e.animate([{ transform: 'none' }, { transform: 'scale(1.1,.88)', offset: .15 }, { transform: 'translateY(-26px) scale(.95,1.06)', offset: .5 }, { transform: 'scale(1.08,.92)', offset: .85 }, { transform: 'none' }], { duration: 520, delay: 550, iterations: 3 }));
  const shake = () => document.querySelector('.screen')?.animate([0, -9, 8, -6, 5, -2, 0].map(v => ({ transform: `translateX(${v}px)` })), { duration: 380 });
  // si aggancia agli effetti sonori: common.js avvisa anche quando l'audio è spento
  addEventListener('phx-sfx', e => {
    if (calm) return;
    const n = e.detail;
    setTimeout(() => { // aspetta che la pagina abbia disegnato il risultato
      const found = document.querySelector('.reveal'), shiny = !!found?.querySelector('.shiny');
      if (n === 'win') { party(innerWidth < 700 ? 80 : 150, shiny); jump() }
      else if (n === 'ok' && found) { party(shiny ? 90 : 50, shiny); jump() }
      else if (n === 'bad') shake();
    }, 60);
  });
  return { go, party, mini, fxPic, ball: k => showBall(k === 'auto' ? LAND[0] : BALL[k] || LAND[0]) };
})();
