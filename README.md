# Paper-only SCC physics-informed AI prototype

This is an intermediate, executable research model for sensitized stainless-steel stress corrosion cracking (SCC) in high-temperature water. It combines the recurring **Ford–Andresen film-rupture/slip-dissolution law** with a small **gradient-boosting regression (GBR) residual model**. It also implements a fixed-stress-intensity version of the Shoji crack-tip-strain-rate coupling for comparison.

All physical constants, measured training targets, water-chemistry values, and repassivation exponents come from the supplied Peng–Kwon–Shoji paper. No outside sources, pretrained models, downloaded datasets, synthetic training labels, or digitized graph coordinates were used. GBR appears in the supplied oxidation paper; gradient-boosted trees also underpin the supplied corrosion-fatigue paper's XGBoost model. This combination is a proposed adaptation, not a published model reproduced verbatim, and it is not a physics-informed neural network (PINN).

## Run

Requires Node.js with ES-module support. No packages or installation step are needed.

```sh
node model.mjs --test
node model.mjs
```

Run from the extracted project folder, or provide the full path to model.mjs. The script resolves data.csv relative to itself and writes CSV/JSON outputs to results/. The code is divided into data loading, physical equations, learning, validation, and scenario evaluation so that each can be replaced independently.

## What was parsed

The supplied collection contains 13 PDFs. Text was extracted from 11 technical documents; two scanned PDFs did not yield usable technical text through the available reader. See PAPER_REVIEW.md for the paper-by-paper assessment and exact links. The scanned EPRI report and 1999 BWR assessment have **not** been fully parsed, and no numerical values from their unreadable pages enter this prototype. This is an explicit incomplete part of the parsing task.

## Authoritative numerical source

Q. J. Peng, J. Kwon, T. Shoji, Journal of Nuclear Materials 324 (2004), 52–61, supplied PDF titled “Development of a fundamental crack tip strain rate equation and its application…”:

| Source location | Use |
|---|---|
| Equation 1, printed p.53 / PDF p.2 | Film rupture/slip-dissolution crack-growth law |
| Equation 2, printed p.53 / PDF p.2 | Semiempirical strain-rate relation, 4.1e-14 K^4 |
| Equations 6–7, printed p.54 / PDF p.3 | Shoji strain-rate and implicit crack-growth coupling |
| Table 3, printed p.56 / PDF p.5 | All material and electrochemical constants |
| Section 4, printed p.57 / PDF p.6 | Initial K = 31 MPa sqrt(m); 288 C; sensitized 304 SS; 38% double-loop EPR |
| Table 4, printed p.58 / PDF p.7 | Nine measured crack-growth rates and chemistry rows |
| Numeric inset in Figure 5, printed p.58 / PDF p.7 | Case-specific repassivation exponents m; no graph-coordinate digitization |
| Figure 5 caption | r0 = 2.5 and 3 micrometres for sensitivity comparison |

Table 4 itself republishes measurements from the paper's reference [30]. We used the values printed in the supplied paper and did not retrieve reference [30]. The m values are paper-assigned model parameters, not direct raw measurements. Table 3 constants are reported modeling inputs, not newly measured properties. These distinctions matter when describing the dataset.

## Physical model and units

The baseline is

\[
v_{phys}=A(m)\dot\epsilon_{ct}^{m},\qquad
A(m)=\frac{M i_0}{z\rho F(1-m)}\left(\frac{t_0}{\epsilon_f}\right)^m,
\qquad \dot\epsilon_{ct}=4.1\times10^{-14}K^4.
\]

Here v is crack-growth rate in mm/s; K is stress intensity in MPa sqrt(m); strain rate has units 1/s; m is the dimensionless repassivation exponent. The remaining symbols are defined below. The K^4 relation is the paper's **semiempirical** closure, not a first-principles law.

| Symbol / code | Reported value | Unit / meaning |
|---|---:|---|
| M | 55.38 | g/mol, atomic weight |
| z | 2.67 | equivalents exchanged |
| i0 | 0.001 | A/mm², initial dissolution current density |
| ef | 0.0008 | oxide-film fracture strain |
| E | 206000 | MPa, Young's modulus |
| b | 5.46 | dimensionless coefficient |
| rho | 0.00786 | g/mm³, density |
| F | 96500 | C/mol, value used in the paper |
| t0 | 0.2 | s, initial constant-current duration |
| sy | 196 | MPa, model yield strength |
| n | 4.1 | strain-hardening exponent |
| k | 0.11 | plastic-zone coefficient |

The code uses Table 3's 196 MPa, not Table 1's room-temperature yield strength of 228 MPa. It preserves the paper's constants instead of silently replacing them with external values.

For the optional Shoji comparison, set Kdot = 0 and write equation 6 as strainRate = B v:

\[
B=\frac{b\sigma_y n}{E(n-1)r_0}
\left[\ln\left(\frac{k(K/\sigma_y)^2}{r_0}\right)\right]^{1/(n-1)},
\qquad v=\left[A(m)B^m\right]^{1/(1-m)}.
\]

The logarithm uses matching length units: the code converts plastic-zone size from metres to mm and r0 from micrometres to mm. It checks that the plastic-zone size exceeds r0. The displayed solution selects the **positive propagating branch**; zero is also a solution of the original implicit fixed-K equation. The model does not predict initiation from an uncracked state.

**Fixed K is not constant load.** The paper's equation 9 retains geometry-driven changes in K even with constant applied load. The prototype does not invent a missing CT geometry/history or pretend to recreate the exact constant-load curves in Figure 5. The baseline comparison evaluates initial K=31; the Shoji column is a distinct fixed-K approximation. Table 3's 304L parameters are the modeling constants used by the paper in discussing the 304 validation cases; this does not establish general transferability to other steels.

## Learning from actual observations

For each of the nine cases, train on

\[
r_i=\ln\left(v_{measured,i}/v_{phys,i}\right),\qquad
v_{hybrid}=v_{phys}\exp\{GBR(m,\kappa,E_{corr})\}.
\]

The features are m, conductivity kappa in microSiemens/cm, and the midpoint of the reported corrosion-potential interval in mV SHE. Midpoints are derived features; the original low/high endpoints remain in data.csv. Oxygen, peroxide and hydrogen remain in the raw table and define validation groups, but are not added as extra predictors to this tiny model.

The exponential correction ensures positive predictions. It does **not** enforce every electrochemical law or repair shortcomings in the baseline mechanism. The residual model has 30 depth-one trees, learning rate 0.05, and minimum two observations per leaf. These are transparent implementation settings, not values claimed to come from a paper. They were fixed before viewing validation results, with no hyperparameter search. It is ordinary squared-error gradient boosting, **not the XGBoost library** and not an exact replica of the 2026 architecture.

Only nine measured CGRs enter training. Sensitivity grids and time projections never enter training. Training on physics-generated data, as in the 2026 paper, would answer a different question and is deliberately not used under the raw-data constraint.

## Supported scenarios and outputs

| Output | What it means |
|---|---|
| results/case_comparison.csv | Nine published chemistry cases at initial K=31: observations, empirical physics, two fixed-K Shoji predictions, and clearly labeled in-sample hybrid fits |
| results/leave_one_case_out.csv | Each row predicted without using its measured CGR in training |
| results/leave_one_gas_group_out.csv | Whole equal-gas-composition groups withheld together |
| results/metrics.json | Metrics for physics, a constant correction, and GBR; both validation schemes |
| results/K_sensitivity.csv | Physics-only K evaluation on the displayed 10–50 axis of Figure 2; **not** experimental points or calibrated AI predictions |
| results/constant_rate_projections.csv | Change in crack length = rate × elapsed seconds for each case; **not** measured crack histories |
| results/trained_residual_booster.json | Inspectable model fit to all nine rows; use only for exploratory within-dataset work |

The K evaluation spacing of 1 and the illustrative 0–100 h projection with 5 h steps are numerical/output choices, not raw measurements. No new physical parameters are introduced. Constant-rate projections hold chemistry and K fixed and omit initiation, evolving geometry, creep, failure criteria, and time-varying water chemistry. No absolute initial crack length or service lifetime is invented.

There is no learned temperature effect: all selected cases are at 288 C. There is no supported AI extrapolation in K: hybridRate rejects K other than 31. The code's functions permit physics sensitivity work, but values outside the source conditions are not validated. Chemistry values within marginal ranges are not automatically supported combinations either.

## Validation actually obtained

The primary stress test holds out five gas-composition groups: {1,2}, {3}, {4,5,6}, {7}, {8,9}. This prevents near-related rows with identical O2/H2O2/H2 concentrations from being split across training and evaluation. It cannot create an independent experimental study from one nine-row table. Some held-out features lie outside their training folds' ranges, so this is also a difficult small-sample generalization test.

| Model | Group-held-out RMSE in log10(rate) | 10^RMSE | MAE (mm/s) |
|---|---:|---:|---:|
| Physics only | 0.6148 | 4.12 | 7.405e-8 |
| Physics + fitted constant multiplier | 0.3965 | 2.49 | 5.816e-8 |
| Physics + GBR residual | 0.3867 | 2.44 | 7.344e-8 |

10^RMSE is a multiplicative summary of log error, not a confidence bound or guarantee for each prediction. GBR slightly improves log error relative to the simpler multiplier but **worsens absolute error**. There is no convincing evidence here that the AI layer is better than a simple calibration. The all-data training fit must not be reported as validation. The published papers' R² scores are not this prototype's performance.

Automated checks passed for raw numeric sentinels, invalid parameter rejection, baseline K scaling, the Shoji implicit-equation residual, constant-target booster behavior, exclusion of held-out labels from their own predictions, and the AI K restriction. These establish implementation consistency, not physical validation. Equations/table text were read from the PDF extraction; direct high-resolution page-image verification remains outstanding.

## Limits raised by the supplied papers

Hall (2008) challenges the derivation of the Shoji strain-rate equation. Hall (2009) identifies conceptual and mathematical issues in the Ford–Andresen formulation, including current-density/strain-rate dependence. The PSI report stresses local crack-tip chemistry, creep, and possible cleavage contributions. These limitations are why the prototype exposes multiple baselines instead of labeling any one as established ground truth.

Do not pool LBE oxide thickness, EIS circuit classes, porosity-driven crack paths, atmospheric corrosion-fatigue life, and BWR SCC rates into one regression: their targets, materials and mechanisms differ. No LOW-ALLOY-steel, irradiation, hydrogen-mitigation, temperature, or residual-stress prediction is claimed by this stainless-steel prototype.

For the next research stage, obtain machine-readable experimental time histories and the specimen geometry already referenced in the supplied papers; finish extracting the two scans; reproduce full constant-load K(a) coupling; then assess a larger model on genuinely separate specimens or studies. Missing data are not filled from outside sources.
