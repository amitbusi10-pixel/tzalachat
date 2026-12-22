(function () {
'use strict';
var VER = '0.5.0', KEY = 'tzalachat.v1', C = window.Calc, H = window.Cal, app = document.getElementById('app');
var MEALS = [['בוקר', '#E0A100'], ['צהריים', '#D8432B'], ['ביניים', '#2E8B57'], ['ערב', '#7a5bb5']];
var FLAGS = [['preg', 'היריון'], ['nurse', 'הנקה'], ['insulin', 'סוכרת עם אינסולין או כדורים שמורידים סוכר'], ['kidney', 'מחלת כליות'], ['ed', 'הפרעת אכילה, בהווה או בעבר'], ['ill', 'מחלת לב, כבד או סרטן, או אחרי ניתוח קיצור קיבה']];
var ACT = [['ישיבה רוב היום', 'משרד, נהיגה, לימודים'], ['תנועה בחלק מהיום', 'הרבה עמידה או הליכה'], ['עבודה פיזית', 'על הרגליים או סחיבה רוב היום']];
var GOALS = [['lose', 'לרדת בהדרגה', 'כחצי אחוז מהמשקל בשבוע'], ['keep', 'לשמור על המשקל', 'ולאכול מאוזן יותר'], ['gain', 'לעלות ולהתחזק', 'קצת יותר אוכל, עם יותר חלבון']];
var MICRO = { ca: ['סידן', 'מ״ג'], fe: ['ברזל', 'מ״ג'], mg: ['מגנזיום', 'מ״ג'], k: ['אשלגן', 'מ״ג'], zn: ['אבץ', 'מ״ג'], va: ['ויטמין A', 'מק״ג'], vc: ['ויטמין C', 'מ״ג'], vd: ['ויטמין D', 'מק״ג'], ve: ['ויטמין E', 'מ״ג'], vk: ['ויטמין K', 'מק״ג'], b1: ['ויטמין B1', 'מ״ג'], b2: ['ויטמין B2', 'מ״ג'], b6: ['ויטמין B6', 'מ״ג'], b12: ['ויטמין B12', 'מק״ג'], fol: ['חומצה פולית', 'מק״ג'], se: ['סלניום', 'מק״ג'] };
var KEYS = ['kcal', 'p', 'f', 'c', 'fib', 'sug', 'sat', 'na', 'ca', 'fe', 'mg', 'k', 'zn', 'va', 'vc', 'vd', 've', 'vk', 'b1', 'b2', 'b6', 'b12', 'fol', 'se'];
var IC = {
  reformer: '<path d="M2 20H38M5 20V27M35 20V27M35 20V8M12 14H25V20H12ZM25 17H35"/>', mat: '<path d="M38 26H13A9 9 0 1 1 22 17A6 6 0 1 1 13 17"/>',
  strength: '<path d="M12 15H28M7 7V23M12 4V26M28 4V26M33 7V23M3 12V18M37 12V18"/>', walk: '<ellipse cx="14" cy="11" rx="4.5" ry="7"/><path d="M11 22H17V25A3 3 0 0 1 11 25Z"/><ellipse cx="27" cy="7" rx="4" ry="5.5"/><path d="M24 16H30V19A3 3 0 0 1 24 19Z"/>',
  run: '<circle cx="20" cy="17" r="11"/><path d="M20 17V10M17 2H23M20 2V6M29 8L31 6"/>', yoga: '<path d="M20 5C27 12 27 20 20 26C13 20 13 12 20 5ZM14 13C8 11 5 12 3 12C4 22 11 26 20 26M26 13C32 11 35 12 37 12C36 22 29 26 20 26"/>',
  swim: '<path d="M3 11Q8.5 5 14 11T25 11T37 11M3 21Q8.5 15 14 21T25 21T37 21"/>', bike: '<circle cx="9" cy="20" r="7"/><circle cx="31" cy="20" r="7"/><path d="M9 20L15 9H27L31 20M15 9L20 20H9M20 20L27 9M27 9V5H31M12 7H17"/>', other: '<path d="M20 7V23M12 15H28"/>'
};
var DB = load(), foods = null, foodsErr = false, S = { n: 'home' }, day = today(), draft = null, tmr;

var TAGS = { m: 'בשרי', d: 'חלבי', p: 'פרווה', x: 'לא כשר' }, WAIT = [[0, 'בלי מעקב כשרות'], [1, 'שעה'], [3, '3 שעות'], [5, '5 שעות'], [5.5, '5 וחצי שעות'], [6, '6 שעות']];
function blank() { return fill({ v: 1, profile: null, weights: [], foods: [], workouts: [], custom: [] }); }
function fill(r) { r.opt = Object.assign({ kosher: 0, shab: true, city: 'jer', skip: '' }, r.opt); r.tags = r.tags || {}; return r; }
function load() { try { var r = JSON.parse(localStorage.getItem(KEY)); return valid(r) ? fill(r) : blank(); } catch (e) { return blank(); } }
function valid(r) { return !!r && r.v === 1 && ['weights', 'foods', 'workouts', 'custom'].every(function (k) { return Array.isArray(r[k]); }) && (r.profile === null || typeof r.profile === 'object'); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); return true; } catch (e) { toast('השמירה נכשלה, אין מקום במכשיר'); return false; } }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function today() { return iso(new Date()); }
function shift(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return iso(x); }
function nice(d) { if (d === today()) return 'היום'; if (d === shift(today(), -1)) return 'אתמול'; var x = d.split('-'); return +x[2] + '.' + +x[1] + '.' + x[0]; }
function f0(n) { return Math.round(n).toLocaleString('en-US'); }
function f1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
function fx(n) { return n >= 100 ? f0(n) : String(Math.round(n * 10) / 10); }
function num(v) { v = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(v) ? v : null; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function toast(t, undo) {
  var el = document.getElementById('toast'); el.innerHTML = '<span>' + esc(t) + '</span>' + (undo ? '<button>ביטול</button>' : ''); el.className = 'on';
  if (undo) el.querySelector('button').onclick = function () { undo(); save(); el.className = ''; render(); };
  clearTimeout(tmr); tmr = setTimeout(function () { el.className = ''; }, undo ? 6000 : 3000);
}
function sortedW() { return DB.weights.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }); }
function kgOn(d) { var l = sortedW(), r = l.filter(function (x) { return x.d <= d; }); return (r.length ? r[r.length - 1] : l[0]).kg; }
function setW(d, kg) { DB.weights = DB.weights.filter(function (x) { return x.d !== d; }); DB.weights.push({ d: d, kg: kg }); }
function tagOf(f) { return Object.prototype.hasOwnProperty.call(DB.tags, f.name) ? DB.tags[f.name] : f.t || ''; }
function meatTill() { return C.meatUntil(DB.foods, DB.opt.kosher, Date.now()); }
function left(ms) { var m = Math.max(1, Math.round((ms - Date.now()) / 6e4)); return Math.floor(m / 60) + ':' + pad(m % 60); }
function hhmm(ms) { var d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function hide() { return C.has(DB.profile, ['ed']); }
function of(list, d) { return list.filter(function (x) { return x.d === d; }); }
function sum(list, key) { var i = KEYS.indexOf(key); return list.reduce(function (s, x) { return s + (x.n[i] || 0) * x.g / 100; }, 0); }
function dayPlan(d) {
  var r = C.plan(DB.profile, kgOn(d)); r.bonus = of(DB.workouts, d).reduce(function (s, x) { return s + x.back; }, 0); r.total = r.kcal + r.bonus; return r;
}
function go(n, o) { document.getElementById('toast').className = ''; S = Object.assign({ n: n }, o); history.pushState({ s: S, day: day }, ''); render(); scrollTo(0, 0); move('fade'); }
// תנועה קצרה במעבר בין מסכים. לא מעכבת לחיצות
function move(c) { app.className = c; }
function home() { S = { n: 'home' }; history.replaceState({ s: S, day: day }, ''); render(); scrollTo(0, 0); }
window.addEventListener('popstate', function (e) { S = (e.state && e.state.s) || { n: 'home' }; if (e.state && e.state.day) day = e.state.day; clearTimeout(auto); render(); move(asking() ? 'bw' : 'fade'); });

// ---------- פתיחה ראשונה ----------
var auto = 0, autoAt = 0; // מעבר אוטומטי אחרי בחירה אחת
var STEPS = ['sex', 'age', 'height', 'weight', 'waist', 'act', 'flags', 'kosher', 'goal'];
var RNG = { age: [19, 100, 'שנים'], height: [130, 220, 'ס״מ'], weight: [35, 250, 'ק״ג'], waist: [45, 200, 'ס״מ'], target: [35, 250, 'ק״ג'], neck: [20, 70, 'ס״מ'], hip: [60, 200, 'ס״מ'] };
var ASK = { sex: 'מה המין?', age: 'מה הגיל?', height: 'מה הגובה?', weight: 'מה המשקל?', waist: 'מה היקף המותן?', act: 'איך נראה יום רגיל, בלי האימונים?', flags: 'משהו מאלה מתאים לך?', kosher: 'כמה זמן ממתינים בין בשר לחלב?', goal: 'מה המטרה שלך?' };
var KICK = { sex: 'נעים להכיר', age: 'ממשיכים', height: 'יופי', weight: 'צעד אחר צעד', waist: 'כבר באמצע', act: 'קצת על היום שלך', flags: 'כדי לשמור עליך', kosher: 'כמעט סיימנו', goal: 'שאלה אחרונה' };
var HELP = { sex: 'נדרש רק לנוסחת החישוב.', age: 'האפליקציה מיועדת לגיל 19 ומעלה.', weight: 'עדיף בבוקר, לפני האוכל.', waist: 'רשות. מודדים באמצע, בין הצלע התחתונה לעצם האגן, אחרי נשיפה. זה מדד טוב יותר ממשקל לבד.', act: 'את האימונים רושמים בנפרד, אז לא סופרים אותם כאן.', flags: 'רשות. כך האפליקציה יודעת מתי לא להציע ירידה במשקל.', kosher: 'האפליקציה תזכור מתי אכלת בשר, ותגיד ממתי אפשר חלבי. אפשר לשנות בהגדרות.' };
function hiV() {
  return '<div class="hi"><div class="hi-in">' + '<svg viewBox="0 0 350 290" width="250" style="max-width:80%" role="img" aria-label="היי"><g stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"><path d="M17 70V230M6 70V104Q6 118 17 118Q28 118 28 104V70"/><path d="M340 230V70Q325 84 325 130Q325 150 340 152"/></g><circle cx="175" cy="145" r="132" fill="#fff"/><g class="spin">' + arc(0, .17, MEALS[0][1]) + arc(.17, .43, MEALS[1][1]) + arc(.43, .5, MEALS[2][1]) + arc(.5, .62, MEALS[3][1]) + arc(.62, 1, '#e9e8ef') + '</g><text x="175" y="164" font-weight="700" font-size="58" fill="#1d1b2e" text-anchor="middle">היי</text></svg><h1>כיף שבאת לשולחן</h1><p>כמה שאלות קצרות, ונסדר צלחת שמתאימה בדיוק לך.</p></div><div class="hi-ft"><button class="cta yl" data-a="start">יאללה, מתחילים</button>' + (S.redo ? '<button class="lnk" style="color:#fff;margin-top:6px" data-a="close">חזרה בלי לשנות</button>' : '') + '<p>הכול נשמר רק במכשיר שלך</p></div></div>';
}
// השאלון מוצג בפעם הראשונה, או כשביקשו למלא אותו שוב מההגדרות
function asking() { return !DB.profile || S.n === 'on' && !!S.redo; }
function onboard() {
  if (S.step === undefined) return hiV();
  var k = STEPS[S.step], i = S.step, d = draft, h = '<div class="ob"><div class="ob-top"><button class="ic" data-a="back" aria-label="חזרה">›</button><div class="dots" role="img" aria-label="שאלה ' + (i + 1) + ' מתוך ' + STEPS.length + '">' + STEPS.map(function (_, j) { return '<i class="' + (j === i ? 'on' : j < i ? 'ok' : '') + '"></i>'; }).join('') + '</div><span class="ic"></span></div><div class="mv"><p class="kick">' + KICK[k] + '</p><h1>' + ASK[k] + '</h1>' + (HELP[k] ? '<p class="help">' + HELP[k] + '</p>' : '');
  if (k === 'sex') h += opt('sex', 'm', 'זכר') + opt('sex', 'f', 'נקבה');
  else if (k === 'act') ACT.forEach(function (a, j) { h += opt('act', j, a[0], a[1]); });
  else if (k === 'flags') h += flagBox(d);
  else if (k === 'kosher') WAIT.forEach(function (w) { h += opt('kosher', w[0], w[1]); });
  else if (k === 'goal') h += goalBox(d);
  else h += '<div class="big"><input id="v" aria-label="' + ASK[k] + '" inputmode="decimal" autocomplete="off" value="' + (d[k] || '') + '"><span>' + RNG[k][2] + '</span></div>';
  h += '<p class="err" id="err" role="alert"></p></div></div><div class="foot ob-ft"><button class="cta" data-a="next">' + (k === 'goal' ? 'להראות לי את הצלחת' : k === 'waist' ? 'המשך, או דילוג אם ריק' : 'המשך') + '</button></div>';
  return h;
  function opt(f, v, t, s) { return '<button class="op' + (d[f] === v ? ' on' : '') + '" aria-pressed="' + (d[f] === v) + '" data-a="pick" data-f="' + f + '" data-v="' + v + '"><i class="c"></i><span>' + t + (s ? '<small>' + s + '</small>' : '') + '</span></button>'; }
}
function flagBox(d) { return '<div style="margin-top:12px">' + FLAGS.filter(function (f) { return d.sex === 'f' || (f[0] !== 'preg' && f[0] !== 'nurse'); }).map(function (f) { return '<label class="chk"><input type="checkbox" data-c="flag" value="' + f[0] + '"' + ((d.flags || []).indexOf(f[0]) >= 0 ? ' checked' : '') + '>' + f[1] + '</label>'; }).join('') + '</div>'; }
function goalBox(d) {
  var kg = d.weight, ok = C.canLose(d, kg), h = '';
  GOALS.forEach(function (g) { h += '<button class="op' + (d.goal === g[0] ? ' on' : '') + '" aria-pressed="' + (d.goal === g[0]) + '" data-a="pick" data-f="goal" data-v="' + g[0] + '"' + (g[0] === 'lose' && !ok || g[0] !== 'keep' && C.has(d, ['preg', 'nurse', 'ed']) ? ' disabled' : '') + '><i class="c"></i><span>' + g[1] + '<small>' + g[2] + '</small></span></button>'; });
  if (!ok) h += '<p class="note">לפי מה שסימנת, האפליקציה לא תציע ירידה במשקל. כדאי לדבר על זה עם רופא או דיאטן.</p>';
  if (d.goal && d.goal !== 'keep') h += '<div class="big"><input id="v" aria-label="משקל יעד" inputmode="decimal" autocomplete="off" value="' + (d.target || '') + '"><span>ק״ג, משקל יעד</span></div>';
  return h;
}
function check(k, v) { var r = RNG[k]; return v === null ? 'צריך לכתוב מספר' : v < r[0] || v > r[1] ? 'הערך צריך להיות בין ' + r[0] + ' ל-' + r[1] : ''; }
function checkTarget(d) {
  if (d.goal === 'keep') { d.target = null; return ''; }
  var e = check('target', d.target); if (e) return e;
  if (d.goal === 'lose' && d.target >= d.weight) return 'משקל היעד צריך להיות נמוך מהמשקל עכשיו';
  if (d.goal === 'gain' && d.target <= d.weight) return 'משקל היעד צריך להיות גבוה מהמשקל עכשיו';
  if (d.goal === 'lose' && C.bmi(d.target, d.height) < 18.5) return 'היעד נמוך מדי לגובה שלך. המינימום הוא ' + f1(Math.ceil(C.kgAtBmi(18.5, d.height) * 10) / 10) + ' ק״ג';
  return '';
}
function fail(t) { var e = document.getElementById('err'); if (e) { e.textContent = t; e.scrollIntoView({ block: 'center' }); } else toast(t); }
function val(id) { var e = document.getElementById(id); return e ? num(e.value) : null; }

// ---------- מסך הבית ----------
function nav(on) { return '<nav class="nv">' + [['home', 'הצלחת'], ['works', 'אימונים'], ['body', 'הגוף שלי']].map(function (x) { return '<button class="' + (x[0] === on ? 'on' : '') + '"' + (x[0] === on ? ' aria-current="page"' : '') + ' data-a="tab" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</nav>'; }
function bar(on) { return '<div class="sp" style="min-height:14px"></div><div class="bar"><div class="ad"><button class="cta" data-a="food">+ אוכל</button><button class="cta w" data-a="work">+ אימון</button></div>' + nav(on) + '</div>'; }
function arc(a, b, col) {
  if (b - a < .002) return ''; if (b - a > .9995) b = a + .9995;
  function P(t, r) { var x = -Math.PI / 2 - t * 2 * Math.PI; return (175 + r * Math.cos(x)).toFixed(2) + ' ' + (145 + r * Math.sin(x)).toFixed(2); }
  var l = b - a > .5 ? 1 : 0;
  return '<path d="M' + P(a, 122) + 'A122 122 0 ' + l + ' 0 ' + P(b, 122) + 'L' + P(b, 95) + 'A95 95 0 ' + l + ' 1 ' + P(a, 95) + 'Z" fill="' + col + '" stroke="#fff" stroke-width="2.5"/>';
}
function plate(list, r) {
  var eaten = sum(list, 'kcal'), h = hide(), quiet = h || r.none, whole = quiet ? Math.max(eaten, 1) : Math.max(r.total, eaten), t = 0, g = '';
  if (h) { var cnt = MEALS.filter(function (_, i) { return list.some(function (x) { return x.m === i; }); }).length; MEALS.forEach(function (m, i) { g += arc(i / 4, (i + 1) / 4, list.some(function (x) { return x.m === i; }) ? m[1] : '#e9e8ef'); }); }
  else { MEALS.forEach(function (m, i) { var k = sum(list.filter(function (x) { return x.m === i; }), 'kcal') / whole; g += arc(t, t + k, m[1]); t += k; }); if (t < .999) g += arc(t, 1, '#e9e8ef'); }
  var left = Math.round(r.total) - Math.round(eaten), big = h ? cnt : quiet ? f0(eaten) : f0(Math.abs(left)), sub = h ? 'ארוחות נרשמו' : quiet ? 'קלוריות נרשמו' : left >= 0 ? 'נשארו להיום' : 'מעל התוכנית';
  return '<svg viewBox="0 0 350 290" width="100%" style="max-width:236px;margin:10px auto 0" role="img" aria-label="' + big + ' ' + sub + '"><g stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"><path d="M17 70V230M6 70V104Q6 118 17 118Q28 118 28 104V70"/><path d="M340 230V70Q325 84 325 130Q325 150 340 152"/></g><circle cx="175" cy="145" r="132" fill="#fff"/>' + g + '<text x="175" y="155" font-weight="700" font-size="' + 46 + '" fill="#1d1b2e" text-anchor="middle">' + big + '</text><text x="175" y="181" font-size="19" fill="#565368" text-anchor="middle" direction="rtl">' + sub + '</text></svg>';
}
function glass(name, eaten, goal) {
  var k = goal ? Math.min(100, eaten / goal * 100) : 0;
  return '<div><span>' + name + '</span><b>' + f0(eaten) + (goal ? '<span> / ' + f0(goal) : '<span>') + ' ג׳</span></b>' + (goal ? '<div class="pb"><i style="width:' + k.toFixed(0) + '%"></i></div>' : '') + '</div>';
}
function hello() { if (day !== today()) return day === shift(today(), -1) ? 'אתמול' : 'הצלחת'; var h = new Date().getHours(); return h >= 5 && h < 12 ? 'בוקר טוב' : h >= 12 && h < 17 ? 'צהריים טובים' : h >= 17 && h < 21 ? 'ערב טוב' : 'לילה טוב'; }
var WD = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'], MN = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
function longDay(d) { var x = new Date(d + 'T12:00:00'); return 'יום ' + WD[x.getDay()] + ', ' + x.getDate() + ' ב' + MN[x.getMonth()] + (d.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + d.slice(0, 4)); }
function homeV() {
  var P = DB.profile, L = of(DB.foods, day), r = dayPlan(day), h = hide(), quiet = h || r.none, wk = of(DB.workouts, day), x = '';
  x += '<div class="hd b hm"><div class="row"><h1>' + hello() + '</h1><button data-a="set" class="set">הגדרות</button></div><div class="row dt"><button class="ic" data-a="day" data-v="-1" aria-label="היום הקודם">›</button><div><b>' + longDay(day) + '</b>' + hebLine() + '</div><button class="ic" data-a="day" data-v="1" aria-label="היום הבא"' + (day >= today() ? ' disabled' : '') + '>‹</button></div>' + plate(L, r) + '<div class="lg">';
  MEALS.forEach(function (m, i) { var l = L.filter(function (f) { return f.m === i; }); x += '<button data-a="food" data-m="' + i + '" aria-label="להוסיף ל' + m[0] + '"><i style="background:' + m[1] + '"></i>' + m[0] + '<b>' + (l.length ? h ? '✓' : f0(sum(l, 'kcal')) : '+') + '</b></button>'; });
  x += '</div>' + (quiet ? '' : '<p style="font-size:14px;margin-top:8px;text-align:center;opacity:.85">נאכלו ' + f0(sum(L, 'kcal')) + ' מתוך ' + f0(r.total) + ' קלוריות</p>') + '</div>';
  if (!h) x += '<div class="gl">' + glass('חלבון', sum(L, 'p'), quiet || r.kidney ? 0 : r.protein) + glass('שומן', sum(L, 'f'), quiet ? 0 : r.fat) + glass('פחמימות', sum(L, 'c'), quiet ? 0 : r.carb) + '</div>';
  var tip = r.none ? 'לא מוצג יעד קלוריות, לפי מה שסימנת בפרטים. כדאי לקבל יעד אישי מרופא או דיאטן.' : r.kidney ? 'לא מוצג יעד חלבון בגלל מחלת כליות. את הכמות קובע הרופא.' : r.notes[0] === 'reached' ? 'הגעת ליעד. התוכנית עברה לשמירה על המשקל.' : r.notes[0] === 'floor' ? 'היעד הועלה למינימום בטוח, ולכן הקצב יהיה איטי יותר.' : r.notes[0] === 'noloss' ? 'התוכנית היא שמירה על המשקל, ולא ירידה.' : '';
  if (tip) x += '<div class="pad" style="padding-bottom:0"><p class="note" style="margin:0">' + tip + '</p></div>';
  x += cards();
  var last = sortedW().filter(function (w) { return w.d <= day; }).pop();
  x += '<div class="ti"><button class="g" data-a="' + (wk.length ? 'tab' : 'work') + '" data-v="works">אימון<b>' + (wk.length ? esc(wk.length > 1 ? wk.length + ' אימונים' : wk[0].name) : 'עוד לא נרשם') + '</b>' + (wk.length ? wk.reduce(function (s, w) { return s + w.min; }, 0) + ' דקות' + (quiet ? '' : ', נוספו ' + f0(r.bonus)) : 'לחיצה להוספה') + '</button><button class="p" data-a="weigh">משקל<b>' + (h ? 'רישום' : f1(last ? last.kg : kgOn(day)) + ' ק״ג') + '</b>' + (last && last.d === day ? 'נשקל ביום הזה' : 'לחיצה לשקילה') + '</button></div>';
  x += '<div class="pad">' + MEALS.map(function (m, i) {
    var l = L.filter(function (f) { return f.m === i; }); if (!l.length) return '';
    return '<section class="meal"><div class="row"><b><i style="background:' + m[1] + '"></i>' + m[0] + '</b></div>' + l.map(function (f) { return '<button class="li" data-a="edit" data-id="' + f.id + '"><span>' + esc(nick(f.name)) + '<small>' + esc(f.lbl) + '</small></span>' + (h ? '' : '<b>' + f0((f.n[0] || 0) * f.g / 100) + '</b>') + '</button>'; }).join('') + '</section>';
  }).join('') + (L.length ? '' : '<p class="mut" style="text-align:center;padding:14px 0">עוד לא נרשם אוכל. מתחילים מ"+ אוכל".</p>') + '<p class="mut" style="text-align:center;font-size:13px;margin-top:14px">גרסה <bdi>' + VER + '</bdi></p></div>';
  return x + bar('home');
}

// ---------- שבת, חגים, צומות וכשרות ----------
function hebLine() { if (!DB.opt.shab) return ''; var i = H.day(day); return '<p class="hb"><span>' + i.heb + '</span></p>' + (i.names.length ? '<p class="hn">' + i.names.join(' · ') + '</p>' : ''); }
function card(cls, t, b, btn) { return '<div class="cd ' + cls + '"><b>' + t + '</b><p>' + b + '</p>' + (btn || '') + '</div>'; }
function restBlock(d) { var a = d, b = d; while (H.day(H.next(a, -1)).rest) a = H.next(a, -1); while (H.day(H.next(b, 1)).rest) b = H.next(b, 1); return [a, b]; }
// "השבת הרגילה": היום האחרון של שבת או חג שהסתיים ולא נרשם, ושבת קודמת שכן נרשמה
function shabFill() {
  var T = today(), d = null;
  for (var i = 0; i < 3 && !d; i++) { var x = shift(T, -i); if (H.day(x).rest) d = x; }
  if (!d || DB.opt.skip === d || H.day(d).fast || H.out(restBlock(d)[1], DB.opt.city) > Date.now()) return null;
  if (d < DB.weights.reduce(function (a, w) { return w.d < a ? w.d : a; }, T) || of(DB.foods, d).length > 1) return null;
  for (var j = 1; j < 70; j++) { var p = shift(d, -j), l = of(DB.foods, p); if (H.day(p).rest && l.length > 2) return { d: d, from: p }; }
  return { d: d, from: null };
}
function cards() {
  var x = '', o = DB.opt, now = day === today(), P = DB.profile, u = now ? meatTill() : 0;
  if (u) x += card('p', 'בשרי עד ' + hhmm(u), 'נשארו ' + left(u) + ' שעות, לפי ' + (o.kosher === 1 ? 'שעה אחת' : o.kosher + ' שעות') + ' המתנה.');
  if (!now) return x;
  return x + (o.shab ? shabCards() : '') + gapCard();
}
function gapCard() { if (gapsOff()) return ''; var L = lacking(week()); return L.length ? card('b2', 'חסר לך השבוע: ' + L.slice(0, 2).map(function (g) { return NUT[g.k][0]; }).join(', '), 'יש הצעות למאכלים שמשלימים את זה.', '<button class="mini" style="margin-top:8px" data-a="gaps">מה לאכול</button>') : ''; }
function shabCards() {
  var x = '', o = DB.opt, P = DB.profile;
  var c = H.CITY[o.city][0], i = H.day(day), n = H.day(shift(day, 1)), t;
  if (n.rest && !i.rest) { var b = restBlock(shift(day, 1)); x += card('b2', (n.names[0] === 'שבת' ? 'שבת' : n.names.filter(function (z) { return z !== 'חול המועד' && z !== 'חנוכה'; })[0]) + ' ב' + c, 'כניסה <bdi>' + H.clock(H.candles(day, o.city)) + '</bdi>, יציאה <bdi>' + H.clock(H.out(b[1], o.city)) + '</bdi>' + (b[0] === b[1] ? '' : ' ב-' + nice(b[1])) + '. הזמנים משוערים.'); }
  var f = i.fast ? day : n.fast ? shift(day, 1) : null;
  if (f) {
    var fi = H.day(f); t = H.fastTimes(f, o.city); var risk = C.has(P, ['preg', 'nurse', 'insulin', 'kidney', 'ill', 'ed']), when = (fi.long ? 'מתחיל ' + (f === day ? 'אתמול' : 'היום') : f === day ? 'התחיל' : 'מתחיל מחר') + ' ב-<bdi>' + H.clock(t[0]) + '</bdi>, מסתיים ' + (f === day ? 'היום' : 'מחר') + ' ב-<bdi>' + H.clock(t[1]) + '</bdi> (' + c + ', משוער). ';
    if (f === day && Date.now() > t[1]) x += card('y', 'הצום הסתיים', risk ? 'כדאי לשתות ולאכול לאט, ולפנות לרופא אם משהו לא מרגיש טוב.' : 'מתחילים בשתייה ומשהו קל, ואחרי כשעה ארוחה רגילה. לא צריך להשלים את כל הקלוריות של היום.');
    else x += card('y', fi.fast, when + (risk ? '<b>לפי מה שסימנת בפרטים, מדברים עם רופא לפני שמחליטים לצום.</b>' : f === day ? 'היום לא נספר כיום רישום מלא. אם יש סחרחורת, בלבול או חולשה חריגה: להפסיק ולפנות לעזרה רפואית.' : 'היום: שותים מים לאורך כל היום ולא בבת אחת, מורידים קפה בהדרגה, ולפני הצום אוכלים ארוחה עם פחמימות וחלבון, בלי הרבה מלח. עדיף בלי אימון קשה.'));
  }
  var s = shabFill();
  if (s) x += card('g', (H.day(s.d).names[0] || 'שבת') + ' לא נרשמה ביומן', s.from ? 'למלא כמו ב-' + nice(s.from) + '? אפשר לתקן אחר כך.' : 'אפשר להשלים מהזיכרון, גם בערך. בפעם הבאה אציע למלא לבד.', '<div class="row" style="justify-content:flex-start;margin-top:8px"><button class="mini" data-a="' + (s.from ? 'fillshab' : 'pickday') + '" data-v="' + s.d + '" data-from="' + (s.from || '') + '">' + (s.from ? 'מילוי השבת' : 'השלמה') + '</button><button class="lnk" data-a="skipshab" data-v="' + s.d + '">לא הפעם</button></div>');
  return x;
}
function tagSel(f) { var t = tagOf(f); return '<p class="q">סוג</p><div class="sel" role="group" aria-label="בשרי, חלבי או פרווה">' + ['m', 'd', 'p', 'x'].map(function (k) { return '<button class="' + (t === k ? 'on' : '') + '" aria-pressed="' + (t === k) + '" data-a="tag" data-v="' + k + '">' + TAGS[k] + '</button>'; }).join('') + '</div>' + (t ? '' : '<p style="margin-top:6px"><small>הסוג לא ידוע. כדאי לבחור, והאפליקציה תזכור.</small></p>') + (t === 'm' ? '<label class="fld">מתי סיימת לאכול?<input type="time" id="at" value="' + esc(S.at) + '"></label>' : ''); }
function kosherNote() { if (!DB.opt.kosher) return ''; var t = tagOf(S.f), u = meatTill(); return t === 'd' && u && (S.d || day) === today() && !S.id ? '<p class="note warn">לפי הרישום: בשרי עד ' + hhmm(u) + '.</p>' : t === 'x' ? '<p class="note warn">לפי השם, המאכל לא כשר. אם זו טעות, אפשר לתקן את הסוג.</p>' : ''; }
var SRC = { 1: 'ערכים מהמאגר האמריקאי (USDA). מנה ישראלית יכולה להיות שונה.', 2: 'הערכה לפי מתכון רגיל. הכמויות אצלך יכולות להיות אחרות.', 3: 'במאגר הרשמי הקלוריות לא מסתדרות עם הרכיבים. כדאי להשוות לתווית.', 4: 'מוצר ממאגר של מתנדבים (Open Food Facts). כדאי להשוות לתווית.' };

// ---------- אוכל ----------
function norm(s) { return s.toLowerCase().replace(/["'׳״`]/g, '').replace(/[^0-9a-zא-ת%.]+/g, ' ').trim(); }
var products = [];
// הכנת הרשימה במנות קטנות, כדי שלחיצות לא ימתינו לה
function pack(j, src) {
  var l = j.foods, o = [], i = 0;
  return new Promise(function (ok) {
    (function part() {
      for (var e = Math.min(l.length, i + 400); i < e; i++) { var f = l[i], n = f[2]; while (n.length < KEYS.length) n.push(null); o.push({ code: f[0], name: f[1], n: n, u: f[3], t: f[4], src: src || f[5] || 0, k: ' ' + (NICK[f[1]] ? norm(NICK[f[1]]) + ' ' : '') + norm(f[1]) + ' ' }); }
      if (i < l.length) setTimeout(part); else ok(o);
    })();
  });
}
function getJ(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
var loading = false;
function fetchFoods() {
  if (foods || loading) return; foodsErr = false; loading = true;
  getJ('foods.json').then(function (j) { return pack(j); }).then(function (l) { foods = l; loaded(); return getJ('products.json').then(function (q) { return pack(q, 4); }).then(function (l) { products = l; loaded(); }).catch(function () {}); }).catch(function () { foodsErr = true; loaded(); }).then(function () { loading = false; });
}
function loaded() { if (S.n === 'gaps') render(); else results(); }
var ALIAS = { הפוך: 'קפה הפוך', נסקפה: 'אינסטנט', אומלט: 'חביתה', קוקה: 'קולה', ויסקי: 'וויסקי', חלבה: 'חלבה', פרגית: 'פרגיות', צלעות: 'צלע', פיצוחים: 'גרעיני', שוקולטה: 'שוקולד', סטייק: 'סטייק' };
var BASIC = /טרי|מבושל|קשה|טבעי/, ODD = /מיובש|יבש|לא מבושל|עם קליפה|אבקה|סירופ|קלוי|תחליף|תינוק|לא מדולל/;
function search(q) {
  var t = norm(q).split(' ').filter(Boolean); if (!t.length) return [];
  if (t.length === 1 && /^\d{8,14}$/.test(t[0])) return products.filter(function (p) { return p.code === t[0]; });
  if (t.length === 1 && ALIAS[t[0]]) t = ALIAS[t[0]].split(' ');
  var r = find(t); if (r.length) return r;
  return find(t.map(function (w) { return w.length > 3 ? w.replace(/(ים|ות|יות|ה|ת|י)$/, '') : w; })); // רבים ויחיד
}
function find(t) {
  var own = DB.custom.map(function (c) { return { own: 1, id: c.id, name: c.name, n: c.n, u: c.u, t: c.t, k: ' ' + norm(c.name) + ' ' }; });
  var used = {}; DB.foods.forEach(function (f) { used[f.name] = (used[f.name] || 0) + 1; });
  return own.concat(foods || [], products).map(function (f) {
    var s = 0;
    for (var i = 0; i < t.length; i++) {
      var w = f.k.indexOf(' ' + t[i] + ' '), a = f.k.indexOf(' ' + t[i]), b = f.k.indexOf(t[i]);
      if (b < 0 || a < 0 && /^\d/.test(t[i])) return null; // 5% לא מוצא 0.5%
      s += w >= 0 ? 30 - Math.min(24, w) : a >= 0 ? 16 - Math.min(14, a) : 0;
    }
    if (f.k.indexOf(' ' + t.join(' ')) === 0) s += 14;
    if (NICK[f.name] && norm(NICK[f.name]) === t.join(' ')) s += 40; // שם מדויק תמיד ראשון
    if (ODD.test(f.name)) s -= 12; else if (BASIC.test(f.name)) s += 4;
    if (COMMON[f.code]) s += 22; if (f.src === 4) s -= 14; else if (f.src === 2) s += 6;
    return { f: f, s: s - f.name.length / 9 + (f.own ? 25 : 0) + Math.min(20, (used[f.name] || 0) * 8) };
  }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 40).map(function (x) { return x.f; });
}
function recent() { var seen = {}, o = []; for (var i = DB.foods.length - 1; i >= 0 && o.length < 12; i--) { var f = DB.foods[i]; if (!seen[f.name]) { seen[f.name] = 1; o.push(f); } } return o; }
// מאכלים יומיומיים, כדי שיופיעו ראשונים בחיפוש. מספרים מהמאגר הלאומי
var COMMON = {}; '3201 1564 1561 1570 1919 2062 1995 8348 8886 1640 1886 1898 3223 3225 3120 3283 3250 3322 8213 3793 3839 3837 3626 3820 3807 9704 3895 3459 3456 3660 8552 2659 2625 2721 2727 10127 2773 818 805 807 1298 1360 1358 1478 431 490 532 494 443 4388 4806 4804 4832 1822 1854 8199 2712 2826 2913 1650 4644 2581 2585 62 4843 4844 3148 4918 8251 4500 4544 4466 3703 15 25 3663 3339 4443 1858 2566 9727 8505 4950 1961 1960'.split(' ').forEach(function (c) { COMMON[c] = 1; });
var shown = [];
function results() {
  var el = document.getElementById('res'), inp = document.getElementById('q'); if (!el || !inp) return;
  var q = inp.value.trim(), h = hide(); S.q = q; S.k = null;
  shown = q ? search(q) : recent();
  var x = q ? '' : shown.length ? '<h2 style="margin-top:16px">אכלת לאחרונה</h2>' : '';
  if (q && !foods) x += foodsErr ? '<p class="note warn">רשימת המאכלים לא נטענה. <button class="lnk" data-a="refood">לנסות שוב</button></p>' : '<p class="mut" style="padding:12px 0">טוען את רשימת המאכלים...</p>';
  if (q && foods && !shown.length) x += '<p style="padding:16px 0">לא נמצא "' + esc(q) + '". אפשר לנסות מילה אחת, או להוסיף ידנית מהתווית.</p>';
  if (!q && foods) { var had = {}; shown.forEach(function (f) { had[f.name] = 1; }); shown = shown.slice(0, 6); S.cut = shown.length; shown = shown.concat(POP.map(function (c) { return foods.filter(function (f) { return f.code === c; })[0]; }).filter(function (f) { return f && !had[f.name]; })); } else S.cut = -1;
  el.innerHTML = x + shown.map(function (f, i) { return (i === S.cut ? '<h2 style="margin-top:18px">נפוצים</h2>' : '') + quickRow(f, i, h); }).join('') + (S.cnt ? '<div class="fin"><button class="cta w" data-a="close">סיום, ' + (S.cnt === 1 ? 'נוסף מאכל אחד' : 'נוספו ' + S.cnt + ' מאכלים') + '</button></div>' : '');
}
// הוספה בלחיצה אחת: עד 3 גדלים נפוצים, והראשון ברשימה הוא ברירת המחדל
var POP = [1564, 1570, 494, 8886, 1919, 3225, 3201, 3793, 3663, 3895, 2721, 818, 805, 1360, 3459, 4806, 4648, 2581, 381, 4644];
var ORDER = ['שקית', 'אצבע', 'יחידה בינונית', 'יחידה', 'עיגול/כדור', 'פרוסה בינונית', 'פרוסה', 'מנה בינונית', 'מנה', 'אריזה אישית', 'גביע', 'ספל', 'כוס', 'פחית', 'קופסה', 'כף', 'יחידה קטנה', 'יחידה גדולה', 'מנה קטנה', 'מנה גדולה', 'פרוסה דקה', 'פרוסה עבה', 'כפית', 'ריבוע/ קוביה', 'חבילה', 'אריזה', 'חפיסה', 'בקבוק קטן'];
var FIRST = { 1564: 'יחידה', 4644: 'ריבוע/ קוביה', 494: 'גביע', 1640: 'כף', 1886: 'כף', 4443: 'כף', 4388: 'כפית', 4544: 'כפית', 4500: 'כפית', 4466: 'כף', 3703: 'כף', 3250: 'כוס', 3339: 'כוס', 1858: 'כף', 4697: 'יחידה' };
var LABEL = { אריזה: 'חבילה', 'עיגול/כדור': 'כדור', 'ריבוע/ קוביה': 'קוביה', 'יחידה בינונית': 'בינוני', 'יחידה קטנה': 'קטן', 'יחידה גדולה': 'גדול' };
function sizes(f) {
  var u = f.u || [], l = [], has = function (n) { for (var i = 0; i < u.length; i++) if (u[i][0] === n && u[i][1] >= 3 && u[i][1] <= (n === 'שקית' ? 150 : 600)) return i + 1; return 0; };
  function add(n) { var i = has(n); if (i && l.length < 3 && !l.some(function (x) { return x.ui === i || x.g === u[i - 1][1]; })) l.push({ ui: i, g: u[i - 1][1], t: LABEL[n] || n }); }
  if (f.g && f.ui && u[f.ui - 1]) l.push({ ui: f.ui, g: u[f.ui - 1][1], t: LABEL[u[f.ui - 1][0]] || u[f.ui - 1][0] });
  if (FIRST[f.code]) add(FIRST[f.code]);
  var b = ORDER.filter(has)[0]; if (b) add(b);
  ['יחידה', 'מנה', 'פרוסה'].forEach(function (k) { if (b === k + ' בינונית') { add(k === 'פרוסה' ? 'פרוסה דקה' : k + ' קטנה'); add(k === 'פרוסה' ? 'פרוסה עבה' : k + ' גדולה'); } });
  if (b === 'אצבע') { add('חבילה'); add('אריזה'); }
  ORDER.forEach(add);
  if (!l.length) l = [100, 50, 25].map(function (g) { return { ui: 0, g: g, t: g + ' ג׳' }; });
  if (f.g && !f.ui) l.unshift({ ui: 0, g: f.g, t: fx(f.g) + ' ג׳' });
  return l.slice(0, 3);
}
function firstCount(f) { return f.g && f.ui ? f.a : 1; }
function quickRow(f, i, h) {
  var k = S.k && S.k.i === i ? S.k : null, z = sizes(f), s = z[k ? k.z : 0], c = k ? k.c : firstCount(f), g = s.g * c, pic = picOf(f.name), nm = esc(nick(f.name));
  var x = '<div class="qr"><button class="li" data-a="choose" data-i="' + i + '">' + (pic ? '<img src="' + pic + '" alt="" loading="lazy">' : '<i class="nop" aria-hidden="true"></i>') + '<span>' + nm + '<small>' + (f.own ? 'מאכל שלי, ' : '') + (c !== 1 ? fx(c) + ' × ' : '') + (s.ui ? s.t + ', ' : '') + fx(g) + ' ג׳' + (h ? '' : ', ' + f0((f.n[0] || 0) * g / 100) + ' קלוריות') + (DB.opt.kosher && TAGS[tagOf(f)] ? ', ' + TAGS[tagOf(f)] : '') + '</small></span></button><button class="pl' + (k ? ' ok' : '') + '" data-a="quick" data-i="' + i + '" aria-label="' + (k ? 'סגירת הכמות של ' : 'הוספת ') + nm + '">' + (k ? '✓' : '+') + '</button></div>';
  if (k) x += '<div class="qe"><div class="qs"><button data-a="qc" data-v="-1" aria-label="פחות">−</button><b aria-live="polite">' + fx(c) + '</b><button data-a="qc" data-v="1" aria-label="עוד">+</button></div><div class="sel">' + z.map(function (y, j) { return '<button class="' + (j === k.z ? 'on' : '') + '" aria-pressed="' + (j === k.z) + '" data-a="qz" data-v="' + j + '">' + esc(y.t) + '</button>'; }).join('') + '<button data-a="edit" data-id="' + k.id + '">גרם</button></div></div>';
  return x;
}
function quickSet() {
  var k = S.k, f = shown[k.i], s = sizes(f)[k.z], g = s.g * k.c, a = s.ui ? k.c : g, now = (S.d || day) === today() && tagOf(f) === 'm';
  var o = { id: k.id, d: day, m: S.m, name: f.name, n: f.n, u: f.u || [], t: tagOf(f), src: f.src || 0, at: DB.opt.kosher && now ? Date.now() : null, ui: s.ui, a: a, g: g, lbl: s.ui ? fx(a) + ' × ' + f.u[s.ui - 1][0] + ', ' + f0(g) + ' גרם' : f0(g) + ' גרם' }, old = 0;
  DB.foods = DB.foods.map(function (x) { if (x.id !== k.id) return x; old = 1; o.at = x.at; return o; }); if (!old) DB.foods.push(o);
  return save();
}
function requick() { var q = document.getElementById('q').value.trim(), l = shown, c = S.cut, h = hide(), el = document.getElementById('res'), t = el.querySelectorAll('.qr,.qe,.fin,h2'); if (q || c < 0) return drawQuick(l, h, el, t, -1); drawQuick(l, h, el, t, c); }
function drawQuick(l, h, el, t, c) {
  t.forEach(function (n) { n.remove(); });
  el.insertAdjacentHTML('beforeend', (c > 0 ? '<h2 style="margin-top:16px">אכלת לאחרונה</h2>' : '') + l.map(function (f, i) { return (i === c ? '<h2 style="margin-top:18px">נפוצים</h2>' : '') + quickRow(f, i, h); }).join('') + (S.cnt ? '<div class="fin"><button class="cta w" data-a="close">סיום, ' + (S.cnt === 1 ? 'נוסף מאכל אחד' : 'נוספו ' + S.cnt + ' מאכלים') + '</button></div>' : ''));
}
function top(cls, t, extra) { return '<div class="hd ' + cls + '"><div class="row"><h1>' + t + '</h1><button class="lnk" data-a="close">סגירה</button></div>' + (extra || '') + '</div>'; }
function mealSel(m) { return '<div class="sel" role="group" aria-label="ארוחה">' + MEALS.map(function (x, i) { return '<button class="' + (i === m ? 'on' : '') + '" aria-pressed="' + (i === m) + '" data-a="meal" data-v="' + i + '">' + x[0] + '</button>'; }).join('') + '</div>'; }
function foodV() { fetchFoods(); return top('y', 'מה אכלת?', '<input class="srch" id="q" type="search" aria-label="חיפוש מאכל" placeholder="חיפוש מאכל" autocomplete="off" value="' + esc(S.q || '') + '">') + '<div class="pad"><div id="res"></div><button class="cta w" style="margin-top:16px" data-a="manual">הוספה ידנית מהתווית</button></div>'; }
function amountV() {
  var f = S.f, u = [['גרם', 1]].concat(f.u || []), g = grams();
  return top('y', esc(S.id ? 'עריכה' : 'כמה אכלת?')) + '<div class="pad"><div id="pic">' + picV(g) + '</div><h2>' + esc(nick(f.name)) + '</h2>' + kosherNote() + mealSel(S.m) + '<p class="q">במה מודדים?</p><div class="sel">' + u.slice(0, 12).map(function (x, i) { return '<button class="' + (i === S.u ? 'on' : '') + '" aria-pressed="' + (i === S.u) + '" data-a="unit" data-v="' + i + '">' + esc(x[0]) + (i ? ' <small style="color:inherit">' + fx(x[1]) + ' ג׳</small>' : '') + '</button>'; }).join('') + '</div><div class="big"><input id="amt" aria-label="כמות" inputmode="decimal" autocomplete="off" value="' + S.a + '"><span>' + esc(u[S.u][0]) + '</span></div>' + gramBar(g) + '<div id="calc" class="note">' + amountInfo(g) + '</div>' + (DB.opt.kosher ? tagSel(f) : '') + (SRC[f.src] && !hide() ? '<p style="margin-top:10px"><small>' + SRC[f.src] + '</small></p>' : '') + '<p class="err" id="err" role="alert"></p>' + (S.id ? '<button class="lnk" style="margin-top:10px" data-a="del">מחיקה מהיומן</button>' : '') + '</div><div class="sp"></div><div class="foot"><button class="cta" data-a="addfood">' + (S.id ? 'שמירה' : 'הוספה לצלחת') + '</button></div>';
}
// מה נחשב "שלם" למאכל הזה: גביע, יחידה, פיתה ודומיהם. בלי כף, כי כף היא מידה ולא מוצר
function whole(f) { var u = f.u || [], o = null; ['יחידה בינונית', 'יחידה', 'מנה בינונית', 'פיתה', 'גביע', 'כוס', 'פרוסה'].some(function (n) { return o = u.filter(function (x) { return x[0] === n && x[1] >= 15; })[0]; }); return o || null; }
function picV(g) {
  var src = picOf(S.f.name), w = whole(S.f), p = w ? Math.min(1, g / w[1]) : 1; if (!src) return '';
  return '<div class="pic"><img src="' + src + '" alt="" class="' + (p < 1 ? 'dim' : '') + '">' + (p < 1 ? '<img src="' + src + '" alt="" style="clip-path:inset(0 0 0 ' + f0(100 - p * 100) + '%)"><i style="right:' + f0(p * 100) + '%"></i>' : '') + '</div>';
}
function part(g) {
  var w = whole(S.f); if (!w || !g) return ''; var p = g / w[1], t = [[.25, 'רבע'], [.5, 'חצי'], [.75, 'שלושה רבעים']].filter(function (x) { return Math.abs(p - x[0]) < .02; })[0];
  return (t ? t[1] + ' ' + w[0] : Math.abs(p - 1) < .02 ? w[0] + ' שלם'.replace('שלם', /ה$|כוס/.test(w[0].split(' ')[0]) ? 'שלמה' : 'שלם') : p < 1 ? f0(p * 100) + '% מתוך ' + w[0] : 'פי ' + fx(p) + ' מ' + w[0]) + ' של ' + fx(w[1]) + ' גרם' + (p < .98 && picOf(S.f.name) ? '. החלק הצבעוני הוא מה שאכלת.' : '');
}
function gramBar(g) {
  var w = whole(S.f), m = w ? Math.max(100, Math.ceil(w[1] * (w[1] < 200 ? 2 : 1) / 10) * 10) : 300;
  return '<div class="gb"><button data-a="gram" data-v="-10" aria-label="פחות 10 גרם">פחות 10 ג׳</button><input id="gr" type="range" min="0" max="' + m + '" step="5" value="' + Math.min(m, g) + '" aria-label="כמות בגרמים"><button data-a="gram" data-v="10" aria-label="עוד 10 גרם">עוד 10 ג׳</button></div>' +
    (w ? '<div class="sel fr">' + [['רבע', .25], ['חצי', .5], ['שלושה רבעים', .75], ['הכול', 1]].map(function (x) { return '<button class="' + (Math.abs(g / w[1] - x[1]) < .02 ? 'on' : '') + '" data-a="part" data-v="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '</div>' : '') + '<p class="mut" id="part">' + part(g) + '</p>';
}
// מעדכן את המסך בלי לצייר אותו מחדש, כדי שהגרירה תישאר חלקה
function paint(g) {
  document.getElementById('calc').innerHTML = amountInfo(g); document.getElementById('pic').innerHTML = picV(g); document.getElementById('part').textContent = part(g); var w = whole(S.f); if (w) app.querySelectorAll('[data-a=part]').forEach(function (b) { b.className = Math.abs(g / w[1] - b.dataset.v) < .02 ? 'on' : ''; });
  var r = document.getElementById('gr'); if (document.activeElement !== r || +r.value !== g) r.value = Math.min(+r.max, g);
}
function setGrams(g) {
  g = Math.max(0, Math.round(g)); S.u = 0; S.a = String(g); var a = document.getElementById('amt'); a.value = S.a; a.nextElementSibling.textContent = 'גרם';
  app.querySelectorAll('[data-a=unit]').forEach(function (b, i) { b.className = i ? '' : 'on'; b.setAttribute('aria-pressed', String(!i)); }); paint(g);
}
function grams() { var u = [['גרם', 1]].concat(S.f.u || []), a = num(S.a); return a === null ? 0 : a * u[S.u][1]; }
function amountInfo(g) { function v(i) { var n = S.f.n[i]; return n === null || n === undefined ? 'אין נתון' : i ? fx(n * g / 100) + ' ג׳' : f0(n * g / 100); } return hide() ? f0(g) + ' גרם' : '<b class="n" style="font-size:19px">' + v(0) + '</b> קלוריות, ' + f0(g) + ' גרם<br>חלבון ' + v(1) + ', שומן ' + v(2) + ', פחמימות ' + v(3); }
function manualV() {
  var F = [['nm', 'שם המאכל', 1], ['kc', 'קלוריות ל-100 גרם'], ['mp', 'חלבון, גרם'], ['mf', 'שומן, גרם'], ['mc', 'פחמימות, גרם'], ['mn', 'נתרן, מ״ג (רשות)'], ['ug', 'משקל יחידה אחת בגרם (רשות)']];
  return top('y', 'מאכל חדש', '<p>מעתיקים מהתווית, מהעמודה של 100 גרם.</p>') + '<div class="pad">' + F.map(function (f) { return '<label class="fld">' + f[1] + '<input id="' + f[0] + '" autocomplete="off"' + (f[2] ? ' maxlength="80" value="' + esc(S.q || '') + '"' : ' inputmode="decimal"') + '></label>'; }).join('') + '<p class="err" id="err" role="alert"></p></div><div class="sp"></div><div class="foot"><button class="cta" data-a="savemanual">המשך</button></div>';
}

// ---------- אימונים ----------
var MAIN = ['reformer', 'mat', 'strength', 'walk', 'run', 'yoga', 'swim', 'bike'], DUR = [20, 30, 40, 50, 60];
function goalNow() { return C.plan(DB.profile, kgOn(day)).goal; }
function workRes() { return C.workout(S.t, S.e, S.min, kgOn(day), goalNow()); }
function workInfo() {
  if (!S.t || !S.min) return '<p class="mut">בוחרים סוג אימון ומשך, ורואים הערכה.</p>';
  var r = workRes(), quiet = hide() || C.has(DB.profile, ['preg', 'nurse']); if (quiet) return '<b style="font-size:16px">' + S.min + ' דקות ' + C.W[S.t][0] + '</b>';
  return '<div style="display:flex;gap:14px;align-items:center"><svg width="54" height="54" viewBox="0 0 86 86" style="flex:none" aria-hidden="true"><circle cx="43" cy="43" r="42" fill="#2b46a8"/><circle cx="43" cy="43" r="35" fill="#fff"/><text x="43" y="50" font-size="21" font-weight="700" fill="#1d1b2e" text-anchor="middle" direction="ltr">+' + r.back + '</text></svg><div><b style="font-size:16px;line-height:1.3">נוספות ' + r.back + ' קלוריות לצלחת</b><p><small>נשרפו בערך <bdi dir="ltr">' + r.lo + '–' + r.hi + '</bdi> מעבר למנוחה. מוסיפים רק חלק, כי הערכות כאלה נוטות להגזים.' + (C.W[S.t][5] ? ' לסוג הזה יש מעט מחקרים, אז ההערכה גסה.' : '') + '</small></p></div></div>';
}
function workV() {
  var more = Object.keys(C.W).filter(function (k) { return MAIN.indexOf(k) < 0; }), oth = S.t && MAIN.indexOf(S.t) < 0;
  function b(k, t) { var on = k === 'other' ? oth || S.more : S.t === k; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '" data-a="wtype" data-v="' + k + '"><svg viewBox="0 0 40 30" width="30" height="23" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>' + t + '</button>'; }
  var x = '<div class="g" style="flex:1">' + top('', 'איזה אימון היה?', '<p>' + nice(day) + '</p><div class="tt">' + MAIN.map(function (k) { return b(k, C.W[k][0]); }).join('') + b('other', 'סוג אחר') + '</div>' + (oth || S.more ? '<div class="st">' + more.map(function (k) { return '<button data-a="wtype" data-v="' + k + '" aria-pressed="' + (S.t === k) + '"' + (S.t === k ? ' style="background:var(--ink);color:#fff"' : '') + '>' + C.W[k][0] + '</button>'; }).join('') + '</div>' : '') +
    '<p class="q">כמה דקות?</p><div class="du">' + DUR.map(function (d) { return '<button class="' + (S.min === d && !S.free ? 'on' : '') + '" data-a="wmin" data-v="' + d + '">' + d + '</button>'; }).join('') + '<button class="' + (S.free ? 'on' : '') + '" data-a="wfree" style="font-size:14px">אחר</button></div>' + (S.free ? '<div class="big" style="margin-top:8px"><input id="wm" aria-label="דקות" inputmode="numeric" autocomplete="off" value="' + (S.min || '') + '"><span>דקות</span></div>' : '') +
    '<p class="q">כמה התאמצת?</p><div class="in">' + ['קצת', 'בינוני', 'הרבה'].map(function (t, i) { return '<button class="' + (S.e === i ? 'on' : '') + '" aria-pressed="' + (S.e === i) + '" data-a="weff" data-v="' + i + '">' + t + '</button>'; }).join('') + '</div><label class="chk" style="margin-top:8px"><input type="checkbox" data-c="str"' + (S.str ? ' checked' : '') + '>לספור גם כאימון כוח</label>') + '</div>';
  return x + '<div class="foot"><div id="winfo">' + workInfo() + '</div><p class="err" id="err" role="alert"></p><button class="cta" style="margin-top:10px" data-a="savework">שמירה</button>' + (S.id ? '<button class="lnk" style="margin-top:6px" data-a="delwork">מחיקת האימון</button>' : '') + '</div>';
}
function worksV() {
  var s = new Date(day + 'T12:00:00'), st = shift(day, -s.getDay()), en = shift(st, 6), wk = DB.workouts.filter(function (w) { return w.d >= st && w.d <= en; }), act = wk.reduce(function (a, w) { return a + w.act; }, 0), str = wk.filter(function (w) { return w.str; }).length;
  var names = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'], quiet = hide() || C.has(DB.profile, ['preg', 'nurse']);
  var x = '<div class="hd g"><h1>האימונים שלי</h1><p>השבוע של ' + nice(day) + '</p><div class="row" style="margin-top:14px;gap:4px">' + names.map(function (n, i) { var d = shift(st, i), on = of(DB.workouts, d).length; return '<button data-a="pickday" data-v="' + d + '"' + (d > today() ? ' disabled' : '') + ' aria-label="' + nice(d) + (on ? ', היה אימון' : '') + '" style="flex:1;text-align:center"><svg viewBox="0 0 36 36" width="28" height="28" style="margin:0 auto 2px"><circle cx="18" cy="18" r="16" fill="' + (on ? '#1d1b2e' : '#fff') + '"' + (d === day ? ' stroke="#2b46a8" stroke-width="4"' : '') + '/>' + (on ? '<path d="M11 18L16 23L25 13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' : '') + '</svg>' + n + '</button>'; }).join('') + '</div></div><div class="pad">';
  x += '<div class="row"><b>דקות פעילות</b><span>' + act + ' מתוך 150</span></div><div class="pb"><i style="width:' + Math.min(100, act / 1.5) + '%"></i></div><div class="row" style="margin-top:12px"><b>אימוני כוח</b><span>' + str + ' מתוך 2</span></div><div class="pb"><i style="width:' + Math.min(100, str * 50) + '%"></i></div><p style="margin-top:8px"><small>היעד השבועי של ארגון הבריאות העולמי. מאמץ גבוה נספר כפול. פילאטיס ויוגה קלים לא נספרים כדקות, אבל בהחלט נחשבים לתנועה.</small></p>';
  var all = DB.workouts.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; }).slice(0, 60);
  x += '<h2 style="margin-top:20px">מה עשיתי</h2>' + (all.length ? all.map(function (w) { return '<button class="li" data-a="ework" data-id="' + w.id + '"><span>' + esc(w.name) + '<small>' + nice(w.d) + ', ' + w.min + ' דקות, מאמץ ' + ['קל', 'בינוני', 'גבוה'][w.e] + '</small></span><b>' + (quiet ? '' : '+' + w.back) + '</b></button>'; }).join('') : '<p class="mut" style="padding:12px 0">עוד לא נרשמו אימונים.</p>');
  return x + '</div>' + bar('works');
}

// ---------- הגוף שלי ----------
function chart(l) {
  l = l.slice(-60); if (l.length < 2) return '<p class="mut" style="padding:10px 0">אחרי שתי שקילות יופיע כאן גרף.</p>';
  var T = function (x) { return Date.parse(x.d) / 864e5; }, a = T(l[0]), b = T(l[l.length - 1]), all = l.map(function (x) { return x.kg; }).concat(l.map(function (x) { return x.t; })), lo = Math.min.apply(0, all) - .4, hi = Math.max.apply(0, all) + .4;
  // הזמן מתקדם משמאל לימין, כמו בכל גרף
  function X(x) { return 40 + (T(x) - a) / (b - a) * 290; } function Y(v) { return 12 + (hi - v) / (hi - lo) * 116; }
  return '<svg viewBox="0 0 350 160" width="100%" role="img" aria-label="גרף משקל, מ-' + f1(l[0].kg) + ' ל-' + f1(l[l.length - 1].kg) + '"><g stroke="#e2e0ea">' + [hi - .4, (hi + lo) / 2, lo + .4].map(function (v) { return '<path d="M40 ' + Y(v).toFixed(1) + 'H338"/><text x="34" y="' + (Y(v) + 4).toFixed(1) + '" font-size="12" fill="#565368" stroke="none" text-anchor="end" direction="ltr">' + f1(v) + '</text>'; }).join('') + '</g>' + l.map(function (x) { return '<circle cx="' + X(x).toFixed(1) + '" cy="' + Y(x.kg).toFixed(1) + '" r="3" fill="#9aa7d6"/>'; }).join('') + '<path d="M' + l.map(function (x) { return X(x).toFixed(1) + ' ' + Y(x.t).toFixed(1); }).join('L') + '" fill="none" stroke="#2b46a8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><g font-size="12" fill="#565368"><text x="40" y="152" direction="ltr">' + l[0].d.slice(8) + '.' + l[0].d.slice(5, 7) + '</text><text x="338" y="152" text-anchor="end" direction="ltr">' + l[l.length - 1].d.slice(8) + '.' + l[l.length - 1].d.slice(5, 7) + '</text></g></svg><p><small>נקודות: שקילות. קו: המגמה, בלי הקפיצות של מים ומלח.</small></p>';
}
// הימים המלאים בשבוע האחרון, הממוצע לכל רכיב, ומה שאין עליו מספיק נתונים
function week() {
  var P = DB.profile, R = C.dri(P), days = [], out = [], miss = [];
  for (var i = 0; i < 7; i++) { var d = shift(today(), -i), l = of(DB.foods, d); if (l.length && sum(l, 'kcal') >= .5 * C.plan(P, kgOn(d)).kcal) days.push(l); }
  var F = [].concat.apply([], days), kc = sum(F, 'kcal') || 1; R.fib = C.plan(P, kgOn(today())).fiber;
  if (days.length) ['fib'].concat(Object.keys(MICRO)).forEach(function (k) {
    var ix = KEYS.indexOf(k), known = F.filter(function (f) { return f.n[ix] !== null && f.n[ix] !== undefined; });
    if (sum(known, 'kcal') / kc < .7) { miss.push(NUT[k][0]); return; }
    out.push({ k: k, v: sum(known, k) / days.length, r: R[k] });
  });
  out.sort(function (a, b) { return a.v / a.r - b.v / b.r; });
  return { n: days.length, F: F, out: out, miss: miss };
}
var NUT = Object.assign({ fib: ['סיבים', 'גרם'] }, MICRO);
function gapsOff() { return hide() || C.has(DB.profile, ['preg', 'nurse']); }
// ויטמין K לא מוצע (מדללי דם), ואשלגן לא מוצע במחלת כליות או לב
function lacking(w) { var no = ['vk'].concat(C.has(DB.profile, ['kidney', 'ill']) ? ['k'] : []); return w.n < 3 ? [] : w.out.filter(function (o) { return o.v / o.r < .8 && no.indexOf(o.k) < 0; }); }
var GOOD = '1564 1669 1653 1657 3594 3612 3615 1869 1898 1815 3120 3255 3839 3812 3660 10141 3752 3223 3225 62 41 15 1360 1298 2773 3895 9704 1640 1847 1822 805 1478 1605 3201 3663 4028 1650 443 494 3793 3820 8242 1754 1755 1749 10142 1995 8348 3171 8213 2712 1610 1615 8261 1670 1047 3630'.split(' '), goodSet = {}; GOOD.forEach(function (c) { goodSet[c] = 1; });
// מנה סבירה להצעה, בגרמים: מאכל מרוכז מעט, ירק ופרי יותר
function portion(f) { var kc = f.n[0], w = kc > 450 ? 25 : kc > 330 ? 40 : kc > 200 ? 60 : /^ביצה/.test(f.name) ? 100 : /^(משקה|חלב|יוגורט)/.test(f.name) ? 200 : 130, b = null; f.u.forEach(function (u) { if (u[1] >= w * .7 && u[1] <= w * 1.4 && (!b || Math.abs(u[1] - w) < Math.abs(b - w))) b = u[1]; }); return Math.round(b || w); }
var offers = [];
function gapsV() {
  fetchFoods(); offers = []; var w = week(), L = lacking(w), x = top('g', 'מה חסר לי?', '<p>לפי ' + (w.n === 1 ? 'יום אחד' : w.n + ' ימים') + ' עם רישום מלא בשבוע האחרון.</p>') + '<div class="pad">', u = meatTill(), o = { kosher: DB.opt.kosher, meat: u > 0 };
  if (gapsOff()) return x + '<p class="note">החלק הזה לא מוצג לפי מה שסימנת בפרטים. כדאי לקבל ייעוץ אישי מדיאטן.</p></div>';
  if (w.n < 3) return x + '<p class="note">צריך 3 ימים עם רישום מלא כדי לא להסיק מיום מקרי. יש עכשיו ' + w.n + '.</p></div>';
  if (!L.length) return x + '<p class="note">לא נמצא רכיב שחסר בו הרבה. ככה טוב.</p>' + (w.miss.length ? '<p class="note">אין מספיק נתונים על: ' + w.miss.join(', ') + '.</p>' : '') + '</div>';
  if (u) x += '<p class="note">בשרי עד ' + hhmm(u) + ', לכן אין כאן הצעות חלביות.</p>';
  var mine = DB.foods.filter(function (f) { return f.d >= shift(today(), -60); }).reverse().map(function (f) { return { name: f.name, n: f.n, u: f.u, g: f.g, t: tagOf(f), src: f.src, ui: f.ui, a: f.a, lbl: f.lbl }; }), ate = {}; mine.forEach(function (f) { ate[f.name] = 1; });
  var ideas = (foods || []).filter(function (f) { return goodSet[f.code] && !ate[f.name]; }).map(function (f) { var g = portion(f); return { name: f.name, n: f.n, u: f.u, g: g, t: tagOf(f), src: f.src, ui: 0, a: g, lbl: f0(g) + ' גרם' }; });
  function rows(l) { return l.map(function (z) { var i = offers.push(z.f) - 1; return '<button class="li" data-a="offer" data-v="' + i + '"><span>' + esc(z.f.name) + '<small>' + esc(z.f.lbl) + '</small></span><b>+' + Math.round(z.share * 100) + '%</b></button>'; }).join(''); }
  L.slice(0, S.all ? 20 : 3).forEach(function (g) {
    var ix = KEYS.indexOf(g.k), a = C.sources(mine, ix, g.r, o).slice(0, 3), kind = {}, b = C.sources(ideas, ix, g.r, o).filter(function (z) { var w = z.f.name.split(/[ ,]/), k = w[0] === 'דג' || w[0] === 'סלט' ? w[1] : w[0]; if (kind[k]) return false; return kind[k] = true; }).slice(0, a.length > 1 ? 2 : 3), pc = Math.round(g.v / g.r * 100);
    x += '<section style="margin-top:20px"><div class="row"><h2>' + NUT[g.k][0] + '</h2><span>' + pc + '% מהמומלץ</span></div><div class="pb"><i style="width:' + pc + '%"></i></div>' + (a.length ? '<p class="q" style="font-size:15px">מהמאכלים שכבר נרשמו</p>' + rows(a) : '') + (b.length ? '<p class="q" style="font-size:15px">רעיונות חדשים</p>' + rows(b) : '') + (!a.length && !b.length ? '<p class="mut" style="margin-top:8px">' + (foods ? 'לא מצאתי מאכל רגיל שמוסיף הרבה.' : 'טוען מאכלים...') + '</p>' : '') + (g.k === 'vd' ? '<p style="margin-top:6px"><small>קשה להגיע לכמות המומלצת של ויטמין D מאוכל בלבד. אפשר לשאול את הרופא.</small></p>' : '') + '</section>';
  });
  if (L.length > 3 && !S.all) x += '<button class="cta w" style="margin-top:16px" data-a="allgaps">עוד ' + (L.length - 3) + ' רכיבים</button>';
  return x + (w.miss.length ? '<p class="note">אין מספיק נתונים על: ' + w.miss.join(', ') + '.</p>' : '') + '<p style="margin-top:12px"><small>האחוז ליד מאכל: כמה הוא מוסיף מהכמות היומית המומלצת. זו הערכה לפי מה שנרשם, ולא בדיקה של חוסר בגוף. לא מתחילים תוסף בלי לשאול רופא.</small></p></div>';
}
function micros() {
  var w = week(); if (!w.n) return '<p class="note">אחרי יום אחד של רישום מלא יופיעו כאן ויטמינים ומינרלים.</p>';
  return '<p class="mut">' + (w.n === 1 ? 'לפי יום אחד' : 'ממוצע של ' + w.n + ' ימים') + ' עם רישום מלא, מול הכמות המומלצת ליום.</p><button class="cta w" style="margin-top:10px" data-a="gaps">מה חסר לי ומה לאכול</button>' + w.out.map(function (o) { var pc = Math.round(o.v / o.r * 100); return '<div style="margin-top:10px"><div class="row"><b>' + NUT[o.k][0] + '</b><span>' + fx(o.v) + ' מתוך ' + fx(o.r) + ' ' + NUT[o.k][1] + '</span></div><div class="pb"><i style="width:' + Math.min(100, pc) + '%"></i></div></div>'; }).join('') + '<div class="row" style="margin-top:14px"><b>נתרן (מלח)</b><span>' + f0(sum(w.F, 'na') / w.n) + ' מ״ג, מומלץ עד 2,000</span></div>' + (w.miss.length ? '<p class="note">אין מספיק נתונים על: ' + w.miss.join(', ') + '.</p>' : '') + '<p style="margin-top:8px"><small>זו הערכה לפי מה שנרשם, ולא בדיקה של חוסר בגוף.</small></p>';
}
function bodyV() {
  var P = DB.profile, l = C.trend(sortedW()), now = l[l.length - 1], first = l[0], h = hide(), r = C.plan(P, now.kg), x = '<div class="hd p"><h1>הגוף שלי</h1>';
  if (h) return x + '<p>מספרי משקל וקלוריות מוסתרים, לפי מה שסימנת בפרטים.</p></div><div class="pad"><p class="note">אם האוכל או המשקל מעסיקים אותך הרבה, כדאי לדבר עם רופא או דיאטן שמכיר את התחום.</p></div>' + bar('body');
  var has = P.target && P.goal !== 'keep' && Math.abs(P.start - P.target) > .05, k = has ? Math.max(0, Math.min(1, (P.start - now.kg) / (P.start - P.target))) : 0;
  x += '<p class="n" style="font-size:32px;margin-top:8px">' + f1(now.kg) + ' <span style="font-size:17px">ק״ג</span></p><p>' + nice(now.d) + (l.length > 1 ? ', מגמה ' + f1(now.t) : '') + '</p>';
  if (has) { var w = C.weeks(P, now.kg); x += '<div class="pb" style="background:#fff;height:16px;border-radius:8px;margin-top:12px"><i style="background:var(--ink);width:' + k * 100 + '%"></i></div><div class="row" style="margin-top:4px"><span>התחלה ' + f1(P.start) + '</span><span>יעד ' + f1(P.target) + '</span></div><p style="margin-top:6px">' + (r.notes[0] === 'reached' ? 'הגעת ליעד.' : 'נשארו ' + f1(Math.abs(P.target - now.kg)) + ' ק״ג.' + (w ? ' לפי התוכנית, בערך ' + w + ' שבועות.' : '')) + '</p>'; }
  x += '<button class="cta" style="margin-top:14px" data-a="weigh">שקילה חדשה</button></div><div class="pad">' + chart(l) + '</div><div class="ti" style="padding-top:0">';
  var b = C.bmi(now.kg, P.height);
  if (P.waist) { var q = C.whtr(P.waist, P.height); x += '<div class="g">מותן לגובה<b class="n">' + q.toFixed(2) + '</b>' + (q < .4 ? 'מתחת לטווח 0.4 עד 0.5' : q < .5 ? 'בטווח המומלץ, עד 0.5' : 'השאיפה: מותן עד ' + Math.floor(P.height / 2 - .01) + ' ס״מ') + '</div>'; }
  else x += '<button class="g" data-a="set">מותן לגובה<b>להוסיף היקף מותן</b>מדד טוב יותר ממשקל לבד</button>';
  x += '<div style="background:var(--gry)">BMI<b class="n">' + f1(b) + '</b>טווח מקובל <bdi dir="ltr">18.5–24.9</bdi>. לא מבדיל שריר משומן</div>';
  if (P.waist) x += '<div style="background:var(--gry)">אחוז שומן משוער<b class="n">' + f0(C.rfm(P, P.waist)) + '%</b>לפי גובה ומותן, סטייה של כ-5</div>';
  var nv = P.waist && P.neck && (P.sex === 'm' || P.hip) ? C.navy(P, P.waist, P.neck, P.hip) : null;
  if (nv) x += '<div style="background:var(--gry)">שומן לפי היקפים<b class="n">' + f0(nv) + '%</b>שיטת הצי האמריקאי, סטייה של כ-4</div>';
  x += '</div>';
  if (P.waist && P.waistD && P.waistD < shift(today(), -30)) x += '<div class="pad" style="padding-bottom:0"><p class="note" style="margin:0">מדידת המותן מלפני יותר מחודש. כדאי למדוד שוב.</p></div>';
  if (!r.none) x += '<div class="pad"><h2>איך חושב היעד שלי</h2><div class="li"><span>הגוף במנוחה מוחלטת</span><b>' + f0(r.bmr) + '</b></div><div class="li"><span>יום רגיל בלי אימונים<small>סביר בין ' + f0(Math.round((r.tdee - r.err) / 50) * 50) + ' ל-' + f0(Math.round((r.tdee + r.err) / 50) * 50) + '</small></span><b>' + f0(r.tdee) + '</b></div><div class="li"><span>היעד היומי שלי</span><b>' + f0(r.kcal) + '</b></div></div>';
  if (!C.has(P, ['preg', 'nurse'])) x += '<div class="pad"><h2>ויטמינים ומינרלים</h2>' + micros() + '</div>';
  return x + bar('body');
}
function weighV() { return top('p', 'מה המשקל?', '<p>' + nice(day) + '. עדיף בבוקר, לפני האוכל.</p><div class="big"><input id="v" aria-label="משקל בקילו" inputmode="decimal" autocomplete="off"><span>ק״ג</span></div><p class="err" id="err" role="alert"></p>') + '<div class="sp"></div><div class="foot">' + (of(DB.weights, day).length && DB.weights.length > 1 ? '<button class="lnk" style="margin-bottom:8px" data-a="delw">מחיקת השקילה של היום הזה</button>' : '') + '<button class="cta" data-a="savew">שמירה</button></div>'; }

// ---------- הגדרות ----------
function setV() {
  var P = draft, x = top('b', 'הגדרות') + '<div class="pad"><h2>הפרטים שלי</h2>';
  function i(k, t) { return '<label class="fld">' + t + '<input id="s_' + k + '" inputmode="decimal" autocomplete="off" value="' + (P[k] || '') + '"></label>'; }
  x += i('age', 'גיל') + i('height', 'גובה, ס״מ') + i('waist', 'היקף מותן, ס״מ (רשות)') + i('neck', 'היקף צוואר, ס״מ (רשות)') + (P.sex === 'f' ? i('hip', 'היקף ירכיים, ס״מ (רשות)') : '');
  x += '<label class="fld">יום רגיל, בלי אימונים<select id="s_act">' + ACT.map(function (a, j) { return '<option value="' + j + '"' + (P.act === j ? ' selected' : '') + '>' + a[0] + '</option>'; }).join('') + '</select></label><h2 style="margin-top:22px">מצב רפואי</h2>' + flagBox(P);
  x += '<h2 style="margin-top:18px">המטרה</h2><div class="g" style="border-radius:22px;padding:4px 14px 16px;margin-top:8px">' + goalBox(P) + '</div><p class="err" id="err" role="alert"></p><button class="cta" style="margin-top:14px" data-a="saveset">שמירת הפרטים</button><button class="cta w" style="margin-top:10px" data-a="redo">מילוי השאלון מחדש</button><p style="margin-top:6px"><small>היומן, השקילות והאימונים נשארים.</small></p>';
  x += '<h2 style="margin-top:28px">כשרות, שבת וחגים</h2><label class="fld">המתנה בין בשר לחלב<select id="o_kosher">' + WAIT.map(function (w) { return '<option value="' + w[0] + '"' + (DB.opt.kosher === w[0] ? ' selected' : '') + '>' + w[1] + '</option>'; }).join('') + '</select></label><label class="chk" style="margin-top:8px"><input type="checkbox" id="o_shab"' + (DB.opt.shab ? ' checked' : '') + '>תאריך עברי, שבת, חגים וצומות</label><label class="fld">זמני שבת לפי<select id="o_city">' + Object.keys(H.CITY).map(function (c) { return '<option value="' + c + '"' + (DB.opt.city === c ? ' selected' : '') + '>' + H.CITY[c][0] + '</option>'; }).join('') + '</select></label><p style="margin-top:8px"><small>נשמר מיד. הסימון בשרי, חלבי או פרווה הוא לפי שם המאכל, והוא לא אישור כשרות. הזמנים משוערים, כדאי לבדוק בלוח מקומי.</small></p>';
  x += '<details style="margin-top:28px"><summary>מקורות התמונות</summary><p class="mut">חלק מהתמונות הן נחלת הכלל, ממשרד החקלאות של ארצות הברית ומ-Wikimedia Commons. אלה התמונות שמחייבות קרדיט. הן נחתכו, הרקע נוקה והגודל הוקטן:</p>' + PIC_BY.map(function (p) { return '<p><small><a href="' + esc(p[2]) + '" target="_blank" rel="noopener">' + esc(decodeURIComponent(p[2].split('File:')[1] || '').replace(/_/g, ' ')) + '</a>, ' + esc(p[0]) + ', ' + esc(p[1]) + '</small></p>'; }).join('') + '</details>';
  x += '<h2 style="margin-top:28px">הנתונים שלי</h2><p class="mut">הכול נשמר רק במכשיר הזה. מחיקת נתוני הדפדפן תמחק גם אותם, אז כדאי לשמור גיבוי מדי פעם.</p><button class="cta w" style="margin-top:10px" data-a="export">שמירת גיבוי לקובץ</button><label class="cta w" style="margin-top:10px;cursor:pointer;line-height:38px">שחזור מגיבוי<input id="imp" type="file" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label><button class="lnk" style="margin-top:14px;color:#a3210d" data-a="wipe">' + (S.sure ? 'לחיצה נוספת תמחק הכול לצמיתות' : 'מחיקת כל הנתונים') + '</button>';
  return x + '<h2 style="margin-top:24px">על החישובים</h2><p class="mut" style="font-size:14px">אלה הערכות סטטיסטיות, לא בדיקה רפואית ולא תחליף לרופא או דיאטן. אצל אדם מסוים הטעות יכולה להיות כמה מאות קלוריות. בזמן אימון, כאב בחזה, קוצר נשימה חריג או עילפון: להפסיק ולפנות לרופא.<br><br>המאכלים: מאגר התזונה הלאומי, משרד הבריאות, data.gov.il; השלמות מ-<bdi>USDA FoodData Central</bdi>; מוצרי סופר מ-<bdi>Open Food Facts</bdi> (openfoodfacts.org, רישיון ODbL). נלקחו ב-22.12.2026. הוצאה יומית: האקדמיות הלאומיות של ארה״ב, 2023. אימונים: <bdi>Compendium of Physical Activities 2024</bdi>. ויטמינים: ערכי DRI. יחס מותן לגובה: NICE.</p><p style="margin-top:16px"><small>גרסה ' + VER + '</small></p></div>';
}

function render() {
  app.className = '';
  if (asking()) { if (!draft) draft = DB.profile ? Object.assign(editDraft(), { kosher: DB.opt.kosher }) : { flags: [], act: null, goal: null }; app.innerHTML = onboard(); }
  else {
    if (S.n === 'set' && !draft) draft = editDraft();
    if (S.n !== 'set') draft = null;
    app.innerHTML = ({ home: homeV, food: foodV, amount: amountV, manual: manualV, work: workV, works: worksV, body: bodyV, weigh: weighV, set: setV, gaps: gapsV }[S.n] || homeV)();
    if (S.n === 'food') results();
  }
}
function editDraft() { return Object.assign({}, DB.profile, { flags: (DB.profile.flags || []).slice(), weight: kgOn(today()) }); }
function keepSet() { ['age', 'height', 'waist', 'neck', 'hip'].forEach(function (k) { var e = document.getElementById('s_' + k); if (e) draft[k] = num(e.value); }); var a = document.getElementById('s_act'); if (a) draft.act = +a.value; var v = document.getElementById('v'); if (v) draft.target = num(v.value); }
function openAmount(f, m, extra) { var u = f.u || [], i = 0; ['יחידה בינונית', 'יחידה', 'מנה בינונית', 'פיתה', 'פרוסה', 'גביע', 'כוס', 'כף'].some(function (n) { return u.some(function (x, j) { if (x[0] === n && j < 11) { i = j + 1; return true; } }); }); return Object.assign({ f: { name: f.name, n: f.n, u: u, t: f.t, src: f.src }, at: (f.d || day) === today() ? hhmm(Date.now()) : '', m: m, u: i, a: i ? '1' : '100' }, extra); }
function nowMeal() { var h = new Date().getHours(); return h < 11 ? 0 : h < 16 ? 1 : h < 18 ? 2 : 3; }

var A = {
  gaps: function () { go('gaps'); }, allgaps: function () { S.all = 1; re(); },
  offer: function (d) { var f = offers[+d.v]; if (f) go('amount', { f: { name: f.name, n: f.n, u: f.u || [], t: f.t, src: f.src }, at: hhmm(Date.now()), d: today(), m: nowMeal(), u: f.ui || 0, a: String(f.a) }); },
  tag: function (d) { DB.tags[S.f.name] = d.v; if (d.v === 'm' && !S.at && (S.d || day) === today()) S.at = hhmm(Date.now()); save(); re(); },
  skipshab: function (d) { DB.opt.skip = d.v; save(); re(); },
  fillshab: function (d) {
    var add = [], old = DB.foods.slice(), copy = function (from, to, only) { var have = of(DB.foods, to); of(DB.foods, from).forEach(function (f) { if ((only === undefined || f.m === only) && !have.some(function (z) { return z.m === f.m; })) add.push(Object.assign({}, f, { id: uid(), d: to, at: null })); }); };
    copy(d.from, d.v); if (!H.day(shift(d.v, -1)).rest) copy(shift(d.from, -1), shift(d.v, -1), 3);
    DB.foods = DB.foods.concat(add); if (save()) { day = d.v; history.replaceState({ s: S, day: day }, ''); render(); scrollTo(0, 0); toast('נוספו ' + add.length + ' מאכלים', function () { DB.foods = old; }); }
  },
  redo: function () { draft = null; S = { n: 'on', redo: 1 }; history.pushState({ s: S, day: day }, ''); render(); scrollTo(0, 0); },
  start: function () { S = { n: 'on', step: 0, redo: S.redo }; history.pushState({ s: S, day: day }, ''); render(); scrollTo(0, 0); move('fw'); },
  pick: function (d, b) {
    if (asking() && d.f !== 'goal') { // בחירה אחת: מסמנים מיד וממשיכים לבד, בלי לבנות את המסך מחדש
      draft[d.f] = d.f === 'sex' ? d.v : +d.v; if (d.v === 'm') draft.flags = draft.flags.filter(function (x) { return x !== 'preg' && x !== 'nurse'; });
      app.querySelectorAll('.op').forEach(function (o) { var on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); });
      clearTimeout(auto); auto = setTimeout(function () { A.next(); autoAt = Date.now(); }, 240); return;
    }
    var f = d.f, v = f === 'act' || f === 'kosher' ? +d.v : d.v; if (S.n === 'set') keepSet(); else if (f === 'goal') { var t = val('v'); if (t !== null) draft.target = t; } draft[f] = v; if (f === 'sex' && v === 'm') draft.flags = draft.flags.filter(function (x) { return x !== 'preg' && x !== 'nurse'; }); var y = scrollY; render(); scrollTo(0, y); },
  back: function () { clearTimeout(auto); history.back(); },
  next: function () {
    clearTimeout(auto); if (Date.now() - autoAt < 300) return; // לחיצה שנשארה מהשאלה הקודמת
    var i = S.step || 0, k = STEPS[i], e = '';
    if (RNG[k]) { var v = val('v'); if (k === 'waist' && v === null && !document.getElementById('v').value.trim()) draft.waist = null; else if ((e = check(k, v))) return fail(k === 'age' && v !== null && v < 19 ? 'האפליקציה מיועדת לגיל 19 ומעלה. בגיל צעיר יותר כדאי להתייעץ עם רופא.' : e); else draft[k] = k === 'age' ? Math.floor(v) : v; }
    else if (k !== 'flags' && (draft[k] === null || draft[k] === undefined)) return fail('צריך לבחור אחת מהאפשרויות');
    if (k === 'goal') {
      if (draft.goal === 'lose' && !C.canLose(draft, draft.weight) || draft.goal !== 'keep' && C.has(draft, ['preg', 'nurse', 'ed'])) return fail('צריך לבחור אחת מהאפשרויות');
      draft.target = val('v'); if ((e = checkTarget(draft))) return fail(e);
      var w = draft.weight, P = DB.profile; if (!P || draft.goal !== P.goal || draft.target !== P.target) draft.start = w; if (!P || draft.waist !== P.waist) draft.waistD = draft.waist ? today() : null; DB.opt.kosher = draft.kosher || 0; delete draft.kosher; delete draft.weight; DB.profile = draft; if (!P || w !== kgOn(today())) setW(today(), w); save(); draft = null; S = { n: 'home' }; day = today(); history.pushState({ s: S, day: day }, ''); render(); move('fade'); return scrollTo(0, 0);
    }
    S = { n: 'on', step: i + 1, redo: S.redo }; history.pushState({ s: S, day: day }, ''); render(); scrollTo(0, 0); move('fw'); var f = document.getElementById('v'); if (f && k !== 'flags') f.focus({ preventScroll: true });
  },
  tab: function (d) { go(d.v); }, set: function () { draft = null; go('set'); }, close: function () { history.back(); }, weigh: function () { go('weigh'); },
  day: function (d) { var n = shift(day, +d.v); if (n <= today()) { day = n; history.replaceState({ s: S, day: day }, ''); render(); } },
  pickday: function (d) { day = d.v; history.replaceState({ s: S, day: day }, ''); render(); },
  food: function (d) { go('food', { m: d.m === undefined ? nowMeal() : +d.m }); var q = document.getElementById('q'); if (q) q.focus(); },
  gram: function (d) { setGrams(grams() + +d.v); }, part: function (d) { setGrams(whole(S.f)[1] * d.v); },
  quick: function (d) {
    var i = +d.i, f = shown[i]; if (S.k && S.k.i === i) { S.k = null; return requick(); }
    if (DB.opt.kosher && tagOf(f) === 'd' && meatTill() && day === today()) return A.choose(d); // יש המתנה בין בשר לחלב: עוברים למסך שמזהיר
    S.k = { i: i, z: 0, c: firstCount(f), id: uid() }; S.cnt = (S.cnt || 0) + 1; if (quickSet()) { requick(); toast(nick(f.name) + ' נוסף'); }
  },
  qc: function (d) {
    var k = S.k, c = k.c + +d.v; if (d.v > 0 && k.c < 1) c = 1; if (d.v < 0 && k.c <= 1) c = k.c > .5 ? .5 : 0; if (c > 30) return;
    if (!c) { DB.foods = DB.foods.filter(function (x) { return x.id !== k.id; }); S.cnt--; S.k = null; save(); toast('הוסר'); return requick(); }
    k.c = c; quickSet(); requick();
  },
  qz: function (d) { S.k.z = +d.v; S.k.c = 1; quickSet(); requick(); },
  refood: function () { fetchFoods(); results(); },
  choose: function (d) { var f = shown[+d.i]; history.replaceState({ s: S, day: day }, ''); go('amount', openAmount(f, S.m)); },
  manual: function () { history.replaceState({ s: S, day: day }, ''); go('manual', { m: S.m, q: S.q }); },
  savemanual: function () {
    var nm = document.getElementById('nm').value.trim(), v = ['kc', 'mp', 'mf', 'mc'].map(val), na = val('mn'), ug = val('ug');
    if (!nm) return fail('צריך לכתוב שם'); if (v.some(function (x) { return x === null; })) return fail('צריך למלא קלוריות, חלבון, שומן ופחמימות. אם אין, לכתוב 0');
    if (v.some(function (x) { return x < 0; }) || v[0] > 900 || v[1] + v[2] + v[3] > 101) return fail('המספרים לא מסתדרים ל-100 גרם. כדאי לבדוק שוב בתווית');
    if (na !== null && (na < 0 || na > 40000)) return fail('ערך הנתרן לא הגיוני'); if (ug !== null && (ug <= 0 || ug > 2000)) return fail('משקל היחידה צריך להיות בין 1 ל-2000 גרם');
    var n = KEYS.map(function (k) { return k === 'na' ? na : null; }); v.forEach(function (x, i) { n[i] = x; });
    var c = { id: uid(), name: nm, n: n, u: ug ? [['יחידה', ug]] : [] }; DB.custom.push(c); save(); go('amount', openAmount(c, S.m));
  },
  meal: function (d) { S.m = +d.v; render(); }, unit: function (d) { var g = grams(); S.u = +d.v; S.a = S.u ? '1' : String(Math.round(g) || 100); render(); },
  addfood: function () {
    var a = num(S.a), g = grams(), u = S.u ? S.f.u[S.u - 1][0] : 'גרם'; if (a === null || g <= 0) return fail('צריך לכתוב כמות'); if (g > 5000) return fail('הכמות גדולה מדי, כדאי לבדוק');
    var at = null; if (DB.opt.kosher && tagOf(S.f) === 'm' && S.at) { at = new Date((S.d || day) + 'T' + S.at + ':00').getTime(); if (at > Date.now() + 6e4) return fail('השעה שכתבת עוד לא הגיעה'); }
    var o = { id: S.id || uid(), d: S.d || day, m: S.m, name: S.f.name, n: S.f.n, u: S.f.u, t: tagOf(S.f), src: S.f.src || 0, at: at, ui: S.u, a: a, g: g, lbl: S.u ? fx(a) + ' × ' + u + ', ' + f0(g) + ' גרם' : f0(g) + ' גרם' }, old = S.id;
    if (old) DB.foods = DB.foods.map(function (x) { return x.id === old ? o : x; }); else DB.foods.push(o);
    if (save()) { home(); toast(old ? 'נשמר' : 'נוסף לצלחת'); }
  },
  edit: function (d) { var f = DB.foods.filter(function (x) { return x.id === d.id; })[0]; if (f) go('amount', { f: { name: f.name, n: f.n, u: f.u || [], t: f.t, src: f.src }, at: f.at ? hhmm(f.at) : '', m: f.m, u: f.ui || 0, a: String(f.a), id: f.id, d: f.d }); },
  del: function () { var i = S.id, f = DB.foods.filter(function (x) { return x.id === i; })[0]; DB.foods = DB.foods.filter(function (x) { return x.id !== i; }); save(); home(); toast('נמחק', function () { DB.foods.push(f); }); },
  work: function () { go('work', { t: null, min: 0, e: 1, str: false }); },
  wtype: function (d) { if (d.v === 'other') { S.more = !S.more; if (MAIN.indexOf(S.t) >= 0) S.t = null; } else { S.t = d.v; S.more = MAIN.indexOf(d.v) < 0; S.str = !!C.W[d.v][4]; } re(); },
  wmin: function (d) { S.min = +d.v; S.free = false; re(); }, wfree: function () { S.free = true; re(); var e = document.getElementById('wm'); if (e) e.focus(); }, weff: function (d) { S.e = +d.v; re(); },
  savework: function () {
    if (!S.t) return fail('צריך לבחור סוג אימון'); if (!S.min || S.min < 1 || S.min > 600) return fail('צריך לכתוב משך בין 1 ל-600 דקות');
    var r = workRes(), i = S.id; if (i) DB.workouts = DB.workouts.filter(function (x) { return x.id !== i; }); DB.workouts.push({ id: i || uid(), d: day, t: S.t, name: C.W[S.t][0], min: S.min, e: S.e, str: S.str, net: r.net, back: r.back, act: r.active }); if (save()) { home(); toast('האימון נשמר'); }
  },
  ework: function (d) { var w = DB.workouts.filter(function (x) { return x.id === d.id; })[0]; if (!w || !C.W[w.t]) return; day = w.d; go('work', { id: w.id, t: w.t, min: w.min, e: w.e, str: w.str, free: DUR.indexOf(w.min) < 0 }); },
  delwork: function () { var i = S.id, w = DB.workouts.filter(function (x) { return x.id === i; })[0]; DB.workouts = DB.workouts.filter(function (x) { return x.id !== i; }); save(); home(); toast('האימון נמחק', function () { DB.workouts.push(w); }); },
  savew: function () { var v = val('v'), e = check('weight', v); if (e) return fail(e); var l = sortedW().filter(function (x) { return x.d !== day; }), p = l[l.length - 1]; if (p && Math.abs(p.kg - v) > 10 && !S.sure) { S.sure = 1; return fail('יש הפרש גדול מהשקילה הקודמת (' + f1(p.kg) + '). אם זה נכון, ללחוץ שוב על שמירה'); } setW(day, v); if (save()) { go('body'); toast('המשקל נשמר'); } },
  delw: function () { var w = of(DB.weights, day)[0]; DB.weights = DB.weights.filter(function (x) { return x !== w; }); save(); go('body'); toast('השקילה נמחקה', function () { DB.weights.push(w); }); },
  saveset: function () {
    keepSet(); var e = check('age', draft.age) || check('height', draft.height); ['waist', 'neck', 'hip'].forEach(function (k) { if (!e && draft[k] !== null && draft[k] !== undefined) e = check(k, draft[k]); });
    if (!e && (draft.goal === 'lose' && !C.canLose(draft, draft.weight) || draft.goal !== 'keep' && C.has(draft, ['preg', 'nurse', 'ed']))) e = 'המטרה לא מתאימה למצב הרפואי שסימנת. כדאי לבחור שמירה על המשקל';
    if (!e) e = checkTarget(draft); if (e) return fail(e);
    var P = DB.profile; if (draft.goal !== P.goal || draft.target !== P.target) draft.start = draft.weight; if (draft.waist !== P.waist) draft.waistD = draft.waist ? today() : null;
    draft.age = Math.floor(draft.age); delete draft.weight; DB.profile = draft; draft = null; if (save()) { home(); toast('הפרטים נשמרו'); }
  },
  export: function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(DB)], { type: 'application/json' })); a.download = 'גיבוי הצלחת ' + today() + '.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); },
  wipe: function (d, el) { if (!S.sure) { S.sure = 1; el.textContent = 'לחיצה נוספת תמחק הכול לצמיתות'; return; } DB = blank(); save(); draft = null; S = { n: 'on' }; history.pushState({ s: S }, ''); render(); scrollTo(0, 0); }
};
function re() { var y = scrollY; render(); scrollTo(0, y); }
app.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b && !b.disabled && A[b.dataset.a]) A[b.dataset.a](b.dataset, b); });
app.addEventListener('input', function (e) {
  var t = e.target; if (t.id === 'q') results();
  else if (t.id === 'at') S.at = t.value;
  else if (t.id === 'amt') { S.a = t.value; paint(grams()); }
  else if (t.id === 'gr') setGrams(+t.value);
  else if (t.id === 'wm') { S.min = Math.round(num(t.value) || 0); document.getElementById('winfo').innerHTML = workInfo(); }
});
app.addEventListener('change', function (e) {
  var t = e.target;
  if (t.dataset.c === 'flag') { if (S.n === 'set') keepSet(); draft.flags = draft.flags.filter(function (x) { return x !== t.value; }); if (t.checked) draft.flags.push(t.value); if (S.n === 'set') re(); }
  else if (t.id === 'o_kosher') { DB.opt.kosher = +t.value; if (save()) toast('נשמר'); }
  else if (t.id === 'o_city') { DB.opt.city = t.value; if (save()) toast('נשמר'); }
  else if (t.id === 'o_shab') { DB.opt.shab = t.checked; if (save()) toast('נשמר'); }
  else if (t.dataset.c === 'str') S.str = t.checked;
  else if (t.id === 'imp' && t.files[0]) t.files[0].text().then(function (x) { var r = JSON.parse(x); if (!clean(r)) throw 0; var old = DB; DB = fill(r); if (!save()) { DB = old; return; } draft = null; home(); toast('הגיבוי שוחזר', function () { DB = old; }); }).catch(function () { fail('הקובץ הזה לא גיבוי תקין'); });
});
app.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { var b = app.querySelector('.foot .cta'); if (b) b.click(); } });
// גיבוי מגיע מקובץ, לכן בודקים כל שורה לפני שמקבלים אותו
function clean(r) {
  var N = function (x) { return typeof x === 'number' && isFinite(x); }, D = function (x) { return /^\d{4}-\d\d-\d\d$/.test(x); }, I = function (x) { return /^[a-z0-9]+$/.test(x); }, T = function (x) { return typeof x === 'string'; };
  var U = function (u) { return Array.isArray(u) && u.every(function (x) { return T(x[0]) && N(x[1]); }); }, V = function (n) { return Array.isArray(n) && n.length === KEYS.length && n.every(function (x) { return x === null || N(x); }); };
  if (!valid(r) || !r.profile || !r.weights.length) return false; var p = r.profile, o = function (x) { return x === null || x === undefined || N(x); };
  var q = r.opt, G = function (t) { return t === undefined || t === '' || !!TAGS[t]; };
  if (q !== undefined && (!q || typeof q !== 'object' || !WAIT.some(function (w) { return w[0] === q.kosher; }) || typeof q.shab !== 'boolean' || !Object.prototype.hasOwnProperty.call(H.CITY, q.city) || !(q.skip === '' || D(q.skip)))) return false;
  if (r.tags !== undefined && (!r.tags || typeof r.tags !== 'object' || Array.isArray(r.tags) || !Object.keys(r.tags).every(function (k) { return G(r.tags[k]); }))) return false;
  if (!r.foods.every(function (f) { return G(f.t) && (f.at == null || N(f.at)) && (f.src == null || N(f.src)); })) return false;
  return (p.sex === 'm' || p.sex === 'f') && N(p.age) && p.age >= 19 && N(p.height) && N(p.start) && [0, 1, 2].indexOf(p.act) >= 0 && ['lose', 'keep', 'gain'].indexOf(p.goal) >= 0 && (p.goal === 'keep' || N(p.target)) && Array.isArray(p.flags) && p.flags.every(T) && o(p.waist) && o(p.neck) && o(p.hip) && o(p.target) && (p.waistD == null || D(p.waistD)) &&
    r.weights.every(function (w) { return D(w.d) && N(w.kg); }) && r.foods.every(function (f) { return I(f.id) && D(f.d) && [0, 1, 2, 3].indexOf(f.m) >= 0 && T(f.name) && T(f.lbl) && N(f.g) && N(f.a) && V(f.n) && U(f.u) && N(f.ui) && f.ui >= 0 && f.ui <= f.u.length; }) &&
    r.workouts.every(function (w) { return I(w.id) && D(w.d) && T(w.name) && !!C.W[w.t] && [0, 1, 2].indexOf(w.e) >= 0 && N(w.min) && N(w.back) && N(w.act); }) && r.custom.every(function (c) { return I(c.id) && T(c.name) && V(c.n) && U(c.u); });
}
if (!DB.profile) S = { n: 'on' };
history.replaceState({ s: S, day: day }, ''); render();
var opened = today(); document.addEventListener('visibilitychange', function () { if (!document.hidden && opened !== today()) { if (day === opened) day = today(); opened = today(); if (S.n === 'home') render(); } });
setInterval(function () { if (!document.hidden && S.n === 'home' && DB.profile && DB.opt.kosher && !document.getElementById('toast').className) re(); }, 6e4);
setTimeout(fetchFoods, 900);
document.addEventListener('touchstart', function () {}, { passive: true }); // מפעיל את סימון הלחיצה באייפון
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
})();
