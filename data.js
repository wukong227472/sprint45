const L = s => s.split('|');

export const subjects = {
  "Maths": L("Real Numbers|Polynomials|Pair of Linear Equations|Quadratic Equations|Arithmetic Progressions|Triangles|Coordinate Geometry|Introduction to Trigonometry|Some Applications of Trigonometry|Circles|Areas Related to Circles|Surface Areas and Volumes|Statistics|Probability"),
  "Science": L("Chemical Reactions and Equations|Acids, Bases and Salts|Metals and Non-Metals|Carbon and Its Compounds|Life Processes|Control and Coordination|How do Organisms Reproduce|Heredity|Light|Human Eye and Colourful World|Electricity|Magnetic Effect of Electric Current|Our Environment"),
  "Social Science": L("Rise of Nationalism in Europe|Nationalism in India|The Making of a Global World|The Age of Industrialisation|Print Culture|Resources and Development|Forest and Wildlife|Water Resources|Agriculture|Minerals and Energy|Manufacturing Industries|Lifelines of National Economy|Power-Sharing|Federalism|Gender, Religion and Caste|Political Parties|Outcomes of Democracy|Development|Sectors of Indian Economy|Money and Credit|Globalisation|Consumer Rights"),
  "English: First Flight": L("A Letter to God|Dust of Snow|Fire and Ice|Nelson Mandela|A Tiger in the Zoo|His First Flight|Black Aeroplane|How to Tell Wild Animals|The Ball Poem|From the Diary of Anne Frank|Amanda!|A Baker from Goa|Coorg|Tea from Assam|The Trees|Mijbil the Otter|Fog|Madam Rides the Bus|The Tale of Custard the Dragon|For Anne Gregory|The Sermon at Benares|The Proposal"),
  "English: Footprints Without Feet": L("A Triumph of Surgery|The Thief’s Story|The Midnight Visitor|A Question of Trust|Footprints Without Feet|The Making of a Scientist|The Necklace|Bholi|The Book That Saved the Earth")
};

export const days = [
  "Maths: Real Numbers|History: Rise of Nationalism in Europe, Part 1|A Letter to God|Real Numbers NCERT 100% + 10 extra Q",
  "Science: Chemical Reactions and Equations|History: Nationalism in Europe, Part 2|Dust of Snow + Fire and Ice|NCERT Q + balance 15 equations",
  "Maths: Polynomials|History: Nationalism in India, Part 1|Nelson Mandela|Polynomials NCERT 100% + 10 extra Q",
  "Science: Acids, Bases and Salts|History: Nationalism in India, Part 2|A Tiger in the Zoo|NCERT Q + pH and salts notes",
  "Maths: Pair of Linear Equations, Part 1|History: The Making of a Global World|His First Flight|First half of NCERT done",
  "Science: Metals and Non-Metals|History: The Age of Industrialisation|Black Aeroplane|NCERT Q + reactivity series",
  "Maths: Pair of Linear Equations, Part 2|History: Print Culture and the Modern World|How to Tell Wild Animals + The Ball Poem|NCERT 100% + 10 extra Q. History 5/5 done",
  "Science: Carbon and Its Compounds, Part 1|Geography: Resources and Development|From the Diary of Anne Frank|Carbon Part 1 notes + NCERT Q",
  "Maths: Quadratic Equations, Part 1|Geography: Forest and Wildlife Resources|Amanda!|Factorisation + formula method questions",
  "Science: Carbon and Its Compounds, Part 2|Geography: Water Resources|A Baker from Goa + Coorg|Carbon NCERT done. Chemistry 4/4",
  "Maths: Quadratic Equations, Part 2|Geography: Agriculture, Part 1|Tea from Assam + The Trees|Quadratic NCERT 100% + 10 extra Q",
  "Science: Life Processes, Part 1|Geography: Agriculture, Part 2|Mijbil the Otter|Nutrition + respiration diagrams",
  "Maths: Arithmetic Progressions|Geography: Minerals and Energy Resources|Fog + Madam Rides the Bus|AP NCERT 100% + 10 extra Q",
  "Science: Life Processes, Part 2|Geography: Manufacturing Industries|The Tale of Custard the Dragon + For Anne Gregory|Life Processes done + 20 min Chemistry quick check",
  "Maths: Triangles, Part 1|Geography: Lifelines of National Economy|The Sermon at Benares|Similarity basics. Geography 7/7 done",
  "Science: Control and Coordination|Civics: Power-Sharing|The Proposal|Diagrams + NCERT Q. First Flight 22/22 done",
  "Maths: Triangles, Part 2|Civics: Federalism|A Triumph of Surgery|Triangles NCERT 100% + 10 extra Q",
  "Science: How do Organisms Reproduce|Civics: Gender, Religion and Caste|The Thief’s Story|Reproduction diagrams + NCERT Q",
  "Maths: Coordinate Geometry|Civics: Political Parties|The Midnight Visitor|NCERT 100% + 10 extra Q",
  "Science: Heredity|Civics: Outcomes of Democracy|A Question of Trust|Biology 4/4 and Civics 5/5 done",
  "Maths: Introduction to Trigonometry, Part 1|Economics: Development|Footprints Without Feet|Ratios + values table",
  "Science: Light, Part 1 (reflection, mirrors)|Economics: Sectors of the Indian Economy|The Making of a Scientist|Ray diagrams + mirror formula",
  "Maths: Introduction to Trigonometry, Part 2 (identities)|Economics: Money and Credit|The Necklace|Trigonometry NCERT 100% + 10 extra Q",
  "Science: Light, Part 2 (refraction, lenses)|Economics: Globalisation and the Indian Economy|Bholi|10 lens and mirror numericals",
  "Maths: Some Applications of Trigonometry|Economics: Consumer Rights|The Book That Saved the Earth|NCERT 100%. SST 22/22 and English 31/31 done",
  "Science: Human Eye and Colourful World|SST revision: History Ch 1–3 + timeline|First Flight prose recap 1|NCERT Q + 5 important answers per subject",
  "Maths: Circles|SST revision: History Ch 4–5 + Geography Ch 1–3|First Flight prose recap 2|Circles NCERT 100% + 10 extra Q",
  "Science: Electricity, Part 1|SST revision: Geography Ch 4–7 + maps|First Flight prose recap 3|Current, resistance and Ohm’s law numericals",
  "Maths: Areas Related to Circles|Civics recap: all 5 chapters|First Flight poems recap (theme + devices)|NCERT 100% + 10 extra Q. Month check: 75/80 done",
  "Science: Electricity, Part 2 + numericals|Economics recap: all 5 chapters|Footprints recap 1|Electricity NCERT done. Science 11/13",
  "Maths: Surface Areas and Volumes, Part 1|Test 1: History + Geography, then correct|Footprints recap 2|SA&V Part 1 questions. Note test mistakes",
  "Science: Magnetic Effect of Electric Current|Test 2: Civics + Economics, then correct|Reading + Grammar test|Magnetic Effect NCERT done",
  "Maths: Surface Areas and Volumes, Part 2|Map practice: History + Geography|Writing test: formal letter + analytical paragraph|SA&V NCERT 100% + 10 extra Q",
  "Maths: Statistics + Science: Our Environment (light)|Fix weak SST chapters|Literature test: extracts + short answers|Statistics NCERT 100%. Science 13/13",
  "Maths: Probability + Science: Electricity and Magnetic numericals (1 hr)|SST flashcards: dates and definitions|Error correction from tests|Probability NCERT 100%. Maths 14/14. Syllabus complete",
  "Maths: Algebra batch + Science: Chemistry PYQs and equations|History + Geography flashcards|Formal letter practice|30 mixed Maths Q + 10 Chemistry PYQs",
  "Maths: Geometry batch + Science: Biology diagrams and PYQs|Geography maps|Analytical paragraph practice|30 mixed Maths Q + all Biology diagrams drawn once",
  "Maths: Mensuration, Statistics and Probability batch + Science: Physics numericals|Civics + Economics definitions|Unseen reading passage|Formula sheet ready + 15 Physics numericals",
  "Maths: Full paper (3 hr) + error analysis. Science: weak chapters only|SST light recap (1 hr)|Grammar practice|Maths paper score + errors in notebook",
  "Science: Full paper (3 hr) + correction. Backlog: pending NCERT and CBSE Q|Leftover SST|Leftover English|Science paper score. Checklist round 1 at 100%",
  "Maths: Sample paper (3 hr, timer on) + Error Notebook re-solve + formula sheet|||1 full paper + all errors corrected",
  "Science: Sample paper + Biology diagrams + Chemistry equations + Physics numericals|||1 full paper + diagrams and equations recap",
  "SST: Sample paper + map practice + History dates + Civics and Economics definitions|||1 full paper + maps done",
  "English: Sample paper (Reading, Writing, Grammar, Literature) + poem themes|||1 full paper + writing format check",
  "Weak topics: top 5 chapters from the Error Notebook + quick formulas, dates and definitions recap|||Weak chapters cleared. Light day, sleep early"
].map((r, i) => { const [a, s, e, t] = r.split('|'); return { n: i + 1, a, s, e, t }; });

export const weeks = [
  { from: 1, to: 7, t: "Foundation", g: "Maths 3, Science 3, History 5/5, First Flight 9/22" },
  { from: 8, to: 14, t: "Algebra, Chemistry and Geography", g: "Maths 5/14, Science 5/13, Geography 6/7, First Flight 20/22" },
  { from: 15, to: 21, t: "Geometry, Biology and Civics", g: "Maths 7/14, Science 8/13, SST 18/22, First Flight 22/22, Footprints 5/9" },
  { from: 22, to: 28, t: "Trigonometry, Light and Economics", g: "Maths 10/14, Science 10/13, SST 22/22 and English 31/31 on Day 25" },
  { from: 29, to: 35, t: "Syllabus Closure and Tests", g: "Maths 14/14, Science 13/13, 2 SST tests, 3 English tests" },
  { from: 36, to: 40, t: "Batch Practice and Full Papers", g: "3 Maths batches, 3 Science batches, 2 full papers, backlog cleared" },
  { from: 41, to: 45, t: "Final Revision", g: "4 sample papers, Error Notebook, weak topics only" }
];

export const phases = [
  { t: "Build", from: 1, to: 35, d: "New chapters every day with same-day NCERT practice. SST and English finish by Day 25, then get revised." },
  { t: "Practice", from: 36, to: 40, d: "Batch practice, full Maths and Science papers, and clearing the backlog." },
  { t: "Revise", from: 41, to: 45, d: "Sample papers, mistakes and weak topics only. Nothing new." }
];

export const rules = [
  "Practise the same day|Maths: full NCERT plus 10 extra questions. Science: NCERT questions. SST and English: notes plus 3 to 5 important questions.",
  "30 minutes of English writing daily|Rotate formal letter, analytical paragraph, unseen passage and grammar.",
  "Keep an Error Notebook|Write the correct solution for every Maths and Science question you get wrong. You revise it on Days 41 to 45.",
  "Time budget|Maths or Science 3 hours, SST 1.5 hours, English literature 1 hour plus 30 minutes of writing.",
  "10-minute night recap|Review today, then read tomorrow’s target."
];

export const faqs = [
  ["What if I miss a day?", "Merge that day’s SST or English revision into the next day. Never skip Maths or Science."],
  ["What if a Maths chapter isn’t finished?", "Finish it first thing next morning, then start the new chapter."],
  ["When is the backlog day?", "Day 40. Clear pending NCERT, CBSE questions and unchecked items."],
  ["What about Hindi?", "It isn’t in this plan. If time is left on Day 40 or 45, revise the short Sparsh chapters or grammar."],
  ["How do levels work?", "Every 10 chapters you complete raises your level, from Beginner at Level 1 to Conqueror at Level 9."]
];

export const levels = L("Beginner|Learner|Achiever|Scholar|Expert|Master|Champion|Legend|Conqueror");

export const badgesData = [
  { id: 'first', icon: '🌱', name: 'First Step', desc: 'Complete your first chapter' },
  { id: 'math_master', icon: '🧮', name: 'Math Wizard', desc: 'Complete all Maths chapters' },
  { id: 'sci_master', icon: '🔬', name: 'Mad Scientist', desc: 'Complete all Science chapters' },
  { id: 'streak_7', icon: '🔥', name: 'On Fire', desc: 'Maintain a 7-day streak' },
  { id: 'streak_30', icon: '⚡', name: 'Unstoppable', desc: 'Maintain a 30-day streak' },
  { id: 'finish_45', icon: '👑', name: 'The Conqueror', desc: 'Complete all 45 days' }
];