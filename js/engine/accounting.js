export function primaryBalance({
  taxRevenue = 0,
  distributedIncome = 0,
  productivitySaving = 0,
  publicSpending = 0,
  newInvestment = 0,
}) {
  return taxRevenue + distributedIncome + productivitySaving
       - publicSpending - newInvestment;
}

export function netWorth(assets, liabilities) {
  return assets - liabilities;
}
