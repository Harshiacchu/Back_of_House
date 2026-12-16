import cooks1930 from '../../../assets/photos/cooks-1930.webp';
import { useInView } from '../../../hooks/useInView.js';
import ScrambleText from './ScrambleText.jsx';
import StopHeading from './StopHeading.jsx';
import './DecodeSection.css';

// Sections of the FDA Food Code that Boston inspectors cite, and what they mean.
const SAMPLES = [
  { code: '3-501.16', plain: 'Hot food wasn’t kept hot enough.', tone: 'high' },
  { code: '6-501.111', plain: 'Signs of pests in the kitchen.', tone: 'high' },
  { code: '5-205.11', plain: 'The hand sink was blocked.', tone: 'medium' },
  { code: '2-402.11', plain: 'A cook wasn’t wearing a hair restraint.', tone: 'low' },
];
const TONE = { low: 'Minor', medium: 'Concern', high: 'Serious' };

// Stop 2, an airport departures board: each inspector's code flips over into plain English,
// and its status turns to "Decoded" as it lands.
export default function DecodeSection() {
  const [ref, inView] = useInView({ threshold: 0.3 });
  return (
    <section className="decode" aria-labelledby="decode-title">
      <StopHeading
        stop={2}
        label="The paperwork"
        id="decode-title"
        title="Decoded."
        lead="Inspection reports are written for inspectors, not for you. We translate every violation into a sentence a human can read."
      />
      <div className="decode__body">
        <figure className="decode__photo">
          <img
            src={cooks1930}
            alt="Two cooks in white uniforms at a restaurant stove, 1930"
            loading="lazy"
            decoding="async"
          />
          <figcaption>
            Kitchens have been inspected for a century. The paperwork shows it.
          </figcaption>
        </figure>

        <div ref={ref} className={inView ? 'decode__board is-in' : 'decode__board'}>
          <div className="decode__board-head" aria-hidden="true">
            <span>Arrivals · Boston kitchens</span>
            <span className="decode__clock">Live</span>
          </div>
          <table className="decode__table">
            <caption className="visually-hidden">Inspector codes and what they mean</caption>
            <thead>
              <tr>
                <th scope="col">Code</th>
                <th scope="col">Means</th>
                <th scope="col">Severity</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLES.map((sample, i) => (
                <tr key={sample.code} className="decode__row" style={{ '--i': i }}>
                  <td>
                    <code className="decode__code">{sample.code}</code>
                  </td>
                  <td className="decode__plain">
                    <ScrambleText
                      text={sample.plain}
                      from={sample.code}
                      active={inView}
                      delay={i * 260}
                    />
                  </td>
                  <td>
                    <span className={`decode__status decode__status--${sample.tone}`}>
                      {TONE[sample.tone]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// Takes no props.
DecodeSection.propTypes = {};
