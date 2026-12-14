// Shared wording for the "how to read" guides on Kitchen Reports and on each report.
// The bands match utils/severity.js.
export const SCORE_BANDS = [
  { score: 8, text: '0–19: minor issues, like a missing sign or a worn floor.' },
  { score: 34, text: '20–49: real concerns worth knowing about.' },
  { score: 62, text: '50 and up: serious problems, like pests or unsafe food temperatures.' },
];

export const SCORE_NOTE =
  'Points for every violation. Serious ones count most, and pests and food temperature count ' +
  'extra. 0 is spotless, so lower is cleaner.';

export const TRENDS = [
  { trajectory: 'Improving', text: 'getting cleaner' },
  { trajectory: 'Steady', text: 'about the same' },
  { trajectory: 'Slipping', text: 'getting worse' },
];

export const TREND_NOTE = 'Recent inspections compared with earlier ones.';
