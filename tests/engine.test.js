import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulateEquity, subsidyScenario, publicNetWorth } from '../js/engine/equity.js';
import { primaryBalance } from '../js/engine/accounting.js';

test('accounting identity: distributed + retained = total return', () => {
  const states = simulateEquity({
    initialEquity: 100, annualInvestment: 10, annualReturn: 0.05,
    distributionRate: 0.5, years: 30,
  });
  for (const s of states) {
    assert.ok(Math.abs(s.distributedIncome + s.retainedIncome - s.totalReturn) < 1e-9);
  }
});

test('distribution rate 1 means flat closing equity', () => {
  const states = simulateEquity({
    initialEquity: 100, annualReturn: 0.05, distributionRate: 1, years: 10,
  });
  assert.ok(Math.abs(states.at(-1).closingEquity - 100) < 1e-9);
});

test('distribution rate 0 means full compounding at the return', () => {
  const states = simulateEquity({
    initialEquity: 100, annualReturn: 0.05, distributionRate: 0, years: 30,
  });
  const expected = 100 * Math.pow(1.05, 30);
  assert.ok(Math.abs(states.at(-1).closingEquity - expected) < 1e-6);
});

test('low return with compounding debt interest produces negative public net worth', () => {
  const equity = simulateEquity({
    initialEquity: 100, annualReturn: 0.02, distributionRate: 0.5, years: 30,
  });
  const debtFinal = 100 * Math.pow(1.04, 30);
  const nw = publicNetWorth(equity, debtFinal).at(-1).netWorth;
  assert.ok(nw < 0);
});

test('a large loss year pushes equity below a static subsidy', () => {
  const returns = Array(30).fill(0.03);
  returns[9] = -0.40;
  const equity = simulateEquity({
    initialEquity: 100, annualReturns: returns, distributionRate: 0.5, years: 30,
  });
  const minClosing = Math.min(...equity.map((s) => s.closingEquity));
  assert.ok(minClosing < 100);
});

test('subsidy scenario has no financial return', () => {
  const states = subsidyScenario({ capital: 100, years: 30 });
  assert.ok(states.every((s) => s.closingEquity === 100 && s.distributedIncome === 0));
});

test('primary balance excludes retained income by construction', () => {
  const pb = primaryBalance({
    taxRevenue: 25, distributedIncome: 2, productivitySaving: 1,
    publicSpending: 25, newInvestment: 1,
  });
  assert.equal(pb, 2);
});
