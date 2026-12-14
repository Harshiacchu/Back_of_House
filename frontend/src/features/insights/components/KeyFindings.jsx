import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

import { categoryLabel } from '../../../utils/severity.js';
import { categoryStatShape, cityStatShape, neighborhoodStatShape } from '../insightShapes.js';
import './KeyFindings.css';

const times = (a, b) => (b > 0 ? Math.round((a / b) * 10) / 10 : 0);

// Three findings in plain sentences, worked out from the numbers rather than written by hand.
export default function KeyFindings({ city, neighborhoods, categories }) {
  const cleanest = neighborhoods[0];
  const worst = neighborhoods.at(-1);
  const top = categories[0];
  const findings = [];

  if (worst) {
    const ratio = times(worst.avgScore, city.avgScore);
    findings.push({
      key: 'worst',
      tone: 'warning',
      title: `${worst.name} has the most kitchen concerns`,
      body: `Its kitchens average a score of ${worst.avgScore}${
        ratio >= 1.5 ? `, ${ratio}× the Boston average of ${city.avgScore}` : ''
      }.`,
      link: worst.name,
    });
  }
  if (cleanest) {
    findings.push({
      key: 'cleanest',
      tone: 'good',
      title: `${cleanest.name} is the cleanest neighborhood`,
      body: `${Math.round(cleanest.cleanShare)}% of its ${cleanest.kitchens} kitchens have only minor issues.`,
      link: cleanest.name,
    });
  }
  if (top) {
    findings.push({
      key: 'top',
      tone: 'neutral',
      title: `${categoryLabel(top.category)} is cited most`,
      body: `It came up in ${Math.round(top.share)}% of inspections over the past year.`,
    });
  }

  return (
    <ul className="key-findings">
      {findings.map((f) => (
        <li key={f.key} className={`key-findings__item key-findings__item--${f.tone}`}>
          <h2 className="key-findings__title">{f.title}</h2>
          <p>{f.body}</p>
          {f.link && (
            <Link to={`/restaurants?neighborhood=${encodeURIComponent(f.link)}`}>
              See {f.link}’s kitchens<span aria-hidden="true"> →</span>
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

KeyFindings.propTypes = {
  city: cityStatShape.isRequired,
  neighborhoods: PropTypes.arrayOf(neighborhoodStatShape).isRequired,
  categories: PropTypes.arrayOf(categoryStatShape).isRequired,
};
