import { cityStatShape, formatShare } from '../insightShapes.js';
import './TrendSplit.css';

const PARTS = [
  { key: 'Improving', text: 'getting cleaner' },
  { key: 'Steady', text: 'about the same' },
  { key: 'Slipping', text: 'getting worse' },
  { key: 'New', text: 'too few inspections to tell' },
];
const LABEL_MIN = 8; // a part narrower than this (in %) prints no label inside

// One bar split into Improving / Steady / Slipping kitchens: where Boston is heading.
export default function TrendSplit({ city }) {
  const known = city.trends.Improving + city.trends.Steady + city.trends.Slipping;
  const value = (key) => (key === 'New' ? Math.max(0, 100 - known) : city.trends[key]);
  const parts = PARTS.map((part) => ({ ...part, value: value(part.key) }));
  const summary = parts.map((p) => `${formatShare(p.value)} ${p.key}`).join(', ');
  return (
    <figure className="trend-split">
      <div className="trend-split__bar" role="img" aria-label={`Kitchens by trend: ${summary}`}>
        {parts.map((part) =>
          part.value > 0 ? (
            <span
              key={part.key}
              className={`trend-split__part trend-split__part--${part.key.toLowerCase()}`}
              style={{ flexGrow: part.value }}
              title={`${part.key}: ${formatShare(part.value)} of kitchens`}
            >
              {part.value >= LABEL_MIN && formatShare(part.value)}
            </span>
          ) : null,
        )}
      </div>
      <figcaption>
        <ul className="trend-split__legend">
          {parts.map((part) => (
            <li key={part.key}>
              <span
                className={`trend-split__swatch trend-split__part--${part.key.toLowerCase()}`}
                aria-hidden="true"
              />
              <strong>{part.key}</strong> {part.text}
              {part.value < LABEL_MIN && ` (${formatShare(part.value)})`}
            </li>
          ))}
        </ul>
        <p className="trend-split__note">
          A trend compares a kitchen’s recent inspections with its earlier ones.
        </p>
      </figcaption>
    </figure>
  );
}

TrendSplit.propTypes = {
  city: cityStatShape.isRequired,
};
