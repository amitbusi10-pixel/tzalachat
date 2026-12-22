/* מנוע החישובים. כל נוסחה מתועדת בקוד/מחקר (קבצים 1 עד 3). בלי גישה למסך, כדי שאפשר יהיה לבדוק. */
(function (root) {
  'use strict';
  var KG = 7700; // קק"ל לק"ג, קירוב
  // EER 2023, National Academies. רמות: חיי היום-יום בלי אימונים
  var EER = {
    m: [[753.07, 10.83, 6.50, 14.10], [581.47, 10.83, 8.30, 14.94], [1004.82, 10.83, 6.52, 15.91]],
    f: [[584.90, 7.01, 5.72, 11.71], [575.77, 7.01, 6.60, 12.14], [710.25, 7.01, 6.54, 12.34]]
  };
  function eer(p, kg) { var c = EER[p.sex][p.act]; return c[0] - c[1] * p.age + c[2] * p.height + c[3] * kg; }
  function bmr(p, kg) { return 10 * kg + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161); }
  function bmi(kg, cm) { return kg / Math.pow(cm / 100, 2); }
  function kgAtBmi(b, cm) { return b * Math.pow(cm / 100, 2); }
  function whtr(waist, cm) { return waist / cm; }
  function rfm(p, waist) { return 64 - 20 * p.height / waist + (p.sex === 'f' ? 12 : 0); }
  function navy(p, waist, neck, hip) {
    var L = Math.log10, g = p.sex === 'm' ? waist - neck : waist + hip - neck;
    if (!(g > 0)) return null;
    var d = p.sex === 'm' ? 1.0324 - 0.19077 * L(g) + 0.15456 * L(p.height) : 1.29579 - 0.35004 * L(g) + 0.22100 * L(p.height);
    var r = 495 / d - 450; return r > 2 && r < 70 ? r : null;
  }
  var NO_TARGET = ['preg', 'nurse', 'ed'];          // בלי יעד קלוריות בכלל
  var NO_LOSS = ['preg', 'nurse', 'ed', 'insulin', 'ill']; // בלי יעד ירידה
  function has(p, list) { return (p.flags || []).some(function (f) { return list.indexOf(f) >= 0; }); }
  function canLose(p, kg) { return !has(p, NO_LOSS) && bmi(kg, p.height) >= 18.5; }

  function plan(p, kg) {
    var tdee = eer(p, kg), floor = p.sex === 'm' ? 1500 : 1200, goal = p.goal, notes = [], kcal = tdee;
    if (goal === 'lose' && !canLose(p, kg)) { goal = 'keep'; notes.push('noloss'); }
    if (goal === 'lose' && p.target && kg <= p.target) { goal = 'keep'; notes.push('reached'); }
    if (goal === 'gain' && p.target && kg >= p.target) { goal = 'keep'; notes.push('reached'); }
    if (goal === 'lose') {
      var d = Math.min(kg * 0.005 * KG / 7, tdee * 0.3);
      kcal = tdee - d;
      if (kcal < floor) { kcal = Math.min(floor, tdee); notes.push('floor'); }
    } else if (goal === 'gain') kcal = tdee * 1.1;
    kcal = Math.round(kcal / 10) * 10;
    var r = { goal: goal, notes: notes, bmr: bmr(p, kg), tdee: tdee, err: p.sex === 'm' ? 340 : 250, none: has(p, NO_TARGET), kcal: kcal, kidney: has(p, ['kidney']) };
    var b = bmi(kg, p.height), ref = b > 30 ? kgAtBmi(25, p.height) : kg;
    var per = goal === 'lose' ? 1.6 : goal === 'gain' ? 1.8 : 1.2;
    r.protein = Math.round(Math.min(ref * per, kcal * 0.35 / 4));
    r.fat = Math.round(kcal * 0.28 / 9);
    r.carb = Math.round((kcal - 4 * r.protein - 9 * r.fat) / 4);
    r.fiber = Math.round(kcal * 14 / 1000);
    return r;
  }
  // שבועות עד היעד: מדמה שבוע אחרי שבוע, כי ככל שיורדים ההוצאה קטנה
  function weeks(p, kg) {
    if (!p.target || p.goal === 'keep') return null;
    var w = kg, i = 0;
    for (; i < 260; i++) {
      var r = plan(p, w); if (r.goal !== p.goal) return i || null;
      var step = (r.kcal - r.tdee) * 7 / KG;
      if (Math.abs(step) < 0.03) return null;
      w += step;
    }
    return null;
  }

  // [שם, MET קל, בינוני, מאומץ, האם כוח, האם אומדן]. מקור: Compendium 2024
  var W = {
    reformer: ['פילאטיס מכשירים', 2.3, 2.8, 3.6, 0, 1], mat: ['פילאטיס מזרן', 1.8, 2.3, 2.8, 0, 1], strength: ['כוח', 3, 3.5, 6, 1, 0],
    walk: ['הליכה', 2.8, 3.8, 4.8, 0, 0], run: ['ריצה', 7.5, 9.3, 11, 0, 0], yoga: ['יוגה', 2.3, 2.7, 4, 0, 0],
    swim: ['שחייה', 5.3, 5.8, 9.8, 0, 0], bike: ['אופניים', 4.3, 7, 9, 0, 0],
    spin: ['ספינינג', 6.8, 6.8, 9, 0, 0], hiit: ['אימון הפוגות', 5, 7, 11, 0, 0], circuit: ['אימון מעגלי', 3.5, 5, 7.5, 1, 0],
    zumba: ['זומבה וריקוד', 5.5, 6, 6.5, 0, 0], football: ['כדורגל', 7, 7, 9.5, 0, 0], basket: ['כדורסל', 7.5, 7.5, 8, 0, 0],
    tennis: ['טניס', 6, 6.8, 8, 0, 0], padel: ['פאדל', 6, 6, 6, 0, 1], martial: ['אומנויות לחימה', 5.3, 5.3, 10.3, 0, 0],
    ellip: ['אליפטיקל', 5, 5, 9, 0, 0], row: ['חתירה', 5, 5, 7.3, 0, 0], rope: ['קפיצה בחבל', 8.3, 11.8, 12.3, 0, 0],
    hike: ['טיול הרים', 3.8, 5.3, 6, 0, 0], stretch: ['מתיחות', 2.3, 2.3, 2.3, 0, 0]
  };
  var BACK = { lose: 0.5, keep: 0.7, gain: 1 };
  function net(met, kg, min) { return Math.max(0, met - 1) * 3.5 * kg / 200 * min; }
  function workout(type, effort, min, kg, goal) {
    var w = W[type], met = w[1 + effort], n = net(met, kg, min);
    var lo = net(met * 0.8, kg, min), hi = net(met * 1.25, kg, min);
    if (type === 'reformer' && effort === 1) { lo = net(2.3, kg, min); hi = net(3.6, kg, min); }
    return { met: met, net: Math.round(n), lo: Math.round(lo / 5) * 5, hi: Math.round(hi / 5) * 5, back: Math.round(n * BACK[goal] / 5) * 5,
      active: met >= 6 ? min * 2 : met >= 3 ? min : 0 };
  }
  // החלקה מעריכית של המשקל, כדי לראות מגמה ולא תנודות מים
  function trend(list) {
    var t = null, last = null;
    return list.map(function (x) {
      var day = Date.parse(x.d + 'T00:00:00Z') / 864e5;
      t = t === null ? x.kg : t + (1 - Math.pow(0.9, day - last)) * (x.kg - t);
      last = day; return { d: x.d, kg: x.kg, t: t };
    });
  }
  // DRI (Health Canada / National Academies), מבוגרים 19 ומעלה
  function dri(p) {
    var m = p.sex === 'm', a = p.age;
    return {
      ca: a > 70 || (!m && a > 50) ? 1200 : 1000, fe: !m && a <= 50 ? 18 : 8, mg: m ? (a <= 30 ? 400 : 420) : (a <= 30 ? 310 : 320),
      k: m ? 3400 : 2600, zn: m ? 11 : 8, va: m ? 900 : 700, vc: m ? 90 : 75, vd: a > 70 ? 20 : 15, ve: 15, vk: m ? 120 : 90,
      b1: m ? 1.2 : 1.1, b2: m ? 1.3 : 1.1, b6: a <= 50 ? 1.3 : m ? 1.7 : 1.5, b12: 2.4, fol: 400, se: 55
    };
  }
  // כשרות: עד מתי ממתינים אחרי בשר. foods: [{at, t}] , hours: מנהג
  function meatUntil(foods, hours, now) {
    var u = 0; if (!hours) return 0;
    foods.forEach(function (f) { if (f.t === 'm' && f.at && f.at <= now) u = Math.max(u, f.at + hours * 36e5); });
    return u > now ? u : 0;
  }
  // מאכלים שמוסיפים רכיב חסר. list: [{name, n, g, t}], ix: מיקום הרכיב, need: הכמות ליום
  function sources(list, ix, need, o) {
    var seen = {};
    return list.map(function (f) {
      var k = f.g / 100, v = f.n[ix], kc = f.n[0] * k; if (seen[f.name] || !(v > 0) || !(f.g > 0)) return null; seen[f.name] = 1;
      if (o.kosher && f.t === 'x' || o.meat && f.t === 'd') return null;
      if (kc > 350 || (f.n[7] || 0) * k > 600 || (f.n[13] || 0) * k > 3000 || (f.n[6] || 0) * k > 8) return null; // קלוריות, נתרן, ויטמין A, שומן רווי
      var share = v * k / need; return share < .08 ? null : { f: f, add: v * k, share: share, s: Math.min(share, .6) / (1 + kc / 250) };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; });
  }
  var api = { meatUntil: meatUntil, sources: sources, eer: eer, bmr: bmr, bmi: bmi, kgAtBmi: kgAtBmi, whtr: whtr, rfm: rfm, navy: navy, plan: plan, weeks: weeks, W: W, workout: workout, net: net, trend: trend, dri: dri, canLose: canLose, has: has };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Calc = api;
})(this);
