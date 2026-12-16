import { Link } from 'react-router-dom';

import handsGnocchi from '../../../assets/photos/hands-gnocchi.webp';
import CityMotif from '../../../components/CityMotif.jsx';
import { useInView } from '../../../hooks/useInView.js';
import StopHeading from './StopHeading.jsx';
import './ClosingCta.css';

const STEPS = [
  'Search Kitchen Reports by name, neighborhood or trajectory.',
  'Open a restaurant to read its decoded inspections.',
  'Sign in to keep a Visit Log and My Spots lists.',
  'Start a Group Pick and share the link.',
];

// The last stop: four steps laid out as the final legs of the route, then the way in.
export default function ClosingCta() {
  const [ref, inView] = useInView({ threshold: 0.3 });
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="closing__card">
        <CityMotif className="closing__map" />
        <div className="closing__head">
          <img className="closing__photo" src={handsGnocchi} alt="" loading="lazy" />
          <StopHeading stop={5} label="Last stop" id="closing-title" title="Hungry? Check first." />
        </div>
        <ol ref={ref} className={inView ? 'closing__steps is-in' : 'closing__steps'}>
          {STEPS.map((step, i) => (
            <li key={step} style={{ '--i': i }}>
              <span className="closing__number" aria-hidden="true">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <Link to="/restaurants" className="btn btn--primary closing__cta">
          Look up a restaurant
        </Link>
      </div>
    </section>
  );
}

// Takes no props.
ClosingCta.propTypes = {};
