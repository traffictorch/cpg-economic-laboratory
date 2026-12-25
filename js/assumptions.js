export const assumptions = {
  initialEquity:    { value: 100,  unit: 'AUD bn',       source: 'illustrative' },
  annualInvestment: { value: 10,   unit: 'AUD bn',       source: 'illustrative' },
  annualReturn:     { value: 0.05, unit: 'real p.a.',    source: 'CPG Appendix B central case' },
  distributionRate: { value: 0.5,  unit: 'fraction',     source: 'CPG Appendix B' },
  years:            { value: 30,   unit: 'years',        source: 'illustrative' },
  debt:             { value: 100,  unit: 'AUD bn',       source: 'illustrative' },
  debtRate:         { value: 0.04, unit: 'real p.a.',    source: 'illustrative' },
  realGdpGrowth:    { value: 0.015, unit: 'p.a.',        source: 'CPG Appendix B' },
  labourShare:      { value: 0.479, unit: 'fraction of GDP', source: 'ABS / Treasury 2024' },
};
