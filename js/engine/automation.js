export function simulateAutomation({
  initialGdp = 100,
  initialEmployment = 100,
  realGdpGrowth = 0.015,
  labourForceGrowth = 0.005,
  initialLabourShare = 0.55,
  labourShareSensitivity = 0.10,
  initialAdoption = 0,
  finalAdoption = 0.30,
  productivityUpliftPerFullAdoption = 0.01,
  displacementPerFullAdoption = 0.40,
  newJobCreationPerFullAdoption = 0.25,
  retrainingRate = 0.20,
  years = 30,
}) {
  const states = [];
  let gdp = initialGdp;
  let baselineEmployment = initialEmployment;
  let displacedPool = 0;
  let cumulativeDisplaced = 0;
  let cumulativeReemployed = 0;
  let cumulativeCreated = 0;

  for (let year = 1; year <= years; year++) {
    const tPrev = year - 1;
    const adoptionPrev = initialAdoption + (finalAdoption - initialAdoption) * (tPrev / years);
    const adoption = initialAdoption + (finalAdoption - initialAdoption) * (year / years);
    const deltaAdoption = adoption - adoptionPrev;

    const productivityGrowth = realGdpGrowth + adoptionPrev * productivityUpliftPerFullAdoption;
    gdp = gdp * (1 + productivityGrowth);

    const labourShare = Math.max(0, Math.min(1, initialLabourShare - labourShareSensitivity * adoption));
    const capitalShare = 1 - labourShare;
    const labourIncome = labourShare * gdp;

    baselineEmployment = baselineEmployment * (1 + labourForceGrowth);

    const grossDisplaced = deltaAdoption * displacementPerFullAdoption * baselineEmployment;
    const grossCreated = deltaAdoption * newJobCreationPerFullAdoption * baselineEmployment;

    const poolBefore = displacedPool + grossDisplaced;
    const absorption = retrainingRate * poolBefore + grossCreated;
    const reemployed = Math.min(poolBefore, absorption);
    displacedPool = poolBefore - reemployed;

    cumulativeDisplaced += grossDisplaced;
    cumulativeReemployed += reemployed;
    cumulativeCreated += grossCreated;

    const actualEmployment = baselineEmployment - displacedPool;
    const employmentLossShare = displacedPool / baselineEmployment;

    const labourIncomePerWorker = actualEmployment > 0 ? labourIncome / actualEmployment : 0;
    const counterfactualLabourIncomePerWorker = (initialLabourShare * gdp) / baselineEmployment;
    const wageGapShare = counterfactualLabourIncomePerWorker > 0
      ? (labourIncomePerWorker - counterfactualLabourIncomePerWorker) / counterfactualLabourIncomePerWorker
      : 0;

    states.push({
      year,
      adoption,
      productivityGrowth,
      gdp,
      labourShare,
      capitalShare,
      labourIncome,
      baselineEmployment,
      actualEmployment,
      grossDisplaced,
      grossCreated,
      reemployed,
      displacedPool,
      cumulativeDisplaced,
      cumulativeReemployed,
      cumulativeCreated,
      employmentLossShare,
      labourIncomePerWorker,
      counterfactualLabourIncomePerWorker,
      wageGapShare,
    });
  }

  return states;
}
