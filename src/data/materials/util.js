// Helpers for material data. Every fact carries a source and reviewed:false until Dr. Swapnil signs it off.
export const NOTES = "Dr. Swapnil's Master Cheat Codes";

// fact(label, value, unit, source?, underReview?)
export const fact = (label, value, unit = '', source = NOTES, underReview = false) =>
  ({ label, value, unit, source, reviewed: false, ...(underReview ? { underReview: true } : {}) });

export const trap = (text, why, underReview = false, source = NOTES) =>
  ({ text, why, source, reviewed: false, ...(underReview ? { underReview: true } : {}) });
