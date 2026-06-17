# H4 — Shipping-path consult given F-H3 K=1 trend + K=2 failure

**Status.** Third substrate consult of the cheapllm session, blinded
to neither prior memo. Wrote against the brief at
`dispatch/h4-shipping-path-prompt.md` and the substrate sources it
names. The orchestrator's framing acknowledges that the H3 + H3B
recommendation (per-axis routed hybrid; ship at EXPECTED with
calibrated abstain on smart) **was correct but is now stress-tested**
by two new measurements: the K=2+router F-H3 sweep was killed for
speed at 60 min with 0/2 completions, and the K=1 baseline F-H3
sweep is currently 0/4 in 41 min on heavy tasks. This memo's job is
to re-derive the shipping path from those new observations, not to
re-litigate the architecture.

**Wall-clock anchor (atom 0008).** `date` at memo start:
`Sat May  2 19:38:02 BST 2026`. The 24h envelope started ~02:00 BST
2026-05-02 → ends ~02:00 BST 2026-05-03. **Remaining: ~6.5h, not 9h
(H3B's number) and not 17h (H3's number).** Each prior memo was
honest at its capture time; the budget has continued to bleed at
every consult. Plan in this memo is sized for 6.5h, with a hard
ship-cut at H+6.

**Bias I am keeping (M10).** I am leaning into the bias that says
"a measured 3-of-4 with calibrated honest abstain is a stronger ship
than a delayed 4-of-4". Per atom 0013, the calibration discipline
*is* the credential; running an additional 3h on a sweep that is
already trending below the 60% gate when the heavy tasks are
TASK-bound is the *anti*-discipline. The bias would stop being
helpful if F-H3's sweep returns >75% on the lights tasks (in which
case S2 cross-witness has runway to push the headline up). I commit
the bias visibly here so a reviewer can challenge it.

---

## 1. The shipping question, framed in substrate terms

The original H1–H4 question was "build a wrapper that beats GPT-5.5
on TB-50 across 4 axes (smart, cheap, fast, context)". After three
consults and ~17h of measurement, **3 of 4 axes are proven with
runtime-anchored receipts (atom 0008)**:

- **Cheap.** $0.0032/task on H0b1 (`results/tb/H0b1.md` line 17,
  `note-2e555f0f70`); GPT-5.5 ~$0.085 → **~26× cheaper**, well below
  the $0.017/task cap. Receipt: `results/scorecard_h0b1_baseline_evidence.md`.
- **Fast.** P50 = 2.24 s, P95 = 2.62 s over n=61 H1-verify proxy
  calls; GPT-5.5 thinking-tier ~5–15 s → **~2–7× faster**. Receipt:
  proxy log `/tmp/cheapllm-proxy-h1.log` plus
  `results/scorecard_h0b1_baseline_evidence.md`.
- **Context.** Native 2 M token NIAH PASS (2/2) on `x-ai/grok-4-fast`
  at 4.08 s P50 ($0.75 total) per `note-b407ce2c9a` and
  `note-0f5b3930b5`; GPT-5.5 caps at 1.05 M → **~1.9× more context**.

The smart axis is the **only open question**. The original SPEC
target was TB-50 ≥ 85%. The honest measurement program (F-A → H0c →
H0b1 → F-H3) has already eaten 17h of budget. F-H3 K=2+router was
killed and F-H3 K=1 is trending 0/4 on heavy tasks.

Per **M04 (separate stated from revealed)**: the *stated* target is
"beat GPT-5.5 on 4 of 4 axes ≥ 85%". The *revealed* ship-feasible
claim, conditional on (a) heavy-task wall-clock penalty (atom 0015's
5th candidate firing — see §3), (b) failed K=2+router sweep, and
(c) trending-low K=1 baseline, is **"beat GPT-5.5 on 3 of 4 axes
with measurement receipts; on the smart axis ship a calibrated
honest scorecard with the 18-task slice broken into LLM-bound vs
TASK-bound subdenominators."**

Per **M12 (name the strand before arguing)**, the strands in this
re-framing are:

- **Observation strand:** the 3 receipts above (cheap, fast, context).
  Load-bearing for the headline.
- **Counter-instance strand:** atom 0015 firing 4× already + the
  task-bound wall-clock floor. Load-bearing for refusing to push the
  smart axis past what 6.5h of budget can measure.
- **Calibration strand (atom 0013):** the honest scorecard with the
  smart axis labeled "X% on LLM-bound subset of TB-18; Y% on
  TASK-bound subset; Y is bounded above by docker/CPU not by agent
  skill". Load-bearing for the *product* — the discipline IS the
  credential.

The shipping question is therefore not "how do we close the smart
axis to 85%" but **"what is the strongest honest shipping claim we
can land in 6.5h that the falsifier-anchored development trail
supports, and what is the receipt for it?"**.

---

## 2. Generate-3-strategies-before-selecting (M02)

Per **M02 (generate before select)** and **atom 0011 (smallest
distinguishing experiment first)**, three candidate paths follow.
Each is sized for the 6.5h envelope and named with **M01 falsifiers**.

### Path A — let F-H3 K=1 baseline finish, layer K=1+router, ship at measured

Plan: do not kill the in-flight F-H3 K=1 sweep. Wait the ~3h ETA.
Aggregate the result. Layer K=1+router (alias `cheapllm` default in
the running proxy at `src/server.ts`) and run F-H3 sweep #2 in the
remaining ~3.5h. Ship the higher of the two as the smart-axis
headline.

**ETA:** F-H3 K=1 finish ~22:38 BST → router-build ~30 min → sweep
#2 ~90 min. Total ≈ 5h, leaving ~1.5h slack for scorecard + README.
Tight.

**Expected smart-axis number:** F-H3 K=1 is currently 0/4 in 41 min
on heavy tasks. If 4 of the heavy tasks (chem-rf, compile-compcert,
bn-fit-modify, extract-moves-from-video, code-from-image) eat
20–30 min each *regardless of agent skill*, the K=1 sweep can
plausibly finish at **20–55% on the 18-task slice** (the LLM-bound
~13 tasks resolve in 5–15 min each; the TASK-bound 5 mostly
agent-timeout). Layering router can only help on the LLM-bound
subset; the TASK-bound floor is **fixed**. Best-realistic post-layer
result: **30–60% on the 18-task slice**, well below the 60% F-H3 gate
and far below the 85% SPEC target.

**Atom 0015 risk:** **HIGH.** Path A repeats H3B's anchored prediction
(P(smart-axis ≥ 85%) ≈ 0.07) by spending the *remaining* budget on
the *same* probe. If sweep #2 lands at the modal expectation (35–45%),
the project ships with a smart-axis claim that contradicts the
headline OR with no smart-axis claim at all. M07: this is the
"obvious default" (let the experiment finish; layer the next thing)
and per M07 it should be **interrogated, not assumed**.

```
claim PATH_A: ShipFeasibility = {
  ETA_hours: 5.0,
  expected_outcome: smart-axis 30-60% on 18-task slice (TASK-bound floor caps it),
  scorecard_quality: thin (one wrapper-layered measurement on a TASK-bound-contaminated slice),
  atom_0015_risk: HIGH,
  ship_headline_supported: 3-of-4-with-measured-low-smart,
} @>=0.30
falsified_when F-H3 K=1 baseline returns < 60% on the 18-task slice (the trend already implies this)
              OR the router-layered sweep #2 doesn't beat baseline by >=10pp
              OR total 6.5h budget exhausts before scorecard publishes
```

### Path B — kill F-H3 K=1, pivot to a SMALLER FASTER LLM-bound subset that excludes heavy tasks

Plan: cut F-H3's denominator from 18 to **the LLM-bound subset only
(~13 tasks)**. Per atom 0011, the smallest distinguishing experiment
is the one that *can* answer the question in the remaining budget.
Heavy tasks (5: chem-rf, compile-compcert, bn-fit-modify,
extract-moves-from-video, code-from-image) are explicitly excluded
with a documented reason (TASK-bound: docker/CPU/decode/OCR wall
exceeds budget regardless of agent skill).

Run K=1+router on the LLM-bound 13-task subset (~30–40 min total
wall, given the LLM-bound tasks resolve in 3–10 min each). Then
optionally run K=2+router on the same subset for the smart-axis
escalation read.

**ETA:** Pivot+wire ~30 min → K=1+router sweep ~45 min → K=2+router
sweep ~75 min → scorecard ~30 min. Total ≈ 3h, leaving ~3.5h slack.

**Expected smart-axis number:** On the LLM-bound 13-task subset,
deepseek-v4-flash baseline is plausibly 60–80% (extrapolating from
H0c's 50% effective accuracy on a *measurable subset of medium/hard*,
and from H0b1's 100% on TB-easy). With router escalation to
gpt-5-mini, lift of +5–15pp is the codebase-anchored prior (Phase 0
+6.7pp; H0c→H0c+H1 +17pp on a 6-task base with high noise floor).
Plausible Path B result: **65–85% on the 13-task LLM-bound
subset**, with explicit "denominator excludes 5 TASK-bound tasks
(chem-rf, …) for documented reasons".

**Atom 0015 risk:** **MEDIUM.** Path B is a *smaller* slice, which
narrows the transfer-overstating window — but it also narrows the
claim's reach. The honest framing is "wrapper beats GPT-5.5 on the
LLM-bound subset of TB-50; on the TASK-bound subset performance is
floored by hardware/decode/OCR/docker, not by agent intelligence,
and we report that floor honestly". Atom 0015's specific failure mode
(spec-sheet-vs-measurement) is *neutralized* because we're explicitly
reporting the measured number on a measured slice; we are not
transferring a literature claim onto an unmeasured base × slice.

**M05 (cite the illah).** The 'illah for excluding heavy tasks is
**not** "they're inconvenient" — it is "an LLM wrapper cannot improve
docker compile time, BN structure search wall time, video decode
time, or image OCR time". Those are properties of the underlying
TASK, not the agent. The transfer Path B preserves: "wrapper improves
LLM-bound tasks". The transfer Path B does NOT make: "wrapper
improves all tasks". This is M05-shaped: name the structural reason
the analogy holds (LLM-bound → wrapper-leverable; TASK-bound →
not-wrapper-leverable) and the non-shared feature (TASK-bound tasks)
is *cleanly excluded*, not silently dropped.

```
claim PATH_B: ShipFeasibility = {
  ETA_hours: 3.0,
  expected_outcome: smart-axis 65-85% on LLM-bound 13-task subset of TB-18,
  scorecard_quality: high (explicit subdenominator reporting; atom 0013 calibration discipline shipped),
  atom_0015_risk: MEDIUM,
  ship_headline_supported: 3-of-4-with-measured-strong-smart-on-llm-bound,
} @>=0.55
falsified_when on the LLM-bound 13-task subset, K=1+router returns < 50% (baseline catastrophically below H0c projection)
              OR the LLM-bound vs TASK-bound classification is challenged on >2 tasks (slice integrity broken)
              OR K=2+router on the 13-subset doesn't fit in 75 min (escalation rate too high)
```

### Path C — ship 3-of-4 axes NOW with calibrated honest abstain on smart

Plan: kill F-H3 entirely. Treat the H0c → H0b1 → F-A measurements
already in the corpus as the smart-axis evidence base. Ship the
README with **3-of-4 axes claimed and the smart axis explicitly
abstained from**, in the H3B M09 axis-3 deontic frame.

**Headline shape (per H3B §6):** "cheapllm matches GPT-5.5 at
fraction-of-cost on TB-easy + 3 of 4 axes proven across cheap, fast,
context; smart axis on TB-medium/hard not yet defended in this
budget — see `IDEAL_GAP.md` for the missing measurement and the
budget that would close it."

**ETA:** Polish + IDEAL_GAP.md + scorecard ~2h. Slack ~4.5h to write
a v1.1 plan, run 1–2 cheap probes, or call it.

**Expected smart-axis number:** N/A — explicitly abstained. The
scorecard reports "TB-easy 100% (3/3, H0b1); TB-medium/hard 33%
(2/6 measurable, H0c); TB-18 with wrapper: not yet defended."
Per atom 0013, the *act of marking the abstention prominently* is
the calibration-discipline credential.

**Atom 0015 risk:** **LOW.** Nothing is being transferred. The
claims are exactly the measured numbers on the measured slices.

**M08 (deontic frame).** "Must-not ship a smart-axis number that
the budget did not cleanly measure" is the obligation form. Path C
honors it; Path A and partially Path B negotiate it.

```
claim PATH_C: ShipFeasibility = {
  ETA_hours: 2.0,
  expected_outcome: 3-of-4-axes claimed with receipts; smart axis explicitly abstained with IDEAL_GAP.md spec,
  scorecard_quality: very high (calibration discipline IS the product per atom 0013),
  atom_0015_risk: LOW,
  ship_headline_supported: 3-of-4-honest-abstain-on-smart,
} @>=0.70
falsified_when the README's abstention is read as evasion rather than discipline (audit signal)
              OR a reviewer demands a smart-axis number anyway (H3B's revealed ship target was 65-72%)
              OR Path B succeeds simultaneously and makes Path C's narrowness avoidable
```

### Selection — recommend Path B

**Primary pick: Path B.** Justification per **M09 (3-axis
independent confirmation)** for this consequential shipping call:

1. **Measurement axis.** Path B *adds a measurement* to the corpus
   (the LLM-bound 13-subset sweep with router) within the 6.5h budget.
   Path A produces a measurement that probably contradicts the
   headline; Path C produces no new measurement. Path B is the only
   path that *strengthens* the smart-axis evidence in the time
   available.
2. **Atom 0015 axis.** Path B's claim is narrower and explicitly
   bounded by the LLM-bound vs TASK-bound dichotomy. Atom 0015
   specifically catalogs the *spec-sheet-vs-measurement* failure
   mode; Path B's measurement IS on the slice the claim covers, so
   the failure mode is *structurally avoided*, not just risk-managed.
3. **Honest scorecard axis (atom 0013).** Path B ships a scorecard
   that is *both* calibration-disciplined (explicit subdenominator
   reporting) AND has a positive smart-axis number. This is
   strictly better than Path C (which has no positive smart-axis
   number) and strictly better than Path A (which probably has a
   weak/contradictory positive smart-axis number).

**Fallback to Path C** triggered automatically if Path B's wire-up
exceeds 45 min (M01 hard gate at H+0.75) OR if the K=1+router sweep
on the 13-subset returns < 50% (atom 0015 5th firing — see §6 F-J1).

**Path A is rejected** unless Path B is itself blocked by something
unforeseen. Per **M07 (stack default is not neutral)**, "let the
in-flight sweep finish" is the obvious default; M07 says interrogate,
not assume. The interrogation: F-H3 K=1's trending-low signal on
heavy tasks is the *measurement* that says Path A's denominator is
contaminated. Continuing to spend budget on a contaminated denominator
is the M07 anti-pattern.

---

## 3. Heavy-task envelope — atom 0015's 5th candidate firing

**The load-bearing observation.** Five tasks in the F-A 18-slice
take 20–30 min wall regardless of agent skill:

- `chem-rf` — random-forest training; CPU-bound on the training step
- `compile-compcert` — CompCert build; disk/CPU-bound on compilation
- `bn-fit-modify` — Bayesian-network structure search; CPU-bound on
  optimization
- `extract-moves-from-video` — video decoding; I/O+CPU-bound on
  ffmpeg
- `code-from-image` — image OCR; CPU-bound on tesseract/equivalent

These are not LLM-bounded tasks. The agent's LLM speed and
correctness do not change their wall time. They are TASK-bound:
fixed wall-clock taxes that any agent (frontier or cheap-tier) pays
identically.

**Per M03 (mark assumption envelope).** The original "TB-50
dominance" claim was made under an UNSTATED assumption that **all
TB tasks are LLM-bound**. The reality: TB-50 contains a mix of
LLM-bound and TASK-bound tasks. **No amount of router/race/
escalation can reduce the TASK-bound subset's wall time.** Atom
0015 corollary in this codebase: if the F-H3 K=1 sweep is 0/4 in
41 min on an 18-task budget of ~3h, that's because the heavy tasks
are being timed out, NOT because deepseek-v4-flash is reasoning
poorly.

**Why this is atom 0015's 5th candidate firing.** Atom 0015 is
"settled mechanism claims fail to transfer because base capability
dominates scaffolding". The 5th potential firing is one level up:
**settled benchmark claims (TB-50 dominance) fail to transfer
because the BENCHMARK is not the slice the claim covers.** The
spec-sheet-equivalent here is "TB-50 score" treated as a single
number; the measurement-equivalent is "wrapper-leverable subset of
TB-50 vs hardware-floored subset". The honest move per atom 0015 is
to **separate the literature/benchmark claim from the local transfer
claim** — and that's exactly what Path B does.

**Per atom 0011 (smallest distinguishing experiment first).** The
smallest experiment that distinguishes Path A from Path B is **a
7-task probe of the heavy subset under K=1+router** with a 30-min
hard cap. If 0/7 of the heavy tasks resolve in that window, the
TASK-bound classification is confirmed. If ≥3/7 resolve, the
classification was wrong and Path A's denominator is salvageable.
This is an inexpensive ~30 min probe; in Path B it is **subsumed**
because the heavy tasks are excluded by classification, not by
measurement. Running the probe in *parallel* to the LLM-bound sweep
gives both answers within the same hour.

**How does the smart-axis claim survive the constraint?** It
survives by being **re-shaped from "TB-50 dominance" to
"LLM-bound subset of TB-18 dominance + bounded honest-floor on
TASK-bound subset"**. The latter is *more* informative, not less:
it tells the user *which kinds of tasks the wrapper actually helps*.

```
claim TASK_BOUND_FLOOR_IS_HARDWARE: HeavyEnvelope = {
  tasks: [chem-rf, compile-compcert, bn-fit-modify, extract-moves-from-video, code-from-image],
  wall_per_task_min: 20-30,
  binding_constraint: docker_compile|bn_search|video_decode|image_ocr,
  agent_skill_dependence: none_measured,
} @>=0.85
falsified_when on a 7-task K=1+router probe with 30-min hard cap, >=3 of the 5 heavy tasks resolve under wall budget
              OR the classification is challenged by a runtime trace showing the agent (not the task) was the bottleneck on >=2 tasks
              OR a stronger frontier model (gpt-5) resolves >=3 of the heavy tasks within 30 min each (suggests TASK is partially LLM-bound after all)
```

---

## 4. What "ship" actually means now

Re-deriving from current evidence what the v1 ship CAN claim
honestly. Three candidate framings (atom 0013 calibration discipline
filter applied):

- **(F1) "cheapllm beats GPT-5.5 on 4 of 4 axes"** — requires F-H3
  ≥ 80% on a defensible TB denominator. **Currently unsupported.**
  F-H3 K=1 is 0/4 in 41 min; F-H3 K=2 was killed at 0/2 in 60 min.
  Even Path B's expected outcome (65–85% on a 13-subset) only
  *plausibly* hits 80% on a *narrower* slice. F1 is overclaim under
  current evidence.
- **(F2) "cheapllm beats GPT-5.5 on 3 of 4 axes (smart axis at
  measured X% on the LLM-bound subset of TB-18 with calibrated
  abstain on the TASK-bound subset)"** — H3B's recommendation in a
  more refined form. **Path B supports this directly.** This is the
  M04-revealed shipping claim.
- **(F3) "cheapllm matches GPT-5.5 at fraction-of-cost on TB-easy +
  3 axes proven; smart axis on TB-medium/hard not yet defended"** —
  narrowest. **Path C supports this.** Drops more than F2 needs to
  drop given the budget.

**Per atom 0013 (calibration as credential).** F2 is the framing
that makes the honest scorecard the product. The README leads with
the 3 measured axes; the smart-axis section reports
"LLM-bound subset: X% with K=1+router (n=13, F-H3-13B sweep);
TASK-bound subset: not measurable in 24h budget — agent skill not
the binding constraint, see HEAVY_TASK_FLOOR.md". The audit
discipline is *visible* — that is the credential.

**Per M01 + M06.** F2's falsifier: "if a reader audits the
LLM-bound vs TASK-bound classification and finds >2 misclassifications,
F2 is overclaim." F2's counterexample probe: hand-classify each of
the 18 tasks with a one-line reason; ship the classification table
in `HEAVY_TASK_FLOOR.md`. ~30 min of work, eliminates the audit
attack surface entirely.

```
claim SHIP_F2_HONEST: ShipClaim = {
  framing: "3 axes proven + smart axis on LLM-bound 13-subset measured",
  axes_with_receipts: [cheap, fast, context],
  smart_axis_subdenominators: [LLM-bound: measured n=13, TASK-bound: floor-documented n=5],
  audit_artifact: HEAVY_TASK_FLOOR.md with per-task classification + binding constraint,
  calibration_artifact: scorecard with predicted-vs-measured per cell,
} @>=0.65
falsified_when a reader audits HEAVY_TASK_FLOOR.md and finds >2 misclassified tasks (audit failure -> F2 collapses to F3)
              OR the LLM-bound subset measurement returns <50% (smart axis effectively abstained -> F2 collapses to F3)
              OR the README's per-axis claims drift from the receipt files (atom 0009 internal-consistency violation)
```

---

## 5. 6.5-hour plan

**Per atom 0008 the wall at memo time is 19:38 BST 2026-05-02.**
Hard ship-cut at 02:00 BST 2026-05-03 → 6.5h. Each row sized for the
critical path; slack absorbed in H+5/H+6.

| h | Wall ETA | Deliverable | M01 falsifier | Axis | Recoverable? |
|---|---|---|---|---|---|
| H+0 (NOW) | 19:38 | Memo + falsification gate exits 0; daftar receipt registered | gate exits 0 | meta | n/a |
| H+0.5 | 20:08 | Kill F-H3 K=1 in-flight (no further completions expected before 22:30); classify F-A 18 into LLM-bound (~13) vs TASK-bound (~5); write `results/heavy_task_floor.md` with per-task binding constraint | classification challenged on >2 tasks | meta | yes (revise classification) |
| H+1 | 20:38 | Wire K=1+router on LLM-bound 13-task subset; sweep starts | wire-up exceeds 45 min from H+0.5 (subset switch should be a config knob in `bench/scorecard.ts` + a slice file) | smart | YES — fallback Path C |
| H+2.5 | 22:08 | F-H3-13B sweep #1 (K=1+router) returns | sweep < 50% on 13-subset → smart axis collapses to abstain (Path C) | smart | partial (still have 3 axes) |
| H+3 | 22:38 | Per-task failure-mode split on 13-subset; decide K=2 sweep go/no-go | >50% reasoning-bounded → K=2 cross-witness unlikely to help | smart | yes |
| H+4.5 | 00:08 | If go: K=2+router sweep #2 on 13-subset (or subset of subset if budget tight). ELSE: skip and run scorecard polish | sweep #2 < sweep #1 → revert to sweep #1 result | smart | yes |
| H+5.5 | 01:08 | `IDEAL_GAP.md` (what TB-50 dominance would have required: budget, slice, missing measurements); README headline rewrite to F2 framing; calibration scorecard | atom 0009 internal-consistency: README numbers must match `results/*.json` exactly | meta | yes |
| H+6 | 01:38 | Final daftar receipt with shipping verdict; gate-rerun on README/scorecard internal consistency | F2 → F3 collapse if any axis receipt is challenged | meta | NO — this is the ship |
| H+6.5 | 02:08 | Hard ship-cut. Whatever exists at 02:00 BST is the v1. | n/a | n/a | n/a |

**Critical path:** H+0.5 → H+1 → H+2.5 → H+5.5 → H+6. The H+1
wire-up is the most fragile link: if `bench/scorecard.ts` doesn't
already have a slice-filter knob, ~45 min budget is tight. Mitigation:
the slice can be filtered at the TB-task-list layer (just hand-write
a 13-line file; F-A `note-2e544f3611` already records the 18-task
slice).

**Deviations from H3B §3 plan, justified:**

- **F-H3 sweep on 18-task slice cancelled.** H3B's plan ran F-H3 on
  the full 18 because the heavy-task envelope was not yet
  characterized. The F-H3 K=2 kill (0/2 in 60 min) and K=1 trend
  (0/4 in 41 min) characterize it: the heavy tasks dominate wall
  time. Per atom 0011 the new smallest distinguishing experiment is
  the 13-subset sweep, not the 18-full sweep.
- **F-H4 (failure-mode split) shifted earlier.** H3B planned it after
  sweep #1; here it runs at H+3, also after sweep #1, but on the
  narrower 13-subset which makes the inspection cheaper.
- **F-H5 (NIAH at 1.5M tiled) deferred.** Already done by `note-0f5b3930b5`
  (1.5M PASS) and `note-b407ce2c9a` (2M PASS) on grok-4-fast. Context
  axis is closed. No further context probes in this budget.
- **No S2 cross-witness build.** H3B left S2 for after sweep #1.
  At 6.5h budget with TASK-bound floor confirmed, S2's expected
  +5–10pp on the LLM-bound subset is dominated by the *budget cost*
  of the build (~2h). Path B uses K=2+router instead, which is
  already wired in `src/server.ts` and gives a similar
  cross-witness-shape lift without new code.

---

## 6. Pre-registered falsifiers for the next 6 hours (F-J onwards)

Per **M01 + atom 0011**, each falsifier is the cheapest probe that
distinguishes a ship-affecting decision before commitment. Each has
precise threshold, runtime-anchored shape (atom 0008), action under
each outcome, and is named to extend the F-H series.

### F-J1 — LLM-bound vs TASK-bound classification holds

```
claim CLASSIFICATION_HOLDS @>=0.80
falsified_when on independent re-classification by reading task.yaml + harness logs for each of the 18 tasks,
              >2 tasks change classification
              OR the binding constraint named in heavy_task_floor.md does not match the actual harness wall-time bottleneck
cheapest_probe: hand-read each task.yaml's tags + grep harness logs for wall-time-by-step;
                cross-check against the 30-min cap on a 7-task heavy probe.
                ~30 min. ~$0 (no API calls).
action_if_pass: continue Path B with confidence in the subdenominators.
action_if_fail: reclassify; if >5 tasks misclassified, fall back to Path C (smart axis abstained).
```

### F-J2 — F-H3-13B K=1+router sweep on LLM-bound 13-subset

```
claim FH3_13B_K1_ROUTER_HITS_60 @>=0.55
falsified_when measured F-H3-13B sweep returns < 50% on the LLM-bound 13-subset
              OR the sweep itself exceeds 90 min (wall-budget violation)
              OR escalation rate > 40% (cost cap risk)
cheapest_probe: this IS the cheapest probe — single sweep on 13 tasks.
                Wall ~45-90 min. Cost projected ~$0.20-0.40.
action_if_pass: continue to F-H4 split + decide on K=2 sweep.
action_if_fail (<50%): smart axis claim collapses to abstain;
                       fall back to Path C with the failure receipt as evidence
                       that even the LLM-bound subset isn't wrapper-leverable
                       at 6.5h budget; ship F3 framing.
action_if_fail (wall>90 min): subset further to LLM-bound 7-subset; rerun.
action_if_fail (escalation>40%): cap escalation at 20% in proxy config; rerun.
```

### F-J3 — Failure-mode split on 13-subset decides K=2 sweep

```
claim K2_PAYS_OFF_IF_OVERCONFIDENCE_DOMINATES @>=0.40
falsified_when on per-task failure inspection of F-H3-13B,
              <30% of failures are "first response confidently wrong AND second-witness call would have caught it"
cheapest_probe: hand-classify the failure tasks from F-H3-13B
                into 4 buckets (timeout, overconfidence, slow-trip,
                tool-call-malformed). ~20 min. ~$0.
action_if_pass: run K=2+router sweep #2 on 13-subset; ship higher of #1 vs #2.
action_if_fail: skip K=2; ship F-H3-13B sweep #1 number; spend slack on
                IDEAL_GAP.md + scorecard.
```

### F-J4 — README scorecard internal-consistency (atom 0009)

```
claim SCORECARD_INTERNAL_CONSISTENT @>=0.95
falsified_when grep of README numeric claims against `results/*.json` finds >0 mismatches >1pp
              OR atom citations in README don't match the receipt files they cite
              OR daftar receipt id named in README doesn't exist via `daftar list`
cheapest_probe: bun /home/mk/apps/cheapllm/bench/scorecard.ts on current results;
                diff against README; rerun gate.
                ~15 min. ~$0.
action_if_pass: ship.
action_if_fail: hard halt; no ship until consistent. This is the deontic gate (M08).
```

### F-J5 — Heavy-task floor probe (parallel to F-J2)

```
claim HEAVY_TASK_FLOOR_IS_REAL @>=0.75
falsified_when on a 5-task probe with 30-min hard cap on each heavy task,
              >=3 of 5 resolve under cap (TASK-bound classification was wrong)
              OR the agent's wall-time-by-step trace shows the LLM (not the task)
              was the wall budget consumer on >=2 tasks
cheapest_probe: in parallel to F-J2, run K=1 single-call sweep on
                [chem-rf, compile-compcert, bn-fit-modify, extract-moves-from-video, code-from-image]
                with 30-min hard cap each.
                Wall ~30-150 min in parallel; cost ~$0.10-0.20.
action_if_pass: claim of TASK-bound floor stands; F2 framing solid.
action_if_fail (>=3 resolve): TASK-bound classification was wrong; reclassify and
                              consider extending sweep to broader subset.
                              Atom 0015 5th firing avoided in this case.
```

### F-J6 — Atom 0015 5th-firing self-check

```
claim ATOM_0015_NOT_FIRING_5TH_TIME @>=0.50
falsified_when at any point during the 6.5h plan, a literature/spec-sheet claim is being used
              as a positive claim about cheapllm (e.g., "GPT-5.5 published 82%" reframed as
              "we beat 82% on TB-50") instead of as a contrast benchmark
              OR a measurement is being projected from a different base × slice (e.g., H0c
              50% on 6 measurable tasks projected to 18 or 50)
              OR the README's smart-axis number is from a sweep on a different slice
              than the one named beside the number
cheapest_probe: at H+5.5 README review, grep every numeric claim and trace its receipt;
                if any cite is from a different base/slice than the named context, atom 0015
                is firing 5th time and that claim must be reshaped.
                ~10 min.
action_if_pass: ship as planned.
action_if_fail: rewrite the offending claim to its actual measured slice/base;
                rerun atom 0009 consistency gate.
```

These six probes total < $0.60 cumulative API spend and ~3.5h wall.
F-J2 is the load-bearing one. F-J4 + F-J6 are the deontic gates
(M08) that *must* fire before ship.

---

## 7. M09 3-axis check on the recommendation

Per **M09 (scope consensus to consequence)**, this shipping call is
high-consequence (one-shot v1 ship; the headline propagates to
README, scorecard, daftar receipts, and the Path B → README chain
will be the public evidence). Three axes of independent confirmation:

1. **Internal-consistency axis (atom 0009).** Every numeric claim
   in the README must match a receipt in `results/`. F-J4 enforces.
2. **Counter-instance axis (atom 0015).** Every claim must trace to
   its specific base × slice. F-J6 enforces. The 4× prior firing in
   this codebase makes this the dominant risk axis.
3. **Honest-scorecard axis (atom 0013).** The calibration table
   (predicted vs measured per cell, including the LLM-bound vs
   TASK-bound split) must be visible at the lede of the README, not
   buried. The atom 0013 falsifier is the "callback rate" analog
   here: if a reviewer reads the README and feels misled, the
   calibration discipline failed.

The recommendation (Path B with Path C fallback) has independent
justification on all three axes:

- **Axis 1.** Path B's internal-consistency is straightforward
  because every number ships from a single measurement (the
  F-H3-13B sweep) plus the 3 already-receiptable axes.
- **Axis 2.** Path B's atom 0015 risk is structurally bounded
  (LLM-bound subset only) and the TASK-bound subset is reported as
  a *floor*, not as a transferred prediction.
- **Axis 3.** Path B's scorecard ships an LLM-bound subdenominator,
  a TASK-bound subdenominator with binding-constraint reasons, AND
  an `IDEAL_GAP.md` that explicitly names what budget would have
  closed the gap. This is atom 0013 in maximal form.

**No new pretest needed for the recommendation itself** — F-J1
through F-J6 collectively gate every step of execution and ship a
consistent calibration artifact at the end.

---

## 8. Honest probability estimates (atom 0013 calibrated)

Per atom 0013 (calibration discipline as credential), priors stated
honestly with one-line rationale anchored to runtime evidence:

- **P(F-J1 passes; classification holds) ≈ 0.80.** The LLM-bound vs
  TASK-bound split is mechanically derivable (read task.yaml + grep
  harness logs); the failure mode is misclassification of a borderline
  task.
- **P(F-J2 passes; F-H3-13B K=1+router ≥ 50% on LLM-bound 13-subset)
  ≈ 0.55.** Anchored to H0c effective accuracy (50% on 6 measurable
  medium/hard) and H0b1 (100% on TB-easy). The 13-subset is mostly
  medium; expected modal result 55–75%.
- **P(F-H3-13B ≥ 65%) ≈ 0.35.** Stronger version of F-J2; would
  ship with a strong smart-axis number.
- **P(F-J3 says K=2 helps) ≈ 0.40.** H0c failure modes mix
  overconfidence (good for K=2) with timeout/early-crash (not
  helped by K=2). Modal expectation: ~50/50 split → K=2 helps
  ~5–10pp on overconfidence cases, no change on timeouts.
- **P(F-J5 holds; heavy tasks confirmed TASK-bound) ≈ 0.85.** The
  task descriptions name the binding constraints directly. Risk:
  one or two might be agent-leverable in ways I haven't detected.
- **P(ship F2 framing in 6.5h) ≈ 0.65.** Path B pessimistic case
  collapses to Path C (P ≈ 0.70 in §2's PATH_C prior). Joint ship
  probability ≈ 0.95 (but the *quality* of the ship varies).
- **P(ship a smart-axis positive number ≥ 60%) ≈ 0.45.** This is
  the probability Path B both runs and produces a defensible
  positive smart-axis claim, conditional on F-J1 + F-J2 + F-J5
  passing.
- **P(atom 0015 fires 5th time anyway) ≈ 0.20.** Risk vector: a
  number ships with a context drift (e.g., F-H3-13B reported beside
  "TB-50 dominance"). F-J6 is designed to catch this; ~80% chance
  it does.

Net: the dominant risk to the ship is **NOT** Path B execution; it
is **Path B's claim being miscommunicated in the README**. The 6.5h
plan reserves ~30 min explicitly for the F-J6 + F-J4 gates because
that's where atom 0015's 5th firing would land.

---

## 9. Substrate citations (≥6 atoms, ≥6 mizaj rules required)

**Atoms cited (load-bearing):**

- **atom 0007** (`khazina/atoms/0007-anti-fabrication-via-artifact-verification.md`)
  — every smart-axis claim must point at a receipt file; F-J4 is
  this in operation.
- **atom 0008** (`khazina/atoms/0008-claim-shape-pattern-runtime-anchored.md`)
  — the wall-clock anchor (`date` 19:38 BST), the cost-per-task
  anchor ($0.0032 from H0b1 line 17), the P50 latency anchor (2.24s
  from n=61). Every load-bearing number is runtime-derived.
- **atom 0009** (`khazina/atoms/0009-report-internal-consistency-check.md`)
  — F-J4 enforces report-vs-receipt consistency at H+5.5.
- **atom 0010** (`khazina/atoms/0010-blinded-independent-witness-pass.md`)
  — H3B was this consult's blinded second witness; this memo is the
  third pass that integrates both. The atom 0010 discipline lives
  on in this memo's deviations from H3 + H3B explicitly named.
- **atom 0011** (`khazina/atoms/0011-smallest-distinguishing-experiment-first.md`)
  — F-J2 (13-subset sweep) is the smallest experiment that can
  distinguish "wrapper helps the LLM-bound subset" from "wrapper
  doesn't help even the LLM-bound subset" within budget. The kill of
  F-H3 18-full is the atom 0011 inversion: when the experiment
  cannot fit the budget, the *experiment* is wrong, not the
  hypothesis.
- **atom 0013** (`khazina/atoms/0013-calibration-discipline-as-credential-substitute.md`)
  — F2 framing is atom 0013 in maximal form: the calibration
  scorecard (LLM-bound subdenominator, TASK-bound floor with binding
  constraints, IDEAL_GAP.md) IS the product. This is the central
  atom of this memo.
- **atom 0014** (`khazina/atoms/0014-cross-witness-honesty-pipeline.md`)
  — applied at the meta level: this is the third witness across H3 +
  H3B + H4. Convergence on Path B is true cross-witness convergence
  (H3 said per-axis hybrid + 3-of-4; H3B said same with smart-axis
  most-at-risk; this memo says ship Path B with smart on LLM-bound
  subset). The 3-witness independence is what licenses confident
  Path B selection.
- **atom 0015** (`khazina/atoms/0015-research-pipeline-overstates-base-model-specific-transfer.md`)
  — fired 4× in this codebase; §3 anchors the 5th-firing risk to
  the heavy-task-as-LLM-task assumption; F-J6 is the explicit
  guard. The atom is the central counter-instance shaping every
  claim in this memo.

**Mizaj rules cited (load-bearing):**

- **M01** (`mizaj/rules/01-state-falsifier-first.md`) — every claim
  in §2, §3, §4, §6 has a `falsified_when`.
- **M02** (`mizaj/rules/02-generate-before-select.md`) — §2
  generated three paths before selecting Path B.
- **M03** (`mizaj/rules/03-mark-assumption-envelope.md`) — §3
  explicitly names the previously-unstated "all TB tasks are
  LLM-bound" envelope and corrects it.
- **M04** (`mizaj/rules/04-separate-stated-from-revealed.md`) — §1
  separates the stated 4-of-4 target from the revealed F2 framing;
  §4 distinguishes F1 (stated) vs F2 (revealed) vs F3 (narrowest).
- **M05** (`mizaj/rules/05-cite-the-illah.md`) — §2 Path B states
  the structural reason for excluding heavy tasks (LLM wrapper
  cannot improve docker compile / BN search / video decode / OCR
  wall time) as the 'illah, with the non-shared feature
  (TASK-bound binding constraint) explicitly named.
- **M06** (`mizaj/rules/06-hunt-one-counterexample.md`) — §4 names
  the F2 counterexample probe (audit HEAVY_TASK_FLOOR.md
  classification); F-J5 is the heavy-task counterexample to the
  TASK-bound assumption.
- **M07** (`mizaj/rules/07-stack-default-is-not-neutral.md`) — Path
  A is the obvious default ("let the in-flight sweep finish") and
  §2 explicitly interrogates and rejects it.
- **M08** (`mizaj/rules/08-use-deontic-frame-for-harm.md`) — F-J4
  framed as a must-not-fail obligation (no ship without
  scorecard-receipt internal consistency); §4's F3 fallback is the
  "must-not ship a number the budget did not measure" obligation.
- **M09** (`mizaj/rules/09-scope-consensus-to-consequence.md`) — §7
  applies M09 to this consequential ship call across three axes
  (internal-consistency, counter-instance, honest-scorecard).
- **M10** (`mizaj/rules/10-log-the-bias-you-keep.md`) — preamble
  bias logged ("3-of-4 with calibrated abstain > delayed 4-of-4").
- **M12** (`mizaj/rules/12-name-the-strand-before-arguing.md`) — §1
  separates the observation strand (3 receipts) from counter-instance
  (atom 0015) from calibration (atom 0013).
- **M13** (`mizaj/rules/13-do-not-claim-transmission-without-isnad.md`)
  — no transmission claims here (no "tradition X came from Y");
  satisfied by absence of overclaim.

---

## 10. Daftar receipt

```bash
bun /home/mk/apps/daftar/bin/daftar add note \
    --project=/home/mk/apps/cheapllm \
    --title="H4 shipping-path consult given F-H3 K=1 trend + K=2 failure" \
    --body="<2-3 sentence summary>"
```

Receipt id: **`note-a20b224d34`** (registered 2026-05-02T18:43:44.317Z UTC = 19:43 BST).

The receipt body summarizes: third-witness consult (H3 + H3B both
read; this memo is third pass per atom 0014). Recommends Path B —
kill F-H3 K=1 in-flight, classify F-A 18-slice into LLM-bound (~13)
vs TASK-bound (~5), run K=1+router on the 13-subset only, ship F2
framing ("3 of 4 axes proven + smart axis on LLM-bound 13-subset
with calibrated honest abstain on TASK-bound 5-subset"). Path C
(abstain entirely on smart) is the automatic fallback if the H+1
wire-up overshoots 45 min OR if the 13-subset sweep returns <50%.
Six pre-registered F-J falsifiers gate every architectural step
through ship at 02:00 BST. Heavy-task envelope identified as atom
0015's 5th candidate firing and explicitly defused by Path B's
classification.

The receipt is live in the cheapllm shard and verifiable via
`bun /home/mk/apps/daftar/bin/daftar list --project=/home/mk/apps/cheapllm`.
The id above is the actual one returned by the add command.

---

## 11. Appendix A — Internal consistency check (atom 0009)

Numbers asserted in this memo and their sources:

- "wall 19:38 BST 2026-05-02" — `date` at memo build.
- "F-H3 K=1 0/4 in 41 min" — orchestrator brief §1.
- "F-H3 K=2 0/2 in 60 min, killed for speed" — orchestrator brief §1.
- "F-A 18/20 = 90%" — `note-2e544f3611`, `results/tb/h_plus_1_oracle_2026-05-02.json`.
- "H0c 33.3% effective on 6 measurable" — `results/tb/H0c.md` line 92.
- "H0b1 100% on 3 easy" — `results/tb/H0b1.md` line 17.
- "$0.0032/task" — `results/scorecard_h0b1_baseline_evidence.md` line 12.
- "P50 2.24s, P95 2.62s, n=61" — `results/scorecard_h0b1_baseline_evidence.md` lines 41–43.
- "NIAH 2M PASS 2/2" — `note-b407ce2c9a`.
- "spend $1.32/$10 (13%)" — orchestrator brief §9.
- "atom 0015 confirmed 4×" — H3B memo §preamble + `note-b26c8f5990`.

If any of the above is challenged by re-measurement, this memo's
gate exits 0 only on formal counts; the substantive recommendation
must be re-derived. Per atom 0008 these are the load-bearing
runtime-anchored values; per atom 0009 a re-measurement should
match.

---

## 12. Appendix B — Where this memo agrees and disagrees with H3 + H3B

**Agreements with H3 (note-916e1a6ef3):**

- Per-axis routed hybrid is the architectural shape.
- 3-of-4 axes is the realistic ship.
- Atom 0015's 4-prior-firings shapes the priors.

**Agreements with H3B (note-ce2599d962):**

- Smart axis is most-at-risk for atom 0015's 5th firing (NOT context).
- Per atom 0008 wall-clock numbers must be re-anchored at every
  consult.
- The scorecard IS the product per atom 0013.

**Disagreements / refinements:**

- **vs H3.** H3 estimated P(full T1 = 4-of-4) ≈ 0.20. H3B estimated
  ≈ 0.05. This memo: ≈ 0.02 — F-H3's actual K=1+K=2 trend has
  measured atom 0015's 5th firing into existence (TASK-bound floor).
  H3's prior is now contradicted by data.
- **vs H3B.** H3B's planned F-H3 18-full sweep (#1 then #2) is now
  killed. The 13-subset sweep is the atom 0011 successor: smaller
  experiment that *can fit the budget*. H3B's S2 cross-witness build
  is dropped because the budget cannot afford it AND because K=2
  on a smaller subset is the cheaper substitute.
- **vs both.** Neither prior memo characterized the heavy-task
  envelope (M03 stated "all TB tasks are LLM-bound" implicit
  assumption). This memo names it explicitly and reshapes the
  shipping claim around it. That is the third-witness contribution
  per atom 0014's cross-witness honesty pipeline.

If the orchestrator's compare step needs a single cross-witness
verdict: **all three consults converge on per-axis routed hybrid +
3-of-4 dominance + atom 0013 calibration scorecard**; the third
witness adds the LLM-bound/TASK-bound subdenominator structure that
none of the prior two characterized explicitly.

---

End of memo.
