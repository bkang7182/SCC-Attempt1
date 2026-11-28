# Assessment of the supplied paper collection

The recurring physical model is film rupture / slip dissolution / repassivation with crack-tip strain-rate coupling. AI appears in newer papers as gradient boosting, random forests, or neural-network predictors; there is no single repeatedly validated PINN supplied for all these mechanisms. This prototype combines a recurring SCC equation with the gradient-boosting family mentioned in the AI papers.

| Paper | Parsed contribution | Decision for this prototype |
|---|---|---|
| Peng, Kwon & Shoji, JNM 2004 | SCC equations 1–9; 304L constants; SSRT scenarios; nine constant-load chemistry/CGR cases and m values | Primary quantitative source. Only its nine printed measured rates train the model. SSRT histories are plotted, not supplied as raw numerical series; no invented reproduction. |
| Andresen & Ford, 1994, fundamental modeling in BWRs | Film rupture framework linking material, environment and mechanics; static/cyclic load and radiation-related applications | Establishes the recurring physical family. Does not supply a single universal input mapping reproduced here. |
| Horn et al., 1997, L-grade BWR internals | PLEDGE interpretation of stress, oxidizing core chemistry, microstructure and hydrogen-water-chemistry mitigation | Defines relevant future scenarios. Plant counts and hydrogen concentrations are not interchangeable with crack-growth training targets. |
| Tirbonod, PSI 00-08 | Local dissolution cell, Butler–Volmer/Ohm-law electrochemistry, Chaboche creep, oxide rupture, repassivation and cleavage; sensitivity to local chemistry and rupture strain | Supports future mechanistic extension. Not implemented as an FE/transport solver; no low-alloy parameters are mixed into stainless-steel data. |
| Turnbull, Corrosion Science 1993 | Reviews anodic dissolution, cleavage, surface mobility, hydrogen mechanisms and limits of lifetime prediction | Supports mechanism-specific scope and combining physical insight with empirical modeling. |
| Hall, 2008, alternative to Shoji CTSR | Critiques Gao–Hwang/Shoji derivations and develops strain-hardening extension of Rice–Drugan–Sham | Explicit model-form limitation. Alternative equation is not silently substituted or claimed implemented. |
| Hall, 2009, critique of Ford–Andresen | Challenges assumptions, repassivation/current descriptions, and strain-rate coupling | Prevents presenting the chosen baseline as a settled fundamental law. |
| Deng et al., JNM 2025, LBE oxidation | Curated 180-sample oxidation study; gradient boosting regression, feature selection, SHAP; target is oxide thickness | Supports GBR choice. Underlying full per-sample training records are not reconstructed from distributions or performance tables. Different coolant/target excluded. |
| Chen et al., JMST 2025, EIS matching | Random-forest equivalent-circuit classification, five corrosion scenarios, 3568 samples described | Separate classification task. Spectrum-level training inputs are not invented from illustrations. |
| Worthington & Chew, JMPS 2023, crack paths | ANN stepwise crack-direction prediction in brittle/ductile porous media; process-zone size and void configuration matter | Supports physics-aware features and distinction between synthetic and experimental data. No porosity grids generated under this raw-data-only implementation. |
| Nguyen & Nguyen, 2026, corrosion-fatigue XAI | Newman–Raju, Paris–Walker and corrosion thinning; 9571 simulated cases; XGBoost/SHAP/reliability | Supports physics-plus-boosting architecture, but its synthetic training strategy is not used here. Atmospheric welded-steel fatigue is not BWR SCC. |
| EPRI NP-7473-L, low-alloy steels | Only cover/license text accessible; 96-page body scanned | Technical parsing incomplete; no numerical contribution. |
| 1999 low-alloy-steel BWR cracking assessment | 10-page scanned PDF; no usable extracted text | Technical parsing incomplete; no numerical contribution. |

## Exact supplied sources

1. [Peng–Kwon–Shoji 2004](https://chatgpt.com/library?file_id=libfile_f251453dbc588191b139652413cd675f&account_id=personal)
2. [Andresen–Ford BWR modeling](https://chatgpt.com/library?file_id=libfile_02b8515403f081919369b39c13be7b9f&account_id=personal)
3. [L-grade stainless steel BWR internals](https://chatgpt.com/library?file_id=libfile_c23f286fb62881918a66a4a76934e62d&account_id=personal)
4. [PSI SCC report](https://chatgpt.com/library?file_id=libfile_26c1e1816e1c8191b3bf7b2c28668af0&account_id=personal)
5. [Modelling of environment-assisted cracking](https://chatgpt.com/library?file_id=libfile_de9b48e53fb08191adcaa2d1464dafe9&account_id=personal)
6. [Alternative to Shoji equation](https://chatgpt.com/library?file_id=libfile_bcd29df0cb7881919c0e64a877e73bdd&account_id=personal)
7. [Critique of Ford–Andresen](https://chatgpt.com/library?file_id=libfile_4302689812c081918e757b7bf600bf09&account_id=personal)
8. [LBE oxidation ML](https://chatgpt.com/library?file_id=libfile_94c04d55dd3c8191a73f99c2924dbd2a&account_id=personal)
9. [EIS matching](https://chatgpt.com/library?file_id=libfile_cefbddc0485c8191ad680a79627565e2&account_id=personal)
10. [Crack-path ML](https://chatgpt.com/library?file_id=libfile_967ebe21d7008191ade35306840a00ac&account_id=personal)
11. [2026 corrosion-fatigue XAI](https://chatgpt.com/library?file_id=libfile_d75d4271d5e8819190b4fb0c429e7731&account_id=personal)
12. [EPRI low-alloy-steel report](https://chatgpt.com/library?file_id=libfile_ed70ca710050819191c62b34c9ba5e93&account_id=personal)
13. [1999 BWR assessment](https://chatgpt.com/library?file_id=libfile_8db1e4924e6881919f7b5421a46438c4&account_id=personal)
