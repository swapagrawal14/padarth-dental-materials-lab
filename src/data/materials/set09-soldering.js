import { fact } from './util.js';

export default [
  {
    id: 'flux', set: 9, title: 'Flux and pickling', nickname: 'The Oxide Cleaner',
    summary: 'Flux removes oxides. A fluoride flux is used for chromium oxide. Pickling uses ultrasonically activated 50% HCl.',
    tip: { en: 'Flux clears oxides. Chromium oxide needs fluoride flux.', hi: 'Flux oxide hatata hai. Chromium oxide ke liye fluoride flux.' },
    keyFacts: [fact('Flux', 'Removes oxides'), fact('Fluoride flux', 'For chromium oxide'), fact('Pickling', 'Ultrasonically activated 50% HCl')],
    traps: [], relatedLab: null,
  },
  {
    id: 'joining-misc', set: 9, title: 'Titanium joining and measures', nickname: 'The Laser Line',
    summary: 'Titanium is joined by laser welding, with a maximum penetration of 2.5 mm. Pycnometry measures density.',
    tip: { en: 'Titanium means laser, and the laser reaches 2.5 mm at most. Pycnometry means density.', hi: 'Titanium joining = laser welding, penetration max 2.5 mm. Pycnometry = density.' },
    keyFacts: [fact('Ti joining', 'Laser welding'), fact('Laser penetration', '2.5 (max)', 'mm'), fact('Latent heat of fusion', 'Heat absorbed or released at melting'), fact('Pycnometry', 'Measures density')],
    traps: [], relatedLab: null,
  },
];
