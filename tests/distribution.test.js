import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  simulateDistribution, giniFromShares,
  BASELINE_INCOME_SHARES, BASELINE_WEALTH_SHARES,
} from '../js/engine/distribution.js';

test('baseline income shares produce Gini around 0.30', () => {
  const g = giniFromShares(BASELINE_INCOME_SHARES);
  assert.ok(g > 0.28 && g < 0.32, `got ${g.toFixed(4)}`);
});

test('baseline wealth shares produce Gini around 0.60', () => {
  const g = giniFromShares(BASELINE_WEALTH_SHARES);
  assert.ok(g > 0.58 && g < 0.62, `got ${g.toFixed(4)}`);
});

test('wealth Gini exceeds income Gini at baseline', () => {
  const incomeG = giniFromShares(BASELINE_INCOME_SHARES);
  const wealthG = giniFromShares(BASELINE_WEALTH_SHARES);
  assert.ok(wealthG > incomeG + 0.2);
});

test('year 30 labour share reaches 52% in baseline', () => {
  const s = simulateDistribution({});
  assert.ok(Math.abs(s.at(-1).labourShare - 0.52) < 1e-9);
});

test('universal cash dividend reduces income Gini relative to reinvest', () => {
  const opts = { initialEquityShare: 0.5, distributionRate: 1.0, years: 30 };
  const reinv = simulateDistribution({ ...opts, mechanism: 'reinvest' });
  const univ = simulateDistribution({ ...opts, mechanism: 'universal-cash' });
  assert.ok(univ.at(-1).incomeGini < reinv.at(-1).incomeGini);
});

test('targeted-bottom reduces income Gini more than universal for same distribution', () => {
  const opts = { initialEquityShare: 0.5, distributionRate: 1.0, years: 30 };
  const univ = simulateDistribution({ ...opts, mechanism: 'universal-cash' });
  const targ = simulateDistribution({ ...opts, mechanism: 'targeted-bottom' });
  assert.ok(targ.at(-1).incomeGini < univ.at(-1).incomeGini);
});

test('proportional distribution produces higher Gini than universal', () => {
  const opts = { initialEquityShare: 0.5, distributionRate: 1.0, years: 30 };
  const univ = simulateDistribution({ ...opts, mechanism: 'universal-cash' });
  const prop = simulateDistribution({ ...opts, mechanism: 'proportional' });
  assert.ok(prop.at(-1).incomeGini > univ.at(-1).incomeGini);
});

test('reinvest leaves Gini at baseline', () => {
  const opts = { initialEquityShare: 0.5, distributionRate: 1.0, years: 30 };
  const reinv = simulateDistribution({ ...opts, mechanism: 'reinvest' });
  const baselineGini = giniFromShares(BASELINE_INCOME_SHARES);
  assert.ok(Math.abs(reinv.at(-1).incomeGini - baselineGini) < 1e-6);
});

test('shared services improves effective Gini but not cash Gini', () => {
  const opts = { initialEquityShare: 0.5, distributionRate: 1.0, years: 30 };
  const reinv = simulateDistribution({ ...opts, mechanism: 'reinvest' });
  const shared = simulateDistribution({ ...opts, mechanism: 'shared-services' });
  assert.ok(Math.abs(shared.at(-1).incomeGini - reinv.at(-1).incomeGini) < 1e-9);
  assert.ok(shared.at(-1).effectiveGini < reinv.at(-1).effectiveGini);
});

test('total distributed income equals sum of decile allocations', () => {
  const s = simulateDistribution({ mechanism: 'universal-cash' });
  for (const year of s) {
    const totalAlloc = year.publicAllocation.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(totalAlloc - year.distributedIncome) < 1e-9);
  }
});

test('bottom 50% share increases with universal dividend vs reinvest', () => {
  const opts = { initialEquityShare: 0.5, distributionRate: 1.0, years: 30 };
  const reinv = simulateDistribution({ ...opts, mechanism: 'reinvest' });
  const univ = simulateDistribution({ ...opts, mechanism: 'universal-cash' });
  assert.ok(univ.at(-1).bottom50Share > reinv.at(-1).bottom50Share);
});
