// Classifica online (Firebase Realtime Database). Finché i due valori qui sotto sono vuoti, la classifica resta spenta.
// Come riempirli: vedi GUIDA-CLASSIFICA.txt. Non sono segreti: chi può scrivere lo decidono le regole del database.
const ONLINE_CFG = {
  apiKey: 'AIzaSyAwz6DAkJBI_ouxB23XVZPgWkfoyAvClT8',
  databaseURL: 'https://poke-games-e9c0b-default-rtdb.europe-west1.firebasedatabase.app'
};

const ONLINE = (() => {
  const { store } = PX, C = ONLINE_CFG, DB = C.databaseURL.trim().replace(/\/+$/, ''), KEY = C.apiKey.trim();
  const on = !!(KEY && DB);
  const joined = () => on && !!store.get('on-join', false);
  const ask = async (url, o) => { const r = await fetch(url, o); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() };
  const json = b => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });

  // accesso anonimo: niente email né password, solo un codice casuale salvato su questo dispositivo
  let wait = null;
  async function sign(create) {
    let a = store.get('on-auth', null);
    if (a && a.exp > Date.now() + 60000) return a;
    if (a) {
      const r = await ask('https://securetoken.googleapis.com/v1/token?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.rt) });
      a = { uid: r.user_id, rt: r.refresh_token, tok: r.id_token, exp: Date.now() + r.expires_in * 1000 };
    } else {
      if (!create) throw new Error('no-auth');
      const r = await ask('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + KEY, json({ returnSecureToken: true }));
      a = { uid: r.localId, rt: r.refreshToken, tok: r.idToken, exp: Date.now() + r.expiresIn * 1000 };
    }
    store.set('on-auth', a); return a;
  }
  const auth = create => wait = wait || sign(create).finally(() => { wait = null });

  const board = b => b === 'day' ? 'd-' + PX.dayKey() : b === 'month' ? 'm-' + PX.dayKey().slice(0, 7) : 'all';
  const pre = b => b === 'day' ? PX.dayKey() : b === 'month' ? PX.dayKey().slice(0, 7) : '';
  const path = (b, uid, tok) => DB + '/lb/' + b + '/' + uid + '.json?auth=' + encodeURIComponent(tok);
  // manda i punteggi; se fallisce non succede niente, ci riprova alla prossima partita
  async function push(create) {
    if (!joined() || !PRO.NAME.test(PRO.name())) return false;
    try {
      const a = await auth(create), e = PRO.eq(), seen = new Set(store.get('on-boards', [])); // ricorda dove ha scritto, per poter togliere tutto
      await Promise.all(['day', 'month', 'all'].map(b => {
        const s = PRO.score(pre(b)); if (!s) return null;
        seen.add(board(b)); store.set('on-boards', [...seen]);
        return ask(path(board(b), a.uid, a.tok), { method: 'PUT', keepalive: true, body: JSON.stringify({ n: PRO.name(), s, a: e.av, t: e.ti, f: e.fr }) });
      }));
      return true;
    } catch (e) { console.warn('classifica:', e.message); return false }
  }
  async function join() { store.set('on-join', true); const ok = await push(true); if (!ok) store.set('on-join', false); return ok }
  // toglie il giocatore da tutte le classifiche in cui è comparso
  async function leave() {
    try { const a = await auth(false); await Promise.all(store.get('on-boards', []).map(b => ask(path(b, a.uid, a.tok), { method: 'DELETE' }))) } catch (e) { console.warn('classifica:', e.message); return false }
    store.set('on-join', false); store.set('on-boards', []); return true;
  }
  // codice regalo monouso: chi arriva primo lo segna con il proprio codice casuale, e le regole del database rifiutano tutti gli altri
  async function claim(k) {
    const a = await auth(true), u = DB + '/cod/' + k + '.json?auth=' + encodeURIComponent(a.tok);
    const r = await fetch(u, { method: 'PUT', body: JSON.stringify(a.uid) }); if (r.ok) return true;
    const who = await ask(u); if (who && who !== a.uid) return false; // già usato da un altro
    throw new Error('HTTP ' + r.status);
  }
  async function top(b) {
    const d = await ask(DB + '/lb/' + board(b) + '.json?orderBy=%22s%22&limitToLast=100'), me = store.get('on-auth', null)?.uid;
    return Object.entries(d || {}).filter(([, x]) => x && typeof x.n === 'string' && x.s > 0).map(([u, x]) => ({ n: x.n.slice(0, 16), s: +x.s || 0, a: String(x.a), t: String(x.t), f: String(x.f), me: u === me })).sort((x, y) => y.s - x.s);
  }
  /* contatore anonimo: solo numeri per giorno (visite, partite, provenienza), niente nomi né codici delle persone */
  const local = /^(localhost|127\.|\[?::1)/.test(location.hostname);
  const quiet = () => !on || local || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || store.get('no-count', false);
  async function count(keys) {
    if (quiet()) return false;
    try { return !!await ask(DB + '/st/' + PX.dayKey() + '.json', { method: 'PATCH', keepalive: true, body: JSON.stringify(Object.fromEntries(keys.map(k => [k, { '.sv': { increment: 1 } }]))) }) }
    catch (e) { console.warn('contatore:', e.message); return false }
  }
  // una visita al giorno per browser
  async function visit() {
    const day = PX.dayKey(), last = store.get('seen', ''); if (last === day || quiet()) return;
    let h = ''; try { h = new URL(document.referrer).hostname } catch {}
    const from = !h || h === location.hostname ? 'direct' : /(^|\.)reddit\.com$|^com\.reddit/.test(h) ? 'reddit' : /(^|\.)(google|bing|duckduckgo|yahoo|ecosia)\./.test(h) ? 'search' : 'other';
    store.set('seen', day);
    if (!await count(['v', 's_' + from, 'l_' + PX.lang, ...(last ? [] : ['n'])])) store.set('seen', last);
  }
  const stats = () => ask(DB + '/st.json');
  if (!/visite\.html$/.test(location.pathname)) visit();
  return { claim, on, joined, join, leave, push, top, count, stats, mine: b => PRO.score(pre(b)) };
})();
