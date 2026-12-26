# Coding Journey

The central portfolio hub documenting the study and application of programming, mathematics, computational finance, numerical methods, statistics, and software engineering.

The portfolio develops progressively from foundational mathematical applications toward integrated quantitative research infrastructure.

**[Interactive Portfolio](https://lakshsuri.github.io/coding-journey/) · [GitHub Profile](https://github.com/LakshSuri) · [Finance Calculator](https://github.com/LakshSuri/finance-calculator) · [Derivatives Pricing Laboratory](https://github.com/LakshSuri/derivatives-pricing-lab) · [Stochastic Volatility Laboratory](https://github.com/LakshSuri/stochastic-volatility-lab) · [Monte Carlo Research Laboratory](https://github.com/LakshSuri/monte-carlo-simulator) · [Portfolio Optimization Engine](https://github.com/LakshSuri/portfolio-optimization-engine) · [Financial Risk Laboratory](https://github.com/LakshSuri/financial-risk-lab)**

## Interactive Portfolio

The browser portfolio brings together interactive mathematical experiments, computational research, published applications, technical documentation, and project development milestones.

Rotate a parametric torus knot, explore compound growth and option prices, inspect simulated distributions of investment balances, or compare four estimators against measured experimental results.

Each interactive model workspace supports keyboard inspection, chart replay, data tables, and CSV export. Reduced-motion preferences are respected.

### Local Development

With Node.js 22.12 or later, run the following commands from the repository root.

```bash
npm ci
npm run dev
```

Generate the production build using:

```bash
npm run build
```

The production site is generated in `dist/`.

The browser reads compact model outputs generated from the Python repositories. To reproduce them, place the Finance Calculator, Derivatives Pricing Laboratory, and Monte Carlo Research Laboratory repositories beside this repository and run:

```bash
python3 tools/export_models.py
```

The growth chart scales exported unit-principal and unit-deposit curves to the selected monthly deposit. The pricing chart uses European option values at a $100 strike. The Monte Carlo study uses 1,200 paths for each of three fixed seeds.

The other three previews show Heston volatility, constrained frontiers and historical tail losses. Place `stochastic-volatility-lab`, `portfolio-optimization-engine` and `financial-risk-lab` alongside this checkout. To rebuild their data, run `../portfolio-optimization-engine/.venv/bin/python tools/export_previews.py`. The website uses the committed data and requires no Python runtime.

## Overview

| Stable Software Releases | Recorded Tests Across Released Projects | Public Research Applications |
|:---:|:---:|:---:|
| 6 | 1,075 | 6 |

These metrics summarize the recorded validation coverage and published applications of the current portfolio.

## Contents

- [Project Portfolio](#project-portfolio)
- [Research Applications](#research-applications)
- [Mathematical Foundations](#mathematical-foundations)
- [Technical Framework](#technical-framework)
- [Engineering Standards](#engineering-standards)
- [Development Roadmap](#development-roadmap)
- [Learning Objectives](#learning-objectives)
- [Portfolio Organization](#portfolio-organization)
- [Development Transparency](#development-transparency)

## Project Portfolio

### Finance Calculator

A financial mathematics laboratory for compound growth, periodic contributions, present value, purchasing power, and deterministic scenario analysis.

| Component | Capabilities |
|---|---|
| Mathematical engine | Compound accumulation, annuities, discounting, and rate conversion |
| Scenario analytics | Growth and inflation sensitivity |
| Application interfaces | Command-line and interactive web applications |
| Interactive workspaces | Five |
| Visualizations | Eight standalone analytical chart types |
| Validation | 225 recorded passing tests |
| Stable release | v1.0.0 |

**[Repository](https://github.com/LakshSuri/finance-calculator) · [Live Application](https://finance-research-lab.streamlit.app/) · [Documentation](https://github.com/LakshSuri/finance-calculator/blob/main/README.md) · [Technical Report](https://github.com/LakshSuri/finance-calculator/blob/main/research/technical_report.md) · [Example Dataset](https://github.com/LakshSuri/finance-calculator/tree/main/examples) · [Release](https://github.com/LakshSuri/finance-calculator/releases/tag/v1.0.0)**

### Derivatives Pricing Laboratory

A computational finance laboratory for option valuation, numerical approximation, stochastic simulation, variance reduction, and sensitivity analysis.

| Component | Capabilities |
|---|---|
| Analytical valuation | Black-Scholes-Merton model |
| Numerical valuation | Cox-Ross-Rubinstein binomial model |
| Stochastic methods | Four Monte Carlo estimators |
| Sensitivity analysis | Analytical and numerical option Greeks |
| Numerical inversion | Implied volatility calculations |
| Research | Five computational studies |
| Experimental observations | 2,958 |
| Interactive workspaces | Seven |
| Validation | 309 recorded passing tests |
| Stable release | v1.1.0 |

**[Repository](https://github.com/LakshSuri/derivatives-pricing-lab) · [Live Application](https://derivatives-research-lab.streamlit.app/) · [Technical Report](https://github.com/LakshSuri/derivatives-pricing-lab/blob/main/research/technical_report.md) · [Research Data](https://github.com/LakshSuri/derivatives-pricing-lab/tree/main/results/data) · [Release](https://github.com/LakshSuri/derivatives-pricing-lab/releases/tag/v1.1.0)**

### Stochastic Volatility Laboratory

A computational research laboratory investigating stochastic variance dynamics, numerical option valuation, implied volatility surfaces, and parameter calibration under the Heston model.

| Component | Capabilities |
|---|---|
| Mathematical framework | Heston stochastic volatility model |
| Variance dynamics | Stochastic variance simulation |
| Numerical valuation | Fourier integration |
| Simulation research | Monte Carlo pricing comparisons |
| Volatility analysis | Implied volatility surface generation |
| Parameter calibration | Bounded least-squares fitting of selected Heston parameters |
| Payoff observations | 128 |
| Experimental summary groups | 16 |
| Recorded surface nodes | 21 |
| Calibration studies | Two synthetic calibration cases |
| Interactive workspaces | Seven |
| Validation | 141 automated test cases |
| Stable release | v1.0.1 |

The interactive application includes variance dynamics, Fourier pricing, Monte Carlo comparisons, volatility surfaces, synthetic calibration, and a research library.

Calibration experiments use hypothetical inputs. The interactive calibration demonstration estimates initial variance and correlation while holding the remaining model parameters fixed.

**[Repository](https://github.com/LakshSuri/stochastic-volatility-lab) · [Live Application](https://stochastic-volatility-lab.streamlit.app/) · [Technical Report](https://github.com/LakshSuri/stochastic-volatility-lab/blob/main/research/technical_report.md) · [Documentation](https://github.com/LakshSuri/stochastic-volatility-lab/blob/main/README.md) · [Release](https://github.com/LakshSuri/stochastic-volatility-lab/releases/tag/v1.0.1)**

### Monte Carlo Research Laboratory

Compare three estimators against an analytical benchmark and explore how jumps, correlation and mean reversion affect simulated outcomes.

| Component | Details |
|---|---|
| Stable release | v1.0.0 |
| Application | Eight interactive workspaces |
| Research | Six datasets and nine figures |
| Validation | 143 recorded passing tests |

**[Repository](https://github.com/LakshSuri/monte-carlo-simulator) · [Live Application](https://monte-carlo-research-lab.streamlit.app/) · [Technical Report](https://github.com/LakshSuri/monte-carlo-simulator/blob/main/research/technical_report.md) · [Documentation](https://github.com/LakshSuri/monte-carlo-simulator#readme) · [Release](https://github.com/LakshSuri/monte-carlo-simulator/releases/tag/v1.0.0)**

### Portfolio Optimization Engine

Explore how weight limits and covariance estimates affect the efficient frontier. Compare bootstrap allocations and rolling results on synthetic data.

| Component | Details |
|---|---|
| Stable release | v1.0.0 |
| Application | Eight interactive workspaces |
| Research | Six datasets and six figures |
| Validation | 119 recorded passing tests |

**[Repository](https://github.com/LakshSuri/portfolio-optimization-engine) · [Live Application](https://portfolio-optimization-research-lab.streamlit.app/) · [Technical Report](https://github.com/LakshSuri/portfolio-optimization-engine/blob/v1.0.0/research/technical_report.md) · [Documentation](https://github.com/LakshSuri/portfolio-optimization-engine#readme) · [Release](https://github.com/LakshSuri/portfolio-optimization-engine/releases/tag/v1.0.0)**

### Financial Risk Laboratory

Compare historical and parametric tail estimates, investigate persistent volatility regimes, construct stress scenarios and evaluate forecast exceptions across synthetic observations.

| Component | Details |
|---|---|
| Stable release | v1.0.0 |
| Application | Eight interactive workspaces |
| Research | Eight datasets and eight figures |
| Validation | 138 recorded passing tests |

**[Repository](https://github.com/LakshSuri/financial-risk-lab) · [Live Application](https://financial-risk-research-lab.streamlit.app/) · [Technical Report](https://github.com/LakshSuri/financial-risk-lab/blob/v1.0.0/research/technical_report.md) · [Documentation](https://github.com/LakshSuri/financial-risk-lab#readme) · [Release](https://github.com/LakshSuri/financial-risk-lab/releases/tag/v1.0.0)**

## Research Applications

| Application | Availability |
|---|---|
| Finance Calculator | [Launch Application](https://finance-research-lab.streamlit.app/) |
| Derivatives Pricing Laboratory | [Launch Application](https://derivatives-research-lab.streamlit.app/) |
| Stochastic Volatility Laboratory | [Launch Application](https://stochastic-volatility-lab.streamlit.app/) |
| Monte Carlo Research Laboratory | [Launch Application](https://monte-carlo-research-lab.streamlit.app/) |
| Portfolio Optimization Engine | [Launch Application](https://portfolio-optimization-research-lab.streamlit.app/) |
| Financial Risk Laboratory | [Launch Application](https://financial-risk-research-lab.streamlit.app/) |

Public applications use hypothetical model parameters for educational and computational research.

## Mathematical Foundations

The portfolio explores mathematical concepts through computational implementations and numerical experiments.

| Mathematical Area | Applications |
|---|---|
| Algebra and exponential functions | Compound accumulation and discounting |
| Probability theory | Monte Carlo estimation and stochastic simulation |
| Statistics | Sampling uncertainty and variance reduction |
| Calculus | Option sensitivities and numerical differentiation |
| Numerical analysis | Convergence, stability, and approximation |
| Financial mathematics | Derivatives valuation and cash-flow modeling |
| Stochastic processes | Heston variance dynamics |
| Fourier analysis | Characteristic functions and numerical option valuation |
| Numerical optimization | Portfolio optimization, parameter calibration and least-squares fitting |

Future development will extend these foundations into multivariate statistics, empirical factor research, and integrated quantitative research infrastructure.

## Technical Framework

| Technology | Application |
|---|---|
| Python | Mathematical modeling and software development |
| NumPy | Numerical computing |
| SciPy | Numerical integration and optimization |
| pandas | Structured data analysis |
| Matplotlib | Scientific and analytical visualization |
| Plotly | Interactive visualization |
| Streamlit | Interactive research applications |
| TypeScript | Portfolio application development |
| React | Interactive user interfaces |
| Vite | Frontend development and production builds |
| pytest | Automated software validation |
| Git | Version control |
| GitHub Actions | Continuous integration |
| GitHub Pages | Portfolio deployment |
| CodeQL | Static security analysis |
| Dependabot | Dependency maintenance |

## Engineering Standards

Released software projects follow a consistent engineering framework.

### Software Architecture

- Modular computational engines
- Separation of mathematical and presentation logic
- Reusable analytical functions
- Structured application interfaces
- Explicit input validation
- Version-pinned dependencies

### Validation

- Automated unit testing
- Numerical boundary-condition testing
- Mathematical consistency checks
- Reproducible computational experiments
- Continuous integration
- Dependency compatibility verification

### Documentation

- Mathematical equations and model assumptions
- Installation and execution instructions
- Software architecture descriptions
- Reproducible example datasets
- Documented limitations
- Versioned software releases

### Repository Security

- Restricted continuous integration permissions
- Automated dependency maintenance
- Static security analysis
- Credential exclusions
- Main branch protection
- Vulnerability reporting policies

Specific engineering controls depend on the architecture and requirements of each repository.

## Development Roadmap

| Project | Primary Research Area | Status |
|---|---|---|
| Finance Calculator | Financial mathematics | Stable release |
| Derivatives Pricing Laboratory | Derivatives valuation | Stable release |
| Stochastic Volatility Laboratory | Stochastic volatility modeling | Stable release |
| Monte Carlo Research Laboratory | Stochastic simulation | Stable release |
| Portfolio Optimization Engine | Mathematical optimization | Stable release |
| Financial Risk Laboratory | Quantitative risk measurement | Stable release |
| Quantitative Factor Research | Statistical factor analysis | Planned |
| Quantitative Research Platform | Integrated research infrastructure | Planned |

Planned projects represent future development objectives.

## Learning Objectives

### Mathematical Development

- Financial mathematics
- Probability and statistics
- Numerical methods
- Stochastic processes
- Linear algebra
- Mathematical optimization

### Computational Development

- Modular software design
- Scientific computing
- Statistical simulation
- Algorithmic efficiency
- Numerical stability
- Experimental reproducibility

### Research Development

- Mathematical model evaluation
- Computational benchmarking
- Sensitivity analysis
- Assumption testing
- Technical documentation
- Interpretation of numerical results

## Portfolio Organization

```mermaid
flowchart TD
    A[Mathematical Foundations] --> B[Finance Calculator]
    A --> C[Derivatives Pricing Laboratory]
    A --> D[Monte Carlo Research Laboratory]

    C --> E[Stochastic Volatility Laboratory]

    A --> G[Portfolio Optimization Engine]
    A --> H[Financial Risk Laboratory]
    A -.-> I[Quantitative Factor Research]

    E -.-> J[Quantitative Research Platform]
    D -.-> J
    G -.-> J
    H -.-> J
    I -.-> J
```

Solid connections represent existing projects. Dashed connections represent planned development pathways.

## Development Transparency

Individual repositories preserve their version-controlled development histories, technical documentation, recorded testing results, and published releases where applicable.

Portfolio metrics represent recorded results and may change as individual projects evolve.

Mathematical models and research applications are developed for educational and computational analysis. They do not guarantee real-world financial outcomes.

---

Coding Journey | Mathematics, Computational Finance and Software Engineering