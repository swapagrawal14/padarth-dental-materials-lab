// Set Boss Battles (#/boss): one boss per Set. Names and taunts are game copy only; no dental facts live here.
// Every text has en and hi (Hinglish in Latin script). Set colours come from src/data/sets.js.
export const BOSSES = [
  { set: 1, name: 'Brittle Behemoth', en: 'I crack, but you crack first.', hi: 'Main tootunga, par pehle tum.' },
  { set: 2, name: 'Chrome Colossus', en: 'My armour never rusts. Can your memory say the same?', hi: 'Meri armour kabhi zang nahi khaati. Aur tumhari yaaddasht?' },
  { set: 3, name: 'Alginate Hydra', en: 'Cut one head and two impressions grow back.', hi: 'Ek sar kaato, do impression aur ugenge.' },
  { set: 4, name: 'Porosity Phantom', en: 'I hide in every bubble of your casting.', hi: 'Main tumhari casting ke har bubble mein chhupa hoon.' },
  { set: 5, name: 'Monomer Kraken', en: 'Leftover monomer is my favourite snack.', hi: 'Bacha hua monomer mera favourite snack hai.' },
  { set: 6, name: 'Porcelain Pharaoh', en: 'Change the light and I change my face.', hi: 'Light badlo, main chehra badal doonga.' },
  { set: 7, name: 'Gypsum Golem', en: 'Mix me wrong and I will crumble your die.', hi: 'Galat mix kiya toh tumhara die bhurbhura kar doonga.' },
  { set: 8, name: 'Amalgam Ogre', en: 'Overmix me. I dare you.', hi: 'Overmix karke dikhao. Himmat hai?' },
  { set: 9, name: 'Flux Fiend', en: 'Oxides are my shield. Bring your flux.', hi: 'Oxide meri dhaal hai. Flux leke aao.' },
  { set: 10, name: 'Bonding Basilisk', en: 'Once I stick, I never let go.', hi: 'Ek baar chipak gaya, toh kabhi nahi chhodta.' },
];

export const bossFor = (n) => BOSSES.find((b) => b.set === n);
