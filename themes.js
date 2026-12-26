// Temi automatici: feste, giornate speciali e stagioni, scelti dalla data del dispositivo.
// Per vederne uno in anticipo: index.html?tema=halloween (vale solo in quella scheda; ?tema=auto per tornare normale)
const FEST = (() => {
  /* ---------- calendario ---------- */
  const DAY = 864e5, utc = (y, m, d) => Date.UTC(y, m - 1, d);
  function easter(y) { // algoritmo gregoriano
    const a = y % 19, b = y / 100 | 0, c = y % 100, d = b >> 2, e = b % 4, g = (8 * b + 13) / 25 | 0, h = (19 * a + b - d - g + 15) % 30;
    const i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114;
    return utc(y, n / 31 | 0, n % 31 + 1);
  }
  const LUNAR = { 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28], 2037: [2, 15], 2038: [2, 4], 2039: [1, 24], 2040: [2, 12] };
  // zodiaco cinese: [nome, IT, EN, Pokémon nella home, Pokémon che passeggia]
  const ZOO = [['topo', 'del Topo', 'Rat', 19, 25], ['bue', 'del Bue', 'Ox', 128, 241], ['tigre', 'della Tigre', 'Tiger', 727, 243], ['coniglio', 'del Coniglio', 'Rabbit', 428, 659], ['drago', 'del Drago', 'Dragon', 149, 780], ['serpente', 'del Serpente', 'Snake', 24, 336],
    ['cavallo', 'del Cavallo', 'Horse', 78, 749], ['capra', 'della Capra', 'Goat', 673, 672], ['scimmia', 'della Scimmia', 'Monkey', 392, 56], ['gallo', 'del Gallo', 'Rooster', 257, 255], ['cane', 'del Cane', 'Dog', 59, 744], ['maiale', 'del Maiale', 'Pig', 498, 220]];
  function themeFor(y, m, d) {
    const t = utc(y, m, d), md = m * 100 + d, E = easter(y), L = LUNAR[y] && utc(y, ...LUNAR[y]);
    const near = (from, to, base) => t >= base + from * DAY && t <= base + to * DAY;
    if (md >= 1231 || md <= 102) return 'capodanno';
    if (md === 1221) return 'inverno'; // le stagioni durano solo il giorno in cui iniziano
    if (md >= 1208) return 'natale';
    if (md === 105 || md === 106) return 'epifania';
    if (md === 227) return 'pokemonday';
    if (md >= 212 && md <= 214) return 'valentino';
    if (L && near(0, 2, L)) return 'lunare';
    if (near(-52, -47, E)) return 'carnevale';
    if (near(-2, 1, E)) return 'pasqua';
    if (md === 401) return 'aprile';
    if (md === 422) return 'terra';
    if (md >= 810 && md <= 820) return 'ferragosto';
    if (md >= 1024 && md <= 1101) return 'halloween';
    return { 320: 'primavera', 621: 'estate', 922: 'autunno' }[md] || null;
  }

  /* ---------- disegni (centrati in 0,0, circa 24x24) ---------- */
  const S = {
    flake: c => `<g stroke='${c}' stroke-width='2' stroke-linecap='round' fill='none'>${[0, 60, 120].map(r => `<path transform='rotate(${r})' d='M0-11V11M-3-9L0-6L3-9M-3 9L0 6L3 9'/>`).join('')}</g>`,
    dot: c => `<circle r='5' fill='${c}'/>`,
    tree: c => `<path d='M0-12L7-3H4L9 4H2V10H-2V4H-9L-4-3H-7z' fill='${c}'/>`,
    heart: c => `<path d='M0 10C-16-1-10-12-4-10Q-1-9 0-6Q1-9 4-10C10-12 16-1 0 10z' fill='${c}'/>`,
    star: c => `<path d='M0-11L3-4L11-3L5 2L7 10L0 6L-7 10L-5 2L-11-3L-3-4z' fill='${c}'/>`,
    conf: c => `<rect x='-4' y='-7' width='8' height='14' rx='1' fill='${c}'/>`,
    petal: c => `<path d='M0-10C8-4 7 6 0 10C-7 6-8-4 0-10z' fill='${c}'/>`,
    leaf: c => `<path d='M0-11C10-5 8 5 0 9C-8 5-10-5 0-11z' fill='${c}'/><path d='M0-6V12M0 1L4-2M0 4L-4 1' stroke='#0005' stroke-width='1.3' fill='none'/>`,
    flower: c => `${[0, 72, 144, 216, 288].map(r => `<ellipse transform='rotate(${r})' cy='-6' rx='4' ry='5.5' fill='${c}'/>`).join('')}<circle r='3' fill='#ffd54a'/>`,
    egg: c => `<path d='M0-11C6-11 9 0 8 5C6 12-6 12-8 5C-9 0-6-11 0-11z' fill='${c}'/><path d='M-8 2L-4-1L0 2L4-1L8 2' stroke='#fff' stroke-width='2.2' fill='none'/>`,
    pumpkin: c => `<path d='M-1-6Q0-12 4-11' stroke='#4c8a2b' stroke-width='2.5' fill='none'/><ellipse cy='2' rx='11' ry='8.5' fill='${c}'/><ellipse cy='2' rx='5' ry='8.5' fill='#fff2'/><path d='M-6 0L-3-3L-1 0zM6 0L3-3L1 0zM-6 4Q0 9 6 4L3 5L1 4L-1 5L-3 4z' fill='#2b1200'/>`,
    bat: c => `<path d='M0-3L2-6L3-3C6-7 10-6 12-4C9-3 9 1 8 3C6 1 4 2 3 4L0 7L-3 4C-4 2-6 1-8 3C-9 1-9-3-12-4C-10-6-6-7-3-3L-2-6z' fill='${c}'/>`,
    sock: c => `<path d='M-4-10H5V1L10 5Q11 10 6 10H-1Q-4 9-4 5z' fill='${c}'/><rect x='-6' y='-12' width='13' height='5' rx='2' fill='#fff'/>`,
    coal: c => `<path d='M-9 2L-5-7L3-9L9-2L7 7L-3 9z' fill='${c}'/><path d='M-5-7L-1-1L-9 2M-1-1L7 7' stroke='#fff3' stroke-width='1.4' fill='none'/>`,
    fish: c => `<path d='M-11 0Q-3-9 5-1L11-7V7L5 1Q-3 9-11 0z' fill='${c}'/><circle cx='-5' cy='-1' r='1.5' fill='#222'/>`,
    lantern: c => `<path d='M0-12V-8M0 7V13' stroke='#ffd166' stroke-width='2'/><ellipse rx='10' ry='8' fill='${c}'/><ellipse rx='4.5' ry='8' fill='none' stroke='#ffd166'/><path d='M-5-8H5M-5 8H5' stroke='#ffd166' stroke-width='2.5'/>`,
    sun: c => `<circle r='5.5' fill='${c}'/><g stroke='${c}' stroke-width='2.2' stroke-linecap='round'>${[0, 45, 90, 135].map(r => `<path transform='rotate(${r})' d='M0-11V-8.5M0 11V8.5'/>`).join('')}</g>`,
    bubble: c => `<circle r='9' fill='#fff2' stroke='${c}' stroke-width='1.8'/><path d='M-5-3Q-3-6 0-6' stroke='${c}' stroke-width='1.8' fill='none'/>`,
    ball: () => `<circle r='10' fill='#fff' stroke='#18181c' stroke-width='2'/><path d='M-9 0A9 9 0 0 1 9 0z' fill='#e3350d'/><path d='M-10 0H10' stroke='#18181c' stroke-width='2.2'/><circle r='3' fill='#fff' stroke='#18181c' stroke-width='2'/>`,
    bolt: c => `<path d='M3-12L-8 2H-1L-4 12L8-3H1z' fill='${c}'/>`,
    bulb: c => `<rect x='-3' y='-11' width='6' height='5' rx='1' fill='#333'/><path d='M0-7C7-5 6 5 0 11C-6 5-7-5 0-7z' fill='${c}'/><path d='M-2-2Q-3 1-1 4' stroke='#fffa' stroke-width='1.5' fill='none'/>`,
    flag: c => `<path d='M-10-10H10L0 11z' fill='${c}'/>`,
    burst: c => [...Array(12)].map((_, i) => `<g transform='rotate(${i * 30})'><path d='M0-4V-8' stroke='${c}' stroke-width='1' stroke-linecap='round'/><circle cy='-11' r='1' fill='${c}'/></g>`).join('')
  };
  const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const svg = (w, h, vb, inner) => `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='${vb}'>${inner}</svg>`;
  const one = (k, c) => uri(svg(48, 48, '-13 -13 26 26', S[k](c)));
  const HATS = {
    santa: `<path d='M6 34Q8 6 30 6Q44 8 46 22Q38 16 36 34z' fill='#e0202e'/><rect x='2' y='30' width='40' height='9' rx='4.5' fill='#fff'/><circle cx='46' cy='24' r='5' fill='#fff'/>`,
    witch: `<path d='M12 34L26 4L34 12L36 34z' fill='#8450c4'/><path d='M13 28H35L36 34H11z' fill='#ff9a1f'/><ellipse cx='24' cy='35' rx='23' ry='4' fill='#8450c4'/>`,
    party: `<path d='M8 38L24 6L40 38z' fill='#ef4179'/><path d='M14 26L32 22M10 34L37 31' stroke='#ffe066' stroke-width='4'/><circle cx='24' cy='6' r='5' fill='#5fe0ca'/>`,
    ears: `<g fill='#fff' stroke='#d9b8c8'><ellipse cx='15' cy='20' rx='7' ry='18' transform='rotate(-10 15 20)'/><ellipse cx='33' cy='20' rx='7' ry='18' transform='rotate(10 33 20)'/></g><g fill='#ffb3cf'><ellipse cx='15' cy='21' rx='3' ry='12' transform='rotate(-10 15 21)'/><ellipse cx='33' cy='21' rx='3' ry='12' transform='rotate(10 33 21)'/></g>`,
    pika: `<g transform='rotate(-14 13 38)'><ellipse cx='13' cy='21' rx='6' ry='17' fill='#ffd21f'/><path d='M8 12Q9 4 13 4Q17 4 18 12z' fill='#18181c'/></g><g transform='rotate(14 35 38)'><ellipse cx='35' cy='21' rx='6' ry='17' fill='#ffd21f'/><path d='M30 12Q31 4 35 4Q39 4 40 12z' fill='#18181c'/></g>`,
    leaf: `<path d='M24 38V24' stroke='#2f7a2f' stroke-width='4'/><path d='M24 26Q6 26 6 10Q24 10 24 26z' fill='#7ed957'/><path d='M24 26Q42 26 42 10Q24 10 24 26z' fill='#5cc23a'/>`
  };

  /* ---------- pezzi delle scene (base in 0,0, verso l'alto) ---------- */
  const P = {
    pine: (c, s) => `<path d='M-4 0V-12H4V0z' fill='#4a2e1c'/><path d='M0-92L20-60H11L28-34H17L36-10H-36L-17-34H-28L-11-60H-20z' fill='${c}'/>${s ? `<path d='M0-92L20-60Q10-66 4-60Q-4-68-10-60H-20zM-28-34Q-18-44-8-37Q2-46 12-37Q20-42 28-34L18-48H-18z' fill='#fff'/>` : ''}`,
    xmas: () => P.pine('#1f7a46') + `<path d='M-12-58Q2-50 13-60M-19-34Q2-24 22-36M-26-12Q4-6 28-14' stroke='#ffd54a' stroke-width='2.5' fill='none'/>` + [[-8, -50, '#ff5c5c'], [8, -42, '#3fc1ff'], [-14, -24, '#ffcb05'], [6, -20, '#ff7ab0'], [20, -15, '#ff5c5c'], [-24, -13, '#3fc1ff']].map(([x, y, c]) => `<circle cx='${x}' cy='${y}' r='4' fill='${c}'/>`).join('') + `<g transform='translate(0 -94)'>${S.star('#ffcb05')}</g>`,
    house: (c, r) => `<path d='M44-66V-84H56V-54z' fill='#6b3a2a'/><path d='M-52 0V-48H52V0z' fill='${c}'/><path d='M-64-44L0-92L64-44z' fill='${r}'/><path d='M-9 0V-28H9V0z' fill='#4a2414'/><path d='M-40-36H-20V-16H-40zM20-36H40V-16H20z' fill='#ffd97a'/><path d='M-30-36V-16M-40-26H-20M30-36V-16M20-26H40' stroke='#4a2414' stroke-width='2'/>`,
    snowman: () => `<circle cy='-17' r='18' fill='#fff'/><circle cy='-45' r='13' fill='#fff'/><path d='M-12-36H12V-31H-12zM4-33H10V-16H4z' fill='#e0202e'/><circle cx='-4' cy='-48' r='1.8'/><circle cx='4' cy='-48' r='1.8'/><path d='M0-45L12-42L0-41z' fill='#ff8a1f'/><path d='M-12-55H12V-59H8V-74H-8V-59H-12z' fill='#22222a'/>`,
    gift: (c, r) => `<path d='M-15 0V-22H15V0z' fill='${c}'/><path d='M-18-22H18V-29H-18zM-3-29H3V0H-3z' fill='${r}'/><path d='M0-29Q-14-42-12-30zM0-29Q14-42 12-30z' fill='none' stroke='${r}' stroke-width='3'/>`,
    city: (c, w, h) => `<path d='M-${w / 2} 0V-${h}H${w / 2}V0z' fill='${c}'/>` + [...Array(Math.floor(h / 18) * Math.floor(w / 14))].map((_, i) => { const n = Math.floor(w / 14); return (i * 7 + h) % 5 < 3 ? `<path d='M${-w / 2 + 5 + i % n * 14} ${-h + 7 + (i / n | 0) * 18}h6v8h-6z' fill='#ffd97a'/>` : '' }).join(''),
    tent: (a, b) => `<path d='M-70 0L-62-46L0-96L62-46L70 0z' fill='${a}'/><path d='M-44 0L-38-46L0-96L-14-46L-16 0zM16 0L14-46L0-96L38-46L44 0z' fill='${b}'/><path d='M-14 0Q-10-28 0-34Q10-28 14 0z' fill='#22102e'/><path d='M0-96V-114L18-107L0-101' fill='#ffcb05' stroke='#ffcb05' stroke-width='2'/>`,
    wheel: c => `<path d='M-26 0L0-62L26 0' stroke='${c}' stroke-width='5' fill='none'/><g transform='translate(0 -62)' stroke='${c}' stroke-width='3' fill='none'><circle r='46'/><path d='M-46 0H46M0-46V46M-33-33L33 33M-33 33L33-33'/></g>` + [0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => `<circle cx='${46 * Math.cos(a * Math.PI / 180)}' cy='${-62 + 46 * Math.sin(a * Math.PI / 180)}' r='8' fill='${['#ffcb05', '#ff5c8d', '#5fe07a', '#3fc1ff'][i % 4]}'/>`).join(''),
    dead: c => `<path d='M-7 0Q-2-30-5-50L-26-72M-5-46L14-72L10-92M8-66L30-80M-18-64L-34-62M0-28L20-44' stroke='${c}' stroke-width='6' fill='none' stroke-linecap='round'/>`,
    tomb: c => `<path d='M-17 0V-28Q-17-44 0-44Q17-44 17-28V0z' fill='${c}'/><path d='M0-34V-16M-7-28H7' stroke='#0006' stroke-width='3'/>`,
    manor: c => `<path d='M-60 0V-60H-44V-92L-30-116L-16-92V-60H20V-78L36-104L52-78V-60H60V0z' fill='${c}'/><path d='M-35-90h10v14h-10zM31-74h10v14h-10zM-48-44h12v16h-12zM-6-44h12v16h-12zM34-44h12v16h-12z' fill='#ffb52e'/><path d='M-9 0V-18Q0-28 9-18V0z' fill='#0f0617'/>`,
    palm: () => `<path d='M-4 0Q6-50-2-88L6-89Q16-48 8 0z' fill='#a8703c'/><g fill='#2f9e55'><path d='M2-90Q-30-112-50-78Q-24-92 2-88zM2-90Q34-114 54-80Q28-94 2-88zM2-90Q-14-128-46-116Q-18-110 2-88zM2-90Q20-128 50-114Q22-108 2-88z'/></g><circle cx='-3' cy='-84' r='5' fill='#6b3f1c'/><circle cx='8' cy='-83' r='5' fill='#6b3f1c'/>`,
    umbrella: (a, b) => `<path d='M0 0V-74' stroke='#eee' stroke-width='4'/><path d='M-46-46Q-40-84 0-86Q40-84 46-46z' fill='${a}'/><path d='M-18-46Q-16-80 0-86Q16-80 18-46z' fill='${b}'/>`,
    boat: () => `<path d='M-34-16H34L24 0H-24z' fill='#b3432b'/><path d='M0-16V-80' stroke='#eee' stroke-width='3'/><path d='M3-78L32-22H3zM-3-68L-24-22H-3z' fill='#fff'/>`,
    castle: () => `<path d='M-40 0V-40H-30V-32H-20V-40H-10V-56H10V-40H20V-32H30V-40H40V0z' fill='#d9a95e'/><path d='M-8 0V-14Q0-24 8-14V0z' fill='#8a5f28'/><path d='M0-56V-76L14-70L0-64' fill='#ff5c5c' stroke='#8a5f28' stroke-width='1.5'/>`,
    coral: c => `<path d='M0 0V-46M0-14L-18-34V-50M0-22L18-40V-60M-18-34L-28-42M18-46L28-54' stroke='${c}' stroke-width='9' fill='none' stroke-linecap='round'/>`,
    weed: c => `<path d='M0 0Q-14-22 0-42Q14-62 0-86M16 0Q6-18 16-34Q26-48 16-62' stroke='${c}' stroke-width='7' fill='none' stroke-linecap='round'/>`,
    pagoda: c => `<g fill='${c}'><path d='M-30 0V-26H30V0zM-22-38V-58H22V-38zM-14-70V-86H14V-70z'/></g><g fill='#ffd166'><path d='M-52-24Q-34-28-30-40H30Q34-28 52-24zM-42-56Q-26-60-22-72H22Q26-60 42-56zM-32-84Q-14-90 0-112Q14-90 32-84z'/></g><path d='M-8 0V-18H8V0z' fill='#2b0505'/>`,
    round: (c, d) => `<path d='M-5 0V-40H5V0z' fill='#7a4a28'/><circle cy='-62' r='28' fill='${c}'/><circle cx='-20' cy='-48' r='19' fill='${c}'/><circle cx='20' cy='-48' r='19' fill='${c}'/>${d ? [[-14, -58], [6, -74], [16, -50], [-2, -48], [-26, -44]].map(([x, y]) => `<circle cx='${x}' cy='${y}' r='4' fill='${d}'/>`).join('') : ''}`,
    bloom: c => `<path d='M0 0V-30M0-10Q12-22 16-14' stroke='#3f9a3a' stroke-width='4' fill='none'/><g transform='translate(0 -36)'>${S.flower(c)}</g>`,
    shroom: c => `<path d='M-6 0Q-3-12-6-20H6Q3-12 6 0z' fill='#f4e3c8'/><path d='M-20-18Q-18-42 0-42Q18-42 20-18z' fill='${c}'/><circle cx='-7' cy='-28' r='4' fill='#fff'/><circle cx='7' cy='-32' r='3.5' fill='#fff'/>`,
    center: () => `<path d='M-58 0V-44H58V0z' fill='#f4f4f6'/><path d='M-68-42L-52-76H52L68-42z' fill='#e3350d'/><circle cy='-58' r='14' fill='#fff' stroke='#18181c' stroke-width='3'/><path d='M-14-58H14' stroke='#18181c' stroke-width='3'/><path d='M-13 0V-28H13V0z' fill='#7cc8f0'/><path d='M-46-32H-24V-14H-46zM24-32H46V-14H24z' fill='#ffd97a'/>`,
    peak: c => `<path d='M-105 0L-34-82L-18-66L0-108L24-74L38-84L105 0z' fill='${c}'/><path d='M0-108L24-74L14-66L4-76L-8-64L-18-66zM-34-82L-18-66L-30-58L-40-64L-50-64z' fill='#fff'/>`,
    cactus: () => `<path d='M0 0V-66M0-24H-20V-46M0-34H20V-58' stroke='#2f8a4a' stroke-width='13' fill='none' stroke-linecap='round' stroke-linejoin='round'/><g transform='translate(0 -74) scale(.7)'>${S.flower('#ff7ab0')}</g>`,
    pyramid: () => `<path d='M-80 0L0-92L80 0z' fill='#e8b563'/><path d='M0-92L80 0H24z' fill='#c08a3c'/><path d='M-60-23H60M-40-46H40M-20-69H20' stroke='#0002' stroke-width='2.5'/>`,
    turbine: () => `<path d='M-3 0L-1.5-92H1.5L3 0z' fill='#fff'/><g fill='#fff' transform='translate(0 -92)'>${[10, 130, 250].map(r => `<path transform='rotate(${r})' d='M-3 0L0-42L4 0z'/>`).join('')}</g>`,
    sh: (k, c, s) => `<g transform='translate(0 ${-11 * s}) scale(${s})'>${S[k](c)}</g>`,
    moon: c => `<circle r='30' fill='${c}'/><circle cx='-9' cy='-7' r='6' fill='#0001'/><circle cx='10' cy='8' r='8' fill='#0001'/>`,
    sun: c => `<circle r='46' fill='${c}' opacity='.25'/><circle r='32' fill='${c}'/>`,
    up: (k, c, s) => `<g transform='scale(${s})'>${S[k](c)}</g>`
  };
  // sfondi: ogni tema ha il suo disegno, non solo il colore
  const tile = (w, h, inner) => uri(svg(w, h, `0 0 ${w} ${h}`, inner));
  const icons = (a, b, z = 104) => tile(z, z, `<g opacity='.13'><g transform='translate(${z / 4} ${z / 4}) scale(1.35)'>${S[a]('#fff')}</g><g transform='translate(${z * .75} ${z * .75}) scale(1.35) rotate(25)'>${S[b]('#fff')}</g></g>`);
  // ragnatela d'angolo: parte sempre da due bordi (sinistra o destra)
  const WEB = (left, o) => tile(150, 150, `<g ${left ? '' : "transform='translate(150 0) scale(-1 1)'"} stroke='#fff' stroke-opacity='${o}' fill='none' stroke-width='1.6'><path d='M0 0L139 57M0 0L106 106M0 0L57 139'/>${[45, 85, 125].map(r => `<path d='M${r} 0Q${r * .8} ${r * .25} ${r * .92} ${r * .38}Q${r * .68} ${r * .5} ${r * .71} ${r * .71}Q${r * .5} ${r * .68} ${r * .38} ${r * .92}Q${r * .25} ${r * .8} 0 ${r}'/>`).join('')}</g>`);
  const BG = {
    balls: () => tile(96, 96, `<g fill='none' stroke='#fff' stroke-opacity='.09' stroke-width='3'><circle cx='24' cy='24' r='16'/><path d='M8 24h32'/><circle cx='24' cy='24' r='5'/><circle cx='72' cy='72' r='16'/><path d='M56 72h32'/><circle cx='72' cy='72' r='5'/></g>`),
    plaid: () => 'repeating-linear-gradient(0deg,#0002 0 26px,#0000 26px 78px),repeating-linear-gradient(90deg,#0002 0 26px,#0000 26px 78px),repeating-linear-gradient(90deg,#ffffff14 0 3px,#0000 3px 78px),repeating-linear-gradient(0deg,#ffffff14 0 3px,#0000 3px 78px)',
    sky: () => tile(320, 320, [...Array(46)].map((_, i) => `<circle cx='${(i * 197) % 320}' cy='${(i * 83 + i * i * 7) % 320}' r='${.8 + i % 4 * .5}' fill='#fff' opacity='${.25 + i % 3 * .2}'/>`).join('')),
    quilt: () => 'repeating-conic-gradient(#ffffff0d 0 25%,#0000 0 50%) 0 0/88px 88px,' + icons('star', 'star', 176),
    hearts: () => tile(140, 120, `<g fill-opacity='.13'><g transform='translate(35 34) scale(2.4) rotate(-12)'>${S.heart('#fff')}</g><g transform='translate(105 30) rotate(14)'>${S.heart('#fff')}</g><g transform='translate(104 88) scale(2) rotate(10)'>${S.heart('#fff')}</g><g transform='translate(30 94) scale(.8)'>${S.heart('#fff')}</g></g>`),
    harlequin: () => tile(72, 112, `<path d='M36 0L72 56L36 112L0 56z' fill='#fff' opacity='.09'/><circle r='4' fill='#ffcb05' opacity='.5'/><circle cx='72' r='4' fill='#ffcb05' opacity='.5'/><circle cy='112' r='4' fill='#ffcb05' opacity='.5'/><circle cx='72' cy='112' r='4' fill='#ffcb05' opacity='.5'/>`),
    dots: () => 'radial-gradient(#ffffff1f 0 11px,#0000 12px) 0 0/72px 72px,radial-gradient(#ffe6802b 0 6px,#0000 7px) 36px 36px/72px 72px',
    web: () => `${WEB(1, .3)} 0 0/250px no-repeat,${WEB(0, .3)} 100% 0/250px no-repeat,` + icons('bat', 'pumpkin', 150),
    burst: () => 'repeating-conic-gradient(from 0deg at 50% 260px,#ffffff12 0 7.5deg,#0000 7.5deg 15deg)',
    waves: () => tile(120, 40, `<path d='M0 20Q30 2 60 20T120 20' stroke='#fff' stroke-opacity='.13' stroke-width='5' fill='none'/>`),
    stripes: () => 'repeating-linear-gradient(90deg,#ffffff14 0 60px,#0000 60px 120px)',
    scales: () => tile(80, 40, `<g fill='none' stroke='#ffd166' stroke-opacity='.17' stroke-width='2.5'>${[[0, 40], [80, 40], [40, 20], [0, 0], [80, 0], [40, 60]].map(([x, y]) => [38, 26, 14].map(r => `<circle cx='${x}' cy='${y}' r='${r}'/>`).join('')).join('')}</g>`),
    leaves: () => icons('leaf', 'leaf', 120), flowers: () => icons('flower', 'petal', 120), flakes: () => icons('flake', 'dot', 120)
  };

  /* ---------- temi ---------- */
  // h/h2 = colori [chiaro, scuro] · bg = sfondo · fall/move = decorazioni che si muovono · gar = festone · pics = coppie nella home, a rotazione
  // gr = terreno, gt = testo sul terreno (se chiaro) · hill = colline · sc = scena [pezzo, x, scala, ...colori] · up = cose in cielo [.., x, y, ..]
  // mon = Pokémon sulle 8 schede (il 4º è la sagoma) · walk = quello che passeggia
  const W4 = ['#ffcb05', '#ff5c8d', '#5fe07a', '#3fc1ff'];
  const T = {
    natale: { ic: '🎄', it: 'Buon Natale!', en: 'Merry Christmas!', ti: 'Chi si nasconde sotto l’albero?', te: 'Who’s hiding under the tree?', h: ['#b3162b', '#4d0a14'], h2: ['#0f5a34', '#08301c'], bg: 'plaid', fall: [['flake', ['#fff']], ['dot', ['#fff']]], gar: ['bulb', ['#ffcb05', '#3fc1ff', '#5fe07a', '#ff7ab0']], hat: 'santa', snow: 1, pics: [[225, 234]], gr: '#f2f7fd', gt: 1, hill: '#c9dcf0', sc: [['pine', 60, 1, '#1b5c39', 1], ['house', 200, .95, '#a3542f', '#fff'], ['pine', 330, .8, '#1b5c39', 1], ['pine', 700, .9, '#1b5c39', 1], ['snowman', 800, 1], ['xmas', 1010, 1.25], ['gift', 940, 1, '#3f7fd9', '#ffcb05'], ['gift', 1085, .9, '#2f9e55', '#ff5c5c'], ['house', 1300, 1, '#a3542f', '#fff'], ['pine', 1430, 1.1, '#1b5c39', 1], ['pine', 1530, .8, '#1b5c39', 1]], mon: [872, 613, 393, 234, 363, 220, 361, 459], walk: '585-winter' },
    capodanno: { ic: '🎆', it: 'Buon anno!', en: 'Happy New Year!', ti: 'Anno nuovo, sfide nuove!', te: 'New year, new challenges!', h: ['#1c2463', '#10153d'], h2: ['#10153f', '#090c26'], bg: 'sky', fall: [['burst', ['#ffd54a', '#ff7ab0', '#5fe0ca', '#9cc8ff']]], move: 'burst', gar: ['star', ['#ffd54a', '#fff']], hat: 'party', pics: [[385, 494]], gr: '#0a0e2c', hill: '#151b4d', sc: [[60, 70, 90], [140, 56, 130], [215, 70, 70], [300, 60, 110], [380, 80, 60], [600, 70, 80], [690, 56, 125], [770, 80, 74], [870, 60, 140], [960, 76, 84], [1050, 56, 118], [1130, 80, 66], [1230, 60, 134], [1310, 72, 90], [1400, 56, 112], [1490, 84, 72], [1570, 56, 124]].map(([x, w, h], i) => ['city', x, 1, i % 2 ? '#222a6b' : '#2b3480', w, h]), up: [['moon', 1480, 40, '#fff3c4']], mon: [311, 312, 81, 494, 441, 120, 100, 172], walk: 239 },
    epifania: { ic: '🧹', it: 'Buona Epifania!', en: 'Happy Epiphany!', ti: 'Dolci o carbone? Dipende da te!', te: 'Sweets or coal? It’s up to you!', h: ['#4a2a6b', '#26143a'], h2: ['#33194d', '#180b26'], bg: 'quilt', fall: [['coal', ['#17131c']], ['star', ['#ffd54a']], ['heart', ['#ff7a7a']]], gar: ['sock', ['#e0202e', '#2f9e55', '#ff9a1f']], hat: 'witch', pics: [[429, 837]], gr: '#1c0f2b', hill: '#3a2155', sc: [['house', 130, .9, '#5a3a78', '#2a1740'], ['house', 280, .75, '#6b4488', '#2a1740'], ['sh', 720, 2, 'coal', '#0e0a14'], ['sh', 765, 1.4, 'coal', '#0e0a14'], ['house', 900, 1, '#5a3a78', '#2a1740'], ['sh', 1010, 2.6, 'sock', '#e0202e'], ['house', 1180, .85, '#6b4488', '#2a1740'], ['sh', 1290, 2.2, 'sock', '#2f9e55'], ['house', 1430, 1.05, '#5a3a78', '#2a1740']], up: [['moon', 1090, 34, '#ffe9a8'], ['up', 1120, 36, 'bat', '#2a1740', 2]], mon: [198, 353, 838, 430, 355, 324, 92, 607], walk: 200 },
    valentino: { ic: '💘', it: 'Buon San Valentino!', en: 'Happy Valentine’s Day!', ti: 'Trova il Pokémon del tuo cuore', te: 'Find the Pokémon of your heart', h: ['#c2245f', '#5c0f2c'], h2: ['#8f1644', '#3d081c'], acc: '#ffc2d9', bg: 'hearts', fall: [['heart', ['#ff9dc0', '#fff', '#ff5c8d']]], move: 'rise', gar: ['heart', ['#ff9dc0', '#fff', '#ff5c8d']], pics: [[594, 370]], gr: '#7d1240', hill: '#a32a5c', sc: [['round', 90, 1, '#ff8fb6', '#ff3b77'], ['bloom', 190, 1, '#ff5c8d'], ['bloom', 230, .8, '#fff'], ['round', 330, .75, '#ff8fb6', '#ff3b77'], ['bloom', 700, 1, '#ff9dc0'], ['bloom', 742, .8, '#fff'], ['round', 860, 1.1, '#ff8fb6', '#ff3b77'], ['sh', 985, 3.6, 'heart', '#ff5c8d'], ['bloom', 1060, 1, '#fff'], ['bloom', 1100, .8, '#ff5c8d'], ['round', 1240, .9, '#ff8fb6', '#ff3b77'], ['bloom', 1340, 1.1, '#ff9dc0'], ['round', 1480, 1.2, '#ff8fb6', '#ff3b77']], mon: [39, 35, 183, 282, 222, 440, 311, 700], walk: 113 },
    carnevale: { ic: '🎭', it: 'Buon Carnevale!', en: 'Happy Carnival!', ti: 'Chi c’è dietro la maschera?', te: 'Who’s behind the mask?', h: ['#7a2aa8', '#38124f'], h2: ['#14608f', '#0a3049'], bg: 'harlequin', fall: [['conf', [...W4, '#ff9a1f']]], gar: ['flag', W4], hat: 'party', pics: [[122, 741]], gr: '#2b0e3e', hill: '#5a2280', sc: [['tent', 130, .95, '#fff', '#e0202e'], ['tent', 320, .7, '#fff', '#3f7fd9'], ['wheel', 760, 1.1, '#fff'], ['tent', 930, 1.1, '#fff', '#e0202e'], ['tent', 1110, .75, '#fff', '#2f9e55'], ['wheel', 1290, 1.2, '#fff'], ['tent', 1470, 1, '#fff', '#3f7fd9']], mon: [648, 439, 352, 302, 441, 778, 479, 702], walk: 327 },
    pasqua: { ic: '🐣', it: 'Buona Pasqua!', en: 'Happy Easter!', ti: 'Caccia alle uova… e ai Pokémon', te: 'Hunt for eggs… and Pokémon', h: ['#2f7d5b', '#143a2a'], h2: ['#7a4fa0', '#3a2450'], acc: '#ffe680', bg: 'dots', fall: [['egg', ['#ff9dc0', '#8fd3ff', '#ffd54a', '#c3a1f0']], ['petal', ['#ffd1e3']]], gar: ['egg', ['#ff9dc0', '#8fd3ff', '#ffd54a', '#c3a1f0']], hat: 'ears', pics: [[428, 175], [428, 102]], gr: '#256b3c', hill: '#4c9a58', sc: [['round', 80, 1, '#ffb3cf', '#fff'], ['sh', 190, 2, 'egg', '#ff9dc0'], ['bloom', 240, .8, '#fff'], ['sh', 330, 1.6, 'egg', '#8fd3ff'], ['sh', 700, 1.8, 'egg', '#ffd54a'], ['bloom', 750, .9, '#ffd1e3'], ['round', 850, 1.1, '#ffb3cf', '#fff'], ['sh', 950, 2.6, 'egg', '#c3a1f0'], ['sh', 1010, 1.8, 'egg', '#ff9dc0'], ['bloom', 1080, 1, '#fff'], ['bloom', 1115, .8, '#ffd54a'], ['sh', 1220, 2.2, 'egg', '#8fd3ff'], ['round', 1360, 1.2, '#ffb3cf', '#fff'], ['sh', 1470, 2.4, 'egg', '#ffd54a'], ['bloom', 1540, 1, '#ffd1e3']], mon: [298, 113, 440, 813, 176, 102, 659, 406], walk: 175 },
    halloween: { ic: '🎃', it: 'Buon Halloween!', en: 'Happy Halloween!', ti: 'Dolcetto o Pokétto?', te: 'Trick or Pokémon?', h: ['#3a1a55', '#1d0c2c'], h2: ['#1f0d30', '#0f0617'], acc: '#ff9a1f', bg: 'web', fall: [['bat', ['#0c0414', '#0c0414', '#7b45a8']]], move: 'fly', gar: ['pumpkin', ['#ff8a1f']], hat: 'witch', fog: 1, pics: [[94, 710], [94, 778]], gr: '#12071c', hill: '#2f1547', sc: [['dead', 80, 1.1, '#12071c'], ['tomb', 180, 1, '#6a5a7d'], ['tomb', 230, .8, '#57486a'], ['sh', 320, 2, 'pumpkin', '#ff8a1f'], ['tomb', 690, 1, '#6a5a7d'], ['sh', 750, 2, 'pumpkin', '#ff8a1f'], ['manor', 890, 1.15, '#12071c'], ['tomb', 1000, .9, '#57486a'], ['sh', 1070, 2.6, 'pumpkin', '#ff8a1f'], ['dead', 1200, 1.2, '#12071c'], ['tomb', 1290, 1, '#6a5a7d'], ['tomb', 1335, .8, '#57486a'], ['sh', 1420, 1.8, 'pumpkin', '#ff8a1f'], ['dead', 1530, 1, '#12071c']], up: [['moon', 1180, 42, '#ffd98a']], mon: [200, 353, 778, 94, 198, 607, 425, 562], walk: 104 },
    pokemonday: { ic: '⚡', it: 'Buon Pokémon Day!', en: 'Happy Pokémon Day!', ti: 'Oggi è la festa dei Pokémon!', te: 'It’s Pokémon’s birthday!', h: ['#1d4fb8', '#10295f'], h2: ['#c4281c', '#5e120c'], bg: 'burst', fall: [['ball', ['']], ['bolt', ['#ffcb05']], ['conf', ['#ffcb05', '#ff5c5c', '#fff', '#5fe07a']]], gar: ['ball', ['']], hat: 'pika', pics: [[25, 133]], gr: '#1f6b34', hill: '#3a9450', sc: [['round', 70, 1, '#2f8a45'], ['center', 210, .95], ['round', 340, .85, '#2f8a45'], ['sh', 710, 2, 'ball', ''], ['round', 800, 1, '#2f8a45'], ['center', 950, 1.1], ['sh', 1070, 2.4, 'ball', ''], ['round', 1160, 1.1, '#2f8a45'], ['gift', 1250, 1.2, '#e3350d', '#ffcb05'], ['gift', 1295, .9, '#1d4fb8', '#fff'], ['house', 1420, 1, '#f1dfb5', '#3f7fd9'], ['round', 1540, 1, '#2f8a45']], mon: [1, 4, 7, 133, 39, 151, 152, 155], walk: 52 },
    aprile: { ic: '🐟', it: 'Pesce d’aprile!', en: 'April Fools!', ti: 'Oggi vince Magikarp. Forse.', te: 'Magikarp wins today. Maybe.', h: ['#0f7c95', '#083e4b'], h2: ['#c23e1a', '#5c1d0c'], bg: 'waves', fall: [['magikarp', ['']], ['bubble', ['#fff']]], gar: ['fish', ['#ff8a4c', '#ffd54a', '#fff']], pics: [[132, 129]], gr: '#8a6a34', hill: '#0a5a6c', sc: [['weed', 60, 1, '#2f9e6a'], ['coral', 150, 1, '#ff7a8a'], ['weed', 260, .8, '#2f9e6a'], ['castle', 340, .8], ['coral', 700, 1.1, '#ffb347'], ['weed', 770, 1.2, '#2f9e6a'], ['castle', 890, 1.2], ['weed', 990, 1, '#2f9e6a'], ['coral', 1080, 1.3, '#ff7a8a'], ['weed', 1190, 1.3, '#2f9e6a'], ['coral', 1290, .9, '#c78bff'], ['castle', 1400, .9], ['weed', 1510, 1.1, '#2f9e6a']], up: [['up', 830, 50, 'fish', '#ff8a4c', 1.6], ['up', 1220, 36, 'fish', '#ffd54a', 1.3], ['up', 1340, 66, 'fish', '#fff', 1.2]], mon: [79, 132, 339, 202, 129, 108, 194, 325], walk: 54 },
    terra: { ic: '🌍', it: 'Buona Giornata della Terra!', en: 'Happy Earth Day!', ti: 'Un mondo pieno di Pokémon', te: 'A world full of Pokémon', h: ['#2a7534', '#123a19'], h2: ['#1a5424', '#0a260f'], bg: 'leaves', fall: [['leaf', ['#8fe36b', '#5cc23a', '#c9f08a']]], gar: ['leaf', ['#8fe36b', '#5cc23a']], hat: 'leaf', pics: [[251, 492]], gr: '#15491f', hill: '#3b8a3f', sc: [['round', 70, 1.1, '#6cc04a'], ['turbine', 170, 1], ['pine', 270, .9, '#2f8a45'], ['shroom', 350, .8, '#e0502e'], ['turbine', 720, 1.1], ['round', 810, 1.1, '#6cc04a'], ['pine', 900, 1.1, '#2f8a45'], ['bloom', 970, 1, '#fff'], ['turbine', 1050, 1.3], ['shroom', 1120, 1.1, '#e0502e'], ['round', 1220, 1.3, '#6cc04a'], ['pine', 1330, 1, '#2f8a45'], ['turbine', 1420, 1], ['round', 1520, 1, '#6cc04a']], mon: [43, 191, 273, 3, 420, 285, 315, 546], walk: 387 },
    ferragosto: { ic: '🏖️', it: 'Buon Ferragosto!', en: 'Happy summer holidays!', ti: 'Tutti al mare con i Pokémon!', te: 'Off to the beach with Pokémon!', h: ['#0b76a8', '#063c57'], h2: ['#07567c', '#04293c'], bg: 'stripes', fall: [['bubble', ['#fff', '#bfeeff']]], move: 'rise', gar: ['flag', ['#ffcb05', '#fff', '#ff7a5c', '#5fe0ca']], pics: [[131, 10114]], pc: '#pic2{width:62%!important;max-width:310px!important;margin-left:-20%!important}#pic1{width:46%}', gr: '#f0d596', gt: 1, hill: '#1aa0c4', sc: [['palm', 70, 1.1], ['umbrella', 190, .9, '#ff5c5c', '#fff'], ['castle', 320, .8], ['boat', 700, .8], ['umbrella', 800, 1, '#ffcb05', '#fff'], ['castle', 910, 1], ['boat', 1040, 1], ['umbrella', 1180, 1.1, '#ff5c5c', '#fff'], ['palm', 1320, 1.2], ['castle', 1420, .8], ['palm', 1530, 1]], up: [['sun', 1230, 40, '#ffe066']], mon: [278, 120, 222, 9, 363, 79, 116, 72], walk: 98 },
    lunare: { ic: '🏮', it: 'Buon Capodanno lunare!', en: 'Happy Lunar New Year!', ti: 'Che il drago ti porti fortuna', te: 'May the dragon bring you luck', h: ['#b01717', '#4f0808'], h2: ['#7d0c0c', '#330404'], acc: '#ffd166', bg: 'scales', fall: [['lantern', ['#ff3b2f']], ['petal', ['#ffd1dc', '#ffd166']]], move: 'rise', gar: ['lantern', ['#ff3b2f']], pics: [[384, 0]], gr: '#3d0606', hill: '#7a1010', sc: [['pagoda', 110, .9, '#c22a1c'], ['round', 230, .9, '#ff9db8', '#fff'], ['pagoda', 340, .65, '#c22a1c'], ['round', 710, 1, '#ff9db8', '#fff'], ['pagoda', 850, 1.2, '#c22a1c'], ['round', 980, .8, '#ff9db8', '#fff'], ['pagoda', 1110, .8, '#c22a1c'], ['round', 1230, 1.1, '#ff9db8', '#fff'], ['pagoda', 1390, 1.1, '#c22a1c'], ['round', 1520, .9, '#ff9db8', '#fff']], up: [['moon', 1290, 38, '#ffe9a8']], mon: [37, 77, 179, 130, 390, 255, 52, 209], walk: 147 },
    primavera: { ic: '🌸', it: 'Oggi inizia la primavera!', en: 'Spring starts today!', ti: 'Sbocciano nuove sfide', te: 'New challenges in bloom', h: ['#b03a72', '#4d1731'], h2: ['#84264f', '#330d20'], bg: 'flowers', fall: [['petal', ['#ffd1e3', '#ffb0cf', '#fff']]], gar: ['flower', ['#ff9dc0', '#fff', '#ffd1e3']], hat: 'leaf', pics: [[586, 549]], gr: '#2f6b35', hill: '#5aa04f', sc: [['round', 90, 1.2, '#ff9dc0', '#fff'], ['bloom', 200, 1, '#fff'], ['bloom', 235, .8, '#ffd54a'], ['round', 330, .8, '#ff9dc0', '#fff'], ['bloom', 700, 1, '#ff5c8d'], ['round', 810, 1.2, '#ff9dc0', '#fff'], ['bloom', 920, 1.1, '#fff'], ['bloom', 955, .8, '#c78bff'], ['house', 1070, .9, '#f4e3c8', '#c2546a'], ['round', 1210, 1.3, '#ff9dc0', '#fff'], ['bloom', 1310, 1, '#ffd54a'], ['bloom', 1345, 1.2, '#ff5c8d'], ['round', 1470, 1, '#ff9dc0', '#fff']], mon: [420, 315, 12, 492, 415, 191, 43, 546], walk: 187 },
    estate: { ic: '☀️', it: 'Oggi inizia l’estate!', en: 'Summer starts today!', ti: 'Il sole splende, le sfide pure', te: 'Sunny days, sunny challenges', h: ['#b35a00', '#542a00'], h2: ['#0a5660', '#042a30'], bg: 'burst', fall: [['sun', ['#ffe066']], ['petal', ['#ffd54a', '#fff']]], move: 'rise', gar: ['sun', ['#ffe066', '#ffb52e']], pics: [[770, 279]], gr: '#3f7a2a', hill: '#c9a02e', sc: [['bloom', 60, 1.6, '#ffcb05'], ['bloom', 105, 1.3, '#ffcb05'], ['round', 220, 1, '#6cc04a'], ['bloom', 330, 1.5, '#ffcb05'], ['bloom', 700, 1.8, '#ffcb05'], ['bloom', 750, 1.4, '#ffcb05'], ['round', 860, 1.2, '#6cc04a'], ['house', 1000, .9, '#fff', '#c2542e'], ['bloom', 1110, 1.9, '#ffcb05'], ['bloom', 1160, 1.5, '#ffcb05'], ['bloom', 1205, 1.8, '#ffcb05'], ['round', 1330, 1.2, '#6cc04a'], ['bloom', 1440, 1.7, '#ffcb05'], ['bloom', 1490, 1.4, '#ffcb05'], ['bloom', 1540, 1.8, '#ffcb05']], up: [['sun', 1250, 44, '#ffe066']], mon: [270, 192, 194, 330, 313, 324, 165, 166], walk: 7 },
    autunno: { ic: '🍂', it: 'Oggi inizia l’autunno!', en: 'Autumn starts today!', ti: 'Cadono le foglie, spuntano i Pokémon', te: 'Leaves fall, Pokémon pop up', h: ['#a84a12', '#4a1f07'], h2: ['#7a330a', '#301304'], bg: 'leaves', fall: [['leaf', ['#ffb347', '#ff7a3c', '#e8c04a', '#c9502a']]], gar: ['leaf', ['#ffb347', '#ff7a3c', '#e8c04a']], pics: [[724, 275]], gr: '#4f260d', hill: '#8f4f1c', sc: [['round', 80, 1.2, '#e8862e'], ['shroom', 180, 1, '#c9402a'], ['round', 290, .9, '#e8c04a'], ['shroom', 700, .9, '#c9402a'], ['round', 800, 1.2, '#d9542a'], ['shroom', 890, 1.2, '#a8622e'], ['house', 1020, .95, '#c98f58', '#6b2f16'], ['round', 1150, 1.1, '#e8c04a'], ['sh', 1240, 2, 'pumpkin', '#ff8a1f'], ['round', 1350, 1.3, '#e8862e'], ['shroom', 1440, 1, '#c9402a'], ['round', 1530, 1, '#d9542a']], mon: [273, 285, 590, 275, 163, 216, 710, 234], walk: 161 },
    inverno: { ic: '❄️', it: 'Oggi inizia l’inverno!', en: 'Winter starts today!', ti: 'Fuori fa freddo: resta a giocare', te: 'It’s cold outside: stay and play', h: ['#2f62a3', '#15305a'], h2: ['#214878', '#0c1f3b'], bg: 'flakes', fall: [['flake', ['#fff']], ['dot', ['#fff']]], gar: ['flake', ['#fff', '#bfe3ff']], snow: 1, pics: [[471, 10104]], gr: '#eaf4ff', gt: 1, hill: '#9cc0e6', sc: [['pine', 60, 1.1, '#2b5f86', 1], ['pine', 140, .8, '#2b5f86', 1], ['snowman', 240, 1], ['pine', 340, 1, '#2b5f86', 1], ['pine', 700, 1, '#2b5f86', 1], ['pine', 780, 1.3, '#2b5f86', 1], ['snowman', 890, 1.2], ['pine', 990, .9, '#2b5f86', 1], ['house', 1120, .9, '#5a7fa8', '#fff'], ['pine', 1240, 1.3, '#2b5f86', 1], ['snowman', 1340, .9], ['pine', 1430, 1.1, '#2b5f86', 1], ['pine', 1520, 1.4, '#2b5f86', 1]], up: [['moon', 1060, 34, '#fff']], mon: [361, 459, 582, 471, 86, 613, 225, 363], walk: 220 }
  };

  /* ---------- giorni normali: un paesaggio e 11 Pokémon diversi ogni giorno, uguali per tutti ---------- */
  const LANDS = [
    { it: 'Oggi in città', en: 'Today in the city', ic: '🏙️', h: ['#d2391a', '#6e1607'], h2: ['#a82a0c', '#4a0f05'], bg: 'balls', fall: [['petal', ['#fff', '#ffd9c2']]], gr: '#2c6b38', hill: '#4c9a58', sc: [['round', 60, 1, '#6cc04a'], ['house', 180, .9, '#f1dfb5', '#3f7fd9'], ['round', 320, .8, '#6cc04a'], ['house', 720, .9, '#f7e9cf', '#c2542e'], ['round', 820, 1, '#6cc04a'], ['center', 950, 1.1], ['round', 1080, 1.1, '#6cc04a'], ['house', 1200, 1, '#f1dfb5', '#3f7fd9'], ['bloom', 1290, 1, '#ffd54a'], ['bloom', 1325, .8, '#fff'], ['house', 1430, .9, '#f7e9cf', '#2f9e55'], ['round', 1540, 1.1, '#6cc04a']], up: [['sun', 1130, 36, '#ffe066']] },
    { it: 'Oggi nel bosco', en: 'Today in the woods', ic: '🌲', h: ['#2f7a45', '#143a20'], h2: ['#1f5a31', '#0b2413'], bg: 'leaves', fall: [['leaf', ['#8fe36b', '#c9f08a']], ['dot', ['#fff6b0']]], gr: '#17421f', hill: '#38793a', sc: [['pine', 60, 1.2, '#1f6b3a'], ['shroom', 140, 1, '#e0502e'], ['pine', 240, 1, '#2f8a45'], ['round', 340, .9, '#5cae46'], ['pine', 700, 1.1, '#1f6b3a'], ['round', 790, 1, '#5cae46'], ['shroom', 870, 1.2, '#e0502e'], ['pine', 950, 1.3, '#2f8a45'], ['bloom', 1030, 1, '#fff'], ['pine', 1110, 1, '#1f6b3a'], ['shroom', 1190, .9, '#c78b3a'], ['round', 1280, 1.2, '#5cae46'], ['pine', 1390, 1.3, '#1f6b3a'], ['pine', 1470, 1, '#2f8a45'], ['round', 1560, 1, '#5cae46']] },
    { it: 'Oggi al mare', en: 'Today at the sea', ic: '🌊', h: ['#1273b5', '#0a3b60'], h2: ['#0c5488', '#062a47'], bg: 'waves', fall: [['bubble', ['#fff', '#bfeeff']]], move: 'rise', gr: '#ecd08f', gt: 1, hill: '#2aa9cc', sc: [['palm', 80, 1], ['boat', 230, .8], ['castle', 340, .7], ['boat', 720, 1], ['palm', 840, 1.1], ['coral', 930, .7, '#ff7a8a'], ['boat', 1050, .8], ['castle', 1170, .9], ['palm', 1300, 1.2], ['boat', 1430, 1], ['palm', 1540, .9]], up: [['sun', 1210, 40, '#ffe066']] },
    { it: 'Oggi in montagna', en: 'Today in the mountains', ic: '⛰️', h: ['#5a63a8', '#262b52'], h2: ['#434a85', '#181c3a'], bg: 'dots', fall: [['dot', ['#fff']], ['petal', ['#cfe3ff']]], gr: '#3d5a49', hill: '#7f8fb5', sc: [['peak', 140, 1, '#6a7598'], ['peak', 300, .8, '#7d89ad'], ['peak', 760, 1, '#6a7598'], ['peak', 900, 1.25, '#7d89ad'], ['peak', 1080, .9, '#6a7598'], ['peak', 1250, 1.3, '#7d89ad'], ['peak', 1440, 1.05, '#6a7598'], ['pine', 60, .8, '#2f6b4a'], ['pine', 350, .8, '#2f6b4a'], ['pine', 700, .8, '#2f6b4a'], ['pine', 830, .7, '#2f6b4a'], ['house', 1000, .6, '#a3673f', '#5a2f1a'], ['pine', 1140, .9, '#2f6b4a'], ['pine', 1190, .7, '#2f6b4a'], ['pine', 1360, .9, '#2f6b4a'], ['pine', 1530, 1, '#2f6b4a']] },
    { it: 'Oggi sotto le stelle', en: 'Today under the stars', ic: '🌙', h: ['#2a2f7a', '#12153d'], h2: ['#1d2159', '#0b0d29'], bg: 'sky', fall: [['star', ['#ffe89a', '#fff']], ['dot', ['#fff6b0']]], gr: '#10183a', hill: '#262f6b', sc: [['pine', 70, 1, '#1a2a55'], ['house', 190, .9, '#3a427f', '#171c45'], ['pine', 310, .8, '#1a2a55'], ['house', 720, .8, '#3a427f', '#171c45'], ['pine', 820, 1.1, '#1a2a55'], ['house', 940, 1, '#454e93', '#171c45'], ['round', 1060, 1, '#22356b'], ['pine', 1150, 1.2, '#1a2a55'], ['house', 1290, .9, '#3a427f', '#171c45'], ['pine', 1410, 1, '#1a2a55'], ['round', 1510, 1.1, '#22356b']], up: [['moon', 1110, 38, '#fff3c4']] },
    { it: 'Oggi nel deserto', en: 'Today in the desert', ic: '🌵', h: ['#b8591a', '#5a270a'], h2: ['#8a3f0f', '#3b1806'], bg: 'stripes', fall: [['dot', ['#ffe2a8']], ['petal', ['#ffcf8a']]], gr: '#7a4a1c', hill: '#d99a4a', sc: [['cactus', 80, 1.1], ['sh', 170, 1.6, 'coal', '#8a5a34'], ['cactus', 320, .8], ['cactus', 700, 1], ['pyramid', 850, 1.1], ['pyramid', 980, .7], ['cactus', 1090, 1.2], ['sh', 1170, 2, 'coal', '#8a5a34'], ['palm', 1270, 1], ['pyramid', 1410, 1.2], ['cactus', 1540, 1.1]], up: [['sun', 1180, 40, '#ffe9a0']] }
  ];
  const NAMES = 'Bulbasaur,Ivysaur,Venusaur,Charmander,Charmeleon,Charizard,Squirtle,Wartortle,Blastoise,Caterpie,Metapod,Butterfree,Weedle,Kakuna,Beedrill,Pidgey,Pidgeotto,Pidgeot,Rattata,Raticate,Spearow,Fearow,Ekans,Arbok,Pikachu,Raichu,Sandshrew,Sandslash,Nidoran♀,Nidorina,Nidoqueen,Nidoran♂,Nidorino,Nidoking,Clefairy,Clefable,Vulpix,Ninetales,Jigglypuff,Wigglytuff,Zubat,Golbat,Oddish,Gloom,Vileplume,Paras,Parasect,Venonat,Venomoth,Diglett,Dugtrio,Meowth,Persian,Psyduck,Golduck,Mankey,Primeape,Growlithe,Arcanine,Poliwag,Poliwhirl,Poliwrath,Abra,Kadabra,Alakazam,Machop,Machoke,Machamp,Bellsprout,Weepinbell,Victreebel,Tentacool,Tentacruel,Geodude,Graveler,Golem,Ponyta,Rapidash,Slowpoke,Slowbro,Magnemite,Magneton,Farfetch’d,Doduo,Dodrio,Seel,Dewgong,Grimer,Muk,Shellder,Cloyster,Gastly,Haunter,Gengar,Onix,Drowzee,Hypno,Krabby,Kingler,Voltorb,Electrode,Exeggcute,Exeggutor,Cubone,Marowak,Hitmonlee,Hitmonchan,Lickitung,Koffing,Weezing,Rhyhorn,Rhydon,Chansey,Tangela,Kangaskhan,Horsea,Seadra,Goldeen,Seaking,Staryu,Starmie,Mr. Mime,Scyther,Jynx,Electabuzz,Magmar,Pinsir,Tauros,Magikarp,Gyarados,Lapras,Ditto,Eevee,Vaporeon,Jolteon,Flareon,Porygon,Omanyte,Omastar,Kabuto,Kabutops,Aerodactyl,Snorlax,Articuno,Zapdos,Moltres,Dratini,Dragonair,Dragonite,Mewtwo,Mew,Chikorita,Bayleef,Meganium,Cyndaquil,Quilava,Typhlosion,Totodile,Croconaw,Feraligatr,Sentret,Furret,Hoothoot,Noctowl,Ledyba,Ledian,Spinarak,Ariados,Crobat,Chinchou,Lanturn,Pichu,Cleffa,Igglybuff,Togepi,Togetic,Natu,Xatu,Mareep,Flaaffy,Ampharos,Bellossom,Marill,Azumarill,Sudowoodo,Politoed,Hoppip,Skiploom,Jumpluff,Aipom,Sunkern,Sunflora,Yanma,Wooper,Quagsire,Espeon,Umbreon,Murkrow,Slowking,Misdreavus,Unown,Wobbuffet,Girafarig,Pineco,Forretress,Dunsparce,Gligar,Steelix,Snubbull,Granbull,Qwilfish,Scizor,Shuckle,Heracross,Sneasel,Teddiursa,Ursaring,Slugma,Magcargo,Swinub,Piloswine,Corsola,Remoraid,Octillery,Delibird,Mantine,Skarmory,Houndour,Houndoom,Kingdra,Phanpy,Donphan,Porygon2,Stantler,Smeargle,Tyrogue,Hitmontop,Smoochum,Elekid,Magby,Miltank,Blissey,Raikou,Entei,Suicune,Larvitar,Pupitar,Tyranitar,Lugia,Ho-Oh,Celebi,Treecko,Grovyle,Sceptile,Torchic,Combusken,Blaziken,Mudkip,Marshtomp,Swampert,Poochyena,Mightyena,Zigzagoon,Linoone,Wurmple,Silcoon,Beautifly,Cascoon,Dustox,Lotad,Lombre,Ludicolo,Seedot,Nuzleaf,Shiftry,Taillow,Swellow,Wingull,Pelipper,Ralts,Kirlia,Gardevoir,Surskit,Masquerain,Shroomish,Breloom,Slakoth,Vigoroth,Slaking,Nincada,Ninjask,Shedinja,Whismur,Loudred,Exploud,Makuhita,Hariyama,Azurill,Nosepass,Skitty,Delcatty,Sableye,Mawile,Aron,Lairon,Aggron,Meditite,Medicham,Electrike,Manectric,Plusle,Minun,Volbeat,Illumise,Roselia,Gulpin,Swalot,Carvanha,Sharpedo,Wailmer,Wailord,Numel,Camerupt,Torkoal,Spoink,Grumpig,Spinda,Trapinch,Vibrava,Flygon,Cacnea,Cacturne,Swablu,Altaria,Zangoose,Seviper,Lunatone,Solrock,Barboach,Whiscash,Corphish,Crawdaunt,Baltoy,Claydol,Lileep,Cradily,Anorith,Armaldo,Feebas,Milotic,Castform,Kecleon,Shuppet,Banette,Duskull,Dusclops,Tropius,Chimecho,Absol,Wynaut,Snorunt,Glalie,Spheal,Sealeo,Walrein,Clamperl,Huntail,Gorebyss,Relicanth,Luvdisc,Bagon,Shelgon,Salamence,Beldum,Metang,Metagross,Regirock,Regice,Registeel,Latias,Latios,Kyogre,Groudon,Rayquaza,Jirachi,Deoxys,Turtwig,Grotle,Torterra,Chimchar,Monferno,Infernape,Piplup,Prinplup,Empoleon,Starly,Staravia,Staraptor,Bidoof,Bibarel,Kricketot,Kricketune,Shinx,Luxio,Luxray,Budew,Roserade,Cranidos,Rampardos,Shieldon,Bastiodon,Burmy,Wormadam,Mothim,Combee,Vespiquen,Pachirisu,Buizel,Floatzel,Cherubi,Cherrim,Shellos,Gastrodon,Ambipom,Drifloon,Drifblim,Buneary,Lopunny,Mismagius,Honchkrow,Glameow,Purugly,Chingling,Stunky,Skuntank,Bronzor,Bronzong,Bonsly,Mime Jr.,Happiny,Chatot,Spiritomb,Gible,Gabite,Garchomp,Munchlax,Riolu,Lucario,Hippopotas,Hippowdon,Skorupi,Drapion,Croagunk,Toxicroak,Carnivine,Finneon,Lumineon,Mantyke,Snover,Abomasnow,Weavile,Magnezone,Lickilicky,Rhyperior,Tangrowth,Electivire,Magmortar,Togekiss,Yanmega,Leafeon,Glaceon,Gliscor,Mamoswine,Porygon-Z,Gallade,Probopass,Dusknoir,Froslass,Rotom,Uxie,Mesprit,Azelf,Dialga,Palkia,Heatran,Regigigas,Giratina,Cresselia,Phione,Manaphy,Darkrai,Shaymin,Arceus,Victini,Snivy,Servine,Serperior,Tepig,Pignite,Emboar,Oshawott,Dewott,Samurott,Patrat,Watchog,Lillipup,Herdier,Stoutland,Purrloin,Liepard,Pansage,Simisage,Pansear,Simisear,Panpour,Simipour,Munna,Musharna,Pidove,Tranquill,Unfezant,Blitzle,Zebstrika,Roggenrola,Boldore,Gigalith,Woobat,Swoobat,Drilbur,Excadrill,Audino,Timburr,Gurdurr,Conkeldurr,Tympole,Palpitoad,Seismitoad,Throh,Sawk,Sewaddle,Swadloon,Leavanny,Venipede,Whirlipede,Scolipede,Cottonee,Whimsicott,Petilil,Lilligant,Basculin,Sandile,Krokorok,Krookodile,Darumaka,Darmanitan,Maractus,Dwebble,Crustle,Scraggy,Scrafty,Sigilyph,Yamask,Cofagrigus,Tirtouga,Carracosta,Archen,Archeops,Trubbish,Garbodor,Zorua,Zoroark,Minccino,Cinccino,Gothita,Gothorita,Gothitelle,Solosis,Duosion,Reuniclus,Ducklett,Swanna,Vanillite,Vanillish,Vanilluxe,Deerling,Sawsbuck,Emolga,Karrablast,Escavalier,Foongus,Amoonguss,Frillish,Jellicent,Alomomola,Joltik,Galvantula,Ferroseed,Ferrothorn,Klink,Klang,Klinklang,Tynamo,Eelektrik,Eelektross,Elgyem,Beheeyem,Litwick,Lampent,Chandelure,Axew,Fraxure,Haxorus,Cubchoo,Beartic,Cryogonal,Shelmet,Accelgor,Stunfisk,Mienfoo,Mienshao,Druddigon,Golett,Golurk,Pawniard,Bisharp,Bouffalant,Rufflet,Braviary,Vullaby,Mandibuzz,Heatmor,Durant,Deino,Zweilous,Hydreigon,Larvesta,Volcarona,Cobalion,Terrakion,Virizion,Tornadus,Thundurus,Reshiram,Zekrom,Landorus,Kyurem,Keldeo,Meloetta,Genesect,Chespin,Quilladin,Chesnaught,Fennekin,Braixen,Delphox,Froakie,Frogadier,Greninja,Bunnelby,Diggersby,Fletchling,Fletchinder,Talonflame,Scatterbug,Spewpa,Vivillon,Litleo,Pyroar,Flabébé,Floette,Florges,Skiddo,Gogoat,Pancham,Pangoro,Furfrou,Espurr,Meowstic,Honedge,Doublade,Aegislash,Spritzee,Aromatisse,Swirlix,Slurpuff,Inkay,Malamar,Binacle,Barbaracle,Skrelp,Dragalge,Clauncher,Clawitzer,Helioptile,Heliolisk,Tyrunt,Tyrantrum,Amaura,Aurorus,Sylveon,Hawlucha,Dedenne,Carbink,Goomy,Sliggoo,Goodra,Klefki,Phantump,Trevenant,Pumpkaboo,Gourgeist,Bergmite,Avalugg,Noibat,Noivern,Xerneas,Yveltal,Zygarde,Diancie,Hoopa,Volcanion,Rowlet,Dartrix,Decidueye,Litten,Torracat,Incineroar,Popplio,Brionne,Primarina,Pikipek,Trumbeak,Toucannon,Yungoos,Gumshoos,Grubbin,Charjabug,Vikavolt,Crabrawler,Crabominable,Oricorio,Cutiefly,Ribombee,Rockruff,Lycanroc,Wishiwashi,Mareanie,Toxapex,Mudbray,Mudsdale,Dewpider,Araquanid,Fomantis,Lurantis,Morelull,Shiinotic,Salandit,Salazzle,Stufful,Bewear,Bounsweet,Steenee,Tsareena,Comfey,Oranguru,Passimian,Wimpod,Golisopod,Sandygast,Palossand,Pyukumuku,Tipo Zero|Type: Null,Silvally,Minior,Komala,Turtonator,Togedemaru,Mimikyu,Bruxish,Drampa,Dhelmise,Jangmo-o,Hakamo-o,Kommo-o,Tapu Koko,Tapu Lele,Tapu Bulu,Tapu Fini,Cosmog,Cosmoem,Solgaleo,Lunala,Nihilego,Buzzwole,Pheromosa,Xurkitree,Celesteela,Kartana,Guzzlord,Necrozma,Magearna,Marshadow,Poipole,Naganadel,Stakataka,Blacephalon,Zeraora,Meltan,Melmetal,Grookey,Thwackey,Rillaboom,Scorbunny,Raboot,Cinderace,Sobble,Drizzile,Inteleon,Skwovet,Greedent,Rookidee,Corvisquire,Corviknight,Blipbug,Dottler,Orbeetle,Nickit,Thievul,Gossifleur,Eldegoss,Wooloo,Dubwool,Chewtle,Drednaw,Yamper,Boltund,Rolycoly,Carkol,Coalossal,Applin,Flapple,Appletun,Silicobra,Sandaconda,Cramorant,Arrokuda,Barraskewda,Toxel,Toxtricity,Sizzlipede,Centiskorch,Clobbopus,Grapploct,Sinistea,Polteageist,Hatenna,Hattrem,Hatterene,Impidimp,Morgrem,Grimmsnarl,Obstagoon,Perrserker,Cursola,Sirfetch’d,Mr. Rime,Runerigus,Milcery,Alcremie,Falinks,Pincurchin,Snom,Frosmoth,Stonjourner,Eiscue,Indeedee,Morpeko,Cufant,Copperajah,Dracozolt,Arctozolt,Dracovish,Arctovish,Duraludon,Dreepy,Drakloak,Dragapult,Zacian,Zamazenta,Eternatus,Kubfu,Urshifu,Zarude,Regieleki,Regidrago,Glastrier,Spectrier,Calyrex,Wyrdeer,Kleavor,Ursaluna,Basculegion,Sneasler,Overqwil,Enamorus,Sprigatito,Floragato,Meowscarada,Fuecoco,Crocalor,Skeledirge,Quaxly,Quaxwell,Quaquaval,Lechonk,Oinkologne,Tarountula,Spidops,Nymble,Lokix,Pawmi,Pawmo,Pawmot,Tandemaus,Maushold,Fidough,Dachsbun,Smoliv,Dolliv,Arboliva,Squawkabilly,Nacli,Naclstack,Garganacl,Charcadet,Armarouge,Ceruledge,Tadbulb,Bellibolt,Wattrel,Kilowattrel,Maschiff,Mabosstiff,Shroodle,Grafaiai,Bramblin,Brambleghast,Toedscool,Toedscruel,Klawf,Capsakid,Scovillain,Rellor,Rabsca,Flittle,Espathra,Tinkatink,Tinkatuff,Tinkaton,Wiglett,Wugtrio,Bombirdier,Finizen,Palafin,Varoom,Revavroom,Cyclizar,Orthworm,Glimmet,Glimmora,Greavard,Houndstone,Flamigo,Cetoddle,Cetitan,Veluza,Dondozo,Tatsugiri,Annihilape,Clodsire,Farigiraf,Dudunsparce,Kingambit,Grandizanne|Great Tusk,Codaurlante|Scream Tail,Fungofurioso|Brute Bonnet,Crinealato|Flutter Mane,Alirasenti|Slither Wing,Peldisabbia|Sandy Shocks,Solcoferreo|Iron Treads,Saccoferreo|Iron Bundle,Manoferrea|Iron Hands,Colloferreo|Iron Jugulis,Falenaferrea|Iron Moth,Spineferree|Iron Thorns,Frigibax,Arctibax,Baxcalibur,Gimmighoul,Gholdengo,Wo-Chien,Chien-Pao,Ting-Lu,Chi-Yu,Lunaruggente|Roaring Moon,Eroeferreo|Iron Valiant,Koraidon,Miraidon,Acquecrespe|Walking Wake,Fogliaferrea|Iron Leaves,Dipplin,Poltchageist,Sinistcha,Okidogi,Munkidori,Fezandipiti,Ogerpon,Archaludon,Hydrapple,Vampeaguzze|Gouging Fire,Furiatonante|Raging Bolt,Massoferreo|Iron Boulder,Capoferreo|Iron Crown,Terapagos,Pecharunt'.split(',');
  const NP = 11, BLOCK = Math.floor(NAMES.length / NP); // 11 al giorno: 93 giorni prima di rivedere lo stesso
  function shuffle(n, seed) {
    let a = Math.imul(seed + 1, 0x9E3779B1) >>> 0; const o = [...Array(n).keys()];
    const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
    for (let i = n - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[o[i], o[j]] = [o[j], o[i]] }
    return o;
  }
  function monsOf(day) {
    const b = Math.floor(day / BLOCK), k = day - b * BLOCK, o = shuffle(NAMES.length, b);
    // cambio di mazzo: i Pokémon di ieri non possono uscire oggi, li sposto più avanti
    const last = new Set(shuffle(NAMES.length, b - 1).slice((BLOCK - 1) * NP, BLOCK * NP));
    let m = 40 * NP; for (let i = 0; i < NP; i++) if (last.has(o[i])) { while (last.has(o[m])) m++;[o[i], o[m]] = [o[m], o[i]]; m++ }
    return o.slice(k * NP, k * NP + NP).map(i => i + 1);
  }
  function landOf(day) {
    const n = LANDS.length, b = Math.floor(day / n), o = shuffle(n, b + 5000);
    if (o[0] === shuffle(n, b + 4999).at(-1)) [o[0], o[1]] = [o[1], o[0]];
    return o[day - b * n];
  }
  function baseTheme(day) {
    const m = monsOf(day), nm = (i, l) => { const p = NAMES[i - 1].split('|'); return l === 'en' ? p.at(-1) : p[0] }, L = LANDS[landOf(day)];
    return { ...L, base: 1, it: L.it + ': ' + nm(m[0], 'it') + ' e ' + nm(m[1], 'it'), en: L.en + ': ' + nm(m[0], 'en') + ' and ' + nm(m[1], 'en'), ti: 'Una sfida nuova ogni giorno', te: 'A new challenge every day', pics: [[m[0], m[1]]], mon: m.slice(2, 10), walk: m[10] };
  }

  /* ---------- musichette ---------- */
  // Natale, Capodanno, Halloween (Grieg), Terra (Grieg), Lunare e Primavera (Vivaldi) sono melodie antiche di pubblico dominio; le altre sono originali
  const SONGS = {
    normale: { bpm: 112, st: 'full', oct: 0, ch: 'Am F C G Am F G E F G Em Am Dm G C E Am F C G F G Am Am/E', mel: 'E5:2 D5:2 C5:4 A4:4 C5:2 D5:2 | C5:4 A4:2 F4:2 A4:4 C5:4 | E5:2 G5:2 E5:2 D5:2 C5:4 E5:4 | D5:4 B4:2 G4:2 B4:4 D5:4 | A5:2 G5:2 E5:4 C5:2 D5:2 E5:4 | F5:2 E5:2 C5:4 A4:4 C5:2 D5:2 | D5:4 B4:2 D5:2 G5:4 F5:2 E5:2 | E5:4 B4:2 G#4:2 E4:8 | A5:4 F5:2 A5:2 C6:4 A5:4 | B5:4 G5:2 D5:2 G5:4 B5:4 | G5:4 E5:2 G5:2 B5:4 G5:4 | A5:6 G5:2 E5:4 C5:4 | F5:4 D5:2 F5:2 A5:4 F5:2 E5:2 | D5:4 G5:4 F5:2 D5:2 B4:4 | C5:2 E5:2 G5:4 E5:2 D5:2 C5:4 | B4:4 E5:4 G#4:4 B4:4 | A4:2 C5:2 E5:2 C5:2 A5:4 E5:4 | A4:2 C5:2 F5:2 C5:2 A5:4 F5:4 | G4:2 C5:2 E5:2 C5:2 G5:4 E5:4 | G4:2 B4:2 D5:2 B4:2 G5:4 D5:4 | C6:4 A5:2 F5:2 A5:4 C6:4 | B5:4 G5:2 D5:2 B5:4 D6:4 | C6:4 B5:2 A5:2 E5:4 C5:4 | A5:8 E5:4 G#4:4' },
    natale: { bpm: 184, st: 'oom', ch: 'C C C C F C D G C C C C F C G C', mel: 'E5:4 E5:4 E5:8 | E5:4 E5:4 E5:8 | E5:4 G5:4 C5:6 D5:2 | E5:16 | F5:4 F5:4 F5:6 F5:2 | F5:4 E5:4 E5:4 E5:2 E5:2 | E5:4 D5:4 D5:4 E5:4 | D5:8 G5:8 | E5:4 E5:4 E5:8 | E5:4 E5:4 E5:8 | E5:4 G5:4 C5:6 D5:2 | E5:16 | F5:4 F5:4 F5:6 F5:2 | F5:4 E5:4 E5:4 E5:2 E5:2 | G5:4 G5:4 F5:4 D5:4 | C5:16' },
    capodanno: { bpm: 112, st: 'arp', oct: 0, ch: 'C G C F C G F C C G C F C G F C', mel: 'C5:6 C5:2 C5:4 E5:4 | D5:6 C5:2 D5:4 E5:4 | C5:6 C5:2 E5:4 G5:4 | A5:12 A5:4 | G5:6 E5:2 E5:4 C5:4 | D5:6 C5:2 D5:4 E5:4 | C5:6 A4:2 A4:4 G4:4 | C5:12 A5:4 | G5:6 E5:2 E5:4 C5:4 | D5:6 C5:2 D5:4 A5:4 | G5:6 E5:2 E5:4 G5:4 | A5:12 C6:4 | G5:6 E5:2 E5:4 C5:4 | D5:6 C5:2 D5:4 E5:4 | C5:6 A4:2 A4:4 G4:4 | C5:12 G4:4' },
    epifania: { bpm: 168, len: 12, st: 'oom', ch: 'Am Dm G E Am Dm E Am Dm Am G Am Dm Am E E', mel: 'A4:4 C5:4 E5:4 | D5:8 C5:4 | B4:4 D5:4 F5:4 | E5:12 | A5:4 G#5:4 A5:4 | F5:8 D5:4 | C5:4 B4:4 G#4:4 | A4:12 | F5:4 E5:4 D5:4 | E5:8 C5:4 | D5:4 C5:4 B4:4 | C5:8 A4:4 | F5:4 A5:4 F5:4 | E5:4 C5:4 A4:4 | B4:4 C5:4 D5:4 | E5:8 G#4:4' },
    valentino: { bpm: 126, len: 12, st: 'box', w: 'triangle', ch: 'F F Bb C C C F F Dm Dm Gm F Bb F C F', mel: 'A5:8 G5:4 | F5:4 A5:4 C6:4 | Bb5:8 A5:4 | G5:12 | G5:8 F5:4 | E5:4 G5:4 Bb5:4 | A5:4 C6:4 A5:4 | F5:12 | D5:4 F5:4 A5:4 | A5:8 F5:4 | Bb5:4 A5:4 G5:4 | A5:12 | D5:4 F5:4 Bb5:4 | A5:8 F5:4 | G5:4 A5:4 E5:4 | F5:12' },
    carnevale: { bpm: 156, len: 12, st: 'jig', ch: 'Am G Am E Am Dm E Am C G G C Am Dm E Am', mel: 'E5:2 A5:2 E5:2 C5:2 E5:2 C5:2 | D5:2 G5:2 D5:2 B4:2 D5:2 B4:2 | C5:2 E5:2 C5:2 A4:2 C5:2 A4:2 | B4:6 E5:6 | E5:2 A5:2 C6:2 B5:2 A5:2 E5:2 | A5:2 G5:2 F5:2 E5:2 D5:2 F5:2 | E5:2 D5:2 C5:2 B4:2 C5:2 G#4:2 | A4:6 A4:6 | G5:4 E5:2 G5:4 E5:2 | F5:2 E5:2 D5:2 F5:6 | F5:4 D5:2 F5:4 D5:2 | E5:2 D5:2 C5:2 E5:6 | A5:4 E5:2 C6:4 A5:2 | A5:2 G5:2 F5:2 D5:6 | E5:2 D5:2 C5:2 B4:2 D5:2 G#4:2 | A4:12' },
    pasqua: { bpm: 126, st: 'oom', ch: 'G G C D G G/C G/D G', mel: 'D5:2 G5:2 r:2 G5:2 F#5:2 G5:2 A5:4 | B5:2 r:2 G5:2 r:2 D5:4 r:4 | E5:2 G5:2 r:2 G5:2 F#5:2 E5:2 D5:4 | A4:2 B4:2 C5:4 D5:4 r:4 | D5:2 G5:2 r:2 G5:2 F#5:2 G5:2 A5:4 | B5:2 C6:2 B5:2 A5:2 G5:4 E5:4 | D5:2 E5:2 D5:2 C5:2 A4:2 B4:2 A4:4 | G4:4 B4:4 G4:8', oct: 0 },
    halloween: { bpm: 126, st: 'sneak', ch: 'Am Am Am C E E E E', mel: 'A4:2 B4:2 C5:2 D5:2 E5:2 C5:2 E5:4 | D#5:2 B4:2 D#5:4 D5:2 Bb4:2 D5:4 | A4:2 B4:2 C5:2 D5:2 E5:2 C5:2 E5:2 A5:2 | G5:2 E5:2 C5:2 E5:2 G5:8 | E5:2 F#5:2 G#5:2 A5:2 B5:2 G#5:2 B5:4 | C6:2 G#5:2 C6:4 B5:2 G#5:2 B5:4 | E5:2 F#5:2 G#5:2 A5:2 B5:2 G#5:2 B5:4 | C6:2 G#5:2 C6:4 B5:8' },
    pokemonday: { bpm: 132, st: 'arp', oct: 0, ch: 'C F/C F/C G C F/G F/G C', mel: 'C5:3 C5:1 C5:2 E5:2 G5:6 E5:2 | F5:3 F5:1 F5:2 A5:2 G5:8 | A5:4 G5:2 F5:2 E5:4 C5:4 | D5:4 E5:2 F5:2 G5:8 | C5:3 C5:1 C5:2 E5:2 G5:6 E5:2 | F5:3 F5:1 A5:2 C6:2 B5:4 G5:4 | C6:4 B5:2 A5:2 G5:4 F5:2 D5:2 | C5:4 E5:4 C5:8' },
    aprile: { bpm: 138, st: 'oom', ch: 'G C C G Am/C Dm/G G C', mel: 'C5:2 C#5:2 D5:2 r:2 G4:2 r:2 B4:2 r:2 | C5:2 r:2 E5:2 r:2 C5:4 r:4 | E5:2 F5:2 F#5:2 r:2 G5:2 r:2 E5:2 r:2 | D5:2 r:2 B4:2 r:2 G4:4 r:4 | A4:2 Bb4:2 B4:2 C5:2 C#5:2 D5:2 D#5:2 E5:2 | F5:2 r:2 D5:2 r:2 B4:4 r:4 | G5:2 F#5:2 F5:2 E5:2 D5:2 C#5:2 C5:2 B4:2 | C5:2 r:2 G4:2 r:2 C4:4 r:4', oct: 12 },
    terra: { bpm: 104, len: 12, st: 'box', w: 'triangle', ch: 'C C C C Em Em Em Em', mel: 'G5:2 E5:2 D5:2 C5:2 D5:2 E5:2 | G5:2 E5:2 D5:2 C5:2 D5:2 E5:2 | G5:2 E5:2 G5:2 A5:2 E5:2 A5:2 | G5:2 E5:2 D5:2 C5:6 | B5:2 G5:2 F#5:2 E5:2 F#5:2 G5:2 | B5:2 G5:2 F#5:2 E5:2 F#5:2 G5:2 | B5:2 G5:2 B5:2 C6:2 G5:2 C6:2 | B5:2 G5:2 F#5:2 E5:6' },
    ferragosto: { bpm: 118, st: 'off', oct: 0, ch: 'C G C F/G F C G C', mel: 'G5:3 E5:3 C5:2 D5:3 E5:3 r:2 | F5:3 D5:3 B4:2 D5:4 r:4 | G5:3 E5:3 C5:2 E5:3 G5:3 r:2 | A5:3 G5:3 F5:2 D5:4 G5:4 | A5:3 F5:3 C5:2 A5:3 C6:3 r:2 | G5:3 E5:3 C5:2 G5:4 r:4 | F5:3 E5:3 D5:2 B4:3 D5:3 r:2 | C5:3 E5:3 C5:2 C5:4 r:4' },
    lunare: { bpm: 100, st: 'box', w: 'triangle', oct: 0, ch: 'C C C C C F/C C C G C G G G G', mel: 'E5:4 E5:2 G5:2 A5:2 C6:2 C6:2 A5:2 | G5:4 G5:2 A5:2 G5:8 | E5:4 E5:2 G5:2 A5:2 C6:2 C6:2 A5:2 | G5:4 G5:2 A5:2 G5:8 | G5:4 G5:4 G5:4 E5:2 G5:2 | A5:4 A5:4 G5:8 | E5:4 D5:2 E5:2 G5:4 E5:2 D5:2 | C5:4 C5:2 D5:2 C5:8 | E5:2 D5:2 C5:2 E5:2 D5:6 E5:2 | G5:4 A5:2 C6:2 G5:8 | D5:4 E5:2 G5:2 D5:2 E5:2 C5:2 A4:2 | G4:8 A4:4 C5:4 | D5:6 E5:2 C5:2 D5:2 C5:2 A4:2 | G4:16' },
    primavera: { bpm: 104, st: 'arp', oct: 0, ch: 'C C C/G C C C/G C C F/G C C F/G', mel: 'E5:2 E5:2 E5:2 D5:1 C5:1 G5:6 G5:1 F5:1 | E5:2 E5:2 E5:2 D5:1 C5:1 G5:6 G5:1 F5:1 | E5:2 F5:1 G5:1 F5:2 E5:2 D5:6 C5:2 | E5:2 E5:2 E5:2 D5:1 C5:1 G5:6 G5:1 F5:1 | E5:2 E5:2 E5:2 D5:1 C5:1 G5:6 G5:1 F5:1 | E5:2 F5:1 G5:1 F5:2 E5:2 D5:6 C5:2 | G5:2 F5:1 E5:1 F5:2 G5:2 A5:2 G5:4 C5:2 | G5:2 F5:1 E5:1 F5:2 G5:2 A5:2 G5:4 C5:2 | A5:2 G5:2 F5:2 E5:1 D5:1 D5:4 C5:4 | G5:2 F5:1 E5:1 F5:2 G5:2 A5:2 G5:4 C5:2 | G5:2 F5:1 E5:1 F5:2 G5:2 A5:2 G5:4 C5:2 | A5:2 G5:2 F5:2 E5:1 D5:1 D5:4 C5:4' },
    estate: { bpm: 104, st: 'off', ch: 'D Em G D D G A D', mel: 'A5:4 F#5:2 A5:2 B5:4 A5:4 | G5:4 E5:4 r:4 E5:2 F#5:2 | G5:4 F#5:2 E5:2 D5:4 B4:4 | A4:8 r:4 D5:2 E5:2 | F#5:4 A5:4 F#5:2 E5:2 D5:4 | G5:4 B5:4 G5:8 | A5:2 G5:2 F#5:2 E5:2 C#5:4 E5:4 | D5:12 r:4' },
    autunno: { bpm: 132, len: 12, st: 'jig', ch: 'Dm Dm C C Dm F Am Dm F C Dm Am F C Am Dm', mel: 'D5:4 E5:2 F5:4 D5:2 | A5:4 F5:2 D5:6 | C5:4 D5:2 E5:4 C5:2 | G5:4 E5:2 C5:6 | D5:4 E5:2 F5:4 G5:2 | A5:2 B5:2 C6:2 A5:4 F5:2 | E5:4 C5:2 E5:2 D5:2 C5:2 | D5:6 D5:6 | C6:4 A5:2 C6:4 A5:2 | G5:4 E5:2 G5:6 | A5:4 F5:2 D5:4 F5:2 | E5:6 A4:6 | A5:4 C6:2 A5:4 F5:2 | G5:2 F5:2 E5:2 C5:6 | E5:2 D5:2 C5:2 E5:4 C5:2 | D5:6 D5:6' },
    inverno: { bpm: 92, st: 'box', w: 'triangle', ch: 'Em Am/G G/D Em C Am/Em B Em', mel: 'B5:4 E6:4 D6:2 B5:2 G5:4 | A5:4 C6:4 B5:8 | G5:4 B5:4 A5:2 F#5:2 D5:4 | E5:16 | C6:4 E6:4 D6:2 C6:2 G5:4 | A5:4 C6:4 B5:4 G5:4 | A5:2 G5:2 F#5:4 D#5:4 B4:4 | E5:16' }
  };

  /* ---------- scelta ---------- */
  let on = true, forced = null;
  try { on = localStorage.getItem('phx-fest') !== 'false' } catch {}
  try {
    const u = new URLSearchParams(location.search), q = u.get('tema');
    if (q) { sessionStorage.setItem('phx-animale', u.get('animale') || ''); sessionStorage.setItem('phx-piu', u.get('piu') || 0); q === 'normale' || T[q] ? sessionStorage.setItem('phx-tema', q) : sessionStorage.removeItem('phx-tema'); history.replaceState(null, '', location.pathname + location.hash) }
    forced = sessionStorage.getItem('phx-tema');
  } catch {}
  const now = new Date(), Y = now.getFullYear();
  const id = forced === 'normale' || T[forced] ? forced : themeFor(Y, now.getMonth() + 1, now.getDate()) || 'normale';
  let plus = 0; try { plus = forced === 'normale' ? +sessionStorage.getItem('phx-piu') || 0 : 0 } catch {}
  const t = T[id] || baseTheme(utc(Y, now.getMonth() + 1, now.getDate()) / DAY + plus);
  const api = { id, themeFor, easter, LUNAR, T, monsOf, landOf, pics: () => null, cards() {}, names: Object.keys(T),
    get on() { return on }, land: T[id] ? -1 : landOf(utc(Y, now.getMonth() + 1, now.getDate()) / DAY + plus) }; // per la Poké Ball d'entrata (anim.js)

  if (id === 'lunare') {
    let k = -1; try { k = ZOO.findIndex(a => a[0] === sessionStorage.getItem('phx-animale')) } catch {}
    const a = ZOO[forced && k >= 0 ? k : (Y - 2020) % 12];
    t.pics = [[384, a[3]]]; t.walk = a[4]; t.ti = 'È l’anno ' + a[1] + '!'; t.te = 'It’s the Year of the ' + a[2] + '!';
  }
  api.pics = () => on ? t.pics[now.getDate() % t.pics.length] : null;
  const IMG = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const sprite = i => IMG + (calm ? i + '.png' : 'other/showdown/' + i + '.gif');

  // se manca la versione animata usa quella ferma
  const setSprite = (m, i) => { m.onerror = () => { m.onerror = null; m.src = IMG + i + '.png' }; m.src = sprite(i) };

  /* ---------- stile ---------- */
  const R = document.documentElement, ld = a => `light-dark(${a[0]},${a[1]})`;
  let css = `html[data-fest] body${t.base ? ':has(.hero)' : ''}{--house:${ld(t.h)};--house2:${ld(t.h2)}${t.acc ? ';--acc:' + t.acc : ''};background:${BG[t.bg]()};background-color:var(--house)}
#festFx{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:-1}
#festFx i{position:absolute;background:center/contain no-repeat;will-change:transform}
#festFx.fall i{top:-60px;animation:ffall linear infinite}
#festFx.rise i{bottom:-60px;animation:frise linear infinite}
#festFx.fly i{left:-60px;animation:ffly linear infinite}
#festFx.burst i{animation:fburst ease-out infinite;opacity:0}
@keyframes ffall{50%{transform:translate(var(--dx),52vh) rotate(var(--r))}to{transform:translate(0,calc(100vh + 120px)) rotate(calc(var(--r)*2))}}
@keyframes frise{50%{transform:translate(var(--dx),-52vh)}to{transform:translate(0,calc(-100vh - 120px))}}
@keyframes ffly{25%{transform:translate(28vw,var(--dx)) rotate(-8deg)}50%{transform:translate(55vw,0) rotate(8deg)}75%{transform:translate(80vw,var(--dx)) rotate(-8deg)}to{transform:translate(calc(100vw + 120px),0)}}
@keyframes fburst{0%{transform:scale(.05);opacity:1}35%{opacity:1}60%,to{transform:scale(1);opacity:0}}
#festFx.fog::after{content:"";position:absolute;inset:55% -20% -10%;background:radial-gradient(closest-side,#d9c6ff30,#0000) 0 0/50% 100%;animation:ffog 24s ease-in-out infinite alternate}
@keyframes ffog{to{transform:translateX(16%)}}
#festGar{position:absolute;top:0;left:0;right:0;height:38px;pointer-events:none;background-repeat:repeat-x;background-position:top center}
html[data-fest] body.gar header{padding-top:42px}
.festpill{display:inline-flex;gap:8px;align-items:center;background:var(--acc);color:#18181c;font-weight:800;border-radius:99px;padding:5px 16px;margin-bottom:12px;font-size:16px}
.festset{border-top:1px solid var(--line);padding-top:10px}
#festBtn{min-height:36px;margin:0 0 10px;background:var(--house2);color:#fff;font-size:14px}
#festFish{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:12px;background:#18181c;color:#fff;border:3px solid var(--acc);border-radius:16px;padding:10px 12px;width:max-content;max-width:calc(100vw - 20px);animation:ffish .5s cubic-bezier(.3,1.6,.5,1)}
@keyframes ffish{from{transform:translate(-50%,140px)}}
#festFish img{height:56px;max-width:64px;object-fit:contain}
#festFish p{margin:0;line-height:1.3}
#festFish a{background:var(--acc);color:#18181c;font-weight:800;text-decoration:none;border-radius:10px;padding:9px 13px;text-align:center}
#festFish button{background:none;color:#fff;padding:0 8px}
@media(max-width:480px){#festFish{gap:8px;font-size:14px}#festFish img{height:44px;max-width:46px}#festFish a{padding:8px 9px}}
/* scena */
#festScene{position:absolute;left:50%;bottom:-1px;width:100vw;height:max(230px,14.4vw);transform:translateX(-50%);z-index:-1;pointer-events:none;overflow:hidden}
#festScene svg{display:block;width:100%;height:100%}
#festScene.fix{position:fixed;bottom:0;height:max(176px,14.4vw)}
#festWalkBox{position:absolute;left:50%;bottom:-10px;width:100vw;height:110px;transform:translateX(-50%);z-index:3;pointer-events:none;overflow:hidden}
#festWalk{position:absolute;bottom:4px;left:0;max-height:96px;filter:drop-shadow(0 3px 0 #0005);animation:fwalk 34s linear infinite}
@keyframes fwalk{from{transform:translateX(calc(100vw + 20px))}to{transform:translateX(-140px)}}
html[data-fest] .hero{position:relative;padding-bottom:0}
html[data-fest] .hero h2:not(#festH){display:none}
html[data-fest] .pics{align-self:end;position:relative;z-index:1;margin-bottom:-14px}
html[data-fest] .today{--gt:${t.gt ? '#17253a' : '#fff'};max-width:none;margin-bottom:26px;padding:16px max(16px,calc((100vw - 1208px)/2)) 6px;background:${t.gr};color:var(--gt);position:relative}
html[data-fest] .today::after{content:"";position:absolute;left:0;right:0;top:calc(100% - 1px);height:20px;background:${tile(120, 20, `<path d='M0 0H120V8Q113 18 104 10Q96 5 90 12Q82 22 72 11Q64 4 56 10Q46 18 38 9Q30 4 23 12Q11 20 0 8z' fill='${t.gr}'/>`)} repeat-x;pointer-events:none}
${t.gt ? 'html[data-fest] .today .clock{color:inherit}html[data-fest] .today .dots i{background:#0001;border-color:#17253a99}html[data-fest] .today .dots i.on{background:#e0202e;border-color:#e0202e}' : ''}
html[data-fest] body[data-g] footer{position:relative;background:var(--house2);opacity:1;width:fit-content;max-width:calc(100% - 16px);margin:0 auto 14px;padding:12px 16px;border-radius:14px}
.festmon{position:absolute;left:4%;bottom:3px;max-height:112px;max-width:130px;filter:drop-shadow(0 3px 0 #0004)}
@media(min-width:761px){#festScene:not(.fix) svg{-webkit-mask-image:linear-gradient(90deg,#0004 0 42%,#000 58%),linear-gradient(0deg,#000 0 8px,#0000 24px);mask-image:linear-gradient(90deg,#0004 0 42%,#000 58%),linear-gradient(0deg,#000 0 8px,#0000 24px)}html[data-fest] .hero>div:first-child{padding-bottom:26px;text-shadow:0 1px 3px #0009}html[data-fest] .festpill{text-shadow:none}}
@media(max-width:760px){html[data-fest] .hero{padding-bottom:104px}#festScene{height:152px}#festWalk{max-height:68px}}
@media(max-width:700px){#festGar{height:30px;background-size:auto 30px}html[data-fest] body.gar header{padding-top:32px}.festpill{font-size:14px;margin-bottom:8px}.festmon{max-height:64px;max-width:76px;left:3%}html[data-fest] .today{padding:12px 12px 4px}}
@media(prefers-reduced-motion:reduce){#festFx{display:none}#festWalk{animation:none;left:62%}}
${t.pc ? 'html[data-fest] ' + t.pc.replace('}#', '}html[data-fest] #') : ''}`;
  if (t.hat) css += `\nhtml[data-fest] header .ball::before{content:"";position:absolute;left:50%;bottom:72%;width:.95em;height:.8em;transform:translateX(-50%) rotate(-8deg);background:${uri(svg(52, 42, '0 0 52 42', HATS[t.hat]))} center bottom/contain no-repeat;z-index:1}`;
  if (t.snow) css += `\nhtml[data-fest] .card .ill::after{content:"";position:absolute;top:-4px;left:0;right:0;height:28px;background:${tile(120, 48, `<path transform='translate(0 4)' d='M0 -4H120V9Q113 20 104 11Q96 6 90 14Q82 24 72 12Q64 5 56 11Q46 19 38 10Q30 5 23 13Q11 22 0 9z' fill='#fff'/>`)} repeat-x}`;
  if (t.bg === 'web') css += `\nhtml[data-fest] .card .ill::after{content:"";position:absolute;top:0;right:0;width:96px;height:96px;background:${WEB(0, .55)} 0 0/contain no-repeat;pointer-events:none}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if (on) R.dataset.fest = id;

  /* ---------- decorazioni ---------- */
  function garland() {
    const [k, cs] = t.gar, n = 4, W = 240;
    const xy = i => { const x = (i + .5) * W / n, u = x / W; return [x, 3 + 32 * u * (1 - u)] };
    return uri(svg(W, 38, `0 0 ${W} 38`, `<path d='M0 3Q${W / 2} 19 ${W} 3' fill='none' stroke='#0006' stroke-width='2'/>` + [...Array(n)].map((_, i) => { const [x, y] = xy(i); return `<g transform='translate(${x} ${y + 12}) scale(.95)'>${S[k](cs[i % cs.length])}</g>` }).join('')));
  }
  function scene() {
    const hills = (c, b, a, f) => { let d = 'M0 170'; for (let x = 0; x <= 1600; x += 40) d += `L${x} ${(b + a * Math.sin(x / f) + a * .5 * Math.sin(x / f * 2.3 + 1)).toFixed(1)}`; return `<path d='${d}L1600 170z' fill='${c}'/>` };
    const put = ([k, x, s, ...c]) => `<g transform='translate(${x} 158) scale(${s})'>${P[k](...c)}</g>`;
    const fix = ([k, x, s, ...c]) => k === 'sh' ? `<g transform='translate(${x} 158)'>${P.sh(c[0], c[1], s)}</g>` : put([k, x, s, ...c]);
    const sky = ([k, x, y, ...c]) => `<g transform='translate(${x} ${y})'>${P[k](...c)}</g>`;
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 -60 1600 230' preserveAspectRatio='xMaxYMax slice'>${(t.up || []).map(sky).join('')}${hills(t.hill, 118, 16, 150)}${t.sc.map(fix).join('')}${hills(t.gr, 156, 4, 90)}</svg>`;
  }
  function particles() {
    const mv = t.move || 'fall', small = innerWidth < 700, n = mv === 'burst' ? (small ? 5 : 8) : mv === 'fly' ? (small ? 6 : 10) : (small ? 12 : 24) / (t.base ? 2 : 1), r = Math.random;
    const box = document.createElement('div'); box.id = 'festFx'; box.className = mv + (t.fog ? ' fog' : ''); box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < n; i++) {
      const [k, cs] = t.fall[i % t.fall.length], e = document.createElement('i'), s = e.style;
      let z = 14 + r() * 16, d = 11 + r() * 12;
      if (k === 'magikarp') { z = 60 + r() * 24; s.imageRendering = 'pixelated' }
      if (k === 'ball') z += 4;
      if (k === 'lantern') z += 14;
      if (mv === 'burst') { z = 110 + r() * 130; d = 3 + r() * 3; s.top = r() * 65 + '%'; s.left = `calc(${r() * 100}% - ${z / 2}px)` }
      else if (mv === 'fly') { z = 26 + r() * 26; d = 14 + r() * 14; s.top = r() * 85 + '%'; s.setProperty('--dx', (r() * 120 - 60) + 'px') }
      else { s.left = (i + r()) / n * 100 + '%'; s.setProperty('--dx', (r() * 90 - 45) + 'px'); s.setProperty('--r', (r() * 360 - 180) + 'deg') }
      s.width = s.height = z + 'px'; s.animationDuration = d + 's'; s.animationDelay = -r() * d + 's';
      if (mv !== 'burst') s.opacity = .65 + r() * .35;
      s.backgroundImage = k === 'magikarp' ? `url(${IMG}129.png)` : one(k, cs[r() * cs.length | 0]);
      box.appendChild(e);
    }
    document.body.appendChild(box);
  }
  // un Pokémon a tema su ogni scheda della home; index.html la richiama quando ridisegna le schede
  const GENGAR = IMG + 'other/official-artwork/94.png';
  api.cards = () => {
    document.querySelectorAll('.festmon').forEach(e => e.remove());
    const q = document.querySelector('.ill.s img'); if (q) q.src = on ? IMG + 'other/official-artwork/' + t.mon[3] + '.png' : GENGAR;
    if (on) document.querySelectorAll('.card .ill').forEach(e => { const i = +e.closest('.card').dataset.i; if (i === 3) return; const m = new Image(); m.className = 'festmon'; m.alt = ''; m.loading = 'lazy'; setSprite(m, t.mon[i]); e.appendChild(m) });
  };
  const TX = { it: ['Tema e decorazioni', 'Spegni tema e decorazioni', 'Accendi tema e decorazioni'], en: ['Theme and decorations', 'Turn off theme and decorations', 'Turn on theme and decorations'] };
  function text() {
    const l = PX.lang, g = i => document.getElementById(i), p = g('festPill'), b = g('festBtn'), s = g('festL'), c = g('festOn'), h = g('festH');
    if (p) p.innerHTML = `<span aria-hidden="true">${t.ic}</span> ${t[l]}`;
    if (h) h.textContent = l === 'it' ? t.ti : t.te;
    if (b) b.textContent = t.ic + ' ' + TX[l][on ? 1 : 2];
    if (s) s.textContent = TX[l][0]; if (c) c.checked = on;
  }
  function draw() {
    for (const i of ['festFx', 'festGar', 'festPill', 'festH', 'festScene', 'festWalkBox']) document.getElementById(i)?.remove();
    if (on) R.dataset.fest = id; else delete R.dataset.fest;
    document.body.classList.toggle('gar', on && !!t.gar);
    if (on) {
      const mk = (tag, i) => { const e = document.createElement(tag); e.id = i; return e };
      if (t.gar) { const g = mk('div', 'festGar'); g.setAttribute('aria-hidden', 'true'); g.style.backgroundImage = garland(); document.body.prepend(g) }
      const hero = document.querySelector('.hero'), h = document.querySelector('.hero h2');
      const s = mk('div', 'festScene'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = scene();
      if (hero) {
        const w = mk('img', 'festWalk'); w.alt = ''; setSprite(w, t.walk); const wb = mk('div', 'festWalkBox'); wb.setAttribute('aria-hidden', 'true'); wb.appendChild(w); hero.append(s, wb);
        const p = mk('span', 'festPill'); p.className = 'festpill'; h.before(p, mk('h2', 'festH'));
      } else { s.className = 'fix'; document.body.appendChild(s) }
      particles();
    }
    api.cards(); text(); PX.setSong?.(on ? SONGS[id] : null);
  }
  /* ---------- scherzo del 1° aprile: ogni gioco apre un altro gioco ---------- */
  const FT = { it: ['Pesce d’aprile!', 'Volevi ', 'Portami lì davvero', 'Chiudi'], en: ['April Fools!', 'Looking for ', 'Take me there for real', 'Close'] };
  function fishNote() {
    let f = null; try { f = JSON.parse(sessionStorage.getItem('phx-pesce')); sessionStorage.removeItem('phx-pesce') } catch {}
    document.getElementById('festFish')?.remove();
    if (!f || !on) return;
    const x = FT[PX.lang], d = document.createElement('div'); d.id = 'festFish'; d.setAttribute('role', 'status');
    d.innerHTML = `<img src="${sprite(129)}" alt=""><p><b>${x[0]}</b><br>${x[1]}${PX.esc(f.name)}?</p><a href="${PX.esc(f.href)}">${x[2]}</a><button aria-label="${x[3]}">✕</button>`;
    d.querySelector('a').addEventListener('click', () => d.remove()); d.querySelector('button').onclick = () => d.remove();
    document.body.appendChild(d);
  }
  function prank(e) {
    const a = e.target.closest?.('.card a.b, #gnav a');
    if (!a || !on || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const h = new URL(a.href, location.href), tab = !a.closest('.card'), here = tab ? document.body.dataset.g : '';
    const m = h.pathname.endsWith('heardle.html') ? [0, 'heardle', h.hash.slice(1)] : /^#(\w+?)(?:-(.+))?$/.exec(h.hash); if (!m) return;
    const want = m[1], mode = m[2] === 'infinite' ? '' : m[2] || '', page = k => k === 'heardle' ? 'heardle.html' : k === 'palette' || k === 'duel' ? 'sfide.html' : 'pokemon.html';
    const list = PX.KINDS.filter(k => k !== want && k !== here && (!tab || page(k) === page(want)));
    if (want === here || !list.length) return;
    const k = list[Math.random() * list.length | 0], to = page(k) + '#' + (k === 'heardle' ? mode || 'infinite' : k + (mode ? '-' + mode : ''));
    e.preventDefault(); e.stopImmediatePropagation(); PX.sfx('click');
    const name = (tab ? a : a.closest('.card').querySelector('h3')).textContent.trim();
    try { sessionStorage.setItem('phx-pesce', JSON.stringify({ name, href: new URL(a.href, location.href).href })) } catch {}
    if ((!tab || page(k) !== page(here)) && typeof ANIM !== 'undefined') return ANIM.go(to);
    setTimeout(() => { location.href = to; if (tab) setTimeout(fishNote, 60) }, 140);
  }
  function set(v) { on = v; PX.store.set('fest', on); draw(); dispatchEvent(new Event('fest')) }
  function mount() {
    const f = document.querySelector('footer');
    if (f) { const d = document.createElement('div'), b = document.createElement('button'); b.id = 'festBtn'; b.onclick = () => set(!on); d.appendChild(b); f.prepend(d) }
    // il menu audio viene creato da common.js subito dopo
    setTimeout(() => { const pop = document.getElementById('sfxPop'); if (!pop) return; const l = document.createElement('label'); l.className = 'festset'; l.innerHTML = '<input type="checkbox" id="festOn"> <span id="festL"></span>'; pop.appendChild(l); l.firstChild.onchange = e => set(e.target.checked); text() });
    draw(); PX.onLang(text);
    if (id === 'aprile') { addEventListener('click', prank, true); fishNote() }
  }
  document.addEventListener('DOMContentLoaded', mount);
  return api;
})();
