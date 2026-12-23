import { auth, db, googleProvider } from './firebase-config.js';
import { signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc, getDocFromCache, setDoc, collection, getDocs, query, orderBy, limit, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { subjects, days, weeks, phases, rules, faqs, levels, badgesData } from './data.js';
import { STORY, LORE, QUOTES, TAPS, STREAK_LINES, scene } from './story.js';

const ADMIN = 'wukong227472@gmail.com';
const VAPID = 'BOJ6j0aJ-qouK7w94Tv3pRo3NE3nFHnFvgVbHdJdCr4Q3JwkRoqwXvPahFUJ_YT7xuTSFFV45GI9cqwJktGByc8';
const TABS = ['journey', 'chapters', 'stats', 'board', 'guide'];
const THEMES = ['dusk', 'light', 'cyber', 'nord', 'amoled'];

// 🚀 DATE LOCK SYSTEM (25 DEC 2026 to 7 FEB 2027)
const START_DATE = new Date('2026-12-25T00:00:00').getTime();
const END_DATE = new Date('2027-02-07T23:59:59').getTime();

function getActiveDay() {
  const now = Date.now();
  if (now < START_DATE) return 0;
  if (now > END_DATE) return 45;
  return Math.min(45, Math.floor((now - START_DATE) / 864e5) + 1);
}
let ACTIVE_DAY = getActiveDay();
const peekDay = () => ACTIVE_DAY > 0 && ACTIVE_DAY < 45 ? ACTIVE_DAY + 1 : 0;
const dateOf = n => new Date(START_DATE + (n - 1) * 864e5).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

const isBuf = d => !d.q1 && !d.q2;
const countDays = days.filter(d => !isBuf(d)).length;

const TARGET = "Read the chapters and do the NCERT questions.";

const STREAK_MILESTONES = [2, 3, 5, 7, 10, 14, 21, 30, 45];
const STREAK_MSGS = {
  2: 'Two days! The flame caught.',
  3: 'Three days. A habit is forming.',
  5: 'Five days! The Haze is nervous.',
  7: 'A full week! Luma’s flame is roaring.',
  10: 'Ten days. You are on a streak.',
  14: 'Two weeks straight. This is rare.',
  21: 'Three weeks! Discipline is your weapon.',
  30: 'Thirty days! The summit is in sight.',
  45: 'Forty-five days. You did it.'
};

const REALMS = [
  ['🏕️', 'Base Camp', 'Pack light and think big. Every legend starts at the foot of the mountain.'],
  ['🌉', 'Ember Bridge', 'Algebra and chemistry hold the planks together. Cross it steadily.'],
  ['🌲', 'Whisper Forest', 'Geometry, life and democracy echo between the trees.'],
  ['💎', 'Prism Caves', 'Light bends here. Trigonometry shows you the way through.'],
  ['❄️', 'Frost Ridge', 'The last chapters. Close the syllabus before the storm arrives.'],
  ['⛈️', 'Storm Gate', 'Full papers and heavy practice. The mountain tests you here.'],
  ['🏔️', 'Summit of 95', 'Nothing new now. Sharpen what you know and walk into the light.']
];
const CHEERS = ['Brilliant!', 'Locked in!', 'Nice one!', 'Unstoppable!', 'Clean work!', 'Boom!', 'You’re glowing!'];

const RELICS = [...badgesData,
  ...REALMS.map((r, i) => ({ id: 'realm' + i, icon: r[0], name: r[1] + ' Keeper', desc: 'Clear every day in ' + r[1] }))];

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const view = $('#view'), sheet = $('#sheet'), scrim = $('#scrim');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const pick = a => a[Math.random() * a.length | 0];
const wide = () => matchMedia('(min-width:960px)').matches;
const allCh = Object.values(subjects).flat();
const bar = (k, t) => `<div class="bar"><i style="width:${t ? Math.round(k / t * 100) : 0}%"></i></div>`;

/* ---------- time-of-day ---------- */
function timeOfDay() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'evening';
  return 'night';
}
function applyTimeOfDay() { document.body.dataset.time = timeOfDay(); }

/* ---------- state ---------- */
let user = null, tab = 'journey', sel = 0, canSave = false, timer;
let chFilter = 'all', chQuery = '';
const fresh = () => ({ chapters: {}, days: {}, q: {}, streak: 0, lastActive: null, streakFreeze: 2, badges: [], intro: false, lantern: null, bonus: 0, focus: 0, lanternCount: 0, earlyBird: false, nightOwl: false, satDone: false, sunDone: false, comboCount: 0, lastQAt: 0, lastQKey: '' });
let P = fresh();

const isDone = n => !!P.days['day' + n];
const dn = () => days.filter(d => isDone(d.n)).length;
const front = () => {
  const gameNext = days.find(d => !isBuf(d) && !isDone(d.n))?.n ?? 46;
  return Math.min(gameNext, ACTIVE_DAY > 0 ? ACTIVE_DAY : 0);
};
const unlocked = n => n <= ACTIVE_DAY;
const chN = () => allCh.filter(c => P.chapters[c]).length;
const lvl = c => Math.min(c / 10 | 0, 8);
const realmOf = n => Math.max(0, weeks.findIndex(w => n >= w.from && n <= w.to));
const realmDone = i => days.filter(d => d.n >= weeks[i].from && d.n <= weeks[i].to && !isBuf(d)).every(d => isDone(d.n));
const quests = d => [['q1', 'Slot 1', d.q1], ['q2', 'Slot 2', d.q2]].filter(x => x[2]);
const qOn = (n, k) => isDone(n) && P.q[n + k] === undefined ? true : !!P.q[n + k];
const xp = () => dn() * 100 + Object.values(P.q).filter(Boolean).length * 10 + (P.bonus || 0);

const name = () => esc((user?.displayName || 'Explorer').split(' ')[0]);
const snap = () => ({ L: lvl(chN()), d: dn(), d45: isDone(45), F: realmOf(Math.min(front(), 45)), R: weeks.map((_, i) => realmDone(i)) });
const gap = () => P.lastActive ? Math.round((new Date(new Date().toDateString()) - new Date(P.lastActive)) / 864e5) : 99;
const streakNow = () => P.streak && (gap() <= 1 || gap() - 1 <= P.streakFreeze) ? P.streak : 0;
const hazy = () => !!P.lastActive && gap() >= 2;
const raw = () => (user?.displayName || 'Explorer').split(' ')[0];

/* ---------- relics ---------- */
const relicOK = id => {
  if (id === 'first') return chN() >= 1;
  if (id === 'math_master') return subjects.Maths.every(c => P.chapters[c]);
  if (id === 'sci_master') return subjects.Science.every(c => P.chapters[c]);
  if (id === 'streak_7') return P.streak >= 7;
  if (id === 'streak_30') return P.streak >= 30;
  if (id === 'finish_45') return dn() === countDays;
  if (id === 'streak_2') return P.streak >= 2;
  if (id === 'streak_5') return P.streak >= 5;
  if (id === 'streak_10') return P.streak >= 10;
  if (id === 'streak_20') return P.streak >= 20;
  if (id === 'streak_3') return P.streak >= 3;
  if (id === 'streak_14') return P.streak >= 14;
  if (id === 'streak_21') return P.streak >= 21;
  if (id === 'streak_45') return P.streak >= 45;
  if (id === 'focus1') return (P.focus || 0) >= 25;
  if (id === 'focus5') return (P.focus || 0) >= 125;
  if (id === 'focus10') return (P.focus || 0) >= 250;
  if (id === 'focus15') return (P.focus || 0) >= 375;
  if (id === 'focus20') return (P.focus || 0) >= 500;
  if (id === 'focus30') return (P.focus || 0) >= 750;
  if (id === 'sst_master') return subjects["Social Science"].every(c => P.chapters[c]);
  if (id === 'eng_master') return [...subjects["English: First Flight"], ...subjects["English: Footprints Without Feet"]].every(c => P.chapters[c]);
  if (id === 'math_half') return subjects.Maths.filter(c => P.chapters[c]).length >= 7;
  if (id === 'sci_half') return subjects.Science.filter(c => P.chapters[c]).length >= 7;
  if (id === 'lantern_7') return (P.lanternCount || 0) >= 7;
  if (id === 'lantern_30') return (P.lanternCount || 0) >= 30;
  if (id === 'ch20') return chN() >= 20;
  if (id === 'ch40') return chN() >= 40;
  if (id === 'ch60') return chN() >= 60;
  if (id === 'day10') return dn() >= 10;
  if (id === 'day20') return dn() >= 20;
  if (id === 'day30') return dn() >= 30;
  if (id === 'day40') return dn() >= 40;
  if (id === 'early_bird') return !!P.earlyBird;
  if (id === 'night_owl') return !!P.nightOwl;
  if (id === 'weekend_warrior') return !!(P.satDone && P.sunDone);
  if (id === 'level_5') return lvl(chN()) >= 4;
  if (id === 'all_subjects') return [
    subjects.Maths.some(c => P.chapters[c]),
    subjects.Science.some(c => P.chapters[c]),
    subjects["Social Science"].some(c => P.chapters[c]),
    subjects["English: First Flight"].some(c => P.chapters[c]),
    subjects["English: Footprints Without Feet"].some(c => P.chapters[c])
  ].every(Boolean);
  if (id.startsWith('realm')) return realmDone(+id.slice(5));
  return false;
};

/* ---------- joy ---------- */
let AC;
const tone = (f, t = 0, d = .14, v = .07) => {
  if (store.get('snd') === '0') return;
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    AC.state === 'suspended' && AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + t;
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(g).connect(AC.destination); o.start(s); o.stop(s + d + .05);
  } catch {}
};
const sfx = {
  tap: () => tone(480, 0, .06, .04),
  on: () => { tone(660, 0, .1); tone(990, .08, .16); },
  off: () => tone(300, 0, .1, .05),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .08, .28))
};
const vib = p => navigator.vibrate?.(p);
const boom = big => window.confetti?.({ particleCount: big ? 200 : 80, spread: big ? 110 : 70, startVelocity: 38, origin: { y: .7 }, colors: ['#ffc971', '#5be3c1', '#ff8fb1', '#ffffff'], disableForReducedMotion: true, zIndex: 100 });
function fx(el, txt) {
  const r = el.getBoundingClientRect(), b = document.createElement('b');
  b.className = 'xp'; b.textContent = txt; b.style.left = r.left + r.width / 2 + 'px'; b.style.top = r.top + 'px';
  document.body.append(b); setTimeout(() => b.remove(), 1000);
}
function toast(m, undo) {
  const t = document.createElement('div'); t.className = 'toast'; t.append(m);
  if (undo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { t.remove(); undo(); }; t.append(b); }
  $('#toasts').append(t);
  setTimeout(() => { t.style.transition = 'opacity .3s,transform .3s'; t.style.opacity = 0; t.style.transform = 'translateY(-10px)'; setTimeout(() => t.remove(), 300); }, undo ? 5000 : 2800);
}
function typeIn(el, text) {
  if (!el) return;
  clearInterval(el._ty);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = text; return; }
  el.textContent = ''; let i = 0;
  el._ty = setInterval(() => { if (!el.isConnected || ++i > text.length) return clearInterval(el._ty); el.textContent = text.slice(0, i); }, 18);
}
function spark(el) {
  const r = el.getBoundingClientRect();
  for (let k = 0; k < 7; k++) {
    const s = document.createElement('i'); s.className = 'spk'; s.textContent = pick(['✨', '⭐', '💛']);
    s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--dx:${(Math.random() - .5) * 150}px;--dy:${-30 - Math.random() * 100}px`;
    document.body.append(s); setTimeout(() => s.remove(), 800);
  }
}
function fireworks(ms) {
  const end = Date.now() + ms, o = { startVelocity: 32, spread: 360, ticks: 70, gravity: .9, zIndex: 100, colors: ['#ffc971', '#5be3c1', '#ff8fb1', '#ffffff', '#8ab4ff'], disableForReducedMotion: true };
  const t = setInterval(() => {
    const left = end - Date.now(); if (left <= 0) return clearInterval(t);
    const n = 20 + 50 * left / ms;
    window.confetti?.({ ...o, particleCount: n, origin: { x: .1 + Math.random() * .4, y: Math.random() * .45 } });
    window.confetti?.({ ...o, particleCount: n, origin: { x: .5 + Math.random() * .4, y: Math.random() * .45 } });
    tone(200 + Math.random() * 500, 0, .12, .05);
  }, 240);
}
sfx.chime = () => tone(1175, 0, .25, .04);

/* ---------- modal queue ---------- */
const mq = []; let mOpen = false;
const modal = o => { mq.push(o); if (!mOpen) nextM(); };
function nextM() {
  const o = mq.shift(), m = $('#modal');
  if (!o) { m.hidden = true; mOpen = false; return; }
  mOpen = true; m.hidden = false;
  m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true">${o.scene != null ? `<figure class="sc-wrap">${scene(o.scene, 'm')}</figure>` : `<div class="burst">${o.icon || ''}</div>`}<h2>${o.title}</h2><p class="muted" id="mt">${o.type ? '' : o.text || ''}</p>${o.html || ''}<div class="row"><button class="go" id="mok">${o.btn || 'Continue'}</button>${o.share ? '<button class="go wa" id="msh">Share on WhatsApp</button>' : ''}${o.cancel ? '<button class="ic" id="mno">Cancel</button>' : ''}</div></div>`;
  if (o.type) typeIn($('#mt'), o.text);
  o.init?.(); sfx.on();
  $('#mok').onclick = () => { o.ok?.(); nextM(); };
  if (o.share) $('#msh').onclick = wa;
  if (o.cancel) $('#mno').onclick = nextM;
}
const intro = () => STORY.forEach(([icon, title, text, sc], k) => modal({ icon, scene: sc, title, text: text.replace('{n}', raw()), type: 1, btn: k < STORY.length - 1 ? 'Next' : 'Begin the ascent', ok: k === STORY.length - 1 ? () => { P.intro = true; save(); } : null }));

/* ---------- streak ---------- */
function celebrateStreak() {
  for (let i = 0; i < 4; i++) setTimeout(() => boom(true), i * 350);
  sfx.win();
  modal({
    icon: '🔥',
    title: `${P.streak}-day streak!`,
    text: STREAK_MSGS[P.streak] || 'Keep the flame alive.',
    btn: 'Keep the flame alive'
  });
}

function touch() {
  const today = new Date().toDateString();
  if (P.lastActive === today) return;
  const wasHazy = hazy();
  const prevStreak = P.streak;
  const g = P.lastActive ? Math.round((new Date(today) - new Date(P.lastActive)) / 864e5) : 0, miss = g - 1;
  if (!P.lastActive || !P.streak) P.streak = 1;
  else if (g <= 1) P.streak++;
  else if (miss <= P.streakFreeze) { P.streakFreeze -= miss; P.streak++; toast(`❄️ ${miss} freeze${miss > 1 ? 's' : ''} used. Streak saved!`); }
  else { P.streak = 1; toast('Fresh start. Day one of a new streak.'); }
  if (P.streak % 7 === 0) { P.streakFreeze = Math.min(3, P.streakFreeze + 1); toast('❄️ 7-day streak! Freeze earned.'); }
  P.lastActive = today; if (wasHazy) toast('🌤️ The Haze lifts. Luma’s glow is back!');
  if (P.streak > prevStreak && STREAK_MILESTONES.includes(P.streak)) celebrateStreak();
  else if (P.streak > 1) toast(`🔥 ${P.streak}-day streak!`);
}

function hud() {
  const L = lvl(chN());
  const s = streakNow();
  $('#sn').textContent = s; $('#fz').textContent = P.streakFreeze;
  $('#lv').textContent = 'L' + (L + 1); $('#lv').title = levels[L];
  document.body.classList.toggle('hz', hazy());
  document.documentElement.style.setProperty('--ls', (1 + dn() / countDays * .7).toFixed(2));
  document.documentElement.style.setProperty('--streak', Math.min(1, s / 30).toFixed(2));
  const chip = document.querySelector('.chip');
  if (chip) {
    chip.classList.toggle('streak-chip', true);
    chip.classList.toggle('streak-hot', s >= 3 && s < 7);
    chip.classList.toggle('streak-fire', s >= 7 && s < 21);
    chip.classList.toggle('streak-blaze', s >= 21 && s < 45);
    chip.classList.toggle('streak-legend', s >= 45);
  }
}

/* ---------- save ---------- */
function save() {
  if (!user || !canSave) return;
  const u = user;
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (user !== u) return;
    const c = chN(), d = dn();
    setDoc(doc(db, 'users', u.uid), { progress: P, displayName: u.displayName, photoURL: u.photoURL, email: u.email, chaptersCompleted: c, daysCompleted: d }, { merge: true })
      .catch(() => toast('Couldn’t save. Check your connection.'));
    setDoc(doc(db, 'board', u.uid), { displayName: u.displayName, photoURL: u.photoURL, chaptersCompleted: c, daysCompleted: d }, { merge: true }).catch(() => {});
  }, 500);
}

/* ---------- rewards ---------- */
function after(prev) {
  const cur = snap();
  const i = cur.R.findIndex((x, k) => x && !prev.R[k]);
  if (i >= 0 && i < 6) { boom(true); sfx.win(); modal({ scene: i, title: `${REALMS[i][1]} cleared`, text: LORE[i][1], type: 1, btn: 'Onward', share: 1 }); }
  const L = lvl(chN());
  if (L > prev.L) { boom(true); modal({ icon: '⭐', title: `Level ${L + 1}: ${levels[L]}`, text: `${chN()} chapters collected. Luma’s flame just got bigger.`, btn: 'Keep climbing', share: 1 }); }
  RELICS.forEach(b => { if (!P.badges.includes(b.id) && relicOK(b.id)) { P.badges.push(b.id); modal({ icon: b.icon, title: `Relic found: ${b.name}`, text: b.desc, btn: 'Nice!' }); } });
  if (cur.d45 && !prev.d45) { fireworks(5000); modal({ scene: 6, title: 'You reached the summit', text: LORE[6][1], type: 1, btn: 'Plant the flag', share: 1 }); }
  else enterCheck();
  save(); hud();
  if (tab === 'journey') render(); else if (tab === 'chapters') setTimeout(() => tab === 'chapters' && render(), 450);
}

function tickQ(n, k, el) {
  if (n > ACTIVE_DAY) return toast('Tomorrow’s quests unlock tomorrow. Use today to plan!');
  const d = days[n - 1];
  if (isBuf(d)) return;
  const qs = quests(d), was = isDone(n), prev = snap();
  el ||= sel === n ? sheet.querySelector(`[data-q="${k}"]`) : null;
  if (was) qs.forEach(([x]) => { if (P.q[n + x] === undefined) P.q[n + x] = true; });
  const on = !qOn(n, k); P.q[n + k] = on;
  const all = qs.every(([x]) => P.q[n + x]);
  if (!was && all) P.days['day' + n] = true;
  if (el) { el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); }
  if (on) {
    if (el) fx(el, all && !was ? '+110 XP' : '+10 XP');
    vib(12); touch();
    const now = Date.now();
    const qKey = n + ':' + k;
    if (!was && P.lastQAt && now - P.lastQAt < 600000 && P.lastQKey && P.lastQKey !== qKey) {
      P.comboCount = (P.comboCount || 0) + 1;
      P.bonus = (P.bonus || 0) + 20;
      toast('⚡ Combo! +20 bonus XP');
    }
    P.lastQAt = now; P.lastQKey = qKey;
    const h = new Date().getHours();
    if (h < 7) P.earlyBird = true;
    if (h >= 23) P.nightOwl = true;
    const dow = new Date().getDay();
    if (dow === 6) P.satDone = true;
    if (dow === 0) P.sunDone = true;
    if (all && !was) { boom(); sfx.win(); toast(`${pick(CHEERS)} Day ${n} cleared ✨`); } else sfx.on();
  } else {
    sfx.off(); toast(was ? 'Quest un-ticked. The day stays cleared (−10 XP).' : 'Quest un-ticked (−10 XP).', () => tickQ(n, k));
  }
  after(prev); status();
}

function tickC(c, el) {
  el ||= [...document.querySelectorAll('[data-ch]')].find(x => x.dataset.ch === c);
  const prev = snap(), on = !P.chapters[c]; P.chapters[c] = on;
  if (el) { el.closest('.ch').classList.toggle('on', on); el.setAttribute('aria-pressed', on); }
  if (on) { sfx.on(); vib(10); toast(`Chapter marked done (No XP). Keep climbing!`); }
  else { sfx.off(); toast('Chapter un-ticked.', () => tickC(c)); }
  after(prev);
}

/* ---------- hold to complete ---------- */
const HOLD_MS = 550;
let hold = null;

function beginHold(btn, onDone) {
  cancelHold();
  let fill = btn.querySelector('.hfill');
  if (!fill) { fill = document.createElement('i'); fill.className = 'hfill'; btn.prepend(fill); }
  btn.classList.add('holding');
  const t0 = performance.now();
  const step = () => {
    if (!hold) return;
    const p = Math.min(1, (performance.now() - t0) / HOLD_MS);
    fill.style.transform = `scaleX(${p})`;
    if (p < 1) hold.raf = requestAnimationFrame(step);
    else {
      btn.classList.remove('holding');
      fill.style.transform = '';
      hold = null;
      onDone();
    }
  };
  hold = { btn, raf: requestAnimationFrame(step) };
}
function cancelHold() {
  if (!hold) return;
  cancelAnimationFrame(hold.raf);
  hold.btn.classList.remove('holding');
  const f = hold.btn.querySelector('.hfill');
  if (f) f.style.transform = '';
  hold = null;
}

/* ---------- next up ---------- */
function nextUp() {
  if (ACTIVE_DAY === 0) return null;
  const today = ACTIVE_DAY;
  if (!isDone(today)) {
    const d = days[today - 1];
    if (isBuf(d)) return { n: today, text: '☕ Rest day — read the note', left: 0, today: true };
    const qs = quests(d);
    const left = qs.filter(([k]) => !qOn(today, k)).length;
    const text = qs.map(([, , t]) => t).join(' · ');
    return { n: today, text, left, today: true };
  }
  const pd = peekDay();
  if (pd && !isDone(pd)) {
    const d = days[pd - 1];
    if (isBuf(d)) return { n: pd, text: '☕ Rest day tomorrow', left: 0, peek: true };
    const qs = quests(d);
    return { n: pd, text: qs.map(([, , t]) => t).join(' · '), left: qs.length, peek: true };
  }
  return null;
}

/* ---------- day sheet ---------- */
const mark = () => document.querySelectorAll('.node').forEach(n => n.classList.toggle('sel', +n.dataset.sel === sel));
function status() {
  const el = $('#stat'); if (!el || !sel) return;
  if (sel > ACTIVE_DAY) { el.innerHTML = `👀 Tomorrow’s plan. Read it tonight and start fresh. Quests unlock on ${dateOf(sel)}.`; return; }
  const qs = quests(days[sel - 1]);
  if (!qs.length) { el.innerHTML = ''; return; }
  const k = qs.filter(([x]) => qOn(sel, x)).length, top = peekDay() || ACTIVE_DAY;
  el.innerHTML = isDone(sel)
    ? `✨ Day cleared! ${k < qs.length ? 'Hold a quest again to win its XP back.' : 'Luma is glowing.'}${sel < top ? ` <button class="go" data-sel="${sel + 1}">${sel + 1 <= ACTIVE_DAY ? 'Next' : 'Peek at'}: Day ${sel + 1}</button>` : ''}`
    : `${k}/${qs.length} done. Clear ${qs.length > 1 ? 'both' : 'it'} for +100 XP.`;
}
function openSheet(n, scroll) {
  sel = n;
  const d = days[n - 1], i = realmOf(n), r = REALMS[i], live = n <= ACTIVE_DAY, buf = isBuf(d);
  const qs = quests(d), when = dateOf(n);
  let body;
  if (buf) {
    body = `<div class="bufbox">☕ Buffer Day</div>
      <p class="muted center" style="margin:8px 0 20px">${esc(d.note || 'Rest and revise.')}</p>`;
  } else {
    const questHtml = qs.map(([k, l, t]) => live
      ? `<button class="q${qOn(n, k) ? ' on' : ''}" data-q="${k}" aria-pressed="${qOn(n, k)}"><i class="tick"></i><span><small>${l}</small>${esc(t)}</span></button>`
      : `<div class="q lockq"><i class="tick"></i><span><small>${l}</small>${esc(t)}</span></div>`).join('');
    const noteHtml = d.note ? `<p class="muted" style="font-size:.85rem;text-align:center;margin:8px 0">${esc(d.note)}</p>` : '';
    const whisper = LORE[i][2 + (n - weeks[i].from) % 6];
    body = `<p class="whisper">“${whisper}” <small>Luma</small></p>
      ${live ? '<p class="holdhint">Hold a quest for ½ sec to complete it.</p>' : ''}
      ${questHtml}
      ${noteHtml}
      <div class="goal"><small>Target</small><p>${TARGET}</p></div>
      <div id="stat"></div>
      ${live ? '<button class="ic" data-focus>⏳ 25-minute focus</button>' : ''}`;
  }
  sheet.innerHTML = `<div class="grab"></div><p class="muted">${r[0]} ${r[1]} · ${when}</p><h2>Day ${n}</h2>${body}<button class="ic" data-close>Close</button>`;
  status(); mark();
  sheet.classList.add('open'); scrim.classList.add('open'); document.body.classList.add('so'); sheet.scrollTop = 0;
  if (scroll) $(`.node[data-sel="${n}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function closeSheet() { sheet.classList.remove('open'); scrim.classList.remove('open'); document.body.classList.remove('so'); sel = 0; mark(); cancelHold(); }

/* ---------- views ---------- */
function say() {
  if (ACTIVE_DAY === 0) return "The mountain is sleeping. Return on December 25th, 2026 to light the first star.";
  const f = front(), n = raw(), s = streakNow(), i = realmOf(Math.min(f, 45));
  if (f > 45) return `You did it, ${n}. The Lantern is whole and the Haze is gone. I have never glowed this bright.`;
  if (hazy()) return `The Haze crept in while you were away, ${n}. One quest pushes it back. Just one.`;
  if (isDone(f) && peekDay()) return `Day ${f} is cleared, ${n}. Peek at Day ${peekDay()} tonight so tomorrow starts fast.`;
  if (!dn() && !Object.values(P.q).some(Boolean)) return `Hi ${n}! Hold Day 1’s quests and let’s relight the very first star together.`;
  if (s >= 3 && Math.random() < 0.5) return pick(STREAK_LINES).replace('{s}', s);
  return [`Day ${f} is waiting, ${n}. ${REALMS[i][2]}`, s > 1 ? `${s} days in a row. My flame is dancing!` : `One quest at a time, ${n}. That’s how the Lantern gets relit.`, `${countDays - dn()} active days still dark. Let’s light another.`][(new Date().getDate() + f) % 3];
}

function vJourney() {
  const f = front(), c = chN(), L = lvl(c);
  const isBufDay = f > 0 && isBuf(days[f - 1]);
  const next = isDone(f) && peekDay() ? peekDay() : 0;

  if (ACTIVE_DAY === 0) {
    const diff = Math.ceil((START_DATE - Date.now()) / (1000 * 60 * 60 * 24));
    return `<div class="lock-screen" style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:60vh; text-align:center;">
      <div style="font-size:6rem; margin-bottom:20px; animation: pulse 2s infinite;">🔒</div>
      <h2 style="font-size:2.5rem; margin-bottom:10px;">The Mountain is locked.</h2>
      <p class="muted" style="font-size:1.2rem; margin-bottom:20px;">The Sprint45 journey begins on <strong>December 25th, 2026</strong>.</p>
      <div style="padding:12px 24px; border-radius:99px; border:1px dashed var(--acc); color:var(--acc); font-weight:800; font-size:1.2rem;">${diff <= 1 ? 'Starts tomorrow' : `Starts in ${diff} days`}</div>
    </div>`;
  }

  const map = weeks.map((w, i) => {
    const ds = days.filter(d => d.n >= w.from && d.n <= w.to), H = ds.length * 84 + 8;
    const pt = ds.map((d, k) => [+(50 + 27 * Math.sin(d.n * 1.05)).toFixed(1), 44 + k * 84]);
    const segs = pt.slice(1).map((p, k) => { const q = pt[k], m = (q[1] + p[1]) / 2; return `<path class="seg${isDone(ds[k].n) ? ' on' : ''}" d="M${q[0]} ${q[1]}C${q[0]} ${m} ${p[0]} ${m} ${p[0]} ${p[1]}"/>`; }).join('');
    const nodes = ds.map((d, k) => {
      const n = d.n, fin = isDone(n), pk = n === peekDay(), buf = isBuf(d);
      const open = unlocked(n) || pk || fin || buf;
      const cls = `node${fin?' done':''}${(n===f && !buf)?' now':''}${open?'':' lock'}${pk?' peek':''}${buf?' buf':''}${(n===w.to && !buf)?' boss':''}${n===sel?' sel':''}`;
      const content = buf ? '☕' : ((n === f ? '<i class="pin"></i>' : '') + (fin ? '✓' : open ? n : '🔒'));
      return `<button class="${cls}" style="left:${pt[k][0]}%;top:${pt[k][1]}px;--d:${k*45}ms" data-sel="${n}" ${open?'':'disabled'} aria-label="${buf?'Buffer day':'Day '+n}">${content}</button>`;
    }).join('');
    const k = ds.filter(d => isDone(d.n)).length, lk = w.from > (peekDay() || ACTIVE_DAY);
    return `<section class="realm${realmDone(i) ? ' clear' : ''}${lk ? ' lk' : ''}"><header><figure class="sc-wrap">${scene(i, 'b')}${lk ? `<span class="lkb">🔒 Opens ${dateOf(w.from)}</span>` : ''}</figure><div class="rt"><span class="re">${REALMS[i][0]}</span><div><h3>${REALMS[i][1]}</h3><p>${REALMS[i][2]}</p></div><b>${k}/${ds.filter(d=>!isBuf(d)).length}</b></div></header><div class="map" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none">${segs}</svg>${nodes}</div></section>`;
  }).join('');

  const btnLabel = isBufDay ? '☕ Rest day — see note' : (next ? `👀 Plan tomorrow: Day ${next}` : isDone(f) ? 'Revisit the summit' : dn() ? `Continue Day ${f}` : 'Start Day 1');
  const btnTarget = next || Math.min(f, 45);

  const todayStr = dateOf(ACTIVE_DAY);
  const nu = nextUp();
  const nextHtml = nu ? `<div class="nextup">
    <div><small>${nu.today ? 'Today' : nu.peek ? 'Tomorrow · peek' : `Day ${nu.n}`}</small><b>${esc(nu.text)}</b></div>
    <span class="nbadge">${nu.today ? (nu.left === 0 ? '✓ done' : nu.left === 1 ? '1 left' : nu.left + ' left') : 'plan ahead'}</span>
  </div>` : '';

  return `<section class="hero"><div class="luma" id="luma" role="button" aria-label="Tap Luma"></div><p class="bubble"></p></section>
  <div class="today-pill-row">
    <span class="today-pill">📅 <b>${todayStr}</b></span>
    <span class="today-pill">⚡ <b>Day ${ACTIVE_DAY}</b></span>
    <span class="today-pill">✅ <b>${dn()}/${countDays}</b> cleared</span>
  </div>
  ${nextHtml}
  <section class="row3">
    <div class="st"><small>Level ${L + 1}</small><b>${levels[L]}</b>${bar(L < 8 ? c % 10 : 1, L < 8 ? 10 : 1)}<small>${L < 8 ? `${10 - c % 10} to ${levels[L + 1]}` : 'Max level'}</small></div>
    <div class="st"><small>Days cleared</small><b>${dn()}<small>/${countDays}</small></b>${bar(dn(), countDays)}</div>
    <div class="st"><small>Total XP</small><b>⭐ ${xp()}</b><small>${c}/80 chapters</small></div>
  </section>
  ${P.lantern !== new Date().toDateString() ? '<div class="center"><button class="chest" data-lantern>🏮 Claim today’s lantern</button></div>' : ''}
  <div class="center"><button class="go" data-sel="${btnTarget}" data-scroll>${btnLabel}</button></div>${map}`;
}

function vChapters() {
  const total = chN();
  const subBtns = [['all','All'], ['Maths','Maths'], ['Science','Science'], ['Social Science','SST'], ['English: First Flight','Eng · FF'], ['English: Footprints Without Feet','Eng · FP']]
    .map(([v, l]) => `<button data-sub="${v}"${chFilter === v ? ' class="on"' : ''}>${l}</button>`).join('');
  return `<h2>Chapter vault</h2><p class="muted">${total} of 80 collected. Tick a chapter after its NCERT practice. <br><small style="color:var(--acc)">Note: Chapters don’t give XP. XP is earned by completing Daily Quests.</small></p>
    <input type="search" class="ch-search" id="ch-search" placeholder="Search chapters…" value="${esc(chQuery)}">
    <div class="ch-filters" id="ch-filters">${subBtns}</div>
    <div id="ch-body">
      ${Object.entries(subjects).map(([s, list]) => {
        const k = list.filter(x => P.chapters[x]).length;
        return `<section class="sub" data-sub="${esc(s)}"><header class="row"><h3>${s}</h3><b>${k}/${list.length}</b></header>${bar(k, list.length)}<div class="chs">${list.map(x => `<div class="ch${P.chapters[x] ? ' on' : ''}" data-name="${esc(x.toLowerCase())}"><button class="chk" data-ch="${esc(x)}" aria-pressed="${!!P.chapters[x]}"><i class="tick"></i>${esc(x)}</button></div>`).join('')}</div></section>`;
      }).join('')}
    </div>`;
}

function vStats() {
  const c = chN(), pct = Math.round(c / 80 * 100);
  const subs = Object.entries(subjects).map(([s, l]) => { const k = l.filter(x => P.chapters[x]).length; return `<div class="srow"><span>${s}</span><b>${k}/${l.length}</b>${bar(k, l.length)}</div>`; }).join('');
  const bd = RELICS.map(b => `<div class="bd${P.badges.includes(b.id) ? ' on' : ''}"><i>${b.icon}</i><b>${b.name}</b><small>${b.desc}</small></div>`).join('');
  return `<h2>Your journey in numbers</h2>
  <section class="hero2"><div class="ring" style="--p:${pct}"><b>${pct}%</b><small>of the syllabus</small></div>
    <div class="facts"><p><span>🔥</span><b>${streakNow()}</b> day streak</p><p><span>❄️</span><b>${P.streakFreeze}</b> freezes</p><p><span>⭐</span><b>${xp()}</b> XP</p><p><span>📅</span><b>${dn()}/${countDays}</b> days</p><p><span>⏳</span><b>${P.focus || 0}</b> focus min</p><p><span>🏅</span><b>${P.badges.length}/${RELICS.length}</b> relics</p></div></section>
  <div class="sub">${subs}</div><div class="share"><button class="go wa" data-wa>💬 Share on WhatsApp</button><button class="ic" data-card>🖼️ Share card</button></div><h2>Relics</h2><div class="badges">${bd}</div>`;
}

const vBoard = () => `<h2 class="center">Summit leaders</h2><p class="muted center">Ranked by Days Completed. (Chapters don't count here).</p><div class="podium" id="pod"><div class="luma"></div></div>`;
async function loadBoard() {
  const set = h => { const el = $('#pod'); if (el) el.innerHTML = h; };
  try {
    const s = await getDocs(query(collection(db, 'board'), orderBy('daysCompleted', 'desc'), limit(3)));
    const top = s.docs.map(d => d.data()).filter(u => u.displayName);
    set(top.length ? [1, 0, 2].filter(i => top[i]).map(i => {
      const u = top[i];
      return `<div class="pod r${i + 1}">${i === 0 ? '<span class="crown">👑</span>' : ''}${u.photoURL ? `<img src="${esc(u.photoURL)}" referrerpolicy="no-referrer" alt="">` : '<div class="avl"></div>'}<b>${esc(u.displayName.split(' ')[0])}</b><small>${u.daysCompleted || 0} Days Cleared</small><div class="blk">${i + 1}</div></div>`;
    }).join('') : '<p class="muted">No climbers yet. Finish a day and take the first spot.</p>');
  } catch { set('<p class="muted">Couldn’t load the ranks. ' + (navigator.onLine ? 'Update your Firestore rules.' : 'Ranks need an internet connection.') + '</p>'); }
}

const vGuide = () => `<h2>The map of the mountain</h2><div class="phs">${phases.map(x => {
  const t = x.to - x.from + 1, k = days.filter(d => d.n >= x.from && d.n <= x.to && !isBuf(d) && isDone(d.n)).length;
  return `<div class="st"><h3>${x.t}</h3><small>Days ${x.from} to ${x.to}</small><p>${x.d}</p>${bar(k, t)}<small>${k} of ${t} days cleared</small></div>`;
}).join('')}</div>
  <h2>Rules of the climb</h2><div class="stack">${rules.map(r => { const [t, d] = r.split('|'); return `<div class="st"><b>${t}</b><p class="muted">${d}</p></div>`; }).join('')}</div>
  <h2>If the plan slips</h2><div class="stack">${faqs.map(([q, a]) => `<details class="st"><summary>${q}</summary><p class="muted">${a}</p></details>`).join('')}</div>`;

const vAdmin = () => `<h2>Admin panel</h2><p class="muted">Ban or unban students.</p><div class="stack" id="al"><div class="luma"></div></div>`;
async function loadAdmin() {
  const el = $('#al'); if (!el) return;
  try {
    const s = await getDocs(collection(db, 'users'));
    el.innerHTML = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(u => u.displayName).map(u => `<div class="st row"><span><b>${esc(u.displayName)}</b><small style="display:block">${esc(u.email || '')} · ${u.chaptersCompleted || 0} chapters${u.banned ? ' · banned' : ''}</small></span><button class="ic" data-ban="${u.id}" data-b="${u.banned ? 1 : 0}">${u.banned ? 'Unban' : 'Ban'}</button></div>`).join('') || '<p class="muted">No users yet.</p>';
  } catch { el.innerHTML = '<p class="muted">Couldn’t load users. Check your Firestore rules.</p>'; }
}

const V = { journey: vJourney, chapters: vChapters, stats: vStats, board: vBoard, guide: vGuide, admin: vAdmin };
function render(anim) {
  const isLocked = (ACTIVE_DAY === 0);
  const isAdm = tab === 'admin' && user?.email === ADMIN;
  if (isLocked && tab !== 'journey' && !isAdm) tab = 'journey';
  document.querySelectorAll('#tabs button').forEach(b => {
    b.classList.toggle('on', b.dataset.tab === tab);
    b.hidden = isLocked && b.dataset.tab !== 'journey';
  });
  view.classList.toggle('in', !!anim);
  view.innerHTML = V[tab]();
  if (tab === 'journey') { const b = $('.bubble'); if (b) anim ? typeIn(b, say()) : (b.textContent = say()); }
  if (tab === 'chapters') {
    setTimeout(() => {
      const s = $('#ch-search');
      const applyFilter = () => {
        const q = (s?.value || '').toLowerCase();
        chQuery = s?.value || '';
        document.querySelectorAll('#ch-body .ch').forEach(ch => {
          const name = ch.querySelector('.chk').textContent.toLowerCase();
          const sub = ch.closest('.sub').dataset.sub;
          const ok = (chFilter === 'all' || chFilter === sub) && (!q || name.includes(q));
          ch.style.display = ok ? '' : 'none';
        });
        document.querySelectorAll('#ch-body .sub').forEach(sub => {
          const any = Array.from(sub.querySelectorAll('.ch')).some(ch => ch.style.display !== 'none');
          sub.style.display = any ? '' : 'none';
        });
      };
      if (s) s.oninput = applyFilter;
      document.querySelectorAll('#ch-filters [data-sub]').forEach(b => {
        b.onclick = () => {
          chFilter = b.dataset.sub;
          document.querySelectorAll('#ch-filters [data-sub]').forEach(x => x.classList.toggle('on', x.dataset.sub === chFilter));
          applyFilter();
        };
      });
      applyFilter();
    }, 0);
  }
  if (tab === 'board') loadBoard();
  if (tab === 'admin') loadAdmin();
  hud();
}
function go(t) {
  const isAdm = t === 'admin' && user?.email === ADMIN;
  if (ACTIVE_DAY === 0 && t !== 'journey' && !isAdm) { toast("The mountain is locked until Dec 25, 2026."); return; }
  tab = t; closeSheet();
  document.body.classList.toggle('jy', t === 'journey');
  render(true);
  if (t === 'journey' && wide() && ACTIVE_DAY > 0) openSheet(Math.min(front(), 45));
  scrollTo(0, 0);
}

/* ---------- export / import ---------- */
function exportProgress() {
  const data = { app: 'Sprint45', version: '1.0.2', exportedAt: new Date().toISOString(), progress: P };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `sprint45-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Backup saved to your downloads!');
}
function importProgress(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || !data.progress) throw new Error('Missing progress');
      P = { ...fresh(), ...data.progress, chapters: data.progress.chapters || {}, days: data.progress.days || {}, q: data.progress.q || {}, badges: data.progress.badges || [] };
      save(); go('journey'); render(); hud();
      toast('Progress restored from backup!');
    } catch (e) { toast('Couldn’t read that file. Use a Sprint45 backup JSON.'); }
  };
  reader.readAsText(file);
}

/* ---------- PDF / push ---------- */
async function pdf() {
  toast('Preparing your report…');
  if (!window.html2pdf) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); }).catch(() => {});
  if (!window.html2pdf) return toast('Couldn’t load the PDF tool. Try again.');
  const L = lvl(chN()), el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:-9999px;top:0;width:700px;padding:32px;background:#fff;color:#111;font-family:sans-serif;line-height:1.7';
  el.innerHTML = `<h1>Sprint45 Progress Report</h1><p>Generated on ${new Date().toLocaleDateString()}</p><h2>${esc(user.displayName)}</h2><p>${esc(user.email)}</p><p>Level ${L + 1}: ${levels[L]} · ${xp()} XP</p><p>Chapters: ${chN()} / 80 · Days: ${dn()} / ${countDays} · Streak: ${streakNow()} days</p><ul>${Object.entries(subjects).map(([s, l]) => `<li><b>${s}</b>: ${l.filter(c => P.chapters[c]).length}/${l.length}</li>`).join('')}</ul>`;
  document.body.append(el);
  await html2pdf().from(el).set({ margin: 10, filename: 'Sprint45_Report.pdf', html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4' } }).save();
  el.remove();
}

async function push(ask) {
  try {
    const m = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging.js');
    if (!(await m.isSupported())) return ask && toast('Reminders aren’t supported on this browser.');
    if (ask && (await Notification.requestPermission()) !== 'granted') return toast('Notifications are blocked in your browser settings.');
    if (Notification.permission !== 'granted') return;
    const ms = m.getMessaging(auth.app);
    m.onMessage(ms, p => toast(`🔔 ${p.notification?.title || ''} ${p.notification?.body || ''}`));
    if (ask) {
      const token = await m.getToken(ms, { vapidKey: VAPID });
      if (token) { await setDoc(doc(db, 'users', user.uid), { fcmToken: token }, { merge: true }); toast('Reminders are on. See you tomorrow!'); }
    }
  } catch { ask && toast('Couldn’t enable reminders. Check the VAPID key in app.js.'); }
}

/* ---------- focus timer (pause / resume + auto-pause on tab hide) ---------- */
function focus() {
  let remaining = 25 * 60 * 1000;
  let state = 'idle';
  let endAt = 0;
  let interval = null;
  let banner = null;
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  function paint() {
    const clk = $('#clk'), btn = $('#pomo-btn'), stat = $('#pomo-stat');
    if (!clk || !btn) return;
    if (state === 'idle') { clk.textContent = fmt(remaining); btn.textContent = 'Start'; if (stat) stat.textContent = '25 minutes of deep work = +15 XP'; }
    else if (state === 'running') { clk.textContent = fmt(Math.max(0, endAt - Date.now())); btn.textContent = 'Pause'; if (stat) stat.textContent = 'Focusing…'; }
    else if (state === 'paused') { clk.textContent = fmt(remaining); btn.textContent = 'Resume'; if (stat) stat.textContent = 'Paused'; }
  }
  function pauseForHidden() {
    if (document.hidden && state === 'running') {
      state = 'paused'; remaining = Math.max(0, endAt - Date.now());
      clearInterval(interval); interval = null; paint();
      if (!banner) {
        banner = document.createElement('div'); banner.className = 'focus-banner';
        banner.textContent = '⏸ Focus paused — come back to resume';
        document.body.append(banner);
      }
    }
  }
  function removeBanner() { if (banner) { banner.remove(); banner = null; } }

  function tickFn() {
    if (state !== 'running') return;
    const left = endAt - Date.now();
    if (left <= 0) {
      clearInterval(interval); interval = null; removeBanner();
      document.removeEventListener('visibilitychange', pauseForHidden);
      state = 'done';
      const prevSnap = snap();
      P.bonus = (P.bonus || 0) + 15; P.focus = (P.focus || 0) + 25;
      touch(); boom(true); sfx.win();
      $('#modal').innerHTML = `<div class="mbox" role="dialog" aria-modal="true">
        <div class="burst">🔥</div>
        <h2>Focus complete</h2>
        <p class="muted">25 minutes of deep work. +15 XP. Luma is proud of you.</p>
        <div class="row"><button class="go" id="mok">Nice!</button></div>
      </div>`;
      $('#mok').onclick = () => {
        $('#modal').hidden = true; mOpen = false;
        after(prevSnap);
        if (mq.length) nextM();
      };
      return;
    }
    paint();
  }

  modal({
    icon: '⏳',
    title: 'Lantern focus',
    text: '25 quiet minutes. Keep this window open while you focus.',
    html: `<div class="clock" id="clk">25:00</div>
      <p class="muted" id="pomo-stat" style="font-size:.82rem;margin:-4px 0 8px">25 minutes of deep work = +15 XP</p>
      <div class="row"><button class="go" id="pomo-btn" style="padding:10px 26px;font-size:.95rem">Start</button></div>`,
    btn: 'Close',
    init: () => {
      paint();
      document.addEventListener('visibilitychange', pauseForHidden);
      $('#pomo-btn').onclick = () => {
        if (state === 'idle') {
          state = 'running'; endAt = Date.now() + remaining; sfx.on();
          clearInterval(interval); interval = setInterval(tickFn, 250);
          if (banner) removeBanner();
        } else if (state === 'running') {
          state = 'paused'; remaining = Math.max(0, endAt - Date.now());
          clearInterval(interval); interval = null; sfx.tap();
        } else if (state === 'paused') {
          state = 'running'; endAt = Date.now() + remaining; sfx.on();
          interval = setInterval(tickFn, 250);
          removeBanner();
        }
        paint();
      };
    },
    ok: () => { clearInterval(interval); interval = null; removeBanner(); document.removeEventListener('visibilitychange', pauseForHidden); }
  });
}

/* ---------- events ---------- */
view.addEventListener('click', e => {
  const c = s => e.target.closest(s); let b;
  if (b = c('[data-sel]')) { sfx.tap(); vib(8); openSheet(+b.dataset.sel, b.hasAttribute('data-scroll')); }
  else if (b = c('[data-ch]')) tickC(b.dataset.ch, b);
  else if (b = c('[data-ban]')) updateDoc(doc(db, 'users', b.dataset.ban), { banned: b.dataset.b !== '1' }).then(() => { toast('User updated.'); loadAdmin(); }).catch(() => toast('Couldn’t update this user.'));
  else if (b = c('[data-lantern]')) lantern(b);
  else if (b = c('[data-wa]')) wa();
  else if (b = c('[data-card]')) shareCard();
  else if (c('#luma')) {
    sfx.on(); vib(10); const bub = $('.bubble'), l = $('#luma');
    if (bub) typeIn(bub, pick(TAPS));
    spark(l);
    l.classList.add('wiggle'); l.onanimationend = () => l.classList.remove('wiggle');
  }
});

sheet.addEventListener('pointerdown', e => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  const q = e.target.closest('[data-q]');
  if (q && !q.classList.contains('lockq')) {
    beginHold(q, () => tickQ(sel, q.dataset.q, q));
  }
});
sheet.addEventListener('pointerup', cancelHold);
sheet.addEventListener('pointerleave', cancelHold);
sheet.addEventListener('pointercancel', cancelHold);
document.addEventListener('pointerup', cancelHold);
document.addEventListener('pointercancel', cancelHold);

sheet.addEventListener('click', e => {
  const q = e.target.closest('[data-q]'), s = e.target.closest('[data-sel]');
  if (q) return;
  if (s) { sfx.tap(); openSheet(+s.dataset.sel, true); }
  else if (e.target.closest('[data-focus]')) focus();
  else if (e.target.closest('[data-close]')) closeSheet();
});
scrim.onclick = closeSheet;
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { sfx.tap(); go(b.dataset.tab); } };
addEventListener('keydown', e => {
  if (!user || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const i = '12345'.indexOf(e.key); if (e.key.length === 1 && i >= 0) go(TABS[i]);
});

function setTheme(t) {
  if (!THEMES.includes(t)) t = 'dusk';
  document.documentElement.dataset.theme = t; store.set('theme', t); $('#theme').value = t;
  $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
}
function setRM(on) {
  document.documentElement.classList.toggle('rm', on);
  store.set('rm', on ? '1' : '0');
  const cb = $('#rm'); if (cb) cb.checked = on;
}
setTheme(store.get('theme'));
setRM(store.get('rm') === '1');
$('#theme').onchange = e => setTheme(e.target.value);
$('#rm').onchange = e => setRM(e.target.checked);
$('#snd').checked = store.get('snd') !== '0';
$('#snd').onchange = e => { store.set('snd', e.target.checked ? '1' : '0'); sfx.on(); };
$('#av').onclick = e => { e.stopPropagation(); $('#menu').hidden = !$('#menu').hidden; };
document.addEventListener('click', e => { if (!e.target.closest('#menu')) $('#menu').hidden = true; });
$('#notif').onclick = () => push(true);
$('#exp').onclick = () => { $('#menu').hidden = true; exportProgress(); };
$('#imp-file').onchange = e => { const f = e.target.files[0]; if (f) { importProgress(f); e.target.value = ''; } $('#menu').hidden = true; };
$('#pdf').onclick = pdf;
$('#adm').onclick = () => { $('#menu').hidden = true; go('admin'); };
$('#out').onclick = () => { $('#menu').hidden = true; signOut(auth); };
$('#google-btn').onclick = () => signInWithPopup(auth, googleProvider).catch(e => toast(e.code === 'auth/popup-closed-by-user' ? 'Sign-in cancelled.' : 'Sign-in failed. Please try again.'));

/* ---------- offline, install, share, lantern, Luma companion ---------- */
const net = () => { $('#net').hidden = navigator.onLine; };
addEventListener('online', () => { net(); toast('Back online. Syncing your progress…'); });
addEventListener('offline', net); net();
navigator.serviceWorker?.register('sw.js').catch(() => {});
let deferred;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('#inst').hidden = false; });
addEventListener('appinstalled', () => { $('#inst').hidden = true; boom(true); toast('Installed! Open Sprint45 from your home screen.'); });
$('#inst').onclick = () => { $('#menu').hidden = true; deferred?.prompt(); };

const shareTxt = () => { const L = lvl(chN()); return `🏔️ My Sprint45 climb\nLevel ${L + 1}: ${levels[L]} · ⭐ ${xp()} XP\n📅 ${dn()}/${countDays} days · 📚 ${chN()}/80 chapters · 🔥 ${streakNow()}-day streak\nI’m climbing to 95%+ in Class 10. Join me 👇\n${location.origin}${location.pathname}`; };
const wa = () => window.open('https://wa.me/?text=' + encodeURIComponent(shareTxt()), '_blank', 'noopener');
$('#shw').onclick = () => { $('#menu').hidden = true; wa(); };

async function shareCard() {
  await document.fonts?.ready;
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, '#0b1020'); bg.addColorStop(.62, '#2a1f5c'); bg.addColorStop(1, '#6a4a9a');
  g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = '#fff'; for (let k = 0; k < 80; k++) { g.globalAlpha = .25 + k % 5 / 8; g.fillRect(k * 197 % 1080, k * 89 % 760, 3, 3); } g.globalAlpha = 1;
  g.fillStyle = '#150f31'; g.beginPath(); g.moveTo(0, 1350); g.lineTo(0, 1030); g.lineTo(250, 790); g.lineTo(420, 960); g.lineTo(650, 700); g.lineTo(870, 950); g.lineTo(1080, 840); g.lineTo(1080, 1350); g.fill();
  const p = chN() / 80, L = lvl(chN());
  g.textAlign = 'center'; g.fillStyle = '#f1f0ff'; g.font = '92px "Young Serif",Georgia,serif'; g.fillText('Sprint45', 540, 170);
  g.fillStyle = '#a9aed9'; g.font = '40px Outfit,sans-serif'; g.fillText(raw() + '’s climb', 540, 240);
  g.lineWidth = 36; g.lineCap = 'round'; g.strokeStyle = '#ffffff24'; g.beginPath(); g.arc(540, 520, 190, 0, 7); g.stroke();
  g.strokeStyle = '#5be3c1'; g.beginPath(); g.arc(540, 520, 190, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(p, .001)); g.stroke();
  g.fillStyle = '#f1f0ff'; g.font = '120px "Young Serif",Georgia,serif'; g.fillText(Math.round(p * 100) + '%', 540, 555);
  g.fillStyle = '#ffc971'; g.font = '800 54px Outfit,sans-serif'; g.fillText(`Level ${L + 1}: ${levels[L]}`, 540, 830);
  g.fillStyle = '#f1f0ff'; g.font = '44px Outfit,sans-serif'; g.fillText(`🔥 ${streakNow()}-day streak  ·  ⭐ ${xp()} XP`, 540, 910); g.fillText(`📅 ${dn()}/${countDays} days  ·  📚 ${chN()}/80 chapters`, 540, 980);
  g.fillStyle = '#a9aed9'; g.font = '36px Outfit,sans-serif'; g.fillText('Join me on the climb to 95%+', 540, 1230); g.fillText(location.host, 540, 1285);
  const b = await new Promise(r => c.toBlob(r, 'image/png')), f = new File([b], 'sprint45.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f], text: shareTxt() }).catch(() => {});
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'sprint45-progress.png'; a.click(); toast('Card saved. Post it anywhere!');
}

function lantern(el) {
  const t = new Date().toDateString(); if (P.lantern === t) return;
  P.lantern = t;
  P.lanternCount = (P.lanternCount || 0) + 1;
  const r = Math.random(); let msg;
  if (r > .93 && P.streakFreeze < 3) { P.streakFreeze++; msg = 'a Streak Freeze ❄️'; }
  else { const x = r > .75 ? 20 + (Math.random() * 11 | 0) : 5 + (Math.random() * 11 | 0); P.bonus = (P.bonus || 0) + x; msg = `${x} bonus XP ⭐`; }
  boom(); sfx.win(); vib([20, 40, 20]); spark(el);
  modal({ icon: '🏮', title: 'Daily lantern', text: `Luma found ${msg} for you. Come back tomorrow for another!`, btn: 'Thanks, Luma!' });
  save(); hud(); render();
}

let idleT, palT;
function pal(text) {
  const p = $('#pal'); p.hidden = false; p.classList.remove('out'); typeIn(p.querySelector('p'), text); sfx.chime();
  clearTimeout(palT); palT = setTimeout(() => { p.classList.add('out'); palT = setTimeout(() => { p.hidden = true; }, 400); }, 7500);
}
function idle() {
  if (user && tab === 'journey' && !mOpen && !document.hidden && (wide() || !sel)) pal(pick(QUOTES));
  idleT = setTimeout(idle, 20000);
}
const kick = () => { clearTimeout(idleT); idleT = setTimeout(idle, 12000); };
['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, kick, { passive: true }));
$('#pal').onclick = () => { $('#pal').hidden = true; };
kick();

/* ---------- new day, realm entry, reset ---------- */
function enterCheck() {
  if (!ACTIVE_DAY) return;
  const r = realmOf(Math.min(front(), 45));
  if (r > 0 && r > (P.seen ?? 0)) { P.seen = r; save(); modal({ scene: r, title: `Entering ${REALMS[r][1]}`, text: LORE[r][0], type: 1, btn: 'Step inside' }); }
}
let lastDay = ACTIVE_DAY;
function dayTick() {
  applyTimeOfDay();
  const a = getActiveDay(); if (a === lastDay) return;
  const was = lastDay; lastDay = ACTIVE_DAY = a;
  if (!user || a < was) return;
  if (was === 0) { boom(true); sfx.win(); toast('☀️ The mountain is open. Day 1 awaits!'); go('journey'); return; }
  toast(`☀️ Day ${a} is open. Tomorrow’s plan is ready too.`);
  render(); if (sel) openSheet(sel);
  enterCheck();
}
setInterval(dayTick, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) dayTick(); });

$('#rst').onclick = () => { $('#menu').hidden = true; modal({ icon: '♻️', title: 'Reset your progress?', text: 'This clears your days, chapters, quests, XP, streak and relics. It cannot be undone.', btn: 'Reset', cancel: 1, ok: () => {
  Object.assign(P, fresh());
  save(); go('journey'); toast('Progress reset. Fresh mountain!'); intro();
} }); };

/* ---------- auth ---------- */
let splashed = 0;
const hideSplash = () => {
  if (splashed++) return;
  const s = $('#splash');
  setTimeout(() => { s.style.opacity = 0; setTimeout(() => s.remove(), 800); }, 4500);
};

onAuthStateChanged(auth, async u => {
  user = u; canSave = false; sel = 0; P = fresh(); mq.length = 0; closeSheet();
  $('#login').hidden = !!u; $('#app').hidden = !u; hideSplash();
  if (!u) { document.body.classList.remove('hz', 'so'); return; }
  applyTimeOfDay();

  const adm = u.email === ADMIN;
  $('#adm').hidden = !adm; $('#rst').hidden = false;

  $('#av').innerHTML = u.photoURL ? `<img src="${esc(u.photoURL)}" referrerpolicy="no-referrer" alt="">` : esc((u.displayName || 'S')[0]);
  $('#mn').textContent = u.displayName || 'Explorer'; $('#me').textContent = u.email || '';

  const ref = doc(db, 'users', u.uid); let s;
  try { s = await Promise.race([getDoc(ref), new Promise((_, no) => setTimeout(no, 4500))]); }
  catch { try { s = await getDocFromCache(ref); } catch {} }
  if (user !== u) return;

  if (!s) toast(navigator.onLine ? 'Couldn’t load your progress. Check your connection.' : 'You’re offline and this device has no saved progress yet.');
  else {
    if (s.exists()) {
      const d = s.data(), p = d.progress || {};
      if (d.banned) { await signOut(auth); modal({ icon: '🚫', title: 'Account paused', text: 'The admin has paused this account. Contact them to get back on the mountain.' }); return; }
      P = { ...fresh(), ...p, chapters: p.chapters || {}, days: p.days || {}, q: p.q || {}, badges: p.badges || [], streakFreeze: p.streakFreeze ?? 2 };
    }
    canSave = true;
  }
  if (user !== u) return;
  go('journey');
  if (location.hash === '#admin' && adm) go('admin');
  if (!P.intro) intro(); else enterCheck();
  if ('Notification' in window && Notification.permission === 'granted') push(false);
  save();
});
