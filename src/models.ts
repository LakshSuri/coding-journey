import growthSource from "./data/growth.json";
import optionSource from "./data/options.json";
import simulationSource from "./data/simulation.json";
export { default as research } from "./data/research.json";

const growth: Record<string, number[][]> = growthSource;
const options: Record<string, number[]> = optionSource;
const simulation: Record<string, number[][]> = simulationSource;
import samples from "./data/previews.json";
export const previews: Record<string, number[][]> = samples;
export type Series = {
  label: string;
  values: number[];
  color: string;
  dash?: string;
};
export type Graph = {
  x: number[];
  series: Series[];
  xLabel: string;
  unit: string;
  title: string;
  focus: string;
  mark?: number;
  curve?: string;
  band?: [number, number];
};
export const colors = { orange: "#ff925f", mint: "#a5d5bd", blue: "#95bbed" };
export const money = (v: number, digits = 0) =>
  v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
export const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function growthGraph(
  rate: number,
  years: number,
  monthly: number,
): Graph {
  const basis = growth[rate].slice(0, years + 1);
  return {
    x: basis.map((_, i) => i),
    xLabel: "Year",
    unit: "USD",
    title: "Balance over time",
    focus: "Final balance",
    series: [
      {
        label: "Balance",
        color: colors.orange,
        values: basis.map(
          ([principal, contribution]) =>
            principal * 1000 + monthly * contribution,
        ),
      },
      {
        label: "Deposited",
        color: colors.mint,
        dash: "5 5",
        values: basis.map((_, i) => 1000 + monthly * 12 * i),
      },
    ],
  };
}
export function optionGraph(
  kind: "call" | "put",
  months: number,
  volatility: number,
): Graph {
  const values = options[[kind, months, volatility].join("/")];
  const spots = values.map((_, i) => 60 + 2 * i);
  return {
    x: spots,
    xLabel: "Spot price ($)",
    unit: "USD",
    title: "Option value across spot prices",
    focus: "Value at $100 spot",
    series: [
      { label: "Model value", color: colors.orange, values },
      {
        label: "Payoff at expiry",
        color: colors.mint,
        dash: "5 5",
        values: spots.map((s) =>
          Math.max(0, kind === "call" ? s - 100 : 100 - s),
        ),
      },
    ],
  };
}
export function simulationGraph(volatility: number, seed: number): Graph {
  const rows = simulation[[volatility, seed].join("/")];
  return {
    x: rows.map((_, i) => i),
    xLabel: "Year",
    unit: "USD",
    title: "Simulated balance by percentile",
    focus: "Median ending balance",
    band: [1, 2],
    series: [
      { label: "Median", color: colors.orange, values: rows.map((r) => r[1]) },
      {
        label: "10th percentile",
        color: colors.mint,
        dash: "4 4",
        values: rows.map((r) => r[0]),
      },
      {
        label: "90th percentile",
        color: colors.blue,
        dash: "2 4",
        values: rows.map((r) => r[2]),
      },
    ],
  };
}

export function previewGraph(
  key: string, mark: number, xLabel: string, focus: string, label: string, reference?: string,
): Graph {
  const rows = previews[key];
  const series: Series[] = [
    { label, color: colors.orange, values: rows.map(r => r[1]) },
  ];
  if (reference) series.push({
    label: reference, color: colors.mint, dash: "5 5", values: rows.map(r => r[2]),
  });
  return {
    x: rows.map(r => r[0]), xLabel, focus, series, mark, curve: key,
    unit: key.startsWith("r/") ? "Loss (%)" : "Volatility (%)",
    title: label + " by " + xLabel.replace(" (%)", "").toLowerCase(),
  };
}
