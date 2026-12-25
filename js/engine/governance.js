export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function governanceScore({
  transparency = 0.7,
  independentOversight = 0.7,
  accountability = 0.7,
  politicalInterference = 0.2,
  corruptionExposure = 0.2,
  investmentMisallocation = 0.2,
}) {
  const safeguards = (
    clamp(transparency, 0, 1) +
    clamp(independentOversight, 0, 1) +
    clamp(accountability, 0, 1)
  ) / 3;
  const risks = (
    clamp(politicalInterference, 0, 1) +
    clamp(corruptionExposure, 0, 1) +
    clamp(investmentMisallocation, 0, 1)
  ) / 3;
  return clamp(50 + (safeguards - risks) * 50, 0, 100);
}

export function simulateGovernance({
  initialEquity = 100,
  annualInvestment = 10,
  annualReturn = 0.05,
  distributionRate = 0.5,
  years = 30,
  initialDebt = 0,
  debtRate = 0.04,
  transparency = 0.70,
  independentOversight = 0.70,
  accountability = 0.70,
  politicalInterference = 0.20,
  corruptionExposure = 0.20,
  investmentMisallocation = 0.20,
  shockYear = 0,
  shockLossRate = 0.30,
}) {
  const t = clamp(transparency, 0, 1);
  const o = clamp(independentOversight, 0, 1);
  const a = clamp(accountability, 0, 1);
  const p = clamp(politicalInterference, 0, 1);
  const c = clamp(corruptionExposure, 0, 1);
  const m = clamp(investmentMisallocation, 0, 1);

  const score = governanceScore({
    transparency: t,
    independentOversight: o,
    accountability: a,
    politicalInterference: p,
    corruptionExposure: c,
    investmentMisallocation: m,
  });

  const effectiveMisallocation = clamp(m + 0.5 * p * (1 - o), 0, 1);
  const captureDrag = 0.04 * p * (1 - 0.7 * o);
  const leakageDrag = 0.04 * c * (1 - 0.5 * t);
  const effectiveReturnRate = annualReturn - captureDrag - leakageDrag;
  const effectiveDistributionRate = clamp(distributionRate + 0.25 * p * (1 - a), 0, 1);
  const raidRate = 0.05 * p * (1 - a);

  const states = [];
  let equity = initialEquity;
  let debt = initialDebt;
  let cumulativeRaids = 0;
  let cumulativeMisallocationLoss = 0;
  let cumulativeDistributed = 0;

  for (let year = 1; year <= years; year++) {
    const openingEquity = Math.max(0, equity);
    const openingDebt = debt;

    const grossReturn = openingEquity * effectiveReturnRate;
    const distributedIncome = grossReturn > 0 ? grossReturn * effectiveDistributionRate : 0;
    const retainedFromReturn = grossReturn - distributedIncome;

    const principalRaid = openingEquity * raidRate;
    const productiveInvestment = annualInvestment * (1 - effectiveMisallocation);
    const misallocatedInvestment = annualInvestment * effectiveMisallocation;
    const misallocationLoss = misallocatedInvestment * 0.25;

    const shockLoss = (shockYear > 0 && year === shockYear)
      ? openingEquity * clamp(shockLossRate, 0, 1)
      : 0;

    const closingEquity = Math.max(
      0,
      openingEquity + retainedFromReturn - principalRaid
        + productiveInvestment - misallocationLoss - shockLoss
    );

    debt = openingDebt * (1 + debtRate);
    const netWorth = closingEquity - debt;

    cumulativeRaids += principalRaid;
    cumulativeMisallocationLoss += misallocationLoss;
    cumulativeDistributed += distributedIncome;

    states.push({
      year,
      openingEquity,
      effectiveReturnRate,
      grossReturn,
      distributedIncome,
      retainedFromReturn,
      principalRaid,
      raidRate,
      productiveInvestment,
      misallocatedInvestment,
      misallocationLoss,
      shockLoss,
      closingEquity,
      debt,
      netWorth,
      governanceScore: score,
      effectiveMisallocation,
      captureDrag,
      leakageDrag,
      effectiveDistributionRate,
      cumulativeRaids,
      cumulativeMisallocationLoss,
      cumulativeDistributed,
      distributedShareOfOpening: openingEquity > 0 ? distributedIncome / openingEquity : 0,
    });

    equity = closingEquity;
  }

  return states;
}
