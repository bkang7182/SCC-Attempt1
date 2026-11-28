# Predicting stress corrosion crack growth

How fast does an existing crack grow in stainless steel exposed to hot water? This project starts with a published equation, compares its predictions with nine measured rates, and tests whether machine learning helps explain the gaps.

In case 9, the measured rate was about eleven times the physics prediction. A model can learn to correct a miss like that when it has already seen the answer. The more interesting test is whether the correction helps on a water chemistry it has never seen.

## Run the comparison

From the repository root, run these commands with Node.js. The script uses built-in modules.

```sh
node model.mjs --test
node model.mjs
```

Start with [the held-out predictions](results/leave_one_gas_group_out.csv). Each row shows the measured rate, the physical prediction, and two ways of correcting it. For a second analysis of the same measurements, see [Bayesian Crack Dynamics](bayesian_crack_dynamics/README.md).

## Where the numbers come from

Peng, Kwon and Shoji report nine constant-load tests on sensitized 304 stainless steel in water at 288 °C. The tests started at a stress intensity of 31 MPa√m. Table 4 gives the measured crack-growth rates in mm/s, dissolved gas concentrations, water conductivity and corrosion potential. The authors credit their reference 30 for those measurements. The inset in Figure 5 gives the repassivation exponent, *m*, assigned to each case. The nine rows are in [data.csv](data.csv).

The model uses the electrochemical and material constants printed in Table 3, including the paper's 304L modeling parameters. The other papers helped establish the choice and limits of the physical model. [Notes on the papers](PAPER_REVIEW.md)

## How the prediction works

The Ford–Andresen model describes a cycle at the crack tip. Strain ruptures the protective oxide film, freshly exposed metal dissolves, and the film reforms. The model relates the average growth rate to how quickly the tip strains and how the current decays as the film reforms.

The baseline combines equations 1 and 2 of Peng et al.:

```text
strain rate = 4.1 × 10⁻¹⁴ K⁴
A(m) = [M i₀ / (z ρ F (1 − m))] × (t₀ / εf)ᵐ
growth rate = A(m) × (strain rate)ᵐ
```

Here K is stress intensity in MPa√m. M is atomic weight, i₀ is the initial dissolution current density, z is the number of equivalents exchanged, ρ is metal density, and F is Faraday’s constant. The initial current lasts for time t₀, and εf is the strain required to rupture the film. The K⁴ relation is an empirical approximation for stainless steel under the conditions discussed in the paper.

For the machine-learning step, a small gradient-boosting model learns the log of the measured rate divided by the baseline. It uses *m*, conductivity and the midpoint of the reported corrosion-potential interval. Thirty one-split trees make successive adjustments, with a learning rate of 0.05 and at least two training cases per leaf. Exponentiating their combined correction gives a multiplier for the physical rate. As a simpler comparison, the code also fits one multiplier to all training cases.

## How well did it work?

Cases with identical oxygen, hydrogen peroxide and hydrogen concentrations stayed together. Each of the five groups took a turn as the test set. The table summarizes all nine held-out predictions.

| Model | Log-scale error factor | Mean absolute error (mm/s) |
|---|---:|---:|
| Published physics baseline | 4.12 | 7.41 × 10⁻⁸ |
| Physics with one fitted multiplier | 2.49 | 5.82 × 10⁻⁸ |
| Physics with gradient boosting | 2.44 | 7.34 × 10⁻⁸ |

The error factor is ten raised to the root mean squared error in log₁₀ rate. A value near one means closer agreement. Boosting narrowly leads on this measure, while the single multiplier gives the smallest absolute errors. With nine cases from one table, the evidence for the extra complexity is limited.

## What the simulations show

- **Crack-tip distance.** The [case comparison](results/case_comparison.csv) also evaluates Shoji's strain-rate equation at characteristic distances of 2.5 and 3 μm. It holds K fixed and solves for the positive growth-rate solution. Under constant applied load, K can change as a crack extends. The distinction matters when comparing these calculations with Figure 5. The hybrid training-fit column uses all nine observations.
- **Stress intensity.** The [sensitivity sweep](results/K_sensitivity.csv) evaluates the physical equation across the 10–50 MPa√m axis shown in Figure 2. Each grid point is a calculation. The learned correction is restricted to the reported initial K of 31.
- **Elapsed time.** The [100-hour projections](results/constant_rate_projections.csv) multiply each rate by elapsed time to estimate crack extension. They assume the same rate throughout. The measurements support a comparison of rates, while testing the resulting trajectories would require measured crack-length histories.

The source code contains the constants, unit conversions and test cases. The [validation metrics](results/metrics.json) report both the group test and a second test that holds out one case at a time.
