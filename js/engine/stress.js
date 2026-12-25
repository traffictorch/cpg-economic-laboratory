import { giniFromShares, BASELINE_INCOME_SHARES } from './distribution.js';
import { governanceScore } from './governance.js';

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function simulateStressPath({
  initialGdp = 100,
  realGdpGrowth = 0.015,
  years = 30,
  initialLabourShare = 0.55,
  finalLabourShare = 0.52,
  labourTaxRate = 0.30,
  capitalTaxRate = 0.20,
  capitalCapture = 1.0,
  initialEquityShare = 0.10,
  annualInvestmentRate = 0.01,
  annualReturn = 0.05,
  distributionRate = 0.50,
  publicSpendingRate = 0.25,
  productivitySavingRate = 0.0,
  initialDebtShare = 0.35,
  baseDebtRate = 0.04,
  householdCapitalShare = 0.50,
  mechanism = 'universal-cash',
  initialEmployment = 100,
  labourForceGrowth = 0.005,
  initialAdoption = 0,
  finalAdoption = 0.30,
  productivityUpliftPerFullAdoption = 0.01,
  displacementPerFullAdoption = 0.40,
  newJobCreationPerFullAdoption = 0.25,
  retrainingRate = 0.20,
  transparency = 0.70,
  independentOversight = 0.70,
  accountability = 0.70,
  politicalInterference = 0.20,
  corruptionExposure = 0.20,
  investmentMisallocation = 0.20,
  enableShocks = true,
  shockYear = 10,
  shockDuration = 3,
  recessionGdpDrop = 0.08,
  postShockGrowthDrag = 0.01,
  interestRateShock = 0.03,
  assetCrashDrop = 0.30,
  returnHaircut = 0.02,
  capitalCaptureDrop = 0.25,
  automationDisplacementShock = 0.08,
  governanceShock = 0.20,
  labourShareShockDrop = 0.03,
  stabilizerSpendingBoost = 0.02,
  investmentCutRatio = 0.20,
}) {
  const nDeciles = BASELINE_INCOME_SHARES.length;
  let gdp = initialGdp;
  let equity = initialEquityShare * initialGdp;
  let debt = initialDebtShare * initialGdp;
  let baselineEmployment = initialEmployment;
  let displacedPool = 0;
  let cumulativeDisplaced = 0;
  let cumulativeReemployed = 0;
  let cumulativeCrashLoss = 0;
  let cumulativeDistributed = 0;

  const states = [];

  for (let year = 1; year <= years; year++) {
    const inShockYear = enableShocks && year === shockYear;
    const inShockWindow = enableShocks && year >= shockYear && year < shockYear + shockDuration;
    const postShock = enableShocks && year >= shockYear;

    const adoption = initialAdoption + (finalAdoption - initialAdoption) * (year / years);
    const deltaAdoption = (finalAdoption - initialAdoption) / Math.max(1, years);

    const baseLabourShare = initialLabourShare + (finalLabourShare - initialLabourShare) * (year / years);
    const shockShareDrop = postShock
      ? labourShareShockDrop * ((year - shockYear + 1) / Math.max(1, years - shockYear + 1))
      : 0;
    const labourShare = clamp(baseLabourShare - shockShareDrop, 0, 1);
    const capitalShare = 1 - labourShare;

    const baseGrowth = realGdpGrowth + adoption * productivityUpliftPerFullAdoption;
    const growthDrag = inShockWindow ? postShockGrowthDrag : 0;
    gdp = gdp * (1 + baseGrowth - growthDrag);
    if (inShockYear) gdp = gdp * (1 - clamp(recessionGdpDrop, 0, 0.9));

    baselineEmployment = baselineEmployment * (1 + labourForceGrowth);
    let grossDisplaced = deltaAdoption * displacementPerFullAdoption * baselineEmployment;
    const grossCreated = deltaAdoption * newJobCreationPerFullAdoption * baselineEmployment;
    if (inShockYear) grossDisplaced += automationDisplacementShock * baselineEmployment;

    const poolBefore = displacedPool + grossDisplaced;
    const effectiveRetraining = retrainingRate * (inShockWindow ? 0.75 : 1);
    const reemployed = Math.min(poolBefore, effectiveRetraining * poolBefore + grossCreated);
    displacedPool = poolBefore - reemployed;
    cumulativeDisplaced += grossDisplaced;
    cumulativeReemployed += reemployed;

    const actualEmployment = Math.max(0, baselineEmployment - displacedPool);
    const employmentLossShare = displacedPool / baselineEmployment;

    const effectiveCapture = capitalCapture * (postShock ? (1 - capitalCaptureDrop) : 1);
    const taxRevenue = (
      labourTaxRate * labourShare +
      effectiveCapture * capitalTaxRate * capitalShare
    ) * gdp;

    const effectiveInterference = clamp(politicalInterference + (postShock ? governanceShock : 0), 0, 1);
    const effectiveCorruption = clamp(corruptionExposure + (postShock ? governanceShock * 0.5 : 0), 0, 1);
    const score = governanceScore({
      transparency,
      independentOversight,
      accountability,
      politicalInterference: effectiveInterference,
      corruptionExposure: effectiveCorruption,
      investmentMisallocation,
    });

    const governanceDrag = postShock ? governanceShock * 0.05 : 0;
    const effectiveReturnRate = annualReturn - (postShock ? returnHaircut : 0) - governanceDrag;

    const openingEquity = equity;
    const crashLoss = inShockYear ? openingEquity * clamp(assetCrashDrop, 0, 1) : 0;
    const equityAfterCrash = Math.max(0, openingEquity - crashLoss);

    const totalReturn = equityAfterCrash * effectiveReturnRate;
    const distributedIncome = Math.max(0, totalReturn) * distributionRate;
    const retainedIncome = totalReturn - distributedIncome;

    const crisisRaid = postShock ? governanceShock * 0.02 * equityAfterCrash : 0;

    const baseSpending = publicSpendingRate * gdp;
    const stabilizer = inShockWindow ? stabilizerSpendingBoost * gdp : 0;
    const publicSpending = baseSpending + stabilizer;
    const productivitySaving = productivitySavingRate * publicSpending * (postShock ? 0.5 : 1);
    const newInvestment = annualInvestmentRate * gdp * (inShockWindow ? (1 - investmentCutRatio) : 1);

    const primaryBalance = taxRevenue + distributedIncome + productivitySaving - publicSpending - newInvestment;
    const primaryBalanceShare = primaryBalance / gdp;

    const currentDebtRate = baseDebtRate + (postShock ? interestRateShock : 0);
    const debtInterest = debt * currentDebtRate;
    const overallBalance = primaryBalance - debtInterest;
    debt = Math.max(0, debt - overallBalance);

    const closingEquity = Math.max(0, equityAfterCrash + retainedIncome + newInvestment - crisisRaid);
    equity = closingEquity;
    const netWorth = closingEquity - debt;

    const baseHouseholdIncome = gdp * (labourShare + householdCapitalShare * capitalShare);
    const baseDecileIncome = BASELINE_INCOME_SHARES.map((s) => baseHouseholdIncome * s);
    const publicAllocation = new Array(nDeciles).fill(0);
    if (mechanism === 'universal-cash' || mechanism === 'shared-services') {
      const each = distributedIncome / nDeciles;
      for (let i = 0; i < nDeciles; i++) publicAllocation[i] = each;
    } else if (mechanism === 'targeted-bottom') {
      const bottomCount = Math.floor(nDeciles / 2);
      const each = bottomCount > 0 ? distributedIncome / bottomCount : 0;
      for (let i = 0; i < bottomCount; i++) publicAllocation[i] = each;
    } else if (mechanism === 'proportional') {
      for (let i = 0; i < nDeciles; i++) publicAllocation[i] = distributedIncome * BASELINE_INCOME_SHARES[i];
    }

    const decileCashIncome = baseDecileIncome.map((inc, i) =>
      mechanism === 'shared-services' ? inc : inc + publicAllocation[i]
    );
    const decileEffectiveIncome = baseDecileIncome.map((inc, i) =>
      mechanism === 'shared-services' ? inc + publicAllocation[i] : inc + publicAllocation[i]
    );
    const totalCash = decileCashIncome.reduce((a, b) => a + b, 0);
    const cashShares = decileCashIncome.map((x) => (totalCash > 0 ? x / totalCash : 0));
    const incomeGini = giniFromShares(cashShares);
    const totalEffective = decileEffectiveIncome.reduce((a, b) => a + b, 0);
    const effectiveShares = decileEffectiveIncome.map((x) => (totalEffective > 0 ? x / totalEffective : 0));
    const effectiveGini = giniFromShares(effectiveShares);

    const bottomCount = Math.floor(nDeciles / 2);
    const bottom50Share = cashShares.slice(0, bottomCount).reduce((a, b) => a + b, 0);
    const topDecileShare = cashShares[nDeciles - 1];

    cumulativeCrashLoss += crashLoss;
    cumulativeDistributed += distributedIncome;

    states.push({
      year,
      inShockYear,
      inShockWindow,
      postShock,
      adoption,
      gdp,
      labourShare,
      capitalShare,
      taxRevenue,
      effectiveCapture,
      openingEquity,
      crashLoss,
      equityAfterCrash,
      effectiveReturnRate,
      totalReturn,
      distributedIncome,
      retainedIncome,
      crisisRaid,
      publicSpending,
      stabilizer,
      productivitySaving,
      newInvestment,
      primaryBalance,
      primaryBalanceShare,
      currentDebtRate,
      debtInterest,
      overallBalance,
      debt,
      closingEquity,
      equity: closingEquity,
      netWorth,
      baselineEmployment,
      actualEmployment,
      employmentLossShare,
      incomeGini,
      effectiveGini,
      bottom50Share,
      topDecileShare,
      governanceScore: score,
      cumulativeCrashLoss,
      cumulativeDistributed,
      cumulativeDisplaced,
      cumulativeReemployed,
    });
  }

  return states;
}

export function simulateStress(params = {}) {
  const baseline = simulateStressPath({ ...params, enableShocks: false });
  const stressed = simulateStressPath({ ...params, enableShocks: params.enableShocks !== false });
  const bLast = baseline.at(-1);
  const sLast = stressed.at(-1);
  const shockYear = params.shockYear ?? 10;
  const shockIdx = Math.min(Math.max(shockYear - 1, 0), stressed.length - 1);

  const summary = {
    baselineFinalGdp: bLast.gdp,
    stressedFinalGdp: sLast.gdp,
    gdpLossPct: bLast.gdp > 0 ? (sLast.gdp - bLast.gdp) / bLast.gdp : 0,
    baselineFinalEquity: bLast.closingEquity,
    stressedFinalEquity: sLast.closingEquity,
    equityGap: sLast.closingEquity - bLast.closingEquity,
    baselineFinalDebt: bLast.debt,
    stressedFinalDebt: sLast.debt,
    debtGap: sLast.debt - bLast.debt,
    baselineFinalNetWorth: bLast.netWorth,
    stressedFinalNetWorth: sLast.netWorth,
    netWorthGap: sLast.netWorth - bLast.netWorth,
    baselineFinalPrimaryShare: bLast.primaryBalanceShare,
    stressedFinalPrimaryShare: sLast.primaryBalanceShare,
    peakEmploymentLoss: Math.max(...stressed.map((x) => x.employmentLossShare)),
    baselinePeakEmploymentLoss: Math.max(...baseline.map((x) => x.employmentLossShare)),
    peakIncomeGini: Math.max(...stressed.map((x) => x.incomeGini)),
    shockYearNetWorthDrop: stressed[shockIdx].netWorth - baseline[shockIdx].netWorth,
    shockYearCrashLoss: stressed[shockIdx].crashLoss,
    shockYearOpeningEquity: stressed[shockIdx].openingEquity,
    peakDebtRatio: Math.max(...stressed.map((x) => (x.gdp > 0 ? x.debt / x.gdp : 0))),
  };

  return { baseline, stressed, summary };
}
