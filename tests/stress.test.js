import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulateStress, simulateStressPath } from '../js/engine/stress.js';

test('zero shocks make baseline and stressed paths identical', () => {
  const { baseline, stressed } = simulateStress({
    enableShocks: false,
    recessionGdpDrop: 0,
    postShockGrowthDrag: 0,
    interestRateShock: 0,
    assetCrashDrop: 0,
    returnHaircut: 0,
    capitalCaptureDrop: 0,
    automationDisplacementShock: 0,
    governanceShock: 0,
    labourShareShockDrop: 0,
    stabilizerSpendingBoost: 0,
    investmentCutRatio: 0,
  });
  assert.ok(Math.abs(baseline.at(-1).gdp - stressed.at(-1).gdp) < 1e-9);
  assert.ok(Math.abs(baseline.at(-1).netWorth - stressed.at(-1).netWorth) < 1e-9);
});

test('default shock lowers year-30 GDP versus baseline', () => {
  const { summary } = simulateStress({});
  assert.ok(summary.gdpLossPct < -0.10, `gdp loss ${summary.gdpLossPct}`);
});

test('shock crash loss equals assetCrashDrop times shock-year opening equity', () => {
  const { summary } = simulateStress({ assetCrashDrop: 0.30, shockYear: 10 });
  assert.ok(Math.abs(summary.shockYearCrashLoss - summary.shockYearOpeningEquity * 0.30) < 1e-6);
});

test('default shock lowers final public equity and net worth', () => {
  const { summary } = simulateStress({});
  assert.ok(summary.stressedFinalEquity < summary.baselineFinalEquity);
  assert.ok(summary.stressedFinalNetWorth < summary.baselineFinalNetWorth);
});

test('default shock raises final public debt via interest shock and lower revenue', () => {
  const { summary } = simulateStress({});
  assert.ok(summary.stressedFinalDebt > summary.baselineFinalDebt);
});

test('default shock worsens final primary balance share', () => {
  const { summary } = simulateStress({});
  assert.ok(summary.stressedFinalPrimaryShare < summary.baselineFinalPrimaryShare);
});

test('automation shock raises peak employment loss above baseline', () => {
  const { summary } = simulateStress({ automationDisplacementShock: 0.20 });
  assert.ok(summary.peakEmploymentLoss > summary.baselinePeakEmploymentLoss);
});

test('capital capture drop reduces tax revenue after shock year', () => {
  const base = simulateStressPath({ enableShocks: false });
  const shock = simulateStressPath({ enableShocks: true, capitalCaptureDrop: 0.50, shockYear: 10 });
  assert.ok(shock[10].taxRevenue < base[10].taxRevenue);
});

test('higher interest rate shock increases debt after shock year', () => {
  const low = simulateStress({ interestRateShock: 0.01 });
  const high = simulateStress({ interestRateShock: 0.06 });
  assert.ok(high.summary.stressedFinalDebt > low.summary.stressedFinalDebt);
});

test('governance shock reduces effective return after shock year', () => {
  const noGov = simulateStressPath({ enableShocks: true, governanceShock: 0 });
  const gov = simulateStressPath({ enableShocks: true, governanceShock: 0.5 });
  assert.ok(gov[10].effectiveReturnRate < noGov[10].effectiveReturnRate);
});

test('equity evolution identity holds when closing equity is above zero', () => {
  const states = simulateStressPath({ enableShocks: true });
  for (const s of states) {
    const raw = s.equityAfterCrash + s.retainedIncome + s.newInvestment - s.crisisRaid;
    if (raw > 0) {
      assert.ok(Math.abs(s.closingEquity - raw) < 1e-9);
    } else {
      assert.equal(s.closingEquity, 0);
    }
  }
});

test('severe combined shock with zero initial debt still produces lower net worth than baseline', () => {
  const { summary } = simulateStress({
    initialDebtShare: 0,
    recessionGdpDrop: 0.15,
    assetCrashDrop: 0.50,
    returnHaircut: 0.04,
    capitalCaptureDrop: 0.50,
    interestRateShock: 0.05,
  });
  assert.ok(summary.baselineFinalNetWorth > 0);
  assert.ok(summary.stressedFinalNetWorth < summary.baselineFinalNetWorth);
});
