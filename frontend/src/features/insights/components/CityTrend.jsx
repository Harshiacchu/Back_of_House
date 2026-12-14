import PropTypes from 'prop-types';
import { useState } from 'react';

import { quarterStatShape } from '../insightShapes.js';
import './CityTrend.css';

const W = 720;
const H = 260;
const PAD = { top: 20, right: 24, bottom: 34, left: 44 };
const METRICS = {
  avgScore: {
    label: 'Average score',
    describe: 'Average severity score of every inspection that quarter. Lower is cleaner.',
    max: (values) => Math.ceil((Math.max(...values) + 2) / 5) * 5,
    format: (v) => v.toFixed(1),
  },
  passShare: {
    label: 'Passed',
    describe: 'Share of inspections that passed. Most failures are fixed at a follow-up visit.',
    max: () => 100,
    format: (v) => `${Math.round(v)}%`,
  },
};

// Citywide inspections over time, one point per quarter, with a hover readout and a table.
export default function CityTrend({ quarters }) {
  const [metric, setMetric] = useState('avgScore');
  const [hover, setHover] = useState(null);
  const m = METRICS[metric];
  const values = quarters.map((q) => q[metric]);
  const top = m.max(values);
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const step = innerW / Math.max(1, quarters.length - 1);
  const x = (i) => PAD.left + i * step;
  const y = (v) => PAD.top + innerH - (v / top) * innerH;
  const ticks = [0, top / 2, top];
  const done = quarters.filter((q) => !q.partial);
  const path = (list, offset = 0) =>
    list.map((q, i) => `${i ? 'L' : 'M'}${x(i + offset)},${y(q[metric])}`).join(' ');
  const last = quarters.length - 1;
  const partialTail =
    quarters.at(-1)?.partial && last > 0
      ? `M${x(last - 1)},${y(values[last - 1])} L${x(last)},${y(values[last])}`
      : null;
  const shown = hover ?? last;

  return (
    <figure className="city-trend">
      <div className="city-trend__head">
        <div className="city-trend__toggle" role="group" aria-label="Measure">
          {Object.entries(METRICS).map(([key, def]) => (
            <button
              key={key}
              type="button"
              aria-pressed={metric === key}
              onClick={() => setMetric(key)}
            >
              {def.label}
            </button>
          ))}
        </div>
        <p className="city-trend__readout" aria-live="polite">
          <strong>{quarters[shown] && m.format(quarters[shown][metric])}</strong>{' '}
          {quarters[shown]?.label}
          {quarters[shown]?.partial && ' (so far)'} ·{' '}
          {quarters[shown]?.inspections.toLocaleString()} inspections
        </p>
      </div>

      <svg
        className="city-trend__chart"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${m.label} by quarter, ${quarters[0]?.label} to ${quarters.at(-1)?.label}. The table below lists every value.`}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              className="city-trend__grid"
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(t)}
              y2={y(t)}
            />
            <text
              className="city-trend__tick"
              x={PAD.left - 8}
              y={y(t)}
              dy="0.32em"
              textAnchor="end"
            >
              {m.format(t)}
            </text>
          </g>
        ))}
        {quarters.map((q, i) =>
          q.label.endsWith('Q1') ? (
            <text
              key={q.label}
              className="city-trend__tick"
              x={x(i)}
              y={H - 10}
              textAnchor="middle"
            >
              {q.label.slice(0, 4)}
            </text>
          ) : null,
        )}
        {hover !== null && (
          <line
            className="city-trend__cross"
            x1={x(hover)}
            x2={x(hover)}
            y1={PAD.top}
            y2={PAD.top + innerH}
          />
        )}
        <path className="city-trend__line" d={path(done)} />
        {partialTail && (
          <path className="city-trend__line city-trend__line--partial" d={partialTail} />
        )}
        {quarters.map((q, i) => (
          <circle
            key={q.label}
            className={`city-trend__dot${q.partial ? ' city-trend__dot--partial' : ''}${
              i === shown ? ' city-trend__dot--on' : ''
            }`}
            cx={x(i)}
            cy={y(q[metric])}
            r={i === shown ? 6 : 4}
          />
        ))}
        {quarters.map((q, i) => (
          <rect
            key={q.label}
            className="city-trend__hit"
            x={x(i) - step / 2}
            y={PAD.top}
            width={step}
            height={innerH}
            onMouseEnter={() => setHover(i)}
          />
        ))}
      </svg>

      <figcaption className="city-trend__caption">{m.describe}</figcaption>

      <details className="city-trend__table">
        <summary>Show the numbers</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Quarter</th>
              <th scope="col">Inspections</th>
              <th scope="col">Average score</th>
              <th scope="col">Passed</th>
            </tr>
          </thead>
          <tbody>
            {quarters.map((q) => (
              <tr key={q.label}>
                <th scope="row">
                  {q.label}
                  {q.partial && ' (so far)'}
                </th>
                <td>{q.inspections.toLocaleString()}</td>
                <td>{METRICS.avgScore.format(q.avgScore)}</td>
                <td>{METRICS.passShare.format(q.passShare)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

CityTrend.propTypes = {
  quarters: PropTypes.arrayOf(quarterStatShape).isRequired,
};
