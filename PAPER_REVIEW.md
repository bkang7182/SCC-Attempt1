# Reading notes on stress corrosion cracking

The question behind the first model was whether published measurements could improve a crack-growth equation. One paper supplied both the equation and nine comparable measured rates. The rest helped explain why the equation might work, where it might fail, and which machine-learning methods were worth trying.

## The measurements and the mechanism

1. **Peng, Kwon and Shoji (2004).** Table 4 puts nine measured growth rates beside their water chemistry. Figure 5 gives the exponent for each case. Those two pieces let us compare the equation and the measurements row by row. Figure 4 also shows crack-length histories from separate slow-strain-rate tests. Those curves were outside the nine-row training set.
2. **Andresen and Ford (1994).** Their film-rupture model connects mechanical strain at the crack tip with dissolution of the exposed metal. This is the physical starting point for the growth-rate calculation.
3. **Horn et al. (1997).** Field observations of boiling-water reactor internals show how manufacturing history, residual stress and oxidizing water can matter together. That helps explain why a laboratory rate alone tells us little about when a particular component will crack.
4. **Tirbonod (PSI report).** The low-alloy-steel model includes creep at the crack tip, a local dissolution cell and a possible contribution from cleavage. It draws attention to the chemistry right at the tip, which can differ from the water chemistry measured elsewhere.
5. **Turnbull (1993).** This review compares dissolution, cleavage and hydrogen-related cracking. It explains why choosing a mechanism requires evidence for the particular material and environment.

## Where the equations are disputed

6. **Hall (2008).** Hall questions assumptions in the derivation of Shoji’s crack-tip strain-rate equation and proposes an alternative that includes strain hardening. The prototype exposes the characteristic distance as a sensitivity calculation because the predicted rate depends on that choice.
7. **Hall (2009).** This critique asks whether the Ford–Andresen treatment of current after film rupture captures the effect of strain rate. Agreement with a few measured rates would leave that physical question open.

## What the machine-learning papers contributed

8. **Deng et al. (2025).** Gradient boosting predicts oxide thickness for steels exposed to lead–bismuth eutectic. The approach inspired the small boosting model here. The oxide-thickness measurements describe a different quantity from crack-growth rate.
9. **Chen et al. (2025).** A random forest selects equivalent circuits from impedance spectra. This is an example of learning a physical model choice from measurements.
10. **Worthington and Chew (2023).** Their neural networks predict which direction a crack takes through a porous material. Void locations and the size of the region around the tip matter for that task.
11. **Nguyen and Nguyen (2026).** Their corrosion-fatigue model uses a crack-propagation solver to produce training cases for a boosted-tree predictor. In this repository, the numerical sweeps serve as model outputs. All nine training targets come from measured rates.

## Scanned reports

12. **EPRI NP-7473-L.** Only the cover and license yielded usable text during extraction. The technical body still needs review.
13. **1999 BWR low-alloy-steel assessment.** The scan yielded no usable technical text. Neither scan contributed numerical inputs.
