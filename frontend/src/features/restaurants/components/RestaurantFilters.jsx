import PropTypes from 'prop-types';

import { TRAJECTORIES } from '../../../utils/propShapes.js';
import { PAGE_SIZES, SORT_OPTIONS } from '../searchOptions.js';
import SearchBox from './SearchBox.jsx';
import './RestaurantFilters.css';

const HINTS = {
  Improving: 'getting cleaner over time',
  Steady: 'about the same over time',
  Slipping: 'getting worse over time',
};
const ARROWS = { Improving: '↗', Steady: '→', Slipping: '↘' };
const TRENDS = [
  { value: '', label: 'All' },
  ...TRAJECTORIES.map((t) => ({ value: t, label: t, hint: HINTS[t] })),
];

export default function RestaurantFilters({
  query,
  onQueryChange,
  neighborhood,
  trajectory,
  sort,
  size,
  neighborhoods,
  onChange,
  onSubmit,
}) {
  return (
    <form
      className="restaurant-filters"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
    >
      <div className="restaurant-filters__query">
        <SearchBox value={query} onChange={onQueryChange} neighborhood={neighborhood} />
      </div>

      {/* Where and which way: the two filters people use to answer "is it getting cleaner?" */}
      <div className="restaurant-filters__row restaurant-filters__row--main">
        <label className="restaurant-filters__field restaurant-filters__hood">
          <span className="restaurant-filters__label">Neighborhood</span>
          <span className="restaurant-filters__select">
            <select
              value={neighborhood}
              onChange={(e) => onChange({ neighborhood: e.target.value })}
            >
              <option value="">All neighborhoods</option>
              {neighborhoods.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </span>
        </label>

        <fieldset className="restaurant-filters__group restaurant-filters__trend">
          <legend>Trajectory</legend>
          <div className="restaurant-filters__toggle">
            {TRENDS.map(({ value, label, hint }) => (
              <button
                key={label}
                type="button"
                aria-pressed={trajectory === value}
                data-tour={`trend-${label}`}
                className={`restaurant-filters__chip restaurant-filters__chip--${label.toLowerCase()}`}
                onClick={() => onChange({ trajectory: value })}
              >
                {ARROWS[label] && (
                  <span className="restaurant-filters__arrow" aria-hidden="true">
                    {ARROWS[label]}
                  </span>
                )}
                {label}
                {hint && <span className="visually-hidden">, {hint}</span>}
              </button>
            ))}
          </div>
          <p className="restaurant-filters__hint" aria-hidden="true">
            {trajectory
              ? `Showing kitchens ${HINTS[trajectory]}.`
              : 'Tip: Improving means the kitchen is getting cleaner.'}
          </p>
        </fieldset>
      </div>

      <div className="restaurant-filters__row restaurant-filters__row--quiet">
        <label className="restaurant-filters__field restaurant-filters__sort">
          <span className="restaurant-filters__label">Sort by</span>
          <span className="restaurant-filters__select">
            <select value={sort} onChange={(e) => onChange({ sort: e.target.value })}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </span>
        </label>

        <fieldset className="restaurant-filters__group">
          <legend>Per page</legend>
          <div className="restaurant-filters__toggle">
            {PAGE_SIZES.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={size === n}
                className="restaurant-filters__chip restaurant-filters__chip--narrow"
                onClick={() => onChange({ size: n })}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </form>
  );
}

RestaurantFilters.propTypes = {
  query: PropTypes.string.isRequired,
  onQueryChange: PropTypes.func.isRequired,
  neighborhood: PropTypes.string.isRequired,
  trajectory: PropTypes.string.isRequired,
  sort: PropTypes.string.isRequired,
  size: PropTypes.number.isRequired,
  neighborhoods: PropTypes.arrayOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func,
};
