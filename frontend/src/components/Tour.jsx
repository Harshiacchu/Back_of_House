import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';
import { TOUR_STEPS } from './tourSteps.js';
import './Tour.css';

const SEEN_KEY = 'boh:tour-seen';
export const START_TOUR_EVENT = 'boh:start-tour';
const PAD = 8;
const CARD_W = 340;

const PLANE =
  'M0 -14 L2.5 -5 L13 2 L13 5 L2.5 1.5 L2 9 L6 12 L6 14 L0 12.5 L-6 14 L-6 12 L-2 9 L-2.5 1.5 L-13 5 L-13 2 L-2.5 -5 Z';

const seen = () => {
  try {
    return localStorage.getItem(SEEN_KEY) === 'yes';
  } catch {
    return true;
  }
};
const markSeen = () => {
  try {
    localStorage.setItem(SEEN_KEY, 'yes');
  } catch {
    // Storage can be off (private mode); the tour then just shows again next visit.
  }
};

// Types `text` into a React-controlled input the way a person would, one letter at a time.
function typeInto(input, text) {
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  input.focus();
  let i = 0;
  const id = setInterval(() => {
    i += 1;
    setValue.call(input, text.slice(0, i));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (i >= text.length) clearInterval(id);
  }, 110);
}

// Where the guide card goes: under the lit control if there is room, else above it, kept on
// screen; centred when the step has no control.
function cardPosition(rect, height) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(CARD_W, vw - 24);
  if (!rect) return { width, left: (vw - width) / 2, top: Math.max(24, vh / 2 - height / 2) };
  const left = Math.min(Math.max(12, rect.left + rect.width / 2 - width / 2), vw - width - 12);
  const below = rect.bottom + PAD + 16;
  const top = below + height + 12 < vh ? below : rect.top - PAD - 16 - height;
  return { width, left, top: Math.min(Math.max(12, top), vh - height - 12) };
}

// A first-visit guided tour. Each step lights up one real control and waits for the visitor to
// use it (or to press "Show me", which does it for them); the spotlight flies from control to
// control with the flyover's plane. Shows once; the footer's "Take the tour" starts it again.
export default function Tour() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  // Signed-in visitors get stops on their own pages; guests get a pointer to each instead.
  const steps = useMemo(
    () => TOUR_STEPS.filter((s) => !s.who || s.who === (user ? 'member' : 'guest')),
    [user],
  );
  const [index, setIndex] = useState(null);
  const [rect, setRect] = useState(null);
  const [cardHeight, setCardHeight] = useState(260);
  const cardRef = useRef(null);
  const step = index === null ? null : steps[index];
  const here = step ? step.path.test(pathname) : false;

  const close = useCallback(() => {
    markSeen();
    setIndex(null);
    setRect(null);
  }, []);
  const next = useCallback(() => {
    setIndex((i) => (i === null || i >= steps.length - 1 ? null : i + 1));
  }, [steps]);

  // Start on a first visit to the homepage, and whenever "Take the tour" is pressed.
  useEffect(() => {
    const start = () => {
      if (window.location.pathname !== '/') navigate('/');
      setIndex(0);
    };
    window.addEventListener(START_TOUR_EVENT, start);
    let timer;
    if (pathname === '/' && !seen()) timer = setTimeout(() => setIndex((i) => i ?? 0), 1500);
    return () => {
      window.removeEventListener(START_TOUR_EVENT, start);
      clearTimeout(timer);
    };
    // Only the first page decides the automatic start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (index === steps.length - 1) markSeen();
  }, [index, steps.length]);

  // Follow the lit control as the page scrolls, resizes or animates.
  useLayoutEffect(() => {
    // With no control to light, `lit` below ignores the last rect; keeping it lets the
    // spotlight fly from there when the next control appears.
    if (!step?.target || !here) return undefined;
    let frame;
    let scrolledAt = 0;
    const follow = (now) => {
      frame = requestAnimationFrame(follow);
      const el = document.querySelector(step.target);
      if (!el) return;
      const r = el.getBoundingClientRect();
      // Bring it on screen, and again if a page change scrolled it away mid-flight.
      const offScreen = r.top < 0 || r.bottom > window.innerHeight;
      if (offScreen && now - scrolledAt > 900) {
        scrolledAt = now;
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      setRect((old) =>
        old &&
        Math.abs(old.left - r.left) < 0.5 &&
        Math.abs(old.top - r.top) < 0.5 &&
        old.width === r.width &&
        old.height === r.height
          ? old
          : { left: r.left, top: r.top, width: r.width, height: r.height, bottom: r.bottom },
      );
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [step, here]);

  // Move to the next step once the visitor does what this one asks.
  useEffect(() => {
    if (!step?.target || !here || step.action === 'next') return undefined;
    const matches = (event) => event.target instanceof Element && event.target.closest(step.target);
    let timer;
    const onClick = (event) => {
      // Straight away: a click that changes page would otherwise cancel a delayed advance.
      if (step.action === 'click' && matches(event)) next();
    };
    const onInput = (event) => {
      if (step.action === 'type' && matches(event) && event.target.value.trim().length >= 3) {
        clearTimeout(timer);
        timer = setTimeout(next, 900);
      }
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onInput, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('input', onInput, true);
      clearTimeout(timer);
    };
  }, [step, here, next]);

  // Measure the card, so it can sit clear of the control it points at.
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(() => setCardHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [index]);

  // The card takes focus at each step so screen readers announce it; Escape ends the tour.
  useEffect(() => {
    if (step) cardRef.current?.focus({ preventScroll: true });
  }, [step, here]);
  useEffect(() => {
    if (!step) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [step, close]);

  if (!step) return null;

  function showMe() {
    const el = document.querySelector(step.target);
    if (!el) return;
    if (step.action === 'type') typeInto(el, step.demo);
    else el.click();
  }

  const lit = here && step.target ? rect : null;
  const card = cardPosition(lit, cardHeight);
  const last = index === steps.length - 1;
  let nextLabel = 'Next';
  if (index === 0) nextLabel = 'Start the tour';
  else if (last) nextLabel = 'Finish';

  return (
    <div className="tour">
      <div
        className={lit ? 'tour__spotlight' : 'tour__spotlight tour__spotlight--none'}
        style={
          lit
            ? {
                left: lit.left - PAD,
                top: lit.top - PAD,
                width: lit.width + PAD * 2,
                height: lit.height + PAD * 2,
              }
            : undefined
        }
        aria-hidden="true"
      >
        <svg className="tour__plane" viewBox="-15 -15 30 30">
          <path d={PLANE} transform="rotate(45)" />
        </svg>
      </div>

      <div
        ref={cardRef}
        className="tour__card"
        role="dialog"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        tabIndex={-1}
        style={{ left: card.left, top: card.top, width: card.width }}
      >
        <div className="tour__band">
          <span>Your itinerary</span>
          <span>
            Stop {index + 1} of {steps.length}
          </span>
        </div>
        <span className="tour__progress" style={{ '--done': (index + 1) / steps.length }} />
        <h2 id="tour-title" className="tour__title">
          {step.title}
        </h2>
        <p id="tour-body" className="tour__body">
          {here || !step.go
            ? step.body
            : 'This stop is on another page. Take me there to carry on.'}
        </p>
        {here && step.action && step.action !== 'next' && (
          <p className="tour__todo">
            {step.action === 'type'
              ? 'Your turn: type in the lit box.'
              : 'Your turn: press the lit button.'}
          </p>
        )}
        <div className="tour__actions">
          <button type="button" className="btn btn--ghost btn--small tour__skip" onClick={close}>
            {last ? 'Close' : 'Skip tour'}
          </button>
          {!here && step.go ? (
            <button
              type="button"
              className="btn btn--primary btn--small"
              onClick={() => navigate(step.go)}
            >
              Take me there
            </button>
          ) : (
            <>
              {step.action && step.action !== 'next' && (
                <button type="button" className="btn btn--ghost btn--small" onClick={showMe}>
                  Show me
                </button>
              )}
              {(!step.action || step.action === 'next') && (
                <button
                  type="button"
                  className="btn btn--primary btn--small"
                  onClick={last ? close : next}
                >
                  {nextLabel}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Takes no props.
Tour.propTypes = {};
