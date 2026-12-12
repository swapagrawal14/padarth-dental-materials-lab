// UI copy and rules for XP, levels and achievements. Strings only; no dental facts live here.
// Every text has en and hi (Hinglish in Latin script).

export const XP = { correct: 10, bouncer: 15, perfectQuick: 25, labStar: 40 };

// Level n starts at `xp` points.
export const LEVELS = [
  { xp: 0, en: 'Lab Intern', hi: 'Lab Intern' },
  { xp: 100, en: 'Bench Trainee', hi: 'Bench Trainee' },
  { xp: 250, en: 'Casting Cadet', hi: 'Casting Cadet' },
  { xp: 500, en: 'Mix Master', hi: 'Mix ka Master' },
  { xp: 900, en: 'Alloy Adept', hi: 'Alloy ka Ustaad' },
  { xp: 1500, en: 'Ceramic Sage', hi: 'Ceramic Guru-ji' },
  { xp: 2400, en: 'Materials Guru', hi: 'Materials Guru' },
];

// id, name, text, and an icon path drawn on a 24px grid. `check` conditions live in src/ui/achieve.js.
export const ACHIEVEMENTS = [
  { id: 'first-answer', icon: 'M5 12l5 5L19 7', en: ['First steps', 'Answer a Trap correctly.'], hi: ['Pehla kadam', 'Ek Trap sahi karo.'] },
  { id: 'perfect-die', icon: 'M12 3l2.5 5.5 6 .7-4.4 4.1 1.2 5.9L12 16.3 6.7 19.2l1.2-5.9L3.5 9.2l6-.7z', en: ['First perfect die', 'Get 3 stars on any gypsum level.'], hi: ['Pehla perfect die', 'Kisi bhi gypsum level par 3 star lo.'] },
  { id: 'ulta-rule', icon: 'M8 4v14m0 0l-3-3m3 3l3-3M16 20V6m0 0l-3 3m3-3l3 3', en: ['Ulta Rule master', 'Get 3 stars on level 2, more water and a weaker die.'], hi: ['Ulta Rule master', 'Level 2 par 3 star lo: zyada paani, kamzor die.'] },
  { id: 'bouncers-10', icon: 'M12 3l9 16H3zM12 10v4', en: ['10 bouncers in a row', 'Answer 10 bouncer questions correctly without a miss.'], hi: ['Lagatar 10 bouncer', 'Bina galti ke 10 bouncer sawal sahi karo.'] },
  { id: 'quick-perfect', icon: 'M13 3L5 14h6l-1 7 8-11h-6z', en: ['Quick 10 perfect', 'Score 10 out of 10 in Quick 10.'], hi: ['Quick 10 perfect', 'Quick 10 mein 10 mein se 10 lo.'] },
  { id: 'all-sets', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', en: ['All ten Sets', 'Answer a question correctly from every Set.'], hi: ['Sabhi das Sets', 'Har Set se ek sawal sahi karo.'] },
  { id: 'streak-3', icon: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z', en: ['3 day streak', 'Learn on 3 days in a row.'], hi: ['3 din ka streak', 'Lagatar 3 din padho.'] },
  { id: 'streak-7', icon: 'M12 2c1.5 5 7 6 7 12a7 7 0 0 1-14 0c0-3 2-5 3-6 0 3 1 4 2 4 0-4-1-6 2-10z', en: ['7 day streak', 'Learn on 7 days in a row.'], hi: ['7 din ka streak', 'Lagatar 7 din padho.'] },
  { id: 'lab-grad', icon: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5', en: ['Gypsum graduate', 'Pass all 5 gypsum levels.'], hi: ['Gypsum graduate', 'Gypsum ke sabhi 5 level pass karo.'] },
  { id: 'boss', icon: 'M4 18l2-10 4 4 2-6 2 6 4-4 2 10z', en: ['Boss beaten', 'Pass the level 5 boss case.'], hi: ['Boss haraya', 'Level 5 ka boss case pass karo.'] },
];

export const UI = {
  level: { en: 'Level', hi: 'Level' },
  xp: { en: 'XP', hi: 'XP' },
  streak: { en: 'day streak', hi: 'din ka streak' },
  levelUp: { en: 'Level up!', hi: 'Level up ho gaya!' },
  unlocked: { en: 'Achievement unlocked', hi: 'Achievement mil gaya' },
  toNext: { en: 'XP to next level', hi: 'XP agle level tak' },
  maxLevel: { en: 'Top level reached', hi: 'Sabse upar pahunch gaye' },
  title: { en: 'Your progress', hi: 'Aapki progress' },
  locked: { en: 'Locked', hi: 'Locked' },
  empty: { en: 'No achievements yet. Answer a Trap or finish a lab level to earn your first one.', hi: 'Abhi koi achievement nahi. Ek Trap karo ya lab level poora karo.' },
};

// Teasers for empty and coming-soon pages.
export const TEASERS = {
  soonLab: {
    en: ['Casting lab', 'Lost wax, investment and burnout. Melt the alloy, cast the crown, then find out why it came out short.'],
    hi: ['Casting lab', 'Lost wax, investment aur burnout. Alloy pighlao, crown cast karo, phir dekho woh chhota kyun aaya.'],
  },
  noWrong: {
    en: ['Nothing to fix yet', 'Questions you miss land here for a second try. Play a Quick 10 and come back.'],
    hi: ['Abhi kuch fix nahi karna', 'Jo sawal galat honge woh yahan aayenge. Quick 10 khelo aur wapas aao.'],
  },
  notFound: {
    en: ['Lost the trail', 'That page does not exist. The Atlas has plenty to read.'],
    hi: ['Raasta kho gaya', 'Yeh page nahi hai. Atlas mein padhne ko bahut kuch hai.'],
  },
};
