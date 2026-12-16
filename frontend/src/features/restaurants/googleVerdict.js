import { severityLevel } from '../../utils/severity.js';

// One plain sentence that sets what diners say (Google stars) against what inspectors found
// (the severity score), so a report reads as one story instead of two.
const LOVED = 4.3;
const MIXED = 3.5;

const VERDICTS = {
  loved: {
    low: { tone: 'good', text: 'Loved by diners and clean in the kitchen: a safe bet.' },
    medium: {
      tone: 'neutral',
      text: 'Diners love it, and inspectors had some concerns. Check what keeps coming up below.',
    },
    high: {
      tone: 'warning',
      text: 'Diners love it, but inspectors found serious problems. Read the latest inspection before you go.',
    },
  },
  solid: {
    low: { tone: 'good', text: 'Solid reviews and a clean kitchen.' },
    medium: {
      tone: 'neutral',
      text: 'Solid reviews, and inspectors had some concerns. Check what keeps coming up below.',
    },
    high: {
      tone: 'warning',
      text: 'Solid reviews, but inspectors found serious problems. Read the latest inspection before you go.',
    },
  },
  mixed: {
    low: { tone: 'neutral', text: 'The kitchen is clean, but diners are mixed on the food.' },
    medium: { tone: 'warning', text: 'Mixed reviews from diners, and some kitchen concerns too.' },
    high: { tone: 'warning', text: 'Low ratings from diners and serious problems in the kitchen.' },
  },
};

export function googleVerdict(rating, score) {
  if (rating == null) return null;
  let diners = 'mixed';
  if (rating >= LOVED) diners = 'loved';
  else if (rating >= MIXED) diners = 'solid';
  return VERDICTS[diners][severityLevel(score)];
}
