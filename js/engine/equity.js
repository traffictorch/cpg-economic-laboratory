export function simulateEquity({
  initialEquity,
  annualInvestment = 0,
  annualReturn = 0.05,
  annualReturns = null,
  distributionRate = 0.5,
  years = 30,
}) {
  const states = [];
  let equity = initialEquity;
  for (let year = 1; year <= years; year++) {
    const openingEquity = equity;
    const r = annualReturns ? annualReturns[year - 1] : annualReturn;
    const totalReturn = openingEquity * r;
    const distributedIncome = totalReturn * distributionRate;
    const retainedIncome = totalReturn * (1 - distributionRate);
    equity = openingEquity + retainedIncome + annualInvestment;
    states.push({
      year, openingEquity, totalReturn,
      distributedIncome, retainedIncome,
      closingEquity: equity,
    });
  }
  return states;
}

export function subsidyScenario({ capital, years }) {
  const states = [];
  for (let year = 1; year <= years; year++) {
    states.push({
      year, openingEquity: capital, totalReturn: 0,
      distributedIncome: 0, retainedIncome: 0,
      closingEquity: capital,
    });
  }
  return states;
}

export function publicNetWorth(equityStates, debt = 0) {
  return equityStates.map((s) => ({
    year: s.year,
    equity: s.closingEquity,
    debt,
    netWorth: s.closingEquity - debt,
  }));
}
