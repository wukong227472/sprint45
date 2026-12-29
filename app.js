// Sprint45 · Open-source edition · Made by Wukong
// No Firebase, no auth, no backend. Everything is in localStorage.
import { subjects, days, weeks, phases, rules, faqs, levels, badgesData } from './data.js';
import { STORY, LORE, QUOTES, TAPS, STREAK_LINES, scene } from './story.js';

const VERSION = '1.1.0';
const TABS = ['journey', 'chapters', 'stats', 'guide'];
const THEMES = ['dusk', 'light', 'cyber', 'nord', 'amoled'];
const KEY = 'sprint45_v110';
const KEY_START = 'sprint45_startDate';
const KEY_END   = 'sprint45_endDate';

/* ---------- date lock (user can change in settings) ---------- */
function isoDate(ts) { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function readPlanDates() {
  const s = localStorage.getItem(KEY_START);
  const e = localStorage.getItem(KEY_END);
  const start = s ? new Date(s + 'T00:00:00').getTime() : new Date().setHours(0,0,0,0);
  const end = e ? new Date(e + 'T23:59:59').getTime() : start + 45 * 864e5 - 1;
  return { start, end };
}
let { start: START_DATE, end: END_DATE } = readPlanDates();

function getActiveDay() {
  const now = Date.now();
  if (now < START_DATE) return 0;
  if (now > END_DATE) return 45;
  return Math.min(45, Math.floor((now - START_DATE) / 864e5) + 1);
}
let ACTIVE_DAY = getActiveDay();
const peekDay = () => ACTIVE_DAY > 0 && ACTIVE_DAY < 45 ? ACTIVE_DAY + 1 : 0;
const dateOf = n => new Date(START_DATE + (n - 1) * 864e5).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

function applyNewDates(startStr, endStr) {
  if (startStr) localStorage.setItem(KEY_START, startStr);
  if (endStr) localStorage.setItem(KEY_END, endStr);
  const d = readPlanDates(); START_DATE = d.start; END_DATE = d.end;
  ACTIVE_DAY = getActiveDay(); lastDay = ACTIVE_DAY;
}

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
let tab = 'journey', sel = 0;
let chFilter = 'all', chQuery = '';
let lastDay = ACTIVE_DAY;
const fresh = () => ({
  chapters: {}, days: {}, q: {},
  streak: 0, lastActive: null, streakFreeze: 2,
  badges: [], intro: false, lantern: null,
  bonus: 0, focus: 0, focusCount: 0, lastFocusDate: null,
  lanternCount: 0, comboCount: 0, lastComboAt: 0, lastComboKey: '',
  freezesUsed: 0,
  timeSeen: {}, weekdaySeen: {},
  lumaTaps: 0, bufferViewed: false,
  resetCount: 0, exported: false, imported: false,
  seenRealm: 0
});
let P = fresh();

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const d = JSON.parse(raw); P = { ...fresh(), ...d }; }
  } catch {}
}
function saveState() {
  try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {}
}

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
const realmsDoneCount = () => weeks.filter((_, i) => realmDone(i)).length;
const quests = d => [['q1', 'Slot 1', d.q1], ['q2', 'Slot 2', d.q2]].filter(x => x[2]);
const qOn = (n, k) => isDone(n) && P.q[n + k] === undefined ? true : !!P.q[n + k];
const xp = () => dn() * 100 + Object.values(P.q).filter(Boolean).length * 10 + (P.bonus || 0);

const snap = () => ({ L: lvl(chN()), d: dn(), d45: isDone(45), F: realmOf(Math.min(front(), 45)), R: weeks.map((_, i) => realmDone(i)) });
const gap = () => P.lastActive ? Math.round((new Date(new Date().toDateString()) - new Date(P.lastActive)) / 864e5) : 99;
const streakNow = () => P.streak && (gap() <= 1 || gap() - 1 <= P.streakFreeze) ? P.streak : 0;
const hazy = () => !!P.lastActive && gap() >= 2;
const raw = () => 'Explorer';

/* ---------- time bucket for time-of-day relics ---------- */
function timeBucket(h) {
  if (h < 6) return 't_before6am';
  if (h < 7) return 't_dawn';
  if (h < 9) return 't_morning';
  if (h >= 11 && h < 13) return 't_noon';
  if (h >= 14 && h < 17) return 't_afternoon';
  if (h >= 18 && h < 21) return 't_evening';
  if (h >= 21 && h < 23) return 't_night';
  return 't_midnight';
}
function weekdayKey() { return ['d_sun','d_mon','d_tue','d_wed','d_thu','d_fri','d_sat'][new Date().getDay()]; }

/* ---------- relics (100) ---------- */
function relicOK(id) {
  if (id === 'first') return chN() >= 1;
  if (id === 'ch10') return chN() >= 10;
  if (id === 'ch20') return chN() >= 20;
  if (id === 'ch30') return chN() >= 30;
  if (id === 'ch40') return chN() >= 40;
  if (id === 'ch50') return chN() >= 50;
  if (id === 'ch60') return chN() >= 60;
  if (id === 'ch70') return chN() >= 70;
  if (id === 'ch80') return chN() >= 80;
  if (id === 'math_complete') return subjects.Maths.every(c => P.chapters[c]);
  if (id === 'sci_complete') return subjects.Science.every(c => P.chapters[c]);
  if (id === 'sst_complete') return subjects["Social Science"].every(c => P.chapters[c]);
  if (id === 'english_complete') return [...subjects["English: First Flight"], ...subjects["English: Footprints Without Feet"]].every(c => P.chapters[c]);
  if (id === 'all_subjects') return [
    subjects.Maths.some(c => P.chapters[c]),
    subjects.Science.some(c => P.chapters[c]),
    subjects["Social Science"].some(c => P.chapters[c]),
    subjects["English: First Flight"].some(c => P.chapters[c]),
    subjects["English: Footprints Without Feet"].some(c => P.chapters[c])
  ].every(Boolean);
  if (id.startsWith('realm')) {
    if (id === 'all_realms') return realmsDoneCount() === 7;
    return realmDone(+id.slice(5));
  }
  if (id === 'streak1') return P.streak >= 1;
  if (id === 'streak2') return P.streak >= 2;
  if (id === 'streak3') return P.streak >= 3;
  if (id === 'streak5') return P.streak >= 5;
  if (id === 'streak7') return P.streak >= 7;
  if (id === 'streak10') return P.streak >= 10;
  if (id === 'streak14') return P.streak >= 14;
  if (id === 'streak20') return P.streak >= 20;
  if (id === 'streak21') return P.streak >= 21;
  if (id === 'streak30') return P.streak >= 30;
  if (id === 'streak40') return P.streak >= 40;
  if (id === 'streak45') return P.streak >= 45;
  if (id === 'freeze_used') return (P.freezesUsed || 0) >= 1;
  if (id === 'freeze_max') return P.streakFreeze >= 3;
  if (id === 'day1') return dn() >= 1;
  if (id === 'day5') return dn() >= 5;
  if (id === 'day10') return dn() >= 10;
  if (id === 'day15') return dn() >= 15;
  if (id === 'day20') return dn() >= 20;
  if (id === 'day25') return dn() >= 25;
  if (id === 'day30') return dn() >= 30;
  if (id === 'day35') return dn() >= 35;
  if (id === 'day40') return dn() >= 40;
  if (id === 'day41') return dn() >= countDays;
  if (id === 'focus1') return (P.focusCount || 0) >= 1;
  if (id === 'focus5') return (P.focusCount || 0) >= 5;
  if (id === 'focus10') return (P.focusCount || 0) >= 10;
  if (id === 'focus15') return (P.focusCount || 0) >= 15;
  if (id === 'focus20') return (P.focusCount || 0) >= 20;
  if (id === 'focus30') return (P.focusCount || 0) >= 30;
  if (id === 'focus50') return (P.focusCount || 0) >= 50;
  if (id === 'focus60min') return (P.focus || 0) >= 60;
  if (id === 'focus300min') return (P.focus || 0) >= 300;
  if (id === 'focus600min') return (P.focus || 0) >= 600;
  if (id.startsWith('t_')) return !!P.timeSeen[id];
  if (id.startsWith('d_')) return !!P.weekdaySeen[id];
  if (id === 'weekend') return !!(P.weekdaySeen.d_sat && P.weekdaySeen.d_sun);
  if (id === 'level2') return lvl(chN()) >= 1;
  if (id === 'level3') return lvl(chN()) >= 2;
  if (id === 'level4') return lvl(chN()) >= 3;
  if (id === 'level5') return lvl(chN()) >= 4;
  if (id === 'level6') return lvl(chN()) >= 5;
  if (id === 'level7') return lvl(chN()) >= 6;
  if (id === 'level8') return lvl(chN()) >= 7;
  if (id === 'level9') return lvl(chN()) >= 8;
  if (id === 'lantern1') return (P.lanternCount || 0) >= 1;
  if (id === 'lantern7') return (P.lanternCount || 0) >= 7;
  if (id === 'lantern14') return (P.lanternCount || 0) >= 14;
  if (id === 'lantern30') return (P.lanternCount || 0) >= 30;
  if (id === 'lantern45') return (P.lanternCount || 0) >= 45;
  if (id === 'combo1') return (P.comboCount || 0) >= 1;
  if (id === 'combo5') return (P.comboCount || 0) >= 5;
  if (id === 'combo10') return (P.comboCount || 0) >= 10;
  if (id === 'combo20') return (P.comboCount || 0) >= 20;
  if (id === 'combo50') return (P.comboCount || 0) >= 50;
  if (id === 'first_quest') return Object.values(P.q).some(Boolean);
  if (id === 'first_focus') return (P.focusCount || 0) >= 1;
  if (id === 'story_done') return !!P.intro;
  if (id === 'reset_once') return (P.resetCount || 0) >= 1;
  if (id === 'exported') return !!P.exported;
  if (id === 'imported') return !!P.imported;
  if (id === 'buffer_view') return !!P.bufferViewed;
  if (id === 'luma_10') return (P.lumaTaps || 0) >= 10;
  if (id === 'perfect_day') {
    const t = new Date().toDateString();
    return ACTIVE_DAY > 0 && isDone(ACTIVE_DAY) && P.lastFocusDate === t && P.lantern === t;
  }
  if (id === 'full_week') return ['d_sun','d_mon','d_tue','d_wed','d_thu','d_fri','d_sat'].every(k => P.weekdaySeen[k]);
  if (id === 'chapter_hold') return !!P._chapterHeld;
  if (id === 'quest_hold') return !!P._questHeld;
  if (id === 'first_day') return dn() >= 1;
  if (id === 'first_realm') return realmsDoneCount() >= 1;
  if (id === 'realm_3') return realmsDoneCount() >= 3;
  if (id === 'realm_5') return realmsDoneCount() >= 5;
  if (id === 'realm_7') return realmsDoneCount() >= 7;
  if (id === 'wukong') return chN() >= 80 && dn() >= countDays;
  return false;
}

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
sfx.alarm = () => { [0, 160, 320].forEach(t => tone(880, t / 1000, .22, .09)); };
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
  m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true">${o.scene != null ? `<figure class="sc-wrap">${scene(o.scene, 'm')}</figure>` : `<div class="burst">${o.icon || ''}</div>`}<h2>${o.title}</h2><p class="muted" id="mt">${o.type ? '' : o.text || ''}</p>${o.html || ''}<div class="row"><button class="go" id="mok">${o.btn || 'Continue'}</button>${o.cancel ? '<button class="ic" id="mno">Cancel</button>' : ''}</div></div>`;
  if (o.type) typeIn($('#mt'), o.text);
  o.init?.(); sfx.on();
  $('#mok').onclick = () => { o.ok?.(); nextM(); };
  if (o.cancel) $('#mno').onclick = nextM;
}
function intro() {
  STORY.forEach(([icon, title, text, sc], k) => modal({
    icon, scene: sc, title,
    text: text.replace('{n}', raw()),
    type: 1,
    btn: k < STORY.length - 1 ? 'Next' : 'Begin the climb',
    ok: k === STORY.length - 1 ? () => { P.intro = true; saveState(); after(snap()); } : null
  }));
}

/* ---------- streak ---------- */
function celebrateStreak() {
  for (let i = 0; i < 4; i++) setTimeout(() => boom(true), i * 350);
  sfx.win();
  modal({ icon: '🔥', title: `${P.streak}-day streak!`, text: STREAK_MSGS[P.streak] || 'Keep the flame alive.', btn: 'Keep the flame alive' });
}
function touch() {
  const today = new Date().toDateString();
  if (P.lastActive === today) return;
  const wasHazy = hazy();
  const prevStreak = P.streak;
  const g = P.lastActive ? Math.round((new Date(today) - new Date(P.lastActive)) / 864e5) : 0, miss = g - 1;
  if (!P.lastActive || !P.streak) P.streak = 1;
  else if (g <= 1) P.streak++;
  else if (miss <= P.streakFreeze) {
    P.streakFreeze -= miss; P.streak++; P.freezesUsed = (P.freezesUsed || 0) + miss;
    toast(`❄️ ${miss} freeze${miss > 1 ? 's' : ''} used. Streak saved!`);
  }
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

/* ---------- rewards ---------- */
function enterCheck() {
  if (!ACTIVE_DAY) return;
  const r = realmOf(Math.min(front(), 45));
  if (r > 0 && r > (P.seenRealm ?? 0)) { P.seenRealm = r; saveState(); modal({ scene: r, title: `Entering ${REALMS[r][1]}`, text: LORE[r][0], type: 1, btn: 'Step inside' }); }
}
function after(prev) {
  const cur = snap();
  const i = cur.R.findIndex((x, k) => x && !prev.R[k]);
  if (i >= 0 && i < 6) { boom(true); sfx.win(); modal({ scene: i, title: `${REALMS[i][1]} cleared`, text: LORE[i][1], type: 1, btn: 'Onward' }); }
  const L = lvl(chN());
  if (L > prev.L) { boom(true); modal({ icon: '⭐', title: `Level ${L + 1}: ${levels[L]}`, text: `${chN()} chapters collected. Luma’s flame just got bigger.`, btn: 'Keep climbing' }); }
  const newly = [];
  badgesData.forEach(b => { if (!P.badges.includes(b.id) && relicOK(b.id)) { P.badges.push(b.id); newly.push(b); } });
  newly.forEach(b => modal({ icon: b.icon, title: `Relic: ${b.name}`, text: b.desc, btn: 'Nice!' }));
  if (cur.d45 && !prev.d45) { fireworks(5000); modal({ scene: 6, title: 'You reached the summit', text: LORE[6][1], type: 1, btn: 'Plant the flag' }); }
  else enterCheck();
  saveState(); hud();
  if (tab === 'journey') render(); else if (tab === 'chapters') setTimeout(() => tab === 'chapters' && render(), 450);
}

/* ---------- time-of-day + weekday tracker ---------- */
function recordTimeAndWeekday() {
  const h = new Date().getHours();
  P.timeSeen = P.timeSeen || {};
  P.timeSeen[timeBucket(h)] = true;
  P.weekdaySeen = P.weekdaySeen || {};
  P.weekdaySeen[weekdayKey()] = true;
}

/* ---------- tick quest ---------- */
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
    vib(12); touch(); recordTimeAndWeekday();
    P._questHeld = true;
    const now = Date.now();
    const key = n + ':' + k;
    if (!was && P.lastComboAt && now - P.lastComboAt < 600000 && P.lastComboKey && P.lastComboKey !== key) {
      P.comboCount = (P.comboCount || 0) + 1;
      P.bonus = (P.bonus || 0) + 20;
      toast('⚡ Combo! +20 bonus XP');
    }
    P.lastComboAt = now; P.lastComboKey = key;
    if (all && !was) { boom(); sfx.win(); toast(`${pick(CHEERS)} Day ${n} cleared ✨`); } else sfx.on();
  } else {
    sfx.off(); toast(was ? 'Quest un-ticked. The day stays cleared (−10 XP).' : 'Quest un-ticked (−10 XP).', () => tickQ(n, k));
  }
  after(prev); status();
}

/* ---------- tick chapter (also via hold) ---------- */
function tickC(c, el) {
  el ||= [...document.querySelectorAll('[data-ch]')].find(x => x.dataset.ch === c);
  const prev = snap(), on = !P.chapters[c]; P.chapters[c] = on;
  if (el) { el.closest('.ch').classList.toggle('on', on); el.setAttribute('aria-pressed', on); }
  if (on) { sfx.on(); vib(10); recordTimeAndWeekday(); P._chapterHeld = true; toast(`Chapter marked done (No XP). Keep climbing!`); }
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
    else { btn.classList.remove('holding'); fill.style.transform = ''; hold = null; onDone(); }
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
    if (live) { P.bufferViewed = true; saveState(); }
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
      ${questHtml}${noteHtml}
      <div class="goal"><small>Target</small><p>${TARGET}</p></div>
      <div id="stat"></div>
      ${live ? '<button class="ic" data-focus>⏳ Focus timer</button>' : ''}`;
  }
  sheet.innerHTML = `<div class="grab"></div><p class="muted">${r[0]} ${r[1]} · ${when}</p><h2>Day ${n}</h2>${body}<button class="ic" data-close>Close</button>`;
  status(); mark();
  sheet.classList.add('open'); scrim.classList.add('open'); document.body.classList.add('so'); sheet.scrollTop = 0;
  if (scroll) $(`.node[data-sel="${n}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function closeSheet() { sheet.classList.remove('open'); scrim.classList.remove('open'); document.body.classList.remove('so'); sel = 0; mark(); cancelHold(); }

/* ---------- views ---------- */
function say() {
  if (ACTIVE_DAY === 0) return `The mountain is sleeping. Return on ${new Date(START_DATE).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} to light the first star.`;
  const f = front(), s = streakNow(), i = realmOf(Math.min(f, 45));
  if (f > 45) return `You did it. The Lantern is whole and the Haze is gone. I have never glowed this bright.`;
  if (hazy()) return `The Haze crept in while you were away. One quest pushes it back. Just one.`;
  if (isDone(f) && peekDay()) return `Day ${f} is cleared. Peek at Day ${peekDay()} tonight so tomorrow starts fast.`;
  if (!dn() && !Object.values(P.q).some(Boolean)) return `Hi! Hold Day 1’s quests and let’s relight the very first star together.`;
  if (s >= 3 && Math.random() < 0.5) return pick(STREAK_LINES).replace('{s}', s);
  return [`Day ${f} is waiting. ${REALMS[i][2]}`, s > 1 ? `${s} days in a row. My flame is dancing!` : `One quest at a time. That’s how the Lantern gets relit.`, `${countDays - dn()} active days still dark. Let’s light another.`][(new Date().getDate() + f) % 3];
}

function vJourney() {
  const f = front(), c = chN(), L = lvl(c);
  const isBufDay = f > 0 && isBuf(days[f - 1]);
  const next = isDone(f) && peekDay() ? peekDay() : 0;

  if (ACTIVE_DAY === 0) {
    const diff = Math.ceil((START_DATE - Date.now()) / (1000 * 60 * 60 * 24));
    const startStr = new Date(START_DATE).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<div class="lock-screen" style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:60vh; text-align:center;">
      <div style="font-size:6rem; margin-bottom:20px; animation: pulse 2s infinite;">🔒</div>
      <h2 style="font-size:2.5rem; margin-bottom:10px;">The Mountain is locked.</h2>
      <p class="muted" style="font-size:1.2rem; margin-bottom:20px;">The Sprint45 journey begins on <strong>${startStr}</strong>.</p>
      <div style="padding:12px 24px; border-radius:99px; border:1px dashed var(--acc); color:var(--acc); font-weight:800; font-size:1.2rem;">${diff <= 1 ? 'Starts tomorrow' : `Starts in ${diff} days`}</div>
      <button class="ic" id="change-dates-cta" style="margin-top:24px">📅 Change start date</button>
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
  return `<h2>Chapter vault</h2><p class="muted">${total} of 80 collected. <b>Hold</b> a chapter for ½ sec after its NCERT practice. <br><small style="color:var(--acc)">Note: Chapters don’t give XP. XP is earned by completing Daily Quests.</small></p>
    <p class="holdhint" style="margin:0 0 10px">✋ Hold a chapter for ½ second to tick it.</p>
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
  const cats = [...new Set(badgesData.map(b => b.cat))];
  const relicGroups = cats.map(cat => {
    const items = badgesData.filter(b => b.cat === cat);
    const got = items.filter(b => P.badges.includes(b.id)).length;
    const bd = items.map(b => `<div class="bd${P.badges.includes(b.id) ? ' on' : ''}"><i>${b.icon}</i><b>${b.name}</b><small>${b.desc}</small></div>`).join('');
    return `<h3 style="font:600 1rem var(--f2);margin:16px 0 8px">${cat} · ${got}/${items.length}</h3><div class="badges">${bd}</div>`;
  }).join('');
  return `<h2>Your journey in numbers</h2>
  <section class="hero2"><div class="ring" style="--p:${pct}"><b>${pct}%</b><small>of the syllabus</small></div>
    <div class="facts"><p><span>🔥</span><b>${streakNow()}</b> day streak</p><p><span>❄️</span><b>${P.streakFreeze}</b> freezes</p><p><span>⭐</span><b>${xp()}</b> XP</p><p><span>📅</span><b>${dn()}/${countDays}</b> days</p><p><span>⏳</span><b>${P.focus || 0}</b> focus min</p><p><span>🏅</span><b>${P.badges.length}/${badgesData.length}</b> relics</p></div></section>
  <div class="sub">${subs}</div>
  <h2>Relics <small style="font:600 .9rem var(--f2);color:var(--mu)">· ${P.badges.length} / ${badgesData.length}</small></h2>
  ${relicGroups}`;
}

const vGuide = () => `<h2>The map of the mountain</h2><div class="phs">${phases.map(x => {
  const t = x.to - x.from + 1, k = days.filter(d => d.n >= x.from && d.n <= x.to && !isBuf(d) && isDone(d.n)).length;
  return `<div class="st"><h3>${x.t}</h3><small>Days ${x.from} to ${x.to}</small><p>${x.d}</p>${bar(k, t)}<small>${k} of ${t} days cleared</small></div>`;
}).join('')}</div>
  <h2>Rules of the climb</h2><div class="stack">${rules.map(r => { const [t, d] = r.split('|'); return `<div class="st"><b>${t}</b><p class="muted">${d}</p></div>`; }).join('')}</div>
  <h2>If the plan slips</h2><div class="stack">${faqs.map(([q, a]) => `<details class="st"><summary>${q}</summary><p class="muted">${a}</p></details>`).join('')}</div>`;

const V = { journey: vJourney, chapters: vChapters, stats: vStats, guide: vGuide };
function render(anim) {
  const isLocked = (ACTIVE_DAY === 0);
  if (isLocked && tab !== 'journey') tab = 'journey';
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
  hud();
}
function go(t) {
  if (ACTIVE_DAY === 0 && t !== 'journey') {
    const d = new Date(START_DATE).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    toast(`The mountain is locked until ${d}.`); return;
  }
  tab = t; closeSheet();
  document.body.classList.toggle('jy', t === 'journey');
  render(true);
  if (t === 'journey' && wide() && ACTIVE_DAY > 0) openSheet(Math.min(front(), 45));
  scrollTo(0, 0);
}

/* ---------- export / import / reset ---------- */
function exportProgress() {
  P.exported = true; saveState();
  const data = { app: 'Sprint45', by: 'Wukong', version: VERSION, exportedAt: new Date().toISOString(), progress: P };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `sprint45-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click(); URL.revokeObjectURL(a.href);
  toast('Backup saved to your downloads!');
  after(snap());
}
function importProgress(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || !data.progress) throw new Error('Missing progress');
      P = { ...fresh(), ...data.progress };
      P.imported = true;
      saveState(); go('journey'); render(); hud();
      toast('Progress restored from backup!');
    } catch (e) { toast('Couldn’t read that file. Use a Sprint45 backup JSON.'); }
  };
  reader.readAsText(file);
}
function resetProgress() {
  modal({ icon: '♻️', title: 'Reset your progress?', text: 'This clears your days, chapters, quests, XP, streak and relics. It cannot be undone.', btn: 'Reset', cancel: 1, ok: () => {
    const resets = (P.resetCount || 0) + 1;
    P = fresh(); P.resetCount = resets;
    saveState(); go('journey'); render(); hud();
    toast('Progress reset. Fresh mountain!');
    intro();
  } });
}

/* ---------- plan dates modal ---------- */
function openDatesModal() {
  const sd = isoDate(START_DATE), ed = isoDate(END_DATE);
  modal({
    icon: '📅', title: 'Plan dates',
    text: 'Pick when your 45-day climb starts. The end date is auto-computed (start + 44 days). Progress is kept.',
    btn: 'Close',
    html: `<label class="adm-field">Start date (Day 1)
        <input type="date" id="d-start" value="${sd}">
      </label>
      <label class="adm-field" style="margin-top:12px">End date (Day 45)
        <input type="date" id="d-end" value="${ed}">
      </label>
      <p class="muted" id="d-preview" style="font-size:.82rem;margin:10px 0 0"></p>
      <div class="row" style="justify-content:center;margin-top:12px">
        <button class="go" id="d-save" style="padding:10px 22px;font-size:.9rem">Save</button>
        <button class="ic" id="d-reset">Reset to today</button>
      </div>`,
    init: () => {
      const ss = $('#d-start'), ee = $('#d-end'), prev = $('#d-preview');
      const paint = () => {
        if (!ss.value) return;
        const startTs = new Date(ss.value + 'T00:00:00').getTime();
        if (!ee.value) ee.value = isoDate(startTs + 44 * 864e5);
        const endTs = new Date(ee.value + 'T23:59:59').getTime();
        const now = Date.now();
        let info = '';
        if (now < startTs) info = `Starts in ${Math.ceil((startTs - now) / 864e5)} days`;
        else if (now > endTs) info = 'Plan complete — all days unlocked';
        else info = `Day ${Math.floor((now - startTs) / 864e5) + 1} active today`;
        prev.textContent = info;
      };
      ss.oninput = () => { ee.value = isoDate(new Date(ss.value + 'T00:00:00').getTime() + 44 * 864e5); paint(); };
      ee.oninput = paint;
      paint();
      $('#d-save').onclick = () => {
        if (!ss.value || !ee.value) return toast('Pick both dates');
        applyNewDates(ss.value, ee.value);
        saveState();
        modal({ icon: '✅', title: 'Dates saved', text: `New plan: ${ss.value} → ${ee.value}`, btn: 'Great' });
        setTimeout(() => { closeSheet(); render(true); hud(); }, 100);
      };
      $('#d-reset').onclick = () => {
        const today = isoDate(Date.now());
        const end = isoDate(Date.now() + 44 * 864e5);
        applyNewDates(today, end);
        saveState();
        modal({ icon: '✅', title: 'Dates reset', text: `Plan: ${today} → ${end}`, btn: 'Great' });
        setTimeout(() => { closeSheet(); render(true); hud(); }, 100);
      };
    }
  });
}

/* ---------- PDF ---------- */
async function pdf() {
  toast('Preparing your report…');
  if (!window.html2pdf) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); }).catch(() => {});
  if (!window.html2pdf) return toast('Couldn’t load the PDF tool. Try again.');
  const L = lvl(chN()), el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:-9999px;top:0;width:700px;padding:32px;background:#fff;color:#111;font-family:sans-serif;line-height:1.7';
  el.innerHTML = `<h1>Sprint45 Progress Report</h1><p>by Wukong · Generated ${new Date().toLocaleDateString()}</p><p>Level ${L + 1}: ${levels[L]} · ${xp()} XP</p><p>Chapters: ${chN()} / 80 · Days: ${dn()} / ${countDays} · Streak: ${streakNow()} days</p><ul>${Object.entries(subjects).map(([s, l]) => `<li><b>${s}</b>: ${l.filter(c => P.chapters[c]).length}/${l.length}</li>`).join('')}</ul>`;
  document.body.append(el);
  await html2pdf().from(el).set({ margin: 10, filename: 'Sprint45_Report.pdf', html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4' } }).save();
  el.remove();
}

/* ---------- focus timer (presets + break + ring + auto-pause) ---------- */
function focus() {
  let mode = 'focus', duration = 25 * 60000, remaining = duration, state = 'idle', endAt = 0, interval = null, banner = null, sessionCount = 0;
  const CIRC = 553;
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function paint() {
    const clk = $('#clk'), btn = $('#pomo-btn'), stat = $('#pomo-stat'), md = $('#pomo-mode'), ring = $('#pomo-ring-fg');
    if (!clk || !btn) return;
    const total = duration, rem = state === 'running' ? Math.max(0, endAt - Date.now()) : remaining;
    clk.textContent = fmt(rem);
    if (ring) { ring.style.strokeDashoffset = String(CIRC * (1 - rem / total)); ring.style.stroke = mode === 'break' ? 'var(--ok)' : 'var(--acc)'; }
    if (md) md.textContent = mode === 'break' ? 'BREAK' : 'FOCUS';
    if (state === 'idle') btn.textContent = mode === 'break' ? 'Start break' : 'Start';
    else if (state === 'running') btn.textContent = 'Pause';
    else if (state === 'paused') btn.textContent = 'Resume';
    if (stat) {
      if (mode === 'break') stat.textContent = 'Rest your eyes. Next focus after this.';
      else { const mins = duration / 60000; stat.textContent = `${mins} min deep work = +${Math.round(mins * 0.6)} XP`; }
    }
    document.querySelectorAll('#pomo-presets button').forEach(b => {
      b.disabled = state !== 'idle' || mode === 'break';
      b.classList.toggle('on', mode === 'focus' && state === 'idle' && +b.dataset.min === duration / 60000);
    });
  }
  function pauseForHidden() {
    if (document.hidden && state === 'running') {
      state = 'paused'; remaining = Math.max(0, endAt - Date.now());
      clearInterval(interval); interval = null; paint();
      if (!banner) { banner = document.createElement('div'); banner.className = 'focus-banner'; banner.textContent = '⏸ Paused — come back to resume'; document.body.append(banner); }
    }
  }
  function removeBanner() { if (banner) { banner.remove(); banner = null; } }
  function complete() {
    clearInterval(interval); interval = null; removeBanner(); state = 'idle';
    if (mode === 'focus') {
      const mins = duration / 60000, xpGain = Math.round(mins * 0.6);
      const prevSnap = snap();
      P.bonus = (P.bonus || 0) + xpGain; P.focus = (P.focus || 0) + mins; P.focusCount = (P.focusCount || 0) + 1;
      P.lastFocusDate = new Date().toDateString();
      sessionCount++;
      touch(); recordTimeAndWeekday(); sfx.win(); sfx.alarm(); vib([100, 60, 100, 60, 100]);
      if (sessionCount % 4 === 0) boom(true);
      const longBreak = sessionCount % 4 === 0;
      mode = 'break'; duration = (longBreak ? 15 : 5) * 60000; remaining = duration;
      paint();
      toast(`🔥 Focus complete! +${xpGain} XP · +${mins} min. ${longBreak ? '15' : '5'}-min break next.`);
      after(prevSnap);
    } else {
      sfx.chime(); toast('Break over. Ready for another round?');
      mode = 'focus'; duration = 25 * 60000; remaining = duration; paint();
    }
  }
  function tickFn() {
    if (state !== 'running') return;
    const left = endAt - Date.now();
    if (left <= 0) { complete(); return; }
    paint();
  }
  modal({
    icon: '⏳', title: 'Lantern focus', text: 'Pick a length, then start. Pause/resume any time.',
    html: `<div class="pomo-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="pomo-ring-bg" cx="100" cy="100" r="88"/><circle class="pomo-ring-fg" id="pomo-ring-fg" cx="100" cy="100" r="88"/></svg><div class="pomo-center"><div class="pomo-mode" id="pomo-mode">FOCUS</div><div class="pomo-time" id="clk">25:00</div></div></div>
      <div class="pomo-presets" id="pomo-presets"><button data-min="15">15</button><button data-min="25" class="on">25</button><button data-min="45">45</button><button data-min="60">60</button></div>
      <p class="muted" id="pomo-stat" style="font-size:.82rem;margin:0 0 10px">25 min deep work = +15 XP</p>
      <div class="row"><button class="go" id="pomo-btn" style="padding:10px 26px;font-size:.95rem">Start</button></div>`,
    btn: 'Close',
    init: () => {
      paint();
      document.addEventListener('visibilitychange', pauseForHidden);
      document.querySelectorAll('#pomo-presets button').forEach(b => {
        b.onclick = () => { if (state !== 'idle' || mode === 'break') return; duration = +b.dataset.min * 60000; remaining = duration; paint(); sfx.tap(); };
      });
      $('#pomo-btn').onclick = () => {
        if (state === 'idle') { state = 'running'; endAt = Date.now() + remaining; sfx.on(); clearInterval(interval); interval = setInterval(tickFn, 250); removeBanner(); }
        else if (state === 'running') { state = 'paused'; remaining = Math.max(0, endAt - Date.now()); clearInterval(interval); interval = null; sfx.tap(); }
        else if (state === 'paused') { state = 'running'; endAt = Date.now() + remaining; sfx.on(); interval = setInterval(tickFn, 250); removeBanner(); }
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
  else if (b = c('[data-lantern]')) lantern(b);
  else if (b = c('#change-dates-cta')) openDatesModal();
  else if (c('#luma')) {
    sfx.on(); vib(10); const bub = $('.bubble'), l = $('#luma');
    if (bub) typeIn(bub, pick(TAPS));
    spark(l);
    l.classList.add('wiggle'); l.onanimationend = () => l.classList.remove('wiggle');
    P.lumaTaps = (P.lumaTaps || 0) + 1; saveState();
    if (P.lumaTaps >= 10 && !P.badges.includes('luma_10')) after(snap());
  }
});

// hold for quests
sheet.addEventListener('pointerdown', e => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  const q = e.target.closest('[data-q]');
  if (q && !q.classList.contains('lockq')) beginHold(q, () => tickQ(sel, q.dataset.q, q));
});
// hold for chapters
view.addEventListener('pointerdown', e => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  const ch = e.target.closest('[data-ch]');
  if (ch) beginHold(ch, () => tickC(ch.dataset.ch, ch));
});
[sheet, view].forEach(el => {
  el.addEventListener('pointerup', cancelHold);
  el.addEventListener('pointerleave', cancelHold);
  el.addEventListener('pointercancel', cancelHold);
});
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
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const i = '1234'.indexOf(e.key); if (e.key.length === 1 && i >= 0) go(TABS[i]);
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
$('#dates-btn').onclick = () => { $('#menu').hidden = true; openDatesModal(); };
$('#exp').onclick = () => { $('#menu').hidden = true; exportProgress(); };
$('#imp-file').onchange = e => { const f = e.target.files[0]; if (f) { importProgress(f); e.target.value = ''; } $('#menu').hidden = true; };
$('#pdf').onclick = pdf;
$('#rst').onclick = () => { $('#menu').hidden = true; resetProgress(); };

/* ---------- offline, install ---------- */
const net = () => { $('#net').hidden = navigator.onLine; };
addEventListener('online', () => { net(); toast('Back online.'); });
addEventListener('offline', net); net();
navigator.serviceWorker?.register('sw.js').catch(() => {});
let deferred;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('#inst').hidden = false; });
addEventListener('appinstalled', () => { $('#inst').hidden = true; boom(true); toast('Installed! Open Sprint45 from your home screen.'); });
$('#inst').onclick = () => { $('#menu').hidden = true; deferred?.prompt(); };

/* ---------- lantern ---------- */
function lantern(el) {
  const t = new Date().toDateString(); if (P.lantern === t) return;
  P.lantern = t;
  P.lanternCount = (P.lanternCount || 0) + 1;
  const r = Math.random(); let msg;
  if (r > .93 && P.streakFreeze < 3) { P.streakFreeze++; msg = 'a Streak Freeze ❄️'; }
  else { const x = r > .75 ? 20 + (Math.random() * 11 | 0) : 5 + (Math.random() * 11 | 0); P.bonus = (P.bonus || 0) + x; msg = `${x} bonus XP ⭐`; }
  recordTimeAndWeekday();
  boom(); sfx.win(); vib([20, 40, 20]); spark(el);
  modal({ icon: '🏮', title: 'Daily lantern', text: `Luma found ${msg} for you. Come back tomorrow for another!`, btn: 'Thanks, Luma!' });
  after(snap());
}

/* ---------- Luma idle companion ---------- */
let idleT, palT;
function pal(text) {
  const p = $('#pal'); p.hidden = false; p.classList.remove('out'); typeIn(p.querySelector('p'), text); sfx.chime();
  clearTimeout(palT); palT = setTimeout(() => { p.classList.add('out'); palT = setTimeout(() => { p.hidden = true; }, 400); }, 7500);
}
function idle() {
  if (tab === 'journey' && !mOpen && !document.hidden && (wide() || !sel)) pal(pick(QUOTES));
  idleT = setTimeout(idle, 20000);
}
const kick = () => { clearTimeout(idleT); idleT = setTimeout(idle, 12000); };
['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, kick, { passive: true }));
$('#pal').onclick = () => { $('#pal').hidden = true; };
kick();

/* ---------- day tick ---------- */
function dayTick() {
  applyTimeOfDay();
  const a = getActiveDay(); if (a === lastDay) return;
  const was = lastDay; lastDay = ACTIVE_DAY = a;
  if (a < was) return;
  if (was === 0) { boom(true); sfx.win(); toast('☀️ The mountain is open. Day 1 awaits!'); go('journey'); return; }
  toast(`☀️ Day ${a} is open. Tomorrow’s plan is ready too.`);
  render(); if (sel) openSheet(sel);
  enterCheck();
}
setInterval(dayTick, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) dayTick(); });

/* ---------- boot ---------- */
let splashed = 0;
const hideSplash = () => {
  if (splashed++) return;
  const s = $('#splash');
  setTimeout(() => { s.style.opacity = 0; setTimeout(() => s.remove(), 800); }, 4500);
};

function boot() {
  loadState();
  applyTimeOfDay();
  hideSplash();
  $('#app').hidden = false;
  go('journey');
  if (!P.intro) intro(); else enterCheck();
  hud();
}
setTimeout(boot, 0);
