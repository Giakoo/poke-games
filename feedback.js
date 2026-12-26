// Pulsante "Segnala un problema" in fondo a ogni pagina.
// form: indirizzo del modulo Google che finisce con /formResponse; campo: nome della domanda (entry.123456).
// Finché sono vuoti si può segnalare solo tramite GitHub.
const FEED = { form: 'https://docs.google.com/forms/d/e/1FAIpQLSdK5RQJeBnUXvQJDwyPtEKHR3dy_hedqOi7PdZ1K-tmM1uPCQ/formResponse', campo: 'entry.1014019912', github: 'https://github.com/Giakoo/poke-games/issues/new' };
(() => {
  const T = {
    it: { open: 'Segnala un problema', h: 'Hai trovato un problema?', p: 'Racconta cosa è successo e cosa ti aspettavi. Vanno bene anche idee e consigli.', kind: 'Tipo', kinds: ['Qualcosa non funziona', 'Dato sbagliato su un Pokémon o un brano', 'Idea o consiglio'], ph: 'Es: nella Palette il pulsante Salta non risponde', msg: 'Messaggio', send: 'Invia', gh: 'Scrivi su GitHub', gh2: 'oppure scrivi su GitHub', close: 'Chiudi', note: 'Insieme al messaggio inviamo la pagina, la lingua, il browser e la misura dello schermo. Non scrivere dati personali.', pub: 'Su GitHub serve un account e il messaggio è visibile a tutti.', short: 'Scrivi qualche parola in più.', wait: 'Hai appena inviato un messaggio: riprova tra un minuto.', ok: 'Inviato, grazie!', ko: 'Invio non riuscito. Controlla la connessione e riprova.', going: 'Invio…' },
    en: { open: 'Report a problem', h: 'Found a problem?', p: 'Tell us what happened and what you expected. Ideas and suggestions are welcome too.', kind: 'Type', kinds: ['Something isn’t working', 'Wrong info about a Pokémon or a track', 'Idea or suggestion'], ph: 'E.g. in Palette the Skip button doesn’t respond', msg: 'Message', send: 'Send', gh: 'Write on GitHub', gh2: 'or write on GitHub', close: 'Close', note: 'Along with your message we send the page, language, browser and screen size. Please don’t include personal data.', pub: 'GitHub needs an account and your message is visible to everyone.', short: 'Please write a few more words.', wait: 'You just sent a message: try again in a minute.', ok: 'Sent, thank you!', ko: 'Could not send. Check your connection and try again.', going: 'Sending…' }
  };
  const root = document.documentElement, L = () => T[root.lang === 'en' ? 'en' : 'it'], hasForm = !!(FEED.form && FEED.campo), esc = PX.esc;
  let err = ''; // ultimo errore della pagina: aiuta a capire cosa non va
  addEventListener('error', e => { if (e.message) err = String(e.message).slice(0, 160) });
  const foot = document.querySelector('footer'); if (!foot) return;
  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'feedBtn';
  const d = document.createElement('dialog'); d.id = 'feed'; d.setAttribute('aria-labelledby', 'feedT');
  const info = () => ['', '---', 'Pagina: ' + (location.pathname.split('/').pop() || 'index.html') + location.hash, 'Giorno: ' + PX.dayKey() + ' · Lingua: ' + root.lang, 'Schermo: ' + innerWidth + 'x' + innerHeight, 'Browser: ' + navigator.userAgent, ...(err ? ['Errore: ' + err] : [])].join('\n');
  const f = n => d.querySelector('[name=' + n + ']');
  const say = (t, bad) => { const p = d.querySelector('.fs'); p.textContent = t; p.classList.toggle('bad', !!bad) };
  const ready = () => { if (f('m').value.trim().length >= 8) return true; say(L().short, true); f('m').focus(); return false };
  function draw() {
    const l = L(), old = d.firstChild ? [f('k').selectedIndex, f('m').value] : [0, ''];
    btn.textContent = l.open;
    d.innerHTML = `<form><h2 id="feedT">${esc(l.h)}</h2><p>${esc(l.p)}</p><label>${esc(l.kind)}<select name="k">${l.kinds.map((x, i) => `<option value="${i}">${esc(x)}</option>`).join('')}</select></label><label>${esc(l.msg)}<textarea name="m" rows="5" maxlength="1000" placeholder="${esc(l.ph)}"></textarea></label><small>${esc(l.note)}${hasForm ? '' : ' ' + esc(l.pub)}</small><p class="fs" role="status"></p><div class="fb">${hasForm ? `<button class="pri" type="submit">${esc(l.send)}</button><button type="button" class="gh lk" title="${esc(l.pub)}">${esc(l.gh2)}</button>` : `<button class="pri gh" type="button">${esc(l.gh)}</button>`}<button type="button" class="cl">${esc(l.close)}</button></div></form>`;
    f('k').selectedIndex = old[0]; f('m').value = old[1];
    d.querySelector('.cl').onclick = () => d.close();
    d.querySelector('.gh').onclick = () => {
      if (!ready()) return;
      say(''); const m = f('m').value.trim();
      window.open(FEED.github + '?title=' + encodeURIComponent(T.it.kinds[f('k').selectedIndex] + ': ' + m.replace(/\s+/g, ' ').slice(0, 60)) + '&body=' + encodeURIComponent(m + '\n' + info()), '_blank', 'noopener');
    };
    d.querySelector('form').onsubmit = send;
  }
  async function send(e) {
    e.preventDefault();
    if (!hasForm || !ready()) return;
    if (Date.now() - PX.store.get('feed-last', 0) < 60000) return say(L().wait, true);
    const b = d.querySelector('.pri'); b.disabled = true; say(L().going);
    try {
      // Google non lascia leggere la risposta: se la richiesta parte, la consideriamo inviata
      await fetch(FEED.form, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ [FEED.campo]: '[' + T.it.kinds[f('k').selectedIndex] + ']\n' + f('m').value.trim() + '\n' + info() }) });
      PX.store.set('feed-last', Date.now()); f('m').value = ''; say(''); d.close(); PX.toast(L().ok);
    } catch { say(L().ko, true) }
    b.disabled = false;
  }
  d.addEventListener('keydown', e => e.stopPropagation()); // le scorciatoie del gioco non devono scattare mentre si scrive
  d.addEventListener('click', e => { if (e.target === d) d.close() });
  btn.onclick = () => { say(''); d.showModal(); f('m').focus() };
  PX.onLang(draw);
  draw(); foot.append(btn); document.body.append(d);
})();