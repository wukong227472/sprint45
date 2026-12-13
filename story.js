// Story, scenes and Luma’s voice for Sprint45. Pure data plus one SVG builder; no app state.

// [emoji, title, text, scene index or null]. {n} becomes the student’s first name.
export const STORY = [
  ['🏔️', 'The Haze', 'Long ago the Sunrise Lantern lit this whole mountain. Then the Haze rolled in, a grey fog that whispers “tomorrow”, and the Lantern shattered into 45 stars.', 6],
  ['🔥', 'Meet Luma', 'I’m Luma, the last spark of the Lantern. Every day you clear relights one star and pushes the Haze back. Skip a day and it creeps closer, but I will never leave.', null],
  ['🗺️', '45 stars. 7 realms.', 'Seven realms stand between you and the Summit of 95. Clear your quests, collect chapters, relight the Lantern. Ready, {n}?', 0]
];

// Per realm: [entering story, cleared story, then three whispers Luma rotates through]
export const LORE = [
  ['Snow squeaks under your boots. Far above, the Haze hums its favourite song: tomorrow, tomorrow. Luma cups its flame. “Day 1 is all we need.”',
    'The tents are pitched and the first stars glow behind you. The Haze steps back. It has never liked momentum.',
    'Pack light. Think big.', 'A tidy start beats a heroic one.', 'Camp is warm. The climb is better.'],
  ['A rope bridge sways over a river of embers. Every plank is an equation, every knot a reaction. Balance both sides and don’t look down.',
    'You crossed without dropping a single plank. Behind you the bridge glows, and the Haze loses another valley.',
    'Balance the equation, balance the day.', 'Steady feet. Steady hands.', 'Embers fade for those who keep moving.'],
  ['The trees whisper your own doubts back to you. Luma glows a little brighter. “Doubts are only echoes. Keep walking.”',
    'The whispers melt into birdsong. You learned the forest’s secret: confidence is built one practice question at a time.',
    'That whisper is only an echo.', 'Practice quiets doubt faster than worry.', 'Follow the fireflies. They know the way.'],
  ['Crystals bend every ray into colour, and each one shows a mistake you once made. Open your Error Notebook. It is the treasure map.',
    'Light bends, but you didn’t. Every mistake you fixed is now a crystal in your pocket.',
    'Fix it once, own it forever.', 'A fixed mistake is worth two right answers.', 'Follow the rainbow, solve the ratio.'],
  ['Wind bites at the ridge. These are the last chapters of the syllabus, standing like frozen giants. “Almost there,” says Luma, shivering. “Keep moving, keep warm.”',
    'The last chapter thaws and the syllabus is complete. From here on you sharpen. You don’t add.',
    'Cold hands, warm focus.', 'Last chapters get the loudest cheers.', 'One ridge left before the storm.'],
  ['Thunder rolls over the Gate. It opens only for climbers who face full papers with the timer on. Breathe in. You trained for this.',
    'The storm breaks. Your papers, your errors and your fixes are proof the mountain cannot argue with.',
    'Timer on. Phone away.', 'Read the question twice, answer once.', 'Every paper is a rehearsal for the real one.'],
  ['The last stretch. Nothing new, only polish. Luma’s flame is almost whole, and the Haze can barely whisper now.',
    'The final star ignites. The Sunrise Lantern blazes, the Haze dissolves, and the whole mountain glitters beneath your feet. Now go and write that paper like you own it.',
    'Polish, don’t panic.', 'Sleep early. Trust the work.', 'You are closer than you think.']
];

// Luma says one of these when you stay idle on the map
export const QUOTES = [
  'Small steps still leave footprints on the summit.',
  'The Haze hates momentum. Give it a little.',
  'Ten focused minutes beat an hour of staring.',
  'You don’t need a perfect day. You need a started one.',
  'Every solved question is a star you can’t un-light.',
  'Mistakes are map marks. Your Error Notebook is the treasure map.',
  'Tired? Sip some water, breathe, then one more question.',
  'Future you is already proud of this session.',
  'Confidence is just evidence. Go collect some.',
  'Don’t compare your Day 3 to anyone’s Day 30.',
  'Sleep is part of the plan. A rested brain remembers more.',
  'Hard chapters are just easy chapters in disguise.',
  'One more question. Then another. That’s the whole secret.',
  'The summit doesn’t care how slow you climb. Only that you do.'
];

/* ---------- realm scenes: one animated SVG per realm ---------- */
const f1 = v => Math.round(v * 10) / 10;
const wave = (s, y, a, f) => { let d = `M0 170V${y}`; for (let x = 0; x <= 400; x += 25) d += `L${x} ${(y - a * Math.abs(Math.sin(s + x * .018 * f)) - (x * s % 9)).toFixed(0)}`; return d + 'V170Z'; };
const pine = (x, y, s, c) => `<path d="M${x} ${f1(y - 46 * s)}L${f1(x + 14 * s)} ${f1(y - 20 * s)}H${f1(x + 7 * s)}L${f1(x + 18 * s)} ${y}H${f1(x - 18 * s)}L${f1(x - 7 * s)} ${f1(y - 20 * s)}H${f1(x - 14 * s)}Z" fill="${c}"/>`;
const dots = (n, f) => Array.from({ length: n }, (_, k) => f(k, (k * 97 + 31) % 400, (k * 61 + 17) % 115, (-k * .45).toFixed(2))).join('');

const FX = {
  star: () => dots(16, (k, x, y, d) => `<circle class="tw" cx="${x}" cy="${y}" r="${.8 + k % 3 * .5}" fill="#fff" style="--d:${d}s"/>`),
  ember: () => dots(12, (k, x, y, d) => `<circle class="up" cx="${x}" cy="${120 + k % 4 * 10}" r="1.6" fill="#ffb27a" style="--d:${d}s"/>`),
  fly: () => dots(12, (k, x, y, d) => `<circle class="fl" cx="${x}" cy="${f1(40 + y * .8)}" r="2" fill="#e4ff8a" style="--d:${d}s"/>`),
  glint: () => dots(14, (k, x, y, d) => `<circle class="tw" cx="${x}" cy="${y + 20}" r="1.8" fill="${k % 2 ? '#7ef0ff' : '#ffb3e6'}" style="--d:${d}s"/>`),
  snow: () => dots(18, (k, x, y, d) => `<circle class="dn" cx="${x}" cy="${y}" r="${1.2 + k % 3 * .6}" fill="#fff" style="--d:${d}s"/>`),
  rain: () => dots(22, (k, x, y, d) => `<path class="dn" d="M${x} ${y}l-3 9" stroke="#b8c4ff" stroke-width="1" opacity=".6" style="--d:${d}s"/>`)
};

const PROPS = [
  // 0 Base Camp: tent, campfire and a flag
  () => `<path d="M112 162l38-56 38 56z" fill="#ffc971"/><path d="M150 106l-10 56h20z" fill="#b9791d"/><circle cx="250" cy="152" r="30" fill="#ff9a3c" opacity=".2"/><path d="M242 164q8-30 16 0z" fill="#ff7a3c"/><path d="M246 164q4-17 8 0z" fill="#ffd36b"/><path d="M60 162V120" stroke="#2e2459" stroke-width="2"/><path d="M60 120l18 6-18 6z" fill="#ff8fb1"/>`,
  // 1 Ember Bridge: rope bridge over a lava gorge
  () => { let h = ''; for (let k = 1; k < 10; k++) { const t = k / 10, x = f1(64 + 272 * t), o = f1(60 * t * (1 - t)); h += `<path d="M${x} ${f1(104 + o)}V${f1(120 + o)}"/>`; } return `<path d="M0 170V120H64L82 170zM400 170V120H336L318 170z" fill="#160b22"/><rect x="82" y="152" width="236" height="18" fill="#ff5a36" opacity=".5"/><g stroke="#ffcf9e" stroke-width="1.5" fill="none">${h}<path d="M64 120Q200 150 336 120" stroke-width="4"/><path d="M64 104Q200 134 336 104"/></g>`; },
  // 2 Whisper Forest: teal pines and mist
  () => `<ellipse cx="200" cy="150" rx="230" ry="16" fill="#d9fff1" opacity=".08"/>${[[24, 1.1], [78, .8], [132, 1.3], [196, .9], [268, 1.25], [326, .85], [378, 1.15]].map(([x, s], k) => pine(x, 164, s, k % 2 ? '#0a4f46' : '#0f6b5c')).join('')}`,
  // 3 Prism Caves: crystals, light beam and cave walls
  () => `<path d="M200 0L150 170H250z" fill="#fff" opacity=".06"/>${[[58, 60, 14, '#7ef0ff'], [118, 92, 18, '#b69cff'], [200, 124, 24, '#ff9bd6'], [284, 84, 17, '#8affc8'], [346, 56, 12, '#7ef0ff']].map(([x, h, w, c]) => `<path d="M${x - w} 170L${f1(x - w * .6)} ${f1(170 - h * .6)}L${x} ${170 - h}L${f1(x + w * .6)} ${f1(170 - h * .6)}L${x + w} 170z" fill="${c}" opacity=".92"/>`).join('')}<path d="M0 0H64Q38 70 52 170H0zM400 0H336Q362 70 348 170H400z" fill="#070418"/>`,
  // 4 Frost Ridge: snowy hills and frosted pines
  () => `<path d="M0 170V150Q100 134 200 150T400 148V170z" fill="#eef6ff"/>${[[30, 1], [96, .7], [170, 1.2], [250, .8], [318, 1.1], [376, .75]].map(([x, s]) => pine(x, 160, s, '#4f78ad') + pine(x, f1(160 - 18.4 * s), s * .6, '#fff')).join('')}`,
  // 5 Storm Gate: clouds, lightning and a glowing stone gate
  () => `<ellipse cx="80" cy="24" rx="80" ry="24" fill="#1a1f3a"/><ellipse cx="190" cy="14" rx="90" ry="22" fill="#222850"/><ellipse cx="320" cy="26" rx="84" ry="24" fill="#1a1f3a"/><path class="bolt" d="M300 30l-18 44h14l-12 38 32-52h-16l14-30z" fill="#fff3a8"/><path d="M166 170V110Q200 80 234 110V170z" fill="#ffd56b" opacity=".18"/><path d="M146 170V106h20V170zM234 170V106h20V170z" fill="#0b0e1f"/><path d="M140 108Q200 36 260 108H240Q200 66 160 108z" fill="#0b0e1f"/>`,
  // 6 Summit of 95: glowing peak, snow cap, flag and aurora
  (c, u) => `<circle cx="200" cy="44" r="96" fill="url(#r${u})"/><path d="M0 52Q100 8 200 40T400 28V0H0z" fill="#5be3c1" opacity=".16"/><path d="M100 170L200 30L300 170z" fill="${c[1]}"/><path d="M200 30L226 80L208 72L200 86L190 72L174 80z" fill="#fff"/><path d="M200 30V6" stroke="#fff" stroke-width="2"/><path d="M200 6l24 8-24 8z" fill="#ffc971"/>`
];

// [sky top, sky bottom, sun/moon x, y, colour, three ridge colours, particle kind]
const SC = [
  ['#1d1b4f', '#f4a261', 300, 64, '#ffe9a8', ['#4a3a82', '#2e2459', '#150f31'], 'star'],
  ['#1a1038', '#ff6b4a', 92, 58, '#ffd1a1', ['#5a2f5e', '#3a1c48', '#1a0c28'], 'ember'],
  ['#082a2c', '#2f8f7a', 320, 48, '#e6fff5', ['#14504f', '#0c3a3a', '#071f22'], 'fly'],
  ['#0d0a2a', '#6a45e0', 200, 60, '#d6c8ff', ['#2d2370', '#1d1650', '#0e0a2b'], 'glint'],
  ['#12305a', '#bfe0ff', 86, 52, '#ffffff', ['#7da0cf', '#557aa8', '#34527f'], 'snow'],
  ['#080b18', '#434a78', 316, 44, '#9aa3d9', ['#242a4a', '#171b33', '#0a0d1a'], 'rain'],
  ['#150f3d', '#ffb36b', 318, 66, '#fff3c4', ['#5a3f87', '#3a2766', '#1c1238'], 'star']
];

function build(i, id) {
  const [a, b, bx, by, bc, rc, fx] = SC[i], u = id + i;
  return `<svg class="sc" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="g${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="r${u}"><stop stop-color="#ffd56b" stop-opacity=".7"/><stop offset="1" stop-color="#ffd56b" stop-opacity="0"/></radialGradient></defs><rect width="400" height="170" fill="url(#g${u})"/>${FX[fx]()}<circle cx="${bx}" cy="${by}" r="34" fill="${bc}" opacity=".16"/><circle cx="${bx}" cy="${by}" r="15" fill="${bc}"/><path d="${wave(i + 1, 104, 46, .9)}" fill="${rc[0]}"/><path d="${wave(i + 3, 128, 30, 1.3)}" fill="${rc[1]}"/><path d="${wave(i + 5, 152, 14, 2)}" fill="${rc[2]}"/>${PROPS[i](rc, u)}</svg>`;
}
const memo = {};
// id keeps gradient ids unique when the same scene is on screen twice (banner 'b', modal 'm')
export const scene = (i, id = 'x') => memo[id + i] ??= build(i, id);
