/* לוח עברי, חגים, צומות וזמני שבת, מחושבים במכשיר. מנהג ארץ ישראל. הזמנים הם הערכה. */
(function (root) {
  'use strict';
  var DAY = 864e5, EPOCH = -2092590; // א' בתשרי א' ביחס ל-1.1.1970, נבדק מול Intl
  function mod(a, b) { return ((a % b) + b) % b; }
  function leap(y) { return mod(7 * y + 1, 19) < 7; }
  function elapsed(y) {
    var m = Math.floor((235 * y - 234) / 19), p = 12084 + 13753 * m, d = 29 * m + Math.floor(p / 25920);
    return mod(3 * (d + 1), 7) < 3 ? d + 1 : d;
  }
  function newYear(y) {
    var a = elapsed(y - 1), b = elapsed(y), c = elapsed(y + 1);
    return EPOCH + b + (c - b === 356 ? 2 : b - a === 382 ? 1 : 0);
  }
  var NAMES = { 7: 'תשרי', 8: 'חשוון', 9: 'כסלו', 10: 'טבת', 11: 'שבט', 12: 'אדר', 13: 'אדר ב׳', 1: 'ניסן', 2: 'אייר', 3: 'סיוון', 4: 'תמוז', 5: 'אב', 6: 'אלול' };
  function months(y) {
    var len = newYear(y + 1) - newYear(y), l = leap(y), full = len % 10 === 5, short = len % 10 === 3;
    var o = [[7, 30], [8, full ? 30 : 29], [9, short ? 29 : 30], [10, 29], [11, 30], [12, l ? 30 : 29]]; if (l) o.push([13, 29]);
    return o.concat([[1, 30], [2, 29], [3, 30], [4, 29], [5, 30], [6, 29]]);
  }
  function heb(iso) {
    var n = Math.round(Date.parse(iso + 'T00:00:00Z') / DAY), y = +iso.slice(0, 4) + 3761; while (newYear(y) > n) y--;
    var r = n - newYear(y), ms = months(y), i = 0; while (r >= ms[i][1]) r -= ms[i++][1];
    return { y: y, m: ms[i][0], d: r + 1, leap: leap(y), wd: mod(n + 4, 7) };
  }
  function gem(n) {
    var s = '', T = [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י'], [9, 'ט'], [8, 'ח'], [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א']];
    T.forEach(function (t) { while (n >= t[0]) { if (n === 15 || n === 16) { s += n === 15 ? 'טו' : 'טז'; n = 0; return; } s += t[1]; n -= t[0]; } });
    return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
  }
  function text(h) { return gem(h.d) + ' ב' + (h.m === 12 && h.leap ? 'אדר א׳' : NAMES[h.m]) + ' ' + gem(h.y % 1000); }
  // מחזיר {names, rest: שבת או חג שאסור בו לכתוב, fast: שם הצום}
  function day(iso) {
    var h = heb(iso), n = [], rest = h.wd === 6, fast = null, w = h.wd, ad = h.leap ? 13 : 12, L = months(h.y);
    function add(m, d, name, r) { if (h.m === m && h.d === d) { n.push(name); if (r) rest = true; } }
    if (rest) n.push('שבת');
    add(7, 1, 'ראש השנה', 1); add(7, 2, 'ראש השנה', 1); add(7, 10, 'יום כיפור', 1); add(7, 15, 'סוכות', 1); add(7, 22, 'שמחת תורה', 1);
    if (h.m === 7 && h.d > 15 && h.d < 22 || h.m === 1 && h.d > 15 && h.d < 21) n.push('חול המועד');
    add(11, 15, 'ט״ו בשבט'); add(ad, 14, 'פורים'); add(ad, 15, 'שושן פורים'); add(1, 15, 'פסח', 1); add(1, 21, 'שביעי של פסח', 1); add(2, 18, 'ל״ג בעומר'); add(3, 6, 'שבועות', 1); add(5, 15, 'ט״ו באב');
    var kis = L[2][1], c = h.m === 9 ? h.d - 24 : h.m === 10 ? kis - 24 + h.d : 0; if (c >= 1 && c <= 8) n.push('חנוכה');
    if (h.m === 7 && h.d === 10) fast = 'יום כיפור';
    if (h.m === 7 && (h.d === 3 && w !== 6 || h.d === 4 && w === 0)) fast = 'צום גדליה';
    if (h.m === 10 && h.d === 10) fast = 'צום עשרה בטבת';
    if (h.m === ad && (h.d === 13 && w !== 6 || h.d === 11 && w === 4)) fast = 'תענית אסתר';
    if (h.m === 4 && (h.d === 17 && w !== 6 || h.d === 18 && w === 0)) fast = 'צום י״ז בתמוז';
    if (h.m === 5 && (h.d === 9 && w !== 6 || h.d === 10 && w === 0)) fast = 'תשעה באב';
    if (fast && n.indexOf(fast) < 0) n.push(fast);
    return { heb: text(h), names: n, rest: rest, fast: fast, long: fast === 'יום כיפור' || fast === 'תשעה באב' };
  }
  // [שם, רוחב, אורך, דקות הדלקת נרות לפני השקיעה]
  var CITY = { jer: ['ירושלים', 31.769, 35.216, 40], tlv: ['תל אביב', 32.081, 34.781, 18], hfa: ['חיפה', 32.813, 34.999, 30], b7: ['באר שבע', 31.252, 34.791, 18], ash: ['אשדוד', 31.804, 34.655, 18], net: ['נתניה', 32.332, 34.860, 18], pt: ['פתח תקווה', 32.087, 34.887, 18], rsl: ['ראשון לציון', 31.964, 34.804, 18], mod: ['מודיעין', 31.899, 35.010, 18], tib: ['טבריה', 32.794, 35.533, 18], zfat: ['צפת', 32.965, 35.496, 18], eil: ['אילת', 29.558, 34.948, 18] };
  var R = Math.PI / 180;
  // זמן שבו השמש בגובה alt מעלות. set: אחר הצהריים. לפי משוואות NOAA
  function sun(iso, city, alt, set) {
    var c = CITY[city], t0 = Date.parse(iso + 'T00:00:00Z'), t = t0 + (set ? 15 : 4) * 36e5;
    for (var i = 0; i < 4; i++) {
      var T = (t / DAY + 2440587.5 - 2451545) / 36525, L = mod(280.46646 + T * (36000.76983 + T * .0003032), 360), M = (357.52911 + T * (35999.05029 - .0001537 * T)) * R, e = .016708634 - T * .000042037;
      var C = Math.sin(M) * (1.914602 - T * .004817) + Math.sin(2 * M) * .019993 + Math.sin(3 * M) * .000289, om = (125.04 - 1934.136 * T) * R, lam = (L + C - .00569 - .00478 * Math.sin(om)) * R, ob = (23.439291 - .0130042 * T + .00256 * Math.cos(om)) * R;
      var dec = Math.asin(Math.sin(ob) * Math.sin(lam)), y = Math.pow(Math.tan(ob / 2), 2), l2 = 2 * L * R, eq = 4 / R * (y * Math.sin(l2) - 2 * e * Math.sin(M) + 4 * e * y * Math.sin(M) * Math.cos(l2) - .5 * y * y * Math.sin(2 * l2) - 1.25 * e * e * Math.sin(2 * M));
      var ha = Math.acos((Math.sin(alt * R) - Math.sin(c[1] * R) * Math.sin(dec)) / (Math.cos(c[1] * R) * Math.cos(dec))) / R;
      t = t0 + (720 - 4 * c[2] - eq + (set ? 4 : -4) * ha) * 6e4;
    }
    return t;
  }
  function clock(ms) { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms)); }
  function next(iso, n) { return new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10); }
  function candles(iso, city) { return sun(iso, city, -.833, true) - CITY[city][3] * 6e4; }
  function out(iso, city) { return sun(iso, city, -8.5, true); }
  function fastTimes(iso, city) { // תחילה וסיום
    var d = day(iso); if (d.fast === 'יום כיפור') return [candles(next(iso, -1), city), out(iso, city)];
    return [d.fast === 'תשעה באב' ? sun(next(iso, -1), city, -.833, true) : sun(iso, city, -16.1, false), sun(iso, city, d.long ? -6.5 : -6, true)]; // לוחות שונים נעים בכמה דקות; נבחר זמן שאינו מוקדם
  }
  var api = { heb: heb, text: text, day: day, CITY: CITY, candles: candles, out: out, fastTimes: fastTimes, clock: clock, next: next };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Cal = api;
})(this);
