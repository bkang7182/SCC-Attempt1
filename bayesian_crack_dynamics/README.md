# Bayesian Crack Dynamics

**Research question:** How much can sparse corrosion measurements teach us about crack-growth dynamics, and how should uncertainty change the forecasts we report?

This Python project uses nine published stress-corrosion crack-growth observations from the supplied paper collection. It combines a physical rate law, Bayesian machine learning, differential-equation simulation, uncertainty propagation, and an identifiability experiment. It is an intermediate portfolio project with executable results, not a validated reactor-component assessment tool.

## Why this fits the Basis project description

| Element | Implemented experiment |
|---|---|
| Dynamical systems | Integrate crack extension with da/dt = v(condition, parameters), with constant and piecewise-constant forcing |
| Machine learning | Learn a regularized log-rate correction to a physical baseline |
| Bayesian inference | Exact conjugate posterior over correction coefficients and residual variance; posterior sampling |
| Uncertainty quantification | Separate latent-rate credible intervals from new-observation predictive intervals; propagate shared parameter draws through trajectories |
| Learning system behavior | Compare a constant correction with a chemistry-related slope under held-out groups |
| Quantifying what is unknown | Demonstrate that a stress-intensity exponent cannot be identified when every observation has the same K |
| Model evaluation | Five held-out chemistry groups, predictive coverage, log error, predictive density, and prior sensitivity |

Basis's Dynestyx introduction frames forecasting, system identification, state inference, and counterfactual inference as related tasks requiring uncertainty assessment. This project implements the first two in a deliberately reduced setting and provides hypothetical scenario comparisons. It does not claim latent-state inference, causal identification, or integration with Dynestyx itself. The separation of physics, inference and simulation makes a future port straightforward, but no untested Dynestyx adapter is included.

## Run

Python 3.10+; standard library only. No dependencies or internet access required.

```sh
python -m unittest test_project.py
python project.py
```

Open results/trajectories.svg in a browser. CSV results can be opened in Excel. All outputs are reproducible from data.csv and project.py; numerical sampling uses seed 2004. Upload the contents of this project folder to a GitHub repository. Do not upload the supplied paper PDFs merely to run this project.

## Data and source restrictions

Primary source: Peng, Kwon & Shoji, *Journal of Nuclear Materials* 324 (2004), pp.52–61, supplied PDF “Development of a fundamental crack tip strain rate equation and its application to quantitative prediction of stress corrosion cracking of stainless steels in high temperature oxygenated water.”

- Equations 1 and 2, printed p.53: film-rupture growth law and semiempirical crack-tip strain-rate closure.
- Table 3, printed p.56: material/electrochemical constants.
- Section 4, printed p.57: initial K=31 MPa sqrt(m), 288 C, furnace-sensitized 304 SS, double-loop EPR=38%.
- Table 4, printed p.58: nine measured CGRs and chemistry rows. These were republished by the paper from its reference [30]; that reference was not independently retrieved.
- Figure 5's numeric inset, printed p.58: the nine paper-assigned m values. These are model parameters, not independent measured labels.

The CSV retains gas concentrations, conductivity and corrosion-potential interval endpoints for provenance. The regression uses m only. No gas-to-m mapping is inferred from nine rows. The same gas compositions define groups A={1,2}, B={3}, C={4,5,6}, D={7}, E={8,9}.

Only paper data and paper constants enter the scientific inputs. Bayesian priors, statistical likelihood, feature scaling, simulation horizons and switch times are **explicit modeling/experimental-design choices**, not claimed to be observations. Web reading was restricted to understanding Basis's project direction; no outside scientific dataset or physical constant was imported. Two scanned reports from the original collection remain unparsed and contribute no numbers.

## Model

The physical rate, in mm/s, is

\[
v_0(K,m)=\frac{M i_0}{z\rho F(1-m)}
\left(\frac{t_0}{\epsilon_f}\right)^m
\left(4.1\times10^{-14}K^4\right)^m.
\]

K is stress intensity in MPa sqrt(m), m is the repassivation exponent, M=55.38 g/mol, i0=0.001 A/mm², z=2.67, rho=0.00786 g/mm³, F=96500 C/mol, t0=0.2 s, and ef=0.0008 is film rupture strain. These are the paper's Table 3 values. The K^4 closure is semiempirical. The Ford–Andresen family has limitations discussed by the supplied Hall critique; its use here is a baseline hypothesis, not a claim of settled mechanism.

Let x_i=[1,(m_i-0.8)/0.1]. Learn a correction with

\[
y_i=\ln(v_{observed,i}/v_{0,i}),\qquad
y_i\mid\beta,\sigma^2\sim N(x_i^T\beta,\sigma^2).
\]

The Bayesian priors are beta|sigma² ~ Normal(0,sigma² tau² I), sigma² ~ InverseGamma(2,0.5), using the inverse-gamma density proportional to s^(-a-1) exp(-b/s). The default tau=1 is compared with 0.5 and 2. These are assumptions. Residual sigma² combines unexplained variability, model discrepancy and measurement error; this dataset cannot separate them. The conditional independence assumption may be optimistic for observations originating in a common study.

The correction is probabilistic linear regression, a small machine-learning model chosen for the nine-row sample size. A second model uses only the intercept. The posterior is available exactly:

\[
V_n=(\tau^{-2}I+X^TX)^{-1},\quad
\mu_n=V_nX^Ty,\quad a_n=2+n/2,
\quad b_n=0.5+\tfrac12(y^Ty-\mu_n^TV_n^{-1}\mu_n).
\]

Then sigma²|data ~ InverseGamma(a_n,b_n) and beta|sigma²,data ~ Normal(mu_n,sigma² V_n). Predictive log-rate has a Student-t distribution with 2a_n degrees of freedom, location log(v0)+x^T mu_n and squared scale (b_n/a_n)(1+x^T V_n x). The predictive-density score is on **log-rate**, not on rate. Interval endpoints are estimated from 4000 posterior draws; point predictions use the exact predictive median. Reported medians are not means.

For each posterior parameter draw, the dynamics are

\[
\frac{da}{dt}=v_0(31,m(t))\exp(x(t)^T\beta),\quad a(0)=0.
\]

a is crack **extension**, not absolute crack length; time integration uses seconds. This is a first-order forced ODE with no state-dependent feedback. Constant forcing makes its solution linear. RK4 is included to establish a replaceable solver interface and checked against the exact integral; it adds no new physical fidelity in this reduced model.

The paper's measurements are constant-load experiments reported at initial K=31. Our trajectory model freezes K and therefore does **not** reproduce their evolving-geometry constant-load histories. No geometry, failure threshold, initiation time, initial crack length or temperature dependence is invented.

## Three runnable scenario experiments

1. Hold published case 1 conditions for 100 hours.
2. Hold published case 9 conditions for 100 hours.
3. Use case 9 for 50 hours, then switch to case 1 for 50 hours.

The 100-hour horizon and 50-hour switch are illustrative choices. The switch changes the entire case condition; it does not isolate hydrogen, oxygen or any single causal variable. No observed switched trajectory exists in the selected data. Posterior draws are shared across both segments so correlations in parameter uncertainty are preserved. Bands reflect parameter uncertainty in the conditional median trajectory; they exclude residual rate variability and temporal/process noise. No white-noise forcing is invented.

## What is actually learned, and what is not

Consider adding an unknown stress-response exponent delta through v=v0(K,m) exp(x^T beta)(K/31)^delta. At every training point, log(K/31)=0. The likelihood is independent of delta, so with an independent prior its marginal posterior equals its prior. results/identifiability.json records this experiment. More data at the same K cannot solve it. Measurements at multiple stress intensities are needed.

Likewise, nine static rate observations cannot identify process noise, hidden crack-state histories, relaxation times, or memory effects. They calibrate the rate function of a proposed dynamical model; they do not demonstrate discovery of full dynamics from time series. All uncertainty is conditional on fixed m values and the chosen physics/likelihood. Model-form uncertainty is not fully covered by the plotted bands.

## Results from the included run

Five gas-composition groups are held out in turn. Every observation is evaluated using a model that did not train on its group. No hyperparameters are selected from these scores; all six comparisons are reported as sensitivity analysis.

| Model, tau=1 | Log10 RMSE | Coverage of nominal 90% predictive intervals | Mean log predictive density |
|---|---:|---:|---:|
| Bayesian constant correction | 0.3921 | 7/9 | -1.6794 |
| Bayesian m-dependent correction | 0.3643 | 7/9 | -1.5772 |

The slope model has lower point error and better log predictive score in this small comparison. Both cover only 7 of 9 observations. This is too little evidence to establish calibration or general superiority. Held-out cases at extreme m values are explicitly flagged as outside their training fold's m range. Validation is by condition group, not independent study, specimen, or time period.

Five test methods pass: baseline/unit consistency, conjugate-posterior special cases, RK4/exact-integration agreement with a switch, held-out-label isolation, and predictive-scale/reproducibility/identifiability checks. This verifies selected mathematical and software properties, not the physical validity of long-term forecasts.

## Files

- project.py: physics, posterior inference, simulation, evaluation, SVG export.
- test_project.py: reproducible numerical checks.
- data.csv: nine paper observations and their reported inputs.
- results/*heldout.csv: predictions and intervals for six model/prior settings.
- results/rate_intervals.csv: separate latent and predictive rate intervals, fit using all nine rows.
- results/trajectories.csv and trajectories.svg: hypothetical trajectories and parameter bands.
- results/posterior.json, validation.json, identifiability.json: inspectable outputs.

## Suggested next research milestones

1. Read and explain the physical rate law, then reproduce the posterior derivation by hand for the intercept-only case.
2. Audit transcription against high-resolution source pages; extract true crack-length histories with documented digitization uncertainty only if raw tables are unavailable and that extension is acceptable.
3. Obtain specimen geometry and load histories from the supplied sources before introducing K(a,t). Evaluate one-step and multi-step forecasting on withheld **time intervals**.
4. Add a probabilistic observation model for measured crack length and compare state-estimation methods once longitudinal data exist. Estimate process noise only if the data support it.
5. Port the same model to Dynestyx/NumPyro, check its posterior against this conjugate reference, and compare inference methods without changing the scientific question.
6. Design new stress-intensity experiments to resolve the demonstrated non-identifiability, with a clearly stated experimental budget.

## Sources

[Supplied Peng–Kwon–Shoji paper](https://chatgpt.com/library?file_id=libfile_f251453dbc588191b139652413cd675f&account_id=personal)

[Supplied Hall critique](https://chatgpt.com/library?file_id=libfile_4302689812c081918e757b7bf600bf09&account_id=personal)

[Basis Dynestyx introduction](https://www.basis.ai/blog/dynestyx/), consulted for project alignment only.

[Basis project overview](https://www.basis.ai/our-work/), consulted for project alignment only.
