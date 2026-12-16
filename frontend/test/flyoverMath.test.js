import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  bandOf,
  latestScores,
  neighborhoodStats,
  projectPoint,
  tourOrder,
} from '../src/features/intro/flyoverMath.js';

const heatmap = {
  hoods: ['North End', 'Fenway'],
  points: [
    [-71.055, 42.365, 0],
    [-71.054, 42.364, 0],
    [-71.1, 42.345, 1],
  ],
  quarters: [
    { label: '2025 Q4', cells: [0, 60, 1, 0] },
    { label: '2026 Q1', cells: [0, 0, 2, 30] },
  ],
};

describe('flyover maths', () => {
  it('bands scores the same way as the rest of the site', () => {
    assert.equal(bandOf(0), 'clean');
    assert.equal(bandOf(20), 'minor');
    assert.equal(bandOf(50), 'serious');
  });

  it("keeps each kitchen's latest score", () => {
    assert.deepEqual(latestScores(heatmap), [0, 0, 30]);
  });

  it('counts kitchens per neighborhood', () => {
    const stats = neighborhoodStats(heatmap, latestScores(heatmap));
    const northEnd = stats.find((s) => s.name === 'North End');
    assert.equal(northEnd.kitchens, 2);
    assert.equal(northEnd.clean, 2);
    assert.equal(northEnd.serious, 0);
  });

  it('starts the tour in the North End and visits every stop once', () => {
    const stops = [
      { name: 'Fenway', x: 0, y: 0 },
      { name: 'North End', x: 100, y: 0 },
      { name: 'Downtown', x: 90, y: 10 },
    ];
    const order = tourOrder(stops).map((s) => s.name);
    assert.equal(order[0], 'North End');
    assert.deepEqual([...order].sort(), ['Downtown', 'Fenway', 'North End']);
    assert.equal(order[1], 'Downtown', 'nearest neighbour next');
  });

  it('projects the camera centre onto its anchor when flat', () => {
    const camera = { cx: 500, cy: 500, ax: 300, ay: 200, zoom: 1, spin: 0, tilt: 0 };
    const p = projectPoint(camera, [300, 200], 500, 500);
    assert.ok(Math.abs(p.x - 300) < 1e-6 && Math.abs(p.y - 200) < 1e-6);
  });
});
