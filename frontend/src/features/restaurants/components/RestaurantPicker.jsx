import PropTypes from 'prop-types';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { suggestRestaurants } from '../../../api/restaurants.js';
import SeverityBadge from '../../../components/SeverityBadge.jsx';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue.js';
import { useFetch } from '../../../hooks/useFetch.js';
import MatchHighlight from './MatchHighlight.jsx';
import './RestaurantPicker.css';

const EMPTY = Promise.resolve({ suggestions: [] });
// Matches start listing from the first letter, like the Kitchen Reports search box.
const MIN_CHARS = 1;

// When was a restaurant last picked or cleared? Forms that collect several restaurants remount
// the picker after each pick (to clear it), so the new picker reads this to take focus back
// and keyboard users stay where they were instead of landing at the top of the page.
let lastPickAt = 0;
const FOCUS_WINDOW_MS = 1000;

// Search-and-pick a restaurant (ARIA combobox). Public contract: other features may import this
// (read-only). value: { _id, name } | null; onChange({ _id, name, neighborhood } | null).
export default function RestaurantPicker({ label = 'Restaurant', value, onChange }) {
  const inputId = useId();
  const listId = useId();
  const inputRef = useRef(null);
  const changeRef = useRef(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const debounced = useDebouncedValue(query.trim(), 150);
  const loader = useCallback(
    (signal) => (debounced.length < MIN_CHARS ? EMPTY : suggestRestaurants(debounced, '', signal)),
    [debounced],
  );
  const { data, loading } = useFetch(loader);
  const open = !value && debounced.length >= MIN_CHARS;
  const results = open ? (data?.suggestions ?? []) : [];
  const activeIndex = active < results.length ? active : -1;

  // After a pick, move focus to what replaced the search box: "Change" once something is
  // chosen, or a fresh search box when the form wants another restaurant.
  useEffect(() => {
    if (Date.now() - lastPickAt > FOCUS_WINDOW_MS) return;
    lastPickAt = 0;
    (value ? changeRef : inputRef).current?.focus();
  }, [value]);

  function choose(restaurant) {
    const form = inputRef.current?.form ?? changeRef.current?.closest('form');
    lastPickAt = Date.now();
    setQuery('');
    setActive(-1);
    onChange(
      restaurant && {
        _id: restaurant._id,
        name: restaurant.name,
        neighborhood: restaurant.neighborhood,
      },
    );
    // If no picker came back (the form hit its limit), keep focus inside the form.
    setTimeout(() => {
      if (!lastPickAt) return;
      lastPickAt = 0;
      if (document.activeElement === document.body) {
        form?.querySelector('button[type="submit"]')?.focus();
      }
    }, 50);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (event.key === 'ArrowUp' && results.length) {
      event.preventDefault();
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (event.key === 'Escape' && query) {
      event.preventDefault();
      setQuery('');
      setActive(-1);
    } else if (event.key === 'Enter') {
      // Enter in the search box picks a restaurant; it never submits the form half-filled.
      event.preventDefault();
      if (results.length) choose(results[activeIndex >= 0 ? activeIndex : 0]);
    }
  }

  if (value) {
    return (
      <div className="restaurant-picker">
        <span className="restaurant-picker__label">{label}</span>
        <p className="restaurant-picker__chosen">
          <span>{value.name}</span>
          <button
            ref={changeRef}
            type="button"
            className="btn btn--ghost btn--small"
            aria-label={`Change restaurant, ${value.name} chosen`}
            onClick={() => choose(null)}
          >
            Change
          </button>
        </p>
      </div>
    );
  }

  let status = '';
  if (open && loading) status = 'Searching…';
  else if (open && results.length === 0) status = `No restaurants match “${debounced}”.`;
  else if (open) status = `${results.length} restaurants found. Use the arrow keys, then Enter.`;

  return (
    <div className="restaurant-picker">
      <label htmlFor={inputId} className="restaurant-picker__label">
        {label}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="search"
        role="combobox"
        className="restaurant-picker__input"
        value={query}
        placeholder="Start typing a restaurant name"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={results.length > 0}
        aria-controls={listId}
        aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(-1);
        }}
        onKeyDown={handleKeyDown}
      />
      <p className="visually-hidden" role="status">
        {status}
      </p>
      {open && (loading || results.length === 0) && (
        <p className="restaurant-picker__hint" aria-hidden="true">
          {status}
        </p>
      )}
      <ul
        id={listId}
        role="listbox"
        className="restaurant-picker__results"
        hidden={!results.length}
      >
        {results.map((r, i) => (
          // Keyboard selection lives on the combobox input (arrow keys + Enter via
          // aria-activedescendant), so the options only need pointer handlers.
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events
          <li
            key={r._id}
            id={`${listId}-${i}`}
            role="option"
            tabIndex={-1}
            aria-selected={i === activeIndex}
            className="restaurant-picker__option"
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={() => setActive(i)}
            onClick={() => choose(r)}
          >
            <span className="restaurant-picker__name">
              <MatchHighlight text={r.name} query={debounced} />
            </span>
            <span className="restaurant-picker__hood">{r.neighborhood || 'Boston'}</span>
            {r.summary?.severityScore != null && <SeverityBadge score={r.summary.severityScore} />}
          </li>
        ))}
      </ul>
    </div>
  );
}

RestaurantPicker.propTypes = {
  label: PropTypes.string,
  value: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    neighborhood: PropTypes.string,
  }),
  onChange: PropTypes.func.isRequired,
};
