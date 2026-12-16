import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { headlineScore, scoreInspection } from '../../src/features/restaurants/scoring/severity.js';
import { computeTrajectory } from '../../src/features/restaurants/scoring/trajectory.js';

const inspections = (...scores) => scores.map((severityScore) => ({ severityScore }));

describe('scoreInspection', () => {
  it('is 0 for a clean inspection', () => {
    assert.equal(scoreInspection([]), 0);
  });

  it('weights pests and temperature above other problems', () => {
    assert.equal(scoreInspection([{ level: 'Serious', category: 'pests' }]), 16);
    assert.equal(scoreInspection([{ level: 'Serious', category: 'temperature' }]), 13);
    assert.equal(scoreInspection([{ level: 'Serious', category: 'other' }]), 10);
  });

  it('never goes above 100', () => {
    const many = Array.from({ length: 30 }, () => ({ level: 'Serious', category: 'pests' }));
    assert.equal(scoreInspection(many), 100);
  });

  it('ignores unknown levels', () => {
    assert.equal(scoreInspection([{ level: 'Unknown', category: 'pests' }]), 0);
  });
});

describe('headlineScore', () => {
  it('is the worst of the three most recent inspections', () => {
    assert.equal(headlineScore(inspections(0, 40, 10, 90)), 40);
  });

  it('is null with no inspections', () => {
    assert.equal(headlineScore([]), null);
  });
});

describe('computeTrajectory', () => {
  it('needs at least three inspections', () => {
    assert.equal(computeTrajectory(inspections(50, 0)), null);
  });

  it('reads falling scores as Improving and rising ones as Slipping', () => {
    assert.equal(computeTrajectory(inspections(60, 40, 20, 0)), 'Improving');
    assert.equal(computeTrajectory(inspections(0, 20, 40, 60)), 'Slipping');
  });

  it('calls small wobbles Steady', () => {
    assert.equal(computeTrajectory(inspections(10, 12, 9, 11)), 'Steady');
  });

  it('only looks at the last six inspections', () => {
    assert.equal(computeTrajectory(inspections(90, 90, 90, 0, 0, 0, 0, 0, 0)), 'Steady');
  });
});
