export const scenarios = {
  baseline: {
    label: 'CPG baseline',
    initialEquity: 100, annualInvestment: 10, annualReturn: 0.05,
    distributionRate: 0.5, years: 30, debt: 0, debtRate: 0.04,
  },
  lowReturn: {
    label: 'Low return (3%)',
    initialEquity: 100, annualInvestment: 10, annualReturn: 0.03,
    distributionRate: 0.5, years: 30, debt: 0, debtRate: 0.04,
  },
  highReturn: {
    label: 'High return (7%)',
    initialEquity: 100, annualInvestment: 10, annualReturn: 0.07,
    distributionRate: 0.5, years: 30, debt: 0, debtRate: 0.04,
  },
  debtFinanced: {
    label: 'Debt-financed (4% interest)',
    initialEquity: 100, annualInvestment: 10, annualReturn: 0.05,
    distributionRate: 0.5, years: 30, debt: 100, debtRate: 0.04,
  },
};
