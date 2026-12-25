import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulateGovernance, governanceScore } from '../js/engine/governance.js';

const clean = {
  transparency: 1,
  independentOversight: 1,
  accountability: 1,
  politicalInterference: 0,
  corruptionExposure: 0,
  investmentMisallocation: 0,
};

test('governance score is 100 for full safeguards and 0 for worst-case capture', () => {
  assert.equal(governanceScore({
    transparency: 1, independentOversight: 1, accountability: 1,
    politicalInterference: 0, corruptionExposure: 0, investmentMisallocation: 0,
  }), 100);
  assert.equal(governanceScore({
    transparency: 0, independentOversight: 0, accountability: 0,
    politicalInterference: 1, corruptionExposure: 1, investmentMisallocation: 1,
  }), 0);
});

test('clean safeguards reproduce pure equity arithmetic', () => {
  const s = simulateGovernance({
    ...clean,
    initialEquity: 100,
    annualInvestment: 10,
    annualReturn: 0.05,
    distributionRate: 0.5,
    years: 1,
  });
  const y1 = s[0];
  assert.equal(y1.effectiveReturnRate, 0.05);
  assert.equal(y1.effectiveMisallocation, 0);
  assert.equal(y1.principalRaid, 0);
  assert.equal(y1.effectiveDistributionRate, 0.5);
  assert.ok(Math.abs(y1.closingEquity - 112.5) < 1e-9);
});

test('corruption exposure reduces effective return and closing equity', () => {
  const base = simulateGovernance({ ...clean, years: 10 });
  const corrupt = simulateGovernance({
    ...clean, corruptionExposure: 0.8, transparency: 0.2, years: 10,
  });
  assert.ok(corrupt[0].effectiveReturnRate < base[0].effectiveReturnRate);
  assert.ok(corrupt.at(-1).closingEquity < base.at(-1).closingEquity);
});

test('political interference with low oversight raises effective misallocation', () => {
  const base = simulateGovernance({ ...clean, years: 1 });
  const captured = simulateGovernance({
    ...clean, politicalInterference: 0.8, independentOversight: 0.1, years: 1,
  });
  assert.ok(captured[0].effectiveMisallocation > base[0].effectiveMisallocation);
  assert.ok(captured[0].effectiveMisallocation <= 1);
});

test('low accountability increases principal raids', () => {
  const highAcc = simulateGovernance({
    ...clean, politicalInterference: 0.8, accountability: 0.9, years: 5,
  });
  const lowAcc = simulateGovernance({
    ...clean, politicalInterference: 0.8, accountability: 0.1, years: 5,
  });
  assert.ok(lowAcc.at(-1).cumulativeRaids > highAcc.at(-1).cumulativeRaids);
});

test('captured fund underperforms a static subsidy within 30 years', () => {
  const s = simulateGovernance({
    transparency: 0.1,
    independentOversight: 0.1,
    accountability: 0.1,
    politicalInterference: 0.9,
    corruptionExposure: 0.8,
    investmentMisallocation: 0.8,
    years: 30,
  });
  assert.ok(s.at(-1).closingEquity < 100);
});

test('strong safeguards outperform weak institutions', () => {
  const strong = simulateGovernance({ ...clean, years: 30 });
  const weak = simulateGovernance({
    transparency: 0.25,
    independentOversight: 0.25,
    accountability: 0.25,
    politicalInterference: 0.7,
    corruptionExposure: 0.7,
    investmentMisallocation: 0.6,
    years: 30,
  });
  assert.ok(strong.at(-1).closingEquity > weak.at(-1).closingEquity);
});

test('scandal shock reduces equity relative to no shock', () => {
  const noShock = simulateGovernance({ ...clean, shockYear: 0, years: 15 });
  const shocked = simulateGovernance({
    ...clean, shockYear: 10, shockLossRate: 0.30, years: 15,
  });
  assert.ok(shocked[9].shockLoss > 0);
  assert.ok(shocked.at(-1).closingEquity < noShock.at(-1).closingEquity);
});

test('no distribution is paid when gross return is negative', () => {
  const s = simulateGovernance({
    transparency: 0.1,
    independentOversight: 0.1,
    accountability: 0.1,
    politicalInterference: 0.9,
    corruptionExposure: 0.9,
    investmentMisallocation: 0.5,
    years: 5,
  });
  for (const y of s) {
    if (y.grossReturn <= 0) assert.equal(y.distributedIncome, 0);
  }
});

test('cumulative misallocation loss equals sum of annual losses', () => {
  const s = simulateGovernance({
    ...clean, investmentMisallocation: 0.8, independentOversight: 0.1, years: 10,
  });
  const total = s.reduce((a, y) => a + y.misallocationLoss, 0);
  assert.ok(Math.abs(s.at(-1).cumulativeMisallocationLoss - total) < 1e-9);
});
