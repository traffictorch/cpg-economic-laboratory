export function simulateRevenue({
  initialGdp = 100,
  realGdpGrowth = 0.015,
  initialLabourShare = 0.55,
  finalLabourShare = 0.52,
  labourTaxRate = 0.30,
  capitalTaxRate = 0.20,
  capitalCapture = 1.0,
  initialEquity = 10,
  annualInvestmentRate = 0.01,
  annualReturn = 0.05,
  distributionRate = 0.5,
  publicSpendingRate = 0.25,
  productivitySavingRate = 0.0,
  years = 30,
}) {
  const states = [];
  let gdp = initialGdp;
  let equity = initialEquity;

  for (let year = 1; year <= years; year++) {
    const tPrev = year - 1;
    const sL = years > 0
      ? initialLabourShare + (finalLabourShare - initialLabourShare) * (tPrev / years)
      : initialLabourShare;
    const sK = 1 - sL;

    const taxRevenue = (labourTaxRate * sL + capitalCapture * capitalTaxRate * sK) * gdp;
    const totalReturn = annualReturn * equity;
    const distributedIncome = distributionRate * totalReturn;
    const retainedIncome = (1 - distributionRate) * totalReturn;

    const publicSpending = publicSpendingRate * gdp;
    const productivitySaving = productivitySavingRate * publicSpending;
    const newInvestment = annualInvestmentRate * gdp;

    const primaryBalance = taxRevenue + distributedIncome + productivitySaving
                         - publicSpending - newInvestment;

    // Next year's equity stock and GDP
    const nextEquity = equity + retainedIncome + newInvestment;
    const nextGdp = gdp * (1 + realGdpGrowth);

    states.push({
      year,
      gdp,
      labourShare: sL,
      capitalShare: sK,
      taxRevenue,
      totalReturn,
      distributedIncome,
      retainedIncome,
      publicSpending,
      productivitySaving,
      newInvestment,
      primaryBalance,
      taxShare: taxRevenue / gdp,
      distributedShare: distributedIncome / gdp,
      primaryBalanceShare: primaryBalance / gdp,
      closingEquity: nextEquity,
      closingEquityShare: nextEquity / gdp,
    });

    equity = nextEquity;
    gdp = nextGdp;
  }

  return states;
}
