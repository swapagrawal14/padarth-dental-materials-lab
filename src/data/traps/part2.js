import { mc, tf } from './util.js';

// Sets 6 to 10
export default [
  // Set 6
  mc(6, 'colour', 'Colour', 'Metamerism is a colour match change caused by what?', ['Change of light source', 'Change of intensity', 'Change of surface gloss', 'Change of thickness'], 0, 'Metamerism is a change of light source.'),
  mc(6, 'colour', 'Colour', 'The Bezold-Brücke effect is a hue shift caused by what?', ['Change of intensity', 'Change of light source', 'Change of viewing angle', 'Change of background'], 0, 'Bezold-Brücke: intensity change leads to hue shift.'),
  mc(6, 'zirconia', 'Zirconia', 'Zirconia transformation toughening is which phase change?', ['Tetragonal to monoclinic', 'Monoclinic to tetragonal', 'Cubic to hexagonal', 'Amorphous to crystalline'], 0, 'Tetragonal to monoclinic.'),
  tf(6, 'zirconia', 'Zirconia', 'In zirconia, the volume increase on transformation closes the crack.', true, 'The volume increase squeezes the crack shut: self-healing ceramic.'),
  mc(6, 'ceramic-misc', 'Ceramics', 'Which analysis is used for flaws in brittle materials?', ['Weibull analysis', 'Rockwell test', 'Pycnometry', 'Pickling'], 0, 'Weibull analysis.'),
  mc(6, 'ceramic-misc', 'Ceramics', 'Which dental tissue has the highest surface energy?', ['Enamel', 'Dentin', 'Cementum', 'Acrylic'], 0, 'Enamel has the highest surface energy.'),
  tf(6, 'ceramic-misc', 'Ceramics', 'Boric oxide is a glass former.', true, 'Boric oxide is a glass former.'),
  mc(6, 'ceramic-misc', 'Ceramics', 'What does boric oxide do to the fusion temperature of a ceramic glass?', ['Lowers it', 'Raises it', 'No effect', 'Doubles it'], 0, 'It lowers the fusion temperature.'),
  tf(6, 'ceramic-misc', 'Ceramics', 'Boric oxide increases the viscosity of the glass.', false, 'Boric oxide reduces viscosity. "Increases" is the trap.', 'b'),
  // Set 7
  tf(7, 'gypsum-products', 'Gypsum', 'A higher water to powder ratio gives a stronger gypsum product.', false, 'Ulta rule: more W/P gives weaker gypsum and more setting expansion.'),
  mc(7, 'gypsum-products', 'Gypsum', 'What is the W/P ratio of Type II plaster?', ['0.45', '0.22', '0.30', '0.60'], 0, 'Type II plaster: 0.45.'),
  mc(7, 'gypsum-products', 'Gypsum', 'What is the W/P ratio of Type IV die stone?', ['0.22', '0.45', '0.30', '0.60'], 0, 'Type IV die stone: 0.22.'),
  mc(7, 'gypsum-products', 'Gypsum', 'What happens when gypsum is placed in boiling water at 100 °C?', ['No reaction', 'It sets faster', 'It dissolves', 'It expands'], 0, 'There is no reaction.', 'b'),
  mc(7, 'accelerators-retarders', 'Gypsum', 'Which of these is an accelerator of gypsum setting?', ['K2SO4', 'Borax', 'Saliva', 'Blood'], 0, 'K2SO4 is an accelerator. Borax, blood and saliva retard.'),
  mc(7, 'accelerators-retarders', 'Gypsum', 'Which of these is a retarder of gypsum setting?', ['Borax', 'K2SO4', 'Slurry water', 'Tap water Ca/Mg ions'], 0, 'Borax retards.'),
  mc(7, 'investments', 'Investments', 'Which investment is used for gold alloys?', ['Gypsum bonded', 'Phosphate bonded', 'Silica bonded', 'Ethyl silicate only'], 0, 'Gold alloys use gypsum-bonded investment.'),
  mc(7, 'investments', 'Investments', 'Which investment is used for Co-Cr and PFM alloys?', ['Phosphate bonded', 'Gypsum bonded', 'Plaster only', 'Die stone'], 0, 'Co-Cr and PFM use phosphate-bonded investment.'),
  mc(7, 'investments', 'Investments', 'Using colloidal silica liquid with a phosphate-bonded investment does what?', ['Increases strength and expansion', 'Decreases strength and expansion', 'Increases strength only', 'Decreases expansion only'], 0, 'Colloidal silica raises both strength and expansion.'),
  tf(7, 'investments', 'Investments', 'Hygroscopic expansion of an investment doubles when it is set in water.', true, 'Hygroscopic expansion doubles in water.'),
  // Set 8
  mc(8, 'gic', 'GIC', 'What is the usual mixing time for GIC?', ['15 to 20 s', '60 to 90 s', '2 min', '5 min'], 0, 'Mix for 15 to 20 s, at most 45 s.'),
  tf(8, 'gic', 'GIC', 'An overmixed GIC loses its gloss.', true, 'Watch the gloss: when it is lost the mix is overdone.'),
  mc(8, 'gic', 'GIC', 'Which acid controls the viscosity and working time in GIC?', ['Tartaric acid', 'Phosphoric acid', 'Citric acid', 'Acetic acid'], 0, 'Tartaric acid.'),
  mc(8, 'amalgam-zpo', 'Amalgam', 'Which compound is the ε phase of amalgam?', ['Cu3Sn', 'Ag3Sn', 'Sn8Hg', 'Ag2Hg3'], 0, 'ε phase is Cu3Sn.'),
  mc(8, 'amalgam-zpo', 'Zinc phosphate', 'Why can zinc phosphate irritate the pulp?', ['Low initial pH', 'High initial pH', 'Heat of setting only', 'Fluoride release'], 0, 'Its initial pH is low.'),
  mc(8, 'cement-solubility', 'Solubility', 'Which cement is the most soluble?', ['Silicate', 'Resin', 'GIC', 'Polycarboxylate'], 0, 'Solubility from worst to best: silicate, polycarboxylate, GIC, resin.'),
  mc(8, 'cement-solubility', 'Solubility', 'Which cement is the least soluble?', ['Resin', 'Silicate', 'Polycarboxylate', 'GIC'], 0, 'Resin cements are the least soluble.'),
  mc(8, 'cement-solubility', 'Solubility', 'Which order is correct, from worst to best solubility?', ['Silicate, polycarboxylate, GIC, resin', 'Resin, GIC, polycarboxylate, silicate', 'GIC, silicate, resin, polycarboxylate', 'Polycarboxylate, silicate, resin, GIC'], 0, 'Silicate is worst, resin is best.'),
  mc(8, 'cement-solubility', 'Cements', 'How does polycarboxylate cement fail?', ['Cohesively', 'Adhesively', 'By corrosion', 'By creep only'], 0, 'It fails cohesively.'),
  // Set 9
  mc(9, 'flux', 'Flux', 'What does flux remove?', ['Oxides', 'Gases', 'Stress', 'Moisture only'], 0, 'Flux removes oxides.'),
  mc(9, 'flux', 'Flux', 'Which flux is used for chromium oxide?', ['Fluoride flux', 'Borax only', 'Water', 'Wax'], 0, 'Fluoride flux.'),
  mc(9, 'joining-misc', 'Joining', 'How is titanium joined?', ['Laser welding', 'Gold soldering', 'Cold welding', 'Brazing with borax'], 0, 'Laser welding.'),
  mc(9, 'joining-misc', 'Joining', 'What is the maximum laser penetration depth?', ['2.5 mm', '0.5 mm', '5 mm', '10 mm'], 0, 'Laser penetration is at most 2.5 mm.'),
  mc(9, 'joining-misc', 'Joining', 'Pycnometry measures what?', ['Density', 'Hardness', 'Viscosity', 'Colour'], 0, 'Pycnometry measures density.'),
  mc(9, 'joining-misc', 'Joining', 'Pickling uses which solution?', ['Ultrasonically activated 50% HCl', 'Ultrasonically activated 5% HCl', 'Boiling water', 'Hydrofluoric acid'], 0, 'Ultrasonically activated 50% HCl.'),
  tf(9, 'flux', 'Flux', 'Flux is used to add an oxide layer to the metal.', false, 'Flux removes oxides.'),
  // Set 10
  mc(10, 'advanced-impressions', 'Impressions', 'Which impression material is used for cleft palate?', ['Heavy body silicone', 'Alginate', 'Plaster', 'Wax'], 0, 'Heavy body silicone.'),
  mc(10, 'advanced-impressions', 'Impressions', 'Palladium in addition silicone absorbs which gas?', ['H2', 'O2', 'CO2', 'N2'], 0, 'Palladium absorbs hydrogen.'),
  mc(10, 'advanced-impressions', 'Impressions', 'Which impression material has the shortest shelf life?', ['Condensation silicone', 'Alginate', 'Addition silicone', 'Polyether'], 0, 'Condensation silicone, not alginate.', 'b'),
  mc(10, 'bonding', 'Bonding', 'As written in the notes, the most common monomer in universal adhesives is which?', ['Bis-GMA', 'HEMA only', 'TEGDMA', 'Hydroquinone'], 0, 'The notes say Bis-GMA. This is flagged for review, because HEMA and 10-MDP are also very common.', 'bu'),
  mc(10, 'bonding', 'Bonding', 'A dentin bonding agent (DBA) has which kind of groups?', ['Both hydrophilic and hydrophobic', 'Hydrophilic only', 'Hydrophobic only', 'Neither'], 0, 'DBA has hydrophilic and hydrophobic parts.'),
  mc(10, 'bonding', 'Bonding', 'HEMA vapour is reported to alter which cell function?', ['Neutrophil function', 'Osteoblast function', 'Platelet function', 'Red cell function'], 0, 'HEMA vapour alters neutrophil function.'),
];
