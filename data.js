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
  "Hold to complete|Hold a quest for half a second until the bar fills. A tap is not enough.",
  "Time budget|Maths/Science ~3 hours, SST ~1.5 hours, English ~1 hour.",
  "10-minute night recap|Review today, then peek at tomorrow’s plan."
];

export const faqs = [
  ["What is a buffer day?", "Days 7, 14, 21 and 28 have no new chapters. They are rest days — no ticking, no counting. Use them to revise or catch up."],
  ["What happens on Days 41–45?", "Hindi final revision. These five days cover 25% → 100% of the Hindi syllabus and a complete revision."],
  ["Which chapters are not in the daily plan?", "The Age of Industrialisation (History) and Consumer Rights (Economics) are in the Chapter Vault but not scheduled in the daily slots. Study and tick them from the vault."],
  ["How do I complete a quest?", "Hold the quest for about half a second until the bar fills. A quick tap does not complete it."],
  ["How do levels work?", "Every 10 chapters completed raises your level, from Beginner to Conqueror."]
];

export const levels = L("Beginner|Learner|Achiever|Scholar|Expert|Master|Champion|Legend|Conqueror");

export const badgesData = [
  // Core
  { id:'first', icon:'🌱', name:'First Step', desc:'Complete your first chapter' },
  { id:'math_master', icon:'🧮', name:'Math Wizard', desc:'Complete all Maths chapters' },
  { id:'sci_master', icon:'🔬', name:'Mad Scientist', desc:'Complete all Science chapters' },
  { id:'streak_7', icon:'🔥', name:'On Fire', desc:'Maintain a 7-day streak' },
  { id:'streak_30', icon:'⚡', name:'Unstoppable', desc:'Maintain a 30-day streak' },
  { id:'finish_45', icon:'👑', name:'The Conqueror', desc:'Complete the entire plan' },
  // Streak replacers (were notes relics)
  { id:'streak_2', icon:'🕯️', name:'First Flame', desc:'Maintain a 2-day streak' },
  { id:'streak_5', icon:'🔥', name:'Kindling', desc:'Maintain a 5-day streak' },
  { id:'streak_10', icon:'🔥', name:'Blazing', desc:'Maintain a 10-day streak' },
  { id:'streak_20', icon:'🌋', name:'Inferno', desc:'Maintain a 20-day streak' },
  // Focus
  { id:'focus1', icon:'⏱️', name:'First Spark', desc:'Finish 1 focus session' },
  { id:'focus5', icon:'⏳', name:'Deep Diver', desc:'Finish 5 focus sessions' },
  { id:'focus10', icon:'🧘', name:'Focused Ten', desc:'Finish 10 focus sessions' },
  { id:'focus15', icon:'🔥', name:'Deep Work', desc:'Finish 15 focus sessions' },
  { id:'focus20', icon:'🏛️', name:'Mind Palace', desc:'Finish 20 focus sessions' },
  { id:'focus30', icon:'🧙', name:'Zen Master', desc:'Finish 30 focus sessions' },
  // Streak extra
  { id:'streak_3', icon:'🌟', name:'Spark', desc:'Maintain a 3-day streak' },
  { id:'streak_14', icon:'🏹', name:'Fortnight', desc:'Maintain a 14-day streak' },
  { id:'streak_21', icon:'🎯', name:'Three Weeks', desc:'Maintain a 21-day streak' },
  { id:'streak_45', icon:'💎', name:'Unbroken', desc:'Maintain a 45-day streak' },
  // Subject
  { id:'sst_master', icon:'📚', name:'Historian', desc:'Complete all Social Science chapters' },
  { id:'eng_master', icon:'📖', name:'Bookworm', desc:'Complete all English chapters' },
  { id:'math_half', icon:'🧠', name:'Halfway Helix', desc:'7 Maths chapters done' },
  { id:'sci_half', icon:'⚗️', name:'Lab Rat', desc:'7 Science chapters done' },
  // Lantern
  { id:'lantern_7', icon:'🏮', name:'Week of Light', desc:'Claim 7 daily lanterns' },
  { id:'lantern_30', icon:'🎆', name:'Star Collector', desc:'Claim 30 daily lanterns' },
  // Chapters
  { id:'ch20', icon:'🥉', name:'Quarter Way', desc:'20 chapters completed' },
  { id:'ch40', icon:'🥈', name:'Halfway', desc:'40 chapters completed' },
  { id:'ch60', icon:'🥇', name:'Almost There', desc:'60 chapters completed' },
  // Days
  { id:'day10', icon:'📅', name:'First Ten', desc:'10 days cleared' },
  { id:'day20', icon:'📆', name:'Double Ten', desc:'20 days cleared' },
  { id:'day30', icon:'🗓️', name:'Thirty Strong', desc:'30 days cleared' },
  { id:'day40', icon:'🏁', name:'Final Stretch', desc:'40 days cleared' },
  // Time
  { id:'early_bird', icon:'🌅', name:'Dawn Patrol', desc:'Complete a quest before 7 AM' },
  { id:'night_owl', icon:'🦉', name:'Midnight Scholar', desc:'Complete a quest after 11 PM' },
  { id:'weekend_warrior', icon:'🏋️', name:'Weekend Warrior', desc:'Tick a quest on Saturday and Sunday' },
  // Level
  { id:'level_5', icon:'🎓', name:'Expert', desc:'Reach level 5' },
  { id:'all_subjects', icon:'🌟', name:'Polymath', desc:'One chapter in every subject' }
];
