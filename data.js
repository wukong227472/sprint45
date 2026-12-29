// Sprint45 · Made by Wukong · Open-source edition (no backend)
// All data lives in the browser. Wukong 2026.

const L = s => s.split('|');

export const subjects = {
  "Maths": L("Real Numbers|Polynomials|Pair of Linear Equations|Quadratic Equations|Arithmetic Progressions|Triangles|Coordinate Geometry|Introduction to Trigonometry|Some Applications of Trigonometry|Circles|Areas Related to Circles|Surface Areas and Volumes|Statistics|Probability"),
  "Science": L("Chemical Reactions and Equations|Acids, Bases and Salts|Metals and Non-Metals|Carbon and Its Compounds|Life Processes|Control and Coordination|How do Organisms Reproduce|Heredity|Light|Human Eye and Colourful World|Electricity|Magnetic Effect of Electric Current|Our Environment"),
  "Social Science": L("Rise of Nationalism in Europe|Nationalism in India|The Making of a Global World|The Age of Industrialisation|Print Culture|Resources and Development|Forest and Wildlife|Water Resources|Agriculture|Minerals and Energy|Manufacturing Industries|Lifelines of National Economy|Power-Sharing|Federalism|Gender, Religion and Caste|Political Parties|Outcomes of Democracy|Development|Sectors of Indian Economy|Money and Credit|Globalisation|Consumer Rights"),
  "English: First Flight": L("A Letter to God|Dust of Snow|Fire and Ice|Nelson Mandela|A Tiger in the Zoo|His First Flight|Black Aeroplane|How to Tell Wild Animals|The Ball Poem|From the Diary of Anne Frank|Amanda!|A Baker from Goa|Coorg|Tea from Assam|The Trees|Mijbil the Otter|Fog|Madam Rides the Bus|The Tale of Custard the Dragon|For Anne Gregory|The Sermon at Benares|The Proposal"),
  "English: Footprints Without Feet": L("A Triumph of Surgery|The Thief’s Story|The Midnight Visitor|A Question of Trust|Footprints Without Feet|The Making of a Scientist|The Necklace|Bholi|The Book That Saved the Earth")
};

export const days = [
  { n:1, q1:"The Rise Of Nationalism In Europe", q2:"A Letter To God + Nelson Mandela" },
  { n:2, q1:"Nationalism In India – 1", q2:"His First Flight + Black Aeroplane" },
  { n:3, q1:"Nationalism In India – 2", q2:"From The Diary Of Anne Frank + A Baker From Goa" },
  { n:4, q1:"The Making Of A Global World", q2:"Coorg + Tea from Assam" },
  { n:5, q1:"Print Culture And The Modern World", q2:"Mijbil The Otter + Madam Rides The Bus" },
  { n:6, q1:"Our Environment", q2:"The Sermon At Benares + The Proposal" },
  { n:7, q1:"", q2:"", note:"Buffer day — rest and revise." },
  { n:8, q1:"Chemical Reactions & Equations", q2:"Real Numbers + Polynomials" },
  { n:9, q1:"Acids, Bases & Salts", q2:"Pair Of Linear Equations In Two Variables + Quadratic Equations" },
  { n:10, q1:"Metals And Non Metals – 1", q2:"Probability + Statistics" },
  { n:11, q1:"Metals And Non Metals – 2", q2:"Coordinate Geometry + Arithmetic Progressions" },
  { n:12, q1:"Carbon And Its Compounds – 1", q2:"Circles + Areas Related To Circles" },
  { n:13, q1:"Carbon And Its Compounds – 2", q2:"Surface Areas & Volumes" },
  { n:14, q1:"", q2:"", note:"Buffer day — rest and revise." },
  { n:15, q1:"Light – Reflection & Refraction – 1", q2:"Life Processes – 1" },
  { n:16, q1:"Light – Reflection & Refraction – 2", q2:"Life Processes – 2" },
  { n:17, q1:"Human Eye And Colourful World", q2:"Control And Coordination" },
  { n:18, q1:"Electricity – 1", q2:"How Do Organisms Reproduce – 1" },
  { n:19, q1:"Electricity – 2", q2:"How Do Organisms Reproduce – 2" },
  { n:20, q1:"Magnetic Effect Of Electric Current", q2:"Heredity" },
  { n:21, q1:"", q2:"", note:"Buffer day — rest and revise." },
  { n:22, q1:"Power Sharing", q2:"Development" },
  { n:23, q1:"Federalism", q2:"Sectors Of The Indian Economy" },
  { n:24, q1:"Gender, Religion And Caste", q2:"Money And Credit" },
  { n:25, q1:"Political Parties", q2:"Globalisation And The Indian Economy" },
  { n:26, q1:"Outcomes Of Democracy", q2:"Triangles – 1" },
  { n:27, q1:"Triangles – 2", q2:"Triangles – 3" },
  { n:28, q1:"", q2:"", note:"Buffer day — rest and revise." },
  { n:29, q1:"Resources And Development", q2:"Dust Of Snow + Fire And Ice" },
  { n:30, q1:"Forest And Wildlife Resources", q2:"A Tiger In The Zoo + How To Tell Wild Animals" },
  { n:31, q1:"Water Resources", q2:"The Ball Poem + Amanda" },
  { n:32, q1:"Agriculture", q2:"The Trees + Fog" },
  { n:33, q1:"Minerals And Energy Resources", q2:"The Tale Of Custard The Dragon" },
  { n:34, q1:"Manufacturing Industries", q2:"For Anne Gregory" },
  { n:35, q1:"Lifelines Of National Economy", q2:"", note:"Slot 2 is a rest slot." },
  { n:36, q1:"Introduction To Trigonometry – 1", q2:"A Triumph Of Surgery + The Thief’s Story" },
  { n:37, q1:"Introduction To Trigonometry – 2", q2:"The Midnight Visitor + A Question Of Trust" },
  { n:38, q1:"Introduction To Trigonometry – 3", q2:"Footprints Without Feet + The Making Of A Scientist" },
  { n:39, q1:"Some Applications Of Trigonometry – 1", q2:"The Necklace + Bholi" },
  { n:40, q1:"Some Applications Of Trigonometry – 2", q2:"The Book That Saved The Earth" },
  { n:41, q1:"Hindi 25% Syllabus", q2:"" },
  { n:42, q1:"Hindi 50% Syllabus", q2:"" },
  { n:43, q1:"Hindi 75% Syllabus", q2:"" },
  { n:44, q1:"Hindi 100% Syllabus", q2:"" },
  { n:45, q1:"Hindi Complete Revision", q2:"" }
];

export const weeks = [
  { from:1, to:7, t:"History & First Flight prose", g:"History 1–5, First Flight prose, Our Environment. Buffer day 7." },
  { from:8, to:14, t:"Chemistry & Maths", g:"Chemistry 1–4, Maths from Real Numbers to Surface Areas. Buffer day 14." },
  { from:15, to:21, t:"Physics & Biology", g:"Physics 1–5, Biology 1–4. Buffer day 21." },
  { from:22, to:28, t:"Civics, Economics & Triangles", g:"Civics 1–5, Economics 1–4, Triangles 1–3. Buffer day 28." },
  { from:29, to:35, t:"Geography & Poems", g:"Geography 1–7, First Flight poems. Day 35 slot 2 is rest." },
  { from:36, to:40, t:"Trigonometry & Footprints", g:"Applications of Trigonometry, Footprints Without Feet 1–9." },
  { from:41, to:45, t:"Hindi final revision", g:"Hindi 25% → 100% and complete revision." }
];

export const phases = [
  { t:"Foundation", from:1, to:14, d:"History, First Flight prose, Chemistry and core Maths. Buffer days at 7 and 14." },
  { t:"Build", from:15, to:35, d:"Physics, Biology, Civics, Economics, Geography, Triangles and Poems. Buffer days at 21 and 28." },
  { t:"Close", from:36, to:45, d:"Trigonometry, Footprints Without Feet, then Hindi final revision." }
];

export const rules = [
  "Two slots a day|Finish both slots with same-day NCERT practice.",
  "Buffer days|Days 7, 14, 21 and 28 are rest days. No new chapters — revise or clear backlog.",
  "Hold to complete|Hold a quest or chapter for half a second until the bar fills. A tap is not enough.",
  "Time budget|Maths/Science ~3 hours, SST ~1.5 hours, English ~1 hour.",
  "10-minute night recap|Review today, then peek at tomorrow’s plan."
];

export const faqs = [
  ["What is a buffer day?", "Days 7, 14, 21 and 28 have no new chapters. They are rest days — no ticking, no counting. Use them to revise or catch up."],
  ["What happens on Days 41–45?", "Hindi final revision. These five days cover 25% → 100% of the Hindi syllabus and a complete revision."],
  ["Which chapters are not in the daily plan?", "The Age of Industrialisation (History) and Consumer Rights (Economics) are in the Chapter Vault but not scheduled in the daily slots. Study and tick them from the vault."],
  ["How do I complete a quest or chapter?", "Hold it for about half a second until the bar fills. A quick tap does nothing."],
  ["How do levels work?", "Every 10 chapters completed raises your level, from Beginner to Conqueror."]
];

export const levels = L("Beginner|Learner|Achiever|Scholar|Expert|Master|Champion|Legend|Conqueror");

// 100 relics. Made by Wukong.
export const badgesData = [
  // CHAPTERS (10)
  { id:'first',           cat:'Chapters', icon:'🌱', name:'First Step',     desc:'Complete your first chapter' },
  { id:'ch10',            cat:'Chapters', icon:'🌿', name:'Sprout',         desc:'10 chapters completed' },
  { id:'ch20',            cat:'Chapters', icon:'🥉', name:'Quarter Way',    desc:'20 chapters completed' },
  { id:'ch30',            cat:'Chapters', icon:'🌸', name:'Bloom',          desc:'30 chapters completed' },
  { id:'ch40',            cat:'Chapters', icon:'🥈', name:'Halfway',        desc:'40 chapters completed' },
  { id:'ch50',            cat:'Chapters', icon:'🌟', name:'Second Wind',    desc:'50 chapters completed' },
  { id:'ch60',            cat:'Chapters', icon:'🥇', name:'Almost There',   desc:'60 chapters completed' },
  { id:'ch70',            cat:'Chapters', icon:'💎', name:'Final Stretch',  desc:'70 chapters completed' },
  { id:'ch80',            cat:'Chapters', icon:'👑', name:'The Conqueror',  desc:'All 80 chapters done' },
  { id:'math_complete',   cat:'Chapters', icon:'🧮', name:'Math Wizard',    desc:'All 14 Maths chapters' },
  // SUBJECTS (4)
  { id:'sci_complete',    cat:'Subjects', icon:'🔬', name:'Mad Scientist',  desc:'All 13 Science chapters' },
  { id:'sst_complete',    cat:'Subjects', icon:'📚', name:'Historian',      desc:'All 22 Social Science chapters' },
  { id:'english_complete',cat:'Subjects', icon:'📖', name:'Bookworm',       desc:'All 31 English chapters' },
  { id:'all_subjects',    cat:'Subjects', icon:'🌈', name:'Polymath',       desc:'One chapter in every subject' },
  // REALMS (8)
  { id:'realm0',          cat:'Realms',   icon:'🏕️', name:'Base Camp Keeper',    desc:'Clear every day in Base Camp' },
  { id:'realm1',          cat:'Realms',   icon:'🌉', name:'Ember Bridge Keeper', desc:'Clear every day in Ember Bridge' },
  { id:'realm2',          cat:'Realms',   icon:'🌲', name:'Whisper Forest Keeper', desc:'Clear every day in Whisper Forest' },
  { id:'realm3',          cat:'Realms',   icon:'💎', name:'Prism Caves Keeper',  desc:'Clear every day in Prism Caves' },
  { id:'realm4',          cat:'Realms',   icon:'❄️', name:'Frost Ridge Keeper',  desc:'Clear every day in Frost Ridge' },
  { id:'realm5',          cat:'Realms',   icon:'⛈️', name:'Storm Gate Keeper',   desc:'Clear every day in Storm Gate' },
  { id:'realm6',          cat:'Realms',   icon:'🏔️', name:'Summit Keeper',       desc:'Clear every day on the Summit' },
  { id:'all_realms',      cat:'Realms',   icon:'🌍', name:'Master of Realms',    desc:'Clear all 7 realms' },
  // STREAK (14)
  { id:'streak1',         cat:'Streak',   icon:'🕯️', name:'First Spark',   desc:'1-day streak' },
  { id:'streak2',         cat:'Streak',   icon:'🔥', name:'First Flame',   desc:'2-day streak' },
  { id:'streak3',         cat:'Streak',   icon:'🌟', name:'Spark',         desc:'3-day streak' },
  { id:'streak5',         cat:'Streak',   icon:'🔥', name:'Kindling',      desc:'5-day streak' },
  { id:'streak7',         cat:'Streak',   icon:'🔥', name:'On Fire',       desc:'7-day streak' },
  { id:'streak10',        cat:'Streak',   icon:'🔥', name:'Blazing',       desc:'10-day streak' },
  { id:'streak14',        cat:'Streak',   icon:'🏹', name:'Fortnight',     desc:'14-day streak' },
  { id:'streak20',        cat:'Streak',   icon:'🌋', name:'Inferno',       desc:'20-day streak' },
  { id:'streak21',        cat:'Streak',   icon:'🎯', name:'Three Weeks',   desc:'21-day streak' },
  { id:'streak30',        cat:'Streak',   icon:'⚡', name:'Unstoppable',   desc:'30-day streak' },
  { id:'streak40',        cat:'Streak',   icon:'💫', name:'Relentless',    desc:'40-day streak' },
  { id:'streak45',        cat:'Streak',   icon:'💎', name:'Unbroken',      desc:'45-day streak' },
  { id:'freeze_used',     cat:'Streak',   icon:'❄️', name:'Ice Saver',     desc:'Used a streak freeze' },
  { id:'freeze_max',      cat:'Streak',   icon:'🧊', name:'Full Freezer',  desc:'Held 3 freezes at once' },
  // DAYS (10)
  { id:'day1',            cat:'Days',     icon:'🌅', name:'Day One',       desc:'Day 1 cleared' },
  { id:'day5',            cat:'Days',     icon:'🌄', name:'First Five',    desc:'5 days cleared' },
  { id:'day10',           cat:'Days',     icon:'📅', name:'First Ten',     desc:'10 days cleared' },
  { id:'day15',           cat:'Days',     icon:'📆', name:'Fifteen',       desc:'15 days cleared' },
  { id:'day20',           cat:'Days',     icon:'🗓️', name:'Double Ten',    desc:'20 days cleared' },
  { id:'day25',           cat:'Days',     icon:'🗓️', name:'Quarter',       desc:'25 days cleared' },
  { id:'day30',           cat:'Days',     icon:'🗓️', name:'Thirty Strong', desc:'30 days cleared' },
  { id:'day35',           cat:'Days',     icon:'🗓️', name:'Last Lap',      desc:'35 days cleared' },
  { id:'day40',           cat:'Days',     icon:'🏁', name:'Final Stretch', desc:'40 days cleared' },
  { id:'day41',           cat:'Days',     icon:'🏆', name:'The Summit',    desc:'All 41 active days cleared' },
  // FOCUS (10)
  { id:'focus1',          cat:'Focus',    icon:'⏱️', name:'First Spark',   desc:'1 focus session' },
  { id:'focus5',          cat:'Focus',    icon:'⏳', name:'Deep Diver',    desc:'5 focus sessions' },
  { id:'focus10',         cat:'Focus',    icon:'🧘', name:'Focused Ten',   desc:'10 focus sessions' },
  { id:'focus15',         cat:'Focus',    icon:'🔥', name:'Deep Work',     desc:'15 focus sessions' },
  { id:'focus20',         cat:'Focus',    icon:'🏛️', name:'Mind Palace',   desc:'20 focus sessions' },
  { id:'focus30',         cat:'Focus',    icon:'🧙', name:'Zen Master',    desc:'30 focus sessions' },
  { id:'focus50',         cat:'Focus',    icon:'🧙‍♂️', name:'Focus Legend',  desc:'50 focus sessions' },
  { id:'focus60min',      cat:'Focus',    icon:'⏰', name:'One Hour',      desc:'60 focus minutes total' },
  { id:'focus300min',     cat:'Focus',    icon:'🕰️', name:'Five Hours',    desc:'300 focus minutes total' },
  { id:'focus600min',     cat:'Focus',    icon:'⌛', name:'Ten Hours',     desc:'600 focus minutes total' },
  // TIME (8)
  { id:'t_before6am',     cat:'Time',     icon:'🌃', name:'Dawn Patrol',   desc:'Complete a quest before 6 AM' },
  { id:'t_dawn',          cat:'Time',     icon:'🌅', name:'Sunrise',       desc:'Complete a quest 6–7 AM' },
  { id:'t_morning',       cat:'Time',     icon:'☀️', name:'Morning Mind',  desc:'Complete a quest 7–9 AM' },
  { id:'t_noon',          cat:'Time',     icon:'🌞', name:'Noon Study',    desc:'Complete a quest 11 AM – 1 PM' },
  { id:'t_afternoon',     cat:'Time',     icon:'🌤️', name:'Afternoon',     desc:'Complete a quest 2–5 PM' },
  { id:'t_evening',       cat:'Time',     icon:'🌆', name:'Evening Grind', desc:'Complete a quest 6–9 PM' },
  { id:'t_night',         cat:'Time',     icon:'🌙', name:'Night Rider',   desc:'Complete a quest 9–11 PM' },
  { id:'t_midnight',      cat:'Time',     icon:'🦉', name:'Midnight Scholar', desc:'Complete a quest after 11 PM' },
  // WEEKDAYS (8)
  { id:'d_sun',           cat:'Days',     icon:'☀️', name:'Sunday',        desc:'Complete a quest on Sunday' },
  { id:'d_mon',           cat:'Days',     icon:'🌙', name:'Monday',        desc:'Complete a quest on Monday' },
  { id:'d_tue',           cat:'Days',     icon:'🔥', name:'Tuesday',       desc:'Complete a quest on Tuesday' },
  { id:'d_wed',           cat:'Days',     icon:'☿️', name:'Wednesday',     desc:'Complete a quest on Wednesday' },
  { id:'d_thu',           cat:'Days',     icon:'⚡', name:'Thursday',      desc:'Complete a quest on Thursday' },
  { id:'d_fri',           cat:'Days',     icon:'🌟', name:'Friday',        desc:'Complete a quest on Friday' },
  { id:'d_sat',           cat:'Days',     icon:'🎉', name:'Saturday',      desc:'Complete a quest on Saturday' },
  { id:'weekend',         cat:'Days',     icon:'🏋️', name:'Weekend Warrior', desc:'Both Saturday and Sunday' },
  // LEVELS (8)
  { id:'level2',          cat:'Levels',   icon:'🥈', name:'Learner',       desc:'Reach level 2' },
  { id:'level3',          cat:'Levels',   icon:'🥉', name:'Achiever',      desc:'Reach level 3' },
  { id:'level4',          cat:'Levels',   icon:'⭐', name:'Scholar',       desc:'Reach level 4' },
  { id:'level5',          cat:'Levels',   icon:'🎓', name:'Expert',        desc:'Reach level 5' },
  { id:'level6',          cat:'Levels',   icon:'🌟', name:'Master',        desc:'Reach level 6' },
  { id:'level7',          cat:'Levels',   icon:'🏆', name:'Champion',      desc:'Reach level 7' },
  { id:'level8',          cat:'Levels',   icon:'💎', name:'Legend',        desc:'Reach level 8' },
  { id:'level9',          cat:'Levels',   icon:'👑', name:'Conqueror',     desc:'Reach level 9 (max)' },
  // LANTERN (5)
  { id:'lantern1',        cat:'Lantern',  icon:'🏮', name:'First Light',   desc:'Claim your first lantern' },
  { id:'lantern7',        cat:'Lantern',  icon:'🏮', name:'Week of Light', desc:'Claim 7 daily lanterns' },
  { id:'lantern14',       cat:'Lantern',  icon:'🏮', name:'Fortnight Light', desc:'Claim 14 daily lanterns' },
  { id:'lantern30',       cat:'Lantern',  icon:'🎆', name:'Star Collector', desc:'Claim 30 daily lanterns' },
  { id:'lantern45',       cat:'Lantern',  icon:'🎆', name:'Lightbringer',  desc:'Claim 45 daily lanterns' },
  // COMBOS (5)
  { id:'combo1',          cat:'Combos',   icon:'⚡', name:'Combo Starter', desc:'First combo earned' },
  { id:'combo5',          cat:'Combos',   icon:'🔗', name:'Chain',         desc:'5 combos earned' },
  { id:'combo10',         cat:'Combos',   icon:'🎯', name:'Combo Builder', desc:'10 combos earned' },
  { id:'combo20',         cat:'Combos',   icon:'💥', name:'Combo Master',  desc:'20 combos earned' },
  { id:'combo50',         cat:'Combos',   icon:'🚀', name:'Combo Legend',  desc:'50 combos earned' },
  // SPECIAL (18)
  { id:'first_quest',     cat:'Special',  icon:'🎯', name:'First Quest',   desc:'Tick your first quest' },
  { id:'first_focus',     cat:'Special',  icon:'🔥', name:'First Focus',   desc:'Complete your first focus session' },
  { id:'story_done',      cat:'Special',  icon:'📖', name:'Lorekeeper',    desc:'Finish the story intro' },
  { id:'reset_once',      cat:'Special',  icon:'♻️', name:'Fresh Start',   desc:'Reset your progress once' },
  { id:'exported',        cat:'Special',  icon:'📤', name:'Exporter',      desc:'Export your progress' },
  { id:'imported',        cat:'Special',  icon:'📥', name:'Importer',      desc:'Import progress from backup' },
  { id:'buffer_view',     cat:'Special',  icon:'☕', name:'Rest Wisely',   desc:'Open a buffer day' },
  { id:'luma_10',         cat:'Special',  icon:'✨', name:'Luma’s Friend',  desc:'Tap Luma 10 times' },
  { id:'perfect_day',     cat:'Special',  icon:'💯', name:'Perfect Day',   desc:'Both quests + focus + lantern in one day' },
  { id:'full_week',       cat:'Special',  icon:'📆', name:'Full Week',     desc:'Tick a quest on all 7 weekdays' },
  { id:'chapter_hold',    cat:'Special',  icon:'✋', name:'Commitment',    desc:'Hold to complete a chapter' },
  { id:'quest_hold',      cat:'Special',  icon:'👊', name:'Firm Hand',     desc:'Hold to complete a quest' },
  { id:'first_day',       cat:'Special',  icon:'✨', name:'Day Clearer',   desc:'Clear your first full day' },
  { id:'first_realm',     cat:'Special',  icon:'🏕️', name:'Realm Opener',  desc:'Clear your first realm' },
  { id:'realm_3',         cat:'Special',  icon:'🌲', name:'Three Realms',  desc:'Clear 3 realms' },
  { id:'realm_5',         cat:'Special',  icon:'❄️', name:'Five Realms',   desc:'Clear 5 realms' },
  { id:'realm_7',         cat:'Special',  icon:'🏔️', name:'Seven Realms',  desc:'Clear all 7 realms' },
  { id:'wukong',          cat:'Special',  icon:'🐒', name:'Wukong',        desc:'Complete the whole climb' }
];
