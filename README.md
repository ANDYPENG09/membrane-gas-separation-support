# Membrane & Gas Separation Support Workbench

A bilingual, offline application-support prototype for reviewing mixed-gas membrane tests: test context, calibrated GC compositions, permeance, separation factors, evidence and next steps. The example scenario is **synthetic** and is not experimental data or a performance claim.

**[Get the offline workbench](index.html)** · [中文说明](#中文说明)

![Synthetic membrane separation visual overview](assets/visual-overview.svg)

*Preview uses synthetic data. The interactive workbench includes all five views and individual SVG downloads.*

## What it does

- Records run identifiers, gas pair, feed / retentate / permeate absolute pressures and compositions, effective area, temperature, water partial pressures, flow and measurement checks.
- Supports **dry or humid measurements**, with or without a sweep gas. A sweep-gas outlet flow includes sweep, and the user must confirm that sweep gas contains neither target component. Gas sampled for GC must represent the membrane outlet; drying or sampling must not remove other components.
- Calculates apparent component permeances in GPU and SI, their ratio, and the composition separation factor. For dry outlet flow, `Qout,dry = Qout`; for wet outlet flow, `Qout,dry = Qout,wet × (1 − water mole fraction at the flow meter)`. GC compositions must be calibrated dry-basis mole fractions, not raw peak areas.
- With **no sweep**, optionally calculates stage cut and A recovery from dry standard feed and permeate flows. Those quantities are intentionally unavailable with sweep gas because simple outlet/feed ratios would include sweep and could ignore back-diffusion.
- Compares two valid records only when the specified gas, test, pressure, water, flow and geometry fields match. Retentate composition is a measured response and need not match. Comparisons stay within each group of synthetic examples, literature examples or user records (ordinary imports and manual runs). This is a screening aid; matching fields do not establish protocol or module equivalence.
- Documents observations, unconfirmed hypotheses, verification, next actions, and exports a report or project backup. No data are sent to a server by the app.
- Displays five live, SVG-exportable views: a conceptual membrane flow diagram, dry gas composition, component partial-pressure driving forces, a selected-metric comparison and a feed-pressure sensitivity scenario. Graphs update when the selected run changes; the reference comparison is withheld when context does not match.

## Use

1. On the [index.html file page](index.html), choose **Download raw file** and open the saved HTML in a browser. The example opens with two **synthetic humid sweep-gas runs**.
2. Choose **New run** or import a CSV matching [`examples/synthetic-cases.csv`](examples/synthetic-cases.csv). Duplicate IDs are rejected. Only standard-volume flows at **0 °C and 1 atm** are accepted; `sccm` means cm³(STP)/min under that explicit standard. The feed and sweep inputs are dry standard flows. The outlet flow may be dry or wet according to the selected basis.
3. Enter absolute pressures in bar, effective area in cm², temperature in °C, calibrated compositions in dry mole/volume percent, and water partial pressures in kPa for humid conditions. Select inlet-only or arithmetic mean of feed and retentate partial pressures; the latter requires both retentate pressure and dry composition.
4. The optional RH helper estimates local water pressure from a measured relative humidity and temperature, using NIST Antoine fits in the range 0–69.85 °C. It does not fill any side automatically: use the measurement from the relevant location. For wet outlet flow, provide the water mole percentage **at the flow meter**, which can differ from the water partial pressure at the membrane. Water partial pressures should be measured or independently determined from the actual gas condition, not guessed from the dry gas composition. Flow and GC samples must be representative of the same outlet stream.
5. Mark GC calibration, steady state, leak/integrity check and, for sweep tests, target-free sweep as confirmed only when supported by records. Unknown or failed checks pause calculations. Choose a reference run, review comparability, add evidence and print/save the report. `Save project` creates a JSON backup.

**Example sources.** The built-in demo, downloaded sample and [synthetic CSV](examples/synthetic-cases.csv) use simulated values. The [published CO₂/N₂ examples](examples/literature-cases.csv) contain two experimental summaries from [Janusz-Cygan et al.](https://doi.org/10.3390/membranes10110309) with derived flows. Import them to inspect the records and their missing inputs. Expect **ON HOLD** because the membrane area, individual pressures and QC confirmations are unavailable. [Source, license and conversions](examples/literature-cases.md) explain which values are reported and which are calculated. Case notes are project-wide. Check or replace demo notes before exporting a report.

Use the CSV header in the example. The final `example_source` column is optional. Use `synthetic` or `literature` for examples. **For your own measurements leave it blank or remove this column.** A blank, omitted or `imported` marker means an ordinary import. Older unmarked CSV and JSON imports retain their imported status. Reimport old demo data from the marked file in a fresh project if you need source separation. Markers describe origin and persist through edits, so consult the original publication for unchanged records. The CSV limit is 5 MiB. Projects support up to 10,000 runs and JSON restores up to 16 MiB. Browser storage quotas can be smaller.

`mode`: `no_sweep`, `sweep`, `unknown`; `basis`: `dry`, `humid`, `unknown`; `driving_model`: `feed_only`, `feed_retentate`, `unknown`; `flow_basis`: `dry`, `wet`, `unknown`. Check fields use `confirmed`, `unknown`, or `failed`. Leave unused numerical fields blank. Clear any positive sweep flow before selecting no sweep. Dry membrane conditions require blank or zero membrane water pressures. In the mean model the retentate pressure cannot exceed the feed pressure. If both inlet flows are provided, the dry outlet cannot exceed their sum. A/B compositions are individual calibrated mole fractions; their sums may be below 100% if other gases, including sweep, are present. Zero target composition is held for review because detection-limit information is not available.

## Visual models

The **flow schematic** illustrates feed, retentate, permeate and optional sweep paths; it is not a specific experimental piping diagram. The **composition** graph uses dry-basis GC values, with the remainder shown as other dry gases (including sweep where present). The **partial-pressure** view shows each component on its own scale and uses the selected inlet or inlet/retentate-mean driving force. The **performance** chart uses a common scale for the selected metric and only includes a reference bar after the tool's condition checks pass.

The **feed-pressure sensitivity** graph is a local, illustrative what-if calculation over ±10% of the input feed pressure. It holds the selected run's component-A permeance, temperature, dry compositions, permeate pressure and water partial pressures fixed. If the feed/retentate model is selected, it shifts both feed and retentate pressures by the same amount, holding their absolute pressure drop constant. The displayed component-A transfer flow is `permeance_A × area × Δp_A`, converted to sccm. This is a specified assumption, not a fit to measured pressure-sweep data and not a prediction of module performance; sweep mixing, concentration polarization, material changes and along-module profiles are not modeled. Invalid pressure points are omitted. A slider identifies a selected hypothetical point.

Each visualization can be downloaded separately as an SVG. Exports identify the selected record and whether it is synthetic, imported or entered manually. Data-dependent views are withheld if inputs or measurement checks are invalid.

## Calculation and boundaries

For gas `i`, use dry-basis mole fraction `z_i` and local absolute total and water pressures:

```text
p_i,side = (P_side − p_H2O,side) × z_i,dry
Δp_i = p_i,feed − p_i,permeate
     OR (p_i,feed + p_i,retentate) / 2 − p_i,permeate
n_i = Q_out,dry × y_i,dry
permeance_i = n_i / (A × Δp_i)
permeance ratio A/B = permeance_A / permeance_B
separation factor A/B = (y_A / y_B) / (x_A / x_B)
```

`n_i` is converted from standard cm³/min to mol/s using 22,414 cm³/mol, `A` to m², and `Δp_i` to Pa. The conversion defined here is **1 GPU = 3.346398 × 10⁻¹⁰ mol m⁻² s⁻¹ Pa⁻¹**, using 0 °C / 1 atm and 1 cmHg = 101325/76 Pa. A different standard-volume convention changes the SI conversion; do not combine flow data from different standards without conversion.

The mean feed/retentate driving force is an **apparent arithmetic approximation**, not an integral module model; the inlet-only option is a further approximation. Pressure/composition gradients, concentration polarization, nonideal fugacity, incomplete steady state, instrument uncertainty, geometry and gas losses are not modeled. Humidity requires explicit water partial pressures; the app does not infer humidity from a temperature or assume saturation. Permeance (GPU) is not material permeability (Barrer), and mixed-gas permeance ratio is not the composition separation factor or pure-gas ideal selectivity. The tool does not determine root cause or approve a product.

Relevant methods: [NIST water vapor-pressure parameters](https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Type=ANTOINE) support the optional RH helper. [Zhang et al., Nature Communications (2026)](https://www.nature.com/articles/s41467-026-69938-4) reports partial-pressure normalized flux and distinguishes permeance ratio from mixture separation factor; [NETL carbon capture handbook](https://netl.doe.gov/sites/default/files/netl-file/Carbon-Dioxide-Capture-Handbook-2015.pdf) distinguishes permeance, permeability and process-level factors. The implemented assumptions are spelled out above so they can be checked against each test protocol.

## Verification

```bash
node tests/test_core.cjs
node tests/test_ui.cjs
node scripts/build_preview.cjs --check
```

The checks use Node.js 24 built-ins and run from the repository root. Core tests cover independent hand-calculated humid-sweep values, wet-to-dry outlet conversion, inlet and feed/retentate models, dry no-sweep stage cut, non-positive partial pressure, missing moisture, gas balances, CSV, comparator gating and sensitivity-model consistency. UI-flow tests use a lightweight mocked DOM. The preview check verifies that the README image matches the workbench’s synthetic example; regenerate it using `node scripts/build_preview.cjs` after relevant visual changes. Browser rendering and interactive controls should also be checked after changes.

## 中文说明

在 [index.html 文件页](index.html)点击 **Download raw file**，用浏览器打开保存的 HTML，即可离线查看两组模拟湿气吹扫实验。

这是面向膜与混合气分离应用的离线中英文工具。可录入干气或湿气、有吹扫或无吹扫测试的压力、流量、GC 组成和测量状态；在输入条件完整时计算表观组分气体渗透通量系数（GPU）、透过率比和组成分离因子。湿气需填写膜处水蒸气分压；吹扫气须确认不含目标组分。出口总流量和 GC 组成需对应同一气流。

计算使用进料侧入口分压或进料／截留侧平均分压，属于表观近似。GPU 不是 Barrer；组分透过率比、组成分离因子和单组分理想选择性也不能混为一谈。有吹扫气时不计算透过量占比和回收率。工具还提供膜分离流程、干基气体组成、分压驱动力、指标比较和压力敏感性五种可导出的 SVG 图。压力敏感性图采用固定渗透通量系数等假设，仅为局部情景计算，不是实测数据或工艺预测。内置案例全部为模拟数据；工具不自动判定故障原因。

导入个人测试记录时，删除示例文件末列 `example_source` 或留空。模拟数据、文献示例与用户记录仅在各自组内比较。[文献 CSV](examples/literature-cases.csv) 来自两组公开 CO₂/N₂ 实验，部分流量由文献数值推算。因缺少膜面积、各侧绝压和完整检查记录，导入后应显示“暂停计算”。请参阅[来源与换算](examples/literature-cases.md)。从吹扫模式切换到无吹扫时请清空吹扫流量，选择干燥条件时请清空膜处水蒸气分压或填零。
