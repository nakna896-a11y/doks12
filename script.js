'use strict';
const $ = id => document.getElementById(id), sc = $('scene'), g = sc.getContext('2d');
const B = 120, RW = 7, LN = 3.5, SL = 13, TAU = Math.PI * 2, PI = Math.PI;
const S = { mode: 'auto', ag: 'D', on: false, run: false, paused: false, x: LN, y: -70, h: 0, px: LN, py: -70, speed: 0, steer: 0, rpm: 0, gear: 0, clutch: 0, hb: false, belt: false, sL: false, sR: false, haz: false, lights: false, wipers: false, horn: false, score: 100, time: 0, blink: 0, shake: 0, flash: 0, lastL: -99, tSp: 0, tLane: 0, minSp: 99, inZ: false, ent: null };
const keys = {}, cars = [], parts = [], peds = [], cd = {}, done = {};
const CARS = [{ n: 'Мала', ty: 1, col: [60, 140, 220], acc: 1.3, w: 1.65, l: 3.6, wb: 2.4, st: .75, fuel: 35, cons: .8, ch: 1.1 }, { n: 'Седан', ty: 0, col: [200, 60, 60], acc: 1, w: 1.8, l: 4.5, wb: 2.7, st: .6, fuel: 50, cons: 1, ch: 1.2 }, { n: 'Джип', ty: 2, col: [60, 90, 60], acc: .8, w: 1.95, l: 4.7, wb: 2.9, st: .5, fuel: 70, cons: 1.5, ch: 1.5 }];
Object.assign(S, { car: CARS[1], fuel: 50, high: false, dazzle: 0, nextAmb: 50, nextJ: 15, nextP: 1, ambSp: 0, lim: 50 });
Object.assign(S, { view: 0, dmg: 0, season: 0, revT: -99, nextAcc: 100, nextPol: 140, pol: null, lastFine: 0, lph: false, k0: null });
const trams = [], birds = [], STAT = []; let TP = [];
const TUN0 = 22, TUN1 = 98;
const hs = (a, b, c = 0) => { const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); };
const K = { 1: 130, 2: 75, 3: 52, 4: 39, 5: 31, R: 110 }, AC_ = { 1: 14, 2: 9, 3: 6, 4: 4.5, 5: 3.5, R: 6 };
const angd = (a, b) => ((a - b + PI) % TAU + TAU) % TAU - PI;
/* типи авто: w,l,b(верх кузова),t(верх кабіни),a,c(частка довжини кабіни),v(швидкість м/с) */
const TY = [{ w: 1.8, l: 4.5, b: .95, t: 1.45, a: .2, c: .7, v: 12 }, { w: 1.75, l: 3.9, b: .95, t: 1.5, a: .12, c: .92, v: 12 }, { w: 1.95, l: 4.7, b: 1.15, t: 1.8, a: .1, c: .92, v: 11 }, { w: 2, l: 5.3, b: 2.1, t: 0, v: 10 }, { w: 2.5, l: 11, b: 3.1, t: 0, v: 7 }, { w: 2.4, l: 8, b: 3.2, t: 0, v: 7.5 }, { w: 1.8, l: 4.5, b: .95, t: 1.45, a: .2, c: .7, v: 13, taxi: 1 }, { w: 1.85, l: 4.6, b: .95, t: 1.45, a: .2, c: .7, v: 13, police: 1 }];
const TPICK = [0, 0, 0, 1, 1, 2, 2, 3, 4, 5, 6, 7];
TY.push({ w: 2.1, l: 5.6, b: 2.2, t: 0, v: 17, amb: 1 }, { w: 2.5, l: 11, b: 3.1, t: 0, v: 7, sbus: 1 }, { w: .6, l: 1.7, b: 1, t: 0, v: 5, cyc: 1 }, { w: .6, l: 1.2, b: 1, t: 0, v: 5.5, cyc: 1, sco: 1 });
const COLS = [[190, 40, 40], [40, 100, 190], [230, 200, 50], [225, 225, 225], [50, 150, 80], [60, 60, 70], [150, 80, 170], [230, 130, 40]];
const BCOLS = [[200, 185, 150], [190, 130, 110], [160, 175, 195], [215, 215, 205], [150, 150, 160]];

/* ---------- правила міста ---------- */
function rule(i, j, ax) { if (hs(i, j, 10) > .93) return 'reg'; if (hs(i, j, 40) > .82) return 'round'; const k = ((i * 3 + j * 5) % 9 + 9) % 9; if (k < 3) return 'light'; if (k < 5) return ax === 'v' ? 'stop' : 'prio'; if (k === 5) return ax === 'h' ? 'stop' : 'prio'; if (k === 6) return ax === 'h' ? 'yield' : 'prio'; return 'equal'; }
const railB = (i, j) => hs(i, j, 9) > .93 || hs(i + 1, j, 9) > .93;
const tunB = (i, j) => hs(i, j, 22) > .93 || hs(i + 1, j, 22) > .93;
const dist_ = (i, j) => { const k = hs(Math.floor(i / 3), Math.floor(j / 3), 20); return k < .2 ? 'center' : k < .45 ? 'private' : k < .7 ? 'normal' : k < .85 ? 'industry' : 'water'; };
const isWater = (i, j) => dist_(i, j) === 'water' && hs(i, j, 21) > .35 && !(hs(i, j, 1) > .6 || hs(i, j, 60) > .8 || hs(i + 1, j, 7) > .82 || hs(i + 1, j, 80) > .85);
function segKind(x, y) { const i = Math.round(x / B), j = Math.floor(y / B), ry = y - j * B; if (Math.abs(x - i * B) >= RW) return null; if (hs(i, j, 22) > .93) return ry > TUN0 && ry < TUN1 ? 'tunnel' : null; if (ry <= RW + 2 || ry >= B - RW - 2) return null; return isWater(i - 1, j) && isWater(i, j) ? 'bridge' : null; }
const xoff = (i, j) => (((i * 7 + j * 3) % 50) + 50) % 50;
function xingClosed(i, j) { const u = (S.time + xoff(i, j)) % 50; return u > 4 && u < 24; }
function trainFront(i, j) { const u = (S.time + xoff(i, j)) % 50; return u >= 10 && u <= 23 ? (i - 1) * B + RW + (u - 10) * 22 : null; }
function curLimit() { const bi = Math.floor(S.x / B), bj = Math.floor(S.y / B); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const i = bi + a, j = bj + b; if (hs(i, j, 8) > .88 && S.x > i * B - 20 && S.x < (i + 1) * B + 20 && S.y > j * B - 20 && S.y < (j + 1) * B + 20) return 20; } const wi = Math.round(S.x / B), wj = Math.floor(S.y / B), wy = S.y - wj * B; if (isMall(Math.floor(S.x / B), Math.floor(S.y / B)) && !onRoad(S.x, S.y)) return 20; if (hs(wi, wj, 50) > .9 && !(hs(wi, wj, 22) > .93) && Math.abs(S.x - wi * B) < RW && wy > 25 && wy < 95) return 30; if (segKind(S.x, S.y)) return 40; return 50; }
function inStn(x, y) { const i = Math.round(x / B), j = Math.floor(y / B), rx = x - i * B, ry = y - j * B; return !(hs(i, j, 22) > .93) && rx < -RW - .5 && rx > -RW - 8 && ry >= 25 && ry <= 38 && hs(i, j, 7) > .82; }
function lightSt(i, j, ax) { const p = (S.time + (((i * 5 + j * 3) % 24) + 24) % 24) % 24; return ax === 'v' ? (p < 10 ? 'g' : p < 12 ? 'y' : 'r') : (p < 12 ? 'r' : p < 22 ? 'g' : 'y'); }
function laneOf(ax, dir, idx) { return ax === 'v' ? idx * B + (dir > 0 ? LN : -LN) : idx * B + (dir > 0 ? -LN : LN); }
function inBay(x, y) { const i = Math.round(x / B), j = Math.floor(y / B), rx = x - i * B, ry = y - j * B; if (rx > RW + .5 && rx < RW + 6.5 && ry >= 25 && ry <= 38 && hs(i, j, 1) > .6 && !(hs(i, j, 22) > .93)) return i + ',' + j; return null; }
const onRoad = (x, y) => { const mx = ((x % B) + B) % B, my = ((y % B) + B) % B; return Math.min(mx, B - mx) < RW || Math.min(my, B - my) < RW; };
const night = () => Math.max(0, Math.min(1, -Math.sin(S.time * TAU / 240) * 2));
const wxp = () => Math.floor(S.time / 80) % 6;
const raining = () => wxp() === 1 || wxp() === 4;
const foggy = () => wxp() === 3;
const slip = () => raining() || S.season === 2;

/* ---------- питання ---------- */
const QZ = {
  light: { q: 'Що означає жовтий сигнал світлофора?', o: ['Можна проїжджати без обмежень', 'Забороняє рух (за винятком випадку, коли зупинка неможлива без екстреного гальмування)', 'Дозволяє рух лише прямо'], a: 1, e: 'Жовтий забороняє рух, але якщо зупинитись можна лише різко — проїжджай.' },
  stop: { q: 'Що вимагає знак «Стоп»?', o: ['Зменшити швидкість і їхати далі', 'Зупинитись перед стоп-лінією та дати дорогу', 'Дати дорогу лише при наявності авто'], a: 1, e: 'Зупинка обов\'язкова перед стоп-лінією, навіть якщо дорога вільна.' },
  yield: { q: 'Що означає знак «Дати дорогу»?', o: ['Обов\'язково зупинитись', 'Поступитись транспорту на головній дорозі', 'Увімкнути аварійку'], a: 1, e: 'Треба дати дорогу транспорту на головній дорозі, зупинка — якщо потрібно.' },
  prio: { q: 'Що означає жовтий ромб з білою рамкою?', o: ['Головна дорога', 'Кінець населеного пункту', 'Небезпечний поворот'], a: 0, e: 'Знак «Головна дорога» дає перевагу на перехрестях.' },
  left: { q: 'Виконуючи лівий поворот на перехресті, водій повинен дати дорогу:', o: ['Лише пішоходам', 'Зустрічним авто, що їдуть прямо або праворуч', 'Нікому'], a: 1, e: 'Лівий поворот: поступись зустрічному транспорту, що їде прямо чи праворуч.' },
  uturn: { q: 'Розворот дозволено:', o: ['Де це не заборонено знаками, і він безпечний', 'Лише на перехрестях зі світлофором', 'Лише вночі'], a: 0, e: 'Розворот можна там, де не заборонено знаком/розміткою, і лише коли він безпечний.' },
  over: { q: 'Перед обгоном водій зобов\'язаний:', o: ['Увімкнути лівий поворотник і переконатися в безпеці', 'Просигналити і прискоритись', 'Увімкнути аварійку'], a: 0, e: 'Обгін починають з лівого поворотника і оцінки безпеки.' },
  park: { q: 'Що означає синій квадрат з літерою P?', o: ['Місце стоянки', 'Паркування заборонено', 'Автостанція'], a: 0, e: 'Знак «Місце стоянки» — тут дозволено паркування.' },
  equal: { q: 'На перехресті рівнозначних доріг ви повинні дати дорогу:', o: ['Транспорту, що наближається зліва', 'Транспорту, що наближається справа', 'Тому, хто їде швидше'], a: 1, e: 'Правило «перешкода справа»: на рівнозначних дорогах поступись тому, хто справа.' },
  reg: { q: 'Що означає сигнал регулювальника «права рука піднята вгору»?', o: ['Рух дозволено всім', 'Рух заборонено всім напрямкам', 'Рух дозволено лише прямо'], a: 1, e: 'Піднята вгору рука — рух заборонено всім; сигнали регулювальника важливіші за світлофор і знаки.' },
  ped: { q: 'Водій повинен зупинитися перед нерегульованим пішохідним переходом, якщо:', o: ['Пішохід вступив на проїзну частину або ось-ось вступить', 'Лише коли пішохід вже на вашій смузі', 'Лише коли немає інших авто'], a: 0, e: 'Треба дати дорогу пішоходам, які переходять або збираються перейти дорогу.' },
  rail: { q: 'Що робити, якщо шлагбаум залізничного переїзду опущено або горить червоний?', o: ['Проїхати швидко, якщо поїзда не видно', 'Зупинитись перед стоп-лінією та чекати', 'Об’їхати шлагбаум по зустрічній'], a: 1, e: 'Проїзд через закритий переїзд заборонений — завжди чекай відкриття.' },
  amb: { q: 'Що робити, почувши сирену спецтранспорту позаду?', o: ['Прискоритись', 'Зменшити швидкість і прийняти праворуч, дати дорогу', 'Нічого — це не мій клопіт'], a: 1, e: 'Водій зобов’язаний дати дорогу транспорту з синім або червоним маячком і сиреною.' },
  round: { q: 'Водій, що в’їжджає на перехрестя з круговим рухом, повинен:', o: ['Дати дорогу тим, хто вже рухається по колу', 'Мати перевагу над тими, хто на колі', 'Увімкнути аварійку'], a: 0, e: 'На колі перевагу мають ті, хто вже в ньому, якщо немає інших знаків.' },
  works: { q: 'Що робити, побачивши знак «Дорожні роботи»?', o: ['Зменшити швидкість і бути готовим об’їхати', 'Їхати як і раніше', 'Зупинитись і чекати'], a: 0, e: 'Зменши швидкість, дотримуйся обмежень і об’їжджай перешкоду з поворотником.' },
  tram: { q: 'Хто має перевагу при однаковому рівні доріг з трамваєм?', o: ['Трамвай', 'Автомобіль', 'Той, хто швидший'], a: 0, e: 'Трамвай має перевагу, а ще не можна перетинати колії перед ним.' },
  bus: { q: 'Що робити, коли автобус з дітьми зупинився з увімкненими аварійними вогнями?', o: ['Об’їхати на швидкості', 'Знизити швидкість, а за потреби зупинитись, щоб не наїхати на дітей', 'Просигналити'], a: 1, e: 'ПДР 18.9: біля транспорту зі знаком «Діти» з увімкненими вогнями знизь швидкість і за потреби зупинись.' },
  pol: { q: 'Інспектор показав жезлом зупинитись. Що робити?', o: ['Зупинитись і показати документи', 'Поїхати далі', 'Сперечатись'], a: 0, e: 'Вимога поліцейського обов’язкова: зупинись і надай документи (посвідчення, техпаспорт, страховку).' },
  tunnel: { q: 'Що обов’язково слід зробити, в’їжджаючи в тунель?', o: ['Увімкнути ближнє світло', 'Вимкнути фари', 'Збільшити швидкість'], a: 0, e: 'У тунелі потрібне ближнє світло, а обгін і зупинки заборонені.' },
  school: { q: 'Яка максимальна швидкість у зоні навчальних закладів (знак «Діти»)?', o: ['20 км/год', '30 км/год', '50 км/год'], a: 0, e: 'У зоні шкіл діє обмеження 20 км/год.' }
};

/* ---------- службові ---------- */
function can(k, t) { if ((cd[k] || 0) > S.time) return false; cd[k] = S.time + t; return true; }
let tt; function toast(m, c) { const T = $('toast'); T.textContent = m; T.className = c || ''; clearTimeout(tt); tt = setTimeout(() => T.textContent = '', 3500); }
function fine(n, msg, key, t) {
  if (key && !can(key, t)) return;
  S.score -= n; toast('−' + n + ' ' + msg, 'bad'); S.lastFine = S.time; $('score').textContent = 'Бали: ' + S.score;
  if (S.score <= 0 && S.run) { S.run = false; $('end').hidden = false; }
}
function showQuiz(k, force) {
  const q = QZ[k]; if (!q || EX || !S.run || S.paused || (!force && !can('quiz', 25))) return;
  const at = S.tpN;
  setTimeout(() => {
    if (at !== S.tpN || !S.run || EX || !$('sit').hidden) return; S.paused = true; $('qq').textContent = q.q; $('qe').textContent = ''; $('qc').hidden = true;
    const box = $('qo'); box.innerHTML = '';
    q.o.forEach((t, i) => {
      const b = document.createElement('button'); b.textContent = t;
      b.onclick = () => {
        [...box.children].forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('right'); });
        if (i === q.a) { S.score += 5; $('qe').textContent = '✅ Правильно! +5 балів. ' + q.e; } else { S.score -= 5; b.classList.add('wrong'); $('qe').textContent = '❌ Неправильно, −5 балів. ' + q.e; }
        $('score').textContent = 'Бали: ' + S.score; $('qc').hidden = false;
      };
      box.appendChild(b);
    });
    $('qc').onclick = () => { $('quiz').hidden = true; S.paused = false; if (S.score <= 0) { S.run = false; $('end').hidden = false; } };
    $('quiz').hidden = false;
  }, 600);
}

/* ---------- керування ---------- */
function setGear(v) {
  if (S.mode !== 'manual') return;
  if (v === -1 && Math.abs(S.speed) > 3) { toast('Задню передачу вмикай лише на зупинці', 'bad'); return; }
  if (S.on && S.clutch < .7 && v !== S.gear) { fine(1, 'Скрегіт коробки! Стисни зчеплення (Shift)', 'gr', 2); return; }
  S.gear = v;
}
function engine() {
  if (S.on) { S.on = false; toast('Двигун вимкнено'); return; }
  if (S.mode === 'manual' && S.gear !== 0 && S.clutch < .7) { toast('Вибери N (0) або стисни зчеплення (Shift)', 'bad'); return; }
  if (S.dmg >= 100) { toast('Двигун зламаний: натисни T і виклич евакуатор на СТО', 'bad'); return; }
  if (S.fuel <= 0) { toast('Бензин закінчився! Потрібна заправка', 'bad'); return; }
  S.on = true; S.rpm = 900; toast('Двигун запущено', 'ok');
}
function act(a) {
  if (a === 'engine') engine();
  else if (a === 'sL') { S.sL = !S.sL; if (S.sL) S.sR = false; }
  else if (a === 'sR') { S.sR = !S.sR; if (S.sR) S.sL = false; }
  else if (a === 'belt') { S.belt = !S.belt; toast(S.belt ? 'Ремінь пристебнуто' : 'Ремінь відстебнуто'); }
  else if (a === 'hb') { S.hb = !S.hb; toast(S.hb ? 'Ручник піднято' : 'Ручник опущено'); }
  else S[a] = !S[a];
}
document.querySelectorAll('[data-a]').forEach(b => {
  if (b.dataset.a === 'horn') { b.onpointerdown = () => S.horn = true; b.onpointerup = b.onpointerleave = () => S.horn = false; } else b.onclick = () => act(b.dataset.a);
});
const MAP = { KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' };
addEventListener('keydown', e => {
  keys.Shift = e.shiftKey; const c = e.code;
  if (c.startsWith('Arrow') || c === 'Space') e.preventDefault();
  if (MAP[c]) keys[MAP[c]] = true; if (c.startsWith('Arrow')) keys[c] = true;
  if (e.repeat) return;
  const man = S.mode === 'manual';
  if (c === 'Space') act('hb'); else if (c === 'KeyI' || c === 'Enter') act('engine');
  else if (c === 'KeyQ') act('sL'); else if (c === 'KeyE') act('sR'); else if (c === 'KeyH') act('haz');
  else if (c === 'KeyL') act('lights'); else if (c === 'KeyV') act('wipers'); else if (c === 'KeyB') act('belt'); else if (c === 'KeyC') S.horn = true; else if (c === 'KeyK') act('high'); else if (c === 'KeyF') { S.view = (S.view + 1) % 3; toast(['Вид із салону', 'Вид з капота', 'Вид ззовні'][S.view]); }
  else if (man && /^Digit[0-5]$/.test(c)) setGear(+c[5]); else if (man && c === 'KeyR') setGear(-1);
});
addEventListener('keyup', e => { keys.Shift = e.shiftKey; if (MAP[e.code]) keys[MAP[e.code]] = false; if (e.code.startsWith('Arrow')) keys[e.code] = false; if (e.code === 'KeyC') S.horn = false; });

/* ---------- звук ---------- */
let AC, osc, gn, hosc, hgn, sosc, sgn, ngn;
function audioInit() {
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    osc = AC.createOscillator(); osc.type = 'sawtooth'; gn = AC.createGain(); gn.gain.value = 0; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; osc.connect(lp); lp.connect(gn); gn.connect(AC.destination); const o2 = AC.createOscillator(); o2.type = 'triangle'; o2.connect(gn); o2.start(); S.o2 = o2; const h2 = AC.createOscillator(); h2.type = 'square'; h2.frequency.value = 525; S.h2 = AC.createGain(); S.h2.gain.value = 0; h2.connect(S.h2); S.h2.connect(AC.destination); h2.start(); osc.start();
    hosc = AC.createOscillator(); hosc.type = 'square'; hosc.frequency.value = 420; hgn = AC.createGain(); hgn.gain.value = 0; hosc.connect(hgn); hgn.connect(AC.destination); hosc.start();
    sosc = AC.createOscillator(); sosc.type = 'sine'; sgn = AC.createGain(); sgn.gain.value = 0; sosc.connect(sgn); sgn.connect(AC.destination); sosc.start();
    const nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), nd = nb.getChannelData(0); for (let q = 0; q < nd.length; q++) nd[q] = Math.random() * 2 - 1;
    const ns = AC.createBufferSource(); ns.buffer = nb; ns.loop = true; const fl = AC.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 3200; fl.Q.value = .4; ngn = AC.createGain(); ngn.gain.value = 0; ns.connect(fl); fl.connect(ngn); ngn.connect(AC.destination); ns.start();
  } catch (e) { }
}
function thud() { if (!AC) return; try { const o = AC.createOscillator(), v = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = 70; v.gain.setValueAtTime(.3, AC.currentTime); v.gain.exponentialRampToValueAtTime(.001, AC.currentTime + .5); o.connect(v); v.connect(AC.destination); o.start(); o.stop(AC.currentTime + .5); } catch (e) { } }

/* ---------- ДТП / частинки ---------- */
function burst(x, y, n) { for (let k = 0; k < n; k++) parts.push({ x, y, z: .5 + Math.random() * .6, vx: (Math.random() - .5) * 9, vy: (Math.random() - .5) * 9, vz: Math.random() * 5, l: 1 + Math.random() * 1.5, m: 2.5, s: Math.random() < .45 }); }
function circles(a) { const s = Math.sin(a.h), c = Math.cos(a.h), r = a.w * .6; return [-.33, 0, .33].map(k => [a.x + s * a.l * k, a.y + c * a.l * k, r]); }
function hit(a, b) { if (Math.hypot(a.x - b.x, a.y - b.y) > (a.l + b.l) / 2 + 1) return false; for (const p of circles(a)) for (const q of circles(b)) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < p[2] + q[2]) return true; return false; }
function crashCar(c) { if (c.cr) return; c.cr = true; c.crt = 9; c.v = 0; c.brake = false; }

/* ---------- ШІ транспорт ---------- */
function newCar(first) {
  for (let t = 0; t < 14; t++) {
    const ax = Math.random() < .5 ? 'v' : 'h', dir = Math.random() < .5 ? 1 : -1;
    const p = (ax === 'v' ? S.y : S.x) + (Math.random() < .5 ? -1 : 1) * ((first ? 40 : 140) + Math.random() * 120);
    const idx = Math.round((ax === 'v' ? S.x : S.y) / B) + ((Math.random() * 5 | 0) - 2), m = ((p % B) + B) % B;
    if (Math.min(m, B - m) < 30) continue;
    const cyc = Math.random() < .07, L = laneOf(ax, dir, idx) + (cyc ? (ax === 'v' ? (dir > 0 ? 2.2 : -2.2) : (dir > 0 ? -2.2 : 2.2)) : 0), x = ax === 'v' ? L : p, y = ax === 'v' ? p : L;
    if (Math.hypot(x - S.x, y - S.y) < 40) continue;
    if (cars.some(o => Math.hypot(o.x - x, o.y - y) < 16)) continue;
    const ty = cyc ? (Math.random() < .4 ? 11 : 10) : Math.random() < .06 ? 9 : TPICK[Math.random() * TPICK.length | 0], T = TY[ty];
    const nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
    cars.push({ ty, cyc: !!T.cyc, sbus: !!T.sbus, w: T.w, l: T.l, col: COLS[Math.random() * COLS.length | 0], cv: T.v + Math.random() * 2, x, y, h: ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2), v: 0, axis: ax, dir, L, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: pick(), go: false, wt: 0 });
    return;
  }
}
const pick = () => { const r = Math.random(); return r < .6 ? 's' : r < .85 ? 'r' : 'l'; };
function busy(i, j, me, left) {
  const cx = i * B, cy = j * B;
  for (const o of cars.concat([PL()])) {
    if (o === me) continue; const dx = o.x - cx, dy = o.y - cy, dc = Math.hypot(dx, dy);
    if (dc < RW + 4 && (o.cr || o.v > .3 || o.mode === 'turn')) return true;
    if (dc < 35 && o.v > 3 && (cx - o.x) * Math.sin(o.h) + (cy - o.y) * Math.cos(o.h) > 0) { const dh = Math.abs(angd(o.h, me.h)); if (dh > .8 && dh < 2.4) return true; if (left && dh >= 2.4) return true; }
  }
  return false;
}
const PL = () => ({ x: S.x, y: S.y, h: S.h, v: Math.abs(S.speed) / 3.6, l: S.car.l, w: S.car.w, player: true });
function blip(f, d, ty, v) { if (!AC) return; try { const o = AC.createOscillator(), g2 = AC.createGain(); o.type = ty || 'square'; o.frequency.value = f; g2.gain.setValueAtTime(v || .06, AC.currentTime); g2.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.connect(g2); g2.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) { } }
function hurt(n) { breakPart(n); S.dmg = Math.min(100, S.dmg + n); if (S.dmg >= 50 && can('dm', 20)) toast('Авто сильно пошкоджене! Їдь на СТО', 'bad'); }
function buildStatics() {
  STAT.length = 0; const ci = Math.round(S.x / B), cj = Math.round(S.y / B);
  for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) {
    const cx = i * B, cy = j * B;
    if (isMall(i, j)) mallCars(i, j);
    if (hs(i, j, 22) > .93) continue;
    if (hs(i, j, 50) > .9) for (let k = 0; k < 6; k++) STAT.push({ x: cx + 3.5, y: cy + 47.5 + 5 * k, h: 0, l: 5, w: 3.2, ob: 1, v: 0 });
    if (hs(i, j, 1) > .6) for (const k of [0, 2]) STAT.push({ x: cx + RW + 3.5, y: cy + 25 + 3.25 * k + 1.625, h: PI / 2, l: 4.4, w: 1.8, v: 0, ty: (i + j + k) % 4 ? 0 : 1, col: COLS[((i * 3 + j + k) % 8 + 8) % 8], brake: false, dmg: 0 });
    if (hs(i, j, 60) > .8) for (const y of [71.5, 83.8]) STAT.push({ x: cx + RW + 2.2, y: cy + y, h: 0, l: 4.5, w: 1.8, v: 0, ty: 0, col: COLS[((i + j + (y | 0)) % 8 + 8) % 8], brake: false, dmg: 0 });
  }
}
function roadAhead(d) {
  const ax = Math.abs(Math.cos(S.h)) > .7 ? 'v' : 'h', dir = ax === 'v' ? Math.sign(Math.cos(S.h)) : Math.sign(Math.sin(S.h));
  const p = (ax === 'v' ? S.y : S.x) + dir * d, idx = Math.round((ax === 'v' ? S.x : S.y) / B), m = ((p % B) + B) % B;
  return Math.min(m, B - m) < 30 ? null : { ax, dir, idx, p };
}
function spawnAccident() {
  const r = roadAhead(170); if (!r) return false; const { ax, dir, idx, p } = r, L = laneOf(ax, dir, idx), nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
  const mk = (q, ty) => { const pp = p + dir * q, x = ax === 'v' ? L : pp, y = ax === 'v' ? pp : L; return { ty, w: TY[ty].w, l: TY[ty].l, col: COLS[Math.random() * 8 | 0], cv: 0, x, y, h: (ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2)) + (Math.random() - .5) * .7, v: 0, axis: ax, dir, L, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: 's', go: false, wt: 0, cr: true, crt: 60 }; };
  cars.push(mk(0, 0), mk(6, 2)); toast('🚧 ДТП попереду! Об’їдь із лівим поворотником (Q)', 'bad'); return true;
}
function spawnPol() {
  const r = roadAhead(95); if (!r) return false; const { ax, dir, idx, p } = r, off = RW + .8;
  const x = ax === 'v' ? idx * B + dir * off : p, y = ax === 'v' ? p : idx * B - dir * off, h = ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2);
  S.pol = { x, y, done: false, car: { ty: 7, w: 1.85, l: 4.6, col: [235, 235, 240], x: ax === 'v' ? x - dir * 1.8 : x - dir * 6, y: ax === 'v' ? y - dir * 6 : y + dir * 1.8, h, brake: false, dmg: 0 } };
  toast('👮 Поліцейський вимагає зупинитись жезлом!', 'bad'); return true;
}
function extra2(dt, sp) {
  const fx = Math.sin(S.h), fy = Math.cos(S.h), me = PL();
  const ph = S.blink < .45; if ((S.sL || S.sR || S.haz) && ph !== S.lph) blip(ph ? 1200 : 900, .04, 'square', .03); S.lph = ph;
  if (S.speed < -.3 && S.blink < dt) blip(1000, .3, 'sine', .05); if (S.speed < -.5) S.revT = S.time;
  if (S.dmg > 30 && Math.random() < dt * 10) parts.push({ x: S.x + fx * 2, y: S.y + fy * 2, z: 1, vx: 0, vy: 0, vz: 1.2, l: 1.5, m: 2.5, s: false });
  if (S.dmg > 50 && sp > 5) S.h += .03 * dt * sp / 30;
  if (S.dmg >= 100 && S.on) { S.on = false; toast('Двигун зламався! Натисни T і виклич евакуатор на СТО', 'bad'); }
  for (const o of STAT) if (obb(PL(), o)) {
    const hard = Math.abs(S.speed); S.x = S.px; S.y = S.py; S.h = S.ph0; S.speed *= -.2;
    if (can('st', 1.2)) { S.shake = Math.min(1, .25 + hard / 20); S.flash = S.shake * .8; burst((o.x + S.x) / 2, (o.y + S.y) / 2, 8); thud(); if (hard > 4 && !EX) hurt(Math.min(20, 3 + hard * .6)); if (EX && !EX.res) examEnd(false, o.ob ? 'Ти зачепив огородження.' : 'Ти зачепив сусіднє авто.'); else fine(hard > 4 ? 10 : 3, o.ob ? 'Наїзд на огородження робіт!' : 'Зачепив припарковане авто!'); }
    break;
  }
  const cj = Math.round(S.y / B);
  if (trams.length < 2 && can('tsp', 6)) for (let j = cj - 2; j <= cj + 2; j++) if (hs(j, 0, 30) > .72) { const dir = Math.random() < .5 ? 1 : -1; trams.push({ x: S.x - dir * 220, y: j * B, dir, v: 0, st: 0 }); break; }
  TP = [];
  for (let n = trams.length - 1; n >= 0; n--) {
    const t = trams[n]; let tv = 8;
    if (t.st > 0) { t.st -= dt; tv = 0; } else { const ax_ = t.x + t.dir * 1.5, sx = (t.dir > 0 ? Math.ceil((ax_ - B / 2) / B) : Math.floor((ax_ - B / 2) / B)) * B + B / 2, dd = (sx - t.x) * t.dir; if (dd < 18) tv = Math.max(1.5, dd * .5); if (dd < .4) { t.st = 7; t.v = 0; } }
    for (const o of cars.concat([me])) { const f = (o.x - t.x) * t.dir; if (f > 0 && f < 25 && Math.abs(o.y - t.y) < 2.4) tv = 0; }
    t.v += Math.max(-8 * dt, Math.min(2 * dt, tv - t.v)); t.x += t.dir * t.v * dt;
    if (Math.abs(t.x - S.x) > 330) { trams.splice(n, 1); continue; }
    for (let k = 0; k < 5; k++) TP.push({ x: t.x - t.dir * k * 4.2, y: t.y, h: t.dir > 0 ? PI / 2 : -PI / 2, l: 4.4, w: 2.4, v: t.v });
  }
  for (const p of TP) if (hit(me, p) && can('tr2', 2)) { S.speed = 0; S.shake = 1; S.flash = 1; burst(S.x, S.y, 30); thud(); hurt(35); fine(40, 'Зіткнення з трамваєм!'); showQuiz('tram', true); break; }
  if (S.time > S.nextAcc && sp > 5 && onRoad(S.x, S.y)) S.nextAcc = spawnAccident() ? S.time + 110 + Math.random() * 60 : S.time + 4;
  if (S.time > S.nextPol && sp > 5 && onRoad(S.x, S.y) && !S.pol) S.nextPol = spawnPol() ? S.time + 150 + Math.random() * 60 : S.time + 4;
  if (S.pol) {
    const p = S.pol, dx = p.x - S.x, dy = p.y - S.y, f = dx * fx + dy * fy, d = Math.hypot(dx, dy);
    if (!p.done && d < 16 && sp < 1.5) { p.done = true; setTimeout(polCheck, 500); }
    else if (!p.done && f < -6 && sp > 3) { fine(30, 'Не виконав вимогу поліцейського!'); S.pol = null; }
    else if ((p.done && d > 40) || d > 300) S.pol = null;
  }
  for (const c of cars) if (c.cyc) { const dx = c.x - S.x, dy = c.y - S.y, f = dx * fx + dy * fy, r = dx * Math.cos(S.h) - dy * Math.sin(S.h); if (Math.abs(f) < 3 && Math.abs(r) < 1.6 && sp > 10 && can('cy', 3)) fine(10, 'Надто близько до велосипедиста чи самоката!'); }
  while (birds.length < 12) { const i = Math.round(S.x / B) + (Math.random() * 3 | 0) - 1, sd = Math.random() < .5 ? 1 : -1; birds.push({ x: i * B + sd * (RW + 3 + Math.random() * 4), y: S.y + (Math.random() - .5) * 120, z: .1, fl: false, vx: 0, vy: 0, vz: 0 }); }
  for (let i = birds.length - 1; i >= 0; i--) { const b = birds[i]; if (!b.fl && Math.hypot(b.x - S.x, b.y - S.y) < 11) { b.fl = true; b.vx = (Math.random() - .5) * 6; b.vy = (Math.random() - .5) * 6; b.vz = 3 + Math.random() * 3; } if (b.fl) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; } if (b.z > 14 || Math.hypot(b.x - S.x, b.y - S.y) > 150) birds.splice(i, 1); }
  const sk = segKind(S.x, S.y); S.inTun = sk === 'tunnel';
  if (sk === 'tunnel' && !S.lights && sp > 5) fine(5, 'У тунелі вмикай ближнє світло!', 'tl', 8);
  if (sk && sp < 1 && S.on && can('stp', 8)) fine(5, 'Зупинка на мосту/в тунелі заборонена!');
  if (sk !== S.k0 && sk) { toast(sk === 'tunnel' ? 'Тунель: фари, 40 км/год, без обгону й зупинок' : 'Міст: 40 км/год, без обгону й зупинок'); if (sk === 'tunnel') showQuiz('tunnel'); } S.k0 = sk;
}
function approachers(i, j, me, fromRight) {
  const cx = i * B, cy = j * B;
  for (const o of cars.concat([PL()])) {
    if (o === me || o.amb || (o.player && me.player)) continue;
    const dc = Math.hypot(o.x - cx, o.y - cy); if (dc > 32 || dc < 3) continue;
    if ((cx - o.x) * Math.sin(o.h) + (cy - o.y) * Math.cos(o.h) <= 0) continue;
    if (!(o.v > .3 || o.wt > 0)) continue;
    const dh = Math.abs(angd(o.h, me.h)); if (dh < .8 || dh > 2.4) continue;
    if (fromRight && (o.x - me.x) * Math.cos(me.h) - (o.y - me.y) * Math.sin(me.h) <= 0) continue;
    return true;
  }
  return false;
}
function spawnPed() {
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B), i = ci + ((Math.random() * 5 | 0) - 2), j = cj + ((Math.random() * 5 | 0) - 2), q = Math.random() * 4 | 0;
  const hd = q * PI / 2, dx = Math.sin(hd), dy = Math.cos(hd), rx = Math.cos(hd), ry = -Math.sin(hd), ax = Math.abs(dx) > .5 ? 'h' : 'v', rl = rule(i, j, ax);
  if ((rl === 'light' || rl === 'reg') && lightSt(i, j, ax) !== 'r') return;
  const a = RW + 3.75, px = i * B - dx * a, py = j * B - dy * a, sd = Math.random() < .5 ? 1 : -1, r = Math.random(), kind = r < .2 ? 1 : r < .3 ? 2 : r < .4 ? 4 : 0;
  if (Math.hypot(px - S.x, py - S.y) > 130) return;
  peds.push({ x: px + rx * 8.3 * sd, y: py + ry * 8.3 * sd, tx: px - rx * 8.3 * sd, ty: py - ry * 8.3 * sd, k: kind, sp: [1.3, 1.9, .9, 3.5, 1][kind], col: ['#c0392b', '#2980b9', '#27ae60', '#f1c40f', '#8e44ad', '#ecf0f1'][Math.random() * 6 | 0], ph: Math.random() * 6, cw: true });
}
function jay(dog) {
  const i = Math.round(S.x / B), j = Math.round(S.y / B), dxz = Math.abs(S.x - i * B), dyz = Math.abs(S.y - j * B);
  if (dxz < RW === dyz < RW) return;
  const f = 30 + Math.random() * 30, px = S.x + Math.sin(S.h) * f, py = S.y + Math.cos(S.h) * f, sd = Math.random() < .5 ? 1 : -1, kid = false;
  let p;
  if (dxz < RW) { const m = ((py % B) + B) % B; if (Math.min(m, B - m) < RW + 6) return; p = { x: i * B + sd * (RW + 1), y: py, tx: i * B - sd * (RW + 1), ty: py }; }
  else { const m = ((px % B) + B) % B; if (Math.min(m, B - m) < RW + 6) return; p = { x: px, y: j * B + sd * (RW + 1), tx: px, ty: j * B - sd * (RW + 1) }; }
  Object.assign(p, dog ? { k: 3, sp: 3.5, col: '#8a5a2b', ph: 0, cw: false } : { k: kid ? 1 : 0, sp: kid ? 3.2 : 1.9, col: kid ? '#ff5fa0' : '#2c3e50', ph: 0, cw: false }); peds.push(p); toast(dog ? '🐕 Собака вибігла на дорогу!' : '⚠ Пішохід вибіг на дорогу!', 'bad');
}
function spawnAmb() {
  const ax = Math.abs(Math.cos(S.h)) > .7 ? 'v' : 'h', dir = ax === 'v' ? Math.sign(Math.cos(S.h)) : Math.sign(Math.sin(S.h));
  const p = (ax === 'v' ? S.y : S.x) - dir * 140, idx = Math.round((ax === 'v' ? S.x : S.y) / B), m = ((p % B) + B) % B;
  if (Math.min(m, B - m) < 30 || cars.some(c => c.amb)) return false;
  const L = idx * B, x = ax === 'v' ? L : p, y = ax === 'v' ? p : L, nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
  cars.push({ ty: 8, w: 2.1, l: 5.6, col: [255, 255, 255], cv: 17, x, y, h: ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2), v: 12, axis: ax, dir, L, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: 's', go: false, wt: 0, amb: true });
  toast('🚑 Швидка позаду! Прийми праворуч і зменш швидкість', 'bad'); return true;
}
function extra(dt, sp) {
  S.dazzle = Math.max(0, S.dazzle - dt * .8); const cr = S.car, fx = Math.sin(S.h), fy = Math.cos(S.h);
  if (S.on) { S.fuel -= (.01 + (keys.ArrowUp ? .05 : 0) + S.rpm / 8000 * .02) * cr.cons * dt; if (S.fuel < 8 && S.fuel > 0 && can('lf', 40)) toast('Мало бензину! Шукай АЗС ⛽', 'bad'); if (S.fuel <= 0) { S.fuel = 0; S.on = false; toast('Бензин закінчився!', 'bad'); } }
  if (inStn(S.x, S.y) && sp < 1 && !S.on && S.fuel < cr.fuel) { S.fuel = Math.min(cr.fuel, S.fuel + 18 * dt); if (can('rf', 3)) toast('Заправляю авто...', 'ok'); }
  if (!EX && S.time > S.nextP) { S.nextP = S.time + 1.5; if (peds.length < 12) spawnPed(); }
  if (!EX && S.time > S.nextJ) { S.nextJ = S.time + 18 + Math.random() * 15; jay(Math.random() < .35 ? 3 : 0); }
  const me = PL();
  for (let i = peds.length - 1; i >= 0; i--) {
    const p = peds[i];
    if (p.hit) { p.ht -= dt; if (p.ht < 0) peds.splice(i, 1); continue; }
    const dx = p.tx - p.x, dy = p.ty - p.y, dd = Math.hypot(dx, dy);
    if (dd < .3 || Math.hypot(p.x - S.x, p.y - S.y) > 260) { peds.splice(i, 1); continue; }
    p.x += dx / dd * p.sp * dt; p.y += dy / dd * p.sp * dt; p.ph += dt * p.sp * 4;
    const rx = p.x - S.x, ry = p.y - S.y, f = rx * fx + ry * fy, r = rx * Math.cos(S.h) - ry * Math.sin(S.h);
    if (sp > 2 && circles(me).some(c => Math.hypot(c[0] - p.x, c[1] - p.y) < c[2] + .35)) { p.hit = true; p.ht = 3; burst(p.x, p.y, 20); S.shake = 1; S.flash = 1; thud(); S.speed *= .2; fine(p.k === 3 ? 15 : 40, p.k === 3 ? 'Збито собаку!' : 'Збито пішохода!'); hurt(8); continue; }
    if (p.cw && onRoad(p.x, p.y) && sp > 8 && f > 0 && f < 10 && Math.abs(r) < 6 && can('ped', 4)) { fine(20, 'Не пропустив пішохода на переході!'); showQuiz('ped'); }
  }
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B);
  for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (let q = 0; q < 4; q++) if (hs(i, j, 11 + q) > .85) {
    const hd = q * PI / 2, dx = Math.sin(hd), dy = Math.cos(hd), px = i * B - dx * (SL + 55) + Math.cos(hd) * (RW + 1.5), py = j * B - dy * (SL + 55) - Math.sin(hd) * (RW + 1.5);
    if (Math.hypot(px - S.x, py - S.y) < 8 && fx * dx + fy * dy > .7 && sp > curLimit() + 8 && can('cam', 8)) { S.dazzle = .8; fine(15, 'Камера зафіксувала перевищення швидкості!'); }
  }
  if (S.time > S.nextAmb && sp > 5 && onRoad(S.x, S.y)) S.nextAmb = spawnAmb() ? S.time + 80 + Math.random() * 40 : S.time + 3;
  const ri = Math.round(S.x / B), rj = Math.round((S.y - 60) / B), y0 = rj * B + 60;
  if (hs(ri, rj, 9) > .93 && Math.abs(S.x - ri * B) < RW && Math.abs(S.y - y0) < 4) {
    const tf = trainFront(ri, rj);
    if (tf !== null && S.x > tf - 40 && S.x < tf + 4) { S.speed = 0; burst(S.x, S.y, 40); S.shake = 1; S.flash = 1; thud(); fine(50, 'Зіткнення з поїздом!', 'tr', 6); }
    else if (xingClosed(ri, rj) && sp > 3 && can('rl', 6)) { fine(25, 'Проїзд на закритий переїзд!'); showQuiz('rail'); }
  }
  if (S.high && night() > .4) for (const c of cars) { if (c.amb) continue; const dx = c.x - S.x, dy = c.y - S.y, f = dx * fx + dy * fy, r = dx * Math.cos(S.h) - dy * Math.sin(S.h); if (f > 5 && f < 80 && Math.abs(r) < 10 && Math.abs(angd(c.h, S.h)) > 2.5 && can('dz', 8)) { S.dazzle = .7; fine(3, 'Дальнє світло засліплює зустрічних! Перемкни на ближнє (K)'); } }
}
function startTurn(c) {
  const cx = c.ni * B, cy = c.nj * B, nh = c.plan === 's' ? c.h : c.h + (c.plan === 'r' ? PI / 2 : -PI / 2);
  const ax = Math.abs(Math.sin(nh)) > .5 ? 'h' : 'v', dir = ax === 'h' ? Math.sign(Math.sin(nh)) : Math.sign(Math.cos(nh));
  const off = c.cyc ? (ax === 'v' ? (dir > 0 ? 2.2 : -2.2) : (dir > 0 ? -2.2 : 2.2)) : 0;
  const L2 = (c.amb ? (ax === 'v' ? c.ni : c.nj) * B : laneOf(ax, dir, ax === 'v' ? c.ni : c.nj)) + off;
  const P0 = [c.x, c.y], P2 = ax === 'v' ? [L2, cy + dir * RW] : [cx + dir * RW, L2];
  let P1 = [(P0[0] + P2[0]) / 2, (P0[1] + P2[1]) / 2]; if (c.plan !== 's') P1 = c.axis === 'v' ? [c.L, L2] : [L2, c.L];
  const pts = [];
  if (rule(c.ni, c.nj, c.axis) === 'round' && !c.amb) {
    const an = p => Math.atan2(p[0] - cx, p[1] - cy), a0 = an(P0), a1 = an(P2), da = ((a0 - a1) % TAU + TAU) % TAU, n = Math.max(1, Math.ceil(da / .3));
    pts.push(P0); for (let k = 0; k <= n; k++) { const a = a0 - da * k / n; pts.push([cx + Math.sin(a) * 5.25, cy + Math.cos(a) * 5.25]); } pts.push(P2); c.rb = true;
  } else { for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]); } c.rb = false; }
  c.poly = pts; c.cum = [0]; for (let k = 1; k < pts.length; k++) c.cum.push(c.cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) + .001);
  c.s = 0; c.len = c.cum[c.cum.length - 1]; c.nax = ax; c.ndir = dir; c.nL = L2; c.nh = nh; c.mode = 'turn';
}
function aiStep(c, dt, veh) {
  if (c.cr) { c.crt -= dt; if (Math.random() < dt * 8) parts.push({ x: c.x, y: c.y, z: 1, vx: 0, vy: 0, vz: 1.3, l: 2, m: 2.5, s: false }); return; }
  let vt = c.cv, stop = false, blockP = false;
  if (c.panic !== undefined) { if (c.panic > 0) c.panic -= dt; else if (c.stopFor > 0) { if (!c.warned) { c.warned = 1; toast('🛑 Авто попереду різко гальмує!', 'bad'); noise(.5, 1500, .14); } c.stopFor -= dt; c.v = Math.max(0, c.v - 7.5 * dt); c.brake = true; if (c.axis === 'v') c.y += c.dir * c.v * dt; else c.x += c.dir * c.v * dt; return; } else delete c.panic; } c.stk = c.v < .3 ? (c.stk || 0) + dt : 0;
  const fx = Math.sin(c.h), fy = Math.cos(c.h), rx = Math.cos(c.h), ry = -Math.sin(c.h);
  for (const o of veh) { if (o === c) continue; const dx = o.x - c.x, dy = o.y - c.y, f = dx * fx + dy * fy, r = dx * rx + dy * ry; if (o.player && f > 0 && f < 12 && Math.abs(r) < 2.4) blockP = true; if (f > 0 && f < 35 && Math.abs(r) < 2.4) vt = Math.min(vt, Math.max(0, f - (c.l + o.l) / 2 - 3) * .9); }
  if (blockP && c.v < .3) { c.hk = (c.hk || 0) + dt; if (c.hk > 3) { c.hk = -4; honk(c.x, c.y); } } else c.hk = 0;
  if (c.mode === 'lane') {
    const dist = c.axis === 'v' ? (c.nj * B - c.y) * c.dir : (c.ni * B - c.x) * c.dir, ds = dist - (SL + c.l / 2 + .5), r = rule(c.ni, c.nj, c.axis);
    if (c.plan !== 's') vt = Math.min(vt, 8);
    if (c.sbus && dist > 45) { if (c.bt === undefined) c.bt = 12 + Math.random() * 20; c.bt -= dt; if (c.bt < 0 && !(c.stp > 0)) c.stp = 10; if (c.stp > 0) { vt = 0; if (c.v < .3) { c.stp -= dt; if (!c.kids) { c.kids = 1; for (let q = 0; q < 3; q++) { const sx = c.x + rx * 2.2 + (Math.random() - .5) * 3 * fx, sy = c.y + ry * 2.2 + (Math.random() - .5) * 3 * fy; peds.push({ x: sx, y: sy, tx: sx + rx * 9, ty: sy + ry * 9, k: 1, sp: 1.8, col: ['#ff5fa0', '#3fd0ff', '#ffd83f'][q], ph: q, cw: false }); } } } if (c.stp <= 0) { c.bt = 30 + Math.random() * 30; c.kids = 0; c.stp = 0; } } }
    if (c.axis === 'v' && !c.amb) { const sg = c.dir > 0 ? c.nj - 1 : c.nj; if (hs(c.ni, sg, 9) > .93) { const dd = (sg * B + 60 - c.y) * c.dir; if (dd > 0 && dd < 70 && xingClosed(c.ni, sg)) vt = Math.min(vt, Math.sqrt(2 * 3.5 * Math.max(0, dd - 9))); } }
    if (ds > -3 && !c.amb) {
      if (r === 'round' && ds < 30) { vt = Math.min(vt, 8); if (busy(c.ni, c.nj, c, false) && c.wt < 8) { stop = true; if (c.v < .5) c.wt += dt; } }
      if (r === 'equal' && ds < 25) { vt = Math.min(vt, 7); if (approachers(c.ni, c.nj, c, true) && c.wt < 5) { stop = true; if (c.v < .5) c.wt += dt; } }
      if (r === 'light' || r === 'reg') { const st = lightSt(c.ni, c.nj, c.axis); if (st === 'r' || (st === 'y' && ds > c.v * c.v / 8 + 2)) stop = true; }
      if ((r === 'stop' || r === 'yield') && !c.go) { stop = true; if (ds < 1 && c.v < .4) { c.wt += dt; if (c.wt > (r === 'stop' ? 1 : .2) && !busy(c.ni, c.nj, c, c.plan === 'l')) { c.go = true; c.wt = 0; } } }
      if (c.plan === 'l' && ds < 3 && !c.go && r !== 'stop' && r !== 'yield' && busy(c.ni, c.nj, c, true)) stop = true;
      if (stop) vt = Math.min(vt, ds <= .3 ? 0 : Math.sqrt(2 * 3.5 * ds));
    }
    c.v += Math.max(-6 * dt, Math.min(2.2 * dt, vt - c.v)); c.brake = vt < c.v - .3 || stop && c.v < 2;
    if (c.axis === 'v') c.y += c.dir * c.v * dt; else c.x += c.dir * c.v * dt;
    if (dist <= RW) startTurn(c);
  } else {
    vt = Math.min(vt, c.rb ? 6 : c.plan === 's' ? c.cv : 6.5); c.v += Math.max(-6 * dt, Math.min(2.2 * dt, vt - c.v)); c.brake = false;
    c.s = Math.min(c.len, c.s + c.v * dt); let k = 1; while (k < c.cum.length - 1 && c.cum[k] < c.s) k++;
    const A = c.poly[k - 1], Bp = c.poly[k], f = (c.s - c.cum[k - 1]) / (c.cum[k] - c.cum[k - 1]);
    c.x = A[0] + (Bp[0] - A[0]) * f; c.y = A[1] + (Bp[1] - A[1]) * f; c.h = Math.atan2(Bp[0] - A[0], Bp[1] - A[1]);
    if (c.s >= c.len) { const ci = c.ni, cj = c.nj; c.mode = 'lane'; c.axis = c.nax; c.dir = c.ndir; c.L = c.nL; c.h = c.nh; c.ni = c.axis === 'v' ? ci : ci + c.dir; c.nj = c.axis === 'v' ? cj + c.dir : cj; c.plan = c.amb ? 's' : pick(); c.go = false; c.wt = 0; }
  }
}

/* ---------- фізика гравця ---------- */
function update(dt) {
  S.time += dt; S.blink = (S.blink + dt) % .9; S.shake = Math.max(0, S.shake - dt * 1.5); S.flash = Math.max(0, S.flash - dt * 2.5);
  const man = S.mode === 'manual', up = keys.ArrowUp ? 1 : 0, dn = keys.ArrowDown ? 1 : 0;
  let thr, br, d;
  if (man) { thr = up; br = dn; d = S.gear === -1 ? -1 : S.gear > 0 ? 1 : 0; const t = keys.Shift ? 1 : 0; S.clutch += (t - S.clutch) * Math.min(1, dt * (t > S.clutch ? 12 : 2.5)); }
  else { if (dn && S.speed < .5 && !up) S.ag = 'R'; if (up && S.speed > -.5) S.ag = 'D'; thr = S.ag === 'D' ? up : dn; br = S.ag === 'D' ? dn : up; d = S.ag === 'R' ? -1 : 1; S.clutch = 0; S.gear = S.ag; }
  const sp = Math.abs(S.speed), eng = 1 - S.clutch;
  const gn_ = man ? (S.gear === -1 ? 'R' : S.gear) : S.ag === 'R' ? 'R' : sp < 22 ? 1 : sp < 42 ? 2 : sp < 65 ? 3 : sp < 95 ? 4 : 5, wr = d ? sp * K[gn_] : 0;
  let drive = 0;
  if (S.on) {
    const free = 900 + thr * 5600;
    const tg = d ? (man ? free + (wr - free) * Math.max(0, (eng - .3) / .7) : Math.max(900 + thr * 900, wr)) : free;
    S.rpm += (tg - S.rpm) * Math.min(1, dt * 7);
    if (man && d && eng > .92 && wr < 550) { S.on = false; toast('Двигун заглох! Стисни зчеплення й запусти (I)', 'bad'); }
    const f = man ? Math.min(1, Math.max(0, (eng - .25) / .35)) : 1;
    if (d && S.rpm < 6600 && !S.hb) drive = thr * AC_[gn_] * S.car.acc * (S.dmg > 70 ? .5 : 1) * f * (.55 + .45 * Math.min(1, S.rpm / 2500));
    if (S.hb && thr && d && eng > .5 && can('hbw', 4)) toast('Ручник піднято! Опусти його (Пробіл)', 'bad');
  } else S.rpm += (0 - S.rpm) * Math.min(1, dt * 4);
  let a = d * drive;
  if (!man && S.on && !thr && !br && !S.hb && sp < 6 && S.ag === 'D') a += 3.5;
  let dec = 1.5 + sp * .03 + br * 38 * (onIce(S.x, S.y) ? .2 : slip() ? (S.season === 2 ? .55 : .6) : 1) + (S.hb ? 30 : 0);
  if (d && eng > .5 && !thr) dec += S.on ? (man ? 3 : 1) : 20;
  if (!onRoad(S.x, S.y) && !offOk(S.x, S.y)) dec += Math.min(12, 1 + sp * .6);
  S.speed += a * dt; S.speed -= Math.sign(S.speed) * Math.min(dec * dt, Math.abs(S.speed));
  if (S.speed < -15) S.speed = -15; if (d >= 0 && S.speed < 0 && man) S.speed = 0;
  const v = S.speed / 3.6, ts = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
  S.steer += (ts - S.steer) * Math.min(1, dt * (ts ? 3 : 5));
  S.ph0 = S.h; S.h += v / S.car.wb * Math.tan(S.steer * S.car.st * (1 - Math.min(.65, Math.abs(v) / 30)) * (slip() && sp > 35 ? .7 : 1)) * dt;
  S.px = S.x; S.py = S.y; S.x += Math.sin(S.h) * v * dt; S.y += Math.cos(S.h) * v * dt;
  if (S.sL) S.lastL = S.time;
  wallHit();
  // ШІ
  while (!EX && cars.length < 15) newCar(cars.length < 12 && !S.started);
  S.started = true;
  buildStatics();
  const veh = cars.concat([PL()], peds.filter(p => !p.hit).map(p => ({ x: p.x, y: p.y, l: .8, w: .6, ped: 1 })), STAT.filter(o => o.ob), TP);
  for (let i = cars.length - 1; i >= 0; i--) { const c = cars[i]; aiStep(c, dt, veh); if (c.crt < 0 || Math.hypot(c.x - S.x, c.y - S.y) > 340 || (c.stk > 25 && Math.hypot(c.x - S.x, c.y - S.y) > 60)) cars.splice(i, 1); }
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) { const a2 = cars[i], b2 = cars[j]; if (!a2.amb && !b2.amb && (!a2.cr || !b2.cr) && hit(a2, b2)) { crashCar(a2); crashCar(b2); burst((a2.x + b2.x) / 2, (a2.y + b2.y) / 2, 22); thud(); } }
  const me = PL(), fx = Math.sin(S.h), fy = Math.cos(S.h), rx = Math.cos(S.h), ry = -Math.sin(S.h);
  for (const c of cars) {
    if (hit(me, c) && can('crash', 1.2)) {
      const ex = c.x - S.x, ey = c.y - S.y; crashCar(c); burst((c.x + S.x) / 2, (c.y + S.y) / 2, 30); S.shake = 1; S.flash = 1; thud();
      S.speed = -S.speed * .3; S.x -= Math.sign(ex) * .8; S.y -= Math.sign(ey) * .8; fine(15, 'ДТП! Зіткнення з авто!'); hurt(12 + sp * .3); if (c.cyc) fine(30, TY[c.ty].sco ? 'Збито самокатника!' : 'Збито велосипедиста!');
    }
    const dx = c.x - S.x, dy = c.y - S.y, f = dx * fx + dy * fy, r = dx * rx + dy * ry;
    if (!c.amb && c.pf > 0 && f <= 0 && Math.abs(angd(c.h, S.h)) < .6 && r > 2.5 && r < 7 && S.time - S.lastL < 9 && sp > 5 && can('ovt', 10)) { S.score += 5; $('score').textContent = 'Бали: ' + S.score; toast('Обгін виконано правильно! +5', 'ok'); showQuiz('over'); }
    if (c.amb) {
      if (f < 0 && f > -30) S.ambSp = Math.max(S.ambSp, sp);
      if (c.pf < 0 && f >= 0 && Math.abs(angd(c.h, S.h)) < .6) { if (S.ambSp > 30) fine(15, 'Не поступився швидкій допомозі!'); else { S.score += 10; $('score').textContent = 'Бали: ' + S.score; toast('Дякуємо, що дали дорогу! +10', 'ok'); showQuiz('amb'); } S.ambSp = 0; }
    }
    c.pf = f;
  }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.s) p.vz -= 9 * dt; else { p.vx *= .98; p.vy *= .98; } p.l -= dt; if (p.l <= 0 || p.z < 0) parts.splice(i, 1); }
  rules(dt, sp); extra(dt, sp); extra2(dt, sp); upd5(dt, sp);
  if (S.sL || S.sR || S.haz) { if (S.blink < dt && AC) { } }
}
function rules(dt, sp) {
  const i = Math.round(S.x / B), j = Math.round(S.y / B), cx = i * B, cy = j * B, dxz = Math.abs(S.x - cx), dyz = Math.abs(S.y - cy);
  const inZ = dxz < RW && dyz < RW, dc = Math.hypot(S.x - cx, S.y - cy);
  if (!inZ && dc < 32) S.minSp = Math.min(S.minSp, sp);
  if (inZ && !S.inZ) {
    const ax = Math.abs(S.py - cy) > Math.abs(S.px - cx) ? 'v' : 'h', rl = rule(i, j, ax);
    S.ent = { i, j, h: S.h, sL: S.sL, sR: S.sR, rl };
    if ((rl === 'light' || rl === 'reg') && lightSt(i, j, ax) === 'r' && sp > 5) fine(10, 'Проїзд на заборонений сигнал!');
    if (rl === 'round' && busy(i, j, PL(), false) && sp > 6) fine(10, 'Не дав дорогу на колі!');
    if (rl === 'equal' && approachers(i, j, PL(), true)) fine(10, 'Не дав дорогу транспорту справа!');
    if ((rl === 'stop' || rl === 'yield') && approachers(i, j, PL(), false)) fine(10, 'Не дав дорогу на головній дорозі!', 'pr', 3);
    if (rl === 'stop' && S.minSp > 2) fine(10, 'Не зупинився перед знаком «Стоп»!');
  }
  if (!inZ && S.inZ && S.ent) {
    const dl = angd(S.h, S.ent.h);
    if (Math.abs(dl) > .7) { if (!(dl > 0 ? S.ent.sR : S.ent.sL)) fine(5, 'Поворот без поворотника!'); S.sL = S.sR = false; }
    showQuiz(Math.abs(dl) > 2.4 ? 'uturn' : dl < -.7 ? 'left' : S.ent.rl);
    S.minSp = 99; S.ent = null;
  }
  S.inZ = inZ;
  if (!inZ && sp > 3) {
    let wrong = false;
    if (dxz < RW) { if (Math.abs(Math.cos(S.h)) > .7) wrong = (S.x - cx) * Math.sign(Math.cos(S.h)) < -.2; }
    else if (dyz < RW) { if (Math.abs(Math.sin(S.h)) > .7) wrong = (S.y - cy) * -Math.sign(Math.sin(S.h)) < -.2; }
    if (wrong && (!(S.sL || S.time - S.lastL < 6) || segKind(S.x, S.y))) { S.tLane += dt; if (S.tLane > 1.5) fine(5, 'Рух по зустрічній смузі!', 'ln', 6); } else S.tLane = 0;
  }
  const pri = Math.round(S.x / B), prj = Math.floor(S.y / B), prx = S.x - pri * B, pry = S.y - prj * B, inPk = hs(pri, prj, 60) > .8 && prx > RW + .2 && prx < RW + 3.6 && pry > 66 && pry < 90;
  if (!onRoad(S.x, S.y) && !offOk(S.x, S.y) && sp > 3) fine(5, 'Рух по тротуару!', 'sw', 4);
  if (rule(i, j, 'v') === 'round' && dc < 3.6) { S.x = S.px; S.y = S.py; S.speed *= -.3; hurt(10); fine(10, 'Заїзд на острівець кола!', 'isl', 3); }
  if (!EX && inPk && sp < 1 && S.hb && !done['p' + pri + ',' + prj] && prx > RW + .8 && prx < RW + 3.2 && pry > 74.5 && pry < 80.5 && (Math.abs(angd(S.h, 0)) < .3 || Math.abs(angd(S.h, PI)) < .3)) { done['p' + pri + ',' + prj] = 1; S.score += 15; $('score').textContent = 'Бали: ' + S.score; toast('Ідеальна паралельна парковка між авто! +15', 'ok'); showQuiz('park'); }
  const lim = curLimit(); if (lim !== S.lim) { S.lim = lim; $('limitSign').textContent = lim; if (lim === 20 && isMall(Math.floor(S.x / B), Math.floor(S.y / B))) toast('Парковка ТЦ: не швидше 20 км/год'); else if (lim === 20) { toast('Шкільна зона! Максимум 20 км/год'); showQuiz('school'); } else if (lim === 30) { toast('Дорожні роботи: 30 км/год. Об’їдь огородження з лівим поворотником (Q)'); showQuiz('works'); } }
  if (sp > lim + 10) { S.tSp += dt; if (S.tSp > 3) fine(5, 'Перевищення швидкості (ліміт ' + lim + ')!', 'sp', 5); } else S.tSp = 0;
  if (rule(i, j, 'v') === 'reg' && dc < 45 && can('regt', 40)) toast('Регулювальник: руки в сторони — стоп тим, хто спереду/позаду; рука вгору — усім стоп');
  if (S.speed < -.5 && S.time % 1 < dt) { }
  if (sp > 5 && !S.belt) fine(2, 'Пристебни ремінь!', 'belt', 10);
  if (night() > .5 && !S.lights && sp > 10) fine(3, 'Увімкни ближнє світло (L)!', 'lt', 10);
  if (raining() && !S.wipers && sp > 10 && can('wp', 20)) toast('Дощ! Увімкни двірники (V)');
  const bay = inBay(S.x, S.y);
  const slot = Math.floor((S.y - Math.floor(S.y / B) * B - 25) / 3.25);
  if (!EX && bay && sp < 1 && S.hb && !done[bay + slot] && slot % 2 === 1 && (Math.abs(angd(S.h, PI / 2)) < .35 || Math.abs(angd(S.h, -PI / 2)) < .35)) { done[bay + slot] = 1; const rv = S.time - S.revT < 10; S.score += rv ? 15 : 10; $('score').textContent = 'Бали: ' + S.score; toast(rv ? 'Паркування задом між авто! +15' : 'Припарковано між авто! +10', 'ok'); showQuiz('park'); }
}

/* ---------- 3D рендер (WebGL з буфером глибини) ---------- */
let CX, CY, CZ, SIN, COS, FOC, W2, HOR, X, FOGD = 360, FOGC = [185, 210, 235], nightV = 0;
const glc = document.createElement('canvas');
const GL = glc.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true });
if (!GL) setTimeout(() => toast('Цей браузер не підтримує WebGL. Увімкни апаратне прискорення.', 'bad'), 100);
let PRG, VBO, U = {}, A = {}, WHITE, GLOWT;
class Buf { constructor() { this.a = new Float32Array(600); this.n = 0; }
  room(k) { if (this.n + k > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } } }
const POOL = []; let poolN = 0; const newBuf = () => { const b = POOL[poolN] || (POOL[poolN] = new Buf()); poolN++; b.n = 0; return b; };
const ground_ = new Map(), solid_ = new Map(), glass_ = [], glow_ = [], TEX = new Map();
function mkTex(cv, repeat) {
  const t = GL.createTexture(); GL.bindTexture(GL.TEXTURE_2D, t);
  GL.pixelStorei(GL.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  GL.texImage2D(GL.TEXTURE_2D, 0, GL.RGBA, GL.RGBA, GL.UNSIGNED_BYTE, cv);
  const pot = n => (n & (n - 1)) === 0, mip = pot(cv.width) && pot(cv.height), wr = repeat ? GL.REPEAT : GL.CLAMP_TO_EDGE;
  GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_WRAP_S, wr); GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_WRAP_T, wr);
  if (mip) { GL.generateMipmap(GL.TEXTURE_2D); GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MIN_FILTER, GL.LINEAR_MIPMAP_LINEAR); } else GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_MIN_FILTER, GL.LINEAR);
  return t;
}
/* текстура, намальована звичайним 2D-кодом один раз і збережена */
function tex(key, w, h, draw, repeat) {
  let t = TEX.get(key); if (t) return t;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const old = X; X = cv.getContext('2d'); draw(w, h); X = old;
  t = mkTex(cv, repeat); TEX.set(key, t); return t;
}
function glInit() {
  const sh = (type, src) => { const s = GL.createShader(type); GL.shaderSource(s, src); GL.compileShader(s); if (!GL.getShaderParameter(s, GL.COMPILE_STATUS)) throw new Error(GL.getShaderInfoLog(s)); return s; };
  PRG = GL.createProgram();
  GL.attachShader(PRG, sh(GL.VERTEX_SHADER, `attribute vec3 p;attribute vec2 t;attribute vec4 c;attribute float lit;
uniform vec4 k;varying vec2 vt;varying vec4 vc;varying float vf;varying float vl;
void main(){float n=0.15,fr=900.0,f=p.z;gl_Position=vec4(p.x*k.x,p.y*k.y+f*k.z,f*(fr+n)/(fr-n)-2.0*fr*n/(fr-n),f);vt=t;vc=c;vf=f;vl=lit;}`));
  GL.attachShader(PRG, sh(GL.FRAGMENT_SHADER, `precision mediump float;uniform sampler2D s;uniform vec3 fog;uniform float fd,dark,cut,add,headl;varying vec2 vt;varying vec4 vc;varying float vf;varying float vl;
void main(){vec4 q=texture2D(s,vt)*vc;if(q.a<cut)discard;float m=clamp(vf/fd,0.0,1.0);m=pow(m,1.4);
if(add>0.5){gl_FragColor=vec4(q.rgb,q.a*(1.0-m*0.8));return;}
float d=dark*(1.0-vl)*(1.0-headl*clamp(1.0-vf/45.0,0.0,1.0)*0.75);vec3 col=mix(q.rgb,vec3(0.02,0.03,0.10),d);
gl_FragColor=vec4(mix(col,fog,m*(1.0-vl*0.5)),q.a);}`));
  GL.linkProgram(PRG); GL.useProgram(PRG);
  for (const n of ['p', 't', 'c', 'lit']) { A[n] = GL.getAttribLocation(PRG, n); GL.enableVertexAttribArray(A[n]); }
  for (const n of ['k', 'fog', 'fd', 'dark', 'cut', 'add', 'headl']) U[n] = GL.getUniformLocation(PRG, n);
  VBO = GL.createBuffer();
  const w = document.createElement('canvas'); w.width = w.height = 4; const wx = w.getContext('2d'); wx.fillStyle = '#fff'; wx.fillRect(0, 0, 4, 4); WHITE = mkTex(w);
  GLOWT = tex('glow', 64, 64, () => { const gr = X.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = gr; X.fillRect(0, 0, 64, 64); });
}
/* вершина у координатах камери: праворуч, вгору, вперед */
function vtx(arr, p, u, v, c, a, lit) { arr.room(10); const f = arr.a, n = arr.n, dx = p[0] - CX, dy = p[1] - CY; f[n] = dx * COS - dy * SIN; f[n + 1] = p[2] - CZ; f[n + 2] = dx * SIN + dy * COS; f[n + 3] = u; f[n + 4] = v; f[n + 5] = c[0] / 255; f[n + 6] = c[1] / 255; f[n + 7] = c[2] / 255; f[n + 8] = a; f[n + 9] = lit; arr.n = n + 10; }
function bucket(m, key) { let a = m.get(key); if (!a) m.set(key, a = newBuf()); return a; }
const FULL = [[0, 1], [1, 1], [1, 0], [0, 0]];
/* опуклий багатокутник; o: {tex, uv, a, lit, add} */
function poly(P, rgb, o) {
  o = o || {}; const t = o.tex || WHITE, al = o.a === undefined ? 1 : o.a; let arr;
  if (o.add) { arr = newBuf(); glow_.push({ t, arr }); } else if (al < 1) { arr = newBuf(); const m = P[0], d = Math.hypot(m[0] - CX, m[1] - CY); glass_.push({ t, arr, d }); } else arr = bucket(solid_, t);
  for (let i = 1; i < P.length - 1; i++) for (const k of [0, i, i + 1]) vtx(arr, P[k], o.uv ? o.uv[k][0] : 0, o.uv ? o.uv[k][1] : 0, rgb, al, o.lit || 0);
}
const hex = {}; function col(c) { if (typeof c !== 'string') return c; let v = hex[c]; if (v) return v; if (c[0] === '#') { let s = c.slice(1); if (s.length === 3) s = s.replace(/./g, '$&$&'); v = [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16), 1]; } else { const n = c.match(/[\d.]+/g).map(Number); v = [n[0], n[1], n[2], n.length > 3 ? n[3] : 1]; } return hex[c] = v; }
/* земля та розмітка: малюються шарами (за висотою), тому не мерехтять */
function flat(P, c, o) {
  const z = P[0][2], q = col(c);
  if (z > .2) return poly(P, q, Object.assign({ a: q[3] === undefined ? 1 : q[3] }, o));
  const arr = bucket(ground_, Math.round(z * 1000)), al = q[3] === undefined ? 1 : q[3];
  for (let i = 1; i < P.length - 1; i++) for (const k of [0, i, i + 1]) vtx(arr, P[k], 0, 0, q, al, 0);
}
const rect = (x0, y0, x1, y1, c, z = 0) => flat([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], c);
const mul = (c, s) => [c[0] * s, c[1] * s, c[2] * s];
/* коробка: 4 стіни і дах */
function box(cx, cy, yw, w, l, z0, z1, rgb, o) {
  if (typeof o !== 'object' || !o) o = {};
  const s = Math.sin(yw), c = Math.cos(yw), hw = w / 2, hl = l / 2;
  const C = (a, b) => [cx + c * a * hw + s * b * hl, cy - s * a * hw + c * b * hl];
  const Q = [C(-1, 1), C(1, 1), C(1, -1), C(-1, -1)], N = [[s, c], [c, -s], [-s, -c], [-c, s]];
  for (let n = 0; n < 4; n++) {
    const a = Q[n], b = Q[(n + 1) % 4], sh = .76 + .24 * (N[n][0] * .5 + N[n][1] * .8);
    poly([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], mul(rgb, Math.min(1.05, sh)), o);
  }
  poly(Q.map(p => [p[0], p[1], z1]), mul(rgb, o.top || 1.08), o.a !== undefined ? { a: o.a } : { lit: o.lit });
}
/* конус / піраміда */
function cone(x, y, r, z0, z1, rgb, n = 7, turn = 0) {
  if (n > 4 && Math.abs(x - CX) + Math.abs(y - CY) > 75) n = 4;
  for (let k = 0; k < n; k++) { const a = turn + k * TAU / n, b = turn + (k + 1) * TAU / n, m = (a + b) / 2; poly([[x + Math.sin(a) * r, y + Math.cos(a) * r, z0], [x + Math.sin(b) * r, y + Math.cos(b) * r, z0], [x, y, z1]], mul(rgb, .78 + .22 * Math.cos(m - .6))); }
}
function cyl(x, y, r, z0, z1, rgb, n = 8, o) {
  const top = [];
  for (let k = 0; k < n; k++) { const a = k * TAU / n, b = (k + 1) * TAU / n, P = [x + Math.sin(a) * r, y + Math.cos(a) * r], Q = [x + Math.sin(b) * r, y + Math.cos(b) * r]; poly([[P[0], P[1], z0], [Q[0], Q[1], z0], [Q[0], Q[1], z1], [P[0], P[1], z1]], mul(rgb, .78 + .22 * Math.cos((a + b) / 2 - .6)), o); top.push([P[0], P[1], z1]); }
  poly(top, rgb, o);
}
/* двосхилий дах */
function gable(cx, cy, w, l, z0, hh, rgb, wall) {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - l / 2, y1 = cy + l / 2, z1 = z0 + hh;
  poly([[x0, y0, z0], [x0, y1, z0], [cx, y1, z1], [cx, y0, z1]], mul(rgb, .82)); poly([[x1, y0, z0], [x1, y1, z0], [cx, y1, z1], [cx, y0, z1]], mul(rgb, 1.05));
  for (const y of [y0, y1]) poly([[x0, y, z0], [x1, y, z0], [cx, y, z1]], wall);
}
/* плоска картинка на стіні; n — напрямок, куди вона «дивиться» */
function decal(x, y, z, w, h, nx, ny, t, o) {
  const rx = -ny, ry = nx, a = [x - rx * w / 2, y - ry * w / 2], b = [x + rx * w / 2, y + ry * w / 2];
  poly([[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + h], [a[0], a[1], z + h]], [255, 255, 255], Object.assign({ tex: t, uv: FULL }, o));
}
/* картинка, повернута до камери (знаки, люди) */
function sprite(wx, wy, z, w, h, t, o) {
  const hx = COS * w / 2, hy = -SIN * w / 2;
  poly([[wx - hx, wy - hy, z], [wx + hx, wy + hy, z], [wx + hx, wy + hy, z + h], [wx - hx, wy - hy, z + h]], [255, 255, 255], Object.assign({ tex: t, uv: FULL }, o));
}
function bill(wx, wy, wz, key, w, h, k, draw, o) {
  if ((wx - CX) * SIN + (wy - CY) * COS < -1) return;
  sprite(wx, wy, wz, w, h, tex(key, Math.ceil(w * k), Math.ceil(h * k), (pw, ph) => draw(pw / 2, ph - 2, k)), o);
}
function lamp3(x, y, z, r, rgb, a = .8) { sprite(x, y, z - r, r * 2, r * 2, GLOWT, { add: 1, a: 1 }); const q_ = glow_[glow_.length - 1].arr, g_ = q_.a; for (let i = 0; i < q_.n; i += 10) { g_[i + 5] = rgb[0] / 255; g_[i + 6] = rgb[1] / 255; g_[i + 7] = rgb[2] / 255; g_[i + 8] = a; } }

function circ(x, y, r, c) { X.fillStyle = c; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); }
function txt(t, x, y, s, c) { X.fillStyle = c; X.font = 'bold ' + s + 'px sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(t, x, y); }
function fitTxt(t, x, y, s, c, mw) { X.font = 'bold ' + s + 'px sans-serif'; while (X.measureText(t).width > mw && s > 6) { s--; X.font = 'bold ' + s + 'px sans-serif'; } txt(t, x, y, s, c); }
function tri(x, cy, r) { X.fillStyle = '#d00'; X.beginPath(); X.moveTo(x, cy - r * 1.1); X.lineTo(x + r * 1.15, cy + r * .9); X.lineTo(x - r * 1.15, cy + r * .9); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.moveTo(x, cy - r * .6); X.lineTo(x + r * .75, cy + r * .6); X.lineTo(x - r * .75, cy + r * .6); X.fill(); }
function sign(t, x, y, k) {
  const r = .42 * k, h = 2.4 * k; if (r < 1.5) return;
  X.fillStyle = '#888'; X.fillRect(x - r * .06, y - h, r * .12, h); const cy = y - h - r * .3;
  if (t.startsWith('limit')) { circ(x, cy, r, '#d00'); circ(x, cy, r * .72, '#fff'); txt(t.slice(5), x, cy, r * .85, '#000'); }
  else if (t === 'stop') { X.fillStyle = '#d00'; X.beginPath(); for (let q = 0; q < 8; q++) { const a = PI / 8 + q * PI / 4; X.lineTo(x + Math.cos(a) * r * 1.08, cy + Math.sin(a) * r * 1.08); } X.fill(); txt('STOP', x, cy, r * .6, '#fff'); }
  else if (t === 'yield') { X.fillStyle = '#d00'; X.beginPath(); X.moveTo(x - r * 1.1, cy - r * .85); X.lineTo(x + r * 1.1, cy - r * .85); X.lineTo(x, cy + r); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.moveTo(x - r * .6, cy - r * .5); X.lineTo(x + r * .6, cy - r * .5); X.lineTo(x, cy + r * .5); X.fill(); }
  else if (t === 'prio') { X.fillStyle = '#fff'; X.beginPath(); X.moveTo(x, cy - r * 1.3); X.lineTo(x + r * 1.3, cy); X.lineTo(x, cy + r * 1.3); X.lineTo(x - r * 1.3, cy); X.fill(); X.fillStyle = '#f5c400'; X.beginPath(); X.moveTo(x, cy - r); X.lineTo(x + r, cy); X.lineTo(x, cy + r); X.lineTo(x - r, cy); X.fill(); }
  else if (t === 'equal') { tri(x, cy, r); X.strokeStyle = '#000'; X.lineWidth = r * .16; X.beginPath(); X.moveTo(x - r * .4, cy - r * .1); X.lineTo(x + r * .4, cy + r * .6); X.moveTo(x + r * .4, cy - r * .1); X.lineTo(x - r * .4, cy + r * .6); X.stroke(); }
  else if (t === 'school') { tri(x, cy, r); txt('🚸', x, cy + r * .25, r * .8, '#000'); }
  else if (t === 'rail') { tri(x, cy, r); txt('🚆', x, cy + r * .25, r * .8, '#000'); }
  else if (t === 'cross') { X.fillStyle = '#1b5fd0'; X.fillRect(x - r, cy - r, r * 2, r * 2); X.fillStyle = '#fff'; X.beginPath(); X.moveTo(x - r * .75, cy + r * .75); X.lineTo(x + r * .75, cy + r * .75); X.lineTo(x, cy - r * .75); X.fill(); txt('🚶', x, cy + r * .2, r * .8, '#000'); }
  else if (t === 'nopark') { circ(x, cy, r, '#1b5fd0'); circ(x, cy, r * .85, '#d00'); circ(x, cy, r * .75, '#1b5fd0'); X.strokeStyle = '#d00'; X.lineWidth = r * .18; X.beginPath(); X.moveTo(x - r * .6, cy - r * .6); X.lineTo(x + r * .6, cy + r * .6); X.moveTo(x + r * .6, cy - r * .6); X.lineTo(x - r * .6, cy + r * .6); X.stroke(); }
  else if (t === 'parking') { X.fillStyle = '#1b5fd0'; X.fillRect(x - r, cy - r, r * 2, r * 2); txt('P', x, cy, r * 1.4, '#fff'); }
  else if (t === 'works') { tri(x, cy, r); txt('🚧', x, cy + r * .25, r * .8, '#000'); }
  else if (t === 'round') { circ(x, cy, r, '#1b5fd0'); txt('↻', x, cy, r * 1.4, '#fff'); }
  else if (t === 'bus' || t === 'tram') { X.fillStyle = '#1b5fd0'; X.fillRect(x - r, cy - r, r * 2, r * 2); txt(t === 'bus' ? '🚌' : '🚋', x, cy, r * 1.2, '#fff'); }
  else if (t === 'station') { X.fillStyle = '#1b5fd0'; X.fillRect(x - r, cy - r, r * 2, r * 2); txt('⛽', x, cy, r * 1.2, '#fff'); }
}
function lightB(st, x, y, k) {
  const w = .22 * k, h = 3.4 * k; if (w < 1) return; X.fillStyle = '#555'; X.fillRect(x - w * .1, y - h, w * .2, h); X.fillStyle = '#111'; X.fillRect(x - w, y - h - w * 3.2, w * 2, w * 6);
  circ(x, y - h - w * 2.2, w * .7, st === 'r' ? '#f22' : '#400'); circ(x, y - h, w * .7, st === 'y' ? '#fd0' : '#440'); circ(x, y - h + w * 2.2, w * .7, st === 'g' ? '#2f4' : '#040');
}
function regB(st, x, y, k) {
  if (k < 8) return; X.strokeStyle = '#223a6a'; X.lineWidth = Math.max(2, .12 * k); X.beginPath(); X.moveTo(x - .12 * k, y); X.lineTo(x - .1 * k, y - .85 * k); X.moveTo(x + .12 * k, y); X.lineTo(x + .1 * k, y - .85 * k); X.stroke();
  X.fillStyle = '#eee'; X.fillRect(x - .22 * k, y - 1.5 * k, .44 * k, .7 * k); circ(x, y - 1.67 * k, .12 * k, '#e8b896');
  X.strokeStyle = '#eee'; X.lineWidth = Math.max(2, .09 * k); X.beginPath(); const sy = y - 1.42 * k;
  if (st === 'r') { X.moveTo(x - .22 * k, sy); X.lineTo(x - .9 * k, sy); X.moveTo(x + .22 * k, sy); X.lineTo(x + .9 * k, sy); }
  else if (st === 'y') { X.moveTo(x - .22 * k, sy); X.lineTo(x - .3 * k, y - .9 * k); X.moveTo(x + .22 * k, sy); X.lineTo(x + .35 * k, y - 2.3 * k); }
  else { X.moveTo(x - .22 * k, sy); X.lineTo(x - .28 * k, y - .85 * k); X.moveTo(x + .22 * k, sy); X.lineTo(x + .28 * k, y - .85 * k); }
  X.stroke();
}
function pedB(p, x, y, k) {
  const Hh = [1.75, 1.15, 1.6, .5, 1.7][p.k] * k; if (Hh < 5) return;
  if (p.k === 3) { const sw = Math.sin(p.ph * 2) * .1 * Hh; X.fillStyle = p.col; X.fillRect(x - .5 * Hh, y - .65 * Hh, Hh, .4 * Hh); circ(x + .5 * Hh, y - .75 * Hh, .22 * Hh, p.col); X.strokeStyle = p.col; X.lineWidth = Math.max(1, .08 * Hh); X.beginPath(); X.moveTo(x - .4 * Hh, y - .3 * Hh); X.lineTo(x - .4 * Hh + sw, y); X.moveTo(x + .4 * Hh, y - .3 * Hh); X.lineTo(x + .4 * Hh - sw, y); X.stroke(); return; }
  if (p.k === 4) { X.fillStyle = '#d98cb3'; X.fillRect(x + .25 * Hh, y - .45 * Hh, .35 * Hh, .3 * Hh); circ(x + .32 * Hh, y - .1 * Hh, .07 * Hh, '#222'); circ(x + .55 * Hh, y - .1 * Hh, .07 * Hh, '#222'); }
  if (p.hit) { X.fillStyle = p.col; X.fillRect(x - Hh * .4, y - .15 * Hh, Hh * .8, .15 * Hh); return; }
  const sw = Math.sin(p.ph) * .13 * Hh, hip = y - .5 * Hh, sh = y - .82 * Hh;
  X.lineWidth = Math.max(1.5, .09 * Hh); X.strokeStyle = '#2b3350'; X.beginPath(); X.moveTo(x - .05 * Hh, hip); X.lineTo(x - .05 * Hh + sw, y); X.moveTo(x + .05 * Hh, hip); X.lineTo(x + .05 * Hh - sw, y); X.stroke();
  X.fillStyle = p.col; X.fillRect(x - .13 * Hh, sh, .26 * Hh, hip - sh);
  X.strokeStyle = p.col; X.beginPath(); X.moveTo(x - .13 * Hh, sh + .03 * Hh); X.lineTo(x - .15 * Hh - sw * .8, hip); X.moveTo(x + .13 * Hh, sh + .03 * Hh); X.lineTo(x + .15 * Hh + sw * .8, hip); X.stroke();
  circ(x, y - .93 * Hh, .08 * Hh, '#e8b896'); if (p.k === 2) circ(x, y - .97 * Hh, .075 * Hh, '#bbb');
}
function cycB(c, x, y, k, ph) { if (TY[c.ty].sco) { X.strokeStyle = '#222'; X.lineWidth = Math.max(1.5, .07 * k); X.beginPath(); X.moveTo(x - .35 * k, y - .12 * k); X.lineTo(x + .3 * k, y - .12 * k); X.lineTo(x + .38 * k, y - 1.15 * k); X.stroke(); circ(x - .35 * k, y - .1 * k, .1 * k, '#111'); circ(x + .32 * k, y - .1 * k, .1 * k, '#111'); pedB({ k: 0, col: 'rgb(' + c.col + ')', ph: 0 }, x, y - .15 * k, k); return; } X.strokeStyle = '#222'; X.lineWidth = 2; X.beginPath(); X.ellipse(x, y - .35 * k, .07 * k, .35 * k, 0, 0, TAU); X.stroke(); pedB({ k: 0, col: c.col.length ? 'rgb(' + c.col + ')' : '#c33', ph }, x, y - .3 * k, k * .9); }
function camB(x, y, k) { const r = .4 * k; if (r < 1.5) return; X.fillStyle = '#777'; X.fillRect(x - r * .08, y - 3.2 * k, r * .16, 3.2 * k); X.fillStyle = '#ccc'; X.fillRect(x - r * 1.3, y - 3.2 * k - r, r * 2.6, r * 1.4); circ(x, y - 3.2 * k - r * .3, r * .45, '#112'); circ(x + r * .8, y - 3.2 * k - r * .6, r * .15, '#f33'); }
function carItems(c, mini) {
  const T = TY[c.ty], s = Math.sin(c.h), co = Math.cos(c.h);
  let col = c.col; if (T.sbus) col = [245, 200, 20]; if (T.taxi) col = [235, 200, 30]; if (T.police) col = [235, 235, 240]; if (T.amb) col = [245, 245, 245];
  if (!mini) for (const sx of [-1, 1]) for (const sy of [-.62, .62]) box(c.x + co * sx * c.w * .5 + s * sy * c.l * .5, c.y - s * sx * c.w * .5 + co * sy * c.l * .5, c.h, .28, .75, 0, .6, [12, 12, 14]);
  box(c.x, c.y, c.h, c.w * .8, c.l * .9, .15, .45, [20, 20, 22]);
  box(c.x, c.y, c.h, c.w, c.l, .35, T.b, col);
  if (T.t) { const m = c.l * ((T.a + T.c) / 2 - .5); box(c.x + s * m, c.y + co * m, c.h, c.w * .88, c.l * (T.c - T.a), T.b, T.t, [80, 110, 140]); }
  if (T.taxi) box(c.x, c.y, c.h, .5, .3, T.t, T.t + .2, [250, 250, 200]);
  if (T.police) box(c.x, c.y, c.h, .7, .25, T.t, T.t + .18, [30, 80, 230]);
  if (T.amb) { box(c.x, c.y, c.h, c.w * 1.02, c.l * .5, 1, 1.3, [220, 30, 30]); const bl = (S.time * 6 | 0) % 2; box(c.x, c.y, c.h, 1.2, .35, T.b, T.b + .2, bl ? [255, 40, 40] : [40, 80, 255]); }
  if (T.sbus && c.stp > 0) { const bl = (S.time * 4 | 0) % 2; box(c.x, c.y, c.h, 1.8, .3, T.b, T.b + .25, bl ? [255, 150, 0] : [110, 60, 0]); }
  if (T.t === 0 && T.l > 7) box(c.x + s * c.l * .5, c.y + co * c.l * .5, c.h, c.w * .9, .06, 1.2, T.b - .3, [70, 90, 110]);
  if (T.t === 0 && !T.cyc && !mini) for (const e of [-1, 1]) if (T.l > 7 && !T.amb) box(c.x + co * e * c.w * .505, c.y - s * e * c.w * .505, c.h, .04, c.l * .8, 1.7, T.b - .35, [70, 90, 110]);
  if (T.sbus && !mini) { const ex = c.x - s * (c.l / 2 + .08), ey = c.y - co * (c.l / 2 + .08); decal(ex, ey, 1.25, 2.1, 1.7, -s, -co, tex('sbus', 256, 208, () => { X.fillStyle = '#f5c814'; X.fillRect(0, 0, 256, 208); tri(128, 70, 56); txt('🚸', 128, 84, 44, '#000'); X.fillStyle = '#111'; X.fillRect(4, 146, 248, 52); fitTxt('ШКІЛЬНИЙ АВТОБУС', 128, 173, 30, '#ffd83f', 236); })); }
  const lc = (sx, sy, front) => {
    const px = c.x + s * c.l / 2 * sy + co * sx * c.w * .38, py = c.y + co * c.l / 2 * sy - s * sx * c.w * .38;
    box(px, py, c.h, .35, .12, .5, .75, front ? [255, 250, 200] : (c.brake ? [255, 40, 40] : [150, 20, 20]));
    if (!mini && (nightV > .2 || foggy())) lamp3(px + s * sy * .15, py + co * sy * .15, .65, front ? .9 : c.brake ? .8 : .45, front ? [255, 245, 200] : [255, 40, 40], .75);
  };
  if (!(c.dmg > 40)) lc(-1, 1, true); if (!(c.dmg > 70)) lc(1, 1, true); lc(-1, -1, false); lc(1, -1, false);
  if (c.dmg > 20) box(c.x + s * c.l * .46, c.y + co * c.l * .46, c.h, c.w * .6, .5, .5, T.b + .03, [35, 35, 40]);
}

/* ---------- спрайти ---------- */
const signB = (t, x, y) => bill(x, y, 0, 's_' + t, 1.4, 3.2, 80, (a, b, k) => sign(t, a, b, k));
function lightB3(st, x, y) {
  bill(x, y, 0, 'tl_' + st, .8, 4.3, 64, (a, b, k) => lightB(st, a, b, k), { lit: .8 });
  if (nightV > .3 && st) lamp3(x, y, st === 'r' ? 3.9 : st === 'y' ? 3.4 : 2.9, .9, st === 'r' ? [255, 40, 40] : st === 'y' ? [255, 210, 0] : [40, 255, 80]);
}
const regB3 = (st, x, y) => bill(x, y, 0, 'rg_' + st, 2.2, 2.5, 64, (a, b, k) => regB(st, a, b, k));
function pedB3(p, x, y, z = 0) {
  const ph = p.hit ? 0 : Math.floor((((p.ph || 0) % TAU) + TAU) % TAU / TAU * 8);
  bill(x, y, z, 'p_' + p.k + p.col + ph + (p.hit ? 'h' : ''), 2.6, 2, 60, (a, b, k) => pedB({ k: p.k, col: p.col, ph: ph * TAU / 8, hit: p.hit }, a, b, k));
}
function cycB3(c, x, y) {
  const sco = !!TY[c.ty].sco, cl = 'rgb(' + c.col + ')', ph = Math.floor(S.time * 6) % 8;
  bill(x, y, 0, 'cy_' + sco + cl + ph, 2, 2.3, 60, (a, b, k) => cycB({ ty: c.ty, col: c.col }, a, b, k, ph * TAU / 8));
}
const camB3 = (x, y) => bill(x, y, 0, 'cam', 1.2, 3.8, 60, (a, b, k) => camB(a, b, k));

/* ---------- фасади та вивіски ---------- */
function facade(style, night_) {
  if (style === 'flat') return tex('f_flat' + (night_ ? 'n' : ''), 256, 256, () => {
    X.fillStyle = night_ ? '#000' : '#ececea'; X.fillRect(0, 0, 256, 256);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const x = a * 64, y = b * 64, balc = a % 2 === 1, on = hs(a, b, 7) > .55;
      if (night_) { if (on) { X.fillStyle = '#ffd98a'; X.fillRect(x + 15, y + 13, 34, balc ? 22 : 32); } continue; }
      X.fillStyle = 'rgba(0,0,0,.16)'; X.fillRect(x, y + 62, 64, 2);
      X.fillStyle = '#fff'; X.fillRect(x + 12, y + 10, 40, balc ? 46 : 38); X.fillStyle = on ? '#52769a' : '#3b5874'; X.fillRect(x + 15, y + 13, 34, balc ? 40 : 32); X.fillStyle = '#fff'; X.fillRect(x + 31, y + 13, 2, balc ? 40 : 32);
      if (balc) { X.fillStyle = 'rgba(0,0,0,.28)'; X.fillRect(x + 5, y + 58, 56, 5); X.fillStyle = '#b9bec4'; X.fillRect(x + 5, y + 36, 54, 22); X.fillStyle = '#8f969e'; for (let q = 0; q < 6; q++) X.fillRect(x + 9 + q * 9, y + 38, 3, 18); X.fillStyle = '#6d747c'; X.fillRect(x + 5, y + 34, 54, 3); }
    }
  }, true);
  return tex('f_' + style + (night_ ? 'n' : ''), 256, 256, () => {
    X.fillStyle = night_ ? '#000' : style === 'glass' ? '#cfe0ee' : style === 'brick' ? '#d9b4a0' : '#e6e6e2'; X.fillRect(0, 0, 256, 256);
    if (!night_ && style === 'brick') { X.strokeStyle = 'rgba(120,60,40,.35)'; X.lineWidth = 1; for (let y = 0; y < 256; y += 8) { X.beginPath(); X.moveTo(0, y); X.lineTo(256, y); X.stroke(); for (let x = (y / 8 % 2) * 8; x < 256; x += 16) { X.beginPath(); X.moveTo(x, y); X.lineTo(x, y + 8); X.stroke(); } } }
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const x = a * 64, y = b * 64, on = hs(a, b, style.length) > .55;
      if (night_) { if (on) { X.fillStyle = style === 'glass' ? '#8fb8d8' : '#ffd98a'; if (style === 'glass') X.fillRect(x + 4, y + 6, 56, 44); else X.fillRect(x + 16, y + 14, 32, 34); } continue; }
      if (style === 'glass') { const gr = X.createLinearGradient(x, y, x + 64, y + 64); gr.addColorStop(0, '#7fa9cc'); gr.addColorStop(1, '#3d5f80'); X.fillStyle = gr; X.fillRect(x + 3, y + 5, 58, 48); X.fillStyle = 'rgba(255,255,255,.25)'; X.fillRect(x + 31, y + 5, 2, 48); }
      else { X.fillStyle = '#fff'; X.fillRect(x + 13, y + 11, 38, 40); X.fillStyle = on ? '#4d6f8f' : '#3a5672'; X.fillRect(x + 16, y + 14, 32, 34); X.fillStyle = '#fff'; X.fillRect(x + 31, y + 14, 2, 34); X.fillStyle = 'rgba(0,0,0,.25)'; X.fillRect(x + 11, y + 51, 42, 3); if (style === 'panel') { X.fillStyle = 'rgba(0,0,0,.18)'; X.fillRect(x, y + 62, 64, 2); X.fillRect(x, y, 1, 64); } }
    }
  }, true);
}
/* будинок із вікнами; поверх 3 м, текстура = 4×4 вікна (12×12 м) */
function house(cx, cy, w, l, z0, z1, rgb, style) {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - l / 2, y1 = cy + l / 2, far = Math.hypot(cx - CX, cy - CY) > 260;
  const F = [[[x0, y1], [x1, y1], [0, 1]], [[x1, y1], [x1, y0], [1, 0]], [[x1, y0], [x0, y0], [0, -1]], [[x0, y0], [x0, y1], [-1, 0]]];
  for (const [a, b, n] of F) {
    if ((CX - (a[0] + b[0]) / 2) * n[0] + (CY - (a[1] + b[1]) / 2) * n[1] <= 0) continue;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), P = [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], U_ = Math.round(len / 3) / 4, V = Math.round((z1 - z0) / 3) / 4, uv = [[0, V], [U_, V], [U_, 0], [0, 0]];
    poly(P, mul(rgb, .8 + .2 * (n[0] * .5 + n[1] * .8)), { tex: facade(style), uv });
    if (nightV > .25 && !far) poly(P.map(p => [p[0] + n[0] * .04, p[1] + n[1] * .04, p[2]]), [255, 255, 255], { tex: facade(style, true), uv, add: 1, a: nightV });
  }
  poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [95, 98, 105]);
  if (z1 > 18) { box(cx - w / 5, cy, 0, w / 5, l / 4, z1, z1 + 2, [120, 122, 128]); box(cx + w / 4, cy + l / 5, 0, .3, .3, z1, z1 + 5, [80, 80, 85]); }
  else box(cx, cy, 0, w + .5, l + .5, z1, z1 + .35, mul(rgb, .75));
}
const SHOPS = [['🥐 СМАКОТА', '#a8552a'], ['✚ АПТЕКА «ЖИВИЦЯ»', '#17805a'], ['☕ КАВА Й КРИХТА', '#5a3825'], ['🛒 ПРОДУКТИ «КОШИК»', '#c0392b'], ['🌷 КВІТИ «ЛІЛЕЯ»', '#b03a80'], ['📚 КНИЖКОВА СОВА', '#2e4a8a'], ['🔌 ТЕХНОВИР', '#1f2a36'], ['👗 МОДНИЙ КІТ', '#6b3fa0'], ['🍕 ПІЦА «МІСЯЦЬ»', '#d35400'], ['⚽ СПОРТ «ОРБІТА»', '#0e6e8c'], ['🧸 ІГРАШКИ «ДЗИҐА»', '#c2185b'], ['🍦 МОРОЗИВО «СНІЖКА»', '#2185c5'], ['🚗 АВТОСАЛОН «ВЕКТОРА»', '#30343c'], ['💈 ПЕРУКАРНЯ «ЛОКОН»', '#7a2d2d'], ['🐾 ЗООСВІТ «ЛАПКА»', '#3f7d2c']];
const board = (key, t, bg, w = 512, h = 96) => tex('b_' + key, w, h, () => { X.fillStyle = bg; X.fillRect(0, 0, w, h); X.strokeStyle = '#fff'; X.lineWidth = 5; X.strokeRect(5, 5, w - 10, h - 10); fitTxt(t, w / 2, h / 2 + 3, h * .55, '#fff', w - 30); });
const shopWin = () => tex('shopwin', 256, 128, () => { X.fillStyle = '#2d3540'; X.fillRect(0, 0, 256, 128); const gr = X.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#9cc7de'); gr.addColorStop(1, '#e9d9a8'); for (const x of [8, 90, 172]) { X.fillStyle = gr; X.fillRect(x, 10, 74, 112); X.fillStyle = 'rgba(90,60,40,.55)'; for (let q = 0; q < 3; q++) X.fillRect(x + 10 + q * 20, 84 - q % 2 * 14, 13, 38 + q % 2 * 14); X.fillStyle = 'rgba(255,255,255,.35)'; X.fillRect(x + 8, 10, 10, 112); } });
/* крамниця: 1–2 поверхи, вітрини, навіс і вивіска з боку дороги */
function shop(cx, cy, w, l, nx, ny, id, rgb) {
  const [name, bg] = SHOPS[id % SHOPS.length], hh = 4.6 + (id % 3) * 1.6;
  house(cx, cy, w, l, 4.2, hh + 2, rgb, id % 2 ? 'brick' : 'panel'); box(cx, cy, 0, w - .1, l - .1, 0, 4.2, mul(rgb, .85));
  const along = nx ? l : w, depth = nx ? w : l, fx = cx + nx * (depth / 2 + .06), fy = cy + ny * (depth / 2 + .06);
  if (Math.hypot(fx - CX, fy - CY) > 190 || (CX - fx) * nx + (CY - fy) * ny <= 0) return;
  decal(fx, fy, .25, along - 1.4, 2.4, nx, ny, shopWin(), { lit: nightV * .8 });
  poly([[fx - (ny ? along / 2 - .4 : 0), fy - (nx ? along / 2 - .4 : 0), 3.05], [fx + (ny ? along / 2 - .4 : 0), fy + (nx ? along / 2 - .4 : 0), 3.05], [fx + (ny ? along / 2 - .4 : 0) + nx * 1.1, fy + (nx ? along / 2 - .4 : 0) + ny * 1.1, 2.7], [fx - (ny ? along / 2 - .4 : 0) + nx * 1.1, fy - (nx ? along / 2 - .4 : 0) + ny * 1.1, 2.7]], col(bg));
  decal(fx + nx * .1, fy + ny * .1, 3.2, Math.min(along - 1, 9), 1.5, nx, ny, board(name, name, bg), { lit: .35 + nightV * .65 });
}

/* ---------- багатоквартирні будинки ---------- */
const FLATC = [[236, 218, 184], [214, 222, 230], [238, 190, 158], [206, 224, 198], [240, 232, 214], [196, 206, 226], [232, 206, 140], [220, 196, 214]];
const floorsOf = (i, j, q) => hs(i * 7 + q, j * 11 - q, 180) > .66 ? 9 : 6;
/* будинок на n поверхів; (nx, ny) — бік із під’їздами та вивіскою */
function flats(cx, cy, w, l, n, ci, nx, ny, id) {
  const top = .8 + n * 3, rgb = FLATC[ci % FLATC.length], accent = [[170, 82, 60], [74, 110, 150], [88, 128, 82], [150, 100, 60]][ci % 4];
  box(cx, cy, 0, w, l, 0, .8, [128, 122, 114]);
  house(cx, cy, w, l, .8, top, rgb, 'flat');
  box(cx, cy, 0, w + .45, l + .45, top, top + .55, accent);
  const along = ny ? w : l, half = (ny ? l : w) / 2, fx = cx + nx * half, fy = cy + ny * half, tx = ny ? 1 : 0, ty = nx ? 1 : 0;
  /* кольорові смуги сходових клітин і надбудови на даху */
  for (const e of [-.25, .25]) { box(fx + tx * along * e + nx * .09, fy + ty * along * e + ny * .09, 0, ny ? 1.7 : .14, nx ? 1.7 : .14, .8, top + .55, accent); box(cx + tx * along * e, cy + ty * along * e, 0, 3, 3, top + .55, top + 2.4, mul(rgb, .86)); }
  if (Math.hypot(fx - CX, fy - CY) > 150 || (CX - fx) * nx + (CY - fy) * ny <= 0) return;
  for (const e of [-.25, .25]) {
    const px = fx + tx * along * e, py = fy + ty * along * e;
    decal(px + nx * .2, py + ny * .2, 0, 1.7, 2.5, nx, ny, tex('entry', 96, 144, () => { X.fillStyle = '#d7d2c8'; X.fillRect(0, 0, 96, 144); X.fillStyle = '#5a3a28'; X.fillRect(12, 20, 72, 124); X.fillStyle = '#2d1d14'; X.fillRect(47, 20, 3, 124); X.fillStyle = '#cfa84a'; X.fillRect(38, 80, 6, 12); X.fillRect(53, 80, 6, 12); }), { lit: nightV * .4 });
    box(px + nx * .75, py + ny * .75, 0, ny ? 2.6 : 1.5, nx ? 2.6 : 1.5, 2.65, 2.82, [110, 112, 118]);
  }
  if (id % 3 === 0) { const [name, bg] = SHOPS[id % SHOPS.length]; decal(fx + nx * .22, fy + ny * .22, 3, Math.min(8, along * .38), 1.3, nx, ny, board(name, name, bg), { lit: .35 + nightV * .65 }); }
  decal(fx + tx * (along / 2 - 1.5) + nx * .22, fy + ty * (along / 2 - 1.5) + ny * .22, 3.1, 1.7, .85, nx, ny, tex('num' + (id % 40), 96, 48, () => { X.fillStyle = '#14406e'; X.fillRect(0, 0, 96, 48); txt(String(2 + id % 40), 48, 26, 32, '#fff'); }), { lit: .4 });
}
function playground(x, y) {
  rect(x - 9, y - 7, x + 9, y + 7, S.season === 2 ? '#dfe6ea' : '#d2a86a', .008);
  for (const e of [-1.6, 1.6]) box(x - 4 + e, y, 0, .16, .16, 0, 2.5, [40, 110, 180]); box(x - 4, y, 0, 3.4, .16, 2.4, 2.56, [40, 110, 180]); for (const e of [-.7, .7]) { box(x - 4 + e, y, 0, .06, .06, .6, 2.4, [70, 70, 74]); box(x - 4 + e, y, 0, .7, .4, .55, .65, [210, 60, 50]); }
  box(x + 4, y - 1.5, 0, 1.4, 1.4, 1.4, 1.55, [230, 160, 40]); for (const [a, b] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) box(x + 4 + a, y - 1.5 + b, 0, .14, .14, 0, 2.3, [190, 60, 50]); cone(x + 4, y - 1.5, 1.25, 2.3, 3.2, [60, 140, 80], 4, PI / 4);
  poly([[x + 3.5, y - .8, 1.5], [x + 4.5, y - .8, 1.5], [x + 4.5, y + 2.4, .2], [x + 3.5, y + 2.4, .2]], [240, 200, 40]);
}
/* житловий квартал: 6- та 9-поверхівки по периметру, двір усередині */
function estate(i, j, mini) {
  const mx = (i + .5) * B, my = (j + .5) * B, near = Math.hypot(mx - CX, my - CY), base = (hs(i, j, 181) * FLATC.length) | 0;
  let q = 0;
  for (const [nx, ny] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) for (const e of [-1, 1]) {
    const t = e * 14, x = mx + (nx ? nx * 33 : t), y = my + (ny ? ny * 33 : t);
    flats(x, y, nx ? 12 : 23, ny ? 12 : 23, floorsOf(i, j, q), base + (q >> 1), nx, ny, (hs(i + q, j - q, 182) * 997) | 0); q++;
  }
  if (mini || near > 150) return;
  playground(mx, my); for (const e of [-1, 1]) { bench(mx + e * 11, my + 3, -e); bench(mx + e * 11, my - 3, -e); lamp(mx + e * 13, my + 11, 1, 0); }
  for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + .3; plant(mx + Math.sin(a) * 19, my + Math.cos(a) * 19, .75 + hs(i, k, 183) * .3, Math.abs(k + i)); }
}
const byMall = (i, j) => isMall(i - 1, j) || isMall(i + 1, j) || isMall(i, j - 1) || isMall(i, j + 1) || isMall(i - 1, j - 1) || isMall(i + 1, j - 1) || isMall(i - 1, j + 1) || isMall(i + 1, j + 1);

/* ---------- рослини, ліхтарі, дрібниці ---------- */
const leafC = v => S.season === 2 ? [[225, 233, 236], [240, 244, 246]][v % 2] : S.season === 1 ? [[196, 99, 26], [224, 147, 43], [168, 66, 26], [190, 160, 40]][v % 4] : [[48, 124, 52], [66, 148, 60], [40, 108, 48], [90, 150, 55]][v % 4];
function fir(x, y, s = 1) {
  box(x, y, 0, .3 * s, .3 * s, 0, 1.1 * s, [90, 62, 38]);
  const green = [28, 92 + (hs(x, y) * 25 | 0), 52];
  for (let k = 0; k < 3; k++) { const z = (.8 + k * 1.15) * s, r = (1.7 - k * .42) * s; cone(x, y, r, z, z + 2 * s, green, 7, k * .4); if (S.season === 2) cone(x, y, r * .5, z + 1.15 * s, z + 2.04 * s, [238, 243, 246], 7, k * .4); }
}
function bare(x, y, s) {
  for (const [dx, dz, z] of [[1.4, 1.7, 2], [-1.3, 1.5, 2.3], [.8, 2.3, 2.6], [-.7, 2.5, 2.9], [.1, 2.8, 2.9]]) for (const [ax, ay] of [[1, 0], [0, 1]]) { const k = ax ? dx : dx * .6, ex = x + ax * k * s, ey = y + ay * k * s; poly([[x - .07, y, z * s], [x + .07, y, z * s], [ex + .02, ey, (z + dz) * s], [ex - .02, ey, (z + dz) * s]], [92, 74, 62]); }
}
function tree(x, y, s = 1, v = 0) {
  if (S.season === 2) { box(x, y, 0, .32 * s, .32 * s, 0, 3 * s, [100, 68, 40]); bare(x, y, s); return; }
  box(x, y, 0, .32 * s, .32 * s, 0, 2.2 * s, [100, 68, 40]);
  const c = leafC(v); cone(x, y, 1.7 * s, 3.2 * s, 5.1 * s, c, 7); cone(x, y, 1.7 * s, 3.2 * s, 1.7 * s, mul(c, .8), 7);
  const c2 = leafC(v + 1); cone(x + .6 * s, y + .3 * s, 1.1 * s, 2.8 * s, 4.1 * s, c2, 6, .5); cone(x + .6 * s, y + .3 * s, 1.1 * s, 2.8 * s, 1.9 * s, mul(c2, .8), 6, .5);
}
function birch(x, y, s = 1) {
  if (S.season === 2) { box(x, y, 0, .24 * s, .24 * s, 0, 3.4 * s, [232, 232, 224]); bare(x, y, s * 1.1); return; }
  box(x, y, 0, .24 * s, .24 * s, 0, 3.4 * s, [232, 232, 224]); for (const z of [.7, 1.5, 2.2]) box(x, y, 0, .26 * s, .26 * s, z * s, (z + .12) * s, [40, 40, 40]);
  const c = S.season === 1 ? [226, 190, 40] : S.season === 2 ? [225, 232, 236] : [120, 175, 70]; cone(x, y, 1.15 * s, 3.9 * s, 6.2 * s, c, 6); cone(x, y, 1.15 * s, 3.9 * s, 2.5 * s, mul(c, .82), 6);
}
const bush = (x, y, s = 1) => cone(x, y, .8 * s, 0, 1 * s, leafC((hs(x, y) * 4) | 0), 6);
const plant = (x, y, s, v) => v % 3 === 0 ? fir(x, y, s) : v % 3 === 1 ? tree(x, y, s, v >> 2) : birch(x, y, s);
function lamp(x, y, style, dirx) {
  if (style) { box(x, y, 0, .16, .16, 0, 3.6, [28, 34, 38]); box(x, y, 0, .46, .46, 3.6, 4.1, [255, 226, 150], { lit: nightV }); cone(x, y, .45, 4.1, 4.45, [28, 34, 38], 4, PI / 4); if (nightV > .25) lamp3(x, y, 3.85, 2, [255, 210, 130], .65 * nightV); }
  else { box(x, y, 0, .18, .18, 0, 6.2, [95, 100, 108]); box(x + dirx * .8, y, 0, 1.6, .1, 6.1, 6.22, [95, 100, 108]); box(x + dirx * 1.5, y, 0, .6, .3, 5.95, 6.15, [250, 248, 220], { lit: nightV }); if (nightV > .25) lamp3(x + dirx * 1.5, y, 5.9, 2.6, [255, 230, 170], .65 * nightV); }
}
function bench(x, y, dirx) { box(x, y, 0, .6, 1.8, .4, .52, [150, 95, 50]); box(x - dirx * .27, y, 0, .08, 1.8, .6, 1, [150, 95, 50]); for (const e of [-.75, .75]) box(x, y + e, 0, .55, .1, 0, .42, [50, 50, 55]); }
function fountain(x, y) {
  cyl(x, y, 4, 0, .55, [190, 188, 180], 12); cyl(x, y, 3.5, .5, .58, S.season === 2 ? [215, 235, 245] : [70, 160, 210], 12); cyl(x, y, .5, .5, 1.8, [200, 198, 190]); cyl(x, y, 1.3, 1.7, 1.95, [190, 188, 180], 10);
  if (S.season !== 2) for (let k = 0; k < 14; k++) { const a = (S.time * .8 + k / 14) % 1, an = k * 2.4; box(x + Math.sin(an) * a * 2.6, y + Math.cos(an) * a * 2.6, 0, .12, .12, 1.9 + a * 2.6 - a * a * 4, 2.15 + a * 2.6 - a * a * 4, [205, 232, 250], { lit: .4 }); }
}
function billboard(x, y, id) {
  const ads = ['🧃 СІК «ЯБЛУНЯ»', '🚗 АВТО «ВЕКТОРА» — НОВА МОДЕЛЬ', '🏖 ВІДПОЧИНОК НА ОЗЕРІ', 'ПРИСТЕБНИ РЕМІНЬ!', '🥛 МОЛОКО «ХМАРИНКА»', 'ЗБАВ ШВИДКІСТЬ — ТУТ ДІТИ'], bgs = ['#c0392b', '#14406e', '#16807a', '#d35400', '#3a7bd5', '#6b3fa0'];
  box(x, y, 0, .25, .25, 0, 3.4, [90, 90, 95]); box(x, y, 0, 5.4, .2, 3.4, 6, [60, 60, 66]);
  for (const e of [-1, 1]) decal(x, y + e * .12, 3.5, 5.2, 2.4, 0, e, board('ad' + id % 6, ads[id % 6], bgs[id % 6], 512, 256), { lit: .3 });
}

/* ---------- квартали ---------- */
const PAL = [[238, 214, 170], [232, 170, 140], [170, 196, 220], [226, 226, 214], [196, 214, 176], [214, 180, 214], [240, 200, 120], [185, 190, 200]];
const pickC = (i, j, q) => PAL[(hs(i, j, 120 + q) * PAL.length) | 0];
function lake(x0, y0, x1, y1, i, j) {
  rect(x0, y0, x1, y1, S.season === 2 ? '#d5e8f2' : '#2e7fb8', .004);
  if (S.season !== 2) for (let k = 0; k < 14; k++) { const x = x0 + 5 + hs(i, k, 130) * (x1 - x0 - 15), y = y0 + 5 + hs(k, j, 131) * (y1 - y0 - 10) + Math.sin(S.time + k) * .5; rect(x, y, x + 4, y + .35, '#7cc0e6', .006); }
}
function blockB(i, j, mini) {
  const X0 = i * B, Y0 = j * B, mx = X0 + B / 2, my = Y0 + B / 2, dk = dist_(i, j), R_ = k => hs(i, j, k), near = Math.hypot(mx - CX, my - CY);
  if (isMall(i, j)) return mallB(i, j, mini);
  if (tunB(i, j) || railB(i, j)) {                       /* ліс біля тунелю та колії */
    if (near > 190) return;
    for (let a = 0; a < 6; a++) for (let b = 0; b < 7; b++) { const x = X0 + 27 + a * 13 + hs(a + i, b, 132) * 6, y = Y0 + 17 + b * 13 + hs(a, b + j, 133) * 6; if (Math.abs(y - Y0 - 60) < 7 && railB(i, j)) continue; if (!tunHill(x, y)) fir(x, y, .9 + hs(a, b, 134) * .8); }
    return;
  }
  const a0 = X0 + RW + 13, a1 = X0 + B - RW - 13, b0 = Y0 + RW + 13, b1 = Y0 + B - RW - 13;
  if (isWater(i, j)) {                                    /* озеро з човнами та островом */
    if (!mini && near < 200) {
      const bx = mx + 28 * Math.sin(S.time * .05 + i), by = Y0 + 35 + R_(95) * 45; box(bx, by, PI / 2, 3, 9, .05, 1, [238, 238, 242]); box(bx, by, PI / 2, 2, 3.4, 1, 2.2, [60, 110, 180]);
      cyl(mx + 20, my + 18, 9, 0, .7, S.season === 2 ? [230, 236, 240] : [105, 150, 80], 10); fir(mx + 18, my + 18, 1.3); birch(mx + 23, my + 21, 1);
      for (let k = 0; k < 4; k++) { const d = Y0 + 20 + hs(i, k, 135) * 80, x = X0 + 18 + hs(k, j, 136) * 30; box(x, d, .5 + k, .5, .8, .05, .35, [245, 245, 235]); box(x, d + .35, .5 + k, .2, .25, .3, .75, [245, 245, 235]); }
    }
    house(mx - 24, b1 - 8, 18, 12, 0, 7, [235, 225, 200], 'brick'); return;
  }
  if (R_(8) > .88) {                                      /* школа */
    house(mx, my + 14, 64, 22, 0, 12, [245, 205, 90], 'brick'); house(mx - 24, my - 12, 16, 30, 0, 9, [245, 205, 90], 'brick');
    decal(mx, my + 2.9, 8.6, 18, 2.2, 0, -1, board('school', 'ШКОЛА № 7', '#7a2d2d'), { lit: .3 });
    if (near < 170) { for (let k = 0; k < 6; k++) fir(a0 + 8 + k * 13, b0 + 3, .9); }
    return;
  }
  const kind = R_(137), home = byMall(i, j) || dk === 'normal' && kind <= .84 || dk === 'water' || dk === 'center' && kind <= .84 && hs(i, j, 184) > .65 || (dk === 'private' || dk === 'industry') && hs(i, j, 185) > .75;
  if (home) return estate(i, j, mini);
  if (dk === 'private') {
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const hx = a0 + 9 + a * 20.5, hy = b0 + 9 + b * 20.5, q = (a * 4 + b), v = hs(i * 9 + a, j * 9 + b, 138); if (mini && (a % 3 && b % 3)) continue;
      const w = 7 + v * 5, l = 7 + hs(a, b, i) * 4, hh = v > .66 ? 6 : 3.4, c = pickC(i + a, j + b, q);
      house(hx, hy, w, l, 0, hh, c, v > .5 ? 'brick' : 'panel'); gable(hx, hy, w + 1, l + .8, hh + .3, 2.6, S.season === 2 ? [225, 232, 238] : [[160, 62, 48], [70, 90, 110], [90, 110, 60], [120, 75, 45]][(v * 4 | 0)], c);
      box(hx + w / 4, hy, 0, .7, .7, hh + 1, hh + 3.4, [150, 80, 60]);
      if (near < 120) plant(hx + 8.5, hy + 8, .7 + v * .4, q + i);
    }
    return;
  }
  if (dk === 'industry') {
    house(mx - 10, b0 + 16, 56, 26, 0, 9, [180, 185, 190], 'panel'); box(mx - 10, b0 + 16, 0, 57, 27, 9, 10, [110, 70, 60]);
    for (let k = 0; k < 3; k++) { cyl(a0 + 12 + k * 17, b1 - 16, 6.5, 0, 13 + k % 2 * 4, [200, 200, 196], 12); cone(a0 + 12 + k * 17, b1 - 16, 6.5, 13 + k % 2 * 4, 16 + k % 2 * 4, [150, 155, 160], 12); }
    const ch = 34 + R_(3) * 14; for (let k = 0; k < 6; k++) cyl(a1 - 7, b1 - 7, 2.6 - k * .15, k * ch / 6, (k + 1) * ch / 6, k % 2 ? [230, 230, 225] : [190, 60, 50], 10);
    decal(mx - 10, b0 + 2.9, 5, 20, 2.6, 0, -1, board('plant', '🏭 ЗАВОД «ШЕСТІРНЯ»', '#30343c'));
    if (!mini && near < 180) for (let n = 0; n < 6; n++) { const a = (S.time * .2 + n / 6) % 1; sprite(a1 - 7 + a * 10, b1 - 7, ch + a * 18 - 2, 3 + a * 8, 3 + a * 8, GLOWT, { a: .75 * (1 - a) }); }
    return;
  }
  if (kind > .84 && dk !== 'water') {                     /* парк зі ставком і фонтаном */
    rect(a0 - 8, my - 2, a1 + 8, my + 2, '#c9b58a', .006); rect(mx - 2, b0 - 8, mx + 2, b1 + 8, '#c9b58a', .006);
    lake(mx + 8, my + 8, a1 - 2, b1 - 2, i, j); fountain(mx, my);
    if (near < 200) for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) { const x = a0 + a * 13 + hs(a, b, i) * 5, y = b0 + b * 13 + hs(b, a, j) * 5; if (Math.abs(x - mx) < 8 || Math.abs(y - my) < 8 || (x > mx + 5 && y > my + 5)) continue; plant(x, y, .8 + hs(a, b, 139) * .5, a * 3 + b + i); }
    if (near < 90) for (const e of [-1, 1]) { bench(mx + e * 6, my + 7, -e); bench(mx + e * 6, my - 7, -e); }
    return;
  }
  const centre = dk === 'center';
  /* крамниці по периметру */
  const sideShops = centre || dk === 'normal' || kind > .4;
  if (sideShops) for (let side = 0; side < 4; side++) {
    if (mini && side % 2) continue;
    const [nx, ny] = [[-1, 0], [1, 0], [0, -1], [0, 1]][side];
    for (let k = 0; k < 4; k++) {
      const t = -25.5 + k * 17, id = (hs(i * 5 + side, j * 7 + k, 140) * 997) | 0; if (id % 7 === 0) { if (near < 130) plant(mx + (nx ? nx * 34 : t), my + (ny ? ny * 34 : t), 1.2, id); continue; }
      shop(mx + (nx ? nx * 35.5 : t), my + (ny ? ny * 35.5 : t), nx ? 9 : 14, ny ? 9 : 14, nx, ny, id, pickC(i, j, side * 4 + k));
    }
  }
  /* великі будинки всередині */
  const towers = centre ? 4 : kind > .6 ? 2 : 3;
  for (let q = 0; q < towers; q++) {
    const tx = mx + (q % 2 ? 13 : -13), ty = my + (q > 1 ? 13 : -13), v = hs(i + q, j, 141);
    if (centre) { const hh = 36 + v * 75, c = [[150, 190, 225], [180, 215, 215], [215, 200, 170], [175, 180, 205]][(v * 97 | 0) % 4]; house(tx, ty, 21, 21, 0, hh, c, 'glass'); if (v > .5) { house(tx, ty, 13, 13, hh, hh + 18, c, 'glass'); box(tx, ty, 0, .5, .5, hh + 18, hh + 30, [190, 195, 200]); } else if (v > .25) cone(tx, ty, 13, hh, hh + 9, [90, 120, 150], 4, PI / 4); }
    else { const hh = (v > .55 ? 27 : 15) + (v * 53 % 1) * 12; house(tx, ty, q % 2 ? 16 : 22, q % 2 ? 22 : 15, 0, hh, pickC(i, j, q + 20), v > .75 ? 'brick' : 'panel'); }
  }
}
/* ---------- тунель ---------- */
const tunAt = (i, j) => hs(i, j, 22) > .93;
/* пагорб над тунелем: |x-вісь| від краю дороги до RW+18 */
function tunHill(x, y) { const i = Math.round(x / B), j = Math.floor(y / B), ry = y - j * B, ax = Math.abs(x - i * B); return tunAt(i, j) && ry > TUN0 && ry < TUN1 && ax < RW + 19; }
const HILL = [[0, 8.6], [RW + 1, 8.6], [RW + 5, 7.8], [RW + 10, 5.4], [RW + 15, 2.4], [RW + 19, 0]];
function tunnelB(i, j) {
  const cx = i * B, y0 = j * B + TUN0, y1 = j * B + TUN1, H = 5.6, grass = S.season === 2 ? [226, 233, 238] : S.season === 1 ? [140, 122, 52] : [78, 132, 62];
  /* стіни: біла плитка знизу, жовта смуга, темний бетон зверху */
  for (let y = y0; y < y1 - .1; y += 4) {
    const ye = Math.min(y1, y + 4), alt = Math.round((y - y0) / 4) % 2;
    for (const e of [-1, 1]) {
      const x = cx + e * RW, W_ = (z0, z1, c, lit) => poly([[x, y, z0], [x, ye, z0], [x, ye, z1], [x, y, z1]], c, { lit });
      W_(0, .45, [70, 72, 76], .45); W_(.45, 2.3, alt ? [214, 218, 214] : [198, 204, 202], .62); W_(2.3, 2.55, [236, 180, 30], .8); W_(2.55, H, alt ? [112, 114, 118] : [100, 103, 108], .35);
      box(x - e * .03, y, 0, .05, .12, .45, H, [75, 78, 84], { lit: .4 });
      box(x - e * .1, y + 2, 0, .16, .35, .8, .95, [255, 190, 60], { lit: 1 });
    }
    /* стеля з лампами */
    poly([[cx - RW, y, H], [cx + RW, y, H], [cx + RW, ye, H], [cx - RW, ye, H]], alt ? [66, 68, 74] : [58, 60, 66], { lit: .3 });
    for (const e of [-3.5, 3.5]) { box(cx + e, y + 2, 0, .5, 2.2, H - .16, H - .02, [255, 244, 205], { lit: 1 }); if (Math.abs(y - CY) < 45) lamp3(cx + e, y + 2, H - .35, 1.5, [255, 225, 160], .4); }
    box(cx, y + 2, 0, .22, 4, H - .22, H, [40, 42, 48], { lit: .3 });
  }
  /* аварійні виходи та вентилятори */
  for (let y = y0 + 20; y < y1 - 8; y += 26) for (const e of [-1, 1]) {
    decal(cx + e * (RW - .06), y, .45, 1.5, 2.3, -e, 0, tex('door', 96, 144, () => { X.fillStyle = '#1d7a45'; X.fillRect(0, 0, 96, 144); X.fillStyle = '#cfd8d3'; X.fillRect(14, 40, 68, 104); txt('SOS', 48, 22, 30, '#fff'); txt('🚪', 48, 92, 44, '#000'); }), { lit: .85 });
    box(cx + e * 2, y + 9, 0, 1, 2.4, H - .85, H - .2, [135, 140, 148], { lit: .45 });
  }
  /* зовнішня оболонка: бетон із боків, трава на пагорбі */
  for (const e of [-1, 1]) {
    for (let k = 1; k < HILL.length - 1; k++) { const [a, za] = HILL[k], [b, zb] = HILL[k + 1]; poly([[cx + e * a, y0 + .6, za], [cx + e * a, y1 - .6, za], [cx + e * b, y1 - .6, zb], [cx + e * b, y0 + .6, zb]], mul(grass, 1 - k * .045)); }
    for (let y = y0 + 8; y < y1 - 6; y += 11) for (const [d, z] of [[RW + 4, 7.9], [RW + 10, 5.3]]) { const q = hs(y, d * e, 150); if (q > .35) { const x = cx + e * (d + q * 2); cone(x, y + q * 5, 1.3 * q + .4, z - .6, z + 3.4 * q, S.season === 2 ? [60, 100, 80] : [30, 88, 50], 6); } }
  }
  poly([[cx - RW - 1, y0 + .6, 8.6], [cx + RW + 1, y0 + .6, 8.6], [cx + RW + 1, y1 - .6, 8.6], [cx - RW - 1, y1 - .6, 8.6]], grass);
  /* портали */
  for (const [y, n] of [[y0, -1], [y1, 1]]) {
    for (const e of [-1, 1]) {
      const P = [[cx + e * RW, y, 0], [cx + e * (RW + 19), y, 0]];
      for (let k = HILL.length - 2; k >= 1; k--) P.push([cx + e * HILL[k][0], y, HILL[k][1] + .35]);
      P.push([cx + e * RW, y, 8.95]); poly(P, [158, 150, 138]);
      for (let z = 1; z < 6; z += 1.2) poly([[cx + e * (RW + .9), y + n * .03, z], [cx + e * (RW + 9.5 - z * .4), y + n * .03, z], [cx + e * (RW + 9.5 - z * .4), y + n * .03, z + .08], [cx + e * (RW + .9), y + n * .03, z + .08]], [120, 113, 104]);
      box(cx + e * (RW + .55), y + n * .25, 0, 1.1, .7, 0, H, [188, 182, 170]);
      for (let k = 0; k < 8; k++) box(cx + e * (RW + .55), y + n * .62, 0, .9, .05, k * .55, k * .55 + .28, [240, 190, 20], { lit: .3 });
    }
    box(cx, y + n * .2, 0, RW * 2 + 2.2, .8, H, 7.1, [196, 190, 178]); box(cx, y - n * .1, 0, RW * 2, .5, 7.1, 8.95, [158, 150, 138]); box(cx, y + n * .25, 0, RW * 2 + 3, .9, 8.95, 9.35, [120, 114, 104]);
    decal(cx, y + n * .64, 5.75, 8, 1.2, 0, n, board('tun', 'ТУНЕЛЬ «КАШТАНОВИЙ»', '#14406e'), { lit: .6 });
    for (const e of [-3.5, 3.5]) { box(cx + e, y + n * .7, 0, .7, .2, 5.0, 5.55, [20, 22, 26]); const go = (e > 0) === (n < 0); decal(cx + e, y + n * .82, 5.03, .5, .5, 0, n, tex('lane' + go, 64, 64, () => { X.fillStyle = '#111'; X.fillRect(0, 0, 64, 64); txt(go ? '⬇' : '✖', 32, 34, 48, go ? '#3f5' : '#f33'); }), { lit: 1 }); }
  }
}

/* ---------- ТЦ з великою парковкою ---------- */
const MROWS = [[9, 14.5, 1], [22, 27.5, -1], [27.5, 33, 1], [40.5, 46, -1], [46, 51.5, 1], [59, 64.5, -1]], MN = 24, MU = 21.6, MW = 3.2;
const aisleCol = k => k === 11 || k === 12; /* центральний проїзд до входу */
function isMall(i, j) {
  if (hs(i, j, 110) < .9) return false;
  if (railB(i, j) || tunB(i, j) || isWater(i, j) || isWater(i - 1, j) || hs(i, j, 8) > .88) return false;
  return !(hs(i, j, 1) > .6 || hs(i, j, 60) > .8 || hs(i, j, 31) > .8 || hs(i + 1, j, 7) > .82 || hs(i + 1, j, 80) > .85 || hs(i + 1, j, 50) > .9);
}
const isleCol = k => k === 5 || k === 18; /* острівці з деревами */
const spotFree = (i, j, r, k) => !aisleCol(k) && !isleCol(k) && hs(i * 31 + r, j * 17 + k, 160) > .6;
const spotRect = (i, j, r, k) => [i * B + MU + k * MW, j * B + MROWS[r][0], i * B + MU + (k + 1) * MW, j * B + MROWS[r][1]];
function mallCars(i, j) {
  for (let r = 0; r < MROWS.length; r++) for (let k = 0; k < MN; k++) {
    if (isleCol(k)) { const [a0, b0, a1, b1] = spotRect(i, j, r, k), x = (a0 + a1) / 2, y = (b0 + b1) / 2; if (Math.abs(x - S.x) < 75 && Math.abs(y - S.y) < 75) STAT.push({ x, y, h: 0, l: 4.6, w: 2.2, v: 0, isle: 1 }); continue; }
    if (aisleCol(k) || spotFree(i, j, r, k)) continue; const [x0, y0, x1, y1] = spotRect(i, j, r, k), x = (x0 + x1) / 2, y = (y0 + y1) / 2;
    if (Math.abs(x - S.x) > 75 || Math.abs(y - S.y) > 75) continue;
    const q = hs(r + i, k + j, 161), ty = q > .8 ? 2 : q > .6 ? 1 : 0;
    STAT.push({ x: x + (q - .5) * .2, y, h: hs(k, r, 162) > .5 ? 0 : PI, l: TY[ty].l * .96, w: 1.78, v: 0, ty, col: COLS[(q * 97 | 0) % COLS.length], brake: false, dmg: 0, park: 1 });
  }
}
const MALLS = [['СОНЯЧНИЙ', '#d35400', [240, 220, 190]], ['ЛАЗУР', '#0e6e8c', [190, 218, 232]], ['КАШТАН', '#2e6b34', [214, 226, 196]], ['АВРОРА', '#6b3fa0', [222, 208, 232]]];
function mallB(i, j, mini) {
  const X0 = i * B, Y0 = j * B, [name, bg, c] = MALLS[(hs(i, j, 163) * MALLS.length) | 0], near = Math.hypot(X0 + 60 - CX, Y0 + 55 - CY);
  rect(X0 + RW, Y0 + 7.5, X0 + B - RW, Y0 + 70, S.season === 2 ? '#767c85' : '#3d3f45', .012);
  rect(X0 + RW, Y0 + 70, X0 + B - RW, Y0 + 80, '#cdbfa8', .014);
  /* будівля: скляний фасад, вхід, велика вивіска */
  const bx = X0 + 60, fy = Y0 + 80;
  house(bx, Y0 + 97, 88, 28, 5, 17, c, 'glass'); box(bx, Y0 + 97, 0, 87.8, 27.8, 0, 5, mul(c, .8));
  for (let k = -3; k <= 3; k++) if (k) decal(bx + k * 11.6, fy + 2.94, .2, 11, 4.2, 0, -1, shopWin(), { lit: .2 + nightV * .8 });
  box(bx, fy + .5, 0, 16, 7, 5.2, 5.8, col(bg).slice(0, 3)); for (const e of [-7, 7]) box(bx + e, fy - 2.4, 0, .5, .5, 0, 5.2, [220, 222, 226]);
  decal(bx, fy + 2.9, .1, 12, 4.6, 0, -1, tex('mdoor', 256, 128, () => { X.fillStyle = '#223646'; X.fillRect(0, 0, 256, 128); for (let k = 0; k < 4; k++) { const gr = X.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#bfe4f5'); gr.addColorStop(1, '#f2e2ae'); X.fillStyle = gr; X.fillRect(8 + k * 62, 12, 54, 116); } }), { lit: .4 + nightV * .6 });
  box(bx, fy + 2.4, 0, 25, .8, 8.2, 12, [40, 44, 52]);
  decal(bx, fy + 1.95, 8.4, 24, 3.4, 0, -1, board('mall' + name, '🛍 ТРЦ «' + name + '»', bg, 1024, 192), { lit: .55 + nightV * .45 });
  const ids = [0, 2, 8, 9, 10, 7];
  ids.forEach((id, q) => { const x = bx + (q < 3 ? -36 + q * 10.4 : 16 + (q - 3) * 10.4); decal(x, fy + 2.9, 6.2, 9.4, 1.8, 0, -1, board(SHOPS[id][0], SHOPS[id][0], SHOPS[id][1]), { lit: .4 }); });
  if (mini) return;
  /* розмітка місць */
  if (near < 190) for (let r = 0; r < MROWS.length; r++) {
    const [v0, v1] = MROWS[r];
    for (let k = 0; k <= MN; k++) if (k !== 12) rect(X0 + MU + k * MW - .06, Y0 + v0, X0 + MU + k * MW + .06, Y0 + v1, '#e8e8e8', .03);
    const base = MROWS[r][2] > 0 ? v1 : v0; rect(X0 + MU, Y0 + base - .06, X0 + MU + 11 * MW, Y0 + base + .06, '#e8e8e8', .031); rect(X0 + MU + 13 * MW, Y0 + base - .06, X0 + MU + MN * MW, Y0 + base + .06, '#e8e8e8', .031);
  }
  /* пішохідний перехід до входу, в’їзна арка, таблички секторів */
  for (let u = 52; u < 68; u += 1.5) rect(X0 + u, Y0 + 66.2, X0 + u + .8, Y0 + 69.4, '#f2f2f2', .032);
  if (near < 150) {
    for (const u of [52, 68]) { box(X0 + u, Y0 + 8.4, 0, .3, .3, 0, 3, [70, 74, 82]); decal(X0 + u, Y0 + 8.18, 2.5, 1.2, 1.2, 0, -1, tex('inP', 96, 96, () => { X.fillStyle = '#1b5fd0'; X.fillRect(0, 0, 96, 96); txt('P', 48, 40, 60, '#fff'); txt('⬆', 48, 80, 26, '#fff'); }), { lit: .5 }); lamp(X0 + u, Y0 + 68, 1, 0); }
    for (const [v, a] of [[27.5, 'А'], [46, 'Б']]) for (const [u, n] of [[38, 1], [82, 2]]) { box(X0 + u, Y0 + v, 0, .1, .1, 0, 2.5, [90, 94, 102]); for (const e of [-1, 1]) decal(X0 + u, Y0 + v + e * .08, 2.5, .95, .95, 0, e, tex('sec' + a + n, 64, 64, () => { X.fillStyle = '#14406e'; X.fillRect(0, 0, 64, 64); txt(a + n, 32, 34, 32, '#fff'); }), { lit: .4 }); }
  }
  /* стрілки проїздів, ліхтарі, клумби, прапори */
  for (const v of [18.2, 36.7, 55.2]) for (let u = 24; u < 90; u += 22) { rect(X0 + u, Y0 + v - .15, X0 + u + 3, Y0 + v + .15, '#f4d03f', .03); flat([[X0 + u + 3, Y0 + v - .6, .03], [X0 + u + 4.4, Y0 + v, .03], [X0 + u + 3, Y0 + v + .6, .03]], '#f4d03f'); }
  if (near < 170) {
    for (const v of [27.5, 46]) for (const u of [MU - 1.2, MU + MN * MW + 1.2]) { box(X0 + u, Y0 + v, 0, 1.6, 8, 0, .35, [190, 188, 180]); lamp(X0 + u, Y0 + v, 0, u < 50 ? 1 : -1); bush(X0 + u, Y0 + v - 2.6, 1); bush(X0 + u, Y0 + v + 2.6, 1); }
    for (let k = 0; k < 9; k++) { fir(X0 + B - RW - 4, Y0 + 11 + k * 7.4, .8); }
    for (let k = 0; k < 6; k++) { const u = bx - 40 + k * 4.6 + (k > 2 ? 57 : 0); box(X0 * 0 + u, fy - 4.5, 0, .12, .12, 0, 6, [200, 200, 205]); box(u + .8, fy - 4.5, 0, 1.5, .05, 4.6, 5.8, col(bg).slice(0, 3)); }
    fountain(bx - 20, Y0 + 73.5); fountain(bx + 20, Y0 + 73.5);
  }
  /* в'їзд і вивіска біля дороги */
  const px = X0 + RW + 3, py = Y0 + 7.8; box(px, py, 0, .35, .35, 0, 4.4, [70, 74, 82]); box(px, py, 0, 4.4, .35, 4.4, 6.6, [40, 44, 52]);
  for (const e of [-1, 1]) decal(px, py + e * .2, 4.5, 4.2, 2, 0, e, board('mp' + name, '🅿 ТРЦ «' + name + '»', bg, 512, 256), { lit: .6 });
  signB('parking', X0 + RW + 1, Y0 + 16);
  for (let k = 0; k < 7; k++) { const t = (S.time * .045 + k / 7) % 1, e = k % 2 ? 1 : -1, x = bx + e * (6 + t * 30), y = fy - 3.5 - (k % 3); if (near < 90) pedB3({ k: k % 5 === 4 ? 4 : k % 4 === 3 ? 1 : 0, col: ['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad'][k % 5], ph: S.time * 5 + k }, x, y); }
}

/* ---------- тверді перешкоди ---------- */
function solidAt(x, y) {
  const i = Math.floor(x / B), j = Math.floor(y / B), u = x - i * B, v = y - j * B;
  const ri = Math.round(x / B), ax = Math.abs(x - ri * B), ry = y - j * B;
  if (tunAt(ri, j) && ry > TUN0 - .6 && ry < TUN1 + .6 && ax > RW - .15 && ax < RW + 19) return 'tunnel';
  if (isWater(ri - 1, j) && isWater(ri, j) && !tunAt(ri, j) && ry > RW + 2 && ry < B - RW - 2 && ax > RW + .25 && ax < RW + 6) return 'rail';
  if (hasSTO(ri, j) && x - ri * B > -RW - 13 && x - ri * B < -RW - 8.9 && ry > 65.5 && ry < 80.5) return 'wall';
  if (isMall(i, j)) return u > 16 && u < 104 && v > 82.8 && v < 111.2 ? 'wall' : null;
  const e = isWater(i, j) ? RW + 4.4 : RW + 12;
  return u > e && u < B - e && v > e && v < B - e ? (isWater(i, j) ? 'water' : 'wall') : null;
}
function carSolid() {
  const P = corners(PL()); let r = null;
  for (let k = 0; k < 4 && !r; k++) { const a = P[k], b = P[(k + 1) % 4]; r = solidAt(a[0], a[1]) || solidAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  return r;
}
function wallHit() {
  const what = carSolid(); if (!what) return;
  const hard = Math.abs(S.speed); S.x = S.px; S.y = S.py; S.h = S.ph0; S.speed *= -.25;
  /* якщо авто вже опинилося всередині стіни — виштовхуємо на дорогу */
  if (carSolid()) { const ri = Math.round(S.x / B), d = Math.sign(ri * B - S.x); S.x += d * .15; }
  if (hard > 3 && can('bld', 1.2)) { S.shake = Math.min(1, .2 + hard / 25); S.flash = S.shake; thud(); burst(S.x + Math.sin(S.h) * 2, S.y + Math.cos(S.h) * 2, 12); hurt(Math.min(25, hard * .55)); fine(hard > 12 ? 10 : 3, what === 'tunnel' ? 'Удар об стіну тунелю!' : what === 'rail' ? 'Удар об огорожу мосту!' : what === 'water' ? 'Ледь не з’їхав у воду!' : 'Зіткнення з перешкодою!'); }
}

/* ---------- несподіванки на дорозі ---------- */
let SUR = [];
function surprise(kind) {
  const ax = Math.abs(Math.cos(S.h)) > .7 ? 'v' : 'h', dir = ax === 'v' ? Math.sign(Math.cos(S.h)) : Math.sign(Math.sin(S.h)), idx = Math.round((ax === 'v' ? S.x : S.y) / B), L = laneOf(ax, dir, idx), p = ax === 'v' ? S.y : S.x;
  if (Math.abs((ax === 'v' ? S.x : S.y) - L) > 3.2) return false;
  const at = (d, side) => { const q = p + dir * d, lat = L + (ax === 'v' ? dir : -dir) * side; return ax === 'v' ? [lat, q] : [q, lat]; };
  const hd = ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2);
  const d = Math.max(24, Math.abs(S.speed) / 3.6 * 2.6);
  if (segKind(...at(d, 0)) === 'tunnel') return false;
  if (kind === 'door') {
    const a = at(d + 4, 3.1); SUR.push({ k: 'door', x: a[0], y: a[1], h: hd, open: 0, t: 14, car: { x: a[0], y: a[1], h: hd, ty: 0, w: 1.8, l: 4.5, col: [60, 90, 170], brake: false, dmg: 0 } });
    toast('🅿 Припаркована машина біля краю. Тримай боковий інтервал!', 'bad');
  } else {
    if (cars.some(c => Math.hypot(c.x - at(d, 0)[0], c.y - at(d, 0)[1]) < 14)) return false;
    const a = at(Math.max(18, d * .75), 0), c = mkCar(0, a[0], a[1], hd, { cv: Math.max(7, Math.abs(S.speed) / 3.6), col: [235, 150, 30] }); c.v = c.cv; c.panic = 2.2; c.stopFor = 4.5;
  }
  return true;
}
function surStep(dt, sp) {
  if (!EX && !isMall(Math.floor(S.x / B), Math.floor(S.y / B)) && S.time > (S.nextSur || 35) && sp > 18 && onRoad(S.x, S.y)) S.nextSur = surprise(['door', 'brake'][Math.random() * 2 | 0]) ? S.time + 40 + Math.random() * 30 : S.time + 4;
  for (let n = SUR.length - 1; n >= 0; n--) {
    const o = SUR[n]; o.t -= dt; if (o.t < 0 || Math.hypot(o.x - S.x, o.y - S.y) > 150) { SUR.splice(n, 1); continue; }
    {
      const dist = Math.hypot(o.x - S.x, o.y - S.y);
      if (dist < Math.max(16, sp * .55)) o.go = true;
      if (o.go && o.open < 1) { if (o.open === 0) toast('🚪 Відчиняються дверцята!', 'bad'); o.open = Math.min(1, o.open + dt * 2.2); }
      const s = Math.sin(o.h), c = Math.cos(o.h), hx = o.x - c * .92 + s * .6, hy = o.y + s * .92 + c * .6, a = o.open * 1.15;
      o.door = { x: hx - c * Math.sin(a) * .6 - s * Math.cos(a) * .6, y: hy + s * Math.sin(a) * .6 - c * Math.cos(a) * .6, h: o.h + a, w: .14, l: 1.2 };
      const hitDoor = o.open > .2 && obb(PL(), o.door), hitCar = obb(PL(), o.car);
      if (hitDoor || hitCar) { S.x = S.px; S.y = S.py; S.h = S.ph0; S.speed *= -.2; if (can('door', 2)) { S.shake = .8; S.flash = .6; thud(); hurt(10); fine(15, hitDoor ? 'Удар у відчинені дверцята!' : 'Зачепив припарковане авто!'); } }
    }
  }
}
function surDraw(mini) {
  for (const o of SUR) {
    { carItems(o.car, mini); if (o.door) { box(o.door.x, o.door.y, o.door.h, .12, 1.2, .35, 1.05, [90, 130, 215]); box(o.door.x, o.door.y, o.door.h, .08, 1, 1.05, 1.4, [150, 190, 215]); } }
  }
}

/* ---------- парковка біля ТЦ ---------- */
function goMall(i, j) {
  tp(i * B + 61.6, j * B + 9.5, 0);
  toast('🛍 Постав авто на будь-яке вільне місце й підніми ручник');
}
function mallStep(dt, sp) {
  const c = { i: Math.floor(S.x / B), j: Math.floor(S.y / B) };
  if (!isMall(c.i, c.j)) return;
  if (sp > 22 && S.y - c.j * B < 70 && can('lot', 8)) fine(3, 'На парковці їдь повільно (не швидше 20 км/год)');
  if (!(S.hb && sp < .5)) { S.parked = null; return; }
  const P = corners(PL());
  for (let r = 0; r < MROWS.length; r++) for (let k = 0; k < MN; k++) {
    const [x0, y0, x1, y1] = spotRect(c.i, c.j, r, k);
    if (!spotFree(c.i, c.j, r, k) || !P.every(p => p[0] > x0 - .2 && p[0] < x1 + .2 && p[1] > y0 - .3 && p[1] < y1 + .3)) continue;
    const key = 'm' + c.i + ',' + c.j + ',' + r + ',' + k; if (S.parked === key || done[key]) return;
    S.parked = key; done[key] = 1; 
    S.score += 10; $('score').textContent = 'Бали: ' + S.score; toast('✅ Гарно припарковано! +10', 'ok'); tone(660, .15, 'sine', .1); tone(880, .3, 'sine', .1, .16); return;
  }
}

/* ---------- сцена ---------- */
function world(mini, ci, cj) {
  const sn = S.season, R = mini ? 2 : 3;
  /* земля: квартали */
  for (let i = ci - R; i < ci + R; i++) for (let j = cj - R; j < cj + R; j++) {
    const x0 = i * B + RW, x1 = (i + 1) * B - RW, y0 = j * B + RW, y1 = (j + 1) * B - RW;
    rect(x0, y0, x1, y1, sn === 2 ? '#d3dade' : '#aaa9a4', 0);
    if (isMall(i, j)) continue;
    if (isWater(i, j)) lake(x0 + 4.5, y0 + 4.5, x1 - 4.5, y1 - 4.5, i, j);
    else rect(x0 + 6.5, y0 + 6.5, x1 - 6.5, y1 - 6.5, sn === 2 ? '#eef3f6' : sn === 1 ? '#8f8238' : '#558f47', .004);
  }
  const rc = sn === 2 ? '#6b6f78' : raining() ? '#34373e' : '#4b4b50';
  for (let i = ci - R; i <= ci + R; i++) rect(i * B - RW, CY - 380, i * B + RW, CY + 380, rc, .018);
  for (let j = cj - R; j <= cj + R; j++) rect(CX - 380, j * B - RW, CX + 380, j * B + RW, rc, .018);
  /* будівлі */
  for (let i = ci - R; i < ci + R; i++) for (let j = cj - R; j < cj + R; j++) { const mx = (i + .5) * B, my = (j + .5) * B; if (Math.hypot(mx - CX, my - CY) < (mini ? 160 : 330)) blockB(i, j, mini); }
  for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) if (tunAt(i, j) && Math.hypot(i * B - CX, j * B + 60 - CY) < (mini ? 150 : 260)) tunnelB(i, j);
  if (mini) return;
  /* вулиці та їхні об’єкти */
  for (let j = cj - 2; j <= cj + 2; j++) if (hs(j, 0, 30) > .72) { for (const e of [-.75, .75]) rect(CX - 140, j * B + e - .07, CX + 140, j * B + e + .07, '#a8a8a8', .05); for (let i = ci - 2; i <= ci + 2; i++) signB('tram', i * B + B / 2, j * B + RW + 1.2); }
  for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) street(i, j);
  trees(ci, cj);
}
function trees(ci, cj) {
  for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) {
    const cx = i * B, cy = j * B, style = hs(i, j, 170) > .5 ? 1 : 0, kind = (hs(i, j, 171) * 3) | 0;
    /* уздовж вертикальної (e) та горизонтальної вулиць */
    for (let t = 22; t < B - 18; t += 11) for (const e of [-1, 1]) {
      const n = Math.round((t - 22) / 11), q = (hs(i + e, j + t, 172) * 12) | 0;
      for (const vert of [true, false]) {
        const x = vert ? cx + e * (RW + 4.2) : cx + t, y = vert ? cy + t : cy + e * (RW + 4.2);
        if (Math.hypot(x - CX, y - CY) > 105) continue;
        const bi = Math.floor(x / B), bj = Math.floor(y / B);
        if (tunHill(x, y) || isMall(bi, bj) || offOk(x, y) || segKind(cx, y) === 'bridge' && vert || railB(bi, bj) && Math.abs(y - bj * B - 60) < 6 || isWater(bi, bj)) continue;
        if (n % 2) { if (!vert) lamp(x, y, 1, 0); else lamp(x, y, style, -e); }
        else plant(x, y, .75 + (q % 4) * .09, kind === 2 ? q : kind + 3 * (q % 4));
        if (vert && q === 5 && n % 2 === 0) { bush(x + e * 1.4, y + 3, .9); bench(x - e * .2, y + 5, -e); }
      }
    }
    if (hs(i, j, 173) > .7) { const x = cx - RW - 8, y = cy + 96; if (!tunHill(x, y) && !isMall(i - 1, j) && !isWater(i - 1, j) && Math.hypot(x - CX, y - CY) < 150) billboard(x, y, (hs(i, j, 174) * 60) | 0); }
  }
}
function street(i, j) {
  const cx = i * B, cy = j * B, dd = Math.hypot(cx - CX, cy + 55 - CY), sn = S.season; if (dd > 210) return;
  const tun = tunAt(i, j);
  if (rule(i, j, 'v') === 'round') { const ring = (r, z, c) => flat(Array.from({ length: 24 }, (_, k) => [cx + Math.sin(k * TAU / 24) * r, cy + Math.cos(k * TAU / 24) * r, z]), c); ring(3.9, .05, '#c8c8c8'); ring(3.4, .06, sn === 2 ? '#eef3f6' : '#4f8a45'); if (dd < 130) fir(cx, cy, .9); }
  for (const e of [-1, 1]) { rect(cx + e * (RW - .5) - .1, cy + RW, cx + e * (RW - .5) + .1, cy + B - RW, '#eee', .03); rect(cx + RW, cy + e * (RW - .5) - .1, cx + B - RW, cy + e * (RW - .5) + .1, '#eee', .03); }
  for (let t = SL + 2; t < B - SL - 2; t += 8) { rect(cx - .1, cy + t, cx + .1, cy + t + 3, '#fff', .03); rect(cx + t, cy - .1, cx + t + 3, cy + .1, '#fff', .03); }
  if (dd < 150) for (let q = 0; q < 4; q++) {
    const hd = q * PI / 2, dx = Math.sin(hd), dy = Math.cos(hd), rx = Math.cos(hd), ry = -Math.sin(hd), P = (a, b, z = .04) => [cx - dx * a + rx * b, cy - dy * a + ry * b, z];
    flat([P(SL + .5, .2), P(SL + .5, 6.8), P(SL - .1, 6.8), P(SL - .1, .2)], '#fff');
    for (let s = -5; s < 5; s++) flat([P(RW + 2, s * 1.3 + .1), P(RW + 2, s * 1.3 + 1.1), P(RW + 5.5, s * 1.3 + 1.1), P(RW + 5.5, s * 1.3 + .1)], '#e8e8e8');
  }
  if (!tun) {
    if (segKind(cx, cy + 60) === 'bridge' && dd < 180) { const by0 = cy + RW + 2, by1 = cy + B - RW - 2; for (const e of [-1, 1]) { const x = cx + e * (RW + .5); box(x, (by0 + by1) / 2, 0, .35, by1 - by0, 0, .35, [205, 200, 190]); box(x, (by0 + by1) / 2, 0, .2, by1 - by0, 1, 1.15, [60, 90, 110]); for (let y = by0; y <= by1; y += 2.5) if (Math.abs(y - CY) < 90) box(x, y, 0, .14, .14, .3, 1.05, [60, 90, 110]); for (let y = by0; y <= by1; y += 24.5) { box(x, y, 0, .7, .7, 0, 2, [212, 206, 194]); lamp(x, y, 1, 0); } } }
    if (hs(i, j, 50) > .9) { signB('works', cx + RW + 1.2, cy + 28); signB('limit30', cx + RW + 1.2, cy + 34); signB('works', cx - RW - 1.2, cy + 94); signB('limit30', cx - RW - 1.2, cy + 88); }
    if (hs(i, j, 31) > .8) { const x = cx + RW + 1.9; box(x + .7, cy + 52, 0, .1, 4, 0, 2.3, [150, 190, 210], { a: .55 }); box(x, cy + 52, 0, 1.7, 4.3, 2.35, 2.5, [40, 110, 170]); for (const e of [-1.9, 1.9]) box(x + .65, cy + 52 + e, 0, .12, .12, 0, 2.4, [60, 64, 72]); bench(x + .25, cy + 52, -1); signB('bus', cx + RW + .8, cy + 47); }
    if (hs(i, j, 60) > .8) { for (const yy of [73.2, 82]) rect(cx + RW + .8, cy + yy, cx + RW + 3.2, cy + yy + .15, '#fff', .04); rect(cx + RW + .8, cy + 73.2, cx + RW + .95, cy + 82.15, '#fff', .04); rect(cx + RW, cy + 66, cx + RW + 3.6, cy + 90, '#44464c', .02); signB('parking', cx + RW + .8, cy + 66); }
    if (hs(i, j, 1) > .6) { rect(cx + RW + .5, cy + 25, cx + RW + 6.5, cy + 38, '#3a3a3e', .03); for (let k = 0; k <= 4; k++) rect(cx + RW + .5, cy + 25 + k * 3.25 - .08, cx + RW + 6.5, cy + 25 + k * 3.25 + .08, '#fff', .04); signB('parking', cx + RW + .8, cy + 24); }
    if (hs(i, j, 7) > .82) {
      rect(cx - RW - 8, cy + 25, cx - RW, cy + 38, '#6b6f72', .03); rect(cx - RW - 8, cy + 25, cx - RW - 7.7, cy + 38, '#e8c200', .04);
      box(cx - RW - 4.2, cy + 31.5, 0, 7, 13, 4.3, 4.8, [215, 40, 40]); for (const sy of [26, 37]) box(cx - RW - 7.4, cy + sy, 0, .3, .3, 0, 4.3, [200, 200, 200]); for (const sy of [29, 34]) box(cx - RW - 4.2, cy + sy, 0, .6, .8, 0, 1.4, [240, 200, 40]);
      decal(cx - RW - .68, cy + 31.5, 4.32, 7, .46, 1, 0, board('azs', '⛽ АЗС «ПРОМІНЬ»', '#b5221c'), { lit: .6 }); signB('station', cx - RW - 1, cy + 22);
    }
    if (hasSTO(i, j)) {
      rect(cx - RW - 8.5, cy + 66, cx - RW, cy + 80, '#34506e', .035); for (const y of [66, 79.75]) rect(cx - RW - 8.5, cy + y, cx - RW, cy + y + .25, '#ffd83f', .045);
      box(cx - RW - 11, cy + 73, 0, 4, 15, 0, 4.4, [70, 110, 160]); box(cx - RW - 8.95, cy + 73, 0, .2, 6, 0, 3, [40, 45, 55]);
      decal(cx - RW - 8.88, cy + 73, 3.15, 8, 1.15, 1, 0, board('sto', '🔧 СТО «ГАЙКА»', '#14406e'), { lit: .6 }); signB('nopark', cx - RW - 1, cy + 83);
    }
  }
  if (hs(j, 0, 30) > .72) {
    const sx = cx + B / 2, sy = cy + RW + 1.6, tr = trams.find(t => t.st > 0 && Math.abs(t.x - sx) < 4 && Math.abs(t.y - cy) < 1);
    rect(sx - 5, cy + RW + .4, sx + 5, cy + RW + 3, '#c9b458', .04); box(sx, sy + 2.2, PI / 2, 1.2, 7, 2.5, 2.7, [60, 130, 160]); for (const e of [-3.3, 3.3]) box(sx + e, sy + 2.6, 0, .15, .15, 0, 2.5, [80, 80, 90]);
    const wait = tr ? Math.max(0, Math.ceil((tr.st - 2) / 1.2)) : 4;
    if (dd < 140) for (let n = 0; n < wait; n++) pedB3({ k: n === 2 ? 2 : 0, col: ['#c0392b', '#2980b9', '#27ae60', '#8e44ad'][n], ph: 0 }, sx - 3 + n * 1.8, sy + .3 + (n % 2) * .6);
  }
  if (hs(i, j, 9) > .93 && dd < 170) {
    const y0 = cy + 60, xa = (i - 1) * B + RW, xb = (i + 1) * B - RW, a = Math.max(xa, CX - 70), b = Math.min(xb, CX + 70);
    rect(xa, y0 - 1.8, xb, y0 + 1.8, '#7a746b', .03); for (let x = Math.ceil(a / 1.2) * 1.2; x < b; x += 1.2) rect(x, y0 - 1.3, x + .4, y0 + 1.3, '#5a4632', .04);
    rect(xa, y0 - .83, xb, y0 - .67, '#bbb', .05); rect(xa, y0 + .67, xb, y0 + .83, '#bbb', .05);
    const closed = xingClosed(i, j), bl = S.time % 1 < .5;
    for (const e of [-1, 1]) { const px = cx + e * (RW + .5), py = y0 - e * 3; box(px, py, 0, .25, .25, 0, 1.6, [200, 200, 200]); if (closed) { box(cx + e * RW / 2, py, PI / 2, .15, RW, 1.5, 1.7, bl ? [235, 235, 235] : [225, 40, 40]); lamp3(px, py, 1.9, .9, [255, 40, 40], bl ? .9 : .25); } else box(px, py, 0, .12, .12, 1.6, 3.4, [225, 40, 40]); }
    signB('rail', cx + RW + 1.5, y0 - 30);
    const tf = trainFront(i, j); if (tf !== null) for (let k = 0; k < 4; k++) { const tx = tf - 6 - 13 * k; if (tx > xa && tx < xb) { box(tx, y0, PI / 2, 3, 12, .6, 3.6, k ? [60, 90, 70] : [190, 40, 40]); box(tx, y0, PI / 2, 3.06, 10, 2, 2.9, [80, 120, 150]); } }
  }
  const inT = (x, y) => tunHill(x, y) || tunAt(Math.round(x / B), Math.floor(y / B)) && Math.abs(x - Math.round(x / B) * B) < RW + 2 && y - Math.floor(y / B) * B > TUN0 - 1 && y - Math.floor(y / B) * B < TUN1 + 1;
  for (let q = 0; q < 4; q++) {
    const hd = q * PI / 2, dx = Math.sin(hd), dy = Math.cos(hd), rx = Math.cos(hd), ry = -Math.sin(hd), ax = Math.abs(dx) > .5 ? 'h' : 'v', rl = rule(i, j, ax);
    const px = cx - dx * (SL + 1) + rx * (RW + 1.2), py = cy - dy * (SL + 1) + ry * (RW + 1.2);
    if (rl === 'light') { const st = lightSt(i, j, ax), face = (CX - cx) * -dx + (CY - cy) * -dy > 0; lightB3(face ? st : '', px, py); }
    else if (rl === 'reg') { if (q === 0) regB3(lightSt(i, j, 'v'), cx + RW + 1.5, cy + RW + 1.5); }
    else signB(rl, px, py);
    const t2 = ['limit50', 'nopark', 'cross', 'limit50'][(hs(i, j, q) * 4) | 0], qx = cx - dx * (SL + 26) + rx * (RW + 1.2), qy = cy - dy * (SL + 26) + ry * (RW + 1.2);
    if (!inT(qx, qy)) signB(t2, qx, qy);
    if (hs(i, j, 11 + q) > .85) { const vx = cx - dx * (SL + 55) + rx * (RW + 1.5), vy = cy - dy * (SL + 55) + ry * (RW + 1.5); if (!inT(vx, vy)) camB3(vx, vy); }
    if (hs(i, j, 8) > .88 && q === 0) { signB('school', cx + RW + 1.5, cy + RW + 3); signB('limit20', cx + RW + 1.5, cy + RW + 6); }
  }
}

function flush(arr, t) {
  if (!arr.n) return;
  GL.bindTexture(GL.TEXTURE_2D, t); GL.bufferData(GL.ARRAY_BUFFER, arr.a.subarray(0, arr.n), GL.STREAM_DRAW);
  GL.vertexAttribPointer(A.p, 3, GL.FLOAT, false, 40, 0); GL.vertexAttribPointer(A.t, 2, GL.FLOAT, false, 40, 12); GL.vertexAttribPointer(A.c, 4, GL.FLOAT, false, 40, 20); GL.vertexAttribPointer(A.lit, 1, GL.FLOAT, false, 40, 36);
  GL.drawArrays(GL.TRIANGLES, 0, arr.n / 10);
}
function render(cx2, w, h, cam, foc, mini) {
  if (!GL) return;
  if (!PRG) glInit();
  CX = cam.x; CY = cam.y; CZ = cam.z; SIN = Math.sin(cam.yaw); COS = Math.cos(cam.yaw); FOC = foc; W2 = w / 2; HOR = h * (cam.hor || .5);
  ground_.clear(); solid_.clear(); glass_.length = 0; glow_.length = 0; poolN = 0;
  const fog = foggy(), wet = raining(), nf = night(), sn = S.season, tk = segKind(CX, CY) === 'tunnel'; nightV = nf;
  FOGD = fog ? 90 : 420; FOGC = fog ? [195, 200, 205] : wet ? [170, 180, 195] : [185, 210, 235];
  if (nf > 0) FOGC = FOGC.map((v, k) => v * (1 - nf) + [12, 18, 40][k] * nf);
  const ci = Math.round(CX / B), cj = Math.round(CY / B);
  world(mini, ci, cj);
  for (const c of cars) if (Math.hypot(c.x - CX, c.y - CY) < (mini ? 150 : 260)) { if (c.cyc) cycB3(c, c.x, c.y); else carItems(c, mini); }
  for (const o of STAT) if (Math.hypot(o.x - CX, o.y - CY) < (mini ? 70 : 150)) { if (o.isle) { box(o.x, o.y, 0, o.w, o.l, 0, .3, [196, 192, 182]); box(o.x, o.y, 0, o.w - .35, o.l - .35, .3, .38, S.season === 2 ? [236, 242, 246] : [82, 140, 66]); if (!mini) { tree(o.x, o.y, .75, Math.abs(o.y | 0) % 4); bush(o.x, o.y - 1.5, .6); bush(o.x, o.y + 1.5, .6); } } else if (o.ob) { box(o.x, o.y, 0, o.w * .35, o.l, .25, 1, (o.y / 5 | 0) % 2 ? [235, 120, 20] : [240, 240, 240]); cone(o.x - 1.1, o.y, .4, 0, .9, [240, 110, 20], 6); } else carItems(o, mini || Math.hypot(o.x - CX, o.y - CY) > 55); }
  surDraw(mini);
  for (const t of trams) for (let k = 0; k < 3; k++) { const tx = t.x - t.dir * k * 8.6; box(tx, t.y, PI / 2, 2.4, 8.4, .5, 3.4, k ? [235, 235, 240] : [215, 45, 45]); box(tx, t.y, PI / 2, 2.46, 8, 1.6, 2.6, [60, 85, 115]); box(tx, t.y, PI / 2, 2.2, 7, .15, .5, [30, 30, 34]); }
  if (S.pol) { carItems(S.pol.car, mini); if (!mini) regB3('y', S.pol.x, S.pol.y); }
  if (S.view === 2 && !mini) carItems({ x: S.x, y: S.y, h: S.h, ty: S.car.ty, w: S.car.w, l: S.car.l, col: S.car.col, brake: !!keys.ArrowDown, dmg: S.dmg }, false);
  if (!mini) {
    ownDents();
    for (const b of birds) bill(b.x, b.y, b.z, 'bird' + (b.fl ? (S.time * 8 | 0) % 2 : 2), .5, .4, 80, (x, y, k) => { X.strokeStyle = '#555'; X.lineWidth = 3; const wv = b.fl && (S.time * 8 | 0) % 2 ? .14 * k : .03 * k; X.beginPath(); X.moveTo(x - .2 * k, y - .15 * k - wv); X.lineTo(x, y - .1 * k); X.lineTo(x + .2 * k, y - .15 * k - wv); X.stroke(); circ(x, y - .1 * k, .08 * k, '#7d818a'); });
    for (const w_ of walkers) if (Math.hypot(w_.x - CX, w_.y - CY) < 100) { pedB3(w_, w_.x, w_.y); if (w_.dog) pedB3({ k: 3, col: '#a0713f', ph: w_.ph }, w_.x + .8, w_.y + w_.dir * .9); }
    for (const p of peds) pedB3(p, p.x, p.y);
    for (const p of parts) { if (p.s) lamp3(p.x, p.y, p.z, .18, [255, 175, 50], 1); else { const r = .6 + (1 - p.l / p.m) * 1.6; sprite(p.x, p.y, p.z - r / 2, r, r, GLOWT, { a: Math.max(0, Math.min(.9, p.l / p.m)) }); const q_ = glass_[glass_.length - 1].arr, g_ = q_.a; for (let q = 0; q < q_.n; q += 10) g_[q + 5] = g_[q + 6] = g_[q + 7] = .45; } }
    if (S.season === 2 || S.season === 1) seasonGround();
  }
  /* ---- вивід на відеокарту ---- */
  const dpr = 1; if (glc.width < w * dpr || glc.height < h * dpr) { glc.width = Math.max(glc.width, w); glc.height = Math.max(glc.height, h); }
  GL.viewport(0, glc.height - h, w, h); GL.enable(GL.SCISSOR_TEST); GL.scissor(0, glc.height - h, w, h);
  const sky = fog ? [196, 200, 206] : wet ? [132, 147, 166] : [96, 164, 232], sc_ = sky.map((v, k) => v * (1 - nf) + [6, 10, 28][k] * nf);
  GL.clearColor(sc_[0] / 255, sc_[1] / 255, sc_[2] / 255, 1); GL.depthMask(true); GL.clear(GL.COLOR_BUFFER_BIT | GL.DEPTH_BUFFER_BIT);
  GL.bindBuffer(GL.ARRAY_BUFFER, VBO);
  GL.uniform4f(U.k, 2 * FOC / w, 2 * FOC / h, 1 - 2 * HOR / h, 0); GL.uniform3f(U.fog, FOGC[0] / 255, FOGC[1] / 255, FOGC[2] / 255);
  GL.uniform1f(U.fd, FOGD); GL.uniform1f(U.dark, .7 * nf); GL.uniform1f(U.headl, S.lights && !(S.br.hl && S.br.hr) && !mini ? 1 : 0); GL.uniform1f(U.add, 0); GL.uniform1f(U.cut, .01);
  GL.blendFunc(GL.SRC_ALPHA, GL.ONE_MINUS_SRC_ALPHA); GL.enable(GL.BLEND);
  /* небо: горизонт світліший */
  skyGrad(nf, fog, wet, h);
  GL.disable(GL.DEPTH_TEST);
  for (const z of [...ground_.keys()].sort((a, b) => a - b)) flush(ground_.get(z), WHITE);
  GL.enable(GL.DEPTH_TEST); GL.depthFunc(GL.LEQUAL);
  GL.disable(GL.BLEND); GL.uniform1f(U.cut, .5);
  for (const [t, arr] of solid_) flush(arr, t);
  GL.enable(GL.BLEND); GL.depthMask(false); GL.uniform1f(U.cut, .01);
  glass_.sort((a, b) => b.d - a.d); for (const q of glass_) flush(q.arr, q.t);
  GL.blendFunc(GL.SRC_ALPHA, GL.ONE); GL.uniform1f(U.add, 1);
  const byT = new Map(); for (const q of glow_) { const a = bucket(byT, q.t); a.room(q.arr.n); a.a.set(q.arr.a.subarray(0, q.arr.n), a.n); a.n += q.arr.n; } for (const [t, arr] of byT) flush(arr, t);
  GL.depthMask(true);
  X = cx2; X.drawImage(glc, 0, 0, w, h, 0, 0, w, h);
  /* ---- ефекти поверх сцени ---- */
  const roof = tk || segKind(S.x, S.y) === 'tunnel';
  if (fog && !roof) { X.fillStyle = 'rgba(200,204,208,.14)'; X.fillRect(0, 0, w, h); }
  if (S.lights && !mini && (nf > .2 || roof)) beams(w, h, nf);
  if (!mini && wet && sn !== 2 && !roof) { X.fillStyle = 'rgba(190,200,215,.1)'; X.fillRect(0, 0, w, h); X.strokeStyle = 'rgba(200,215,255,.5)'; X.lineWidth = 1; X.beginPath(); for (let i = 0; i < (S.wipers ? 30 : 110); i++) { const x = Math.random() * w, y = Math.random() * h; X.moveTo(x, y); X.lineTo(x - 4, y + 14); } X.stroke(); }
  if (!mini && S.wipers && S.view === 0) { const an = PI * (.15 + .7 * (.5 + .5 * Math.sin(S.time * 5))); X.strokeStyle = '#000'; X.lineWidth = 5; X.beginPath(); X.moveTo(w * .5, h); X.lineTo(w * .5 + Math.cos(PI + an) * h * .8, h + Math.sin(PI + an) * h * .8); X.stroke(); }
  if (!mini) screen5(w, h, roof);
}
/* градієнт неба й хмари */
function skyGrad(nf, fog, wet, h) {
  const arr = newBuf(), add = (b, v) => { b.room(10); b.a.set(v, b.n); b.n += 10; }, q = (y0, y1, c0, c1, a0, a1) => { const P = (x, y, c, a) => { const f = 500; add(arr, [x * f * (W2 / FOC), (HOR - y) / FOC * f, f, 0, 0, c[0] / 255, c[1] / 255, c[2] / 255, a, 1]); }; P(-1.2, y0, c0, a0); P(1.2, y0, c0, a0); P(1.2, y1, c1, a1); P(-1.2, y0, c0, a0); P(1.2, y1, c1, a1); P(-1.2, y1, c1, a1); };
  const low = FOGC; q(HOR - h * .45, HOR + 2, low, low, 0, 1);
  const base = S.season === 2 ? '#e4eaee' : S.season === 1 ? '#857b50' : '#6f8a64', gc_ = col(base);
  GL.disable(GL.DEPTH_TEST); GL.uniform1f(U.fd, 1e6); flush(arr, WHITE); GL.uniform1f(U.fd, FOGD);
  const far = newBuf(); const v = (x, y) => add(far, [x, y - CZ, 600, 0, 0, gc_[0] / 255, gc_[1] / 255, gc_[2] / 255, 1, 0]); const s = 600 * W2 / FOC * 1.2;
  v(-s, 0); v(s, 0); v(s, -250); v(-s, 0); v(s, -250); v(-s, -250); flush(far, WHITE);
  if (!fog) { const cloud = tex('cloud', 256, 96, () => { for (const [x, y, r] of [[60, 60, 32], [105, 45, 40], [155, 52, 38], [200, 64, 28], [128, 66, 34]]) circ(x, y, r, 'rgba(255,255,255,.92)'); }); const cl = newBuf(); for (let n = 0; n < 7; n++) { const a = angd(n * .9 + .3 + S.time * .002, Math.atan2(SIN, COS)); if (Math.abs(a) > 1.25) continue; const f = 500, x = Math.tan(a) * f, z = 90 + (n % 3) * 55, W_ = 90 + (n % 2) * 50, g_ = (wet ? .6 : 1) * (1 - nf * .8); for (const [dx, dz, u, vv] of [[0, 0, 0, 1], [1, 0, 1, 1], [1, 1, 1, 0], [0, 0, 0, 1], [1, 1, 1, 0], [0, 1, 0, 0]]) add(cl, [x + (dx - .5) * W_, z + dz * W_ * .36, f, u, vv, g_, g_, g_, .9, 1]); } GL.uniform1f(U.fd, 1e6); flush(cl, cloud); GL.uniform1f(U.fd, FOGD); }
}
function seasonGround() {
  const i0 = Math.round(CX / B), j0 = Math.round(CY / B);
  if (S.season === 2) {
    for (let k = Math.floor((CY - 70) / 24); k < (CY + 70) / 24; k++) if (iceAt(i0, k, true) && segKind(i0 * B, k * 24 + 5) !== 'tunnel') { rect(i0 * B - RW + .6, k * 24, i0 * B + RW - .6, k * 24 + 10, 'rgba(190,230,255,.55)', .045); rect(i0 * B + 1.5, k * 24 + 3, i0 * B + 5, k * 24 + 4, 'rgba(255,255,255,.7)', .046); }
    for (let k = Math.floor((CX - 70) / 24); k < (CX + 70) / 24; k++) if (iceAt(j0, k, false)) rect(k * 24, j0 * B - RW + .6, k * 24 + 10, j0 * B + RW - .6, 'rgba(190,230,255,.55)', .045);
    for (let y = Math.floor((CY - 45) / 4) * 4; y < CY + 45; y += 4) for (const e of [-1, 1]) { const x = i0 * B + e * (RW + .35); if (!offOk(x, y) && !tunHill(x + e, y) && !isMall(Math.floor(x / B), Math.floor(y / B)) && Math.abs(y - Math.round(y / B) * B) > RW + 1) cone(x + e * .25, y + hs(y, e) * 1.5, .55 + hs(e, y) * .35, 0, .28 + hs(e, y) * .25, [296, 302, 308], 5, y); }
  } else for (let y = Math.floor((CY - 40) / 1.3) * 1.3; y < CY + 40; y += 1.3) { if (segKind(i0 * B, y) === 'tunnel') continue; const q = Math.round(y / 1.3), x = i0 * B + (hs(q, i0, 96) > .5 ? 1 : -1) * (4.8 + hs(q, i0, 97) * 4.5); rect(x, y, x + .22, y + .22, ['#d9831f', '#b5451b', '#e0b42b'][(hs(q, i0, 98) * 3) | 0], .05); }
}
function ownDents() {
  if (!(S.view === 2 && S.dmg > 8)) return;
  const s = Math.sin(S.h), co = Math.cos(S.h), n = Math.min(7, 1 + (S.dmg / 14 | 0)); for (let k = 0; k < n; k++) { const e = k % 2 ? 1 : -1, f = (hs(k, 3) - .5) * S.car.l * .8; box(S.x + co * e * (S.car.w * .5 + .02) + s * f, S.y - s * e * (S.car.w * .5 + .02) + co * f, S.h, .06, .35 + hs(k, 5) * .6, .5, .65 + hs(k, 7) * .2, [45, 30, 30]); } if (S.br.bumper) box(S.x - s * (S.car.l / 2 + .15), S.y - co * (S.car.l / 2 + .15), S.h + .22, S.car.w, .2, .2, .42, [25, 25, 28]);
}

/* ---------- приладова панель ---------- */
function gauge(c, cx, cy, r, max, val, step, lab, red, unit) {
  c.fillStyle = '#0b0f14'; c.strokeStyle = '#666'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke();
  const a0 = .75 * PI, a1 = 2.25 * PI;
  for (let v = 0; v <= max; v += step) { const a = a0 + (a1 - a0) * v / max; c.strokeStyle = red && v >= red ? '#e33' : '#ddd'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * .82, cy + Math.sin(a) * r * .82); c.lineTo(cx + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95); c.stroke(); c.fillStyle = '#ddd'; c.font = '11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab ? v / 1000 : v, cx + Math.cos(a) * r * .68, cy + Math.sin(a) * r * .68); }
  c.fillStyle = '#9ab'; c.fillText(unit, cx, cy + r * .5);
  const a = a0 + (a1 - a0) * Math.min(val, max) / max; c.strokeStyle = '#f33'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r * .85, cy + Math.sin(a) * r * .85); c.stroke(); c.fillStyle = '#ccc'; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill();
}
const gc = $('gauges').getContext('2d');
let stnTxt = '';
function nearStn() {
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B); let best = null;
  for (let i = ci - 5; i <= ci + 5; i++) for (let j = cj - 5; j <= cj + 5; j++) if (hs(i, j, 7) > .82) { const x = i * B - RW - 4.2, y = j * B + 31.5, d = Math.hypot(x - S.x, y - S.y); if (!best || d < best.d) best = { d, a: Math.atan2(x - S.x, y - S.y) }; }
  if (!best) return ''; const rel = (angd(best.a, S.h) + TAU) % TAU; return '⛽ АЗС: ' + Math.round(best.d) + ' м ' + ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖'][Math.round(rel / (PI / 4)) % 8];
}
function drawDash() {
  gc.clearRect(0, 0, 420, 190); gauge(gc, 105, 100, 80, 200, Math.abs(S.speed), 20, false, 0, 'км/год'); gauge(gc, 315, 100, 70, 8000, S.rpm, 1000, true, 6500, '×1000 об/хв');
  gc.font = '18px sans-serif'; gc.textAlign = 'center'; gc.textBaseline = 'middle'; const bl = S.blink < .45;
  gc.fillStyle = (S.sL || S.haz) && bl ? '#3f3' : '#232'; gc.fillText('◀', 150, 18); gc.fillStyle = (S.sR || S.haz) && bl ? '#3f3' : '#232'; gc.fillText('▶', 270, 18);
  gc.fillStyle = S.lights ? '#3cf' : '#223'; gc.fillText('💡', 190, 18); gc.fillStyle = S.belt ? '#232' : '#f33'; gc.fillText('🔒', 230, 18);
  gc.fillStyle = S.hb ? '#f33' : '#322'; gc.fillText('(P)', 210, 165); gc.fillStyle = S.on ? '#232' : '#fa0'; gc.fillText('ENG', 150, 165);
  gc.fillStyle = '#fff'; gc.font = 'bold 34px sans-serif'; gc.fillText(S.mode === 'manual' ? (S.gear === -1 ? 'R' : S.gear === 0 ? 'N' : S.gear) : S.ag, 210, 110);
  gc.fillStyle = '#333'; gc.fillRect(160, 176, 100, 10); gc.fillStyle = S.fuel < 8 ? '#f33' : '#3c3'; gc.fillRect(160, 176, 100 * S.fuel / S.car.fuel, 10); gc.fillStyle = '#fff'; gc.font = '10px sans-serif'; gc.fillText('⛽ ' + S.fuel.toFixed(0) + ' л', 210, 181);
  gc.fillStyle = '#333'; gc.fillRect(280, 176, 100, 10); gc.fillStyle = S.dmg > 60 ? '#f33' : '#fa0'; gc.fillRect(280, 176, S.dmg, 10); gc.fillStyle = '#fff'; gc.fillText('🔧 ' + S.dmg.toFixed(0) + '%', 330, 181);
  $('wheel').style.transform = 'rotate(' + S.steer * 140 + 'deg)';
}

/* =====================================================================
   ВЕРСІЯ 5: меню ситуацій, екзамен з паркування, СТО і поломки,
   пробки, самокати, документи, лід і листя, життя міста, звуки
   ===================================================================== */
const walkers = [], flakes = [];
let EX = null;
S.br = { hl: false, hr: false, glass: false, bumper: false, pull: false };
const BRN = { hl: 'ліва фара', hr: 'права фара', glass: 'лобове скло', bumper: 'бампер', pull: 'розвал (тягне вбік)' };
const rnd_ = a => a[Math.random() * a.length | 0];

/* ---------- місця, куди можна заїхати з дороги ---------- */
const cell = (x, y) => { const i = Math.round(x / B), j = Math.floor(y / B); return { i, j, rx: x - i * B, ry: y - j * B }; };
const hasSTO = (i, j) => hs(i, j, 80) > .85 && !(hs(i, j, 9) > .93) && !(hs(i, j, 22) > .93);
function inSTO(x, y) { const c = cell(x, y); return hasSTO(c.i, c.j) && c.rx < -RW - .3 && c.rx > -RW - 8.5 && c.ry >= 66 && c.ry <= 80; }
function inPar(x, y) { const c = cell(x, y); return hs(c.i, c.j, 60) > .8 && c.rx > RW - .2 && c.rx < RW + 3.8 && c.ry > 64 && c.ry < 92; }
function offOk(x, y) {
  const c = cell(x, y), edge = c.ry >= 23 && c.ry <= 40;
  if (isMall(Math.floor(x / B), Math.floor(y / B))) return true;
  if (hs(c.i, c.j, 22) > .93) return false;
  if (inPar(x, y) || inSTO(x, y)) return true;
  if (hs(c.i, c.j, 1) > .6 && edge && c.rx > RW - .2 && c.rx < RW + 7) return true;
  return hs(c.i, c.j, 7) > .82 && edge && c.rx < -RW + .2 && c.rx > -RW - 8.5;
}

/* ---------- точні зіткнення з нерухомими перешкодами (прямокутники) ---------- */
function corners(a) { const s = Math.sin(a.h), c = Math.cos(a.h), w = a.w / 2, l = a.l / 2; return [[-w, l], [w, l], [w, -l], [-w, -l]].map(([r, f]) => [a.x + c * r + s * f, a.y - s * r + c * f]); }
function obb(a, b) {
  if (Math.hypot(a.x - b.x, a.y - b.y) > (a.l + b.l) / 2 + 1) return false;
  const A = corners(a), Bc = corners(b);
  for (const h of [a.h, a.h + PI / 2, b.h, b.h + PI / 2]) {
    const ux = Math.sin(h), uy = Math.cos(h), p = A.map(q => q[0] * ux + q[1] * uy), r = Bc.map(q => q[0] * ux + q[1] * uy);
    if (Math.max(...p) < Math.min(...r) || Math.max(...r) < Math.min(...p)) return false;
  }
  return true;
}
function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); }
function gapTo(a, b) { const A = corners(a), Bc = corners(b); let m = 99; for (let k = 0; k < 4; k++) for (let n = 0; n < 4; n++) m = Math.min(m, segDist(A[k], Bc[n], Bc[(n + 1) % 4]), segDist(Bc[k], A[n], A[(n + 1) % 4])); return m; }

/* ---------- лід ---------- */
const iceAt = (i, k, ax) => hs(i, k, ax ? 90 : 91) > .8;
function onIce(x, y) {
  if (S.season !== 2) return false;
  const i = Math.round(x / B), j = Math.round(y / B);
  if (Math.abs(x - i * B) < RW) { const k = Math.floor(y / 24); return iceAt(i, k, true) && y - k * 24 < 10; }
  if (Math.abs(y - j * B) < RW) { const k = Math.floor(x / 24); return iceAt(j, k, false) && x - k * 24 < 10; }
  return false;
}

/* ---------- звуки ---------- */
function tone(f, d, ty, v, delay, f2) {
  if (!AC || S.mute) return;
  try { const o = AC.createOscillator(), a = AC.createGain(), t = AC.currentTime + (delay || 0); o.type = ty || 'square'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a); a.connect(AC.destination); o.start(t); o.stop(t + d); } catch (e) { }
}
function noise(d, freq, v, type) {
  if (!AC || S.mute) return;
  try { const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), q = b.getChannelData(0); for (let k = 0; k < n; k++) q[k] = (Math.random() * 2 - 1) * (1 - k / n); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = b; f.type = type || 'bandpass'; f.frequency.value = freq; a.gain.value = v; s.connect(f); f.connect(a); a.connect(AC.destination); s.start(); } catch (e) { }
}
const volAt = (x, y, m) => Math.max(0, 1 - Math.hypot(x - S.x, y - S.y) / (m || 90));
function honk(x, y) { const v = .09 * volAt(x, y); if (v < .005) return; const f = 330 + Math.random() * 140; for (const t of [0, .28]) { tone(f, .2, 'sawtooth', v, t); tone(f * 1.26, .2, 'square', v * .5, t); } }
function tramBell(x, y) { const v = .12 * volAt(x, y); for (const t of [0, .22]) { tone(1320, .3, 'sine', v, t); tone(1980, .2, 'sine', v * .4, t); } }
function glassSnd() { for (let k = 0; k < 7; k++) tone(2200 + Math.random() * 3000, .12, 'triangle', .05, k * .03); noise(.35, 5000, .25, 'highpass'); }
function barkSnd(x, y) { const v = .14 * volAt(x, y, 40); if (v < .01) return; for (const t of [0, .25]) tone(480, .12, 'sawtooth', v, t, 220); }

/* ---------- районні підказки та вереск гальм ---------- */
function feel(dt, sp) {
  const accel = (sp - (S.sp0 || 0)) / Math.max(dt, .001); S.sp0 = sp;
  if (accel < -28 && sp > 12 && S.shake < .1 && can('screech', 2.5)) noise(.45, 1700, .12);
  const d = dist_(Math.floor(S.x / B), Math.round(S.y / B));
  if (d !== S.dist) { S.dist = d; if (can('dist', 12)) toast('📍 ' + DN[d]); }
}
const DN = { center: 'Центр', private: 'Приватний сектор', normal: 'Спальний район', industry: 'Промзона', water: 'Набережна' };

/* ---------- поломки і СТО ---------- */
function breakPart(n) {
  if (n < 8) return;
  const free = Object.keys(S.br).filter(k => !S.br[k]); if (!free.length || Math.random() > Math.min(.9, n / 22)) return;
  const k = rnd_(free); S.br[k] = true; if (k === 'hl' || k === 'hr' || k === 'glass') glassSnd();
  setTimeout(() => toast('🔧 Поломка: ' + BRN[k] + '. Потрібне СТО', 'bad'), 900);
}
const broken = () => Object.keys(S.br).filter(k => S.br[k]);
function service(dt, sp) {
  if (!inSTO(S.x, S.y) || sp > 1) return;
  if (S.dmg <= 0 && !broken().length) { if (can('stook', 12)) toast('СТО: авто справне', 'ok'); return; }
  if (S.on) { if (can('stoeng', 4)) toast('СТО: заглуши двигун (I), щоб почати ремонт'); return; }
  S.rep = (S.rep || 0) + dt; S.dmg = Math.max(0, S.dmg - 14 * dt);
  if (can('ratchet', .5)) noise(.09, 900 + Math.random() * 900, .18);
  if (S.rep > 2) { S.rep = 0; const b = broken()[0]; if (b) { S.br[b] = false; toast('🔧 Відремонтовано: ' + BRN[b], 'ok'); } else if (S.dmg > 0) toast('Ремонт кузова...', 'ok'); }
  if (S.dmg <= 0 && !broken().length) { toast('✅ СТО: авто як нове!', 'ok'); }
}
function nearSTO() {
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B); let best = null;
  for (let i = ci - 6; i <= ci + 6; i++) for (let j = cj - 6; j <= cj + 6; j++) if (hasSTO(i, j)) { const x = i * B - RW - 4, y = j * B + 73, d = Math.hypot(x - S.x, y - S.y); if (!best || d < best.d) best = { d, a: Math.atan2(x - S.x, y - S.y) }; }
  if (!best) return ''; const rel = (angd(best.a, S.h) + TAU) % TAU; return ' · 🔧 СТО: ' + Math.round(best.d) + ' м ' + ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖'][Math.round(rel / (PI / 4)) % 8];
}

/* ---------- телепорт до ситуацій ---------- */
function findCell(pred) {
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B);
  for (let r = 1; r < 90; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && pred(ci + a, cj + b)) return [ci + a, cj + b];
  return null;
}
const noTun = (i, j) => !(hs(i, j, 22) > .93);
const clean = (i, j) => !railB(i - 1, j) && !(hs(i, j, 9) > .93) && !tunB(i - 1, j) && !tunB(i, j);
const quiet = (i, j) => clean(i, j) && !(hs(i, j, 50) > .9) && rule(i, j, 'v') !== 'round';
function tp(x, y, h) {
  S.tpN = (S.tpN || 0) + 1; SUR = []; S.nextSur = S.time + 35;
  Object.assign(S, { x, y, px: x, py: y, h, speed: 0, steer: 0, inZ: false, ent: null, minSp: 99, pol: null, started: false, ambSp: 0, tLane: 0, tSp: 0, sL: false, sR: false, haz: false, k0: segKind(x, y), dist: dist_(Math.floor(x / B), Math.floor(y / B)) });
  S.nextAcc = S.time + 90; S.nextPol = S.time + 110; S.nextAmb = S.time + 70; S.nextJ = S.time + 25;
  cars.length = 0; trams.length = 0; TP = []; peds.length = 0; birds.length = 0; walkers.length = 0; parts.length = 0;
  if (S.mode === 'manual') { S.gear = 0; S.hb = true; } else { S.ag = 'D'; S.hb = false; }
}
function mkCar(ty, x, y, h, o) {
  const T = TY[ty], ax = Math.abs(Math.cos(h)) > .7 ? 'v' : 'h', dir = ax === 'v' ? Math.sign(Math.cos(h)) : Math.sign(Math.sin(h)), p = ax === 'v' ? y : x, idx = Math.round((ax === 'v' ? x : y) / B), nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
  const c = Object.assign({ ty, cyc: !!T.cyc, sbus: !!T.sbus, w: T.w, l: T.l, col: rnd_(COLS), cv: T.v, x, y, h, v: 0, axis: ax, dir, L: ax === 'v' ? x : y, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: 's', go: false, wt: 0 }, o); cars.push(c); return c;
}
function spawnJam(x, y) {
  mkCar(0, x, y + 30, .5, { cr: true, crt: 28 }); mkCar(2, x + .6, y + 36, -.6, { cr: true, crt: 28 });
  for (let k = 0; k < 5; k++) mkCar([0, 1, 2, 3, 6][k], x, y + 22 - k * 7.5, 0, { cv: 4, jam: 1 });
  toast('🚗🚗🚗 Пробка через ДТП! Увімкни Q і обережно об’їдь ліворуч', 'bad');
}
const SITS = [
  ['par', '🅿️ Екзамен: паралельна парковка'], ['bay', '🅿️ Екзамен: заднім ходом між авто'], ['round', '↻ Кругове перехрестя'], ['tram', '🚋 Трамвай і зупинка'],
  ['works', '🚧 Дорожні роботи'], ['sbus', '🚌 Шкільний автобус'], ['bikes', '🚲 Велосипедист і самокат'], ['jam', '🚗 Пробка і аварія'],
  ['police', '👮 Поліція: документи'], ['tunnel', '🚇 Тунель'], ['bridge', '🌉 Міст'], ['sto', '🔧 СТО (ремонт)'], ['gas', '⛽ АЗС'],
  ['mall', '🛍 ТЦ: велика парковка'], ['normal', '🏢 Житлові квартали (6 і 9 поверхів)'], ['door', '🚪 Несподіванка: дверцята'], ['brake', '🛑 Різке гальмування попереду'],
  ['center', '🏙 Центр'], ['private', '🏡 Приватний сектор'], ['industry', '🏭 Промзона'], ['water', '🌊 Набережна']
];
function goSit(id) {
  EX = null; $('exam').hidden = true;
  const at = (pred, fn) => { const c = findCell(pred); if (!c) { toast('Поруч не знайдено такого місця', 'bad'); return false; } fn(c[0] * B, c[1] * B, c[0], c[1]); return true; };
  const north = (cx, y) => tp(cx + LN, y, 0);
  if (id === 'par') startExam('par');
  else if (id === 'bay') startExam('bay');
  else if (id === 'round') at((i, j) => rule(i, j, 'v') === 'round' && clean(i, j) && clean(i, j - 1) && !(hs(i, j, 50) > .9) && !(hs(i, j - 1, 50) > .9), (cx, cy) => { north(cx, cy - 48); toast('Попереду коло: дай дорогу тим, хто вже на ньому'); });
  else if (id === 'tram') at((i, j) => hs(j, 0, 30) > .72 && quiet(i, j - 1) && clean(i, j), (cx, cy) => { north(cx, cy - 34); trams.push({ x: cx - 75, y: cy, dir: 1, v: 6, st: 0 }); toast('🚋 Трамвай зліва! Пропусти його перед коліями'); setTimeout(() => showQuiz('tram', true), 7000); });
  else if (id === 'works') at((i, j) => hs(i, j, 50) > .9 && clean(i, j) && rule(i, j, 'v') !== 'round', (cx, cy) => north(cx, cy + 20));
  else if (id === 'sbus') at(quiet, (cx, cy) => { north(cx, cy + 14); mkCar(9, cx + LN, cy + 40, 0, { bt: .3, cv: 7 }); toast('🚌 Шкільний автобус: біля нього не швидше 20 км/год'); });
  else if (id === 'bikes') at(quiet, (cx, cy) => { north(cx, cy + 14); mkCar(10, cx + LN + 2.2, cy + 34, 0, { cv: 4 }); mkCar(11, cx + LN + 2.2, cy + 52, 0, { cv: 5 }); toast('🚲🛴 Тримай боковий інтервал'); });
  else if (id === 'jam') at((i, j) => quiet(i, j) && quiet(i, j + 1), (cx, cy) => { north(cx, cy + 20); spawnJam(cx + LN, cy + 45); });
  else if (id === 'police') at(quiet, (cx, cy) => { north(cx, cy + 15); const x = cx + RW + .8, y = cy + 62; S.pol = { x, y, done: false, car: { ty: 7, w: 1.85, l: 4.6, col: [235, 235, 240], x: x + 1.8, y: y + 7, h: 0, brake: false, dmg: 0 } }; toast('👮 Інспектор показує жезлом: зупинись біля нього!', 'bad'); });
  else if (id === 'tunnel') at((i, j) => hs(i, j, 22) > .93 && !railB(i, j - 1) && !railB(i, j) && !tunB(i - 1, j - 1) && !(hs(i, j - 1, 50) > .9), (cx, cy) => north(cx, cy - 24));
  else if (id === 'bridge') at((i, j) => isWater(i - 1, j) && isWater(i, j) && clean(i, j) && clean(i, j - 1), (cx, cy) => north(cx, cy - 24));
  else if (id === 'mall') at((i, j) => isMall(i, j), (cx, cy, i, j) => goMall(i, j));
  else if (id === 'door' || id === 'brake') at((i, j) => quiet(i, j) && quiet(i, j + 1) && !isMall(i, j) && !isWater(i, j), (cx, cy) => { north(cx, cy + 22); const n = S.tpN; setTimeout(() => { if (n === S.tpN && S.run) surprise(id); }, 1600); });
  else if (id === 'sto') at((i, j) => hasSTO(i, j) && quiet(i, j), (cx, cy) => { tp(cx - LN, cy + 100, PI); toast('СТО праворуч: заїдь на синій майданчик і заглуши двигун'); });
  else if (id === 'gas') at((i, j) => hs(i, j, 7) > .82 && quiet(i, j), (cx, cy) => { tp(cx - LN, cy + 60, PI); toast('АЗС праворуч: заїдь і заглуши двигун'); });
  else if (id === 'center') { const high = (i, j) => dist_(i, j) === 'center' && !isMall(i, j) && !isWater(i, j) && !tunB(i, j) && !railB(i, j) && !(hs(i, j, 8) > .88) && hs(i, j, 137) <= .84; at((i, j) => high(i, j) && high(i - 1, j) && high(i, j + 1) && high(i - 1, j + 1) && quiet(i, j), (cx, cy) => { north(cx, cy + 20); toast('📍 ' + DN[id]); }); }
  else if (id === 'normal') { const home = (i, j) => dist_(i, j) === 'normal' && !isMall(i, j) && !isWater(i, j) && !tunB(i, j) && !railB(i, j) && !(hs(i, j, 8) > .88) && hs(i, j, 137) <= .84; at((i, j) => home(i, j) && home(i - 1, j) && home(i, j + 1) && home(i - 1, j + 1) && quiet(i, j), (cx, cy) => { north(cx, cy + 20); toast('📍 ' + DN[id]); }); }
  else at((i, j) => dist_(i, j) === id && dist_(i - 1, j) === id && clean(i, j) && (id !== 'water' || (isWater(i, j) && !isWater(i - 1, j))), (cx, cy) => { north(cx, cy + 20); toast('📍 ' + DN[id]); });
}
function openSit() { if (!S.run || !$('quiz').hidden) return; const o = $('sit'); o.hidden = !o.hidden; S.paused = !o.hidden; }
function closeSit() { $('sit').hidden = true; S.paused = false; }
function tow() {
  const c = findCell((i, j) => hasSTO(i, j) && quiet(i, j)); if (!c) return;
  closeSit(); EX = null; $('exam').hidden = true; tp(c[0] * B - RW - 4, c[1] * B + 73, PI); S.on = false;
  S.score -= 10; $('score').textContent = 'Бали: ' + S.score; toast('Евакуатор доставив авто на СТО (−10)');
}

/* ---------- екзамен з паркування ---------- */
function startExam(type, same) {
  const c = same ? same : type === 'par' ? findCell((i, j) => hs(i, j, 60) > .8 && quiet(i, j) && !(hs(i, j, 80) > .85)) : findCell((i, j) => hs(i, j, 1) > .6 && quiet(i, j));
  if (!c) return;
  const [i, j] = c, cx = i * B, cy = j * B;
  tp(cx + (type === 'par' ? 6 : 5.6), cy + (type === 'par' ? 66 : 18), 0); S.dmg = Math.min(S.dmg, 60); S.fuel = Math.max(S.fuel, 10);
  if (S.mode === 'auto') { S.on = true; S.rpm = 900; }
  EX = { type, i, j, t: 0, moves: 0, dir: 0, rev: false, res: null, hold: 0 };
  $('exam').hidden = false; examText();
}
function examText() {
  if (!EX) return;
  const p = EX.type === 'par';
  const steps = p ? ['Увімкни правий поворотник (E).', 'Порівняйся з переднім припаркованим авто.', 'Задом: кермо праворуч, заїжджай у проміжок.', 'Коли авто під кутом близько 45°, крути ліворуч і вирівнюйся.', 'Стань у зеленій зоні та підніми ручник (Пробіл).']
    : ['Увімкни правий поворотник (E).', 'Проїдь трохи далі за вільне місце.', 'Поверни ліворуч, носом від місця.', 'Задом: кермо праворуч, заїжджай між авто.', 'Стань рівно в зеленій зоні та підніми ручник (Пробіл).'];
  $('exText').innerHTML = '<b>' + (p ? 'Паралельна парковка' : 'Задом між двома авто') + '</b><ol>' + steps.map(s => '<li>' + s + '</li>').join('') + '</ol><div id="exStat"></div>';
}
function zones(type, i, j) {
  const cx = i * B, cy = j * B;
  return type === 'par' ? [[cx + RW + .5, cy + 73.75, cx + RW + 3.8, cy + 81.55]] : [1, 3].map(k => [cx + RW + .3, cy + 25 + k * 3.25 - .2, cx + RW + 6.8, cy + 25 + (k + 1) * 3.25 + .2]);
}
function parkedOK() {
  const me = corners(PL()), hd = EX.type === 'par' ? [0] : [-PI / 2];
  if (!hd.some(h => Math.abs(angd(S.h, h)) < (EX.type === 'par' ? .17 : .2))) return false;
  return zones(EX.type, EX.i, EX.j).some(z => me.every(p => p[0] >= z[0] && p[0] <= z[2] && p[1] >= z[1] && p[1] <= z[3]));
}
function examEnd(ok, msg) {
  if (!EX || EX.res) return;
  EX.res = ok ? 'ok' : 'bad'; $('exStat').innerHTML = '<b class="' + EX.res + '">' + (ok ? '✅ СКЛАДЕНО. ' : '❌ НЕ СКЛАДЕНО. ') + msg + '</b>';
  $('exAgain').textContent = '🔁 Ще раз';
  if (ok) { const pts = EX.moves <= 3 ? 20 : 10; S.score += pts; toast('Екзамен складено! +' + pts, 'ok'); tone(660, .15, 'sine', .1); tone(880, .3, 'sine', .1, .16); }
  else { toast(msg, 'bad'); }
  $('score').textContent = 'Бали: ' + S.score;
}
function examStep(dt, sp) {
  if (!EX || EX.res) return;
  EX.t += dt;
  const d = S.speed > .6 ? 1 : S.speed < -.6 ? -1 : 0;
  if (d && d !== EX.dir) { EX.dir = d; EX.moves++; if (d < 0) EX.rev = true; }
  $('exStat').textContent = '⏱ ' + Math.max(0, 150 - EX.t | 0) + ' с · маневрів: ' + EX.moves;
  if (EX.t > 150) return examEnd(false, 'Час вийшов.');
  if (Math.hypot(S.x - EX.i * B, S.y - EX.j * B - 55) > 75) return examEnd(false, 'Ти виїхав із зони екзамену.');
  if (S.hb && sp < .5 && EX.moves) { EX.hold += dt; if (EX.hold > .7) { if (!parkedOK()) { if (can('exh', 4)) toast('Ще не в зеленій зоні або стоїш криво. Опусти ручник і поправ.', 'bad'); } else if (!EX.rev) examEnd(false, 'Треба заїжджати заднім ходом.'); else examEnd(true, 'Маневрів: ' + EX.moves + ', час: ' + (EX.t | 0) + ' с.'); } } else EX.hold = 0;
}
function sensors(sp) {
  S.near = 99; if (sp > 12) return;
  const me = PL(); for (const o of STAT.concat(cars)) if (Math.hypot(o.x - S.x, o.y - S.y) < 9) S.near = Math.min(S.near, gapTo(me, o));
  if ((S.speed < -.3 || EX && !EX.res && sp > .3) && S.near < 1.5 && can('pdc', Math.max(.12, S.near * .45))) tone(S.near < .35 ? 1850 : 1500, S.near < .35 ? .2 : .07, 'square', .05);
}
function drawTop() {
  const cv = $('top'), show = !!EX || (S.run && (S.speed < -.3 || S.time - S.revT < 2) && S.near < 4);
  cv.hidden = !show; if (!show) return;
  const c = cv.getContext('2d'), k = 9, s = Math.sin(S.h), co = Math.cos(S.h), W_ = cv.width, H_ = cv.height;
  const P = (x, y) => { const dx = x - S.x, dy = y - S.y; return [W_ / 2 + (dx * co - dy * s) * k, H_ / 2 - (dx * s + dy * co) * k]; };
  const poly = (pts, f, st) => { c.beginPath(); pts.forEach((p, n) => { const q = P(p[0], p[1]); n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = 2; c.stroke(); } };
  c.fillStyle = '#2b2f36'; c.fillRect(0, 0, W_, H_);
  const i = Math.round(S.x / B); poly([[i * B - RW, S.y - 30], [i * B + RW, S.y - 30], [i * B + RW, S.y + 30], [i * B - RW, S.y + 30]], '#4b4b50');
  poly([[i * B - .1, S.y - 30], [i * B + .1, S.y - 30], [i * B + .1, S.y + 30], [i * B - .1, S.y + 30]], '#ddd');
  if (EX) for (const z of zones(EX.type, EX.i, EX.j)) poly([[z[0], z[1]], [z[2], z[1]], [z[2], z[3]], [z[0], z[3]]], 'rgba(46,204,113,.28)', '#2ecc71');
  for (const o of STAT.concat(cars)) if (Math.hypot(o.x - S.x, o.y - S.y) < 18) poly(corners(o), o.ob ? '#e67e22' : '#8b95a5');
  const me = PL(); poly(corners(me), '#e74c3c', '#fff');
  const fx = S.x + s * me.l * .28, fy = S.y + co * me.l * .28; poly(corners({ x: fx, y: fy, h: S.h, w: me.w * .75, l: .5 }), '#9fd3ff');
  /* траєкторія коліс за поточного кута керма */
  if (Math.abs(S.speed) < 15) { const dir = S.speed < -.1 || S.ag === 'R' && S.mode === 'auto' || S.gear === -1 ? -1 : 1; let x = S.x, y = S.y, h = S.h; const tr = [[], []]; for (let n = 0; n < 14; n++) { h += dir * .35 / S.car.wb * Math.tan(S.steer * S.car.st); x += Math.sin(h) * dir * .35; y += Math.cos(h) * dir * .35; const ex = x + Math.sin(h) * dir * me.l / 2, ey = y + Math.cos(h) * dir * me.l / 2; for (const e of [0, 1]) tr[e].push(P(ex + Math.cos(h) * (e - .5) * me.w, ey - Math.sin(h) * (e - .5) * me.w)); } c.strokeStyle = '#ffd83f'; c.lineWidth = 1.5; for (const t of tr) { c.beginPath(); t.forEach((q, n) => n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); } }
  if (S.near < 3) { c.fillStyle = S.near < .35 ? '#f55' : S.near < .9 ? '#fa0' : '#7dff9a'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.fillText(S.near.toFixed(1) + ' м', W_ / 2, H_ - 8); }
}

/* ---------- перевірка документів ---------- */
function polCheck() {
  if (!S.run) return;
  S.paused = true; $('qq').textContent = '👮 «Доброго дня! Пред’явіть, будь ласка, документи.» Обери, що треба показати:'; $('qe').textContent = '';
  const docs = [['🪪 Посвідчення водія', 1], ['📄 Свідоцтво про реєстрацію авто (техпаспорт)', 1], ['🛡 Поліс обов’язкового страхування (поліс автоцивілки)', 1], ['📘 Паспорт сусіда', 0], ['🧾 Чек з АЗС', 0]].sort(() => Math.random() - .5);
  const box = $('qo'); box.innerHTML = ''; const bt = docs.map(d => { const b = document.createElement('button'); b.textContent = d[0]; b.onclick = () => b.classList.toggle('pick'); box.appendChild(b); return b; });
  const go = document.createElement('button'); go.textContent = '➡ Передати інспектору'; go.className = 'give'; box.appendChild(go);
  go.onclick = () => {
    const ok = docs.every((d, n) => !!d[1] === bt[n].classList.contains('pick'));
    bt.forEach((b, n) => { b.disabled = true; b.classList.add(docs[n][1] ? 'right' : b.classList.contains('pick') ? 'wrong' : 'dim'); }); go.remove();
    const notes = []; let pen = 0;
    if (!S.belt) { notes.push('ремінь не пристебнутий'); pen += 10; }
    if (S.br.hl || S.br.hr) { notes.push('розбита фара'); pen += 5; }
    S.score += (ok ? 10 : -10) - pen; $('score').textContent = 'Бали: ' + S.score;
    $('qe').textContent = (ok ? '✅ Документи в порядку, +10. ' : '❌ Не той набір документів, −10. ') + (notes.length ? 'Інспектор зауважив: ' + notes.join(', ') + ' (−' + pen + '). ' : '') + 'Щасливої дороги!';
    $('qc').hidden = false;
  };
  $('qc').hidden = true; $('qc').onclick = () => { $('quiz').hidden = true; S.paused = false; if (S.score <= 0) { S.run = false; $('end').hidden = false; } };
  $('quiz').hidden = false;
}

/* ---------- перехожі на тротуарах ---------- */
function newWalker() {
  const i = Math.round(S.x / B) + (Math.random() * 3 | 0) - 1, sd = Math.random() < .5 ? 1 : -1, r = Math.random();
  const y = S.y + (walkers.length < 20 && !S.started ? (Math.random() - .5) * 150 : (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 70));
  const k = r < .15 ? 4 : r < .25 ? 2 : r < .37 ? 1 : 0, dir = Math.random() < .5 ? 1 : -1;
  const w = { x: i * B + sd * (RW + (Math.random() < .5 ? 1.9 : 4.8) + Math.random() * 1.6), y, dir, k, sp: [1.2, 1.5, .7, 0, 1][k], col: rnd_(['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#ecf0f1', '#16a085', '#34495e']), ph: Math.random() * 6, dog: r > .72 && r < .86 };
  if (!isWalkable(w.x, w.y)) return; walkers.push(w);
}
const isWalkable = (x, y) => !onRoad(x, y) && !offOk(x, y) && !solidAt(x, y) && !tunHill(x, y) && !isMall(Math.floor(x / B), Math.floor(y / B));
function walk(dt, sp) {
  for (let n = 0; n < 4 && walkers.length < 22; n++) newWalker();
  for (let n = walkers.length - 1; n >= 0; n--) {
    const w = walkers[n]; if (Math.abs(w.y - S.y) > 140 || Math.abs(w.x - S.x) > 190) { walkers.splice(n, 1); continue; }
    const ny = w.y + w.dir * w.sp * dt; if (isWalkable(w.x, ny)) { w.y = ny; w.ph += dt * w.sp * 4; } else w.dir *= -1;
    if (w.dog && Math.hypot(w.x - S.x, w.y - S.y) < 14 && (S.horn || sp > 25) && can('bark', 7)) barkSnd(w.x, w.y);
    if (sp > 2 && Math.hypot(w.x - S.x, w.y - S.y) < 1.5) { walkers.splice(n, 1); S.speed *= .2; S.shake = 1; S.flash = 1; thud(); hurt(8); fine(40, 'Наїзд на пішохода на тротуарі!'); }
  }
}

/* ---------- щокадрове оновлення v5 ---------- */
function upd5(dt, sp) {
  walk(dt, sp); feel(dt, sp); surStep(dt, sp); mallStep(dt, sp); service(dt, sp); sensors(sp); examStep(dt, sp);
  if (S.br.pull && sp > 8) S.h += .018 * dt * Math.min(1, sp / 40);
  if (onIce(S.x, S.y) && sp > 18) { S.h += Math.sin(S.time * 4) * .22 * dt * Math.min(1, sp / 50) * (1 + Math.abs(S.steer) * 2); if (can('icet', 20)) toast('🧊 Ожеледь! Без різких рухів', 'bad'); }
  for (const c of cars) {
    if (c.sbus && c.stp > 0 && sp > 20 && Math.hypot(c.x - S.x, c.y - S.y) < 11 && can('sbf', 12)) { fine(15, 'Занадто швидко біля шкільного автобуса!'); showQuiz('bus', true); }
    if (c.jam && c.v < .5 && Math.random() < dt * .08 && can('jamh', 2.5)) honk(c.x, c.y);
  }
  for (const t of trams) { const d = Math.hypot(t.x - S.x, t.y - S.y); if (d < 45 && t.v > 2 && (t.x - S.x) * -t.dir > 0 && can('bell', 6)) tramBell(t.x, t.y); }
}

/* ---------- малювання v5: поверх сцени ---------- */
function screen5(w, h, roof) {
  if (S.season && !roof) {
    const snow = S.season === 2, n = snow ? 130 : 22;
    while (flakes.length < n) flakes.push({ x: Math.random(), y: Math.random(), s: .5 + Math.random(), p: Math.random() * 7 });
    flakes.length = n; const mv = Math.abs(S.speed) / 200;
    for (const f of flakes) {
      if (!S.paused) { f.y += (snow ? .0028 : .002) * f.s + mv * .004 * (f.y - .35); f.x += Math.sin(S.time * 2 + f.p) * .0012 + mv * .008 * (f.x - .5) - S.steer * mv * .006; if (f.y > 1 || f.x < 0 || f.x > 1) { f.x = Math.random(); f.y = Math.random() * .4; } }
      if (snow) circ(f.x * w, f.y * h, 1 + f.s * 1.3, 'rgba(255,255,255,.85)'); else { X.fillStyle = ['#d9831f', '#b5451b', '#e0b42b'][(f.p | 0) % 3]; X.beginPath(); X.ellipse(f.x * w, f.y * h, 6 * f.s, 3 * f.s, S.time * 2 + f.p, 0, TAU); X.fill(); }
    }
  }
  if (S.br.glass && S.view === 0) {
    const cx = w * .7, cy = h * .33; X.strokeStyle = 'rgba(235,245,255,.75)'; X.lineWidth = 1.3;
    for (let r = 0; r < 11; r++) { let a = r * TAU / 11 + hs(r, 1), x = cx, y = cy; X.beginPath(); X.moveTo(x, y); for (let q = 0; q < 4; q++) { const d = h * (.04 + hs(r, q) * .05); a += (hs(q, r) - .5) * .7; x += Math.cos(a) * d; y += Math.sin(a) * d; X.lineTo(x, y); } X.stroke(); }
    for (const rr of [h * .045, h * .1]) { X.beginPath(); for (let r = 0; r <= 11; r++) { const a = r * TAU / 11 + .3, d = rr * (.75 + hs(r % 11, rr | 0) * .5); r ? X.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d) : X.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } X.stroke(); }
  }
  if (S.dmg > 55 && S.view !== 2) for (let n = 0; n < 7; n++) { const a = (S.time * .35 + n / 7) % 1; X.fillStyle = 'rgba(120,120,120,' + .28 * (1 - a) + ')'; X.beginPath(); X.arc(w * (.45 + hs(n, 2) * .1), h * (1 - a * .45), 12 + a * 45, 0, TAU); X.fill(); }
}
/* світло фар окремо для лівої і правої */
function beams(w, h, nf) {
  X.globalCompositeOperation = 'lighter';
  const a = .1 + .3 * nf + (S.high ? .15 : 0), top = S.high ? .15 : .1, gr = X.createLinearGradient(0, h, 0, HOR); gr.addColorStop(0, 'rgba(255,240,170,' + a + ')'); gr.addColorStop(1, 'rgba(255,240,170,0)'); X.fillStyle = gr;
  for (const [on, x0, x1, t0, t1] of [[!S.br.hl, .1, .5, .5 - top, .5], [!S.br.hr, .5, .9, .5, .5 + top]]) if (on) { X.beginPath(); X.moveTo(w * x0, h); X.lineTo(w * x1, h); X.lineTo(w * t1, HOR); X.lineTo(w * t0, HOR); X.fill(); }
  X.globalCompositeOperation = 'source-over';
}

/* ---------- меню ситуацій ---------- */
for (const [id, name] of SITS) { const b = document.createElement('button'); b.textContent = name; b.onclick = () => { closeSit(); goSit(id); }; $('sitList').appendChild(b); }
$('sitBtn').onclick = e => { openSit(); e.target.blur(); };
$('sitClose').onclick = closeSit;
$('sitTow').onclick = tow;
$('muteBtn').onclick = e => { toggleMute(); e.target.blur(); };
$('exAgain').onclick = e => { if (EX) startExam(EX.type, [EX.i, EX.j]); e.target.blur(); };
$('exExit').onclick = () => { EX = null; $('exam').hidden = true; };
function toggleMute() { S.mute = !S.mute; if (AC) S.mute ? AC.suspend() : AC.resume(); $('muteBtn').textContent = S.mute ? '🔇 Звук (M)' : '🔊 Звук (M)'; }
addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'KeyT') openSit(); else if (e.code === 'KeyM') toggleMute(); });

/* ---------- цикл ---------- */
let W = 0, H = 0, last = 0, fr = 0;
function resize() { W = sc.width = sc.clientWidth; H = sc.height = sc.clientHeight; }
addEventListener('resize', resize);
function loop(t) {
  const dt = Math.max(0, Math.min(.05, (t - last) / 1000 || 0)); last = t; fr++;
  if (S.run && !S.paused) update(dt);
  if (W) {
    const s = Math.sin(S.h), c = Math.cos(S.h), sh = S.shake * .25, rnd = () => (Math.random() - .5) * sh;
    const cam = S.view === 2 ? { x: S.x - s * 10 + rnd(), y: S.y - c * 10 + rnd(), z: 3.6, yaw: S.h, hor: .3, foc: Math.min(W * .8, H * 1.3) } : S.view === 1 ? { x: S.x + s * 2.2 + rnd(), y: S.y + c * 2.2 + rnd(), z: .95, yaw: S.h } : { x: S.x - c * .4 + s * .3 + rnd(), y: S.y + s * .4 + c * .3 + rnd(), z: S.car.ch + rnd() * .5, yaw: S.h };
    $('cab').classList.toggle('ext', S.view === 2);
    render(g, W, H, cam, cam.foc || W * .8, false);
    drawDash(); drawTop(); const fl = $('flash'); fl.style.background = S.dazzle > S.flash ? '#fff' : '#f22'; fl.style.opacity = Math.max(S.flash * .5, S.dazzle * .8);
    if (fr % 3 === 0 || fr < 4) render($('mC').getContext('2d'), 240, 60, { x: S.x, y: S.y, z: 1.25, yaw: S.h + PI }, 150, true);
    if (fr % 3 === 1 || fr < 4) render($('mL').getContext('2d'), 90, 70, { x: S.x - c * 1, y: S.y + s * 1, z: 1.1, yaw: S.h + PI + .35 }, 70, true);
    if (fr % 3 === 2 || fr < 4) render($('mR').getContext('2d'), 90, 70, { x: S.x + c * 1, y: S.y - s * 1, z: 1.1, yaw: S.h + PI - .35 }, 70, true);
    document.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('on', !!(b.dataset.a === 'engine' ? S.on : S[b.dataset.a])));
    if (fr % 20 === 0) stnTxt = nearStn() + nearSTO() + (broken().length ? ' · ⚠ ' + broken().map(k => BRN[k]).join(', ') : '');
    $('hint').textContent = (S.mode === 'manual' ? 'Механіка: Shift — зчеплення, 1–5 / 0 / R · ' : 'Автомат: ↑ вперед, ↓ гальмо/назад · ') + stnTxt;
    $('wx').textContent = (night() > .5 ? '🌙 ' : '☀️ ') + ['', '🍂 ', '❄️ '][S.season] + (raining() ? (S.season === 2 ? '🌨 сніг (слизько)' : '🌧 дощ (слизько)') : foggy() ? '🌫 туман' : S.season === 2 ? 'ожеледь' : '');
    if (AC) {
      osc.frequency.value = 30 + S.rpm / 22; gn.gain.value = S.on ? .05 + (keys.ArrowUp ? .05 : 0) : 0; S.o2.frequency.value = (30 + S.rpm / 22) / 2; hgn.gain.value = S.horn ? .045 : 0; S.h2.gain.value = S.horn ? .035 : 0;
      const am = cars.find(q => q.amb); sgn.gain.value = am ? Math.max(0, .05 * (1 - Math.hypot(am.x - S.x, am.y - S.y) / 220)) : 0; sosc.frequency.value = 800 + 300 * Math.sin(S.time * 6); ngn.gain.value = raining() && S.season !== 2 ? .07 : 0; if (raining() && S.season !== 2 && Math.random() < .12) tone(2500 + Math.random() * 2500, .02, 'sine', .015);
      if (S.paused) { gn.gain.value = 0; hgn.gain.value = 0; S.h2.gain.value = 0; sgn.gain.value = 0; ngn.gain.value = 0; }
    }
  }
  requestAnimationFrame(loop);
}
function start(mode) {
  S.mode = mode; S.run = true; S.fuel = S.car.fuel; $('menu').hidden = true; resize(); audioInit();
  if (mode === 'manual') { S.gear = 0; S.hb = true; toast('Пристебни ремінь (B), Shift + I — запуск, 1 — передача, зніми ручник (Пробіл)'); }
  else { S.on = true; S.rpm = 900; toast('Пристебни ремінь (B) і їдь: ↑ вперед'); }
}
document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { S.season = +b.dataset.s; document.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('sel', x === b)); });
document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { S.car = CARS[+b.dataset.c]; document.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('sel', x === b)); });
$('startM').onclick = () => start('manual'); $('startA').onclick = () => start('auto');
resize(); requestAnimationFrame(loop);
