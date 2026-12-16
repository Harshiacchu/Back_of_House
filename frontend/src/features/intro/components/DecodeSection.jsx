import cooks1930 from '../../../assets/photos/cooks-1930.webp';
import { useInView } from '../../../hooks/useInView.js';
import ScrambleText from './ScrambleText.jsx';
import StopHeading from './StopHeading.jsx';
import './DecodeSection.css';

// Sections of the FDA Food Code that Boston inspectors cite, and what they mean.
const SAMPLES = [
  { code: '3-501.16', plain: 'Hot food wasn’t kept hot enough.' },
  { code: '6-501.111', plain: 'Signs of pests in the kitchen.' },
  { code: '5-205.11', plain: 'The hand sink was blocked.' },
  { code: '2-402.11', plain: 'A cook wasn’t wearing a hair restraint.' },
];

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

        <ul ref={ref} className={inView ? 'decode__rows is-in' : 'decode__rows'}>
          {SAMPLES.map((sample, i) => (
            <li key={sample.code} className="decode__row" style={{ '--i': i }}>
              <code className="decode__code">Food Code {sample.code}</code>
              <span className="decode__plain">
                <ScrambleText
                  text={sample.plain}
                  from={sample.code}
                  active={inView}
                  delay={i * 220}
                />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Takes no props.
DecodeSection.propTypes = {};
