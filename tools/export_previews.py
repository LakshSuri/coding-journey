"""Export chart coordinates from three adjacent research repositories."""
import csv
import json
import sys
from pathlib import Path

import numpy as np

root = Path(__file__).resolve().parents[1]
vol, opt, risk = [root.parent / name for name in (
    "stochastic-volatility-lab",
    "portfolio-optimization-engine",
    "financial-risk-lab"
)]

sys.path[:0] = list(map(str, (vol, opt, risk)))

from heston import HestonParameters, variance_moments
from simulation import simulate_heston
from engine import Model, estimate, study, synthetic
from tail import empirical


def read(path):
    with path.open(newline="") as file:
        return list(csv.DictReader(file))


data = {}

for start in range(10, 51, 5):
    for speed in (0.5, 1, 2, 4):
        p = HestonParameters(
            v0=(start / 100)**2,
            kappa=speed
        )

        path = simulate_heston(
            p,
            maturity=2,
            paths=1,
            steps=504,
            seed=42
        )

        data[f"v/{start}/{speed}"] = [
            [
                m,
                100*np.sqrt(v),
                100*np.sqrt(variance_moments(p, m/12)[0])
            ]
            for m, v in enumerate(path.variances[0, ::21])
        ]

mu, cov = estimate(synthetic())

for cap in range(25, 61, 5):
    curve = study(Model(mu, cov, cap/100))
    points = curve[["mean", "volatility"]].to_numpy()

    if cap == 40:
        saved = read(opt / "results/data/frontier.csv")

        np.testing.assert_allclose(
            points,
            [
                [float(r["mean"]), float(r["volatility"])]
                for r in saved
            ],
            atol=1e-6
        )

    data[f"p/{cap}"] = 100*points

rows = read(risk / "results/data/losses.csv")

for label, flag in (
    ("All", None),
    ("Calm", "False"),
    ("Stress", "True")
):
    losses = [
        float(r["Loss"])
        for r in rows
        if flag is None or r["Stress"] == flag
    ]

    curve = []

    for n in range(180, 200):
        q, es = empirical(losses, n/200)
        curve.append([n/2, 100*es, 100*q])

    data["r/" + label] = curve

base = read(risk / "results/data/tails.csv")[0]

np.testing.assert_allclose(
    data["r/All"][15][1:],
    [100*float(base[k]) for k in ("ES", "VaR")]
)

for key, rows in data.items():
    a = np.asarray(rows)

    assert len(a) == {"v": 25, "p": 31, "r": 20}[key[0]]
    assert np.all(np.diff(a[:, 0]) > 0)
    assert np.isfinite(a).all()

    data[key] = a.round(6).tolist()

out = root / "src/data/previews.json"

out.write_text(
    json.dumps(
        data,
        allow_nan=False,
        separators=(",", ":")
    ) + "\n"
)
