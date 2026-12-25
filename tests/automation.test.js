import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulateAutomation } from '../js/engine/automation.js';

test('baseline year 30 labour share is about 52%', () => {
  const s = simulateAutomation({});
  assert.ok(Math.abs(s.at(-1).labourShare - 0.52) < 1e-9);
});

test('fast AI (100% adoption) year 30 labour share is about 45%', () => {
  const s = simulateAutomation({ finalAdoption: 1.0 });
  assert.ok(Math.abs(s.at(-1).labourShare - 0.45) < 1e-9);
});

test('capital and labour shares sum to 1 every year', () => {
  const s = simulateAutomation({});
  for (const x of s) assert.ok(Math.abs(x.labourShare + x.capitalShare - 1) < 1e-12);
});

test('higher retraining reduces the displaced pool', () => {
  const low = simulateAutomation({ finalAdoption: 1.0, retrainingRate: 0.05 }).at(-1);
  const high = simulateAutomation({ finalAdoption: 1.0, retrainingRate: 0.50 }).at(-1);
  assert.ok(high.displacedPool < low.displacedPool);
});

test('zero retraining and zero job creation accumulates all gross displacement', () => {
  const s = simulateAutomation({
    finalAdoption: 1.0,
    retrainingRate: 0,
    newJobCreationPerFullAdoption: 0,
  });
  const totalDisplaced = s.reduce((a, x) => a + x.grossDisplaced, 0);
  assert.ok(Math.abs(s.at(-1).displacedPool - totalDisplaced) < 1e-6);
});

test('fast AI without productivity uplift produces a negative wage gap', () => {
  const s = simulateAutomation({
    finalAdoption: 1.0,
    productivityUpliftPerFullAdoption: 0,
  });
  assert.ok(s.at(-1).wageGapShare < 0);
});

test('productivity growth rises with adoption', () => {
  const s = simulateAutomation({});
  assert.ok(s.at(-1).productivityGrowth > s[0].productivityGrowth);
});
