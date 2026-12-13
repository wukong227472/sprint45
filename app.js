import { auth, db, googleProvider } from './firebase-config.js';
import { signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc, setDoc, collection, getDocs, query, orderBy, limit, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging.js";
import { subjects, days, weeks, phases, rules, faqs, levels, badgesData } from './data.js';

const $ = s => document.querySelector(s);
const view = $('#view');
const adminView = $('#admin-view');
const lockScreen = $('#lock-screen');
const mainContent = $('#main-content');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const allCh = Object.values(subjects).flat();
const TABS = ['home', 'plan', 'syllabus', 'stats', 'board', 'guide'];
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const ADMIN_EMAIL = 'wukong227472@gmail.com';

// ==========================================
// 🔥 DATE LOCK SYSTEM (UPDATED TO 2026-2027)
// ==========================================
const LAUNCH_DATE_STR = '2026-12-15T00:00:00'; // 15 Dec 2026
const END_DATE_STR = '2027-01-30T23:59:59';    // 30 Jan 2027

function getActiveDay() {
  const start = new Date(LAUNCH_DATE_STR).getTime();
  const end = new Date(END_DATE_STR).getTime();
  const now = new Date().getTime();

  // Agar aaj ki date 15 Dec 2026 se pehle hai (jaise 13 Dec 2026) -> LOCKED
  if (now < start) return 0; 
  
  // Agar aaj ki date 30 Jan 2027 ke baad hai -> FULL UNLOCK
  if (now > end) return 45;  

  // Warna Day 1, Day 2... calculate karo
  const diffTime = now - start;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays + 1; 
}
// ==========================================

let user = null, tab = 'home', sel = 0, canSave = false, timer;
let P = { chapters: {}, days: {}, notes: {}, streak: 0, lastActive: null, streakFreeze: 2, badges: [] };
const openWeeks = new Set();

const isDone = n => !!P.days['day' + n];
const cnt = (a, b) => days.filter(d => d.n >= a && d.n <= b && isDone(d.n)).length;
const chDone = () => allCh.filter(c => P.chapters[c]).length;

const nextDay = () => {
  const active = getActiveDay();
  if (active === 0) return 0;
  return days.find(d => d.n <= active && !isDone(d.n))?.n ?? active;
};
const weekIdx = n => Math.max(0, weeks.findIndex(w => n >= w.from && n <= w.to));
const levelOf = c => Math.min(Math.floor(c / 10), 8);
const bar = (k, t) => `<div class="bar"><i style="width:${t ? Math.round(k / t * 100) : 0}%"></i></div>`;
const boom = () => window.confetti?.({ particleCount: 140, spread: 75, origin: { y: 0.65 } });
const toast = m => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; $('#toasts').append(t); setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, 3200); };

const root = document.documentElement;
const setTheme = t => { root.dataset.theme = t; store.set('theme', t); $('#theme-select').value = t; };
setTheme(store.get('theme') || 'dark');
$('#theme-select').onchange = (e) => setTheme(e.target.value);

setTimeout(() => { const s = $('#splash'); s.style.opacity = 0; setTimeout(() => s.remove(), 500); }, 1000);
$('#teaser').innerHTML = days.map(d => `<i class="${d.n <= 18 ? 'on' : ''}" style="--i:${d.n}"></i>`).join('');

function checkStreak() {
  const today = new Date().toDateString();
  if (P.lastActive !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (P.lastActive === yesterday.toDateString()) {
      P.streak++; 
      toast(`🔥 Streak increased! ${P.streak} days.`);
    } else if (P.streak > 0) {
      if (P.streakFreeze > 0) {
        P.streakFreeze--;
        toast(`❄️ Streak Freeze used! Streak saved.`);
      } else {
        P.streak = 1; 
        toast(`🔥 Streak reset. New start!`);
      }
    } else {
      P.streak = 1; 
    }
    P.lastActive = today;
    save();
  }
  updateStreakUI();
}

function updateStreakUI() {
  $('#streak-count').textContent = P.streak;
  $('#freeze-count').textContent = `❄️${P.streakFreeze}`;
}

const messaging = getMessaging(auth.app);
$('#enable-notif-btn').onclick = async () => {
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const token = await getToken(messaging, { vapidKey: 'YOUR_PUBLIC_VAPID_KEY' }); 
      if (token) {
        await setDoc(doc(db, 'users', user.uid), { fcmToken: token }, { merge: true });
        toast('Notifications enabled!');
      }
    }
  } catch (e) {
    toast('Failed to enable notifications.');
  }
};

onMessage(messaging, (payload) => {
  toast(`🔔 ${payload.notification.title}: ${payload.notification.body}`);
});

$('#download-pdf-btn').onclick = () => {
  $('#pdf-date').textContent = new Date().toLocaleDateString();
  $('#pdf-name').textContent = user.displayName;
  $('#pdf-email').textContent = user.email;
  $('#pdf-level').textContent = `Level ${levelOf(chDone()) + 1} (${levels[levelOf(chDone())]})`;
  $('#pdf-chapters').textContent = chDone();
  $('#pdf-days').textContent = cnt(1, 45);
  $('#pdf-streak').textContent = P.streak;
  
  const subHtml = Object.entries(subjects).map(([s, list]) => {
    const done = list.filter(c => P.chapters[c]).length;
    return `<li><strong>${s}</strong>: ${done}/${list.length} completed</li>`;
  }).join('');
  $('#pdf-subjects').innerHTML = subHtml;

  const element = document.getElementById('pdf-template');
  element.style.display = 'block';
  
  html2pdf().from(element).set({
    margin: 10,
    filename: `Sprint45_Report_${user.displayName.replace(/\s/g, '')}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }).save().then(() => {
    element.style.display = 'none';
  });
};

async function loadAdminPanel() {
  adminView.hidden = false;
  view.hidden = true;
  const container = $('#admin-users-list');
  container.innerHTML = '<div class="loader" style="margin:20px auto;"></div>';
  try {
    const snap = await getDocs(collection(db, 'users'));
    let html = '';
    snap.forEach(d => {
      const u = d.data();
      if (!u.displayName) return;
      html += `
        <div class="admin-card">
          <div class="admin-info">
            <span class="admin-name">${esc(u.displayName)}</span>
            <span class="admin-stats">${esc(u.email || 'No email')} • ${u.chaptersCompleted || 0} Ch • ${u.banned ? '🚫 Banned' : '✅ Active'}</span>
          </div>
          <button class="${u.banned ? 'btn-unban' : 'btn-ban'}" onclick="window.toggleBan('${d.id}', ${!!u.banned})">
            ${u.banned ? 'Unban' : 'Ban'}
          </button>
        </div>
      `;
    });
    container.innerHTML = html;
  } catch (e) {
    container.innerHTML = '<p>Error loading users.</p>';
  }
}

window.toggleBan = async (uid, isBanned) => {
  try {
    await updateDoc(doc(db, 'users', uid), { banned: !isBanned });
    toast(`User ${!isBanned ? 'banned' : 'unbanned'}.`);
    loadAdminPanel();
  } catch (e) {
    toast('Error updating user status.');
  }
};

let currentNoteChapter = null;
window.openNotes = (chapter) => {
  currentNoteChapter = chapter;
  $('#note-title').textContent = `Notes: ${chapter}`;
  $('#note-text').value = P.notes[chapter] || '';
  $('#notes-modal').hidden = false;
};
$('#note-cancel').onclick = () => $('#notes-modal').hidden = true;
$('#note-save').onclick = () => {
  P.notes[currentNoteChapter] = $('#note-text').value;
  save();
  $('#notes-modal').hidden = true;
  toast('Note saved!');
};

function dayRow(d) {
  const on = isDone(d.n);
  const chips = [['a', d.a], ['s', d.s], ['e', d.e]].filter(x => x[1]).map(x => `<span class="chip ${x[0]}">${esc(x[1])}</span>`).join('');
  return `<label class="day${on ? ' done' : ''}">
    <span class="dn">${d.n}<small>day</small></span>
    <span class="dbody"><span class="chips">${chips}</span><span class="goal">${esc(d.t)}</span></span>
    <input type="checkbox" data-day="${d.n}" ${on ? 'checked' : ''} aria-label="Mark day ${d.n} done"><i class="tick"></i>
  </label>`;
}

function home() {
  const active = getActiveDay();
  const name = esc((user.displayName || 'there').split(' ')[0]);
  const n = nextDay(), dn = cnt(1, active), c = chDone(), L = levelOf(c);
  
  const visibleDays = days.filter(x => x.n <= active);
  const d = visibleDays[(sel || visibleDays.length) - 1] || visibleDays[visibleDays.length - 1];
  
  const visibleWeeks = weeks.filter(w => w.from <= active);
  const wall = visibleWeeks.map((w, i) => {
    const weekNum = Math.ceil(w.from / 7);
    return `<div class="wrow"><b>Week ${weekNum}</b><div class="tiles">${
      days.filter(x => x.n >= w.from && x.n <= w.to && x.n <= active).map(x => {
        return `<button class="tile${isDone(x.n) ? ' done' : ''}${x.n === n ? ' now' : ''}${x.n === d.n ? ' sel' : ''}" style="--i:${x.n}" data-sel="${x.n}" aria-label="Day ${x.n}">${x.n}</button>`
      }).join('')}</div></div>`
  }).join('');

  return `
  <section class="intro">
    <h1>Day ${active} is unlocked, ${name}.</h1>
    <dl class="facts">
      <div><dt>Days done</dt><dd>${dn}<small>of ${active}</small></dd></div>
      <div><dt>Chapters done</dt><dd>${c}<small>of 80</small></dd></div>
      <div><dt>Level ${L + 1}</dt><dd>${levels[L]}</dd></div>
    </dl>
  </section>
  <section class="wall" aria-label="Calendar">${wall}</section>
  <h2>Day ${d.n} Tasks</h2>
  <div class="panel">${dayRow(d)}</div>`;
}

function plan() {
  const active = getActiveDay();
  const visibleWeeks = weeks.filter(w => w.from <= active);
  
  return visibleWeeks.map((w, i) => {
    const t = w.to - w.from + 1, k = cnt(w.from, w.to);
    const weekNum = Math.ceil(w.from / 7);
    return `<details class="week panel" data-w="${i}" ${openWeeks.has(i) ? 'open' : ''}>
      <summary>
        <span class="wk-t">
          <b>Week ${weekNum}: ${w.t}</b>
          <span>Days ${w.from} to ${Math.min(w.to, active)}. ${w.g}</span>
        </span>
        <span class="wk-n">${k}<small>/${t}</small></span>
      </summary>
      ${days.filter(d => d.n >= w.from && d.n <= w.to && d.n <= active).map(dayRow).join('')}
    </details>`;
  }).join('');
}

function syllabus() {
  return `<p class="muted">${chDone()} of 80 chapters done. Tick a chapter once you finish its NCERT practice. Click 📝 to add notes.</p>` +
    Object.entries(subjects).map(([s, list]) => {
      const k = list.filter(c => P.chapters[c]).length;
      return `<section class="sub"><div class="sub-h"><h3>${s}</h3><span>${k} of ${list.length}</span></div>${bar(k, list.length)}
        <div class="chs">${list.map(c => `<label class="ch${P.chapters[c] ? ' done' : ''}"><input type="checkbox" data-ch="${esc(c)}" ${P.chapters[c] ? 'checked' : ''}><i class="tick"></i>${esc(c)}<span class="note-btn" onclick="window.openNotes('${esc(c)}'); event.preventDefault();" title="Add Note">📝</span></label>`).join('')}</div></section>`;
    }).join('');
}

function stats() {
  const active = getActiveDay();
  
  let heatmapHtml = days.filter(d => d.n <= active).map(d => {
    const done = isDone(d.n);
    return `<div class="hm-box ${done ? 'done' : ''}" title="Day ${d.n}">${d.n}</div>`;
  }).join('');

  const currentBadges = [];
  if (chDone() >= 1) currentBadges.push('first');
  if (subjects["Maths"].every(c => P.chapters[c])) currentBadges.push('math_master');
  if (subjects["Science"].every(c => P.chapters[c])) currentBadges.push('sci_master');
  if (P.streak >= 7) currentBadges.push('streak_7');
  if (P.streak >= 30) currentBadges.push('streak_30');
  if (cnt(1, 45) === 45) currentBadges.push('finish_45');

  let newBadgeUnlocked = false;
  currentBadges.forEach(b => {
    if (!P.badges.includes(b)) { P.badges.push(b); newBadgeUnlocked = true; }
  });
  if (newBadgeUnlocked) save();

  const badgesHtml = badgesData.map(b => {
    const unlocked = P.badges.includes(b.id);
    return `<div class="badge-card ${unlocked ? 'unlocked' : ''}">
      <div class="b-icon">${b.icon}</div>
      <div class="b-name">${b.name}</div>
      <div class="b-desc">${b.desc}</div>
    </div>`;
  }).join('');

  return `<h2>Your Analytics</h2>
  <div class="stats-grid">
    <div class="chart-container">
      <h3 style="margin-bottom:20px; font-size:1rem;">Subject Completion</h3>
      <canvas id="progressChart"></canvas>
    </div>
    <div class="chart-container" style="justify-content: center;">
      <h3 style="margin-bottom:10px; font-size:1rem;">Current Streak</h3>
      <div style="font-size:3rem; font-family:'Bricolage Grotesque'; font-weight:800; color:var(--s);">🔥 ${P.streak} Days</div>
      <p class="muted" style="text-align:center; margin-top:10px;">Freezes left: ${P.streakFreeze}</p>
    </div>
  </div>

  <h2>45-Day Heatmap</h2>
  <div class="heatmap-container">
    <div class="heatmap-grid">${heatmapHtml}</div>
  </div>
  
  <h2>Achievements</h2>
  <div class="badges-grid">${badgesHtml}</div>
  
  <script>
    setTimeout(() => {
      const ctx = document.getElementById('progressChart');
      if (!ctx) return;
      new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: Object.keys(subjects),
          datasets: [{
            data: Object.entries(subjects).map(([s, list]) => list.filter(c => P.chapters[c]).length),
            backgroundColor: ['#7cb7ff', '#ffc062', '#ff94ae', '#5eead4', '#a78bfa'],
            borderWidth: 0,
            cutout: '70%'
          }]
        },
        options: {
          plugins: { legend: { position: 'bottom', labels: { color: root.dataset.theme === 'dark' ? '#e8ebf5' : '#111a30', font: { family: 'Figtree' } } } }
        }
      });
    }, 100);
  </script>`;
}

function board() {
  return `<h2 class="center">Top 3 students</h2><p class="muted center">Ranked by chapters completed.</p>
    <div class="podium" id="podium"><div class="loader"></div></div>`;
}

function guide() {
  return `<h2>The three phases</h2>
  <div class="phases">${phases.map(x => {
    const t = x.to - x.from + 1, k = cnt(x.from, x.to);
    return `<div class="panel ph"><h3>${x.t}</h3><p class="muted">Days ${x.from} to ${x.to}</p><p>${x.d}</p>${bar(k, t)}<span class="muted">${k} of ${t} days done</span></div>`;
  }).join('')}</div>
  <h2>Daily rules</h2>
  <dl class="rules">${rules.map(r => { const [t, d] = r.split('|'); return `<div><dt>${t}</dt><dd>${d}</dd></div>`; }).join('')}</dl>
  <h2>If the plan slips</h2>
  ${faqs.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}`;
}

const views = { home, plan, syllabus, stats, board, guide };

function render(anim) {
  const active = getActiveDay();
  
  if (active === 0) {
    lockScreen.hidden = false;
    mainContent.hidden = true;
    // Calculate days left based on 2026 date
    const daysLeft = Math.ceil((new Date(LAUNCH_DATE_STR).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    document.getElementById('countdown-text').textContent = `Starts in ${daysLeft} days`;
    return;
  }

  lockScreen.hidden = true;
  mainContent.hidden = false;

  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  const L = levelOf(chDone());
  $('#lvl').textContent = 'L' + (L + 1);
  $('#lvl').title = `Level ${L + 1}: ${levels[L]}`;
  updateStreakUI();
  
  view.classList.toggle('in', !!anim);
  view.innerHTML = views[tab]();
  if (tab === 'board') loadBoard();
}

async function loadBoard() {
  const set = h => { const el = $('#podium'); if (el) el.innerHTML = h; };
  try {
    const snap = await getDocs(query(collection(db, 'users'), orderBy('chaptersCompleted', 'desc'), limit(3)));
    const top = snap.docs.map(d => d.data()).filter(u => u.displayName);
    set(top.length
      ? [1, 0, 2].filter(i => top[i]).map(i => {
          const u = top[i];
          return `<div class="pod r${i + 1}"><img src="${esc(u.photoURL)}" referrerpolicy="no-referrer" alt=""><span class="rk">${i + 1}</span><b>${esc(u.displayName.split(' ')[0])}</b><small>${u.chaptersCompleted || 0} chapters</small></div>`;
        }).join('')
      : '<p class="muted">No ranks yet. Finish a chapter to take the first spot.</p>');
  } catch {
    set('<p class="muted">Couldn’t load the leaderboard. Check Firestore rules.</p>');
  }
}

function save() {
  if (!user || !canSave) return;
  const u = user;
  const data = { 
    progress: P, 
    displayName: u.displayName, 
    photoURL: u.photoURL, 
    email: u.email,
    chaptersCompleted: chDone(), 
    daysCompleted: cnt(1, 45) 
  };
  clearTimeout(timer);
  timer = setTimeout(() => setDoc(doc(db, 'users', u.uid), data, { merge: true })
    .catch(() => toast('Couldn’t save. Check your connection.')), 500);
}

view.addEventListener('change', e => {
  const t = e.target, ds = t.dataset;
  if (ds.day) {
    P.days['day' + ds.day] = t.checked;
    if (t.checked) {
      sel = 0;
      toast(`Day ${ds.day} marked done.`);
      if (cnt(1, 45) === 45) boom();
      checkStreak(); 
    }
  } else if (ds.ch) {
    const before = chDone();
    P.chapters[ds.ch] = t.checked;
    const after = chDone();
    if (after > before && after % 10 === 0) {
      boom();
      toast(`Level ${levelOf(after) + 1} reached: ${levels[levelOf(after)]}.`);
    }
    checkStreak(); 
  } else return;
  save();
  render();
});

view.addEventListener('click', e => {
  const b = e.target.closest('[data-sel]');
  if (b) { 
    sel = parseInt(b.dataset.sel); 
    render(); 
  }
});

view.addEventListener('toggle', e => {
  const i = e.target.dataset?.w;
  if (i !== undefined) {
    e.target.open ? openWeeks.add(+i) : openWeeks.delete(+i);
  }
}, true);

const go = t => { tab = t; render(true); scrollTo(0, 0); };
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.tab); };

document.addEventListener('keydown', e => {
  if (!user || e.ctrlKey || e.metaKey || e.altKey) return;
  if (window.location.hash === '#admin' && user.email === ADMIN_EMAIL) {
    loadAdminPanel();
    return;
  }
  const i = '123456'.indexOf(e.key);
  if (e.key.length === 1 && i >= 0) go(TABS[i]);
});

$('#google-btn').onclick = () => signInWithPopup(auth, googleProvider)
  .catch(e => toast(e.code === 'auth/popup-closed-by-user' ? 'Sign-in cancelled.' : e.message));
$('#logout').onclick = () => signOut(auth);

onAuthStateChanged(auth, async u => {
  user = u; canSave = false; sel = 0;
  P = { chapters: {}, days: {}, notes: {}, streak: 0, lastActive: null, streakFreeze: 2, badges: [] };
  $('#login').hidden = !!u;
  $('#app').hidden = !u;
  if (!u) return;
  
  if (u.banned) {
    alert("Your account has been banned by the admin.");
    signOut(auth);
    return;
  }

  const av = $('#avatar');
  u.photoURL ? av.src = u.photoURL : av.removeAttribute('src');
  $('#uname').textContent = (u.displayName || 'Student').split(' ')[0];
  
  try {
    const snap = await getDoc(doc(db, 'users', u.uid));
    if (snap.exists()) {
      const d = snap.data();
      const p = d.progress || {};
      P = { 
        chapters: p.chapters || {}, 
        days: p.days || {}, 
        notes: p.notes || {},
        streak: p.streak || 0,
        lastActive: p.lastActive || null,
        streakFreeze: p.streakFreeze !== undefined ? p.streakFreeze : 2,
        badges: p.badges || []
      };
      checkStreak();
    }
    canSave = true;
  } catch {
    toast('Couldn’t load your progress.');
  }
  
  if (user !== u) return;
  openWeeks.clear();
  openWeeks.add(weekIdx(nextDay()));
  tab = 'home';
  render(true);

  if (window.location.hash === '#admin' && u.email === ADMIN_EMAIL) {
    loadAdminPanel();
  }
});