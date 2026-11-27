"""Rebuild the browser experiments from adjacent checkouts of the three Python projects."""
import argparse
import csv
import json
import random
import sys
from pathlib import Path
from statistics import quantiles

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--repos", type=Path, default=ROOT.parent)
repos = parser.parse_args().repos.resolve()
for repo in ("finance-calculator", "derivatives-pricing-lab", "monte-carlo-simulator"):
    sys.path.insert(0, str(repos / repo))

from calculator import combined_future_value
from pricing import black_scholes_call, black_scholes_put
from simulation import generate_sample_paths


def export(name, data):
    path = ROOT / "src" / "data" / f"{name}.json"
    path.write_text(json.dumps(data, separators=(",", ":"), allow_nan=False) + "\n")


# Growth is linear in initial principal and in the end-of-month contribution.
growth = {}
for rate in range(-5, 13):
    growth[rate] = [
        [combined_future_value(1, 0, rate, year), combined_future_value(0, 1, rate, year)]
        for year in range(31)
    ]
export("growth", growth)

options = {}
for kind, price in (("call", black_scholes_call), ("put", black_scholes_put)):
    for months in (3, 6, 12, 24):
        for volatility in (10, 15, 20, 25, 30, 35, 40):
            key = f"{kind}/{months}/{volatility}"
            options[key] = [
                round(price(spot, 100, months / 12, 0.05, volatility / 100, 0.02), 6)
                for spot in range(60, 142, 2)
            ]
export("options", options)

simulation = {}
for volatility in (5, 10, 15, 20, 25, 30):
    for seed in (11, 29, 47):
        random.seed(seed)
        paths = generate_sample_paths(10000, 0.07, volatility / 100, 20, 1200)
        rows = []
        for values in zip(*paths):
            deciles = quantiles(values, n=10, method="inclusive")
            rows.append([round(deciles[i], 2) for i in (0, 4, 8)])
        simulation[f"{volatility}/{seed}"] = rows
export("simulation", simulation)

source = repos / "derivatives-pricing-lab/results/data/monte_carlo_summary.csv"
with source.open(newline="") as file:
    research = [
        {"method": row["method"], "budget": int(row["budget"]), "rmse": float(row["rmse"])}
        for row in csv.DictReader(file)
    ]
export("research", research)
