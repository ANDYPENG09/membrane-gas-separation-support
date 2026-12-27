# Public CO₂/N₂ separation examples

[Import these two published examples](literature-cases.csv) using **Import CSV**. Both runs should stay **ON HOLD**. The [synthetic examples](synthetic-cases.csv) provide the complete calculation demonstration.

Aleksandra Janusz-Cygan, Jolanta Jaschik, Artur Wojdyła and Marek Tańczyk, [The Separative Performance of Modules with Polymeric Membranes for a Hybrid Adsorptive/Membrane Process of CO₂ Capture from Flue Gas](https://doi.org/10.3390/membranes10110309), *Membranes* 10 (2020), 309. © 2020 the authors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The CSV adapts selected reported values and includes unit conversions and derived quantities. The source attribution and CC BY terms apply to this adaptation separately from the code license.

## Reported conditions

The authors tested commercial hollow-fiber modules at the Polish Academy of Sciences. We manually transcribed the maximum-purity examples in [§3.2, text preceding Figures 7 and 8](https://www.mdpi.com/2077-0375/10/11/309) and read temperatures and inlet composition from the figure captions. We used no curve digitization or simulation values. The dry binary mixture was 70 vol% CO₂ in N₂ at 0.05 kmol h⁻¹. The apparatus used a CP-4900 microchromatograph (§2.1). The CSV uses the no-sweep configuration represented in the experimental setup (Figure 1).

| Source | Module | Temperature (K) | Feed/permeate pressure ratio | Permeate CO₂ (vol%) | CO₂ recovery (%) |
|---|---|---:|---:|---:|---:|
| Fig. 7 | PRISM PA1020 | 293 | 2.5 | 95 | 58.1 |
| Fig. 8 | UMS-A5 | 295 | 5.8 | 98.6 | 20.2 |

## Derived CSV fields

- Temperature in °C equals the temperature in K minus 273.15. Each N₂ percentage is 100 minus the CO₂ percentage.
- Feed flow in sccm equals `0.05 × 1000 × 22414 / 60`, using the workbench's 0 °C / 1 atm convention.
- Dry outlet flow follows the recovery definition in §2.3. We calculated `Qout = Qfeed × (recovery_pct / 100) × (feed_CO2_pct / permeate_CO2_pct)`. The results are approximately 7,996 and 2,679 sccm respectively. Extra decimals in the CSV preserve arithmetic precision only. The study's rounded recovery and purity limit experimental precision.

Section 2.2 reports that membrane area was undisclosed. A pressure ratio cannot supply two individual absolute pressures. The example leaves them blank along with retentate values. We assign no driving-force model and make no claims about QC checks. Keep these gaps visible when reviewing reports. The data cannot validate an area-normalized GPU value.
