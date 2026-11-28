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

## Copies in the project owner's paper collection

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
