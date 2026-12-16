# Predicting stress corrosion crack growth

A JavaScript study of nine crack-growth measurements in sensitized 304 stainless steel at 288 °C. A film-rupture equation estimates the growth rate from conditions at the crack tip. The study tests whether learning a correction improves predictions on water chemistries held out of training.

![Measured and predicted crack-growth rates for nine held-out cases](figures/held-out-rates.svg)

## Results by held-out gas mixture

Each of the five validation folds holds out one complete gas mixture. The table pools the nine case-level predictions and compares them with the corresponding measured rates. Each case has equal weight.

| Model | Multiplicative error factor ↓ | Mean absolute error (mm/s) ↓ |
|---|---:|---:|
| Physics baseline | 4.12 | 7.41 × 10⁻⁸ |
| Physics with one fitted multiplier | 2.49 | **5.82 × 10⁻⁸** |
| Physics with gradient boosting | **2.44** | 7.34 × 10⁻⁸ |

The two corrections have similar proportional errors. A single multiplier gives the lowest absolute error. Cases 8 and 9, which share a gas mixture, account for two of the largest underpredictions when that mixture is held out. The error factor is 10 raised to the root mean squared error in log₁₀ rate.

## Reproduce the analysis

Run from the project root with Node.js. The model uses built-in modules.

```sh
node model.mjs --test
node model.mjs
```

[Model implementation](model.mjs) · [Measured data](data.csv) · [Held-out predictions](results/leave_one_gas_group_out.csv) · [Methods and assumptions](METHODS.md)

## Data and scope

Table 4 of the source paper reports the measured rates for five gas mixtures at a common initial stress intensity of 31 MPa√m. The code keeps each mixture together during validation. These measurements support a comparison of rates across conditions. The projected growth curves assume a constant rate over each interval.

Peng, Kwon & Shoji (2004), *Journal of Nuclear Materials* 324, 52–61. [Read the paper](https://doi.org/10.1016/j.jnucmat.2003.09.008). [Related literature](PAPER_REVIEW.md).

**Companion study** · [Bayesian crack-growth forecasting](https://github.com/bkang7182/bayesian-proj) explores uncertainty in forecasts from the same nine measurements.
