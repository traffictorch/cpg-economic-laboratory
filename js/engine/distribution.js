export const BASELINE_INCOME_SHARES = [
  0.045, 0.053, 0.060, 0.068, 0.076, 0.085, 0.095, 0.108, 0.129, 0.281,
];
export const BASELINE_WEALTH_SHARES = [
  0.002, 0.008, 0.015, 0.025, 0.040, 0.060, 0.085, 0.125, 0.200, 0.440,
];
export const MECHANISMS = [
  'universal-cash', 'targeted-bottom', 'proportional', 'shared-services', 'reinvest',
];

export function giniFromShares(shares) {
  const n = shares.length;
  if (n === 0) return 0;
  let gini = 1;
  let cum = 0;
  for (let i = 0; i < n; i++) {
    const fPrev = i / n;
    const fNow = (i + 1) / n;
    const cumPrev = cum;
    cum += shares[i];
    gini -= (fNow - fPrev) * (cum + cumPrev);
  }
  return gini;
}

export function simulateDistribution({
  initialGdp = 100,
  realGdpGrowth = 0.015,
  years = 30,
  initialLabourShare = 0.55,
  finalLabourShare = 0.52,
  householdCapitalShare = 0.50,
  initialEquityShare = 0.10,
  annualInvestmentShare = 0.01,
  annualReturn = 0.05,
  distributionRate = 0.50,
  mechanism = 'universal-cash',
  baselineIncomeShares = BASELINE_INCOME_SHARES,
  baselineWealthShares = BASELINE_WEALTH_SHARES,
}) {
  const nDeciles = baselineIncomeShares.length;
  const baselineWealthGini = giniFromShares(baselineWealthShares);
  let gdp = initialGdp;
  let equity = initialEquityShare * initialGdp;
  const states = [];

  for (let year = 1; year <= years; year++) {
    gdp = gdp * (1 + realGdpGrowth);
    const t = years > 0 ? year / years : 1;
    const labourShare = initialLabourShare + (finalLabourShare - initialLabourShare) * t;
    const capitalShare = 1 - labourShare;

    const baseHouseholdIncome = gdp * (labourShare + householdCapitalShare * capitalShare);
    const baseDecileIncome = baselineIncomeShares.map((s) => baseHouseholdIncome * s);

    const totalReturn = equity * annualReturn;
    const distributedIncome = totalReturn * distributionRate;

    const publicAllocation = new Array(nDeciles).fill(0);
    if (mechanism === 'universal-cash' || mechanism === 'shared-services') {
      const each = distributedIncome / nDeciles;
      for (let i = 0; i < nDeciles; i++) publicAllocation[i] = each;
    } else if (mechanism === 'targeted-bottom') {
      const bottomCount = Math.floor(nDeciles / 2);
      const each = bottomCount > 0 ? distributedIncome / bottomCount : 0;
      for (let i = 0; i < bottomCount; i++) publicAllocation[i] = each;
    } else if (mechanism === 'proportional') {
      for (let i = 0; i < nDeciles; i++) {
        publicAllocation[i] = distributedIncome * baselineIncomeShares[i];
      }
    }

    let decileCashIncome;
    let decileEffectiveIncome;
    if (mechanism === 'shared-services') {
      decileCashIncome = baseDecileIncome.slice();
      decileEffectiveIncome = baseDecileIncome.map((inc, i) => inc + publicAllocation[i]);
    } else {
      decileCashIncome = baseDecileIncome.map((inc, i) => inc + publicAllocation[i]);
      decileEffectiveIncome = decileCashIncome;
    }

    const totalCash = decileCashIncome.reduce((a, b) => a + b, 0);
    const cashShares = decileCashIncome.map((x) => x / totalCash);
    const incomeGini = giniFromShares(cashShares);

    const totalEffective = decileEffectiveIncome.reduce((a, b) => a + b, 0);
    const effectiveShares = decileEffectiveIncome.map((x) => x / totalEffective);
    const effectiveGini = giniFromShares(effectiveShares);

    const bottom50Count = Math.floor(nDeciles / 2);
    const bottom50Share = cashShares.slice(0, bottom50Count).reduce((a, b) => a + b, 0);
    const topDecileShare = cashShares[nDeciles - 1];

    states.push({
      year,
      gdp,
      labourShare,
      capitalShare,
      baseHouseholdIncome,
      totalReturn,
      distributedIncome,
      distributedShareOfGdp: distributedIncome / gdp,
      distributedShareOfHousehold: distributedIncome / baseHouseholdIncome,
      mechanism,
      publicAllocation,
      decileCashIncome,
      decileEffectiveIncome,
      cashShares,
      effectiveShares,
      incomeGini,
      effectiveGini,
      wealthGini: baselineWealthGini,
      bottomDecileShare: cashShares[0],
      topDecileShare,
      topToBottomRatio: cashShares[0] > 0 ? topDecileShare / cashShares[0] : Infinity,
      bottom50Share,
    });

    const retained = totalReturn - distributedIncome;
    equity = equity + retained + annualInvestmentShare * gdp;
  }

  return states;
}
