import { Link } from 'react-router-dom';

import handsGnocchi from '../../../assets/photos/hands-gnocchi.webp';
import { useInView } from '../../../hooks/useInView.js';
import StopHeading from './StopHeading.jsx';
import './ClosingCta.css';

// The four steps as visa stamps, each in its own ink and shape like the Visit Log passport.
const STAMPS = [
  {
    to: '/restaurants',
    step: 'Search',
    text: 'Find a kitchen by name, neighborhood or trend.',
    ink: '#24456b',
    shape: 'circle',
    tilt: -8,
  },
  {
    to: '/restaurants',
    step: 'Read',
    text: 'Open a report: every inspection, decoded.',
    ink: '#7a2331',
    shape: 'rect',
    tilt: 6,
  },
  {
    to: '/visits',
    step: 'Log',
    text: 'Keep a Visit Log and earn neighborhood stamps.',
    ink: '#2f5d46',
    shape: 'oval',
    tilt: -4,
  },
  {
    to: '/polls',
    step: 'Vote',
    text: 'Start a Group Pick and share the link.',
    ink: '#5a3d78',
    shape: 'octagon',
    tilt: 9,
  },
];

// The last stop: an open passport. The left page holds the photo and the way in; the right
// page collects the four steps as visa stamps that land one after another.
export default function ClosingCta() {
  const [ref, inView] = useInView({ threshold: 0.3 });
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="passport-spread">
        <div className="passport-spread__page passport-spread__page--left">
          <p className="passport-spread__issuer">Back of House · Boston food passport</p>
          <div className="passport-spread__id">
            <img className="passport-spread__photo" src={handsGnocchi} alt="" loading="lazy" />
            <dl className="passport-spread__fields">
              <div>
                <dt>Holder</dt>
                <dd>You, hungry</dd>
              </div>
              <div>
                <dt>Valid in</dt>
                <dd>Every Boston kitchen</dd>
              </div>
            </dl>
          </div>
          <StopHeading stop={5} label="Last stop" id="closing-title" title="Hungry? Check first." />
          <Link to="/restaurants" className="btn btn--primary passport-spread__cta">
            Look up a restaurant
          </Link>
          <p className="passport-spread__mrz" aria-hidden="true">
            P&lt;BOS&lt;&lt;BACK&lt;OF&lt;HOUSE&lt;&lt;CHECK&lt;FIRST&lt;&lt;&lt;&lt;&lt;&lt;
          </p>
        </div>

        <div className="passport-spread__page passport-spread__page--right">
          <p className="passport-spread__issuer">Visas · four stops</p>
          <ol
            ref={ref}
            className={inView ? 'passport-spread__visas is-in' : 'passport-spread__visas'}
          >
            {STAMPS.map((s, i) => (
              <li key={s.step} style={{ '--ink': s.ink, '--tilt': `${s.tilt}deg`, '--i': i }}>
                <Link to={s.to} className={`visa visa--${s.shape}`}>
                  <span className="visa__number">{String(i + 1).padStart(2, '0')}</span>
                  <span className="visa__step">{s.step}</span>
                  <span className="visa__text">{s.text}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

// Takes no props.
ClosingCta.propTypes = {};
