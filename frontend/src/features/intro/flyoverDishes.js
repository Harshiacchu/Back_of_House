import cannoli from '../../assets/photos/dishes/cannoli.webp';
import creamPie from '../../assets/photos/dishes/cream-pie.webp';
import dumplings from '../../assets/photos/dishes/dumplings.webp';
import lobsterRoll from '../../assets/photos/dishes/lobster-roll.webp';
import oysters from '../../assets/photos/dishes/oysters.webp';
import pho from '../../assets/photos/dishes/pho.webp';
import scallops from '../../assets/photos/dishes/scallops.webp';
import tartare from '../../assets/photos/dishes/tartare.webp';

// A dish each neighborhood is known for, shown on its pin during the homepage flyover.
// Photos are illustrative (not taken at a specific restaurant); credits are in photoCredits.js.
export const DISHES = {
  'North End': { dish: 'cannoli', src: cannoli },
  'Beacon Hill': { dish: 'Boston cream pie', src: creamPie },
  Chinatown: { dish: 'dumplings', src: dumplings },
  'South Boston': { dish: 'a lobster roll', src: lobsterRoll },
  Seaport: { dish: 'oysters', src: oysters },
  Dorchester: { dish: 'pho', src: pho },
  'Back Bay': { dish: 'seared scallops', src: scallops },
  Fenway: { dish: 'steak tartare', src: tartare },
};
