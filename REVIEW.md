# REVIEW.md — values awaiting Dr. Swapnil's review

## Needs review
- Co-Cr overheated: "elongation increases, yield strength decreases" (source notes). Many texts say overheating/excess carbon makes it brittle (elongation decreases). Confirm.
- Universal adhesives: "most common monomer Bis-GMA" (source notes). HEMA and 10-MDP are also very common in universal adhesives. Confirm wording.
- Heat-cure acrylic P:L "3:1": by volume (~2.5:1 by weight). Confirm which the app shows.
- Monomer (MMA) boiling point 100.8 °C. Confirm.
- Inlay wax CTE ~350×10⁻⁶/°C, "highest among dental materials". Confirm figure.
- Atlas cause/fix tables (Set 4 casting defects, Set 5 denture porosities): the notes give only one side for most rows (e.g. "Back pressure → inadequate venting"). The missing half was written to complete the cause → fix table: localized shrinkage cause, nodule cause, suck-back cause (sprue at 90°), back pressure fix, gas inclusion fix, and the fix for all three denture porosities. Source tag: "Master Cheat Codes; cause/fix wording partly inferred". Confirm wording against Phillips 13e.
- Atlas topic summaries and English mnemonics are paraphrases of the notes (no new numeric values added). Hinglish mnemonics are shortened from the notes. Confirm tone and the "Pale Gold", "Defect Detective", "Sulfur Disaster", "Memory Wax", "Chain Reaction", "Self-Healing Ceramic", "Speed Controls", "Gloss Watcher", "Old Guard", "Solubility Ladder", "Oxide Cleaner", "Laser Line", "Special Cases", "Adhesive Family", "Shade Illusions", "Odds and Ends", "18-8 Squad" nicknames I added where the notes had none.
- Nicknames "Mota Aadmi" (Investment materials) and "Gadde aur Unka Ilaaj" (Denture porosities) come from the task brief, not from docs/source-notes.md. "Silicones and Polyether" (Elastomers) is a plain label, not a nickname. Confirm they match your intent.
- Every `causeFix` row in Set 4 (casting defects) and Set 5 (denture porosities) carries `reviewed:false` and the source tag "Master Cheat Codes; cause/fix wording partly inferred, see REVIEW.md". No other values were added from outside the notes; no textbook figures were introduced.
- Items shown with an "Under review" badge in the Atlas: Co-Cr overheating, universal adhesive monomer, heat-cure P:L ratio, MMA boiling point, inlay wax CTE (all listed above), plus every inferred cause/fix row in Set 4 and Set 5. Traps carry `source` and `reviewed:false` like facts.
