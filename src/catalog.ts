export const projects = {
  finance: {
    tab: "Finance Calculator",
    title: "Compound growth",
    copy: "See when earnings start to outweigh the money you put in. Change the rate or the monthly deposit and follow the two lines.",
    note: "$1,000 to start. Deposits arrive at month-end. The annual rate is effective.",
    repo: "finance-calculator",
  },
  derivatives: {
    tab: "Derivatives Pricing",
    title: "Pricing an option",
    copy: "What is time worth in a contract? Compare a European option’s model value today with its payoff at expiration.",
    note: "$100 strike. The annual risk-free rate is 5% and the continuous dividend yield is 2%.",
    repo: "derivatives-pricing-lab",
  },
  volatility: {
    tab: "Stochastic Volatility",
    title: "Volatility over time",
    copy: "Follow one Heston path and compare it with the model’s average variance, expressed on a volatility scale.",
    note: "Two years, 504 full-truncation Euler steps and seed 42. The same shocks drive every comparison. The dashed line is the square root of expected variance. Long-run variance is 0.04 and the volatility of volatility is 0.30.",
    repo: "stochastic-volatility-lab",
  },
  simulation: {
    tab: "Monte Carlo",
    title: "A range of outcomes",
    copy: "Identical assumptions can lead to very different paths. Change the volatility and compare the middle outcome with the outer percentiles.",
    note: "1,200 paths start at $10,000, with normally distributed annual simple returns averaging 7%. The band spans the 10th to 90th percentiles.",
    repo: "monte-carlo-simulator",
  },
  portfolio: {
    tab: "Portfolio Optimization",
    title: "The efficient frontier",
    copy: "How much risk does a higher return target require? Limit each holding and trace the lowest volatility the model can achieve.",
    note: "Five synthetic assets, 240 monthly returns and 20% covariance shrinkage. All weights are nonnegative and sum to one. Each cap has its own grid of 31 feasible annual return targets.",
    repo: "portfolio-optimization-engine",
  },
  risk: {
    tab: "Financial Risk",
    title: "Losses in the tail",
    copy: "Compare a loss threshold (VaR) with the average loss in the tail (ES). Switch between calm and stressed days to see how the gap changes.",
    note: "1,500 synthetic daily losses. VaR uses the empirical quantile. Expected shortfall includes just enough weight at the threshold to fill the selected tail, even when it contains a fraction of a day.",
    repo: "financial-risk-lab",
  },
} as const;
export type Project = keyof typeof projects;
export const names = Object.keys(projects) as Project[];
