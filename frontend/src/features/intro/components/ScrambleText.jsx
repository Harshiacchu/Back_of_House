import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-';
const DURATION_MS = 1100;

const scrambled = (text, revealed) =>
  [...text]
    .map((ch, i) => {
      if (i < revealed || ch === ' ') return ch;
      return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    })
    .join('');

// Shows `from` (an inspector's code) until `active`, then decodes it into `text` letter by
// letter. Screen readers get the plain sentence only; the effect is aria-hidden.
export default function ScrambleText({ text, from, active, delay = 0 }) {
  const [shown, setShown] = useState(from);

  useEffect(() => {
    if (!active) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = setTimeout(() => setShown(text), 0);
      return () => clearTimeout(id);
    }
    let frame;
    let start;
    const tick = (now) => {
      start ??= now + delay;
      const t = Math.max(0, Math.min(1, (now - start) / DURATION_MS));
      setShown(t >= 1 ? text : scrambled(text, Math.floor(text.length * t)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, text, delay]);

  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="visually-hidden">{text}</span>
    </>
  );
}

ScrambleText.propTypes = {
  text: PropTypes.string.isRequired,
  from: PropTypes.string.isRequired,
  active: PropTypes.bool.isRequired,
  // Milliseconds to wait before decoding starts.
  delay: PropTypes.number,
};
