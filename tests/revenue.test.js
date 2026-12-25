import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulateRevenue } from '../js/engine/revenue.js';

test('baseline year 30 matches Appendix B benchmarks', () => {
  const states = simulateRevenue({});
  const y30 = states.at(-1);
  assert.ok(Math.abs(y30.gdp - 156.3) < 1.5, `gdp ${y30.gdp}`);
  assert.ok(Math.abs(y30.taxShare - 0.252) < 0.005, `tax share ${y30.taxShare}`);
  assert.ok(Math.abs(y30.distributedShare - 0.0119) < 0.002, `dist share ${y30.distributedShare}`);
  assert.ok(Math.abs(y30.primaryBalanceShare - 0.0039) < 0.002, `pb ${y30.primaryBalanceShare}`);
});

test('initial primary balance is about -0.25% of GDP', () => {
  const states = simulateRevenue({});
  const y1 = states[0];
  assert.ok(Math.abs(y1.primaryBalanceShare - (-0.0025)) < 0.001);
});

test('low capital-tax capture (50%) produces about -4.41% primary balance', () => {
  const states = simulateRevenue({ capitalCapture: 0.5 });
  const y30 = states.at(-1);
  assert.ok(Math.abs(y30.primaryBalanceShare - (-0.0441)) < 0.004, `pb ${y30.primaryBalanceShare}`);
});

test('faster AI adoption (45% labour share) produces about -0.31% primary balance', () => {
  const states = simulateRevenue({ finalLabourShare: 0.45 });
  const y30 = states.at(-1);
  assert.ok(Math.abs(y30.primaryBalanceShare - (-0.0031)) < 0.002, `pb ${y30.primaryBalanceShare}`);
});

test('low return (3%) produces about -0.21% primary balance', () => {
  const states = simulateRevenue({ annualReturn: 0.03 });
  const y30 = states.at(-1);
  assert.ok(Math.abs(y30.primaryBalanceShare - (-0.0021)) < 0.002, `pb ${y30.primaryBalanceShare}`);
});

test('productivity saving of 1% of public spending produces about +0.64%', () => {
  const states = simulateRevenue({ productivitySavingRate: 0.01 });
  const y30 = states.at(-1);
  assert.ok(Math.abs(y30.primaryBalanceShare - 0.0064) < 0.002, `pb ${y30.primaryBalanceShare}`);
});

test('retained income never enters the primary balance', () => {
  const states = simulateRevenue({});
  for (const s of states) {
    const expected = s.taxRevenue + s.distributedIncome + s.productivitySaving
                   - s.publicSpending - s.newInvestment;
    assert.ok(Math.abs(s.primaryBalance - expected) < 1e-9);
  }
});
