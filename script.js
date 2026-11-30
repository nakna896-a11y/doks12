'use strict';
let ZO = 0;   /* зсув по висоті для box(): авто на платформі евакуатора */
const $ = id => document.getElementById(id), sc = $('scene'), g = sc.getContext('2d');
const B = 120, RW = 7, LN = 3.5, SL = 13, TAU = Math.PI * 2, PI = Math.PI;
const S = { mode: 'auto', ag: 'D', on: false, run: false, paused: false, x: LN, y: -70, h: 0, px: LN, py: -70, speed: 0, steer: 0, rpm: 0, gear: 0, clutch: 0, hb: false, belt: false, sL: false, sR: false, haz: false, lights: false, wipers: false, horn: false, score: 100, time: 0, blink: 0, shake: 0, flash: 0, lastL: -99, tSp: 0, tLane: 0, minSp: 99, inZ: false, ent: null };
const keys = {}, cars = [], parts = [], peds = [], cd = {}, done = {};
const CARS = [{ n: 'Мала', ty: 1, col: [60, 140, 220], acc: 1.3, w: 1.65, l: 3.6, wb: 2.4, st: .75, fuel: 35, cons: .8, ch: 1.1 }, { n: 'Седан', ty: 0, col: [200, 60, 60], acc: 1, w: 1.8, l: 4.5, wb: 2.7, st: .6, fuel: 50, cons: 1, ch: 1.2 }, { n: 'Джип', ty: 2, col: [60, 90, 60], acc: .8, w: 1.95, l: 4.7, wb: 2.9, st: .5, fuel: 70, cons: 1.5, ch: 1.5 },
  { n: 'Спорткар', ty: 16, col: [210, 30, 30], acc: 1.7, w: 1.9, l: 4.4, wb: 2.6, st: .55, fuel: 55, cons: 1.9, ch: .95 },
  { n: 'Кросовер', ty: 15, col: [40, 90, 160], acc: 1, w: 1.9, l: 4.6, wb: 2.75, st: .55, fuel: 60, cons: 1.3, ch: 1.35 },
  { n: 'Пікап', ty: 14, col: [70, 75, 80], acc: .9, w: 2, l: 5.3, wb: 3.2, st: .5, fuel: 80, cons: 1.7, ch: 1.55 },
  { n: 'Класика', ty: 19, col: [200, 190, 160], acc: .75, w: 1.62, l: 4.1, wb: 2.45, st: .65, fuel: 39, cons: .9, ch: 1.15 }];
const CARS0 = CARS.map(q => q.col);
Object.assign(S, { car: CARS[1], fuel: 50, high: false, dazzle: 0, nextAmb: 50, nextJ: 15, nextP: 1, ambSp: 0, lim: 50 });
Object.assign(S, { view: 0, dmg: 0, season: 0, revT: -99, nextAcc: 100, nextBrk: 70, nextPol: 140, pol: null, lastFine: 0, lph: false, k0: null });
const trams = [], birds = [], STAT = []; let TP = [];
const TUN0 = 22, TUN1 = 98;
/* ---------- v10: проспекти на 4 смуги ---------- */
const RA = 10, LIN = 2.6, LOUT = 7.2, LDIV = 4.9;          /* напівширина проспекту, центри внутрішньої/зовнішньої смуг, лінія між смугами */
const AVV = i => ((i % 4) + 4) % 4 === 2, AVH = j => ((j % 4) + 4) % 4 === 1;
const rwV = i => AVV(i) ? RA : RW, rwH = j => AVH(j) ? RA : RW;
const isAv = (ax, idx) => ax === 'v' ? AVV(idx) : AVH(idx);
const armW = (i, j, ax) => ax === 'v' ? rwV(i) : rwH(j), crossW = (i, j, ax) => ax === 'v' ? rwH(j) : rwV(i);
const slOf = (i, j, ax) => crossW(i, j, ax) > RW ? SL + 3 : SL;
const FV = new Set([1, 7, 9, 22, 31, 50, 60, 80, 207]);   /* об'єкти біля звичайних вулиць, яких немає на проспектах */
const hs0 = (a, b, c = 0) => { const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); };
/* ---------- v14: річка через усе місто (ряд кварталів RJ) і великий арковий міст ---------- */
const RJ = 2, RIVD = 7.5;                                  /* RJ — ряд кварталів, де тече річка; RIVD — на скільки вода нижче дороги */
const RZ = new Set([1, 7, 8, 9, 11, 12, 13, 14, 22, 31, 50, 60, 80]);   /* об'єктів, яких на річці не буває */
const hs = (a, b, c = 0) => c && (FV.has(c) && AVV(a) || c === 30 && b === 0 && AVH(a) || c === 208 && AVH(b) || b === RJ && RZ.has(c)) ? 0 : hs0(a, b, c);
const K = { 1: 130, 2: 75, 3: 52, 4: 39, 5: 31, R: 110 }, AC_ = { 1: 14, 2: 9, 3: 6, 4: 4.5, 5: 3.5, R: 6 };
const angd = (a, b) => ((a - b + PI) % TAU + TAU) % TAU - PI;
/* типи авто: w,l,b(верх кузова),t(верх кабіни),a,c(частка довжини кабіни),v(швидкість м/с) */
const TY = [{ w: 1.8, l: 4.5, b: .95, t: 1.45, a: .2, c: .7, v: 12 }, { w: 1.75, l: 3.9, b: .95, t: 1.5, a: .12, c: .92, v: 12 }, { w: 1.95, l: 4.7, b: 1.15, t: 1.8, a: .1, c: .92, v: 11 }, { w: 2, l: 5.3, b: 2.1, t: 0, v: 10 }, { w: 2.5, l: 11, b: 3.1, t: 0, v: 7 }, { w: 2.4, l: 8, b: 3.2, t: 0, v: 7.5 }, { w: 1.8, l: 4.5, b: .95, t: 1.45, a: .2, c: .7, v: 13, taxi: 1 }, { w: 1.85, l: 4.6, b: .95, t: 1.45, a: .2, c: .7, v: 13, police: 1 }];
const TPICK = [0, 0, 1, 12, 12, 13, 14, 15, 15, 16, 17, 18, 19, 20, 20, 2, 2, 3, 21, 4, 5, 6, 7];
const PKT = [0, 1, 2, 12, 15, 19, 18, 16];
const isPass = ty => ty < 3 || ty === 6 || ty > 11 && ty < 20;
TY.push({ w: 2.1, l: 5.6, b: 2.2, t: 0, v: 17, amb: 1 }, { w: 2.5, l: 11, b: 3.1, t: 0, v: 7, sbus: 1 }, { w: .6, l: 1.7, b: 1, t: 0, v: 5, cyc: 1 }, { w: .6, l: 1.2, b: 1, t: 0, v: 5.5, cyc: 1, sco: 1 });
TY.push({ w: 1.72, l: 3.85, b: .92, t: 1.46, a: .1, c: .95, v: 12, m: 'hb' },      /* 12 хетчбек */
  { w: 1.92, l: 4.9, b: 1.2, t: 1.9, a: .08, c: .93, v: 11, m: 'mv' },              /* 13 мінівен */
  { w: 2, l: 5.4, b: 1.15, t: 1.85, a: .42, c: .82, v: 11.5, m: 'pk' },             /* 14 пікап */
  { w: 1.92, l: 4.7, b: 1.2, t: 1.8, a: .08, c: .86, v: 12.5, m: 'suv' },           /* 15 кросовер */
  { w: 1.9, l: 4.4, b: .78, t: 1.2, a: .3, c: .7, v: 15, m: 'sp' },                 /* 16 спорткар */
  { w: 1.8, l: 4.8, b: .95, t: 1.5, a: .06, c: .78, v: 12, m: 'wg' },               /* 17 універсал */
  { w: 1.9, l: 5, b: 1, t: 1.5, a: .2, c: .72, v: 13, m: 'ex' },                    /* 18 бізнес-седан */
  { w: 1.62, l: 4.1, b: .9, t: 1.5, a: .15, c: .75, v: 10.5, m: 'cl' },             /* 19 «класика» */
  { w: 2, l: 6.2, b: 2.3, t: 0, v: 10.5, m: 'mini' },                               /* 20 маршрутка */
  { w: 2, l: 5.5, b: 2.2, t: 0, v: 10, m: 'van' });                                 /* 21 фургон */
const COLS = [[190, 40, 40], [40, 100, 190], [230, 200, 50], [225, 225, 225], [50, 150, 80], [60, 60, 70], [150, 80, 170], [230, 130, 40], [28, 28, 32], [150, 155, 160], [20, 40, 90], [110, 20, 35], [200, 190, 165], [30, 120, 125], [210, 160, 40], [120, 170, 50]];
const BCOLS = [[200, 185, 150], [190, 130, 110], [160, 175, 195], [215, 215, 205], [150, 150, 160]];

/* ---------- правила міста ---------- */
function rule(i, j, ax) { if (AVV(i) || AVH(j)) { if (AVV(i) && AVH(j)) return 'light'; if (hs0(i, j, 177) < .62) return 'light'; return ax === (AVV(i) ? 'v' : 'h') ? 'prio' : hs0(i, j, 178) < .55 ? 'stop' : 'yield'; } if (hs(i, j, 10) > .93) return 'reg'; if (hs(i, j, 40) > .82) return 'round'; const k = ((i * 3 + j * 5) % 9 + 9) % 9; if (k < 3) return 'light'; if (k < 5) return ax === 'v' ? 'stop' : 'prio'; if (k === 5) return ax === 'h' ? 'stop' : 'prio'; if (k === 6) return ax === 'h' ? 'yield' : 'prio'; return 'equal'; }
const railB = (i, j) => hs(i, j, 9) > .93 || hs(i + 1, j, 9) > .93;
const tunB = (i, j) => hs(i, j, 22) > .93 || hs(i + 1, j, 22) > .93;
const dist_ = (i, j) => { if (j === RJ) return 'water'; if (j === RJ - 1 || j === RJ + 1) return 'center'; const k = hs(Math.floor(i / 3), Math.floor(j / 3), 20); return k < .2 ? 'center' : k < .45 ? 'private' : k < .7 ? 'normal' : k < .85 ? 'industry' : 'water'; };
const isWater = (i, j) => j === RJ || dist_(i, j) === 'water' && hs(i, j, 21) > .35 && !(hs(i, j, 1) > .6 || hs(i, j, 60) > .8 || hs(i + 1, j, 7) > .82 || hs(i + 1, j, 80) > .85);
function segKind(x, y) { const i = Math.round(x / B), j = Math.floor(y / B), ry = y - j * B; if (Math.abs(x - i * B) >= rwV(i)) return null; if (hs(i, j, 22) > .93) return ry > TUN0 && ry < TUN1 ? 'tunnel' : null; if (ry <= rwH(j) + 2 || ry >= B - rwH(j + 1) - 2) return null; return isWater(i - 1, j) && isWater(i, j) ? 'bridge' : null; }
const xoff = (i, j) => (((i * 7 + j * 3) % 50) + 50) % 50;
function xingClosed(i, j) { const u = (S.time + xoff(i, j)) % 50; return u > 4 && u < 24; }
function trainFront(i, j) { const u = (S.time + xoff(i, j)) % 50; return u >= 10 && u <= 23 ? (i - 1) * B + RW + (u - 10) * 22 : null; }
function curLimit() { const bi = Math.floor(S.x / B), bj = Math.floor(S.y / B); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const i = bi + a, j = bj + b; if (hs(i, j, 8) > .88 && S.x > i * B - 20 && S.x < (i + 1) * B + 20 && S.y > j * B - 20 && S.y < (j + 1) * B + 20) return 20; } const wi = Math.round(S.x / B), wj = Math.floor(S.y / B), wy = S.y - wj * B; if (isMall(Math.floor(S.x / B), Math.floor(S.y / B)) && !onRoad(S.x, S.y)) return 20; if (hs(wi, wj, 50) > .9 && !(hs(wi, wj, 22) > .93) && Math.abs(S.x - wi * B) < RW && wy > 25 && wy < 95) return 30; const sk0 = segKind(S.x, S.y); if (sk0) return sk0 === 'bridge' ? 50 : 40; const hj = Math.round(S.y / B); if (AVV(wi) && Math.abs(S.x - wi * B) < RA && Math.abs(Math.cos(S.h)) > .6 || AVH(hj) && Math.abs(S.y - hj * B) < RA && Math.abs(Math.sin(S.h)) > .6) return 60; return 50; }
function inStn(x, y) { const i = Math.round(x / B), j = Math.floor(y / B), rx = x - i * B, ry = y - j * B; return !(hs(i, j, 22) > .93) && rx < -RW - .5 && rx > -RW - 8 && ry >= 25 && ry <= 38 && hs(i, j, 7) > .82; }
function lightSt(i, j, ax) { const p = (S.time + (((i * 5 + j * 3) % 24) + 24) % 24) % 24; return ax === 'v' ? (p < 10 ? 'g' : p < 12 ? 'y' : 'r') : (p < 12 ? 'r' : p < 22 ? 'g' : 'y'); }
function laneOf(ax, dir, idx, ln = 1) { const o = isAv(ax, idx) ? (ln ? LOUT : LIN) : LN; return ax === 'v' ? idx * B + (dir > 0 ? o : -o) : idx * B + (dir > 0 ? -o : o); }
function inBay(x, y) { const i = Math.round(x / B), j = Math.floor(y / B), rx = x - i * B, ry = y - j * B; if (rx > RW + .5 && rx < RW + 6.5 && ry >= 25 && ry <= 38 && hs(i, j, 1) > .6 && !(hs(i, j, 22) > .93)) return i + ',' + j; return null; }
const onRoad = (x, y) => { const i = Math.round(x / B), j = Math.round(y / B); return Math.abs(x - i * B) < rwV(i) || Math.abs(y - j * B) < rwH(j); };
/* ---------- доба, погода, світло ---------- */
const DAY = 360, SUNSET = 240;                 /* 240 с світлий день, 120 с ніч; 0 = схід сонця */
const tod = () => (((S.time + (S.tod === undefined ? 42 : S.tod)) % DAY) + DAY) % DAY;
function sunAng() {
  const u = tod(); let el, az;
  if (u < SUNSET) { el = 52 * Math.pow(Math.sin(Math.PI * u / SUNSET), 1.35); az = 86 + 188 * u / SUNSET; }
  else { const v = (u - SUNSET) / (DAY - SUNSET); el = -30 * Math.sin(Math.PI * v); az = 274 + 172 * v; }
  return { el, az: az * Math.PI / 180, u };
}
const night = () => Math.max(0, Math.min(1, (3 - sunAng().el) / 11));
const wxT = () => S.time + (S.wx || 0);
const wxp = () => ((Math.floor(wxT() / 80) % 6) + 6) % 6;
const raining = () => wxp() === 1 || wxp() === 4;
const foggy = () => wxp() === 3;
/* хмарність змінюється плавно: перед дощем небо затягує, після дощу прояснюється */
const COVER = [.22, 1, .46, .86, 1, .12];
function cloudCover() {
  const t = wxT() / 80, k = Math.floor(t), f = (t - k) * 80, at = n => COVER[((n % 6) + 6) % 6], c = at(k);
  if (f > 68 && at(k + 1) > c) return c + (at(k + 1) - c) * (f - 68) / 12;
  if (f < 12 && at(k - 1) > c) return at(k - 1) + (c - at(k - 1)) * f / 12;
  return c;
}
function clockText() {
  const u = tod(), h = u < SUNSET ? 6 + 14 * u / SUNSET : (20 + 10 * (u - SUNSET) / (DAY - SUNSET)) % 24, m = Math.floor(h % 1 * 6) * 10;
  return Math.floor(h) + ':' + (m < 10 ? '0' : '') + m;
}
function dayIcon() { const { el, u } = sunAng(); return el < -4 ? '🌙' : cloudCover() > .8 ? '☁️' : el < 13 ? (u < 100 || u > 330 ? '🌅' : '🌇') : '☀️'; }
function setTime(u, wxSlot) { S.tod = u - S.time; if (wxSlot !== undefined) S.wx = wxSlot * 80 + 14 - S.time; }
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
  bridge: { q: 'Що заборонено водієві на цьому мосту?', o: ['Виїзд на зустрічну смугу', 'Перестроювання з правої смуги в ліву', 'Випередження попутних авто'], a: 0, e: 'На мосту до 50 км/год. Перестроюватись і випереджати попутні можна, але виїжджати на зустрічну смугу заборонено. Зупинятись без потреби теж не можна (затор чи ДТП — вмикай аварійку).' },
  tunnel: { q: 'Що обов’язково слід зробити, в’їжджаючи в тунель?', o: ['Увімкнути ближнє світло', 'Вимкнути фари', 'Збільшити швидкість'], a: 0, e: 'У тунелі потрібне ближнє світло, а обгін і зупинки заборонені.' },
  lane: { q: 'Ви на дорозі з двома смугами в одному напрямку і хочете повернути праворуч. Що треба зробити?', o: ['Завчасно перестроїтися в крайню праву смугу з поворотником', 'Повертати з тієї смуги, де їдеш зараз', 'Зайняти ліву смугу, щоб повернути ширше'], a: 0, e: 'Перед поворотом треба завчасно зайняти відповідне крайнє положення: праворуч — з правої смуги, ліворуч — з лівої (ПДР 10.4).' },
  solid: { q: 'Що означає подвійна суцільна лінія посередині проспекту (розмітка 1.3)?', o: ['Її можна перетинати, якщо немає зустрічних', 'Вона розділяє зустрічні потоки, перетинати її заборонено', 'Це межа смуги для громадського транспорту'], a: 1, e: 'Розмітка 1.3 розділяє транспортні потоки протилежних напрямків на дорогах з чотирма і більше смугами. Перетинати її заборонено.' },
  avenue: { q: 'Якою смугою рухатися на дорозі з двома смугами в одному напрямку, коли права смуга вільна?', o: ['Лівою — там швидше', 'Якомога ближче до правого краю; ліва смуга — для обгону, об’їзду, лівого повороту чи розвороту', 'Будь-якою, без різниці'], a: 1, e: 'На дорогах із двома й більше смугами в одному напрямку треба триматися якомога ближче до правого краю, а ліву смугу займати для обгону, об’їзду або перед лівим поворотом чи розворотом.' },
  jam: { q: 'Ви в заторі на багатосмуговій дорозі. Як правильно діяти?', o: ['Постійно перестроюватися туди, де рух швидший', 'Триматися своєї смуги, зберігати дистанцію, перестроюватися лише за потреби, з поворотником і не заважаючи іншим', 'Об’їхати затор узбіччям або тротуаром'], a: 1, e: 'У щільному потоці «шашки» лише створюють аварійні ситуації. Перестроюйся тільки за потреби, завчасно вмикай поворотник і не створюй перешкод.' },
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
  else if (c === 'KeyL') act('lights'); else if (c === 'KeyV') act('wipers'); else if (c === 'KeyB') act('belt'); else if (c === 'KeyC') S.horn = true; else if (c === 'KeyK') act('high'); else if (c === 'KeyG') { shadowsOn = !shadowsOn; toast(shadowsOn ? 'Тіні увімкнено' : 'Тіні вимкнено (легша графіка)'); } else if (c === 'KeyF') { S.view = (S.view + 1) % 3; toast(['Вид із салону', 'Вид з капота', 'Вид ззовні'][S.view]); }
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
function circles(a) { const s = Math.sin(a.h), c = Math.cos(a.h), r = a.w * .6; return [-.33, 0, .33].map(k => [a.x + s * a.l * k, a.y + c * a.l * k, r]); }
function hit(a, b) { if (Math.hypot(a.x - b.x, a.y - b.y) > (a.l + b.l) / 2 + 1) return false; for (const p of circles(a)) for (const q of circles(b)) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < p[2] + q[2]) return true; return false; }
const towable = c => !c.cyc && !c.amb && !c.sbus && !c.twk && c.l <= 6.5;
function crashCar(c) {
  if (c.cr || c.twk || c.ld) return;
  c.cr = true; c.v = 0; c.brake = false;
  if (towable(c)) wreck(c, 'crash'); else c.crt = 9;
}
/* розбите / зламане авто: пошкодження, аварійка, капот, водій, виклик евакуатора */
function wreck(c, kind) {
  c.cr = true; c.v = 0; c.brake = false; c.crt = 1e9; c.kind = kind; c.twd = false; c.lift = 0; c.ld = false; c.zo = 0;
  c.dn = (Math.random() * 997 | 0) + 1;
  c.dmg = kind === 'broke' ? 0 : 45 + Math.random() * 50;
  c.hood = kind === 'broke' || Math.random() < .55;
  c.hz = kind === 'broke'; c.hzAt = S.time + (kind === 'broke' ? 0 : .8 + Math.random() * 1.6);
  c.drv = false; c.drvGone = false; c.drvAt = S.time + (kind === 'broke' ? 0 : 2.5 + Math.random() * 3);
  c.dcol = ['#e0b040', '#4aa0d8', '#d86a6a', '#7ac07a', '#c0c0c8'][Math.random() * 5 | 0];
  c.towAt = S.time + (kind === 'broke' ? 16 : 9) + Math.random() * 9;
  if (S.jam && c.axis === S.jam.ax && (c.axis === 'v' ? c.ni : c.nj) === S.jam.idx) c.jw = 1;
}
function wreckStep(c, dt) {
  if (c.ld || c.lift) return;
  const t = S.time, fx = Math.sin(c.h), fy = Math.cos(c.h), brk = c.kind === 'broke';
  if (!c.hz && t > c.hzAt) c.hz = true;
  if (!c.drv && !c.drvGone && t > c.drvAt) c.drv = true;
  if ((brk || c.dmg > 40) && Math.random() < dt * (brk ? 4 : 4 + c.dmg / 12))
    emit({ k: brk ? 'sw' : 'sk', x: c.x + fx * c.l * .3 + rnd(-.25, .25), y: c.y + fy * c.l * .3 + rnd(-.25, .25), z: 1 + rnd(0, .15), vx: rnd(-.2, .35), vy: rnd(-.2, .35), vz: rnd(.7, 1.3), l: 2.6, m: 2.6 });
  if (!c.twd && t > c.towAt && Math.hypot(c.x - S.x, c.y - S.y) < 200) { c.twd = true; spawnTow(c); }
}
/* евакуатор їде зустрічною смугою, зупиняється поруч, кран піднімає авто на платформу */
function spawnTow(w) {
  const ax = w.axis, v_ = ax === 'v', dir = -w.dir, idx = v_ ? w.ni : w.nj, T = TY[22];
  const wa = v_ ? w.y : w.x, pa = wa - dir * 115, Lt = laneOf(ax, dir, idx, 0);
  const nx = dir > 0 ? Math.ceil(pa / B) : Math.floor(pa / B);
  const c = { ty: 22, twk: 1, cyc: false, sbus: false, w: T.w, l: T.l, col: [236, 130, 20], cv: 12, x: v_ ? Lt : pa, y: v_ ? pa : Lt, h: v_ ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2), v: 8, axis: ax, dir, L: Lt, ni: v_ ? idx : nx, nj: v_ ? nx : idx, mode: 'lane', plan: 's', go: false, wt: 0, ln: 0, wr: w, st: 'come', crt: 1e9, age: 0 };
  w.tk = c; cars.push(c);
  if (can('towT', 25)) toast('🚛 Евакуатор їде до місця ДТП', 'ok');
}
function towStep(c, dt, veh) {
  const w = c.wr, ax = c.axis, d = c.dir, v_ = ax === 'v'; c.age += dt; c.crt = 1e9;
  if (w && w.gone && c.st !== 'leave') { c.wr = null; c.st = 'leave'; c.lv = 99; }
  let al = v_ ? c.y : c.x, la = v_ ? c.x : c.y;
  const fx = Math.sin(c.h), fy = Math.cos(c.h), rx = Math.cos(c.h), ry = -Math.sin(c.h), sm = q => q * q * (3 - 2 * q);
  const lead = vt0 => { let vt = vt0; if (c.ign > 0) return vt; for (const o of veh) { if (o === c || o === c.wr) continue; const dx = o.x - c.x, dy = o.y - c.y, f = dx * fx + dy * fy, r = dx * rx + dy * ry; if (f > 0 && f < 32 + c.v * 1.2 && Math.abs(r) < 2.6) vt = Math.min(vt, Math.max(0, f - (c.l + (o.l || 1)) / 2 - 2.5) * .8); } return vt; };
  const accel = vt => { c.v += Math.max(-7 * dt, Math.min(2.4 * dt, vt - c.v)); c.brake = vt < c.v - .3; };
  const place = (a, l) => { if (v_) { c.y = a; c.x = l; } else { c.x = a; c.y = l; } };
  if (c.st === 'come' && w) {
    const wa = v_ ? w.y : w.x, wl = v_ ? w.x : w.y, sg = Math.sign(c.L - wl) || 1, tl = wl + sg * 3.3, ta = wa + 1.15 * d, rem = (ta - al) * d;
    let vt = lead(c.cv); vt = Math.min(vt, Math.sqrt(6 * Math.max(0, rem)) + .3); if (rem < 10) vt = Math.min(vt, Math.max(1.3, rem * .6));
    accel(vt);
    c.stuck = c.v < .3 && rem > 1 ? (c.stuck || 0) + dt : 0; c.ign = c.stuck > 14 ? 4 : Math.max(0, (c.ign || 0) - dt);
    al += d * Math.min(c.v * dt, Math.max(0, rem));
    const k = Math.max(0, Math.min(1, (45 - rem) / 30)); la = c.L + (tl - c.L) * sm(k); place(al, la);
    if (rem <= .05) { c.v = 0; c.st = 'park'; c.sT = 0; c.tlat = la; }
    if (c.age > 120) { w.twd = false; w.towAt = S.time + 8; c.crt = -1; }
  } else if (c.st === 'park') {
    c.v = 0; c.brake = true; c.sT += dt;
    if (!w) c.st = 'leave';
    else if (c.sT > 1.4) {
      c.st = 'lift'; c.lp = 0; w.lift = 1; w.sx = w.x; w.sy = w.y; w.sh = w.h; w.drv = false; w.drvGone = true; w.hz = false; w.hood = false;
      w.th = c.h + (Math.abs(angd(w.h, c.h)) > PI / 2 ? PI : 0);
      if (w.jw && S.jam) S.jam.until = Math.min(S.jam.until, S.time + 10);
      if (can('towL', 20)) toast('🚛 Евакуатор вантажить авто — рух скоро відновиться', 'ok');
    }
  } else if (c.st === 'lift' && w) {
    c.v = 0; c.brake = true; c.lp += dt / 6;
    const u = Math.min(1, c.lp), up = sm(Math.min(1, u / .35)), sw = sm(Math.max(0, Math.min(1, (u - .3) / .45))), dn = sm(Math.max(0, Math.min(1, (u - .75) / .25)));
    const bx_ = c.x - Math.sin(c.h) * 1.15, by_ = c.y - Math.cos(c.h) * 1.15;
    w.zo = 2.6 * up * (1 - dn) + .85 * dn; w.x = w.sx + (bx_ - w.sx) * sw; w.y = w.sy + (by_ - w.sy) * sw; w.h = w.sh + angd(w.th, w.sh) * sw;
    if (u >= 1) { w.ld = true; w.lift = 0; w.zo = .85; c.st = 'leave'; c.lv = 0; c.brake = false; }
  } else {
    accel(lead(c.cv + 2)); c.lv = (c.lv || 0) + c.v * dt; al += d * c.v * dt;
    const k = Math.max(0, 1 - c.lv / 25), tl2 = c.tlat === undefined ? c.L : c.tlat; la = c.L + (tl2 - c.L) * sm(k); place(al, la);
    if (w && w.ld) { w.x = c.x - Math.sin(c.h) * 1.15; w.y = c.y - Math.cos(c.h) * 1.15; w.h = w.th; w.zo = .85; }
  }
  const p = v_ ? c.y : c.x, nx = d > 0 ? Math.ceil(p / B) : Math.floor(p / B); if (v_) c.nj = nx; else c.ni = nx;
}
/* зламане авто (не ДТП): аварійка, капот, водій */
function spawnBreak() {
  const r = roadAhead(150); if (!r) return false; const { ax, dir, idx, p } = r;
  const L0 = laneOf(ax, dir, idx, 1) + .7 * (ax === 'v' ? dir : -dir), x = ax === 'v' ? L0 : p, y = ax === 'v' ? p : L0;
  if (cars.some(o => Math.hypot(o.x - x, o.y - y) < 16)) return false;
  const c = mkCar(rnd_([0, 1, 12, 13, 15, 17, 18, 19]), x, y, ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2), { cr: true });
  wreck(c, 'broke'); toast('🔧 Попереду зламане авто з аварійкою. Об’їдь із лівим поворотником (Q)'); return true;
}
/* вм'ятини, подряпини, зім'ятий передок */
function dentsDraw(c, T, col, s, co) {
  if (Math.abs(c.x - CX) + Math.abs(c.y - CY) > 90) return;
  const dk = mul(col, .5), b = T.b, lo = .4, n = 2 + (c.dmg / 28 | 0);
  const bx = (d, lat, ww, ll, z0, z1, rgb) => box(c.x + s * d + co * lat, c.y + co * d - s * lat, c.h, ww, ll, z0, z1, rgb);
  for (let k = 0; k < n; k++) {
    const e = k % 2 ? 1 : -1, f = (hs0(c.dn, k, 3) - .5) * c.l * .72, ln = .45 + hs0(c.dn, k, 5) * .8;
    bx(f, e * (c.w / 2 + .014), .035, ln, lo + .08 + hs0(c.dn, k, 7) * .1, b - .06, k === 1 ? [96, 96, 100] : dk);
  }
  box(c.x + s * c.l * .33, c.y + co * c.l * .33, c.h + (hs0(c.dn, 2, 11) - .5) * .35, c.w * .8, c.l * .17, b - .01, b + .1, dk);
  bx(c.l / 2 - .12, 0, c.w * .92, .3, lo, b - .05, mul(col, .4));
  if (c.dmg > 70) bx(-c.l / 2 + .15, 0, c.w * .85, .3, lo, b - .05, mul(col, .45));
}
/* відкритий капот і водій біля авто */
function wreckExtras(c) {
  const T = TY[c.ty], s = Math.sin(c.h), co = Math.cos(c.h);
  const bx = (d, lat, ww, ll, z0, z1, rgb) => box(c.x + s * d + co * lat, c.y + co * d - s * lat, c.h, ww, ll, z0, z1, rgb);
  const cow = Math.min((T.c - .5) * c.l, c.l / 2 - 1.1);
  if (c.hood && T.t) {
    const hz = T.b, cb = mul(c.col, .95);
    bx((cow + c.l / 2 - .1) / 2 + .05, 0, c.w * .78, c.l / 2 - .1 - cow, hz + .02, hz + .06, [24, 24, 28]);
    bx(cow + .05, 0, c.w * .92, .07, hz, hz + .42, cb); bx(cow + .15, 0, c.w * .92, .07, hz + .4, hz + .82, cb); bx(cow + .26, 0, c.w * .92, .07, hz + .8, hz + 1.15, cb);
  }
  if (c.drv) {
    const d = Math.min(c.l / 2 - .6, cow + .7), lat = c.w / 2 + 1, x = c.x + s * d + co * lat, y = c.y + co * d - s * lat;
    if (Math.hypot(x - CX, y - CY) < 110) pedB3({ k: 0, col: c.dcol, ph: 0 }, x, y);
  }
}
/* евакуатор: кабіна, платформа, маячок, кран */
function towItems(c, mini) {
  const s = Math.sin(c.h), co = Math.cos(c.h), w = c.w, l = c.l, OR = [236, 130, 20], YL = [225, 205, 40];
  const bx = (d, lat, ww, ll, z0, z1, rgb, o) => box(c.x + s * d + co * lat, c.y + co * d - s * lat, c.h, ww, ll, z0, z1, rgb, o);
  if (!mini && !CASTONLY && Math.abs(c.x - CX) + Math.abs(c.y - CY) < 110) { blob(c.x, c.y, c.h, w * 1.3, l * 1.08, .17); blob(c.x, c.y, c.h, w * 1.04, l * .96, .26); }
  if (!mini) for (const sx of [-1, 1]) for (const d of [-2.7, -1.5, 2.5]) box(c.x + co * sx * w * .5 + s * d, c.y - s * sx * w * .5 + co * d, c.h, .3, .9, 0, .85, [12, 12, 14]);
  bx(0, 0, w * .86, l * .96, .25, .55, [40, 40, 44]);
  bx(l / 2 - 1.1, 0, w, 2.2, .45, 1.5, OR); bx(l / 2 - 1, 0, w * .96, 1.85, 1.5, 2.1, [70, 100, 130]); bx(l / 2 - 1, 0, w, 2.05, 2.1, 2.26, OR);
  bx(-1.15, 0, w, 4.9, .5, .85, [92, 94, 100]);
  for (const e of [-1, 1]) bx(-1.15, e * (w / 2 - .06), .12, 4.9, .85, 1.02, OR);
  for (const e of [-1, 1]) { bx(l / 2 + .01, e * w * .36, .34, .1, .55, .8, [255, 250, 200]); bx(-l / 2 - .01, e * w * .36, .34, .1, .55, .8, c.brake ? [255, 40, 40] : [150, 20, 20]); }
  const on = (S.time * 4 | 0) % 2; bx(l / 2 - 1, 0, .7, .26, 2.26, 2.46, on ? [255, 175, 0] : [120, 72, 0], on ? { lit: .6 } : undefined);
  if (!mini && on && nightV > .15) lamp3(c.x + s * (l / 2 - 1), c.y + co * (l / 2 - 1), 2.7, .9, [255, 170, 20], .85);
  const wr = c.wr, mx = c.x + s * .9, my = c.y + co * .9;
  if (wr && (c.st === 'park' || c.st === 'lift')) {
    const az = Math.max(3.4, (wr.zo || 0) + 2.55), dx = wr.x - mx, dy = wr.y - my, len = Math.hypot(dx, dy) + .3;
    box(mx, my, c.h, .34, .34, .85, az + .18, YL);
    box(mx + dx / 2, my + dy / 2, Math.atan2(dx, dy), .2, len, az, az + .18, YL);
    box(wr.x, wr.y, 0, .07, .07, (wr.zo || 0) + 1.5, az, [25, 25, 28]);
  } else { box(mx, my, c.h, .34, .34, .85, 1.9, YL); bx(-.4, 0, .2, 2.2, 1.7, 1.9, YL); }
}

/* ---------- ШІ транспорт ---------- */
function newCar(first) {
  for (let t = 0; t < 14; t++) {
    const ax = Math.random() < .5 ? 'v' : 'h', dir = Math.random() < .5 ? 1 : -1;
    const p = (ax === 'v' ? S.y : S.x) + (Math.random() < .5 ? -1 : 1) * ((first ? 40 : 140) + Math.random() * 120);
    let idx = Math.round((ax === 'v' ? S.x : S.y) / B) + ((Math.random() * 5 | 0) - 2); const m = ((p % B) + B) % B;
    if (Math.random() < .6) { const c0 = Math.round((ax === 'v' ? S.x : S.y) / B); for (let d = -2; d <= 2; d++) if (isAv(ax, c0 + d)) { idx = c0 + d; break; } }
    if (Math.min(m, B - m) < 30) continue;
    const av = isAv(ax, idx), cyc = Math.random() < (av ? .03 : .07), ln = av && !cyc ? (Math.random() < .5 ? 0 : 1) : 1, L = laneOf(ax, dir, idx, ln) + (cyc ? (ax === 'v' ? (dir > 0 ? 2.2 : -2.2) : (dir > 0 ? -2.2 : 2.2)) : 0), x = ax === 'v' ? L : p, y = ax === 'v' ? p : L;
    if (Math.hypot(x - S.x, y - S.y) < 40) continue;
    if (cars.some(o => Math.hypot(o.x - x, o.y - y) < (av ? 11 : 16))) continue;
    const ty = cyc ? (Math.random() < .4 ? 11 : 10) : Math.random() < .06 ? 9 : TPICK[Math.random() * TPICK.length | 0], T = TY[ty];
    const nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
    cars.push({ ty, cyc: !!T.cyc, sbus: !!T.sbus, w: T.w, l: T.l, col: COLS[Math.random() * COLS.length | 0], cv: T.v + Math.random() * 2, x, y, h: ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2), v: 0, axis: ax, dir, L, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: pick(), go: false, wt: 0, ln, agg: !cyc && isPass(ty) && Math.random() < (rushHour() ? .32 : .18), nosig: Math.random() < .25 });
    return;
  }
}
const pick = () => { const r = Math.random(); return r < .6 ? 's' : r < .85 ? 'r' : 'l'; };
function busy(i, j, me, left) {
  const cx = i * B, cy = j * B;
  for (const o of cars.concat([PL()])) {
    if (o === me) continue; const dx = o.x - cx, dy = o.y - cy, dc = Math.hypot(dx, dy);
    if (dc < Math.max(rwV(i), rwH(j)) + 4 && (o.cr || o.v > .3 || o.mode === 'turn')) return true;
    if (dc < 35 + o.v * 3.2 && o.v > 3 && (cx - o.x) * Math.sin(o.h) + (cy - o.y) * Math.cos(o.h) > 0) { const dh = Math.abs(angd(o.h, me.h)); if (dh > .8 && dh < 2.4) return true; if (left && dh >= 2.4) return true; }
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
    if (hs(i, j, 1) > .6) for (const k of [0, 2]) STAT.push({ x: cx + RW + 3.5, y: cy + 25 + 3.25 * k + 1.625, h: PI / 2, l: 4.4, w: 1.8, v: 0, ty: PKT[((i * 3 + j * 5 + k * 7) % 8 + 8) % 8], col: COLS[((i * 3 + j + k) % 16 + 16) % 16], brake: false, dmg: 0 });
    if (hs(i, j, 60) > .8) for (const y of [71.5, 83.8]) STAT.push({ x: cx + RW + 2.2, y: cy + y, h: 0, l: 4.5, w: 1.8, v: 0, ty: PKT[((i + j * 3 + (y | 0)) % 8 + 8) % 8], col: COLS[((i + j + (y | 0)) % 16 + 16) % 16], brake: false, dmg: 0 });
  }
}
function roadAhead(d) {
  const ax = Math.abs(Math.cos(S.h)) > .7 ? 'v' : 'h', dir = ax === 'v' ? Math.sign(Math.cos(S.h)) : Math.sign(Math.sin(S.h));
  const p = (ax === 'v' ? S.y : S.x) + dir * d, idx = Math.round((ax === 'v' ? S.x : S.y) / B), m = ((p % B) + B) % B;
  return Math.min(m, B - m) < 30 ? null : { ax, dir, idx, p };
}
function spawnAccident() {
  const r = roadAhead(170); if (!r) return false; const { ax, dir, idx, p } = r, L = laneOf(ax, dir, idx), nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
  const mk = (q, ty) => { const pp = p + dir * q, x = ax === 'v' ? L : pp, y = ax === 'v' ? pp : L; return { ty, w: TY[ty].w, l: TY[ty].l, col: COLS[Math.random() * COLS.length | 0], cv: 0, x, y, h: (ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2)) + (Math.random() - .5) * .7, v: 0, axis: ax, dir, L, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: 's', go: false, wt: 0, cr: true, crt: 60, ln: 1 }; };
  { const a1 = mk(0, 0), a2 = mk(6, 2); wreck(a1, 'crash'); wreck(a2, 'crash'); cars.push(a1, a2); } toast('🚧 ДТП попереду! Об’їдь із лівим поворотником (Q)', 'bad'); return true;
}
function spawnPol() {
  const r = roadAhead(95); if (!r) return false; const { ax, dir, idx, p } = r, off = (isAv(ax, idx) ? RA : RW) + .8;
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
  if (!EX && S.time > S.nextBrk && sp > 5 && onRoad(S.x, S.y)) S.nextBrk = spawnBreak() ? S.time + 130 + Math.random() * 70 : S.time + 4;
  if (S.time > S.nextPol && sp > 5 && onRoad(S.x, S.y) && !S.pol) S.nextPol = spawnPol() ? S.time + 150 + Math.random() * 60 : S.time + 4;
  if (S.pol) {
    const p = S.pol, dx = p.x - S.x, dy = p.y - S.y, f = dx * fx + dy * fy, d = Math.hypot(dx, dy);
    if (!p.done && d < 16 && sp < 1.5) { p.done = true; setTimeout(polCheck, 500); }
    else if (!p.done && f < -6 && sp > 3) { fine(30, 'Не виконав вимогу поліцейського!'); S.pol = null; }
    else if ((p.done && d > 40) || d > 300) S.pol = null;
  }
  for (const c of cars) if (c.cyc) { const dx = c.x - S.x, dy = c.y - S.y, f = dx * fx + dy * fy, r = dx * Math.cos(S.h) - dy * Math.sin(S.h); if (Math.abs(f) < 3 && Math.abs(r) < 1.6 && sp > 10 && can('cy', 3)) fine(10, 'Надто близько до велосипедиста чи самоката!'); }
  for (let k = 0; k < 14 && birds.length < 12; k++) { const i = Math.round(S.x / B) + (Math.random() * 3 | 0) - 1, sd = Math.random() < .5 ? 1 : -1, bx = i * B + sd * (RW + 3 + Math.random() * 4), by = S.y + (Math.random() - .5) * 120; if (isWater(Math.floor(bx / B), Math.floor(by / B))) continue; birds.push({ x: bx, y: by, z: .1, fl: false, vx: 0, vy: 0, vz: 0 }); }
  for (let i = birds.length - 1; i >= 0; i--) { const b = birds[i]; if (!b.fl && Math.hypot(b.x - S.x, b.y - S.y) < 11) { b.fl = true; b.vx = (Math.random() - .5) * 6; b.vy = (Math.random() - .5) * 6; b.vz = 3 + Math.random() * 3; } if (b.fl) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; } if (b.z > 14 || Math.hypot(b.x - S.x, b.y - S.y) > 150) birds.splice(i, 1); }
  const sk = segKind(S.x, S.y); S.inTun = sk === 'tunnel';
  if (sk === 'tunnel' && !S.lights && sp > 5) fine(5, 'У тунелі вмикай ближнє світло!', 'tl', 8);
  if (sk && sp < 1 && S.on) {                        /* вимушена зупинка (затор, ДТП, авто попереду, аварійка) — без штрафу */
    const hc = Math.cos(S.h), hsn = Math.sin(S.h);
    const forced = S.haz || cars.some(c => { const dx = c.x - S.x, dy = c.y - S.y, f = dx * fx + dy * fy, r = dx * hc - dy * hsn; return Math.hypot(dx, dy) < 9 || f > 0 && f < 30 && Math.abs(r) < 3.5; });
    if (forced) S.tStop = 0; else { S.tStop = (S.tStop || 0) + dt; if (S.tStop > 3 && can('stp', 8)) fine(5, 'Зупинка без потреби на мосту/в тунелі заборонена!'); }
  } else S.tStop = 0;
  if (sk !== S.k0 && sk) { toast(sk === 'tunnel' ? 'Тунель: фари, 40 км/год, без обгону й зупинок' : 'Міст: до 50 км/год. Перестроюватись і випереджати попутні можна, на зустрічну смугу — ні'); if (sk === 'tunnel') showQuiz('tunnel'); else if (AVV(Math.round(S.x / B)) && !S.bq) { S.bq = 1; showQuiz('bridge'); } } S.k0 = sk;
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
  const a = crossW(i, j, ax) + 3.75, aw = armW(i, j, ax) + 1.3, px = i * B - dx * a, py = j * B - dy * a, sd = Math.random() < .5 ? 1 : -1, r = Math.random(), kind = r < .2 ? 1 : r < .3 ? 2 : r < .4 ? 4 : 0;
  if (Math.hypot(px - S.x, py - S.y) > 130) return;
  peds.push({ x: px + rx * aw * sd, y: py + ry * aw * sd, tx: px - rx * aw * sd, ty: py - ry * aw * sd, k: kind, sp: [1.3, 1.9, .9, 3.5, 1][kind], col: ['#c0392b', '#2980b9', '#27ae60', '#f1c40f', '#8e44ad', '#ecf0f1'][Math.random() * 6 | 0], ph: Math.random() * 6, cw: true });
}
function jay(dog) {
  const i = Math.round(S.x / B), j = Math.round(S.y / B), dxz = Math.abs(S.x - i * B), dyz = Math.abs(S.y - j * B);
  const wv = rwV(i), wh = rwH(j); if (dxz < wv === dyz < wh) return;
  const f = 30 + Math.random() * 30, px = S.x + Math.sin(S.h) * f, py = S.y + Math.cos(S.h) * f, sd = Math.random() < .5 ? 1 : -1, kid = false;
  let p;
  if (dxz < wv) { const m = ((py % B) + B) % B; if (Math.min(m, B - m) < RA + 8) return; p = { x: i * B + sd * (wv + 1), y: py, tx: i * B - sd * (wv + 1), ty: py }; }
  else { const m = ((px % B) + B) % B; if (Math.min(m, B - m) < RA + 8) return; p = { x: px, y: j * B + sd * (wh + 1), tx: px, ty: j * B - sd * (wh + 1) }; }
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
    const hd = q * PI / 2, dx = Math.sin(hd), dy = Math.cos(hd), aw = armW(i, j, Math.abs(dx) > .5 ? 'h' : 'v') + 1.5, px = i * B - dx * (SL + 55) + Math.cos(hd) * aw, py = j * B - dy * (SL + 55) - Math.sin(hd) * aw;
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
/* ---------- v10: смуги, перестроювання, затори ---------- */
function laneFree(c, veh, tL) {
  const along = c.axis === 'v' ? c.y : c.x;
  for (const o of veh) {
    if (o === c || o.ped) continue; const ol = c.axis === 'v' ? o.x : o.y; if (Math.abs(ol - tL) > 2.6 && !(o.tL !== undefined && o.axis === c.axis && Math.abs(o.tL - tL) < 1)) continue;
    const f = ((c.axis === 'v' ? o.y : o.x) - along) * c.dir, ag = c.agg && !o.player, back = ag ? -5.5 : -9 - Math.max(0, (o.v || 0) - c.v) * 1.6, fwd = (ag ? 6.5 : 11) + Math.max(0, c.v - (o.v || 0)) * 1.3;
    if (f > back && f < fwd) return false;
  }
  return true;
}
function laneAI(c, dt, veh, lead, lf, rd) {
  const lat = c.axis === 'v' ? c.x : c.y, dist = c.axis === 'v' ? (c.nj * B - c.y) * c.dir : (c.ni * B - c.x) * c.dir, ds = dist - slOf(c.ni, c.nj, c.axis);
  if (c.ln === undefined) c.ln = Math.abs(lat - rd * B) > LDIV ? 1 : 0;
  if (c.tL === undefined && c.v > .3) {
    let want = c.ln;
    if (c.plan === 'r' && ds < 90) want = 1; else if (c.plan === 'l' && ds < 90) want = 0;
    else if (lead && !lead.ped && lf < 24 && (lead.v || 0) < (c.cv + 4) * .7) want = 1 - c.ln;       /* об'їзд повільного */
    else if (!c.agg && c.ln === 0 && !lead && Math.random() < dt * .06) want = 1;                     /* повертається праворуч */
    else if (c.agg && ds > 25 && Math.random() < dt * .55) want = 1 - c.ln;                            /* «шашки» */
    const solid = ds < 22 && ds > -3;
    if (c.plan !== 's' && want !== c.ln && (c.plan === 'r' ? 1 : 0) === want && (solid && !c.agg || ds < 5)) { c.plan = 's'; want = c.ln; }   /* не встиг зайняти потрібну смугу — їде прямо */
    if (want !== c.ln && (!solid || c.agg && Math.random() < dt * 1.5) && (c.lcT || 0) < S.time) {
      const tL = laneOf(c.axis, c.dir, rd, want);
      if (laneFree(c, veh, tL)) { c.tL = tL; c.tln = want; c.lcT = S.time + (c.agg ? 1.2 : 4); c.sig = c.agg && c.nosig ? null : (want ? 'R' : 'L'); if (c.agg && Math.hypot(c.x - S.x, c.y - S.y) < 25 && can('cut', 25)) toast('⚠ Лихач перестроюється без попередження — тримай дистанцію!', 'bad'); }
      else if (c.plan !== 's' && ds < 6) c.plan = 's';                                                 /* не встиг — їде прямо */
    }
  }
  if (c.tL !== undefined) {
    const d = c.tL - lat, rate = (c.agg ? 3.3 : 2.1) * Math.min(1, .35 + c.v / 6), mv = Math.sign(d) * Math.min(Math.abs(d), rate * dt);
    if (c.v > .2) { if (c.axis === 'v') c.x += mv; else c.y += mv; }
    const h0 = c.axis === 'v' ? (c.dir > 0 ? 0 : PI) : (c.dir > 0 ? PI / 2 : -PI / 2), rs = (c.axis === 'v' ? 1 : -1) * Math.sign(d) * c.dir;
    c.h = h0 + rs * Math.min(.28, Math.atan2(rate, Math.max(2.5, c.v)));
    if (Math.abs(d) < .02) { c.L = c.tL; c.ln = c.tln; c.tL = undefined; c.h = h0; c.sig = null; }
  }
}
const rushHour = () => { const u = tod(); return u > 40 && u < 90 || u > 195 && u < 235; };
function jamV(c) { const a = c.axis === 'v' ? c.y : c.x; return Math.max(0, 1.2 + 3.6 * Math.sin(S.time * .5 + a * .06 * c.dir)); }
function avLane() {
  const i = Math.round(S.x / B), j = Math.round(S.y / B), dx = S.x - i * B, dy = S.y - j * B;
  if (AVV(i) && Math.abs(dx) < RA && Math.abs(dy) > rwH(j) && Math.abs(Math.cos(S.h)) > .8) { const dir = Math.sign(Math.cos(S.h)), nj = dir > 0 ? (dy < 0 ? j : j + 1) : (dy > 0 ? j : j - 1); return { ax: 'v', idx: i, dir, lat: dx, side: Math.sign(dx) * dir, ln: Math.abs(dx) > LDIV ? 1 : 0, ahead: (nj * B - S.y) * dir, sl: slOf(i, nj, 'v') }; }
  if (AVH(j) && Math.abs(dy) < RA && Math.abs(dx) > rwV(i) && Math.abs(Math.sin(S.h)) > .8) { const dir = Math.sign(Math.sin(S.h)), ni = dir > 0 ? (dx < 0 ? i : i + 1) : (dx > 0 ? i : i - 1); return { ax: 'h', idx: j, dir, lat: dy, side: -Math.sign(dy) * dir, ln: Math.abs(dy) > LDIV ? 1 : 0, ahead: (ni * B - S.x) * dir, sl: slOf(ni, j, 'h') }; }
  return null;
}
function carCap() { if (EX) return 0; return S.jam ? 22 : 15; }   /* ліміт для звичайних вулиць; проспекти мають свій — avCap() */
/* ---------- v11: шалений рух на проспектах ---------- */
const isNight = () => tod() > SUNSET - 12;
function avList(maxLat) {
  const ci = Math.round(S.x / B), cj = Math.round(S.y / B), L = [];
  for (let d = -3; d <= 3; d++) {
    if (AVV(ci + d)) { const lat = Math.abs(S.x - (ci + d) * B); if (lat < maxLat) L.push({ ax: 'v', idx: ci + d, lat }); }
    if (AVH(cj + d)) { const lat = Math.abs(S.y - (cj + d) * B); if (lat < maxLat) L.push({ ax: 'h', idx: cj + d, lat }); }
  }
  return L;
}
function avCount() { let n = 0; for (const c of cars) if (c.mode === 'lane' && !c.cyc && isAv(c.axis, c.axis === 'v' ? c.ni : c.nj)) n++; return n; }
function avCap() {
  if (EX || !avList(210).length) return 0;
  let n = rushHour() ? 80 : isNight() ? 68 : 60;
  if (S.jam) n += 24;
  if (bridgeNear()) n += 16;
  return n;
}
/* найближчий великий міст-арка (проспект через річку) */
function bridgeNear() {
  const ci = Math.round(S.x / B); let best = null;
  for (let d = -3; d <= 3; d++) { const i = ci + d; if (!AVV(i)) continue; const dx = Math.abs(S.x - i * B), dy = Math.abs(S.y - (RJ + .5) * B); if (dx < 240 && dy < 240 && (!best || dx < best.dx)) best = { i, dx }; }
  return best;
}
function newAvCar(fill, br) {
  const AL = br ? [{ ax: 'v', idx: br.i, lat: 0 }] : avList(210); if (!AL.length) return;
  for (let t = 0; t < 12; t++) {
    const a = rnd_(AL), dir = Math.random() < .5 ? 1 : -1, along = a.ax === 'v' ? S.y : S.x;
    const p = br ? RJ * B + 31 + Math.random() * (B - 62) : along + (Math.random() < .5 ? -1 : 1) * ((fill ? 55 : 120) + Math.random() * (fill ? 250 : 190)), m = ((p % B) + B) % B;
    if (Math.min(m, B - m) < 30) continue;
    const ln = Math.random() < .5 ? 0 : 1, Lc = laneOf(a.ax, dir, a.idx, ln), x = a.ax === 'v' ? Lc : p, y = a.ax === 'v' ? p : Lc;
    const dd = Math.hypot(x - S.x, y - S.y); if (dd < (br ? 60 : 45)) continue;
    if (fill && dd < 110 && (x - S.x) * Math.sin(S.h) + (y - S.y) * Math.cos(S.h) > 0) continue;      /* не «з нічого» просто перед носом */
    if (cars.some(o => Math.hypot(o.x - x, o.y - y) < 10 || (Math.abs((a.ax === 'v' ? o.x : o.y) - Lc) < 2.4 && Math.abs((a.ax === 'v' ? o.y : o.x) - p) < (br ? 13 : 22)))) continue;
    const ty = TPICK[Math.random() * TPICK.length | 0], T = TY[ty], fastTy = isPass(ty);
    const agg = fastTy && Math.random() < (rushHour() ? .45 : isNight() ? .5 : .38);
    const cv = T.v + 1 + Math.random() * 3 + (agg ? 3 + Math.random() * 5.5 : 0);
    const nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
    cars.push({ ty, cyc: false, sbus: false, w: T.w, l: T.l, col: rnd_(COLS), cv, x, y, h: a.ax === 'v' ? (dir > 0 ? 0 : PI) : (dir > 0 ? PI / 2 : -PI / 2), v: cv + 2, axis: a.ax, dir, L: Lc, ni: a.ax === 'v' ? a.idx : nx, nj: a.ax === 'v' ? nx : a.idx, mode: 'lane', plan: pick(), go: false, wt: 0, ln, agg, nosig: agg ? Math.random() < .55 : Math.random() < .2 });
    return;
  }
}
const jamGap = r => (r ? 18 : 38) + Math.random() * (r ? 35 : 55);
function startJam(a, quiet_) {
  const both = Math.random() < .45;
  S.jam = { ax: a.ax, idx: a.idx, dir: a.dir, dirs: both ? [a.dir, -a.dir] : [a.dir], until: S.time + 60 + Math.random() * 55 };
  const along = a.ax === 'v' ? S.y : S.x;
  const crash = Math.random() < .4; let n = 0;
  for (const d2 of S.jam.dirs) {
    const hd = a.ax === 'v' ? (d2 > 0 ? 0 : PI) : (d2 > 0 ? PI / 2 : -PI / 2);
    for (const ln of [0, 1]) for (let f = d2 === a.dir ? -80 : 15; f < (d2 === a.dir ? 240 : 230); f += 6.6 + Math.random() * 2.2) {
      if (d2 === a.dir && Math.abs(f) < 9) continue; const pp = along + a.dir * f, m = ((pp % B) + B) % B; if (Math.min(m, B - m) < 24) continue;
      const L = laneOf(a.ax, d2, a.idx, ln), x = a.ax === 'v' ? L : pp, y = a.ax === 'v' ? pp : L;
      if (cars.some(o => Math.hypot(o.x - x, o.y - y) < 5.5) || cars.length > 130) continue;
      const ty = TPICK[Math.random() * TPICK.length | 0], c = mkCar(ty, x, y, hd, { col: rnd_(COLS), cv: TY[ty].v + Math.random() * 2, ln, plan: pick(), agg: Math.random() < .3, nosig: Math.random() < .3 }); c.v = 1; n++;
    }
  }
  if (crash) { const pp = along + a.dir * 250, L = laneOf(a.ax, a.dir, a.idx, 1), m = ((pp % B) + B) % B; if (Math.min(m, B - m) > 24) { const x = a.ax === 'v' ? L : pp, y = a.ax === 'v' ? pp : L; mkCar(0, x, y, (a.ax === 'v' ? (a.dir > 0 ? 0 : PI) : (a.dir > 0 ? PI / 2 : -PI / 2)) + .4, { cr: true, crt: 70, ln: 1 }); mkCar(2, a.ax === 'v' ? x : x + a.dir * 6, a.ax === 'v' ? y + a.dir * 6 : y, (a.ax === 'v' ? (a.dir > 0 ? 0 : PI) : (a.dir > 0 ? PI / 2 : -PI / 2)) - .5, { cr: true, crt: 70, ln: 1 }); } }
  if (!quiet_) { toast(crash ? '🚗🚗🚗 Затор: попереду ДТП у правій смузі! Тримай дистанцію' : both ? '🚗🚗🚗 Затор на проспекті в обидва боки! Тримай дистанцію, не «шашкуй»' : '🚗🚗🚗 Затор на проспекті! Тримай дистанцію, не «шашкуй»', 'bad'); S.jamN = (S.jamN || 0) + 1; if (S.jamN === 1 || Math.random() < .25) showQuiz('jam'); }
}
function jamStep(dt) {
  if (EX) return;
  const r = rushHour(); if (r !== S.rushOn) { S.rushOn = r; if (r && S.time > 5) toast('🚦 Година пік! На проспектах щільний рух і затори'); }
  if (S.jam && S.time > S.jam.until) { const a = avLane(); if (a && a.ax === S.jam.ax && a.idx === S.jam.idx) toast('🟢 Затор розсмоктався — рух відновлюється', 'ok'); S.jam = null; S.nextJam = S.time + jamGap(r); }
  if (S.jam) {
    const ax = S.jam.ax, idx = S.jam.idx;
    if (Math.abs((ax === 'v' ? S.x : S.y) - idx * B) > 300) S.jam = null;
    else if (Math.random() < dt * .7) { const c = rnd_(cars.filter(c => c.v < 1 && !c.cr && Math.hypot(c.x - S.x, c.y - S.y) < 70) || []); if (c) honk(c.x, c.y); }
  }
  if (!S.jam && S.time > (S.nextJam || 25)) { const a = avLane(); if (a && a.side > 0 && Math.abs(S.speed) > 10) startJam(a); else S.nextJam = S.time + 4; }
}
function startTurn(c) {
  const cx = c.ni * B, cy = c.nj * B, nh = c.plan === 's' ? c.h : c.h + (c.plan === 'r' ? PI / 2 : -PI / 2);
  const ax = Math.abs(Math.sin(nh)) > .5 ? 'h' : 'v', dir = ax === 'h' ? Math.sign(Math.sin(nh)) : Math.sign(Math.cos(nh));
  const off = c.cyc ? (ax === 'v' ? (dir > 0 ? 2.2 : -2.2) : (dir > 0 ? -2.2 : 2.2)) : 0;
  const ni2 = ax === 'v' ? c.ni : c.nj, av1 = isAv(c.axis, c.axis === 'v' ? c.ni : c.nj), ln2 = !isAv(ax, ni2) || c.cyc ? 1 : c.plan === 'r' ? 1 : c.plan === 'l' ? 0 : av1 && c.ln !== undefined ? c.ln : (Math.random() < .5 ? 0 : 1);
  const L2 = (c.amb ? ni2 * B : laneOf(ax, dir, ni2, ln2)) + off; c.tL = undefined; c.sig = null; c.nln = ln2;
  const P0 = [c.x, c.y], P2 = ax === 'v' ? [L2, cy + dir * rwH(c.nj)] : [cx + dir * rwV(c.ni), L2];
  let P1 = [(P0[0] + P2[0]) / 2, (P0[1] + P2[1]) / 2]; if (c.plan !== 's') P1 = c.axis === 'v' ? [c.x, L2] : [L2, c.y];
  const pts = [];
  if (rule(c.ni, c.nj, c.axis) === 'round' && !c.amb) {
    const an = p => Math.atan2(p[0] - cx, p[1] - cy), a0 = an(P0), a1 = an(P2), da = ((a0 - a1) % TAU + TAU) % TAU, n = Math.max(1, Math.ceil(da / .3));
    pts.push(P0); for (let k = 0; k <= n; k++) { const a = a0 - da * k / n; pts.push([cx + Math.sin(a) * 5.25, cy + Math.cos(a) * 5.25]); } pts.push(P2); c.rb = true;
  } else { for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]); } c.rb = false; }
  c.poly = pts; c.cum = [0]; for (let k = 1; k < pts.length; k++) c.cum.push(c.cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) + .001);
  c.s = 0; c.len = c.cum[c.cum.length - 1]; c.nax = ax; c.ndir = dir; c.nL = L2; c.nh = nh; c.mode = 'turn';
}
function aiStep(c, dt, veh) {
  if (c.twk) { towStep(c, dt, veh); return; }
  if (c.cr) { c.crt -= dt; if (c.kind) wreckStep(c, dt); else if (Math.random() < dt * 8) parts.push({ x: c.x, y: c.y, z: 1, vx: 0, vy: 0, vz: 1.3, l: 2, m: 2.5, s: false }); return; }
  const road = c.axis === 'v' ? c.ni : c.nj, onAv = c.mode === 'lane' && isAv(c.axis, road);
  let vt = c.cv + (onAv && !c.cyc && !c.jam && !c.sbus && !c.amb && !(c.panic !== undefined) ? 4 : 0) + (c.agg && !c.jam ? 3.5 : 0), stop = false, blockP = false;
  if (S.jam && c.mode === 'lane' && !c.amb && c.axis === S.jam.ax && road === S.jam.idx && S.jam.dirs.includes(c.dir)) vt = Math.min(vt, jamV(c));
  if (c.panic !== undefined) { if (c.panic > 0) c.panic -= dt; else if (c.stopFor > 0) { if (!c.warned) { c.warned = 1; toast('🛑 Авто попереду різко гальмує!', 'bad'); noise(.5, 1500, .14); } c.stopFor -= dt; c.v = Math.max(0, c.v - 7.5 * dt); c.brake = true; if (c.axis === 'v') c.y += c.dir * c.v * dt; else c.x += c.dir * c.v * dt; return; } else delete c.panic; } c.stk = c.v < .3 ? (c.stk || 0) + dt : 0;
  const fx = Math.sin(c.h), fy = Math.cos(c.h), rx = Math.cos(c.h), ry = -Math.sin(c.h);
  let lead = null, lf = 99; const gap = c.agg ? 1.6 : 3;
  for (const o of veh) { if (o === c) continue; const dx = o.x - c.x, dy = o.y - c.y, f = dx * fx + dy * fy, r = dx * rx + dy * ry; if (o.player && f > 0 && f < 12 && Math.abs(r) < 2.4) blockP = true; if (f > 0 && f < 35 + c.v * 1.3 && Math.abs(r) < 2.4) { const d = Math.max(0, f - (c.l + o.l) / 2 - gap); vt = Math.min(vt, d * .9, Math.sqrt(9 * d) + (o.v || 0) * .8); if (f < lf) { lf = f; lead = o; } } }
  if ((blockP || c.agg && lead && !lead.ped) && c.v < .3) { c.hk = (c.hk || 0) + dt; if (c.hk > (c.agg ? 1.4 : 3)) { c.hk = c.agg ? -2 - Math.random() * 3 : -4; honk(c.x, c.y); } } else c.hk = 0;
  if (onAv && !c.cyc && !c.amb && !c.sbus && !c.cr) laneAI(c, dt, veh, lead, lf, road);
  if (c.mode === 'lane') {
    const dist = c.axis === 'v' ? (c.nj * B - c.y) * c.dir : (c.ni * B - c.x) * c.dir, ds = dist - (slOf(c.ni, c.nj, c.axis) + c.l / 2 + .5), r = rule(c.ni, c.nj, c.axis);
    c.bl = c.sig || (c.plan !== 's' && ds < 45 && !c.nosig ? (c.plan === 'l' ? 'L' : 'R') : null);
    if (c.plan !== 's') vt = Math.min(vt, 8);
    if (c.sbus && dist > 45) { if (c.bt === undefined) c.bt = 12 + Math.random() * 20; c.bt -= dt; if (c.bt < 0 && !(c.stp > 0)) c.stp = 10; if (c.stp > 0) { vt = 0; if (c.v < .3) { c.stp -= dt; if (!c.kids) { c.kids = 1; for (let q = 0; q < 3; q++) { const sx = c.x + rx * 2.2 + (Math.random() - .5) * 3 * fx, sy = c.y + ry * 2.2 + (Math.random() - .5) * 3 * fy; peds.push({ x: sx, y: sy, tx: sx + rx * 9, ty: sy + ry * 9, k: 1, sp: 1.8, col: ['#ff5fa0', '#3fd0ff', '#ffd83f'][q], ph: q, cw: false }); } } } if (c.stp <= 0) { c.bt = 30 + Math.random() * 30; c.kids = 0; c.stp = 0; } } }
    if (c.axis === 'v' && !c.amb) { const sg = c.dir > 0 ? c.nj - 1 : c.nj; if (hs(c.ni, sg, 9) > .93) { const dd = (sg * B + 60 - c.y) * c.dir; if (dd > 0 && dd < 70 && xingClosed(c.ni, sg)) vt = Math.min(vt, Math.sqrt(2 * 3.5 * Math.max(0, dd - 9))); } }
    if (ds > -3 && !c.amb) {
      if (r === 'round' && ds < 30) { vt = Math.min(vt, 8); if (busy(c.ni, c.nj, c, false) && c.wt < 8) { stop = true; if (c.v < .5) c.wt += dt; } }
      if (r === 'equal' && ds < 25) { vt = Math.min(vt, 7); if (approachers(c.ni, c.nj, c, true) && c.wt < 5) { stop = true; if (c.v < .5) c.wt += dt; } }
      if (r === 'light' || r === 'reg') { const st = lightSt(c.ni, c.nj, c.axis); if (st === 'r' || (st === 'y' && !c.agg && ds > c.v * c.v / 8 + 2)) stop = true; }
      if ((r === 'stop' || r === 'yield') && !c.go) { stop = true; if (ds < 1 && c.v < .4) { c.wt += dt; if (c.wt > (r === 'stop' ? 1 : .2) && !busy(c.ni, c.nj, c, c.plan === 'l')) { c.go = true; c.wt = 0; } } }
      if (c.plan === 'l' && ds < 3 && !c.go && r !== 'stop' && r !== 'yield' && busy(c.ni, c.nj, c, true)) stop = true;
      if (stop) vt = Math.min(vt, ds <= .3 ? 0 : Math.sqrt(2 * 3.5 * ds));
    }
    c.v += Math.max(-(vt < c.v - 4 ? 9 : 6) * dt, Math.min((c.agg ? 3 : 2.2) * dt, vt - c.v)); c.brake = vt < c.v - .3 || stop && c.v < 2;
    if (c.axis === 'v') c.y += c.dir * c.v * dt; else c.x += c.dir * c.v * dt;
    if (dist <= crossW(c.ni, c.nj, c.axis)) startTurn(c);
  } else {
    if (c.plan === 's') c.bl = null; vt = Math.min(vt, c.rb ? 6 : c.plan === 's' ? c.cv + (isAv(c.nax, c.nax === 'v' ? c.ni : c.nj) ? 4 : 0) : 6.5); c.v += Math.max(-6 * dt, Math.min(2.2 * dt, vt - c.v)); c.brake = false;
    c.s = Math.min(c.len, c.s + c.v * dt); let k = 1; while (k < c.cum.length - 1 && c.cum[k] < c.s) k++;
    const A = c.poly[k - 1], Bp = c.poly[k], f = (c.s - c.cum[k - 1]) / (c.cum[k] - c.cum[k - 1]);
    c.x = A[0] + (Bp[0] - A[0]) * f; c.y = A[1] + (Bp[1] - A[1]) * f; c.h = Math.atan2(Bp[0] - A[0], Bp[1] - A[1]);
    if (c.s >= c.len) { const ci = c.ni, cj = c.nj; c.mode = 'lane'; c.axis = c.nax; c.dir = c.ndir; c.L = c.nL; c.h = c.nh; c.ln = c.nln; c.ni = c.axis === 'v' ? ci : ci + c.dir; c.nj = c.axis === 'v' ? cj + c.dir : cj; c.plan = c.amb ? 's' : pick(); c.go = false; c.wt = 0; }
  }
}

/* ---------- фізика гравця ---------- */
function update(dt) {
  S.wet = raining() && S.season !== 2 ? Math.min(1, (S.wet || 0) + dt / 7) : Math.max(0, (S.wet || 0) - dt / 75);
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
  if (S.sL) S.lastL = S.time; if (S.sR) S.lastR = S.time;
  wallHit();
  // ШІ
  let nav = avCount(); const acap = avCap();
  for (let n = 0, cap = carCap(); n < 8 && cars.length - nav < cap; n++) newCar(cars.length < 12 && !S.started);
  for (let n = 0; n < 6 && nav < acap; n++, nav++) newAvCar(nav < acap * .4);
  const bn = EX ? null : bridgeNear();                 /* на мосту завжди щільний рух */
  if (bn) { let cnt = 0; for (const c of cars) if (c.mode === 'lane' && c.axis === 'v' && Math.abs(c.x - bn.i * B) < 12 && c.y > RJ * B + 20 && c.y < (RJ + 1) * B - 20) cnt++; for (let n = 0, want = rushHour() ? 26 : 18; n < 3 && cnt < want; n++, cnt++) newAvCar(false, bn); }
  jamStep(dt);
  S.started = true;
  buildStatics();
  const veh = cars.concat([PL()], peds.filter(p => !p.hit).map(p => ({ x: p.x, y: p.y, l: .8, w: .6, ped: 1 })), STAT.filter(o => o.ob), TP);
  for (let i = cars.length - 1; i >= 0; i--) { const c = cars[i]; aiStep(c, dt, veh); const dd_ = Math.hypot(c.x - S.x, c.y - S.y); if (c.crt < 0 || (dd_ > 340 && !c.ld) || (c.stk > 25 && dd_ > 60)) { if (c.twk && c.wr) c.wr.crt = -1; c.gone = true; cars.splice(i, 1); } }
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) { const a2 = cars[i], b2 = cars[j]; if (!a2.amb && !b2.amb && (!a2.cr || !b2.cr) && !a2.twk && !b2.twk && !a2.zo && !b2.zo && hit(a2, b2)) { crashCar(a2); crashCar(b2); burst((a2.x + b2.x) / 2, (a2.y + b2.y) / 2, 22); thud(); } }
  const me = PL(), fx = Math.sin(S.h), fy = Math.cos(S.h), rx = Math.cos(S.h), ry = -Math.sin(S.h), avNow = !!avLane();
  for (const c of cars) {
    if (!c.zo && hit(me, c) && can('crash', 1.2)) {
      const ex = c.x - S.x, ey = c.y - S.y; crashCar(c); burst((c.x + S.x) / 2, (c.y + S.y) / 2, 30); S.shake = 1; S.flash = 1; thud();
      S.speed = -S.speed * .3; S.x -= Math.sign(ex) * .8; S.y -= Math.sign(ey) * .8; fine(15, 'ДТП! Зіткнення з авто!'); hurt(12 + sp * .3); if (c.cyc) fine(30, TY[c.ty].sco ? 'Збито самокатника!' : 'Збито велосипедиста!');
    }
    const dx = c.x - S.x, dy = c.y - S.y, f = dx * fx + dy * fy, r = dx * rx + dy * ry;
    if (!c.amb && !avNow && c.pf > 0 && f <= 0 && Math.abs(angd(c.h, S.h)) < .6 && r > 2.5 && r < 7 && S.time - S.lastL < 9 && sp > 5 && can('ovt', 10)) { S.score += 5; $('score').textContent = 'Бали: ' + S.score; toast('Обгін виконано правильно! +5', 'ok'); showQuiz('over'); }
    if (c.amb) {
      if (f < 0 && f > -30) S.ambSp = Math.max(S.ambSp, sp);
      if (c.pf < 0 && f >= 0 && Math.abs(angd(c.h, S.h)) < .6) { if (S.ambSp > 30) fine(15, 'Не поступився швидкій допомозі!'); else { S.score += 10; $('score').textContent = 'Бали: ' + S.score; toast('Дякуємо, що дали дорогу! +10', 'ok'); showQuiz('amb'); } S.ambSp = 0; }
    }
    c.pf = f;
  }
  wheelFx(dt); stepParts(dt);
  rules(dt, sp); extra(dt, sp); extra2(dt, sp); upd5(dt, sp);
  if (S.sL || S.sR || S.haz) { if (S.blink < dt && AC) { } }
}
function avRules(dt, sp, inZ) {
  const a = inZ ? null : avLane();
  if (!a) { S.avLn = undefined; S.avSide = undefined; if (inZ || !onRoad(S.x, S.y)) S.avT = S.time; return; }
  if (!done.av) { done.av = 1; toast('🛣 Проспект: по 2 смуги в кожен бік, до 60 км/год. Тримайся правої смуги, ліва — для обгону й лівого повороту'); setTimeout(() => showQuiz('avenue', true), 2500); }
  const sg = Math.sign(a.lat) || 1;
  if (S.avSide !== undefined && sg !== S.avSide && sp > 2 && a.ahead > a.sl - 1) { fine(10, 'Перетин подвійної суцільної лінії (розмітка 1.3)!', 'dbl', 6); showQuiz('solid'); }
  S.avSide = sg;
  if (a.side > 0) {
    if (S.avLn !== undefined && a.ln !== S.avLn && S.time - S.avT > 2.5 && sp > 3) {
      const sig = S.time - S.lastL < 4 || S.time - S.lastR < 4 || S.sL || S.sR;
      if (a.ahead > a.sl - 2 && a.ahead < a.sl + 21) fine(5, 'Перестроювання через суцільну лінію перед перехрестям!', 'pl2', 5);
      else if (!sig) fine(3, 'Перестроювання без поворотника!', 'pl', 6);
    }
    S.avLn = a.ln;
    if (S.chk && S.time > S.chk) { if (a.ln === 0) fine(3, 'Після повороту праворуч треба їхати якомога ближче до правого краю!', 'rch', 10); S.chk = 0; }
  }
  if (S.chk && S.time > S.chk + 3) S.chk = 0;
}
function rules(dt, sp) {
  const i = Math.round(S.x / B), j = Math.round(S.y / B), cx = i * B, cy = j * B, dxz = Math.abs(S.x - cx), dyz = Math.abs(S.y - cy);
  const inZ = dxz < rwV(i) && dyz < rwH(j), dc = Math.hypot(S.x - cx, S.y - cy);
  if (!inZ && dc < 32) S.minSp = Math.min(S.minSp, sp);
  if (inZ && !S.inZ) {
    const ax = Math.abs(S.py - cy) > Math.abs(S.px - cx) ? 'v' : 'h', rl = rule(i, j, ax);
    const eav = ax === 'v' ? AVV(i) : AVH(j), elat = ax === 'v' ? Math.abs(S.px - cx) : Math.abs(S.py - cy);
    S.ent = { i, j, h: S.h, sL: S.sL || S.time - S.lastL < 3, sR: S.sR || S.time - S.lastR < 3, rl, av: eav, ln: elat > LDIV ? 'out' : 'in' };
    if ((rl === 'light' || rl === 'reg') && lightSt(i, j, ax) === 'r' && sp > 5) fine(10, 'Проїзд на заборонений сигнал!');
    if (rl === 'round' && busy(i, j, PL(), false) && sp > 6) fine(10, 'Не дав дорогу на колі!');
    if (rl === 'equal' && approachers(i, j, PL(), true)) fine(10, 'Не дав дорогу транспорту справа!');
    if ((rl === 'stop' || rl === 'yield') && approachers(i, j, PL(), false)) fine(10, 'Не дав дорогу на головній дорозі!', 'pr', 3);
    if (rl === 'stop' && S.minSp > 2) fine(10, 'Не зупинився перед знаком «Стоп»!');
  }
  if (!inZ && S.inZ && S.ent) {
    const dl = angd(S.h, S.ent.h);
    if (Math.abs(dl) > .7) { if (!(dl > 0 ? S.ent.sR : S.ent.sL)) fine(5, 'Поворот без поворотника!'); S.sL = S.sR = false; }
    if (S.ent.av && Math.abs(dl) > .7 && Math.abs(dl) < 2.4) { if (dl > 0 && S.ent.ln === 'in') { fine(5, 'Поворот праворуч не з крайньої правої смуги!'); showQuiz('lane'); } else if (dl < 0 && S.ent.ln === 'out') { fine(5, 'Поворот ліворуч не з крайньої лівої смуги!'); showQuiz('lane'); } }
    if (dl > .7 && dl < 2.4 && (Math.abs(Math.cos(S.h)) > .7 ? AVV(i) : AVH(j))) S.chk = S.time + 2.2;
    S.avT = S.time;
    showQuiz(Math.abs(dl) > 2.4 ? 'uturn' : dl < -.7 ? 'left' : S.ent.rl);
    S.minSp = 99; S.ent = null;
  }
  S.inZ = inZ;
  if (!inZ && sp > 3) {
    let wrong = false;
    if (dxz < rwV(i)) { if (Math.abs(Math.cos(S.h)) > .7) wrong = (S.x - cx) * Math.sign(Math.cos(S.h)) < -.2; }
    else if (dyz < rwH(j)) { if (Math.abs(Math.sin(S.h)) > .7) wrong = (S.y - cy) * -Math.sign(Math.sin(S.h)) < -.2; }
    if (wrong && (!(S.sL || S.time - S.lastL < 6) || segKind(S.x, S.y))) { S.tLane += dt; if (S.tLane > 1.5) fine(5, 'Рух по зустрічній смузі!', 'ln', 6); } else S.tLane = 0;
  }
  avRules(dt, sp, inZ);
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
const STRIDE = 11;
let PSF = .8, GSF = .8, SUNW = [0, 0, 1], CASTONLY = false, CASTING = false, SUNSIDE = [1, 0];
const solidNo_ = new Map(), cast_ = new Map();
function mkProg(vs, fs, attrs) {
  const sh = (type, src) => { const s = GL.createShader(type); GL.shaderSource(s, src); GL.compileShader(s); if (!GL.getShaderParameter(s, GL.COMPILE_STATUS)) throw new Error(GL.getShaderInfoLog(s)); return s; };
  const pr = GL.createProgram(); GL.attachShader(pr, sh(GL.VERTEX_SHADER, vs)); GL.attachShader(pr, sh(GL.FRAGMENT_SHADER, fs));
  attrs.forEach((a, n) => GL.bindAttribLocation(pr, n, a)); GL.linkProgram(pr);
  if (!GL.getProgramParameter(pr, GL.LINK_STATUS)) throw new Error(GL.getProgramInfoLog(pr));
  return pr;
}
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
  PRG = mkProg(`attribute vec3 p;attribute vec2 t;attribute vec4 c;attribute float lit;attribute float sf;
uniform vec4 k;uniform vec3 lr,lu,ld,org;uniform vec2 rd;varying vec2 vt;varying vec4 vc;varying float vf;varying float vl;varying float vs;varying vec3 vsh;
void main(){float n=0.15,fr=900.0,f=p.z;gl_Position=vec4(p.x*k.x,p.y*k.y+f*k.z,f*(fr+n)/(fr-n)-2.0*fr*n/(fr-n),f);vt=t;vc=c;vf=f;vl=lit;
float off=sf>1.5?2.4:0.0;vs=sf>1.5?0.62:sf;
vsh=vec3((dot(p,lr)-org.x)/rd.x*0.5+0.5,(dot(p,lu)-org.y)/rd.x*0.5+0.5,-(dot(p,ld)+0.26+off-org.z)/rd.y*0.5+0.5);}`, `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D s,sm;uniform vec3 fog,amb,sunc;uniform float fd,dark,cut,add,headl,shOn,texel;
varying vec2 vt;varying vec4 vc;varying float vf;varying float vl;varying float vs;varying vec3 vsh;
float tap(vec2 o){vec3 e=texture2D(sm,vsh.xy+o*texel).rgb;return step(vsh.z,dot(e,vec3(1.0,1.0/255.0,1.0/65025.0)));}
void main(){vec4 q=texture2D(s,vt)*vc;if(q.a<cut)discard;float m=clamp(vf/fd,0.0,1.0);m=pow(m,1.4);
if(add>0.5){gl_FragColor=vec4(q.rgb,q.a*(1.0-m*0.8));return;}
float sh=1.0;
if(shOn>0.5&&vs>0.001){vec2 e=abs(vsh.xy-0.5)*2.0;float edge=max(e.x,e.y);
if(edge<1.0){sh=(tap(vec2(-0.7,-0.3))+tap(vec2(0.3,-0.7))+tap(vec2(0.7,0.3))+tap(vec2(-0.3,0.7))+tap(vec2(0.0)))*0.2;sh=mix(sh,1.0,smoothstep(0.82,1.0,edge));}}
vec3 light=amb+sunc*vs*sh;
vec3 col=q.rgb*mix(light,vec3(1.0),clamp(vl,0.0,1.0));
float d=dark*(1.0-vl)*(1.0-headl*clamp(1.0-vf/45.0,0.0,1.0)*0.75);col=mix(col,vec3(0.02,0.03,0.10),d);
gl_FragColor=vec4(mix(col,fog,m*(1.0-vl*0.5)),q.a);}`, ['p', 't', 'c', 'lit', 'sf']);
  GL.useProgram(PRG);
  for (const n of ['p', 't', 'c', 'lit', 'sf']) { A[n] = GL.getAttribLocation(PRG, n); GL.enableVertexAttribArray(A[n]); }
  for (const n of ['k', 'fog', 'fd', 'dark', 'cut', 'add', 'headl', 'amb', 'sunc', 'shOn', 'texel', 'lr', 'lu', 'ld', 'org', 'rd', 's', 'sm']) U[n] = GL.getUniformLocation(PRG, n);
  GL.uniform1i(U.s, 0); GL.uniform1i(U.sm, 1);
  shadowInit(); GL.useProgram(PRG);
  VBO = GL.createBuffer();
  const w = document.createElement('canvas'); w.width = w.height = 4; const wx = w.getContext('2d'); wx.fillStyle = '#fff'; wx.fillRect(0, 0, 4, 4); WHITE = mkTex(w);
  GLOWT = tex('glow', 64, 64, () => { const gr = X.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = gr; X.fillRect(0, 0, 64, 64); });
}
/* вершина у координатах камери: праворуч, вгору, вперед */
function vtx(arr, p, u, v, c, a, lit) { arr.room(11); const f = arr.a, n = arr.n, dx = p[0] - CX, dy = p[1] - CY; f[n] = dx * COS - dy * SIN; f[n + 1] = p[2] - CZ; f[n + 2] = dx * SIN + dy * COS; f[n + 3] = u; f[n + 4] = v; f[n + 5] = c[0] / 255; f[n + 6] = c[1] / 255; f[n + 7] = c[2] / 255; f[n + 8] = a; f[n + 9] = lit; f[n + 10] = PSF; arr.n = n + 11; }
function bucket(m, key) { let a = m.get(key); if (!a) m.set(key, a = newBuf()); return a; }
const FULL = [[0, 1], [1, 1], [1, 0], [0, 0]];
/* наскільки грань повернута до сонця (0 — у тіні) */
function faceSun(P) {
  const a = P[0], b = P[1]; let nx = 0, ny = 0, nz = 0, L = 0;
  for (let k = 2; k < P.length && L < 1e-6; k++) { const c = P[k], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; nx = uy * vz - uz * vy; ny = uz * vx - ux * vz; nz = ux * vy - uy * vx; L = Math.hypot(nx, ny, nz); }
  if (L < 1e-9) return .7;
  if (nx * (CX - a[0]) + ny * (CY - a[1]) + nz * (CZ - a[2]) < 0) L = -L;
  const d = (nx * SUNW[0] + ny * SUNW[1] + nz * SUNW[2]) / L;
  return d > 0 ? Math.min(1, d * 3.2) * (.5 + .5 * d) : 0;
}
/* опуклий багатокутник; o: {tex, uv, a, lit, add} */
function poly(P, rgb, o) {
  o = o || {}; const t = o.tex || WHITE, al = o.a === undefined ? 1 : o.a; let arr;
  PSF = o.bb ? 2 : faceSun(P);
  if (o.add) { arr = newBuf(); glow_.push({ t, arr }); } else if (CASTONLY) arr = bucket(cast_, t); else if (al < 1) { arr = newBuf(); const m = P[0], d = Math.hypot(m[0] - CX, m[1] - CY); glass_.push({ t, arr, d }); } else arr = bucket(o.bb ? solidNo_ : solid_, t);
  for (let i = 1; i < P.length - 1; i++) for (const k of [0, i, i + 1]) vtx(arr, P[k], o.uv ? o.uv[k][0] : 0, o.uv ? o.uv[k][1] : 0, rgb, al, o.lit || 0);
}
const hex = {}; function col(c) { if (typeof c !== 'string') return c; let v = hex[c]; if (v) return v; if (c[0] === '#') { let s = c.slice(1); if (s.length === 3) s = s.replace(/./g, '$&$&'); v = [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16), 1]; } else { const n = c.match(/[\d.]+/g).map(Number); v = [n[0], n[1], n[2], n.length > 3 ? n[3] : 1]; } return hex[c] = v; }
/* земля та розмітка: малюються шарами (за висотою), тому не мерехтять */
function flat(P, c, o) {
  const z = P[0][2], q = col(c);
  if (z > .2) return poly(P, q, Object.assign({ a: q[3] === undefined ? 1 : q[3] }, o));
  const arr = bucket(ground_, Math.round(z * 1000)), al = q[3] === undefined ? 1 : q[3];
  PSF = GSF;
  for (let i = 1; i < P.length - 1; i++) for (const k of [0, i, i + 1]) vtx(arr, P[k], 0, 0, q, al, 0);
}
TY.push({ w: 2.3, l: 7.2, b: 1.1, t: 0, v: 12, twk: 1 });   /* 22 евакуатор з краном */
const rect = (x0, y0, x1, y1, c, z = 0) => flat([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], c);
const mul = (c, s) => [c[0] * s, c[1] * s, c[2] * s];
/* коробка: 4 стіни і дах */
function box(cx, cy, yw, w, l, z0, z1, rgb, o) {
  z0 += ZO; z1 += ZO;
  if (typeof o !== 'object' || !o) o = {};
  const s = Math.sin(yw), c = Math.cos(yw), hw = w / 2, hl = l / 2;
  const C = (a, b) => [cx + c * a * hw + s * b * hl, cy - s * a * hw + c * b * hl];
  const Q = [C(-1, 1), C(1, 1), C(1, -1), C(-1, -1)], N = [[s, c], [c, -s], [-s, -c], [-c, s]];
  for (let n = 0; n < 4; n++) {
    const a = Q[n], b = Q[(n + 1) % 4], sh = .9 + .1 * (N[n][0] * .5 + N[n][1] * .8);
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
  const hx = COS * w / 2, hy = -SIN * w / 2, add = o && o.add, al = o && o.a !== undefined ? o.a : 1;
  poly([[wx - hx, wy - hy, z], [wx + hx, wy + hy, z], [wx + hx, wy + hy, z + h], [wx - hx, wy - hy, z + h]], [255, 255, 255], Object.assign({ tex: t, uv: FULL, bb: add ? 0 : 1 }, o));
  if (!add && al >= 1 && CASTING && Math.abs(wx - CX) < 75 && Math.abs(wy - CY) < 75) {
    const sx = SUNSIDE[0] * w / 2, sy = SUNSIDE[1] * w / 2, was = CASTONLY; CASTONLY = true;
    poly([[wx - sx, wy - sy, z], [wx + sx, wy + sy, z], [wx + sx, wy + sy, z + h], [wx - sx, wy - sy, z + h]], [255, 255, 255], { tex: t, uv: FULL }); CASTONLY = was;
  }
}
function bill(wx, wy, wz, key, w, h, k, draw, o) {
  if ((wx - CX) * SIN + (wy - CY) * COS < -16) return;
  sprite(wx, wy, wz, w, h, tex(key, Math.ceil(w * k), Math.ceil(h * k), (pw, ph) => draw(pw / 2, ph - 2, k)), o);
}
function lamp3(x, y, z, r, rgb, a = .8) { sprite(x, y, z - r, r * 2, r * 2, GLOWT, { add: 1, a: 1 }); const q_ = glow_[glow_.length - 1].arr, g_ = q_.a; for (let i = 0; i < q_.n; i += 11) { g_[i + 5] = rgb[0] / 255; g_[i + 6] = rgb[1] / 255; g_[i + 7] = rgb[2] / 255; g_[i + 8] = a; } }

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
  else if (t === 'lanes') { X.fillStyle = '#1b5fd0'; X.fillRect(x - r * 1.15, cy - r * 1.3, r * 2.3, r * 2.6); X.strokeStyle = '#fff'; X.lineWidth = r * .16; X.lineCap = 'round'; for (const e of [-1, 1]) { const bx = x + e * r * .5; X.beginPath(); X.moveTo(bx, cy + r * 1.05); X.lineTo(bx, cy - r * .7); X.moveTo(bx - r * .28, cy - r * .42); X.lineTo(bx, cy - r * .8); X.lineTo(bx + r * .28, cy - r * .42); X.moveTo(bx, cy + r * .1); X.lineTo(bx + e * r * .45, cy - r * .3); X.stroke(); } }
  else if (t === 'yd' || t === 'yds') { X.fillStyle = '#d00'; X.beginPath(); X.moveTo(x - r * 1.1, cy - r * .85); X.lineTo(x + r * 1.1, cy - r * .85); X.lineTo(x, cy + r); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.moveTo(x - r * .6, cy - r * .5); X.lineTo(x + r * .6, cy - r * .5); X.lineTo(x, cy + r * .5); X.fill(); X.fillStyle = '#fff'; X.fillRect(x - r * .95, cy + r * 1.15, r * 1.9, r * .8); X.strokeStyle = '#000'; X.lineWidth = r * .06; X.strokeRect(x - r * .95, cy + r * 1.15, r * 1.9, r * .8); fitTxt(t === 'yds' ? 'STOP 150 м' : '150 м', x, cy + r * 1.57, r * .5, '#000', r * 1.75); }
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
/* ---------- v12: кузови різних моделей ---------- */
function carBody(c, T, col, s, co, mini) {
  const m = T.m, w = c.w, l = c.l, b = T.b, t = T.t, sd = ((c.col[0] * 7 + c.col[1] * 13 + c.col[2] * 3 + c.ty * 5) | 0) & 255;
  const lo = m === 'suv' ? .48 : m === 'sp' ? .27 : .35;
  const dr = m ? ({ ex: .1, sp: .06, cl: .08, hb: .04, wg: .04 }[m] || 0) : (c.ty === 0 || c.ty === 6 || c.ty === 7 ? .1 : c.ty === 1 ? .05 : 0);
  const near = !mini && Math.abs(c.x - CX) + Math.abs(c.y - CY) < 55;
  const bx = (d, lat, ww, ll, z0, z1, rgb) => box(c.x + s * d + co * lat, c.y + co * d - s * lat, c.h, ww, ll, z0, z1, rgb);
  const glass = [70, 100, 130], dark = [26, 26, 30], silver = [172, 174, 180];
  const roofC = T.taxi || T.police || !t ? col : sd % 7 === 0 ? [28, 28, 32] : sd % 7 === 1 ? [232, 232, 232] : col;
  if (m === 'pk') {                                    /* кабіна + кузов-платформа */
    const fl = l * .58, bl = l - fl;
    bx(l / 2 - fl / 2, 0, w, fl, lo, b, col);
    bx(-l / 2 + bl / 2, 0, w * .92, bl, lo, b - .5, [38, 38, 42]);
    for (const e of [-1, 1]) bx(-l / 2 + bl / 2, e * (w / 2 - .05), .1, bl, lo, b - .02, col);
    bx(-l / 2 + .05, 0, w, .1, lo, b - .02, col);
  } else {
    bx(0, 0, w, l, lo, t ? b - dr : b, col);
    if (t && dr) bx(l * ((T.a + T.c) / 2 - .5), 0, w, l * (T.c - T.a + .1), b - dr, b, col);
  }
  const len = t ? l * (T.c - T.a) : 0, d0 = t ? l * ((T.a + T.c) / 2 - .5) : 0;
  if (t) {                                             /* скло + дах трохи коротший → «скошене» лобове */
    bx(d0, 0, w * .9, len, b, t, glass);
    bx(d0, 0, w * .92, len * .78, t - .07, t, roofC);
    if (near && (m === 'suv' || m === 'wg' || m === 'mv')) for (const e of [-1, 1]) bx(d0, e * w * .38, .05, len * .8, t, t + .06, dark);
    if (near) for (const e of [-1, 1]) bx(l * (T.c - .5) - .15, e * (w / 2 + .1), .16, .12, b, b + .15, col);   /* дзеркала */
  }
  if (m === 'sp') { bx(-l / 2 + .22, 0, w * .96, .34, b + .2, b + .27, dark); for (const e of [-1, 1]) bx(-l / 2 + .22, e * w * .3, .06, .1, b - dr, b + .2, dark); }
  if (m === 'mini') {
    for (const e of [-1, 1]) bx(-.2, e * (w / 2 + .012), .03, l * .62, 1.3, 2, [58, 82, 108]);
    bx(l / 2 + .01, 0, w * .9, .04, 1.25, 2.1, glass); bx(-l / 2 - .01, 0, w * .8, .04, 1.4, 2, glass);
  }
  if (m === 'van') bx(l / 2 + .01, 0, w * .88, .04, 1.2, 1.95, glass);
  if (!(t === 0 && l > 7)) { bx(l / 2 - .02, 0, w * .98, .26, .3, .52, dark); bx(-l / 2 + .02, 0, w * .98, .26, .3, .52, dark); }   /* бампери */
  if (near) {
    for (const sx of [-1, 1]) for (const sy of [-.62, .62]) bx(sy * l * .5, sx * (w * .5 + .13), .05, .42, .1, .5, silver);   /* диски */
    if (!(t === 0 && l > 7)) { bx(l / 2 + .005, 0, w * .34, .03, .55, .75, dark); bx(l / 2 + .13, 0, .5, .02, .36, .5, [236, 236, 228]); bx(-l / 2 - .13, 0, .5, .02, .38, .52, [236, 236, 228]); }   /* решітка і номери */
  }
}
function carItems(c, mini) {
  if (c.twk) { towItems(c, mini); return; }
  ZO = c.zo || 0; carItems0(c, mini); if (c.kind && !mini) wreckExtras(c); ZO = 0;
}
function carItems0(c, mini) {
  const T = TY[c.ty], s = Math.sin(c.h), co = Math.cos(c.h);
  let col = c.col; if (T.sbus) col = [245, 200, 20]; if (T.taxi) col = [235, 200, 30]; if (T.police) col = [235, 235, 240]; if (T.amb) col = [245, 245, 245];
  if (!mini && !CASTONLY && Math.abs(c.x - CX) + Math.abs(c.y - CY) < 110 && !ZO) { blob(c.x, c.y, c.h, c.w * 1.34, c.l * 1.14, .17); blob(c.x, c.y, c.h, c.w * 1.06, c.l * .99, .26); }
  if (!mini) for (const sx of [-1, 1]) for (const sy of [-.62, .62]) box(c.x + co * sx * c.w * .5 + s * sy * c.l * .5, c.y - s * sx * c.w * .5 + co * sy * c.l * .5, c.h, .28, .75, 0, .6, [12, 12, 14]);
  box(c.x, c.y, c.h, c.w * .8, c.l * .9, .15, .45, [20, 20, 22]);
  carBody(c, T, col, s, co, mini);
  if (c.dn && c.dmg > 20 && !mini) dentsDraw(c, T, col, s, co);
  if (!mini && (T.police || T.taxi)) for (const e of [-1, 1]) box(c.x + co * e * (c.w / 2 + .012), c.y - s * e * (c.w / 2 + .012), c.h, .03, c.l * .72, .52, .78, T.police ? [30, 70, 200] : [20, 20, 20]);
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
    if (!mini && !ZO && (nightV > .2 || foggy())) lamp3(px + s * sy * .15, py + co * sy * .15, .65, front ? .9 : c.brake ? .8 : .45, front ? [255, 245, 200] : [255, 40, 40], .75);
  };
  const brkL = sx => { const px = c.x + s * c.l / 2 + co * sx * c.w * .38, py = c.y + co * c.l / 2 - s * sx * c.w * .38; box(px, py, c.h, .35, .12, .5, .75, [28, 26, 28]); box(px, py, c.h, .14, .14, .55, .7, [165, 170, 175]); };
  if (c.dmg > 40) brkL(-1); else lc(-1, 1, true); if (c.dmg > 70) brkL(1); else lc(1, 1, true); lc(-1, -1, false); lc(1, -1, false);
  if (c.dmg > 20) box(c.x + s * c.l * .46, c.y + co * c.l * .46, c.h, c.w * .6, .5, .5, T.b + .03, [35, 35, 40]);
  if ((c.bl || c.hz) && !T.cyc && (S.time * 2.2 | 0) % 2) { for (const sx of c.hz ? [-1, 1] : [c.bl === 'R' ? 1 : -1]) for (const sy of [1, -1]) { const px = c.x + s * c.l / 2 * sy * .98 + co * sx * c.w * .47, py = c.y + co * c.l / 2 * sy * .98 - s * sx * c.w * .47; box(px, py, c.h, .22, .16, .5, .72, [255, 160, 20]); if (!mini && !ZO && nightV > .2) lamp3(px, py, .62, .45, [255, 150, 20], .7); } }
}

/* ---------- спрайти ---------- */
const signB = (t, x, y) => bill(x, y, 0, 's_' + t, 1.4, 3.2, 80, (a, b, k) => sign(t, a, b, k));
function lightB3(st, x, y) {
  bill(x, y, 0, 'tl_' + st, .8, 4.3, 64, (a, b, k) => lightB(st, a, b, k), { lit: .8 });
  if (nightV > .3 && st) lamp3(x, y, st === 'r' ? 3.9 : st === 'y' ? 3.4 : 2.9, .9, st === 'r' ? [255, 40, 40] : st === 'y' ? [255, 210, 0] : [40, 255, 80]);
}
const regB3 = (st, x, y) => bill(x, y, 0, 'rg_' + st, 2.2, 2.5, 64, (a, b, k) => regB(st, a, b, k));
function pedB3(p, x, y, z = 0) {
  if (z < .1 && Math.abs(x - CX) + Math.abs(y - CY) < 55) blob(x, y, 0, p.k === 3 ? .7 : .62, p.k === 3 ? .9 : .62, .26);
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
    const seen = (CX - (a[0] + b[0]) / 2) * n[0] + (CY - (a[1] + b[1]) / 2) * n[1] > 0;
    if (!seen && far) continue;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), P = [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], U_ = Math.round(len / 3) / 4, V = Math.round((z1 - z0) / 3) / 4, uv = [[0, V], [U_, V], [U_, 0], [0, 0]];
    poly(P, mul(rgb, .92 + .08 * (n[0] * .5 + n[1] * .8)), { tex: facade(style), uv });
    if (nightV > .25 && !far && seen) poly(P.map(p => [p[0] + n[0] * .04, p[1] + n[1] * .04, p[2]]), [255, 255, 255], { tex: facade(style, true), uv, add: 1, a: nightV });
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
  if (j === RJ) return;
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

/* ---------- торгові центри: чотири різні, кожен зі своєю парковкою ---------- */
const MALLS = [
  { name: 'ТРЦ «ЛАЗУР»', bg: '#0e6e8c', park: 'tight', free: 28, tip: 'тісні місця', ground: '#3b3d44', line: '#e8e8e8' },
  { name: 'ПАСАЖ «СОНЯЧНИЙ»', bg: '#9a4a1c', park: 'angle', free: 27, tip: 'коса парковка', ground: '#77706a', line: '#f6ecd2' },
  { name: 'ТРЦ «КВАНТ»', bg: '#241a4a', park: 'cols', free: 26, tip: 'колони та вузькі проїзди', ground: '#26272d', line: '#f4d03f' },
  { name: 'ЕКОМОЛ «КАШТАН»', bg: '#2e5e30', park: 'parallel', free: 26, tip: 'тільки паралельна парковка', ground: '#59605a', line: '#e4efd8' }];
function isMall(i, j) {
  if (hs(i, j, 110) < .9 || AVV(i) || AVV(i + 1) || AVH(j) || AVH(j + 1)) return false;
  if (railB(i, j) || tunB(i, j) || isWater(i, j) || isWater(i - 1, j) || hs(i, j, 8) > .88) return false;
  return !(hs(i, j, 1) > .6 || hs(i, j, 60) > .8 || hs(i, j, 31) > .8 || hs(i + 1, j, 7) > .82 || hs(i + 1, j, 80) > .85 || hs(i + 1, j, 50) > .9);
}
const mallType = (i, j) => (hs(i, j, 163) * 4) | 0;
/* розкладка парковки: v — відстань від південної дороги, u — від західної */
const LOTS = new Map(), SIDES = [[15, 55.8], [64.2, 105]], TILT = 55 * PI / 180;
function lotOf(i, j) {
  const key = i + ',' + j; let L_ = LOTS.get(key); if (L_) return L_;
  const type = mallType(i, j), kind = MALLS[type].park, X0 = i * B, Y0 = j * B, spots = [], posts = [], lines = [];
  const add = (u, v, h, w, l, row) => spots.push({ x: X0 + u, y: Y0 + v, h, w, l, row, free: false });
  if (kind === 'tight' || kind === 'cols') {
    const w = kind === 'tight' ? 2.55 : 2.6, rows = [[14.6, 0], [19.8, PI], [31.4, PI], [36.6, 0], [48.2, 0], [53.4, PI]];
    rows.forEach(([v, h], r) => {
      for (const [a, b] of SIDES) {
        let u = a, n = 0;
        while (u + w <= b + .01) {
          if (kind === 'cols' && n % 3 === 0) { if (r % 2 === 0) posts.push({ x: X0 + u + .35, y: Y0 + v + 5.2, pillar: 1 }); u += .7; if (u + w > b + .01) break; }
          add(u + w / 2, v + 2.6, h, w, 5.2, r); u += w; n++;
        }
        if (kind === 'tight' && r % 2 === 0) posts.push({ x: X0 + (a < 60 ? a - 1.1 : b + .9), y: Y0 + v + 5.2, isle: 1 });
      }
      if (r % 2 === 0) for (const [a, b] of SIDES) lines.push([a, v + 5.13, b, v + 5.27]);
    });
  } else if (kind === 'angle') {
    const w = 2.6, l = 5.2, rh = l * Math.sin(TILT) + w * Math.cos(TILT), step = w / Math.sin(TILT);
    [14.2, 14.2 + rh, 32.4, 32.4 + rh, 50.6, 50.6 + rh].forEach((v, r) => {
      const lean = [1, -1, -1, 1, 1, -1][r], h = Math.atan2(lean * Math.cos(TILT), Math.sin(TILT)) + (r % 2 ? PI : 0);
      for (const [a, b] of SIDES) for (let u = a + 2.5; u + 2.5 <= b; u += step) add(u + step / 2 - .6, v + rh / 2, h, w, l, r);
    });
    for (const v of [14.2 + rh, 32.4 + rh, 50.6 + rh]) for (const [a, b] of SIDES) lines.push([a, v - .07, b, v + .07]);
  } else {
    [14.2, 16.6, 24.8, 27.2, 35.4, 37.8, 46, 48.4, 56.6, 59].forEach((v, r) => {
      for (const [a, b] of SIDES) { for (let k = 0; k < 7; k++) add(a + 1.0 + k * 5.7 + 2.85, v + 1.2, PI / 2, 2.4, 5.7, r); if (r % 2 === 0) posts.push({ x: X0 + a + .1, y: Y0 + v + 2.4, isle: 1, small: 1 }); }
      if (r % 2 === 0) for (const [a, b] of SIDES) lines.push([a + 1.5, v + 2.33, b, v + 2.47]);
    });
  }
  /* вільних місць дуже мало, і жодного в першому ряду біля в’їзду */
  const order = spots.map((s, n) => [hs(i * 13 + n, j * 7 - n, 190), n]).filter(q => spots[q[1]].row > 1).sort((a, b) => a[0] - b[0]);
  /* спершу так, щоб два вільні місця не стояли впритул одне до одного */
  const taken = [], need = MALLS[type].free;
  const touch = (a, b) => { const dy = Math.abs(a.y - b.y), dx = Math.abs(a.x - b.x); return dy < .6 ? dx < (kind === 'parallel' ? 6.5 : a.w * 1.75) : kind !== 'parallel' && dy < 5.6 && dx < 1.6; };
  for (const strict of [true, false]) for (const [, n] of order) { if (taken.length >= need) break; const s = spots[n]; if (s.free || strict && taken.some(o => touch(o, s))) continue; s.free = true; taken.push(s); }
  spots.forEach((s, n) => {
    if (s.free) return;
    const q = hs(i + n, j * 3 + n, 191), ty = PKT[(q * 977 | 0) % PKT.length], par = kind === 'parallel', shift = (hs(n, i, 192) - .5) * (par ? .3 : .16);
    s.car = { x: s.x + (par ? shift : Math.cos(s.h) * shift), y: s.y - (par ? 0 : Math.sin(s.h) * shift), h: s.h + (hs(n, j, 193) > .5 && kind !== 'angle' ? PI : 0), l: TY[ty].l * .96, w: 1.76, v: 0, ty, col: COLS[(q * 97 | 0) % COLS.length], brake: false, dmg: 0, park: 1 };
  });
  for (const p of posts) { p.h = 0; p.v = 0; p.w = p.pillar ? .55 : p.small ? 1.2 : 1.6; p.l = p.pillar ? .55 : p.small ? 1.6 : 8; }
  L_ = { type, spots, posts, lines }; if (LOTS.size > 60) LOTS.clear(); LOTS.set(key, L_); return L_;
}
function mallCars(i, j) {
  const L_ = lotOf(i, j), near = o => Math.abs(o.x - S.x) < 72 && Math.abs(o.y - S.y) < 72;
  for (const s of L_.spots) if (s.car && near(s.car)) STAT.push(s.car);
  for (const p of L_.posts) if (near(p)) STAT.push(p);
}

/* ---------- спільні деталі ТРЦ ---------- */
const RESTO = [['🍣 СУШІ «ХВИЛЯ»', '#9b1c31'], ['🍔 БУРГЕРНЯ «БОБЕР»', '#7a4a12'], ['🍝 ТРАТОРІЯ «БАЗИЛІК»', '#2f6b2f'], ['🥟 ВАРЕНИЧНА «МАКІТРА»', '#8c2f1b'], ['🍕 ПІЦА «МІСЯЦЬ»', '#c2571a'], ['☕ КАВ’ЯРНЯ «ЗЕРНО»', '#4a3022'], ['🥩 ГРИЛЬ «ЖАРИНКА»', '#2b2b30'], ['🍰 КОНДИТЕРСЬКА «БЕЗЕ»', '#a2386e']];
const BOUT = [['👗 БУТИК «ШОВК»', '#7b2d5e'], ['👠 ВЗУТТЯ «ПІДБІР»', '#32302f'], ['💎 ПРИКРАСИ «ПЕРЛИНА»', '#1d4e63'], ['👜 СУМКИ «ЗАМША»', '#6a432a'], ['⌚ ГОДИННИКИ «МИТЬ»', '#23395d'], ['💄 КОСМЕТИКА «РУМ’ЯНЕЦЬ»', '#b0365a'], ['🧥 ОДЯГ «КОМІР»', '#3f4a3a'], ['👔 КОСТЮМИ «ДЕНДІ»', '#1c2430']];
/* панорамна вітрина: бутик із манекенами або ресторан зі столиками */
const panorama = (resto, v) => tex('pan' + resto + v, 256, 160, () => {
  const gr = X.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, resto ? '#7a3f1e' : '#dcecf5'); gr.addColorStop(1, resto ? '#e2a35a' : '#f6e7bd'); X.fillStyle = gr; X.fillRect(0, 0, 256, 160);
  if (resto) {
    for (const x of [45, 128, 211]) { X.strokeStyle = '#2b1a10'; X.lineWidth = 2; X.beginPath(); X.moveTo(x, 0); X.lineTo(x, 34); X.stroke(); circ(x, 40, 11, '#ffe9a8'); X.fillStyle = '#3a2214'; X.fillRect(x - 25, 112, 50, 6); X.fillRect(x - 3, 118, 6, 34); for (const e of [-1, 1]) { circ(x + e * 28, 88, 9, '#40281c'); X.fillRect(x + e * 28 - 9, 98, 18, 34); X.fillRect(x + e * 36 - 3, 96, 5, 58); } circ(x - 8, 108, 4, '#fff'); circ(x + 9, 108, 4, '#fff'); }
  } else {
    const dress = [['#b0365a', '#23395d', '#2f6b4a'], ['#222', '#c9772b', '#6b3fa0'], ['#d8d3c8', '#a8242c', '#1d6a7a']][v % 3];
    [48, 128, 208].forEach((x, k) => { circ(x, 40, 11, '#c9b9a8'); X.fillStyle = dress[k]; X.beginPath(); X.moveTo(x - 13, 54); X.lineTo(x + 13, 54); X.lineTo(x + 8, 90); X.lineTo(x + 24, 136); X.lineTo(x - 24, 136); X.lineTo(x - 8, 90); X.fill(); X.fillStyle = '#8d7a68'; X.fillRect(x - 2, 136, 4, 16); X.fillRect(x - 20, 150, 40, 6); });
  }
  X.fillStyle = 'rgba(255,255,255,.2)'; X.beginPath(); X.moveTo(30, 0); X.lineTo(72, 0); X.lineTo(18, 160); X.lineTo(0, 160); X.lineTo(0, 90); X.fill();
  X.strokeStyle = '#1d232b'; X.lineWidth = 8; X.strokeRect(0, 0, 256, 160); X.lineWidth = 4; X.beginPath(); X.moveTo(86, 0); X.lineTo(86, 160); X.moveTo(170, 0); X.lineTo(170, 160); X.stroke();
});
const sbd = (list, k, x, y, z, w, h, lit) => { const [name, bg] = list[k % list.length]; decal(x, y, z, w, h, 0, -1, board('m_' + name, name, bg), { lit: lit === undefined ? .45 + nightV * .55 : lit }); };
/* столик із парасолькою та гостями */
function cafe(x, y, z, c, k) {
  box(x, y, 0, .08, .08, z, z + 2.35, [190, 190, 195]); cone(x, y, 1.35, z + 2.05, z + 2.65, S.season === 2 ? [226, 232, 236] : c, 8);
  cyl(x, y, .55, z + .72, z + .82, [236, 230, 218], 8);
  for (const e of [-1, 1]) { box(x + e * .95, y, 0, .45, .45, z + .38, z + .48, [90, 60, 40]); box(x + e * 1.15, y, 0, .08, .45, z + .48, z + 1, [90, 60, 40]); }
  if (k % 3 && Math.hypot(x - CX, y - CY) < 70) pedB3({ k: 0, col: ['#2980b9', '#c0392b', '#27ae60', '#8e44ad'][k % 4], ph: 0 }, x + (k % 2 ? .95 : -.95), y + .05, z);
}
function door(x, y, w) { decal(x, y, .05, w, 4.3, 0, -1, tex('mdoor', 256, 128, () => { X.fillStyle = '#223646'; X.fillRect(0, 0, 256, 128); for (let k = 0; k < 4; k++) { const gr = X.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#bfe4f5'); gr.addColorStop(1, '#f2e2ae'); X.fillStyle = gr; X.fillRect(8 + k * 62, 10, 54, 118); X.fillStyle = '#9aa4ac'; X.fillRect(31 + k * 62, 58, 4, 26); } }), { lit: .4 + nightV * .6 }); }
function title(x, y, z, w, t, bg) { box(x, y + .35, 0, w + .8, .6, z - .3, z + w * .15 + .3, [32, 36, 46]); decal(x, y - .02, z, w, w * .15, 0, -1, board('t_' + t, t, bg, 1024, 154), { lit: .65 + nightV * .35 }); }
/* ряд панорамних вітрин з вивісками над ними */
function shopRow(x0, x1, y, step, offset, hh) {
  const n = Math.round((x1 - x0) / step), w = (x1 - x0) / n;
  for (let k = 0; k < n; k++) {
    const x = x0 + w * (k + .5), resto = (k + offset) % 2 === 0, close = Math.hypot(x - CX, y - CY) < 170;
    decal(x, y, .15, w - .5, hh, 0, -1, panorama(resto, k + offset), { lit: .25 + nightV * .75 });
    if (close) sbd(resto ? RESTO : BOUT, k + offset, x, y - .06, hh + .35, w - .8, 1.15);
  }
}
const front = Y0 => Y0 + 78;

/* 1. ЛАЗУР: хвиляста скляна споруда з круглим атріумом, куполом і рестораном на даху */
function mallGlass(X0, Y0, near, mini) {
  const cx = X0 + 60, f = front(Y0), blue = [178, 214, 236];
  for (const e of [-1, 1]) for (let k = 0; k < 7; k++) {
    const x = cx + e * (14.2 + k * 5.55), off = Math.sin(k * 1.05) * 1.7, h = e < 0 ? 15 : 19;
    house(x, (f + off + Y0 + 111.5) / 2, 5.6, Y0 + 111.5 - f - off, 5.3, h, blue, 'glass');
    box(x, f + off - .25, 0, 5.75, .8, 5, 5.7, [244, 246, 250]); box(x, f + off - .15, 0, 5.75, .6, 10.1, 10.45, [244, 246, 250]); box(x, f + off - .05, 0, 5.75, .45, h, h + .55, [90, 205, 225], { lit: nightV });
  }
  box(cx, Y0 + 96.5, 0, 103, 30, 0, 5, [70, 90, 108]);
  shopRow(X0 + 9, X0 + 48, f - 1.9, 7.8, 0, 3.5); shopRow(X0 + 72, X0 + 111, f - 1.9, 7.8, 3, 3.5);
  /* круглий атріум і купол */
  const R_ = 10.5, cy = f + 2.5, N = 14, ring = (r, z) => Array.from({ length: N + 1 }, (_, k) => { const a = PI / 2 + k / N * PI; return [cx + Math.sin(a) * r, cy + Math.cos(a) * r, z]; });
  const lo = ring(R_, 5.4), hi = ring(R_, 23);
  for (let k = 0; k < N; k++) { const P = [lo[k], lo[k + 1], hi[k + 1], hi[k]], uv = [[k / 4, 1.5], [(k + 1) / 4, 1.5], [(k + 1) / 4, 0], [k / 4, 0]]; poly(P, [196, 232, 248], { tex: facade('glass'), uv, lit: .25 }); if (nightV > .25) poly(P.map(p => [p[0], p[1] - .06, p[2]]), [255, 255, 255], { tex: facade('glass', true), uv, add: 1, a: nightV }); }
  for (const z of [5.3, 11.2, 17.1, 23]) { const a = ring(R_ + .25, z), b = ring(R_ + .25, z + .4); for (let k = 0; k < N; k++) poly([a[k], a[k + 1], b[k + 1], b[k]], [246, 248, 252], { lit: .25 }); }
  let prev = ring(R_, 23.4);
  for (let s = 1; s <= 4; s++) { const a = s / 4 * PI / 2, next = ring(R_ * Math.cos(a), 23.4 + Math.sin(a) * 6.5); for (let k = 0; k < N; k++) poly([prev[k], prev[k + 1], next[k + 1], next[k]], mul([110, 200, 222], .75 + .25 * Math.sin(k * .45)), { lit: .2 + nightV * .5 }); prev = next; }
  box(cx, cy - 2, 0, .3, .3, 29, 35, [220, 224, 230]); if (nightV > .25) lamp3(cx, cy - 2, 35, 2.2, [120, 220, 255], nightV);
  box(cx, f - 9.2, 0, 13, 4.6, 4.7, 5.15, [40, 120, 150]); for (const e of [-6, 6]) cyl(cx + e, f - 11, .22, 0, 4.7, [232, 236, 240]);
  door(cx, f - 8.15, 11.5);
  title(cx, f - 11.7, 5.55, 18, '◆ ' + MALLS[0].name, MALLS[0].bg);
  if (mini) return;
  /* ресторанна тераса на даху лівого крила */
  decal(X0 + 28, f - 1.2, 15.7, 26, 2.1, 0, -1, board('roofL', '🍽 РЕСТОРАН НА ДАХУ «ПАНОРАМА»', '#7a2d4a', 1024, 84), { lit: .8 });
  if (near < 150) for (let k = 0; k < 7; k++) { cafe(X0 + 13 + k * 5.6, f + 3 + (k % 2) * 2, 15, [[214, 60, 60], [244, 190, 60]][k % 2], k); box(X0 + 11 + k * 5.6, f + .2, 0, .1, .1, 15.5, 16.7, [220, 222, 226]); if (nightV > .3) lamp3(X0 + 11 + k * 5.6, f + .2, 16.9, .7, [255, 210, 120], nightV); }
  /* великий екран на правому крилі */
  const ad = (S.time / 5 | 0) % 3; box(X0 + 91, f - .4, 0, 25, .5, 11, 18.4, [20, 22, 28]);
  decal(X0 + 91, f - .72, 11.35, 24.2, 6.7, 0, -1, board('scr' + ad, ['ЗНИЖКИ ДО −50% 🛍', 'КІНО • ЇЖА • МОДА ✨', 'СМАЧНОГО НА ФУДКОРТІ 🍜'][ad], ['#c2185b', '#1565c0', '#e65100'][ad], 768, 216), { lit: 1 });
  if (near < 120) for (let k = 0; k < 4; k++) { cafe(X0 + 74 + k * 7, f - 4.6, 0, [60, 150, 190], k + 1); cafe(X0 + 18 + k * 7, f - 4.6, 0, [60, 150, 190], k + 2); }
}

/* 2. СОНЯЧНИЙ: старовинний пасаж з арками, колонами, годинником і банями */
function mallClassic(X0, Y0, near, mini) {
  const cx = X0 + 60, f = front(Y0), cream = [244, 222, 176], stone = [250, 242, 222], roof = S.season === 2 ? [222, 230, 236] : [62, 118, 104];
  box(cx, Y0 + 96.8, 0, 103, 29.4, 0, 5.4, [196, 164, 124]);
  house(cx, Y0 + 98, 103, 27, 5.4, 15, cream, 'brick');
  /* мансардний дах */
  const x0 = cx - 51.8, x1 = cx + 51.8, ya = Y0 + 84.2, yb = Y0 + 112;
  poly([[x0, ya, 15], [x1, ya, 15], [x1 - 3, ya + 4, 19.5], [x0 + 3, ya + 4, 19.5]], roof); poly([[x0 + 3, ya + 4, 19.5], [x1 - 3, ya + 4, 19.5], [x1 - 3, yb - 4, 19.5], [x0 + 3, yb - 4, 19.5]], mul(roof, .85));
  for (const [a, d] of [[x0, 3], [x1, -3]]) poly([[a, ya, 15], [a + d, ya + 4, 19.5], [a + d, yb - 4, 19.5], [a, yb, 15]], mul(roof, .75));
  for (let x = x0 + 8; x < x1 - 6; x += 9) if (Math.abs(x - cx) > 14) { box(x, ya + 1.8, 0, 2.2, 1.6, 15.4, 17.6, stone); cone(x, ya + 1.8, 1.7, 17.6, 19.1, roof, 4, PI / 4); }
  /* аркада з вітринами */
  shopRow(X0 + 9, X0 + 47, f + 3.95, 6.4, 1, 3.4); shopRow(X0 + 73, X0 + 111, f + 3.95, 6.4, 4, 3.4);
  const arch = tex('arch', 256, 220, () => { X.fillStyle = '#f2e4c2'; X.fillRect(0, 0, 256, 220); X.globalCompositeOperation = 'destination-out'; X.beginPath(); X.moveTo(26, 220); X.lineTo(26, 128); X.arc(128, 128, 102, PI, 0); X.lineTo(230, 220); X.fill(); X.globalCompositeOperation = 'source-over'; X.strokeStyle = '#b58a52'; X.lineWidth = 9; X.beginPath(); X.moveTo(26, 220); X.lineTo(26, 128); X.arc(128, 128, 102, PI, 0); X.lineTo(230, 220); X.stroke(); X.fillStyle = '#b58a52'; X.fillRect(116, 8, 24, 30); X.fillRect(0, 0, 256, 8); });
  for (let k = 0; k < 18; k++) { const x = X0 + 9 + k * 6 + (k > 8 ? 0 : 0); if (x > X0 + 45 && x < X0 + 69) continue; decal(x + 3, f - .05, 0, 6, 5.5, 0, -1, arch, { lit: nightV * .5 }); if (near < 140) { cyl(x, f - .35, .34, 0, 3.1, stone, 8); box(x, f - .35, 0, 1, 1, 3.1, 3.4, [214, 190, 148]); } if (nightV > .3 && near < 120) lamp3(x, f - .7, 3.8, 1, [255, 200, 110], nightV * .8); }
  /* тераса з ресторанами над аркадою */
  for (const [a, b] of [[8.8, 46], [74, 111.2]]) { box(X0 + (a + b) / 2, f + 1.9, 0, b - a, 4.6, 5.45, 5.9, stone); box(X0 + (a + b) / 2, f - .3, 0, b - a, .22, 6.75, 6.95, [196, 164, 112]); if (near < 150) for (let x = a + .4; x < b; x += 1.1) box(X0 + x, f - .3, 0, .22, .22, 5.9, 6.75, stone); }
  if (near < 150) for (let k = 0; k < 5; k++) { cafe(X0 + 13 + k * 7.6, f + 1.8, 5.9, [186, 52, 46], k); cafe(X0 + 78 + k * 7.6, f + 1.8, 5.9, [46, 108, 78], k + 2); }
  sbd(RESTO, 2, X0 + 27, Y0 + 84.3, 12.3, 15, 1.9); sbd(RESTO, 3, X0 + 93, Y0 + 84.3, 12.3, 15, 1.9);
  /* центральний портал із фронтоном і годинником */
  house(cx, f + 5.5, 25, 11, 6.4, 20, [248, 230, 190], 'brick'); box(cx, f + 5.5, 0, 25, 11, 0, 6.4, [214, 184, 140]);
  for (const e of [-11.2, -7.4, 7.4, 11.2]) { cyl(cx + e, f - 2.2, .62, 0, 12.6, stone, 10); box(cx + e, f - 2.2, 0, 1.7, 1.7, 12.6, 13.2, [214, 190, 148]); box(cx + e, f - 2.2, 0, 1.7, 1.7, 0, .6, [214, 190, 148]); }
  box(cx, f - 1.3, 0, 26, 3.6, 13.2, 14.4, stone);
  poly([[cx - 13.5, f - 3.12, 14.4], [cx + 13.5, f - 3.12, 14.4], [cx, f - 3.12, 21.4]], [250, 238, 210]); poly([[cx - 11.5, f - 3.18, 14.9], [cx + 11.5, f - 3.18, 14.9], [cx, f - 3.18, 20.6]], [226, 196, 148]);
  for (const e of [-1, 1]) poly([[cx + e * 13.9, f - 3.2, 14.4], [cx, f - 3.2, 21.9], [cx, f + .6, 21.9], [cx + e * 13.9, f + .6, 14.4]], roof);
  decal(cx, f - 3.26, 15.4, 4, 4, 0, -1, tex('clock' + ((S.time / 20 | 0) % 12), 128, 128, () => { circ(64, 64, 62, '#7a5a2a'); circ(64, 64, 55, '#fdf8ea'); X.strokeStyle = '#222'; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; X.lineWidth = 3; X.beginPath(); X.moveTo(64 + Math.sin(a) * 44, 64 - Math.cos(a) * 44); X.lineTo(64 + Math.sin(a) * 52, 64 - Math.cos(a) * 52); X.stroke(); } const h = ((S.time / 20 | 0) % 12) * TAU / 12; X.lineWidth = 6; X.beginPath(); X.moveTo(64, 64); X.lineTo(64 + Math.sin(h) * 30, 64 - Math.cos(h) * 30); X.stroke(); X.lineWidth = 4; X.beginPath(); X.moveTo(64, 64); X.lineTo(64, 20); X.stroke(); circ(64, 64, 6, '#7a2d2d'); }), { lit: .5 });
  door(cx, f - .06, 11);
  title(cx, f - 3.7, 7.6, 22, '☀ ' + MALLS[1].name + ' ☀', MALLS[1].bg);
  /* кутові вежі з банями */
  for (const e of [-1, 1]) {
    const x = cx + e * 46.5, y = Y0 + 84.5; cyl(x, y, 5, 0, 22, [240, 214, 166], 14); for (const z of [5.4, 15, 22]) cyl(x, y, 5.35, z, z + .45, stone, 14);
    for (const z of [7.5, 11, 17]) for (const a of [-.7, 0, .7]) { const nx = Math.sin(PI + a), ny = Math.cos(PI + a); decal(x + nx * 5.06, y + ny * 5.06, z, 1.4, 2.4, nx, ny, tex('twin', 64, 112, () => { X.fillStyle = '#8a6a40'; X.beginPath(); X.moveTo(0, 112); X.lineTo(0, 32); X.arc(32, 32, 32, PI, 0); X.lineTo(64, 112); X.fill(); X.fillStyle = '#4d6f8f'; X.beginPath(); X.moveTo(7, 106); X.lineTo(7, 32); X.arc(32, 32, 25, PI, 0); X.lineTo(57, 106); X.fill(); }), { lit: nightV * .9 }); }
    cone(x, y, 5.6, 22.4, 25.5, roof, 14); cyl(x, y, 3.4, 23.6, 27.2, stone, 12); cone(x, y, 4, 27.2, 31.5, roof, 12); box(x, y, 0, .2, .2, 31, 35.5, [230, 190, 70]); if (nightV > .25) lamp3(x, y, 35.6, 1.4, [255, 220, 120], nightV);
  }
  if (!mini && near < 140) { for (const e of [-1, 1]) { fountain(cx + e * 19, f - 4.8); for (let k = 0; k < 3; k++) cafe(cx + e * (29 + k * 6), f - 4.2, 0, e < 0 ? [186, 52, 46] : [226, 158, 40], k); } }
}

/* 3. КВАНТ: темні куби з неоном, кінотеатр, фудкорт і обертовий знак */
function mallNeon(X0, Y0, near, mini) {
  const cx = X0 + 60, f = front(Y0), pulse = .75 + .25 * Math.sin(S.time * 3);
  const neon = (x, y, w, l, z, c) => { box(x, y, 0, w, l, z, z + .22, mul(c, pulse), { lit: 1 }); };
  const cube = (u, v, w, d, z0, z1, rgb, c) => { const x = X0 + u, y = Y0 + v; box(x, y, 0, w, d, z0, z1, rgb); neon(x, y - d / 2 - .04, w + .1, .14, z1 - .25, c); neon(x, y - d / 2 - .04, w + .1, .14, z0, c); for (const e of [-1, 1]) box(x + e * (w / 2 - .12), y - d / 2 - .05, 0, .24, .14, z0, z1, mul(c, pulse), { lit: 1 }); };
  box(cx, Y0 + 97, 0, 103, 29, 0, 5.2, [30, 30, 40]);
  shopRow(X0 + 9, X0 + 49, Y0 + 82.45, 6.7, 2, 3.5); shopRow(X0 + 71, X0 + 111, Y0 + 82.45, 6.7, 5, 3.5);
  cube(24, 94, 31, 31, 5.4, 15, [44, 40, 74], [40, 235, 255]);
  cube(96, 95, 31, 29, 5.4, 22, [52, 30, 68], [255, 60, 200]);
  cube(60, 97, 42, 27, 5.4, 27, [26, 28, 44], [120, 120, 255]);
  cube(37, 92, 18, 21, 15.2, 23, [70, 36, 90], [255, 190, 40]);
  cube(81, 88, 15, 17, 9, 16.5, [28, 60, 80], [60, 255, 160]);
  /* вікна, лаунж-бари та неонові смуги на кубах */
  for (let k = 0; k < 2; k++) decal(X0 + 32.6 + k * 8.8, Y0 + 81.42, 16, 8.4, 5.4, 0, -1, panorama(true, k + 1), { lit: .85 });
  decal(X0 + 81, Y0 + 79.42, 9.8, 14, 5.4, 0, -1, panorama(false, 2), { lit: .85 });
  const strip = (u, v, z, w, c) => box(X0 + u, Y0 + v, 0, w, .12, z, z + .16, mul(c, pulse), { lit: 1 });
  strip(37, 81.4, 15.6, 17.4, [255, 190, 40]); strip(37, 81.4, 21.7, 17.4, [255, 190, 40]); strip(81, 79.4, 9.4, 14.4, [60, 255, 160]); strip(81, 79.4, 15.5, 14.4, [60, 255, 160]);
  for (let k = 0; k < 4; k++) { strip(60, 83.4, 17.9 + k * 2.1, 40 - k * 7, k % 2 ? [255, 60, 200] : [40, 235, 255]); }
  for (let k = 0; k < 9; k++) if (k !== 4) box(X0 + 42 + k * 4.5, Y0 + 83.42, 0, .14, .12, 5.6, 12, mul([120, 120, 255], pulse), { lit: 1 });
  /* фудкорт зі скляною стіною */
  for (let k = 0; k < 4; k++) decal(X0 + 13.3 + k * 7.2, Y0 + 78.42, 6.4, 7, 5.2, 0, -1, panorama(true, k), { lit: .85 });
  decal(X0 + 24, Y0 + 78.36, 12.1, 27, 2.2, 0, -1, board('food', '🍜 ФУДКОРТ «ОРБІТА»: 12 РЕСТОРАНІВ', '#8a1e63', 1024, 84), { lit: 1 });
  /* кінотеатр */
  const film = (S.time / 6 | 0) % 3; decal(X0 + 96, Y0 + 80.42, 15.6, 26, 3.4, 0, -1, board('cine', '🎬 КІНОТЕАТР «ГАЛАКТИКА»', '#4a0f6e', 1024, 134), { lit: 1 });
  [0, 1, 2].forEach(k => decal(X0 + 87 + k * 9, Y0 + 80.4, 7, 6.6, 8, 0, -1, tex('film' + (k + film) % 3, 128, 160, () => { const n = (k + film) % 3, gr = X.createLinearGradient(0, 0, 128, 160); gr.addColorStop(0, ['#0d3b66', '#5a0f2e', '#0f4d34'][n]); gr.addColorStop(1, ['#f4a259', '#ffd166', '#9ef01a'][n]); X.fillStyle = gr; X.fillRect(0, 0, 128, 160); txt(['🚀', '🐉', '🌴'][n], 64, 68, 60, '#fff'); fitTxt(['ЗОРЯНИЙ ШЛЯХ', 'ОСТАННІЙ ДРАКОН', 'ДИКИЙ ОСТРІВ'][n], 64, 136, 18, '#fff', 118); X.strokeStyle = '#fff'; X.lineWidth = 4; X.strokeRect(3, 3, 122, 154); }), { lit: .9 }));
  for (let k = 0; k < 4; k++) sbd(BOUT, k + 2, X0 + 45 + k * 10, Y0 + 83.4, 13 + (k % 2) * 3.4, 9, 1.7, 1);
  /* вхід-портал */
  for (const e of [-7.6, 7.6]) { box(cx + e, Y0 + 79.5, 0, 1.4, 7, 0, 9.4, [20, 20, 32]); box(cx + e, Y0 + 75.95, 0, .3, .14, 0, 9.4, mul([40, 235, 255], pulse), { lit: 1 }); }
  box(cx, Y0 + 79.5, 0, 16.6, 7, 8.2, 9.4, [20, 20, 32]); neon(cx, Y0 + 75.95, 16.6, .14, 8.15, [255, 60, 200]);
  door(cx, Y0 + 82.42, 12.4);
  title(cx, Y0 + 75.4, 9.6, 21, '⬢ ' + MALLS[2].name + ' ⬢', MALLS[2].bg);
  /* обертовий знак на даху */
  const a = S.time * .7; box(cx, Y0 + 95, 0, .6, .6, 27, 31, [190, 195, 210]); box(cx, Y0 + 95, a, 6, 6, 31, 36.5, [90, 60, 190], { lit: .75 }); box(cx, Y0 + 95, a, 6.3, 6.3, 33.5, 33.9, [40, 235, 255], { lit: 1 });
  if (nightV > .25) { lamp3(cx, Y0 + 95, 34, 9, [140, 100, 255], .7 * nightV); for (const [u, v, c] of [[24, 78, [40, 235, 255]], [96, 80, [255, 60, 200]], [60, 76, [120, 120, 255]]]) lamp3(X0 + u, Y0 + v, 6, 7, c, .45 * nightV); }
  if (!mini && near < 130) for (const e of [-1, 1]) for (let k = 0; k < 5; k++) { cafe(cx + e * (14 + k * 7.2), Y0 + 73.5, 0, [[120, 70, 220], [20, 170, 200]][k % 2], k + 1); box(cx + e * (10 + k * 8), Y0 + 70.2, 0, .35, .35, 0, .8, mul([40, 235, 255], pulse), { lit: 1 }); }
}

/* 4. КАШТАН: дерев’яні тераси-сходинки з садами та скляна оранжерея */
function mallEco(X0, Y0, near, mini) {
  const cx = X0 + 60, f = front(Y0), wood = [178, 124, 74], green = S.season === 2 ? [232, 238, 242] : S.season === 1 ? [168, 140, 52] : [92, 156, 68];
  const tiers = [[0, 5.2, 77.5, [8.8, 47], [73, 111.2]], [5.2, 9.8, 83, [11, 46], [74, 109]], [9.8, 14.4, 89, [15, 45], [75, 105]], [14.4, 18.6, 96, [21, 44], [76, 99]]];
  tiers.forEach(([z0, z1, v, ...wings], t) => {
    for (const [a, b] of wings) {
      const u = (a + b) / 2, w = b - a, y = (Y0 + v + Y0 + 112) / 2, d = 112 - v;
      box(X0 + u, y, 0, w, d, z0, z1, mul(wood, 1 - t * .06)); box(X0 + u, y, 0, w + .6, d + .5, z1, z1 + .35, [230, 214, 182]);
      poly([[X0 + a + .3, Y0 + v + .3, z1 + .37], [X0 + b - .3, Y0 + v + .3, z1 + .37], [X0 + b - .3, Y0 + v + 6, z1 + .37], [X0 + a + .3, Y0 + v + 6, z1 + .37]], green);
      if (t) for (let x = a + 3.3; x < b - 2; x += 5.6) decal(X0 + x, Y0 + v - .05, z0 + .8, 4.6, z1 - z0 - 1.3, 0, -1, panorama(t === 2 || (x | 0) % 2 === 0, x | 0), { lit: .2 + nightV * .75 });
      for (let x = a + .5; x < b; x += 1.4) if (near < 130) box(X0 + x, Y0 + v - .22, 0, .22, .18, z0 + (t ? .1 : 4.5), t ? z0 + .75 : z1, [138, 92, 52]);
      if (!mini && near < 160) for (let x = a + 2; x < b - 1; x += 5.4) { if ((x | 0) % 3 === 0) fir(X0 + x, Y0 + v + 3.5, .62); else bush(X0 + x, Y0 + v + 1.6, 1.15); if (t === 1) cafe(X0 + x + 2.6, Y0 + v + 2.4, z1 + .35, [214, 120, 40], x | 0); }
    }
  });
  /* без цього кущі стояли б на землі: сади на терасах */
  if (!mini && near < 170) tiers.forEach(([, z1, v, ...wings], t) => { for (const [a, b] of wings) for (let x = a + 2.4; x < b - 2; x += 4.2) cone(X0 + x, Y0 + v + 4.6, 1.1 + hs(x | 0, t) * .8, z1 + .3, z1 + 2 + hs(t, x | 0) * 2, leafC((x + t) | 0), 6); });
  shopRow(X0 + 9, X0 + 46.6, Y0 + 77.4, 7.5, 0, 3.3); shopRow(X0 + 73.4, X0 + 111, Y0 + 77.4, 7.5, 3, 3.3);
  /* скляна оранжерея з арковим дахом */
  const gy0 = Y0 + 78, gy1 = Y0 + 111.5, half = 13, wall = 11, N = 10, arcP = (k, y) => { const a = -PI / 2 + k / N * PI; return [cx + Math.sin(a) * half, y, wall + Math.cos(a) * 9.5]; };
  box(cx, (gy0 + gy1) / 2 + 3, 0, 25.6, gy1 - gy0 - 6, 0, wall, [196, 228, 214]);
  for (let k = 0; k < N; k++) poly([arcP(k, gy0), arcP(k + 1, gy0), arcP(k + 1, gy1), arcP(k, gy1)], mul([170, 224, 214], .8 + .2 * Math.cos((k - 3) / 3)), { lit: .3 + nightV * .4 });
  const end = [[cx - half, gy0, 0]]; for (let k = 0; k <= N; k++) end.push(arcP(k, gy0)); end.push([cx + half, gy0, 0]); poly(end, [150, 210, 206], { lit: .35 + nightV * .5 });
  for (let k = 0; k <= N; k++) { const p = arcP(k, gy0 - .06), q = arcP(Math.min(N, k + 1), gy0 - .06); if (k < N) poly([p, q, [q[0], q[1], q[2] + .3], [p[0], p[1], p[2] + .3]], [240, 244, 236], { lit: .4 }); box(p[0], gy0 - .08, 0, .18, .1, 0, p[2], [240, 244, 236], { lit: .4 }); }
  for (const z of [5, 8.4, 11]) box(cx, gy0 - .09, 0, half * 2, .1, z, z + .18, [240, 244, 236], { lit: .4 });
  door(cx, gy0 - .18, 10);
  box(cx, gy0 - 4, 0, 14, 7.6, 4.6, 5, [138, 92, 52]); for (const e of [-6.6, 6.6]) for (const d of [-7.4, -.8]) cyl(cx + e, gy0 + d, .28, 0, 4.6, [138, 92, 52]);
  title(cx, gy0 - 8.1, 5.35, 19, '🌳 ' + MALLS[3].name + ' 🌳', MALLS[3].bg);
  sbd(RESTO, 5, cx - 7, gy0 - .22, 11.6, 11, 1.5); sbd(RESTO, 6, cx + 7, gy0 - .22, 11.6, 11, 1.5);
  for (let k = 0; k < 6; k++) box(X0 + 79 + k * 4.2, Y0 + 104, .0, 3.2, 4.5, 18.95, 19.35, [34, 58, 96]);
  if (!mini && near < 130) { for (const e of [-1, 1]) for (let k = 0; k < 5; k++) { const x = cx + e * (17 + k * 7.6); cafe(x, Y0 + 73.2, 0, [[96, 150, 60], [230, 186, 80]][k % 2], k); if (k % 2) plant(x + e * 3.6, Y0 + 71.4, .75, k + 1); } }
}

/* ---------- ділянка ТРЦ цілком ---------- */
function mallB(i, j, mini) {
  const X0 = i * B, Y0 = j * B, type = mallType(i, j), M = MALLS[type], near = Math.hypot(X0 + 60 - CX, Y0 + 55 - CY);
  rect(X0 + RW, Y0 + 7.5, X0 + B - RW, Y0 + 69.5, S.season === 2 ? '#767c85' : M.ground, .012);
  rect(X0 + RW, Y0 + 69.5, X0 + B - RW, Y0 + 112, S.season === 2 ? '#d9e0e5' : ['#c9cdd2', '#d8c4a0', '#4a4858', '#bca27c'][type], .014);
  rect(X0 + 8.5, Y0 + 69.3, X0 + 111.5, Y0 + 69.75, '#e6e2d6', .02);
  [mallGlass, mallClassic, mallNeon, mallEco][type](X0, Y0, near, mini);
  if (mini) return;
  const L_ = lotOf(i, j);
  if (near < 190) {
    /* розмітка кожного місця: бічні лінії вздовж напряму авто */
    for (const s of L_.spots) {
      if (Math.hypot(s.x - CX, s.y - CY) > 110) continue;
      const sn = Math.sin(s.h), cs = Math.cos(s.h), P = (a, b) => [s.x + sn * a + cs * b, s.y + cs * a - sn * b, .031];
      for (const e of [-1, 1]) flat([P(-s.l / 2, e * s.w / 2 - .06), P(s.l / 2, e * s.w / 2 - .06), P(s.l / 2, e * s.w / 2 + .06), P(-s.l / 2, e * s.w / 2 + .06)], M.line);
    }
    for (const [a, b, c, d] of L_.lines) rect(X0 + a, Y0 + b, X0 + c, Y0 + d, M.line, .032);
  }
  /* стрілки, пішохідний перехід, ліхтарі, в’їзд */
  const aisles = { tight: [11, 28, 45, 63.5], cols: [11, 28, 45, 63.5], angle: [11, 29.2, 47.4, 65.5], parallel: [11, 21.7, 32.3, 42.9, 53.5, 65] }[M.park];
  aisles.forEach((v, r) => { for (const u of [30, 90]) { const d = r % 2 ? -1 : 1; rect(X0 + u - 1.6, Y0 + v - .13, X0 + u + 1.6, Y0 + v + .13, '#f4d03f', .03); flat([[X0 + u + d * 1.5, Y0 + v - .55, .03], [X0 + u + d * 2.9, Y0 + v, .03], [X0 + u + d * 1.5, Y0 + v + .55, .03]], '#f4d03f'); } });
  for (let u = 53; u < 67; u += 1.5) rect(X0 + u, Y0 + 66.4, X0 + u + .8, Y0 + 69.2, '#f2f2f2', .033);
  if (near < 160) {
    for (const v of [11, 38, 66]) for (const [u, d] of [[9.4, 1], [110.6, -1]]) lamp(X0 + u, Y0 + v, type === 1 ? 1 : 0, d);
    for (let v = 18; v < 64; v += 9) { plant(X0 + 8.4, Y0 + v, .7, type === 3 ? 0 : 1 + (v | 0)); plant(X0 + 111.6, Y0 + v, .7, type === 3 ? 0 : 1 + (v | 0)); }
    for (const u of [52.4, 67.6]) { box(X0 + u, Y0 + 8.4, 0, .3, .3, 0, 3, [70, 74, 82]); decal(X0 + u, Y0 + 8.18, 2.5, 1.2, 1.2, 0, -1, tex('inP', 96, 96, () => { X.fillStyle = '#1b5fd0'; X.fillRect(0, 0, 96, 96); txt('P', 48, 40, 60, '#fff'); txt('⬆', 48, 80, 26, '#fff'); }), { lit: .5 }); }
  }
  const px = X0 + RW + 2.4, py = Y0 + 7.9; box(px, py, 0, .35, .35, 0, 4.2, [70, 74, 82]); box(px, py, 0, 4.6, .35, 4.2, 6.5, [40, 44, 52]);
  for (const e of [-1, 1]) decal(px, py + e * .2, 4.3, 4.4, 2.1, 0, e, board('mp' + type, '🅿 ' + M.name, M.bg, 512, 256), { lit: .6 });
  signB('parking', X0 + RW + 1, Y0 + 16);
  for (let k = 0; k < 8; k++) { const t = (S.time * .035 + k / 8) % 1, e = k % 2 ? 1 : -1, x = X0 + 60 + e * (5 + t * 44), y = Y0 + 70.4 + (k % 3) * .45; if (near < 90) pedB3({ k: k % 5 === 4 ? 4 : k % 4 === 3 ? 1 : 0, col: ['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad'][k % 5], ph: S.time * 5 + k }, x, y); }
}

/* ---------- заїзд і оцінка паркування біля ТРЦ ---------- */
function goMall(i, j) {
  tp(i * B + 61.6, j * B + 9.5, 0);
  const L_ = lotOf(i, j), M = MALLS[L_.type];
  toast('🛍 ' + M.name + ': ' + M.tip + '. Вільних місць: ' + L_.spots.filter(s => s.free).length);
}
function inSpot(s, P) {
  const sn = Math.sin(s.h), cs = Math.cos(s.h);
  return P.every(p => { const dx = p[0] - s.x, dy = p[1] - s.y; return Math.abs(dx * sn + dy * cs) <= s.l / 2 + .3 && Math.abs(dx * cs - dy * sn) <= s.w / 2 + .18; });
}
function mallStep(dt, sp) {
  const c = { i: Math.floor(S.x / B), j: Math.floor(S.y / B) };
  if (!isMall(c.i, c.j)) return;
  if (sp > 22 && S.y - c.j * B > 8 && S.y - c.j * B < 70 && can('lot', 8)) fine(3, 'На парковці їдь повільно (не швидше 20 км/год)');
  if (!(S.hb && sp < .5)) { S.parked = null; return; }
  const P = corners(PL()), L_ = lotOf(c.i, c.j);
  for (let n = 0; n < L_.spots.length; n++) {
    const s = L_.spots[n]; if (!s.free || !inSpot(s, P)) continue;
    const key = 'm' + c.i + ',' + c.j + ',' + n; if (S.parked === key || done[key]) return;
    S.parked = key; done[key] = 1; S.score += 10; $('score').textContent = 'Бали: ' + S.score; toast('✅ Гарно припарковано! +10', 'ok'); tone(660, .15, 'sine', .1); tone(880, .3, 'sine', .1, .16); return;
  }
}

/* ---------- тверді перешкоди ---------- */
function solidAt(x, y) {
  const i = Math.floor(x / B), j = Math.floor(y / B), u = x - i * B, v = y - j * B;
  const ri = Math.round(x / B), ax = Math.abs(x - ri * B), ry = y - j * B;
  if (tunAt(ri, j) && ry > TUN0 - .6 && ry < TUN1 + .6 && ax > RW - .15 && ax < RW + 19) return 'tunnel';
  if (isWater(ri - 1, j) && isWater(ri, j) && !tunAt(ri, j) && ry > rwH(j) + 2 && ry < B - rwH(j + 1) - 2 && ax > rwV(ri) + .25 && ax < rwV(ri) + 6) return 'rail';
  if (hasSTO(ri, j) && x - ri * B > -RW - 13 && x - ri * B < -RW - 8.9 && ry > 65.5 && ry < 80.5) return 'wall';
  if (isMall(i, j)) return u > 8.5 && u < 111.5 && v > 69.5 && v < 112 ? 'wall' : null;
  if (j === RJ) return u > RW + 4.4 && u < B - RW - 4.4 && v > rwH(j) + 3 && v < B - rwH(j + 1) - 3 ? 'water' : null;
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
  const ax = Math.abs(Math.cos(S.h)) > .7 ? 'v' : 'h', dir = ax === 'v' ? Math.sign(Math.cos(S.h)) : Math.sign(Math.sin(S.h)), idx = Math.round((ax === 'v' ? S.x : S.y) / B), L = laneOf(ax, dir, idx, isAv(ax, idx) && Math.abs((ax === 'v' ? S.x : S.y) - idx * B) < LDIV && kind !== 'door' ? 0 : 1), p = ax === 'v' ? S.y : S.x;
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

/* ---------- сцена ---------- */
/* ---------- v14: річка, набережні та великий арковий міст ---------- */
const WZ = -RIVD, RK = { water: -16, foam: -15, wall: -13, pier: -9, fascia: -8, deck: 12 };   /* порядок шарів землі (від нижчого до вищого) */
/* усе, що нижче дороги (вода, стіни набережної, опори), малюється шарами землі — тоді воно ховається під дорогою моста, а не просвічує крізь неї */
function gp(P, c, key, sh) {
  const q = col(c), arr = bucket(ground_, key), al = q[3] === undefined ? 1 : q[3];
  PSF = sh === undefined ? GSF : sh;
  for (let i = 1; i < P.length - 1; i++) for (const k of [0, i, i + 1]) vtx(arr, P[k], 0, 0, q, al, 0);
}
function gwall(x0, y0, x1, y1, z0, z1, nx, ny, c, key) {                    /* вертикальна стіна; видно лише з боку нормалі */
  if ((CX - x0) * nx + (CY - y0) * ny <= 0) return;
  const P = [[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]];
  gp(P, c, key, faceSun(P));
}
function gbox(cx, cy, w, l, z0, z1, c, key) {
  gwall(cx - w / 2, cy - l / 2, cx + w / 2, cy - l / 2, z0, z1, 0, -1, mul(c, .86), key);
  gwall(cx - w / 2, cy + l / 2, cx + w / 2, cy + l / 2, z0, z1, 0, 1, c, key);
  gwall(cx - w / 2, cy - l / 2, cx - w / 2, cy + l / 2, z0, z1, -1, 0, mul(c, .78), key);
  gwall(cx + w / 2, cy - l / 2, cx + w / 2, cy + l / 2, z0, z1, 1, 0, mul(c, .92), key);
}
function gcyl(x, y, r, z0, z1, c, key, n = 12) {
  for (let k = 0; k < n; k++) { const a = k * TAU / n, b = (k + 1) * TAU / n, m = (a + b) / 2; gwall(x + Math.sin(a) * r, y + Math.cos(a) * r, x + Math.sin(b) * r, y + Math.cos(b) * r, z0, z1, Math.sin(m), Math.cos(m), mul(c, .76 + .24 * Math.cos(m - .6)), key); }
}
function ring(x, y, r, z, c, key, n = 14) { gp(Array.from({ length: n }, (_, k) => [x + Math.sin(k * TAU / n) * r, y + Math.cos(k * TAU / n) * r, z]), c, key, GSF); }
/* балка між двома точками (ребро арки, підвіски, зв'язки) */
function strut(x0, y0, z0, x1, y1, z1, w, t, rgb, o) {
  let dx = x1 - x0, dy = y1 - y0, dz = z1 - z0; const Ln = Math.hypot(dx, dy, dz); if (Ln < 1e-6) return;
  dx /= Ln; dy /= Ln; dz /= Ln;
  let sx = 1, sy = 0, sz = 0; if (Math.abs(dx) > .9) { sx = 0; sy = 1; }
  const k = sx * dx + sy * dy + sz * dz; sx -= k * dx; sy -= k * dy; sz -= k * dz; const nn = Math.hypot(sx, sy, sz); sx /= nn; sy /= nn; sz /= nn;
  const ux = dy * sz - dz * sy, uy = dz * sx - dx * sz, uz = dx * sy - dy * sx, hw = w / 2, ht = t / 2;
  const C = (a, b, e) => [(e ? x1 : x0) + sx * a * hw + ux * b * ht, (e ? y1 : y0) + sy * a * hw + uy * b * ht, (e ? z1 : z0) + sz * a * hw + uz * b * ht];
  const Q = [[1, 1], [-1, 1], [-1, -1], [1, -1]], SH = [1.06, .9, .8, .95];
  for (let q = 0; q < 4; q++) { const a = Q[q], b = Q[(q + 1) % 4]; poly([C(a[0], a[1], 0), C(b[0], b[1], 0), C(b[0], b[1], 1), C(a[0], a[1], 1)], mul(rgb, SH[q]), o); }
}

/* ---------- декор: ліхтарі, огорожі, клумби, лавки, площадки ---------- */
const STONE = [196, 192, 182], GOLD = [196, 156, 62], IRON = [34, 40, 44];
function oldLamp(x, y, ax) {                         /* чавунний ліхтар старого стилю з двома плафонами; ax — вісь «рук» ('x' або 'y') */
  const g = [30, 52, 44], dx = ax === 'x' ? 1 : 0, dy = 1 - dx;
  cyl(x, y, .36, 0, .3, g, 8); cyl(x, y, .24, .3, 1, g, 8); cyl(x, y, .11, 1, 3.3, g, 6); cyl(x, y, .2, 1.9, 2.02, GOLD, 6); cyl(x, y, .18, 3.3, 3.42, GOLD, 6);
  for (const e of [-1, 1]) {
    box(x + dx * e * .5, y + dy * e * .5, 0, dx ? 1 : .07, dy ? 1 : .07, 2.75, 2.85, g);
    const lx = x + dx * e, ly = y + dy * e;
    box(lx, ly, 0, .3, .3, 2.9, 3.35, [255, 226, 150], { lit: nightV }); cone(lx, ly, .3, 3.35, 3.6, g, 4, PI / 4);
    if (nightV > .25) lamp3(lx, ly, 3.1, 1.5, [255, 212, 135], .55 * nightV);
  }
  box(x, y, 0, .34, .34, 3.42, 3.9, [255, 226, 150], { lit: nightV }); cone(x, y, .34, 3.9, 4.35, g, 4, PI / 4); cone(x, y, .08, 4.35, 4.65, GOLD, 5);
  if (nightV > .25) lamp3(x, y, 3.7, 2.3, [255, 214, 140], .7 * nightV);
}
function benchR(x, y, face) { box(x, y, 0, 1.8, .5, .4, .52, [150, 95, 50]); box(x, y - face * .24, 0, 1.8, .07, .52, .95, [150, 95, 50]); for (const e of [-.7, .7]) box(x + e, y, 0, .1, .45, 0, .4, IRON); }
function tubPlant(x, y, v) { box(x, y, 0, 1.2, 1.2, 0, .5, STONE); box(x, y, 0, 1, 1, .5, .56, [84, 60, 40]); tree(x, y, .62, v | 0); }
function flowerBed(x, y, w, l, seed) {              /* клумба з квітами (взимку — під снігом) */
  box(x, y, 0, w, l, 0, .32, STONE);
  if (S.season === 2) { box(x, y, 0, w - .3, l - .3, .32, .5, [236, 240, 244]); return; }
  box(x, y, 0, w - .3, l - .3, .32, .42, [84, 60, 40]);
  const cs = S.season === 1 ? [[214, 120, 30], [200, 60, 30], [226, 180, 40], [150, 50, 40]] : [[220, 50, 70], [245, 200, 50], [240, 120, 170], [150, 90, 200], [250, 250, 250]];
  cone(x, y, Math.min(w, l) * .42, .4, .62, [52, 120, 56], 6);
  for (let k = 0, n = Math.min(26, Math.round(w * l * 1.8)); k < n; k++) {
    const fx = x + (hs0(seed, k, 401) - .5) * (w - .6), fy = y + (hs0(seed, k, 402) - .5) * (l - .6), c = cs[(hs0(seed, k, 403) * cs.length) | 0];
    cone(fx, fy, .2, .4, .78 + hs0(seed, k, 404) * .2, c, 5);
  }
}
function glassRail(x0, y0, x1, y1) {                 /* скляна огорожа на кам'яному цоколі зі стовпчиками */
  const alx = y0 === y1, len = Math.hypot(x1 - x0, y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, W = (t) => alx ? len : t, Lg = (t) => alx ? t : len;
  box(mx, my, 0, W(.3), Lg(.3), 0, .4, STONE); box(mx, my, 0, W(.08), Lg(.08), .4, 1.15, [176, 220, 236], { a: .34 }); box(mx, my, 0, W(.16), Lg(.16), 1.15, 1.27, [60, 70, 82]);
  const n = Math.max(1, Math.round(len / 3.4));
  for (let k = 0; k <= n; k++) { const px = x0 + (x1 - x0) * k / n, py = y0 + (y1 - y0) * k / n; box(px, py, 0, .3, .3, 0, 1.4, STONE); cone(px, py, .2, 1.4, 1.75, GOLD, 6); }
}
function ironRail(x0, y0, x1, y1) {                  /* кована огорожа: прути, поручні, золоті навершя */
  const alx = y0 === y1, len = Math.hypot(x1 - x0, y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, near = Math.hypot(mx - CX, my - CY) < 90, W = (t) => alx ? len : t, Lg = (t) => alx ? t : len;
  box(mx, my, 0, W(.34), Lg(.34), 0, .3, STONE); box(mx, my, 0, W(.12), Lg(.12), 1.05, 1.15, IRON); box(mx, my, 0, W(.1), Lg(.1), .3, .4, IRON);
  if (near) { const n = Math.round(len / .5); for (let k = 1; k < n; k++) { const px = x0 + (x1 - x0) * k / n, py = y0 + (y1 - y0) * k / n; box(px, py, 0, .045, .045, .4, 1.05, IRON); if (k % 4 === 0) cone(px, py, .09, 1.15, 1.4, GOLD, 5); } }
  else box(mx, my, 0, W(.05), Lg(.05), .4, 1.05, IRON);
  for (const [px, py] of [[x0, y0], [x1, y1]]) { box(px, py, 0, .3, .3, 0, 1.3, STONE); cone(px, py, .18, 1.3, 1.6, GOLD, 6); }
}
const platW = (bank, e) => !bank && e === 1 ? 24 : 14;
function platform(i, bank, e) {                      /* оглядова площадка над водою біля мосту (одна з них — площа з фонтаном) */
  const cx = i * B, ys = bank ? (RJ + 1) * B - rwH(RJ + 1) - 3 : RJ * B + rwH(RJ) + 3, sg = bank ? -1 : 1, fo = !bank && e === 1;
  const W = platW(bank, e), D = fo ? 12 : 6, xa = cx + e * (hwOf(i) + 1.6), xb = xa + e * W, yf = ys + sg * D, xm = (xa + xb) / 2, ym = (ys + yf) / 2, sd = i * 7 + bank * 3 + e;
  gp([[xa, ys, 0], [xb, ys, 0], [xb, yf, 0], [xa, yf, 0]], [166, 160, 148], RK.deck, GSF);
  gp([[xa + e * .6, ys, 0], [xb - e * .6, ys, 0], [xb - e * .6, yf - sg * .6, 0], [xa + e * .6, yf - sg * .6, 0]], [210, 204, 190], RK.deck + 1, GSF);
  const wc = S.season === 2 ? [168, 172, 176] : [140, 136, 128];
  gwall(xa, ys, xa, yf, WZ, 0, -e, 0, wc, RK.fascia); gwall(xb, ys, xb, yf, WZ, 0, e, 0, wc, RK.fascia); gwall(xa, yf, xb, yf, WZ, 0, 0, sg, wc, RK.fascia);
  ironRail(xa + e * .2, ys, xa + e * .2, yf - sg * .2); ironRail(xa + e * .2, yf - sg * .2, xb - e * .2, yf - sg * .2); ironRail(xb - e * .2, yf - sg * .2, xb - e * .2, ys);
  oldLamp(xa + e * 1.2, yf - sg * 1.1, 'x'); oldLamp(xb - e * 1.2, yf - sg * 1.1, 'x');
  if (fo) {
    fountain(xm, ym);
    for (const k of [-6.5, 6.5]) benchR(xm + k, yf - sg * 1.2, sg);
    for (const k of [-1, 1]) { flowerBed(xm + k * 8.6, ym, 2.4, 5, sd + k); tubPlant(xm + k * 10.2, ys + sg * 1.4, sd + k); }
  } else {
    for (const k of [-2.6, 2.6]) benchR(xm + k, yf - sg * 1.3, sg);
    tubPlant(xm, yf - sg * 1.5, sd); flowerBed(xm, ys + sg * 1.2, 8, 1.1, sd);
  }
}
const hwOf = i => AVV(i) ? 13.6 : 8.4;       /* півширина мосту: проспект (арка) або звичайна вулиця */
function river(ci, mini) {
  const yA = RJ * B + rwH(RJ) + 3, yB = (RJ + 1) * B - rwH(RJ + 1) - 3, xa = CX - 560, xb = CX + 560, sn = S.season, ice = sn === 2;
  const wc = ice ? [206, 224, 236] : sn === 1 ? [56, 100, 124] : [42, 116, 168];
  gp([[xa, yA, WZ], [xb, yA, WZ], [xb, yB, WZ], [xa, yB, WZ]], wc, RK.water, GSF);
  if (!mini && !ice) {                                                           /* течія: світлі смуги пливуть уздовж річки */
    for (let r = 0; r < 11; r++) {
      const yy = yA + 5 + hs0(r, 3, 301) * (yB - yA - 10), sp = 1.2 + hs0(r, 1, 303) * 1.6, step = 44, base = Math.floor((CX - 230) / step) * step, sh = (S.time * sp) % step;
      for (let q = 0; q < 12; q++) { const x = base + q * step + hs0(q, r, 302) * 16 + sh, ln = 5 + hs0(q, r, 304) * 9; gp([[x, yy, WZ], [x + ln, yy, WZ], [x + ln, yy + .35, WZ], [x, yy + .35, WZ]], [214, 238, 252, .26], RK.foam, GSF); }
    }
  }
  const stone = sn === 2 ? [168, 172, 176] : [134, 130, 122];
  for (const [y, n] of [[yA, 1], [yB, -1]]) {                                    /* кам'яні стінки набережної */
    gwall(xa, y, xb, y, WZ, 0, 0, n, stone, RK.wall);
    gwall(xa, y, xb, y, WZ, WZ + .7, 0, n, [74, 88, 82], RK.wall);
    if (!mini) for (let z = WZ + 1.7; z < -.2; z += 1.3) gwall(xa, y, xb, y, z, z + .09, 0, n, mul(stone, .72), RK.wall);
  }
  const pv = sn === 2 ? '#d3dade' : '#aaa9a4';
  rect(xa, RJ * B + rwH(RJ), xb, yA, pv, 0); rect(xa, yB, xb, (RJ + 1) * B - rwH(RJ + 1), pv, 0);
  if (mini) return;
  for (const [ys, dl, bank] of [[yA, -1, 0], [yB, 1, 1]]) {      /* набережна: парапет, ліхтарі, дерева в кадках, лавки, клумби */
    const cuts = [];
    for (let i = ci - 4; i <= ci + 4; i++) if (AVV(i)) for (const e of [-1, 1]) { const a = i * B + e * (hwOf(i) + 1.6), b = a + e * platW(bank, e); cuts.push([Math.min(a, b), Math.max(a, b)]); }
    for (let i = ci - 3; i <= ci + 3; i++) {
      let pcs = [[i * B + hwOf(i) + .4, (i + 1) * B - hwOf(i + 1) - .4]];
      for (const [ca, cb] of cuts) pcs = pcs.flatMap(([a, b]) => cb <= a || ca >= b ? [[a, b]] : [[a, Math.min(b, ca)], [Math.max(a, cb), b]].filter(p => p[1] - p[0] > .5));
      for (const [a, b] of pcs) {
        const mx = (a + b) / 2; if (Math.abs(mx - CX) > 210 + (b - a) / 2) continue;
        box(mx, ys + dl * .4, 0, b - a, .5, 0, .55, [190, 186, 176]); box(mx, ys + dl * .4, 0, b - a, .16, .55, .7, [70, 78, 90]);
        for (let x = a + 6; x < b - 2; x += 22) {
          if (Math.abs(x - CX) > 130) continue;
          oldLamp(x, ys + dl * .95, 'x');
          if (x + 5.5 < b - 2) tubPlant(x + 5.5, ys + dl * 2.1, x);
          if (x + 11 < b - 2) benchR(x + 11, ys + dl * 1.5, -dl);
          if (x + 19.5 < b - 2) flowerBed(x + 16.5, ys + dl * 2.05, 6, 1.3, x);
        }
      }
    }
  }
}
function bridge(i, mini) {
  const cx = i * B, grand = AVV(i), hw = hwOf(i), y0 = RJ * B + rwH(RJ) + 2, y1 = (RJ + 1) * B - rwH(RJ + 1) - 2, L = y1 - y0, yc = (y0 + y1) / 2;
  const dd = Math.hypot(cx - CX, yc - CY); if (dd > (mini ? (grand ? 200 : 110) : grand ? 340 : 190)) return;
  const conc = [176, 173, 166], dk = [122, 120, 116];
  /* плита проїзної частини + бічні балки */
  gp([[cx - hw, y0, 0], [cx + hw, y0, 0], [cx + hw, y1, 0], [cx - hw, y1, 0]], [154, 153, 148], RK.deck, GSF);
  for (const e of [-1, 1]) { gwall(cx + e * hw, y0, cx + e * hw, y1, -1.75, 0, e, 0, conc, RK.fascia); gwall(cx + e * hw, y0, cx + e * hw, y1, -2.2, -1.75, e, 0, dk, RK.fascia); }
  /* опори в річці: пара колон і ригель */
  const fr = grand ? [.2, .4, .6, .8] : [.34, .66], cr = grand ? 1.7 : 1.1, cxs = grand ? 6.4 : 3.5, capL = grand ? 4.6 : 3.2, capW = 2 * (hw - 1.1);
  const ps = fr.map(f => ({ y: y0 + L * f })).sort((a, b) => Math.abs(b.y - CY) - Math.abs(a.y - CY));
  for (const p of ps) {
    const cs = [-cxs, cxs].sort((a, b) => Math.abs(cx + b - CX) - Math.abs(cx + a - CX));
    for (const e of cs) { gcyl(cx + e, p.y, cr, WZ, -3.1, [168, 166, 160], RK.pier, mini ? 8 : 12); if (!mini && S.season !== 2) ring(cx + e, p.y, cr + .8, WZ + .02, [236, 247, 251, .5], RK.foam); }
    gbox(cx, p.y, capW, capL, -3.1, -1.75, [158, 156, 150], RK.pier);
  }
  if (mini && !grand) return;
  /* перила, ліхтарі та арка — звичайні 3D-об'єкти над дорогою */
  if (grand) {
    for (const e of [-1, 1]) { if (mini || dd > 260) box(cx + e * 13.4, yc, 0, .4, L, 0, 1, [204, 202, 194]); else glassRail(cx + e * 13.4, y0, cx + e * 13.4, y1); }
    if (!mini && dd < 175) for (const e of [-1, 1]) {                           /* чавунні ліхтарі й клумби на тротуарах моста */
      oldLamp(cx + e * 11.05, y0 + 3, 'y'); oldLamp(cx + e * 11.05, y1 - 3, 'y');
      for (let y = y0 + 15.5; y < y1 - 12; y += 12.5) oldLamp(cx + e * 11.05, y, 'y');
      for (let y = y0 + 21.75; y < y1 - 14; y += 12.5) flowerBed(cx + e * 12.1, y, 1.3, 2.6, i + y);
    }
    if (!mini && dd < 210) for (const bank of [0, 1]) for (const e of [-1, 1]) platform(i, bank, e);
    arch(cx, y0, y1, mini, dd);
    if (!mini) dirMarks(cx, y0, y1, dd);
  }
  if (!mini && dd < 190) {                          /* знаки на початку моста: ліміт 50 і «Зупинку заборонено» (для кожного напрямку) */
    const sx = grand ? 11.9 : 8.0, d0 = grand ? 8.4 : 3.6;
    signB('limit50', cx + sx, y0 + d0); signB('nopark', cx + sx, y0 + d0 + 1.8);
    signB('limit50', cx - sx, y1 - d0); signB('nopark', cx - sx, y1 - d0 - 1.8);
  }
}
function dirMarks(cx, y0, y1, dd) {                 /* показники напрямку руху: стрілки по смугах і синє табло над проїздом */
  const yc = (y0 + y1) / 2, ar = (x, y, d) => {
    flat([[x - .15, y - d * 1.6, .04], [x + .15, y - d * 1.6, .04], [x + .15, y + d * .5, .04], [x - .15, y + d * .5, .04]], '#f0f0f0');
    flat([[x - .65, y + d * .5, .04], [x + .65, y + d * .5, .04], [x, y + d * 1.9, .04]], '#f0f0f0');
  };
  if (dd < 150) for (const yy of [yc - 26, yc, yc + 26]) { for (const x of [LIN, LOUT]) { ar(cx + x, yy, 1); ar(cx - x, yy, -1); } }
  if (dd > 230) return;
  const N = 24, zz = k => { const t = 2 * k / N - 1; return 23 * (1 - t * t); }, yy = k => y0 + 3 + (y1 - y0 - 6) * k / N;
  for (const [k, sd, txt] of [[3, -1, '⬆ ЦЕНТР · ВОКЗАЛ'], [N - 3, 1, '⬆ СТАРЕ МІСТО · РИНОК']]) {       /* sd — куди дивиться табло (до водія, що в’їжджає) */
    const z = zz(k), y = yy(k);
    box(cx, y - sd * .02, 0, 9.4, .2, z - 3.9, z - 1.1, [14, 66, 124]);
    for (const e of [-3.6, 3.6]) box(cx + e, y, 0, .12, .12, z - 1.1, z - .3, [120, 126, 136]);
    decal(cx, y + sd * .2, z - 3.7, 9, 2.4, 0, sd, board('dir' + k, txt, '#14427c', 512, 128), { lit: .45 });
  }
}
function arch(cx, y0, y1, mini, dd) {
  const H = 23, ya = y0 + 3, yb = y1 - 3, N = mini ? 10 : 24, xr = z => 12.9 - 3.8 * (z / H), yy = k => ya + (yb - ya) * k / N, zz = k => { const t = 2 * k / N - 1; return H * (1 - t * t); };
  const steel = [236, 239, 244], steel2 = [206, 212, 220], rope = [130, 136, 146], t = S.time, nl = nightV;
  for (const e of [-1, 1]) {
    for (let k = 0; k < N; k++) strut(cx + e * xr(zz(k)), yy(k), zz(k), cx + e * xr(zz(k + 1)), yy(k + 1), zz(k + 1), 1.2, 1.6, steel);
    for (const yEnd of [ya, yb]) box(cx + e * 12.9, yEnd + (yEnd === ya ? 1.4 : -1.4), 0, 2.6, 5.2, 0, 3.2, [196, 194, 186]);   /* п'яти арки */
  }
  if (mini) return;
  for (let k = 2; k <= N - 2; k += 2) for (const e of [-1, 1]) if (dd < 260) strut(cx + e * xr(zz(k)), yy(k), zz(k), cx + e * 12.9, yy(k), .5, .15, .15, rope);   /* підвіски */
  for (let k = 3; k <= N - 3; k += 3) {                                         /* поперечні зв'язки над проїздом */
    const z = zz(k), w = xr(z); box(cx, yy(k), 0, 2 * w, .6, z - .3, z + .3, steel2);
    if (k + 3 <= N - 3 && dd < 220) { const z2 = zz(k + 3), w2 = xr(z2); strut(cx - w, yy(k), z, cx + w2, yy(k + 3), z2, .3, .3, steel2); strut(cx + w, yy(k), z, cx - w2, yy(k + 3), z2, .3, .3, steel2); }
  }
  const km = N / 2, zm = zz(km), wm = xr(zm) - .9;                              /* табло на вершині арки */
  box(cx, yy(km), 0, 2 * wm, .3, zm - 3.6, zm - .9, [22, 56, 96]);
  for (const sd of [-1, 1]) decal(cx, yy(km) + sd * .24, zm - 3.4, 2 * wm - .6, 2.3, 0, sd, board('arch', '🌉 АРОЧНИЙ МІСТ', '#14406e'), { lit: .5 });
  if (nl > .2) for (let k = 1; k < N; k++) for (const e of [-1, 1]) {            /* нічна підсвітка арки: кольорова хвиля */
    const z = zz(k), x = cx + e * xr(z), y = yy(k), c = [150 + 90 * Math.sin(t * .9 + k * .35), 170 + 70 * Math.sin(t * 1.2 + k * .35 + 2), 235];
    box(x, y, 0, .5, .5, z + .7, z + 1.2, c, { lit: nl });
    if (k % 2 === 0 && dd < 200) lamp3(x, y, z + .95, 2.2, c, .75 * nl);
  }
}
function world(mini, ci, cj) {
  const sn = S.season, R = mini ? 2 : 3;
  /* земля: квартали */
  for (let i = ci - R; i < ci + R; i++) for (let j = cj - R; j < cj + R; j++) {
    const x0 = i * B + RW, x1 = (i + 1) * B - RW, y0 = j * B + RW, y1 = (j + 1) * B - RW;
    if (j === RJ) continue;                                    /* тут річка: малюється в river() */
    rect(x0, y0, x1, y1, sn === 2 ? '#d3dade' : '#aaa9a4', 0);
    if (isMall(i, j)) continue;
    if (isWater(i, j)) lake(x0 + 4.5, y0 + 4.5, x1 - 4.5, y1 - 4.5, i, j);
    else rect(x0 + 6.5, y0 + 6.5, x1 - 6.5, y1 - 6.5, sn === 2 ? '#eef3f6' : sn === 1 ? '#8f8238' : '#558f47', .004);
  }
  const rc = sn === 2 ? '#6b6f78' : raining() ? '#34373e' : '#4b4b50';
  if (Math.abs(CY - (RJ + .5) * B) < (mini ? 200 : 340)) {              /* річка та мости */
    river(ci, mini); const bl = []; for (let i = ci - R; i <= ci + R; i++) bl.push(i); bl.sort((a, b) => Math.abs(b * B - CX) - Math.abs(a * B - CX)); for (const i of bl) bridge(i, mini);
  }
  for (let i = ci - R; i <= ci + R; i++) rect(i * B - rwV(i), CY - 380, i * B + rwV(i), CY + 380, rc, .018);
  for (let j = cj - R; j <= cj + R; j++) rect(CX - 380, j * B - rwH(j), CX + 380, j * B + rwH(j), rc, .018);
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
        const x = vert ? cx + e * (rwV(i) + 4.2) : cx + t, y = vert ? cy + t : cy + e * (rwH(j) + 4.2);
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
/* розмітка ділянки між перехрестями: звичайна вулиця (1.5 / 1.1) або проспект (1.3 + 1.5 + стрілки 1.18) */
function arrowM(x, y, fx, fy, kind) {
  const rx = fy, ry = -fx, P = (u, v) => [x + rx * u + fx * v, y + ry * u + fy * v, .036], q = pts => flat(pts.map(p => P(p[0], p[1])), '#ececec');
  q([[-.14, -2.8], [.14, -2.8], [.14, .9], [-.14, .9]]); q([[-.55, .9], [.55, .9], [0, 2.2]]);
  const s = kind === 'l' ? -1 : 1; q([[0, -.85], [0, -.45], [s * .95, .45], [s * .95, .05]]); q([[s * .62, .62], [s * 1.38, .58], [s * 1.25, -.25]]);
}
function segMarks(i, j, vert, dd) {
  const cx = i * B, cy = j * B, av = vert ? AVV(i) : AVH(j), w = av ? RA : RW;
  const a0 = vert ? rwH(j) : rwV(i), a1 = B - (vert ? rwH(j + 1) : rwV(i + 1));
  const s0 = vert ? slOf(i, j, 'v') : slOf(i, j, 'h'), s1 = B - (vert ? slOf(i, j + 1, 'v') : slOf(i + 1, j, 'h'));
  const Rr = (t0, t1, l0, l1, c) => vert ? rect(cx + l0, cy + t0, cx + l1, cy + t1, c, .03) : rect(cx + t0, cy + l0, cx + t1, cy + l1, c, .03);
  for (const e of [-1, 1]) Rr(a0, a1, e * (w - .5) - .1, e * (w - .5) + .1, '#eee');
  if (!av) {
    const cA = vert ? AVH(j) : AVV(i), cB = vert ? AVH(j + 1) : AVV(i + 1), sA = cA ? s0 + 20 : s0 + 2, sB = cB ? s1 - 20 : s1 - 2;
    if (cA) Rr(s0, sA, -.1, .1, '#fff'); if (cB) Rr(sB, s1, -.1, .1, '#fff');
    for (let t = sA; t < sB - 3; t += 8) Rr(t, Math.min(t + 3, sB), -.1, .1, '#fff');
    return;
  }
  for (const e of [-.22, .22]) Rr(s0, s1, e - .08, e + .08, '#fff');
  for (const e of [-1, 1]) { const l = e * LDIV; Rr(s0, s0 + 20, l - .08, l + .08, '#fff'); Rr(s1 - 20, s1, l - .08, l + .08, '#fff'); for (let t = s0 + 23; t < s1 - 24; t += 9) Rr(t, t + 3, l - .08, l + .08, '#fff'); }
  if (dd > 170) return;
  const sd = vert ? 1 : -1, W_ = (t, l) => vert ? [cx + l, cy + t] : [cx + t, cy + l], f = vert ? [0, 1] : [1, 0];
  for (const t of [s1 - 9, s1 - 33]) { let p = W_(t, sd * LIN); arrowM(p[0], p[1], f[0], f[1], 'l'); p = W_(t, sd * LOUT); arrowM(p[0], p[1], f[0], f[1], 'r'); }
  for (const t of [s0 + 9, s0 + 33]) { let p = W_(t, -sd * LIN); arrowM(p[0], p[1], -f[0], -f[1], 'l'); p = W_(t, -sd * LOUT); arrowM(p[0], p[1], -f[0], -f[1], 'r'); }
}
function street(i, j) {
  const cx = i * B, cy = j * B, dd = Math.hypot(cx - CX, cy + 55 - CY), sn = S.season; if (dd > 210) return;
  const tun = tunAt(i, j);
  if (rule(i, j, 'v') === 'round') { const ring = (r, z, c) => flat(Array.from({ length: 24 }, (_, k) => [cx + Math.sin(k * TAU / 24) * r, cy + Math.cos(k * TAU / 24) * r, z]), c); ring(3.9, .05, '#c8c8c8'); ring(3.4, .06, sn === 2 ? '#eef3f6' : '#4f8a45'); if (dd < 130) fir(cx, cy, .9); }
  segMarks(i, j, true, dd); segMarks(i, j, false, dd);
  drawDirt(i, j);
  if (dd < 150) for (let q = 0; q < 4; q++) {
    const hd = q * PI / 2, dx = Math.sin(hd), dy = Math.cos(hd), rx = Math.cos(hd), ry = -Math.sin(hd), P = (a, b, z = .04) => [cx - dx * a + rx * b, cy - dy * a + ry * b, z];
    const ax = Math.abs(dx) > .5 ? 'h' : 'v', aw = armW(i, j, ax), cw = crossW(i, j, ax), sl = slOf(i, j, ax), b0 = aw > RW ? .4 : .2;
    flat([P(sl + .5, b0), P(sl + .5, aw - .2), P(sl - .1, aw - .2), P(sl - .1, b0)], '#fff');
    const ns = Math.ceil(aw / 1.3); for (let s = -ns; s < ns; s++) flat([P(cw + 2, s * 1.3 + .1), P(cw + 2, s * 1.3 + 1.1), P(cw + 5.5, s * 1.3 + 1.1), P(cw + 5.5, s * 1.3 + .1)], '#e8e8e8');
  }
  if (!tun) {
    if (segKind(cx, cy + 60) === 'bridge' && dd < 180) { const by0 = cy + rwH(j) + 2, by1 = cy + B - rwH(j + 1) - 2; for (const e of [-1, 1]) { const x = cx + e * (rwV(i) + .5); box(x, (by0 + by1) / 2, 0, .35, by1 - by0, 0, .35, [205, 200, 190]); box(x, (by0 + by1) / 2, 0, .2, by1 - by0, 1, 1.15, [60, 90, 110]); for (let y = by0; y <= by1; y += 2.5) if (Math.abs(y - CY) < 90) box(x, y, 0, .14, .14, .3, 1.05, [60, 90, 110]); for (let y = by0; y <= by1; y += 24.5) { box(x, y, 0, .7, .7, 0, 2, [212, 206, 194]); if (!AVV(i)) lamp(x, y, 1, 0); } } }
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
    const y0 = cy + 60, xa = (i - 1) * B + rwV(i - 1), xb = (i + 1) * B - rwV(i + 1), a = Math.max(xa, CX - 70), b = Math.min(xb, CX + 70);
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
    const aw = armW(i, j, ax) + 1.2, sl = slOf(i, j, ax), px = cx - dx * (sl + 1) + rx * aw, py = cy - dy * (sl + 1) + ry * aw;
    if (rl === 'light') { const st = lightSt(i, j, ax), face = (CX - cx) * -dx + (CY - cy) * -dy > 0; lightB3(face ? st : '', px, py); }
    else if (rl === 'reg') { if (q === 0) regB3(lightSt(i, j, 'v'), cx + RW + 1.5, cy + RW + 1.5); }
    else signB(rl, px, py);
    const onAvA = isAv(ax, ax === 'v' ? i : j), toAv = isAv(ax === 'v' ? 'h' : 'v', ax === 'v' ? j : i);
    if (rl === 'light' && (onAvA || toAv) && dd < 140) { const cw = crossW(i, j, ax) + 1; lightB3((CX - cx) * -dx + (CY - cy) * -dy > 0 ? lightSt(i, j, ax) : '', cx + dx * cw - rx * aw, cy + dy * cw - ry * aw); }
    const t2 = onAvA ? 'limit60' : ['limit50', 'nopark', 'cross', 'limit50'][(hs(i, j, q) * 4) | 0], qx = cx - dx * (sl + 26) + rx * aw, qy = cy - dy * (sl + 26) + ry * aw;
    if (!inT(qx, qy) && segKind(qx, qy) !== 'bridge') signB(t2, qx, qy);
    if (onAvA && dd < 160) signB('lanes', cx - dx * (sl + 42) + rx * aw, cy - dy * (sl + 42) + ry * aw);
    if (toAv && !onAvA && rl !== 'light' && dd < 160) { const lx = cx - dx * (sl + 40) + rx * aw, ly = cy - dy * (sl + 40) + ry * aw; if (!inT(lx, ly) && segKind(lx, ly) !== 'bridge') signB(rl === 'stop' ? 'yds' : 'yd', lx, ly); }
    if (hs(i, j, 11 + q) > .85) { const vx = cx - dx * (SL + 55) + rx * (aw + .3), vy = cy - dy * (SL + 55) + ry * (aw + .3); if (!inT(vx, vy)) camB3(vx, vy); }
    if (hs(i, j, 8) > .88 && q === 0) { signB('school', cx + rwV(i) + 1.5, cy + rwH(j) + 3); signB('limit20', cx + rwV(i) + 1.5, cy + rwH(j) + 6); }
  }
}

function flush(arr, t, vb, up) {
  if (!arr.n) return;
  GL.bindTexture(GL.TEXTURE_2D, t); GL.bindBuffer(GL.ARRAY_BUFFER, vb || VBO);
  if (!vb || up) GL.bufferData(GL.ARRAY_BUFFER, arr.a.subarray(0, arr.n), GL.STREAM_DRAW);
  GL.vertexAttribPointer(A.p, 3, GL.FLOAT, false, 44, 0); GL.vertexAttribPointer(A.t, 2, GL.FLOAT, false, 44, 12); GL.vertexAttribPointer(A.c, 4, GL.FLOAT, false, 44, 20); GL.vertexAttribPointer(A.lit, 1, GL.FLOAT, false, 44, 36); GL.vertexAttribPointer(A.sf, 1, GL.FLOAT, false, 44, 40);
  GL.drawArrays(GL.TRIANGLES, 0, arr.n / STRIDE);
}
/* ---------- кольори неба та світла за висотою сонця ---------- */
/* висота°, зеніт, горизонт, пряме світло, розсіяне світло, хмари освітлені, хмари в тіні */
const SKYK = [
  [-30, [3, 6, 20], [13, 21, 45], [0, 0, 0], [1, 1, 1], [44, 52, 80], [18, 24, 44]],
  [-9, [14, 22, 62], [62, 52, 98], [0, 0, 0], [.94, .93, 1.04], [98, 78, 120], [32, 34, 66]],
  [-2, [40, 62, 128], [226, 108, 96], [0, 0, 0], [.8, .72, .88], [255, 122, 112], [78, 62, 112]],
  [3, [68, 102, 172], [255, 146, 76], [.66, .30, .08], [.75, .65, .78], [255, 166, 92], [126, 86, 128]],
  [11, [84, 136, 206], [250, 192, 132], [.66, .42, .18], [.74, .68, .76], [255, 214, 160], [160, 134, 160]],
  [24, [76, 142, 224], [198, 218, 232], [.46, .40, .31], [.71, .73, .80], [255, 250, 240], [182, 196, 218]],
  [55, [64, 134, 224], [180, 212, 240], [.38, .37, .33], [.74, .77, .83], [255, 255, 255], [188, 204, 226]]];
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
function lightNow() {
  const A_ = sunAng(); let n = 1; while (n < SKYK.length - 1 && SKYK[n][0] < A_.el) n++;
  const a = SKYK[n - 1], b = SKYK[n], k = Math.max(0, Math.min(1, (A_.el - a[0]) / (b[0] - a[0])));
  const L_ = { el: A_.el, az: A_.az, u: A_.u, zen: mix3(a[1], b[1], k), hor: mix3(a[2], b[2], k), sun: mix3(a[3], b[3], k), amb: mix3(a[4], b[4], k), cl: mix3(a[5], b[5], k), cd: mix3(a[6], b[6], k) };
  if (A_.u < 100 || A_.u > 320) { const d = Math.max(0, 1 - Math.abs(A_.el - 3) / 12); L_.hor = mix3(L_.hor, [255, 152, 158], d * .5); L_.cl = mix3(L_.cl, [255, 168, 176], d * .4); }
  const cover = cloudCover(), oc = Math.max(0, Math.min(1, (cover - .5) / .5)), nf = night(), br = 1 - nf * .88;
  if (oc > 0) {
    L_.zen = mix3(L_.zen, [104 * br, 118 * br, 140 * br + 5], oc); L_.hor = mix3(L_.hor, [166 * br + 6, 176 * br + 8, 190 * br + 14], oc * .92);
    L_.cl = mix3(L_.cl, [186 * br + 10, 193 * br + 12, 204 * br + 18], oc); L_.cd = mix3(L_.cd, [92 * br + 8, 102 * br + 10, 120 * br + 18], oc);
    L_.amb = mix3(L_.amb, [.86, .89, .94], oc * (1 - nf)); L_.sun = mix3(L_.sun, [0, 0, 0], oc * .94);
  }
  L_.cover = cover; L_.oc = oc; L_.nf = nf;
  const e = A_.el * Math.PI / 180, es = Math.max(6, A_.el) * Math.PI / 180;
  L_.dir = [Math.sin(A_.az) * Math.cos(e), Math.cos(A_.az) * Math.cos(e), Math.sin(e)];
  L_.sdir = [Math.sin(A_.az) * Math.cos(es), Math.cos(A_.az) * Math.cos(es), Math.sin(es)];   /* для тіней: сонце не нижче 6° */
  const v = Math.max(0, Math.min(1, (A_.u - SUNSET) / (DAY - SUNSET))), maz = (-30 + 52 * v) * Math.PI / 180, mel = (7.6 + 2.6 * Math.sin(Math.PI * v)) * Math.PI / 180;
  L_.moon = [Math.sin(maz) * Math.cos(mel), Math.cos(maz) * Math.cos(mel), Math.sin(mel)];
  return L_;
}

/* ---------- небо: градієнт, сонце, місяць, зорі, хмари ---------- */
let SKYP, SKYU = {}, SKYB;
function skyInit() {
  SKYP = mkProg(`attribute vec2 q;void main(){gl_Position=vec4(q,0.0,1.0);}`, `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec4 view,vp;uniform vec3 zen,hor,sunD,moonD,cl,cd;uniform float nf,cover,oc,tm,el,fogk;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.0,a=0.52;for(int k=0;k<5;k++){s+=a*noise(p);p=p*2.07+vec2(17.3,9.1);a*=0.5;}return s;}
void main(){
 float sx=gl_FragCoord.x,sy=vp.y-(gl_FragCoord.y-vp.z);
 float r=(sx-vp.x*0.5)/view.z,u=(view.w-sy)/view.z;
 vec3 d=normalize(vec3(r*view.y+view.x,-r*view.x+view.y,u));
 float z=max(d.z,0.0);
 vec3 col=mix(hor,zen,pow(smoothstep(0.0,0.62,z),0.62));
 float cs=max(dot(d,sunD),0.0),clear=1.0-oc;
 float dusk=clamp(1.0-abs(el-2.0)/13.0,0.0,1.0);
 vec2 hd=normalize(d.xy+0.00001),hs_=normalize(sunD.xy+0.00001);
 float side=pow(max(dot(hd,hs_),0.0),3.0);
 col=mix(col,vec3(1.0,0.46,0.16),side*exp(-z*6.5)*dusk*0.85*clear);
 col+=vec3(0.55,0.12,0.30)*exp(-pow((z-0.2)*6.0,2.0))*dusk*0.28*clear;
 vec3 sunTint=mix(vec3(1.0,0.38,0.10),vec3(1.0,0.95,0.78),clamp(el/22.0,0.0,1.0));
 float up=smoothstep(-4.0,1.0,el);
 col+=sunTint*(pow(cs,10.0)*0.22+pow(cs,90.0)*0.38+pow(cs,900.0)*0.5)*clear*up;
 float disk=smoothstep(0.99935,0.99956,cs)*clear*up;
 col=mix(col,sunTint*1.15+vec3(0.0,0.05,0.04),disk);
 float night=nf*(1.0-fogk);
 if(night>0.02&&d.z>0.0){
  vec2 g=vec2(atan(d.x,d.y),asin(clamp(d.z,-1.0,1.0)))*58.0;
  for(int n=0;n<2;n++){
   float sc=n==0?1.0:2.3;vec2 gg=g*sc,c=floor(gg);float h=h21(c+float(n)*31.7);
   if(h>(n==0?0.86:0.9)){
    vec2 pos=c+0.5+(vec2(h21(c+3.1),h21(c+7.7))-0.5)*0.6;
    float big=h21(c+11.3),rad=n==0?0.07+big*big*0.13:0.11;
    float st=smoothstep(rad,rad*0.2,length(gg-pos));
    float tw=0.78+0.22*sin(tm*(1.5+big*3.0)+h*60.0);
    vec3 tint=mix(vec3(0.75,0.83,1.0),vec3(1.0,0.9,0.72),h21(c+5.5));
    col+=tint*st*tw*night*(n==0?0.65+big*0.8:0.42)*smoothstep(0.015,0.16,d.z);
   }
  }
  float band=dot(d,normalize(vec3(0.62,-0.35,0.70)));
  float mw=exp(-band*band*22.0)*(0.35+fbm(d.xy*7.0+d.z*5.0));
  col+=vec3(0.30,0.34,0.55)*mw*0.2*night*smoothstep(0.03,0.3,d.z);
  float md=acos(clamp(dot(d,moonD),-1.0,1.0)),R=0.028;
  col+=vec3(0.45,0.55,0.80)*(exp(-md*22.0)*0.28+exp(-md*5.0)*0.06)*night;
  if(md<R*1.1){
   vec3 mr=normalize(cross(moonD,vec3(0.0,0.0,1.0))),mu=cross(mr,moonD);
   vec2 m=vec2(dot(d,mr),dot(d,mu))/R;
   float edge=smoothstep(1.02,0.95,length(m));
   float spots=fbm(m*2.3+4.0),cr=smoothstep(0.55,0.75,noise(m*5.0+9.0));
   vec3 mc=vec3(0.96,0.95,0.86)*(0.72+0.42*spots)-cr*0.09;
   float shade=smoothstep(-0.25,0.35,m.x+0.55*sqrt(max(0.0,1.0-m.y*m.y)));
   col=mix(col,mc*(0.16+0.84*shade),edge*night);
  }
 }
 if(d.z>0.0){
  vec2 p=d.xy/(d.z+0.13);
  float n=fbm(p*1.15+vec2(tm*0.008,tm*0.003));
  float thr=mix(0.78,0.14,cover);
  float dens=smoothstep(thr,thr+0.24,n);
  dens=max(dens,oc*0.92)*smoothstep(0.0,0.09,d.z);
  float shapeL=fbm(p*1.15+vec2(tm*0.008,tm*0.003)-hs_*0.12);
  float lit=clamp(0.55+(n-shapeL)*3.2+side*0.25*clear,0.0,1.0);
  lit=mix(lit,fbm(p*2.6-vec2(tm*0.02,0.0))*0.9,oc);
  vec3 cc=mix(cd,cl,lit);
  cc+=sunTint*pow(cs,14.0)*0.35*clear*up*(1.0-dens*0.5);
  col=mix(col,cc,dens*mix(0.9,0.98,oc));
 }
 col=mix(col,hor,fogk*0.85);
 col+=(h21(gl_FragCoord.xy)-0.5)/255.0;
 gl_FragColor=vec4(col,1.0);}`, ['q']);
  for (const n of ['view', 'vp', 'zen', 'hor', 'sunD', 'moonD', 'cl', 'cd', 'nf', 'cover', 'oc', 'tm', 'el', 'fogk']) SKYU[n] = GL.getUniformLocation(SKYP, n);
  SKYB = GL.createBuffer(); GL.bindBuffer(GL.ARRAY_BUFFER, SKYB); GL.bufferData(GL.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), GL.STATIC_DRAW);
}
function drawSky(L_, w, h, fog) {
  if (!SKYP) skyInit();
  GL.useProgram(SKYP); GL.disable(GL.DEPTH_TEST); GL.disable(GL.BLEND);
  GL.bindBuffer(GL.ARRAY_BUFFER, SKYB); GL.enableVertexAttribArray(0); GL.vertexAttribPointer(0, 2, GL.FLOAT, false, 8, 0);
  const v3 = (n, c, k = 1) => GL.uniform3f(SKYU[n], c[0] / k, c[1] / k, c[2] / k);
  GL.uniform4f(SKYU.view, SIN, COS, FOC, HOR); GL.uniform4f(SKYU.vp, w, h, glc.height - h, 0);
  v3('zen', fog ? FOGC : L_.zen, 255); v3('hor', FOGC, 255); v3('sunD', L_.dir); v3('moonD', L_.moon); v3('cl', L_.cl, 255); v3('cd', L_.cd, 255);
  GL.uniform1f(SKYU.nf, L_.nf); GL.uniform1f(SKYU.cover, L_.cover); GL.uniform1f(SKYU.oc, L_.oc); GL.uniform1f(SKYU.tm, S.time % 3600); GL.uniform1f(SKYU.el, L_.el); GL.uniform1f(SKYU.fogk, fog ? 1 : 0);
  GL.drawArrays(GL.TRIANGLES, 0, 3);
  GL.useProgram(PRG); GL.enable(GL.BLEND);
}

/* ---------- карта тіней ---------- */
let SHP, SHU = {}, SHFB, SHTEX, SHSIZE = 0, shadowsOn = true;
const SHR = 58, SHD = 260;
function shadowInit() {
  const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  SHSIZE = Math.min(coarse ? 1024 : 2048, GL.getParameter(GL.MAX_TEXTURE_SIZE));
  SHP = mkProg(`attribute vec3 p;attribute vec2 t;attribute vec4 c;uniform vec3 lr,lu,ld,org;uniform vec2 rd;varying vec2 vt;varying float va;varying float vz;
void main(){float x=(dot(p,lr)-org.x)/rd.x,y=(dot(p,lu)-org.y)/rd.x,z=-(dot(p,ld)-org.z)/rd.y;vt=t;va=c.a;vz=z*0.5+0.5;gl_Position=vec4(x,y,z,1.0);}`, `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D s;varying vec2 vt;varying float va;varying float vz;
void main(){if(texture2D(s,vt).a*va<0.5)discard;vec3 e=fract(clamp(vz,0.0,0.999999)*vec3(1.0,255.0,65025.0));e-=e.yzz*vec3(1.0/255.0,1.0/255.0,0.0);gl_FragColor=vec4(e,1.0);}`, ['p', 't', 'c']);
  for (const n of ['lr', 'lu', 'ld', 'org', 'rd']) SHU[n] = GL.getUniformLocation(SHP, n);
  SHTEX = GL.createTexture(); GL.activeTexture(GL.TEXTURE1); GL.bindTexture(GL.TEXTURE_2D, SHTEX);
  GL.texImage2D(GL.TEXTURE_2D, 0, GL.RGBA, SHSIZE, SHSIZE, 0, GL.RGBA, GL.UNSIGNED_BYTE, null);
  for (const [k, v] of [[GL.TEXTURE_MIN_FILTER, GL.NEAREST], [GL.TEXTURE_MAG_FILTER, GL.NEAREST], [GL.TEXTURE_WRAP_S, GL.CLAMP_TO_EDGE], [GL.TEXTURE_WRAP_T, GL.CLAMP_TO_EDGE]]) GL.texParameteri(GL.TEXTURE_2D, k, v);
  GL.activeTexture(GL.TEXTURE0);
  SHFB = GL.createFramebuffer(); GL.bindFramebuffer(GL.FRAMEBUFFER, SHFB);
  const rb = GL.createRenderbuffer(); GL.bindRenderbuffer(GL.RENDERBUFFER, rb); GL.renderbufferStorage(GL.RENDERBUFFER, GL.DEPTH_COMPONENT16, SHSIZE, SHSIZE);
  GL.framebufferRenderbuffer(GL.FRAMEBUFFER, GL.DEPTH_ATTACHMENT, GL.RENDERBUFFER, rb);
  GL.framebufferTexture2D(GL.FRAMEBUFFER, GL.COLOR_ATTACHMENT0, GL.TEXTURE_2D, SHTEX, 0);
  if (GL.checkFramebufferStatus(GL.FRAMEBUFFER) !== GL.FRAMEBUFFER_COMPLETE) shadowsOn = false;
  GL.bindFramebuffer(GL.FRAMEBUFFER, null);
}
/* базис світла в координатах камери та прив’язка до сітки, щоб тіні не мерехтіли */
function shadowSetup(L_) {
  const s = L_.sdir, hl = Math.hypot(s[0], s[1]) || 1, r = [-s[1] / hl, s[0] / hl, 0], u = [s[1] * r[2] - s[2] * r[1], s[2] * r[0] - s[0] * r[2], s[0] * r[1] - s[1] * r[0]];
  const cam = v => [v[0] * COS - v[1] * SIN, v[2], v[0] * SIN + v[1] * COS];
  const C = [CX + SIN * 34, CY + COS * 34, 0], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], tx = 2 * SHR / SHSIZE;
  const rel = [C[0] - CX, C[1] - CY, -CZ], snap = v => { const w = dot(C, v); return dot(rel, v) + Math.floor(w / tx) * tx - w; };
  return { lr: cam(r), lu: cam(u), ld: cam(s), org: [snap(r), snap(u), dot(rel, s)] };
}
function shadowPass(M, list) {
  GL.bindFramebuffer(GL.FRAMEBUFFER, SHFB); GL.viewport(0, 0, SHSIZE, SHSIZE); GL.disable(GL.SCISSOR_TEST);
  GL.clearColor(1, 1, 1, 1); GL.enable(GL.DEPTH_TEST); GL.depthMask(true); GL.depthFunc(GL.LEQUAL); GL.clear(GL.COLOR_BUFFER_BIT | GL.DEPTH_BUFFER_BIT); GL.disable(GL.BLEND);
  GL.useProgram(SHP);
  GL.uniform3fv(SHU.lr, M.lr); GL.uniform3fv(SHU.lu, M.lu); GL.uniform3fv(SHU.ld, M.ld); GL.uniform3fv(SHU.org, M.org); GL.uniform2f(SHU.rd, SHR, SHD);
  for (let n = 0; n < 5; n++) GL.disableVertexAttribArray(n);
  for (const n of [0, 1, 2]) GL.enableVertexAttribArray(n);
  for (const q of list) {
    if (!q.arr.n) continue;
    GL.bindTexture(GL.TEXTURE_2D, q.t); GL.bindBuffer(GL.ARRAY_BUFFER, q.vb);
    if (q.up) GL.bufferData(GL.ARRAY_BUFFER, q.arr.a.subarray(0, q.arr.n), GL.STREAM_DRAW);
    GL.vertexAttribPointer(0, 3, GL.FLOAT, false, STRIDE * 4, 0); GL.vertexAttribPointer(1, 2, GL.FLOAT, false, STRIDE * 4, 12); GL.vertexAttribPointer(2, 4, GL.FLOAT, false, STRIDE * 4, 20);
    GL.drawArrays(GL.TRIANGLES, 0, q.arr.n / STRIDE);
  }
  GL.bindFramebuffer(GL.FRAMEBUFFER, null); GL.useProgram(PRG);
}
const VBOS = { solid: new Map(), no: new Map(), cast: new Map() };
const withVB = (m, store) => [...m].map(([t, arr]) => { let vb = store.get(t); if (!vb) store.set(t, vb = GL.createBuffer()); return { t, arr, vb, up: true }; });

/* ---------- плоскі м’які тіні під авто й людьми (щоб не «висіли» й уночі) ---------- */
function blob(x, y, h, w, l, a) {
  const s = Math.sin(h), c = Math.cos(h), P = (rx, f) => [x + c * rx * w / 2 + s * f * l / 2, y - s * rx * w / 2 + c * f * l / 2, .052];
  flat([P(-.7, 1), P(.7, 1), P(1, .78), P(1, -.78), P(.7, -1), P(-.7, -1), P(-1, -.78), P(-1, .78)], [6, 8, 18, a]);
}

/* ---------- калюжі та ґрунтовки ---------- */
function puddlesOn(x0, y0, rad, fn) {
  for (const vert of [true, false]) {
    const along = vert ? y0 : x0, cross = vert ? x0 : y0, ri = Math.round(cross / B);
    if (Math.abs(cross - ri * B) > rad + RW) continue;
    for (let k = Math.floor((along - rad) / 13); k <= Math.floor((along + rad) / 13); k++) {
      const q = hs(ri * 3 + (vert ? 0 : 7919), k, 201); if (q < .3) continue;
      const side = hs(k, ri, 202) > .5 ? 1 : -1, off = ri * B + side * (3.5 + (hs(k, ri, 203) - .5) * 3.4), pos = k * 13 + 3 + hs(ri, k, 204) * 7;
      const al = 1.7 + hs(k, ri, 205) * 2.6, ac = .85 + hs(ri, k, 206) * .95, x = vert ? off : pos, y = vert ? pos : off;
      const cx = Math.round(x / B), cy = Math.floor(y / B);
      if (vert && (tunAt(cx, cy) || dirtSeg(true, cx, cy) && onDirtSpan(y))) continue;
      if (!vert && dirtSeg(false, Math.floor(x / B), Math.round(y / B)) && onDirtSpan(x)) continue;
      if (fn(x, y, vert ? ac : al, vert ? al : ac, k + ri * 31)) return true;
    }
  }
  return false;
}
const puddleAt = (x, y) => onRoad(x, y) && puddlesOn(x, y, 4, (px, py, rx, ry) => ((x - px) / rx) ** 2 + ((y - py) / ry) ** 2 < 1);
const onDirtSpan = t => { const m = ((t % B) + B) % B; return m > SL + 6 && m < B - SL - 6; };
const DIRT = new Map();
function dirtSeg(vert, i, j) {
  const key = (vert ? 'v' : 'h') + i + ',' + j; let r = DIRT.get(key); if (r !== undefined) return r;
  if (vert) r = dist_(i, j) === 'private' && dist_(i - 1, j) === 'private' && hs(i, j, 207) > .3 && !(hs(i, j, 22) > .93) && !(hs(i, j, 9) > .93 || hs(i - 1, j, 9) > .93 || hs(i + 1, j, 9) > .93) && !(hs(i, j, 50) > .9 || hs(i, j, 31) > .8 || hs(i, j, 60) > .8 || hs(i, j, 1) > .6 || hs(i, j, 7) > .82) && !hasSTO(i, j) && !isMall(i, j) && !isMall(i - 1, j);
  else r = dist_(i, j) === 'private' && dist_(i, j - 1) === 'private' && hs(i, j, 208) > .4 && !(hs(j, 0, 30) > .72) && !isMall(i, j) && !isMall(i, j - 1);
  if (DIRT.size > 500) DIRT.clear(); DIRT.set(key, r); return r;
}
function dirtAt(x, y) {
  const ri = Math.round(x / B), rj = Math.round(y / B);
  if (Math.abs(x - ri * B) < RW) return onDirtSpan(y) && dirtSeg(true, ri, Math.floor(y / B));
  if (Math.abs(y - rj * B) < RW) return onDirtSpan(x) && dirtSeg(false, Math.floor(x / B), rj);
  return false;
}
function drawDirt(i, j) {
  for (const vert of [true, false]) {
    if (!dirtSeg(vert, i, j)) continue;
    const cx = i * B, cy = j * B, a = SL + 6, b = B - SL - 6, wetD = Math.min(1, S.wet || 0), snow = S.season === 2;
    const base = snow ? [196, 196, 190] : mix3([164, 128, 90], [104, 80, 58], wetD), rut = mul(base, .8), edge = mul(base, .9);
    const P = (c, t, z) => vert ? [cx + c, cy + t, z] : [cx + t, cy + c, z];
    const Q = (c0, c1, t0, t1, col_, z) => flat([P(c0, t0, z), P(c1, t0, z), P(c1, t1, z), P(c0, t1, z)], col_);
    Q(-RW, RW, a, b, base, .036);
    for (const c of [-4.3, -2.7, 2.7, 4.3]) Q(c - .26, c + .26, a, b, rut, .038);
    Q(-.35, .35, a, b, snow ? base : mix3(base, [112, 128, 70], .45), .038);
    for (let t = a; t < b; t += 2.4) {
      const px = vert ? cx : cx + t, py = vert ? cy + t : cy; if (Math.hypot(px - CX, py - CY) > 60) continue;
      for (const e of [-1, 1]) flat([P(e * RW, t, .037), P(e * (RW + .25 + hs(t | 0, e, 209) * .8), t + 1.2, .037), P(e * RW, t + 2.4, .037)], edge);
      for (let n = 0; n < 4; n++) { const c = (hs(t | 0, n, 210) - .5) * (RW * 2 - 1), tt = t + hs(n, t | 0, 211) * 2.2, sz = .08 + hs(n, i + j, 212) * .14; Q(c, c + sz, tt, tt + sz, mul(base, n % 2 ? 1.2 : .68), .039); }
    }
  }
}
function drawPuddles(L_) {
  const wet = S.wet || 0; if (wet < .04 || S.season === 2) return;
  const sky = mix3(L_.hor, L_.zen, .55), water = mix3([50, 56, 66], sky, .62), shine = mix3(sky, [255, 255, 255], .3 * (1 - L_.nf));
  puddlesOn(CX + SIN * 30, CY + COS * 30, 46, (x, y, rx, ry, id) => {
    const grow = .45 + .55 * Math.min(1, wet * 1.3), ring = (k, z, c, dx, dy) => flat(Array.from({ length: 14 }, (_, n) => { const a = n * TAU / 14, w = (.82 + hs(id, n, 213) * .34) * k * grow; return [x + dx + Math.sin(a) * rx * w, y + dy + Math.cos(a) * ry * w, z]; }), c);
    ring(1.14, .046, [30, 32, 40, .3 * Math.min(1, wet * 2)], 0, 0); ring(1, .047, [water[0], water[1], water[2], .86 * Math.min(1, wet * 1.6)], 0, 0); ring(.45, .048, [shine[0], shine[1], shine[2], .4 * Math.min(1, wet * 1.6)], rx * .12, ry * .18);
    if (raining() && Math.hypot(x - CX, y - CY) < 28) for (let n = 0; n < 2; n++) { const t = (S.time * 1.4 + hs(id, n) * 3) % 1, ph = Math.floor(S.time * 1.4 + hs(id, n) * 3), ox = (hs(id + ph, n, 214) - .5) * rx, oy = (hs(n, id + ph, 215) - .5) * ry, R_ = .06 + t * .34, c = [shine[0], shine[1], shine[2], .6 * (1 - t)]; for (let s = 0; s < 10; s++) { const a = s * TAU / 10, b = (s + 1) * TAU / 10; flat([[x + ox + Math.sin(a) * R_, y + oy + Math.cos(a) * R_, .049], [x + ox + Math.sin(b) * R_, y + oy + Math.cos(b) * R_, .049], [x + ox + Math.sin(b) * (R_ + .035), y + oy + Math.cos(b) * (R_ + .035), .049], [x + ox + Math.sin(a) * (R_ + .035), y + oy + Math.cos(a) * (R_ + .035), .049]], c); } }
    return false;
  });
}

/* ---------- частинки: іскри, бризки, пил, дим ---------- */
function splashSound(k) {
  if (!AC) return;
  try { const n = AC.sampleRate * .45 | 0, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2); const src = AC.createBufferSource(), f = AC.createBiquadFilter(), v = AC.createGain(); src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .6; v.gain.value = .04 + .14 * k; src.connect(f); f.connect(v); v.connect(AC.destination); src.start(); } catch (e) { }
}
const rnd = (a, b) => a + Math.random() * (b - a);
function emit(p) { if (parts.length < 800) parts.push(p); }
function wheelFx(dt) {
  S.splash = Math.max(0, (S.splash || 0) - dt);
  const wet = S.wet || 0, snow = S.season === 2;
  const one = (c, v, me) => {
    if (Math.abs(v) < 1.6) return;
    const s = Math.sin(c.h), co = Math.cos(c.h), dir = v < 0 ? -1 : 1, sp = Math.abs(v), soft = Math.min(1, sp / 14);
    for (const front of [1, -1]) for (const e of [-1, 1]) {
      const x = c.x + co * e * c.w * .47 + s * front * c.l * .33, y = c.y - s * e * c.w * .47 + co * front * c.l * .33;
      if (!snow && wet > .15 && puddleAt(x, y)) {
        const n = Math.floor(dt * (35 + sp * 17) * Math.min(1, wet * 1.5) + Math.random());
        for (let k = 0; k < n; k++) { const out = e * rnd(.6, 2.2 + sp * .16), fw = sp * rnd(.2, .55) * dir; emit({ k: 'w', x, y, z: .12, vx: co * out + s * fw, vy: -s * out + co * fw, vz: rnd(.8, 1.4 + soft * 3.4), l: rnd(.35, .75), m: .75, r: rnd(.05, .13) }); }
        if (sp > 6 && Math.random() < dt * 14) emit({ k: 'mi', x, y, z: .4, vx: co * e * 1.4 + s * sp * .3 * dir, vy: -s * e * 1.4 + co * sp * .3 * dir, vz: rnd(.5, 1.3), l: .7, m: .7, r: .4 });
        if (me && front === 1 && sp > 7 && !(S.inPud > 0)) { S.splash = .75; S.splashK = Math.min(1, sp / 18); S.splashE = e; splashSound(S.splashK); }
        if (me) S.inPud = .25;
      } else if (front === -1) {
        const road = onRoad(x, y), dirt = road && dirtAt(x, y), off = !road && !offOk(x, y) && !solidAt(x, y);
        if (dirt || off) {
          if (wet > .35 && !snow) { if (Math.random() < dt * sp * 2.4) emit({ k: 'm', x, y, z: .15, vx: -s * dir * rnd(.5, 2.5) + co * e * rnd(0, 1.4), vy: -co * dir * rnd(.5, 2.5) - s * e * rnd(0, 1.4), vz: rnd(.8, 2.6) * soft + .5, l: rnd(.4, .8), m: .8, r: rnd(.06, .13) }); }
          else { const n = Math.floor(dt * (9 + sp * 3.4) + Math.random()); for (let k = 0; k < n; k++) emit({ k: 'd', x: x + rnd(-.2, .2), y: y + rnd(-.2, .2), z: .25, vx: -s * dir * sp * rnd(.02, .2) + co * e * rnd(0, .9), vy: -co * dir * sp * rnd(.02, .2) - s * e * rnd(0, .9), vz: rnd(.25, 1.1), l: rnd(1, 2.1), m: 2.1, r: rnd(.36, .62) * (.6 + soft * .65) }); }
        } else if (!snow && wet > .55 && road && sp > 11 && Math.random() < dt * sp * .9) emit({ k: 'mi', x, y, z: .3, vx: s * dir * sp * .25 + rnd(-.6, .6), vy: co * dir * sp * .25 + rnd(-.6, .6), vz: rnd(.3, 1), l: .6, m: .6, r: .35 });
      }
    }
  };
  S.inPud = Math.max(0, (S.inPud || 0) - dt);
  one({ x: S.x, y: S.y, h: S.h, w: S.car.w, l: S.car.l }, S.speed / 3.6, true);
  for (const c of cars) if (!c.cyc && Math.abs(c.x - S.x) < 45 && Math.abs(c.y - S.y) < 45) one(c, c.v || 0, false);
}
function stepParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz || 0) * dt;
    if (p.s) { p.vz -= 11 * dt; if (p.z < .04 && p.vz < 0) { p.z = .04; p.vz = -p.vz * .38; p.vx *= .72; p.vy *= .72; } }
    else if (p.k === 'w' || p.k === 'm') p.vz -= 9.8 * dt;
    else { const f = Math.pow(p.k === 'd' ? .22 : .45, dt); p.vx *= f; p.vy *= f; if (p.k === 'd') p.vz *= Math.pow(.4, dt); }
    if (p.l <= 0 || p.z < 0) parts.splice(i, 1);
  }
}
function burst(x, y, n) {
  for (let k = 0; k < n * 2.6; k++) { const a = Math.random() * TAU, v = rnd(2, 11); emit({ s: true, x: x + rnd(-.3, .3), y: y + rnd(-.3, .3), z: rnd(.35, 1), vx: Math.sin(a) * v, vy: Math.cos(a) * v, vz: rnd(.5, 6), l: rnd(.3, 1.2), m: 1.2 }); }
  for (let k = 0; k < n * .6; k++) emit({ s: false, x, y, z: .5 + Math.random() * .6, vx: rnd(-3, 3), vy: rnd(-3, 3), vz: rnd(.4, 2), l: rnd(.8, 2.2), m: 2.2 });
  emit({ k: 'f', x, y, z: .8, vx: 0, vy: 0, vz: 0, l: .16, m: .16 });
}
function drawParts(L_) {
  if (!parts.length) return;
  const soft = newBuf(), day = 1 - L_.nf * .65, tint = [(L_.amb[0] + L_.sun[0] * .8) * day, (L_.amb[1] + L_.sun[1] * .8) * day, (L_.amb[2] + L_.sun[2] * .8) * day];
  const puff = (x, y, z, r, c, a) => { const hx = COS * r, hy = -SIN * r, P = [[x - hx, y - hy, z - r], [x + hx, y + hy, z - r], [x + hx, y + hy, z + r], [x - hx, y - hy, z + r]]; PSF = 2; for (const k of [0, 1, 2, 0, 2, 3]) vtx(soft, P[k], FULL[k][0], FULL[k][1], c, a, 1); };
  const C = (r, g_, b) => [Math.min(255, r * tint[0]), Math.min(255, g_ * tint[1]), Math.min(255, b * tint[2])];
  for (const p of parts) {
    const d = (p.x - CX) * SIN + (p.y - CY) * COS; if (d < .6 || d > 120) continue;
    const q = Math.max(0, Math.min(1, p.l / p.m));
    if (p.s) {
      const k = .035, tx = p.x - p.vx * k, ty = p.y - p.vy * k, tz = p.z - p.vz * k, dx = p.x - tx, dy = p.y - ty, dz = p.z - tz, vx = p.x - CX, vy = p.y - CY, vz = p.z - CZ;
      let sx = dy * vz - dz * vy, sy = dz * vx - dx * vz, sz = dx * vy - dy * vx; const m = .022 / (Math.hypot(sx, sy, sz) || 1); sx *= m; sy *= m; sz *= m;
      poly([[tx, ty, tz], [p.x - sx, p.y - sy, p.z - sz], [p.x + dx * .12, p.y + dy * .12, p.z + dz * .12], [p.x + sx, p.y + sy, p.z + sz]], [255, 120 + q * 130, 20 + q * 120], { add: 1, a: Math.min(1, q * 2.2) });
      if (d < 40) lamp3(p.x, p.y, p.z, .11, [255, 170, 60], q * .9);
    } else if (p.k === 'f') { lamp3(p.x, p.y, p.z, 2.4, [255, 190, 90], q * .9); lamp3(p.x, p.y, p.z, .8, [255, 250, 220], q); }
    else if (p.k === 'w') puff(p.x, p.y, p.z, p.r * 1.5, C(214, 232, 248), .95 * Math.min(1, q * 2));
    else if (p.k === 'm') puff(p.x, p.y, p.z, p.r * 1.4, C(98, 70, 46), Math.min(1, q * 2.4));
    else if (p.k === 'mi') puff(p.x, p.y, p.z, p.r * (1 + (1 - q) * 2.4), C(205, 216, 228), .34 * q);
    else if (p.k === 'd') puff(p.x, p.y, p.z + p.r * (1 - q), p.r * (1 + (1 - q) * 2.8), C(...(S.season === 2 ? [232, 236, 242] : [222, 194, 152])), .72 * q);
    else if (p.k === 'sk') puff(p.x, p.y, p.z, .28 + (1 - q) * 1.0, C(52, 52, 56), .62 * Math.min(1, q * 1.6));
    else if (p.k === 'sw') puff(p.x, p.y, p.z, .25 + (1 - q) * 1.1, C(226, 230, 234), .5 * Math.min(1, q * 1.6));
    else puff(p.x, p.y, p.z, .3 + (1 - q) * .8, [115, 115, 118], Math.min(.8, q));
  }
  if (soft.n) glass_.push({ t: GLOWT, arr: soft, d: 0 });
}
/* краплі на склі, коли заїхав у калюжу (вид із салону) */
function splashOverlay(w, h) {
  if (!(S.splash > 0) || S.view === 2) return;
  const t = .75 - S.splash, k = S.splashK || .5, e = S.splashE || 1, a = Math.min(1, S.splash * 2.2);
  for (let n = 0; n < 150 * k; n++) {
    const bx = w * (.5 + e * (.12 + hs(n, 1, 220) * .38)), vx = e * w * (hs(n, 2, 221) - .25) * .55, vy = h * (1 + hs(n, 3, 222) * 1.5) * (.5 + k * .5);
    const x = bx + vx * t, y = h * .96 - vy * t + h * 1.55 * t * t, r = 2.5 + hs(n, 4, 223) * 9 * k;
    X.fillStyle = 'rgba(228,240,255,' + (a * (.4 + hs(n, 5, 224) * .5)) + ')'; X.beginPath(); X.ellipse(x, y, r * .7, r * (1.1 + t), -e * .35, 0, TAU); X.fill();
  }
}

function render(cx2, w, h, cam, foc, mini) {
  if (!GL) return;
  if (!PRG) glInit();
  CX = cam.x; CY = cam.y; CZ = cam.z; SIN = Math.sin(cam.yaw); COS = Math.cos(cam.yaw); FOC = foc; W2 = w / 2; HOR = h * (cam.hor || .5);
  ground_.clear(); solid_.clear(); solidNo_.clear(); cast_.clear(); glass_.length = 0; glow_.length = 0; poolN = 0; CASTONLY = false;
  const fog = foggy(), wet = raining(), nf = night(), sn = S.season, tk = segKind(CX, CY) === 'tunnel'; nightV = nf;
  const L_ = lightNow();
  FOGD = fog ? 90 : 420; FOGC = fog ? mix3([196, 200, 206], [16, 22, 42], nf * .9) : L_.hor;
  SUNW = L_.sdir; GSF = .62 + .38 * L_.sdir[2]; SUNSIDE = [Math.cos(L_.az), -Math.sin(L_.az)];
  CASTING = shadowsOn && !mini && !fog && Math.max(...L_.sun) > .05;
  rect(CX - 640, CY - 640, CX + 640, CY + 640, sn === 2 ? '#e4eaee' : sn === 1 ? '#857b50' : '#6f8a64', -.02);
  const ci = Math.round(CX / B), cj = Math.round(CY / B);
  world(mini, ci, cj);
  for (const c of cars) if (Math.hypot(c.x - CX, c.y - CY) < (mini ? 150 : 260)) { if (c.cyc) cycB3(c, c.x, c.y); else carItems(c, mini); }
  for (const o of STAT) if (Math.hypot(o.x - CX, o.y - CY) < (mini ? 70 : 150)) { if (o.pillar) { box(o.x, o.y, 0, .55, .55, 0, 4.4, [120, 122, 134]); box(o.x, o.y, 0, .6, .6, .35, .75, [244, 196, 30], { lit: .4 }); box(o.x, o.y, 0, .59, .59, 1.1, 1.3, [20, 20, 24]); if (!mini) { box(o.x, o.y, 0, .24, 10.6, 4.25, 4.45, [74, 76, 90]); box(o.x, o.y, 0, .12, 3, 4.12, 4.25, [150, 240, 255], { lit: 1 }); } } else if (o.isle) { box(o.x, o.y, 0, o.w, o.l, 0, .3, [196, 192, 182]); box(o.x, o.y, 0, o.w - .35, o.l - .35, .3, .38, S.season === 2 ? [236, 242, 246] : [82, 140, 66]); if (!mini) { if (o.small) bush(o.x, o.y, .7); else plant(o.x, o.y, .75, Math.abs(o.y | 0) % 5 + 1); if (!o.small) { bush(o.x, o.y - 2.4, .6); bush(o.x, o.y + 2.4, .6); } } } else if (o.ob) { box(o.x, o.y, 0, o.w * .35, o.l, .25, 1, (o.y / 5 | 0) % 2 ? [235, 120, 20] : [240, 240, 240]); cone(o.x - 1.1, o.y, .4, 0, .9, [240, 110, 20], 6); } else carItems(o, mini || Math.hypot(o.x - CX, o.y - CY) > 55); }
  surDraw(mini);
  if (!mini) drawPuddles(L_);
  if (CASTING && S.view !== 2) { CASTONLY = true; carItems({ x: S.x, y: S.y, h: S.h, ty: S.car.ty, w: S.car.w, l: S.car.l, col: S.car.col, brake: false, dmg: 0 }, true); CASTONLY = false; }
  for (const t of trams) for (let k = 0; k < 3; k++) { const tx = t.x - t.dir * k * 8.6; box(tx, t.y, PI / 2, 2.4, 8.4, .5, 3.4, k ? [235, 235, 240] : [215, 45, 45]); box(tx, t.y, PI / 2, 2.46, 8, 1.6, 2.6, [60, 85, 115]); box(tx, t.y, PI / 2, 2.2, 7, .15, .5, [30, 30, 34]); }
  if (S.pol) { carItems(S.pol.car, mini); if (!mini) regB3('y', S.pol.x, S.pol.y); }
  if (S.view === 2 && !mini) carItems({ x: S.x, y: S.y, h: S.h, ty: S.car.ty, w: S.car.w, l: S.car.l, col: S.car.col, brake: !!keys.ArrowDown, dmg: S.dmg, hz: S.haz }, false);
  if (!mini) {
    ownDents();
    for (const b of birds) bill(b.x, b.y, b.z, 'bird' + (b.fl ? (S.time * 8 | 0) % 2 : 2), .5, .4, 80, (x, y, k) => { X.strokeStyle = '#555'; X.lineWidth = 3; const wv = b.fl && (S.time * 8 | 0) % 2 ? .14 * k : .03 * k; X.beginPath(); X.moveTo(x - .2 * k, y - .15 * k - wv); X.lineTo(x, y - .1 * k); X.lineTo(x + .2 * k, y - .15 * k - wv); X.stroke(); circ(x, y - .1 * k, .08 * k, '#7d818a'); });
    for (const w_ of walkers) if (Math.hypot(w_.x - CX, w_.y - CY) < 100) { pedB3(w_, w_.x, w_.y); if (w_.dog) pedB3({ k: 3, col: '#a0713f', ph: w_.ph }, w_.x + .8, w_.y + w_.dir * .9); }
    for (const p of peds) pedB3(p, p.x, p.y);
    drawParts(L_);
    if (S.season === 2 || S.season === 1) seasonGround();
  }
  /* ---- вивід на відеокарту ---- */
  const dpr = 1; if (glc.width < w * dpr || glc.height < h * dpr) { glc.width = Math.max(glc.width, w); glc.height = Math.max(glc.height, h); }
  GL.viewport(0, glc.height - h, w, h); GL.enable(GL.SCISSOR_TEST); GL.scissor(0, glc.height - h, w, h);
  const lists = { solid: withVB(solid_, VBOS.solid), no: withVB(solidNo_, VBOS.no), cast: withVB(cast_, VBOS.cast) };
  let M = null;
  if (CASTING) { M = shadowSetup(L_); shadowPass(M, lists.solid.concat(lists.cast)); for (const q of lists.solid) q.up = false; }
  GL.viewport(0, glc.height - h, w, h); GL.enable(GL.SCISSOR_TEST); GL.scissor(0, glc.height - h, w, h);
  GL.clearColor(FOGC[0] / 255, FOGC[1] / 255, FOGC[2] / 255, 1); GL.depthMask(true); GL.clear(GL.COLOR_BUFFER_BIT | GL.DEPTH_BUFFER_BIT);
  /* небо */
  for (let n = 1; n < 5; n++) GL.disableVertexAttribArray(n);
  drawSky(L_, w, h, fog);
  GL.activeTexture(GL.TEXTURE1); GL.bindTexture(GL.TEXTURE_2D, SHTEX); GL.activeTexture(GL.TEXTURE0);
  for (let n = 0; n < 5; n++) GL.enableVertexAttribArray(n);
  GL.uniform4f(U.k, 2 * FOC / w, 2 * FOC / h, 1 - 2 * HOR / h, 0); GL.uniform3f(U.fog, FOGC[0] / 255, FOGC[1] / 255, FOGC[2] / 255);
  GL.uniform1f(U.fd, FOGD); GL.uniform1f(U.dark, .7 * nf); GL.uniform1f(U.headl, S.lights && !(S.br.hl && S.br.hr) && !mini ? 1 : 0); GL.uniform1f(U.add, 0); GL.uniform1f(U.cut, .01);
  GL.uniform3f(U.amb, L_.amb[0], L_.amb[1], L_.amb[2]); GL.uniform3f(U.sunc, L_.sun[0], L_.sun[1], L_.sun[2]);
  GL.uniform1f(U.shOn, M ? 1 : 0); GL.uniform1f(U.texel, 1.35 / (SHSIZE || 2048));
  if (M) { GL.uniform3fv(U.lr, M.lr); GL.uniform3fv(U.lu, M.lu); GL.uniform3fv(U.ld, M.ld); GL.uniform3fv(U.org, M.org); GL.uniform2f(U.rd, SHR, SHD); } else GL.uniform2f(U.rd, SHR, SHD);
  GL.blendFunc(GL.SRC_ALPHA, GL.ONE_MINUS_SRC_ALPHA); GL.enable(GL.BLEND);
  GL.disable(GL.DEPTH_TEST);
  for (const z of [...ground_.keys()].sort((a, b) => a - b)) flush(ground_.get(z), WHITE);
  GL.enable(GL.DEPTH_TEST); GL.depthFunc(GL.LEQUAL);
  GL.disable(GL.BLEND); GL.uniform1f(U.cut, .5);
  for (const q of lists.solid) flush(q.arr, q.t, q.vb, q.up);
  for (const q of lists.no) flush(q.arr, q.t, q.vb, true);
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
function seasonGround() {
  const i0 = Math.round(CX / B), j0 = Math.round(CY / B);
  if (S.season === 2) {
    for (let k = Math.floor((CY - 70) / 24); k < (CY + 70) / 24; k++) if (iceAt(i0, k, true) && segKind(i0 * B, k * 24 + 5) !== 'tunnel') { rect(i0 * B - rwV(i0) + .6, k * 24, i0 * B + rwV(i0) - .6, k * 24 + 10, 'rgba(190,230,255,.55)', .045); rect(i0 * B + 1.5, k * 24 + 3, i0 * B + 5, k * 24 + 4, 'rgba(255,255,255,.7)', .046); }
    for (let k = Math.floor((CX - 70) / 24); k < (CX + 70) / 24; k++) if (iceAt(j0, k, false)) rect(k * 24, j0 * B - rwH(j0) + .6, k * 24 + 10, j0 * B + rwH(j0) - .6, 'rgba(190,230,255,.55)', .045);
    for (let y = Math.floor((CY - 45) / 4) * 4; y < CY + 45; y += 4) for (const e of [-1, 1]) { const x = i0 * B + e * (rwV(i0) + .35); if (!offOk(x, y) && !tunHill(x + e, y) && !isMall(Math.floor(x / B), Math.floor(y / B)) && Math.abs(y - Math.round(y / B) * B) > rwH(Math.round(y / B)) + 1) cone(x + e * .25, y + hs(y, e) * 1.5, .55 + hs(e, y) * .35, 0, .28 + hs(e, y) * .25, [296, 302, 308], 5, y); }
  } else for (let y = Math.floor((CY - 40) / 1.3) * 1.3; y < CY + 40; y += 1.3) { if (segKind(i0 * B, y) === 'tunnel') continue; const q = Math.round(y / 1.3), x = i0 * B + (hs(q, i0, 96) > .5 ? 1 : -1) * (4.8 + hs(q, i0, 97) * 4.5); rect(x, y, x + .22, y + .22, ['#d9831f', '#b5451b', '#e0b42b'][(hs(q, i0, 98) * 3) | 0], .05); }
}
function ownDents() {
  if (!(S.view === 2 && S.dmg > 8)) return;
  const s = Math.sin(S.h), co = Math.cos(S.h), n = Math.min(7, 1 + (S.dmg / 14 | 0)); for (let k = 0; k < n; k++) { const e = k % 2 ? 1 : -1, f = (hs(k, 3) - .5) * S.car.l * .8; box(S.x + co * e * (S.car.w * .5 + .02) + s * f, S.y - s * e * (S.car.w * .5 + .02) + co * f, S.h, .06, .35 + hs(k, 5) * .6, .5, .65 + hs(k, 7) * .2, [45, 30, 30]); } if (S.br.bumper) box(S.x - s * (S.car.l / 2 + .15), S.y - co * (S.car.l / 2 + .15), S.h + .22, S.car.w, .2, .2, .42, [25, 25, 28]);
}

/* ---------- приладова панель ---------- */
function gauge(c, cx, cy, r, max, val, step, lab, red, unit) {
  let gr = c.createRadialGradient(cx - r * .3, cy - r * .4, r * .1, cx, cy, r * 1.08); gr.addColorStop(0, '#b8c0c9'); gr.addColorStop(.5, '#444a52'); gr.addColorStop(1, '#0c0e11');
  c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, r + 6, 0, 7); c.fill();
  gr = c.createRadialGradient(cx, cy - r * .25, r * .1, cx, cy, r); gr.addColorStop(0, '#22334a'); gr.addColorStop(1, '#04070b');
  c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  const a0 = .75 * PI, a1 = 2.25 * PI, at = v => a0 + (a1 - a0) * v / max;
  if (red) { c.strokeStyle = 'rgba(235,50,50,.85)'; c.lineWidth = r * .07; c.beginPath(); c.arc(cx, cy, r * .9, at(red), a1); c.stroke(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineCap = 'butt';
  for (let v = 0; v <= max; v += step) {
    const a = at(v), rd = red && v >= red; c.strokeStyle = rd ? '#ff6a5a' : '#e8eef5'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8); c.lineTo(cx + Math.cos(a) * r * .94, cy + Math.sin(a) * r * .94); c.stroke();
    if (v + step / 2 < max) { const b2 = at(v + step / 2); c.strokeStyle = 'rgba(200,210,225,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx + Math.cos(b2) * r * .87, cy + Math.sin(b2) * r * .87); c.lineTo(cx + Math.cos(b2) * r * .94, cy + Math.sin(b2) * r * .94); c.stroke(); }
    c.fillStyle = rd ? '#ff8a7a' : '#dfe7f0'; c.font = '11px sans-serif'; c.fillText(lab ? v / 1000 : v, cx + Math.cos(a) * r * .66, cy + Math.sin(a) * r * .66);
  }
  c.fillStyle = '#8fa3b8'; c.font = '10px sans-serif'; c.fillText(unit, cx, cy + r * .56);
  if (!lab) { c.fillStyle = '#fff'; c.font = 'bold 20px sans-serif'; c.fillText(Math.round(val), cx, cy + r * .33); }
  const a = at(Math.min(val, max)), ca = Math.cos(a), sa = Math.sin(a);
  c.save(); c.shadowColor = 'rgba(255,70,50,.95)'; c.shadowBlur = 9; c.strokeStyle = '#ff4638'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - ca * r * .14, cy - sa * r * .14); c.lineTo(cx + ca * r * .86, cy + sa * r * .86); c.stroke(); c.restore();
  gr = c.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 8); gr.addColorStop(0, '#eee'); gr.addColorStop(1, '#555'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, 7, 0, 7); c.fill();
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
  if (Math.abs(x - i * B) < rwV(i)) { const k = Math.floor(y / 24); return iceAt(i, k, true) && y - k * 24 < 10; }
  if (Math.abs(y - j * B) < rwH(j)) { const k = Math.floor(x / 24); return iceAt(j, k, false) && x - k * 24 < 10; }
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
const clean = (i, j) => !AVV(i) && !railB(i - 1, j) && !(hs(i, j, 9) > .93) && !tunB(i - 1, j) && !tunB(i, j);
const quiet = (i, j) => clean(i, j) && !(hs(i, j, 50) > .9) && rule(i, j, 'v') !== 'round';
function tp(x, y, h) {
  S.tpN = (S.tpN || 0) + 1; SUR = []; S.nextSur = S.time + 35;
  Object.assign(S, { x, y, px: x, py: y, h, speed: 0, steer: 0, inZ: false, ent: null, minSp: 99, pol: null, started: false, ambSp: 0, tLane: 0, tSp: 0, sL: false, sR: false, haz: false, k0: segKind(x, y), dist: dist_(Math.floor(x / B), Math.floor(y / B)) });
  S.nextAcc = S.time + 90; S.nextBrk = S.time + 80; S.nextPol = S.time + 110; S.nextAmb = S.time + 70; S.nextJ = S.time + 25;
  cars.length = 0; S.jam = null; S.nextJam = S.time + 22; S.chk = 0; trams.length = 0; TP = []; peds.length = 0; birds.length = 0; walkers.length = 0; parts.length = 0;
  if (S.mode === 'manual') { S.gear = 0; S.hb = true; } else { S.ag = 'D'; S.hb = false; }
}
function mkCar(ty, x, y, h, o) {
  const T = TY[ty], ax = Math.abs(Math.cos(h)) > .7 ? 'v' : 'h', dir = ax === 'v' ? Math.sign(Math.cos(h)) : Math.sign(Math.sin(h)), p = ax === 'v' ? y : x, idx = Math.round((ax === 'v' ? x : y) / B), nx = dir > 0 ? Math.ceil(p / B) : Math.floor(p / B);
  const c = Object.assign({ ty, cyc: !!T.cyc, sbus: !!T.sbus, w: T.w, l: T.l, col: rnd_(COLS), cv: T.v, x, y, h, v: 0, axis: ax, dir, L: ax === 'v' ? x : y, ni: ax === 'v' ? idx : nx, nj: ax === 'v' ? nx : idx, mode: 'lane', plan: 's', go: false, wt: 0, ln: isAv(ax, idx) ? (Math.abs((ax === 'v' ? x : y) - idx * B) > LDIV ? 1 : 0) : 1 }, o); if (c.cr && towable(c)) wreck(c, 'crash'); cars.push(c); return c;
}
function spawnJam(x, y) {
  mkCar(0, x, y + 30, .5, { cr: true, crt: 28 }); mkCar(2, x + .6, y + 36, -.6, { cr: true, crt: 28 });
  for (let k = 0; k < 5; k++) mkCar([0, 1, 2, 3, 6][k], x, y + 22 - k * 7.5, 0, { cv: 4, jam: 1 });
  toast('🚗🚗🚗 Пробка через ДТП! Увімкни Q і обережно об’їдь ліворуч', 'bad');
}
const SKYSIT = { dawn: [10, 2, 0, '🌅 Світанок'], noon: [95, 0, 0, '☀️ Ясний день'], sunset: [220, 2, 0, '🌇 Захід сонця. Довгі тіні й тепле світло'], stars: [292, 5, 0, '🌙 Зоряна ніч. Увімкни фари (L)'], rainy: [75, 1, .8, '🌧 Дощ: увімкни двірники (V). У калюжах будуть бризки'] };
const SITS = [
  ['dawn', '🌅 Світанок'], ['noon', '☀️ Ясний день'], ['sunset', '🌇 Захід сонця'], ['stars', '🌙 Зоряна ніч і місяць'], ['rainy', '🌧 Дощ, хмари й калюжі'], ['dirt', '🟤 Ґрунтовка: пил з-під коліс'],
  ['par', '🅿️ Екзамен: паралельна парковка'], ['bay', '🅿️ Екзамен: заднім ходом між авто'], ['round', '↻ Кругове перехрестя'], ['tram', '🚋 Трамвай і зупинка'],
  ['works', '🚧 Дорожні роботи'], ['sbus', '🚌 Шкільний автобус'], ['bikes', '🚲 Велосипедист і самокат'], ['jam', '🚗 Пробка і аварія'],
  ['police', '👮 Поліція: документи'], ['avenue', '🛣 Проспект на 4 смуги'], ['rush', '🚦 Година пік і затор'], ['tunnel', '🚇 Тунель'], ['bridge', '🌉 Великий міст-арка'], ['bridgeN', '🌃 Міст-арка вночі'], ['tow', '🚛 Евакуатор після ДТП'], ['broke', '🔧 Зламане авто з аварійкою'], ['sto', '🔧 СТО (ремонт)'], ['gas', '⛽ АЗС'],
  ['mall0', '🛍 ТРЦ «Лазур»: тісні місця'], ['mall1', '🏛 Пасаж «Сонячний»: коса'], ['mall2', '🌃 ТРЦ «Квант»: колони'], ['mall3', '🌳 Екомол «Каштан»: паралельна'], ['normal', '🏢 Житлові квартали (6 і 9 поверхів)'], ['door', '🚪 Несподіванка: дверцята'], ['brake', '🛑 Різке гальмування попереду'],
  ['center', '🏙 Центр'], ['private', '🏡 Приватний сектор'], ['industry', '🏭 Промзона'], ['water', '🌊 Набережна']
];
function goSit(id) {
  EX = null; $('exam').hidden = true;
  const at = (pred, fn) => { const c = findCell(pred); if (!c) { toast('Поруч не знайдено такого місця', 'bad'); return false; } fn(c[0] * B, c[1] * B, c[0], c[1]); return true; };
  const north = (cx, y) => tp(cx + LN, y, 0);
  if (id === 'avenue' || id === 'rush') { at((i, j) => AVV(i) && !AVH(j) && rule(i, j + 1, 'v') === 'light' && !isWater(i - 1, j) && !isWater(i, j) && ![-1, 0].some(a => [-1, 0, 1].some(b => hs(i + a, j + b, 8) > .88)), (cx, cy, i, j) => { tp(cx + LOUT, cy + 26, 0); if (id === 'rush') { setTime(205, 0); S.nextJam = S.time + 2; setTimeout(() => { if (!S.jam) startJam({ ax: 'v', idx: i, dir: 1 }); }, 300); } else { setTime(120, 0); toast('🛣 Проспект: 4 смуги. Ліва смуга — для обгону й лівого повороту, права — для руху й правого повороту'); } }); }
  else if (id === 'par') startExam('par');
  else if (id === 'bay') startExam('bay');
  else if (id === 'round') at((i, j) => rule(i, j, 'v') === 'round' && clean(i, j) && clean(i, j - 1) && !(hs(i, j, 50) > .9) && !(hs(i, j - 1, 50) > .9), (cx, cy) => { north(cx, cy - 48); toast('Попереду коло: дай дорогу тим, хто вже на ньому'); });
  else if (id === 'tram') at((i, j) => hs(j, 0, 30) > .72 && quiet(i, j - 1) && clean(i, j), (cx, cy) => { north(cx, cy - 34); trams.push({ x: cx - 75, y: cy, dir: 1, v: 6, st: 0 }); toast('🚋 Трамвай зліва! Пропусти його перед коліями'); setTimeout(() => showQuiz('tram', true), 7000); });
  else if (id === 'works') at((i, j) => hs(i, j, 50) > .9 && clean(i, j) && rule(i, j, 'v') !== 'round', (cx, cy) => north(cx, cy + 20));
  else if (id === 'sbus') at(quiet, (cx, cy) => { north(cx, cy + 14); mkCar(9, cx + LN, cy + 40, 0, { bt: .3, cv: 7 }); toast('🚌 Шкільний автобус: біля нього не швидше 20 км/год'); });
  else if (id === 'bikes') at(quiet, (cx, cy) => { north(cx, cy + 14); mkCar(10, cx + LN + 2.2, cy + 34, 0, { cv: 4 }); mkCar(11, cx + LN + 2.2, cy + 52, 0, { cv: 5 }); toast('🚲🛴 Тримай боковий інтервал'); });
  else if (id === 'jam') at((i, j) => quiet(i, j) && quiet(i, j + 1), (cx, cy) => { north(cx, cy + 20); spawnJam(cx + LN, cy + 45); });
  else if (id === 'tow') at((i, j) => quiet(i, j) && quiet(i, j + 1), (cx, cy) => { north(cx, cy + 20); spawnJam(cx + LN, cy + 45); for (const q of cars) if (q.kind) q.towAt = S.time + 3; toast('🚛 ДТП і пробка: за кілька секунд приїде евакуатор', 'bad'); });
  else if (id === 'broke') at(quiet, (cx, cy) => { north(cx, cy + 20); const q = mkCar(rnd_([0, 1, 12, 15, 17, 19]), cx + LN + .7, cy + 62, 0, { cr: true }); wreck(q, 'broke'); q.towAt = S.time + 25; toast('🔧 Зламане авто: аварійка, відкритий капот, водій поруч. Об’їдь із лівим поворотником (Q)'); });
  else if (id === 'police') at(quiet, (cx, cy) => { north(cx, cy + 15); const x = cx + RW + .8, y = cy + 62; S.pol = { x, y, done: false, car: { ty: 7, w: 1.85, l: 4.6, col: [235, 235, 240], x: x + 1.8, y: y + 7, h: 0, brake: false, dmg: 0 } }; toast('👮 Інспектор показує жезлом: зупинись біля нього!', 'bad'); });
  else if (id === 'tunnel') at((i, j) => hs(i, j, 22) > .93 && !railB(i, j - 1) && !railB(i, j) && !tunB(i - 1, j - 1) && !(hs(i, j - 1, 50) > .9), (cx, cy) => north(cx, cy - 24));
  else if (id === 'bridge' || id === 'bridgeN') at((i, j) => AVV(i) && j === RJ, (cx, cy) => { tp(cx + LOUT, cy - 46, 0); if (id === 'bridge') { setTime(110, 0); toast('🌉 Великий арковий міст: 4 смуги, до 50 км/год. Перестроюватись і випереджати можна, на зустрічну — ні'); } else { setTime(262, 0); toast('🌃 Арка підсвічена. Увімкни фари (L)'); } });
  else if (SKYSIT[id]) at((i, j) => dist_(i, j) === 'private' && !AVH(j) && quiet(i, j) && clean(i, j) && !(hs(j, 0, 30) > .72) && !dirtSeg(false, i, j) && !dirtSeg(false, i - 1, j) && !dirtSeg(true, i, j), (cx, cy) => { const q = SKYSIT[id]; if (id === 'dawn') tp(cx + 20, cy - LN, PI / 2); else if (id === 'sunset') tp(cx + 100, cy + LN, -PI / 2); else north(cx, cy + 22); setTime(q[0], q[1]); S.wet = q[2]; toast(q[3]); });
  else if (id === 'dirt') at((i, j) => dirtSeg(true, i, j), (cx, cy) => { north(cx, cy + SL + 3); setTime(70, 0); S.wet = 0; toast('🟤 Ґрунтовка: розженись і подивись у дзеркала або натисни F'); });
  else if (id.startsWith('mall')) at((i, j) => isMall(i, j) && mallType(i, j) === +id[4], (cx, cy, i, j) => goMall(i, j));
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
  const i = Math.round(S.x / B), w_ = rwV(i); poly([[i * B - w_, S.y - 30], [i * B + w_, S.y - 30], [i * B + w_, S.y + 30], [i * B - w_, S.y + 30]], '#4b4b50');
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
  const w = { x: i * B + sd * (rwV(i) + (Math.random() < .5 ? 1.9 : 4.8) + Math.random() * 1.6), y, dir, k, sp: [1.2, 1.5, .7, 0, 1][k], col: rnd_(['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#ecf0f1', '#16a085', '#34495e']), ph: Math.random() * 6, dog: r > .72 && r < .86 };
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
  splashOverlay(w, h);
  if (S.season && !roof) {
    const snow = S.season === 2, n = snow ? (raining() ? 150 : 0) : 22;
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
    $('wx').textContent = dayIcon() + ' ' + clockText() + ' ' + ['', '🍂 ', '❄️ '][S.season] + (raining() ? (S.season === 2 ? '🌨 сніг (слизько)' : '🌧 дощ (слизько)') : foggy() ? '🌫 туман' : S.season === 2 ? 'ожеледь' : '');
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
const SW = [null, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
SW.forEach(k => { const b = document.createElement('button'); if (k === null) { b.textContent = '↺'; b.title = 'Колір за замовчуванням'; b.style.background = '#333'; b.className = 'sel'; } else { b.style.background = 'rgb(' + COLS[k] + ')'; } b.onclick = () => { CARS.forEach((q, i) => { q.col = k === null ? CARS0[i] : COLS[k]; }); document.querySelectorAll('#colPick button').forEach(x => x.classList.toggle('sel', x === b)); }; $('colPick').appendChild(b); });
document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { S.car = CARS[+b.dataset.c]; document.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('sel', x === b)); });
$('startM').onclick = () => start('manual'); $('startA').onclick = () => start('auto');
resize(); requestAnimationFrame(loop);
