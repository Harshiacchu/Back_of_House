import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';

import PassportStamp from './PassportStamp.jsx';
import RatingInput from './RatingInput.jsx';
import ErrorMessage from '../../../components/ErrorMessage.jsx';
import { toDateInputValue } from '../../../utils/format.js';
import { visitShape } from '../../../utils/propShapes.js';
import RestaurantPicker from '../../restaurants/components/RestaurantPicker.jsx';
import { stampFor } from '../passport.js';
import './VisitForm.css';

const today = () => new Date().toISOString().slice(0, 10);

function initialState(visit, restaurant) {
  return {
    restaurant: visit?.restaurant ?? restaurant ?? null,
    visitDate: visit ? toDateInputValue(visit.visitDate) : today(),
    dish: visit?.dish ?? '',
    rating: visit?.rating ?? 4,
    notes: visit?.notes ?? '',
  };
}

// What a review here will add to the food passport.
function reviewHint(hood, stampedHoods) {
  if (!hood) return 'Writing a review earns a neighborhood stamp in your food passport.';
  if (stampedHoods.includes(hood)) {
    return `You already have the ${hood} stamp; this review still counts toward your seals.`;
  }
  return `Writing a review stamps ${hood} in your food passport.`;
}

// Create or edit a visit. onSubmit receives the API body; onCancel closes the form.
export default function VisitForm({
  visit,
  initialRestaurant,
  stampedHoods = [],
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(() => initialState(visit, initialRestaurant));
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const formRef = useRef(null);
  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  // Bring the form into view and put the cursor in it, so opening it is never silent.
  useEffect(() => {
    const form = formRef.current;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    form.querySelector('input, textarea')?.focus({ preventScroll: true });
  }, []);

  // Escape inside the form closes it like Cancel, unless the restaurant picker just used it to
  // clear itself. Listening on the document runs after React's own handlers, so their
  // preventDefault() is already visible here.
  useEffect(() => {
    const onKey = (event) => {
      const inside = formRef.current?.contains(event.target);
      if (event.key === 'Escape' && inside && !event.defaultPrevented) onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.restaurant) {
      setError('Pick the restaurant you visited.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        restaurantId: form.restaurant._id,
        visitDate: form.visitDate,
        dish: form.dish.trim(),
        rating: form.rating,
        notes: form.notes.trim(),
      });
    } catch (err) {
      setError(err.details ? Object.values(err.details).join('. ') : err.message);
      setSaving(false);
    }
  }

  const hood = form.restaurant ? form.restaurant.neighborhood || 'Boston' : '';
  const earns = Boolean(form.restaurant && form.notes.trim());
  const stamp = hood ? stampFor(hood, form.restaurant.name, form.visitDate || today()) : null;

  return (
    <form ref={formRef} className="visit-form" onSubmit={handleSubmit}>
      <div className="visit-form__main">
        <p className="eyebrow">Passport entry</p>
        <h2 className="visit-form__title">{visit ? 'Edit visit' : 'Log a visit'}</h2>
        {error && <ErrorMessage message={error} />}

        <RestaurantPicker value={form.restaurant} onChange={set('restaurant')} />

        <div className="visit-form__row">
          <label className="field">
            Date
            <input
              type="date"
              required
              max={today()}
              value={form.visitDate}
              onChange={(e) => set('visitDate')(e.target.value)}
            />
          </label>
          <label className="field">
            What you ate
            <input
              maxLength={120}
              placeholder="e.g. Spicy dan dan noodles"
              value={form.dish}
              onChange={(e) => set('dish')(e.target.value)}
            />
          </label>
        </div>

        <RatingInput name="rating" value={form.rating} onChange={set('rating')} />

        <label className="field">
          Your review
          <textarea
            maxLength={1000}
            placeholder="How was it? What would you tell a friend?"
            aria-describedby="visit-review-hint"
            value={form.notes}
            onChange={(e) => set('notes')(e.target.value)}
          />
          <span id="visit-review-hint" className="visit-form__hint">
            {reviewHint(form.restaurant?.neighborhood, stampedHoods)}
          </span>
        </label>

        <div className="visit-form__actions">
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save visit'}
          </button>
        </div>
      </div>

      {/* The ticket's stub: a live preview of the entry, repeating what the fields say. */}
      <aside className="visit-form__stub" aria-hidden="true">
        <p className="visit-form__stub-kicker">Admit one · Boston</p>
        <div className={earns ? 'visit-form__stamp is-earned' : 'visit-form__stamp'}>
          {stamp ? (
            <PassportStamp key={`${hood}-${earns}`} stamp={stamp} size={150} />
          ) : (
            <span className="visit-form__stamp-empty">Your stamp lands here</span>
          )}
        </div>
        <p className="visit-form__stub-name">{form.restaurant?.name ?? 'Where did you eat?'}</p>
        <p className="visit-form__stub-meta">
          {form.visitDate || today()} · {'★'.repeat(form.rating)}
          {'☆'.repeat(5 - form.rating)}
        </p>
        {form.dish.trim() && <p className="visit-form__stub-dish">{form.dish.trim()}</p>}
        <p className="visit-form__stub-note">
          {earns ? 'Review written: stamp earned.' : 'Write a review to ink the stamp.'}
        </p>
      </aside>
    </form>
  );
}

VisitForm.propTypes = {
  visit: visitShape,
  initialRestaurant: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    neighborhood: PropTypes.string,
  }),
  stampedHoods: PropTypes.arrayOf(PropTypes.string),
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};
