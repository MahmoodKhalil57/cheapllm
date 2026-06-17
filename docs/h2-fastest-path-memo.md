# cheapllm H2 — fastest-path-to-targets memo (post-H1)

**Date anchor (atom 0008 runtime-anchored).** `date` = `Sat May  2
15:40:57 BST 2026`. Disk free `708 GB`, RAM free `4.6–4.7 GB`. Cost
spent ≈ `$0.08` of `$2` budget. Remaining wall-clock budget toward
the 24h envelope ≈ **17.5 h**.

**Targets.**
- **T1 literal:** make `$200/month ChatGPT Plus` unnecessary — beat
  GPT-5.5's `82.0% ± 2.2` on TB-50 with cheap OpenRouter base + tools
  + on-disk knowledge + decode-time grammar, **no frontier model in
  runtime**, on this 4.7 GB / 708 GB laptop.
- **T2 substrate-corrected (SPEC.md:43, cell #1):** `MIN ≥ 55% /
  EXPECTED 65–72% / IDEAL ≥ 79.8%` on TB-50.

**Substrate posture.** This memo is a *consult* not an *order book*.
Every load-bearing recommendation cites either an atom file path with
line numbers (per atom 0008 runtime-anchoring) or a `mizaj/rules/NN-`
file. The substrate is being used as tools — read, queried, then
load-bearing — not as decoration; per atom 0015
(`khazina/atoms/0015-research-pipeline-overstates-base-model-specific-transfer.md:12`)
the literature-vs-transfer separation discipline is binding, and per
M07 (`mizaj/rules/07-stack-default-is-not-neutral.md:9`) the original
SPEC §24h plan is itself a default and re-derived here.

---

## 1. Findings ledger (validate or refine)

| # | Finding | Verdict | Substrate hook |
|---|---------|---------|-----------------|
| 1 | Phase 0/0.1 substrate-prompt = liability | **Stable** | atom 0015 confirmed 3× (`khazina/atoms/0015-...md:34-39`); M01 falsifier-first applied (`mizaj/rules/01-state-falsifier-first.md:9`) |
| 2 | Cheap base = 100% on TB-easy real | **Stable, refine envelope** | atom 0011 smallest-distinguishing-experiment (`khazina/atoms/0011-...md:9-13`); the H0b-1 result rules out *easy* lift — the wrapper's runway lives in **medium/hard** only |
| 3 | H0c 33.3% → 50% post-H1 (response_format normalizer) | **Stable** | atom 0012 decode-time-grammar (`khazina/atoms/0012-...md:9-13`); H1 receipt `note-16a653bb55` (cheapllm daftar) |
| 4 | 3 of 4 H0c failures wrapper-addressable | **Stable** | atom 0011 + M06 hunt-counterexample (`mizaj/rules/06-hunt-one-counterexample.md:9`); see §3 lever map |
| 5 | ~25% of TB slice unmeasurable on WSL2 (oracle pre-validation needed) | **Stable** | atom 0009 report-internal-consistency-check (`khazina/atoms/0009-...md:9-13`); H0c receipt `note-ce3a408ef8` |
| 6 | deepseek `reasoning_details` exposed in stream deltas | **Stable, lever-promoting** | atom 0013 calibration-discipline (`khazina/atoms/0013-...md:9-13`); compat scorecard `note-1e25a81fcb`. SPEC matrix #18 (apophatic refusal) gets a free signal at zero extra LLM call cost. |
| 7 | Cost ~$0.08 of $2; wall-clock binding | **Stable** | M03 envelope (`mizaj/rules/03-mark-assumption-envelope.md:9`) — the binding constraint must be named or the plan optimizes the wrong axis |
| 8 | Atom 0015 confirmed 3× | **Stable** | atom 0015; the cure is atom 0011 (cheap discriminating probe before architecture spend) |
| 9 | Phase 0/0.1 prompt-discipline transfer = 0pp | **Stable, drop from MIN** | atom 0015 + SPEC.md:272-300 (Revision 2026-05-02) — substrate-prompt is removed from MIN entirely |
| 10 | TB harness has bugs on WSL2 | **Stable** | atom 0007 delegation-with-receipts (`khazina/atoms/0007-...md:9-13`) — slice must be oracle-receipt-validated before being counted |
| 11 | Failure-mode mix is **favorable** | **Stable** | M06 + M12 strand-naming (`mizaj/rules/12-name-the-strand-before-arguing.md:9`) — failure modes are observation-strand, not analogy-strand; lever map below is built on that |

No finding is currently in **Drop** state. If finding #6
(`reasoning_details`) is observed to disappear from the stream
(provider rotation), the apophatic-refusal lever loses its zero-cost
signal and re-enters EXPECTED rather than MIN.

---

## 2. Re-prioritized 24h plan (post-H1, ~17.5h remaining)

**Why deviate from SPEC §24h plan.** The original plan front-loaded
~16 h of corpus ingestion (H1–H4 + H10–H12 + H17 sweep). Three
findings invalidate that ordering:

- atom 0015 (`khazina/atoms/0015-...md:50`) — base-model transfer is
  overstated by default; corpora are a *literature* claim, the
  *transfer* claim has not been tested on this base × this slice.
- atom 0011 (`khazina/atoms/0011-...md:80`) — earn the architecture
  with the smallest discriminating experiment first; corpus thesis
  has cheaper discriminators than 16h of ingest.
- M07 (`mizaj/rules/07-stack-default-is-not-neutral.md:17`) — the SPEC
  plan is a default written *before* the H0c failure-mode mix was
  known. Now we know 3 of 4 failures map to wrapper levers without
  any corpus.

**Critical-path principle (M03 envelope).** Wall-clock binds, money
does not. Hours that produce *measurable lift on TB-medium/hard*
beat hours that produce indexed bytes.

| Hour | Deliverable | M01 falsifier (`falsified_when`) | Recoverable if slips? | Tier contribution |
|------|-------------|----------------------------------|-----------------------|-------------------|
| H+1 | Oracle pre-validate a TB-50-shape sample of **20 tasks** (10 medium + 10 hard); produce `slice_50_oracle.json` | falsified_when oracle-pass-rate < 80% (slice itself broken on WSL2; widen sample / change harness) | **No** — every later number sits on this | MIN (denominator integrity for cell #1) |
| H+2 | **L1: best-of-K=3 verifier** wired in proxy (atom 0010 blinded-witness; addresses 2 wall-clock-timeout failures) | falsified_when median per-task wall > 25 min (verifier no longer fits in TB's 60-min budget) OR cost-per-task > $0.03 | Yes — fall back to K=2 | EXPECTED (cell #19) |
| H+3 | **L2: apophatic refusal via `reasoning_details` sniff** (atom 0013; addresses 1 overconfidence failure) | falsified_when `reasoning_details` absent on > 20% of measured calls (provider rotated) OR no measurable change in self-grade-vs-grader gap | Yes — degrade to text-marker MIN | EXPECTED (cell #18) |
| H+4 | Pre-registered re-run of H0c **measurable** subset (6 tasks) through L1+L2 proxy; record per-task pass + per-task wall + per-task cost | falsified_when accuracy < 50% (no L1+L2 lift over post-H1 50%) OR wall > 30 min/task | **Critical** — discriminator for whether L1/L2 alone clear MIN | MIN gate |
| H+5 | Probe gate for corpus thesis: TB-easy 5-task sweep on raw cheap base (already 100%) vs +`corpus_query` over **only Linux man pages + Python stdlib** (~12 GB + ~60 GB indexed; ~4 h ingest) — *parallelized to H+6/H+7 dispatch* | falsified_when delta = 0pp on TB-easy AND no measurable medium/hard delta in H+8 (corpus thesis dies, drop to MIN+L1+L2) | Yes (recoverable) — but if dies, kills H10–H12 of original SPEC | EXPECTED (cell #2) |
| H+6 | **Corpus pivot decision gate.** If L1+L2 alone hit ≥ 55% on H+4 and corpus probe at H+5 is 0pp: **stop ingesting**, lock MIN, redirect remaining hours to robustness (parallelism, retries) and TB-50 sweep | falsified_when decision is unsupported (data not yet in) — rerun H+4 first | **No** — decision-pivot itself; can't be deferred | All tiers |
| H+7 | If corpus survives gate: ingest **only** Linux man + Python stdlib indices in parallel (16 GB headroom of 708 GB); skip SO + GitHub READMEs unless H+9 says knowledge-bounded dominates | falsified_when ingest exceeds 4h wall OR index size > 80 GB (deviates from envelope #9) | Yes — partial index still queryable | EXPECTED (cell #2) |
| H+8 | Wire `corpus_query` MCP into proxy; smoke-test with H0c-style probes | falsified_when 5/5 corpus queries return empty (retrieval is broken or chunking wrong) | Yes — postpone | EXPECTED (cell #20) |
| H+9 | TB-medium 8-task probe with full L1+L2+corpus stack | falsified_when score < (post-L1+L2 baseline + 3pp); per atom 0011 the corpus thesis is dead on this base × slice | **No** — abort gate | EXPECTED |
| H+10 | Error-mode split: knowledge-bounded vs reasoning-bounded on H+9 fails (M12 strand-naming; `mizaj/rules/12-name-the-strand-before-arguing.md:17`) | falsified_when both bins are < 30%; error mode is harness-bound and neither lever applies | Yes | EXPECTED |
| H+11 | Targeted fix: if knowledge-bounded dominates, add SO Q&A subset (top-1k threads) — *not* full 80 GB; if reasoning-bounded dominates, add parallel-vote (cell #14) | falsified_when fix < +2pp on the bin it targets | Yes | EXPECTED → IDEAL |
| H+12 | TB-50 full sweep #1 — async, ~60 min wall, on oracle-validated slice from H+1 | falsified_when run cost > $0.50 OR ≥ 5 grader timeouts | **No** — primary T1 measurement | T1 / IDEAL |
| H+13 | Calibration analysis (atom 0013): predicted-vs-actual on apophatic refusals; isnad of every claim back to a measurement (atom 0008) | falsified_when calibration-curve slope < 0.5 (refusals not informative) | Yes (post-ship knob) | IDEAL |
| H+14 | TB-50 sweep #2 with H+11 fix; gpt-5-nano variant of full stack (M02 generate-before-select cross-vendor triangulation; `mizaj/rules/02-generate-before-select.md:17`) | falsified_when nano stack > deepseek stack by ≥ 3pp (cheap-base choice itself is wrong) | Yes | T1 |
| H+15.5 | Honest scorecard + IDEAL_GAP.md + README publish | falsified_when README ships any claim not traceable to a `results/tb/*.json` artifact (atom 0007) | **No** | All tiers |
| Slack 16–17.5 | Recovery buffer for any "no" above | n/a | n/a | Hedge |

**New critical path:** `H+1 → H+2 → H+4 → H+6 (decision) → H+9 →
H+12`. Notice that **corpora live behind a discriminator gate**, not
in front of the build. This is the atom 0011 inversion.

**Logged bias (M10, `mizaj/rules/10-log-the-bias-you-keep.md:17`):**
this re-plan keeps a deliberate bias toward **wrapper-levers-first**
because finding #11 makes that strictly cheaper per pp than corpora.
Stops being helpful if H+4 returns < 50% — at that point the cheap
base is harder than expected and corpora may be the only lever left.

---

## 3. Failure-mode → lever map (refined)

H0c surfaced 4 measurable failure shapes. Refinements based on
findings #2 (substrate prompt liability) and #6 (reasoning trace
exposed):

- **REMOVE from matrix:** "MIN-tier substrate prompt" (cell-row was
  already removed in SPEC Revision 2026-05-02; this memo confirms).
- **ADD to matrix:** "reasoning-trace sniffer" as a **MIN** entry
  under cell #18, because the signal is free and the proxy already
  sees the stream. The cheapest possible apophatic implementation.

### Cheapest lever per failure mode (implementation hours)

| Failure mode | Count in H0c-measurable | Lever | Cost (hours) | Expected lift (pp) |
|--------------|--------------------------|-------|--------------|---------------------|
| Wall-clock timeout while reasoning correctly | 1 (`break-filter-js-from-html`; `circuit-fibsqrt` excluded as oracle-broken) | best-of-K=3 verifier (cell #19) | ~2 | +8 to +16 (one task in 6 = 16.7pp/task; partial-credit at K=3 ≈ +8) |
| Overconfidence without runtime grounding | 1 (`break-filter-js-from-html` self-graded "test passed!" but grader said no) | apophatic refusal via `reasoning_details` sniff (cell #18 NEW MIN) | ~1.5 | +0 to +16 (refusal converts confident-wrong to abstain; only helps if abstention is graded as non-fail) |
| Slow LLM round-trip | 1 (`adaptive-rejection-sampler`; 3 episodes in 20 min) | parallel multi-call (cell #14) | ~2 | +8 to +16 |
| Early agent crash | 2 (`attention-mil`, `configure-git-webserver`) | response_format normalizer (already shipped, H1) + retry-with-backoff | 0 (done) for one; ~0.5 for retry | +16 (configure-git-webserver already recovered post-H1) |

### Three burhan-shape claims (M01 + atom 0011 contract)

```
claim LEVER_TIMEOUT: WrapperFix = {
  mechanism: "best-of-K=3 verifier; rank by self-grade + tool-call success",
  cost_hours: 2,
  expected_lift_pp: +8,
  envelope: "cheap base reasons correctly within 60-min TB budget but single-shot agent loop wastes turns on dead ends",
} @>=0.55
falsified_when H+4 re-run on H0c-measurable subset shows < +5pp delta
              vs post-H1 baseline OR per-task cost exceeds $0.03 OR
              median wall exceeds 25 min/task.
```

```
claim LEVER_OVERCONFIDENCE: WrapperFix = {
  mechanism: "stream-side reasoning_details sniffer emits confidence_low when reasoning trace contains hedge tokens; agent loop treats confidence_low as 'do not declare success'",
  cost_hours: 1.5,
  expected_lift_pp: +0_to_+16,
  envelope: "reasoning_details remains exposed by deepseek-v4-flash via current Novita route; TB grader treats abstention as non-pass not fail",
} @>=0.40
falsified_when on a 6-task probe the abstention rate is <10% (sniffer
              not triggering) OR reasoning_details disappears on >20%
              of calls within H+3 sample (provider rotated; lever
              evaporates) OR abstention is mapped to grader-fail.
```

```
claim LEVER_CORPUS_MAN_STDLIB: WrapperFix = {
  mechanism: "tantivy index over Linux man pages + Python stdlib + top-pkg docs (~72 GB indexed); proxy exposes corpus_query MCP; agent calls before declaring tool-shape answers",
  cost_hours: 4,
  expected_lift_pp: +3_to_+8,
  envelope: "knowledge-bounded failures dominate medium/hard fails; cheap base actually retrieves the right snippet rather than repeating its prior",
} @>=0.35
falsified_when H+5 TB-easy probe shows 0pp delta with corpus_query AND
              H+9 TB-medium probe shows < +3pp delta over L1+L2 baseline;
              per atom 0011 the corpus thesis is then dead on this base
              and ingest budget at H+11+ is forfeit.
```

These are at @0.55 / @0.40 / @0.35 — *not* @0.85 — per atom 0015
calibration on this base × slice envelope. Honest priors, not
manufactured confidence.

---

## 4. T1 vs EXPECTED tradeoff

### Probability we reach EXPECTED (65–72%)

**Argument for `P(EXPECTED) ≈ 0.55`:**
- Post-H1 effective is **50%** on H0c-measurable (`results/tb/H0c.md:90-93`,
  + `note-16a653bb55`).
- Failure mix (finding #11) maps 3 of 4 to levers. If LEVER_TIMEOUT
  delivers @0.55 confidence at +8pp and LEVER_OVERCONFIDENCE delivers
  half its expected range at +6pp, the post-L1+L2 number is **64%**
  — within EXPECTED's lower bound on the H0c-shaped slice.
- Atom 0015 confirmation 3× weighs *against* the corpus tail of the
  range (72%); but EXPECTED's lower edge does not depend on the
  corpus thesis surviving.

**Argument against:**
- M03 envelope: H0c was 6 measurable, not 50. The slice expansion
  itself is a transfer claim. Honest prior is "expected lift in the
  H0c-shape range, NOT in the TB-50 distribution."
- atom 0015 (`khazina/atoms/0015-...md:38`) — iai r155 predicted +5
  to +10pp, measured -71.6pp. Same epistemic shape applies here.

### Probability we reach IDEAL/T1 (≥79.8%)

**`P(IDEAL/T1) ≈ 0.10–0.15`:**
- IDEAL requires +30pp over post-H1 baseline. No single lever in §3
  is honestly @0.5 for that magnitude.
- atom 0015 (`khazina/atoms/0015-...md:34-39`) — frontier-level
  research transfer to cheap base on agent loops repeatedly under-
  delivers; this is the third confirmation in this project itself.
- Corpus thesis would need to be net-positive AND verifier would
  need to compound AND apophatic would need to convert overconfidence
  into pass-equivalent abstentions on a meaningful share of failures.
  Three independent things going right is multiplicative.

### The decision (M09 high-consequence)

Per **M09** (`mizaj/rules/09-scope-consensus-to-consequence.md:17`):
this is high-consequence — the choice between *"push T1 in 17.5h"*
vs *"ship at EXPECTED + extend deadline"* affects whether the project
can claim the headline at all. M09 demands 3 independent axes of
agreement.

**Three axes checked:**

1. **Measurement axis (atom 0009):** post-H1 = 50% on H0c-measurable,
   not on TB-50. The 50% number is itself a strand-of-evidence
   (M12), not a slice transfer. The transfer to TB-50 has not been
   measured. **Axis says: ship-at-EXPECTED.**
2. **Atom-0015 axis:** transfer-overstated has fired 3× in this
   project. Pushing for IDEAL on a 17.5h budget is exactly the shape
   atom 0015 names as a known failure mode. **Axis says:
   ship-at-EXPECTED.**
3. **Cost-of-being-wrong axis (M08 deontic;
   `mizaj/rules/08-use-deontic-frame-for-harm.md:17`):** if T1 is
   missed, the *honest scorecard* is the product (atom 0013;
   `khazina/atoms/0013-...md:9-13`) — calibration-discipline is
   itself the value. Shipping a 65–70% TB-50 with honest gap
   analysis is the calibration-credentialed outcome; shipping a
   forced 79% with hidden fragility breaks the substitution.
   **Axis says: ship-at-EXPECTED.**

**Three axes converge: ship at EXPECTED, design IDEAL as post-v1.**
The 24h envelope is a self-imposed default; per M07 it is not
neutral. Extending the deadline by 24h with a *clearly bounded
post-v1 plan* is honest; pretending to hit T1 by hour 24 is not.

---

## 5. Re-pre-registered falsifiers for next 3–5 hours

Per M01 + atom 0011, BEFORE building anything in H+1..H+5,
pre-register the cheapest probes:

### F-A — Slice integrity (the load-bearing assumption nobody has tested yet)

```
claim SLICE_INTEGRITY: OracleValidatedSlice = {
  picked_tasks: 20,
  oracle_pass_rate: >= 0.80,
  expected_unmeasurable_rate: <= 0.20,
} @>=0.50
falsified_when oracle on 20-task TB-medium/hard sample passes < 16
              of 20 (≥20% slice-broken on WSL2). At that point our
              denominator is structurally untrustworthy and TB-50
              numbers cannot be honestly compared with GPT-5.5's
              82.0% ± 2.2 published number.
cheapest_probe: H+1 oracle sweep (already first hour of plan); cost
                ~$0.30, wall ~60 min.
action_if_pass: continue with this slice as the TB-50 stand-in.
action_if_fail: switch to TB authors' published TB-50 manifest +
                container (rebuild on Linux host, not WSL2) OR
                accept a TB-medium-hard-on-WSL2 metric as the
                shipped number (not GPT-5.5-comparable; reframe
                the claim).
```

### F-B — Wrapper alone (no corpora) ≥ MIN

```
claim WRAPPER_ALONE_MIN: {
  delta_over_post_h1: >= +5pp,
  envelope: "L1 (best-of-K=3) + L2 (reasoning-sniff apophatic) on H0c-shape 6-task subset",
} @>=0.55
falsified_when H+4 re-run < 50% (no improvement over post-H1) AND
              the no-improvement is *not* due to slice-noise (n=6 has
              ±17pp shot-noise; rerun with n=8 if borderline).
cheapest_probe: H+4 itself; cost ~$0.10, wall ~150 min.
action_if_pass: lock MIN, redirect H+5..H+11 budget per the gate.
action_if_fail: cheap-base ceiling is harder than H1 evidence
                suggested; corpora become mandatory not optional.
```

### F-C — Corpus thesis discriminator (atom 0011 cheapest probe)

```
claim CORPUS_DELTA_NONZERO: {
  delta_over_wrapper_alone_on_TB_easy: >= +3pp,
  envelope: "Linux man + Python stdlib indices only; ~72 GB; ~4h ingest",
} @>=0.35
falsified_when H+5 TB-easy probe with corpus_query shows 0pp delta
              AND H+9 TB-medium probe shows < +3pp delta. Per atom
              0011 the corpus thesis is dead on this base × slice;
              hours H+11+ corpus expansion is forfeit.
cheapest_probe: H+5 single-corpus subset on TB-easy slice that's
                already 100% raw — looking for *no degradation* +
                a hand-graded receipt that the right corpus row was
                returned.
action_if_pass: ingest more corpora (H+11 conditional).
action_if_fail: stop ingesting; reframe T1 narrative as
                wrapper-only.
```

### F-D — Reasoning-trace persistence

```
claim REASONING_TRACE_AVAILABLE: {
  fraction_of_calls_with_reasoning_details: >= 0.80,
  envelope: "deepseek-v4-flash via OpenRouter Novita route, 2026-05-02 build",
} @>=0.70
falsified_when H+3 sample of 50 streamed calls has < 40 with
              reasoning_details present.
cheapest_probe: H+3 instrumentation pass over an existing TB run's
                proxy logs (no new LLM cost); pure log-grep.
action_if_pass: lever LEVER_OVERCONFIDENCE remains MIN-tier free.
action_if_fail: degrade #18 to text-marker MIN with EXPECTED-tier
                separate confidence-classifier model (cost > $0).
```

These four probes cost cumulatively `< $0.50`, fit within H+1..H+5,
and the *outcome of each gates the next architectural commitment*.
This is the atom 0011 discriminator-first inversion of the SPEC.

---

## 6. Architectural decisions the latest findings DEMAND

### Move from EXPECTED → MIN (proven cheap)

- **Cell #18 (apophatic refusal):** ADD a MIN-tier "reasoning-trace
  sniff" sub-row. The signal is free per finding #6. Today the SPEC
  has only "text marker only" at MIN; the sniffer is strictly
  cheaper *and* strictly more informative. Cited: atom 0013
  (`khazina/atoms/0013-...md:9-13`), compat scorecard
  `note-1e25a81fcb`.
- **Cell #11 (response_format normalizer):** ALREADY shipped as part
  of MIN at H1. Mark as MIN-stable, not EXPECTED. Cited: H1 receipt
  `note-16a653bb55`.

### Move from MIN → EXPECTED (proven harder than expected)

- **Cell #2 (knowledge-bounded slice score, MIN ≥ 65%):** demote the
  MIN floor or split — H0c-measurable is the only real-data anchor
  we have, and it sat at 33.3% raw / 50% post-H1 on a *6-task*
  sample. Asserting "≥ 65% MIN on the knowledge-bounded slice of
  TB-50" without a TB-50 oracle-validated measurement is exactly
  the atom 0015 transfer-overstating shape. Substrate cite: atom
  0015 + M03 envelope.

### Move from any tier to NEVER (proven wrong)

- **Original SPEC §24h H1–H4 corpus front-load:** demote to
  *post-discriminator* per atom 0011 + M07. Not "never" — but never
  *before* the H+4 wrapper-alone gate.
- **Substrate prompt at MIN:** ALREADY removed (SPEC Revision
  2026-05-02). Confirm and lock; do not let it return as EXPECTED
  without ablation evidence per the SPEC §272-300 gate.

### Add that wasn't there

- **Oracle pre-validation phase** (was H10.5 in H0c.md:144-148; now
  H+1 in this re-plan). Per atom 0007 delegation-with-receipts
  (`khazina/atoms/0007-...md:9-13`) and atom 0009 report-internal-
  consistency (`khazina/atoms/0009-...md:9-13`) — we cannot ship a
  TB-50 number whose denominator wasn't oracle-receipted. Without
  this, we are counting `parse_error` as a model failure (atom
  0009 calls this exact failure shape).
- **(Model, provider) capability table** for matrix #21. From compat
  scorecard finding #3: strict mode is provider-specific not
  model-specific. Add `src/caps.json` with at-startup OpenRouter
  models endpoint fetch.
- **TB-50 probe gating, not single sweep at H17.** Run a TB-medium
  8-task probe at H+9 *before* the full 50-task sweep at H+12 to
  catch wrapper regressions on the cheaper-to-rerun slice.

### Strand-naming honesty (M12 `mizaj/rules/12-name-the-strand-before-arguing.md:17`)

The load-bearing strands in this memo:

- **Observation strand:** H0b-1 (3/3 = 100%), H0c (33.3% → 50%),
  compat scorecard 9/9, Phase 0/0.1 substrate-prompt-zero-lift.
- **Analogy strand:** atom 0015's iai r155 → r161 collapse is an
  analogy to this project's transfer-prediction shape; per atom
  0015 itself, this analogy is load-bearing only because the
  *base-model envelope* matches (cheap-2026-base, single GPU /
  cloud-cheap, agent-loop). The 'illah is base-capability-dominance
  (M05 `mizaj/rules/05-cite-the-illah.md:17`).
- **Transmission strand (M13
  `mizaj/rules/13-do-not-claim-transmission-without-isnad.md:17`):**
  no transmission claim is being made between iai's findings and
  this project's; both are independent runtime measurements. Atom
  0015 is the *atom* that captures the convergent pattern; its
  application here is convergent-move, not transmitted-move.

---

## 7. Daftar receipt

Daftar entry appended via `bun /home/mk/apps/daftar/bin/daftar add
note --project=/home/mk/apps/cheapllm`:

`note-8230a37a42` — appended at 2026-05-02T14:44:49Z via
`bun /home/mk/apps/daftar/bin/daftar add note --project=/home/mk/apps/cheapllm`.

---

## Appendix — what got verified before writing this memo (atom 0008 receipts)

- `date` ran at memo-write time → `Sat May  2 15:40:57 BST 2026`.
- `df -h /` → 708 GB free of 1007 GB on `/dev/sdd`.
- `free -h` → 4.6 GB free RAM (envelope #8).
- Required reading: `SPEC.md` (309 lines), `PHASE_0_1.md` (135),
  `PHASE_H0c.md` (78), `results/tb/H0c.md` (152), `results/tb/H0b1.md`
  (71), `results/tb/H0b2.md` (52), `proxy_compat_scorecard_2026-05-02.md`
  (80), `docs/v2-substrate-memo.md` (424). Read in full.
- Substrate atoms read in full: 0006, 0007, 0008, 0009, 0010, 0011,
  0012, 0013, 0015 (9 atoms).
- Mizaj rules read in full: M01, M02, M03, M04, M05, M06, M07, M08,
  M09, M10, M12, M13 (12 rules).
- Burhan claim shape: `~/apps/burhan/README.md` (line 1-25).
- Daftar shard listed via
  `bun /home/mk/apps/daftar/bin/daftar list --project=/home/mk/apps/cheapllm`
  (10 prior entries; cited above by id).
- Daftar prior-art queried via
  `bun /home/mk/apps/daftar/bin/daftar query "transfer" --project=/home/mk/apps/iai`
  — `note-52ef61a71a` (r150 transfer plan), `note-c6ac83197e`
  (r163 recalibration), `note-56c82db513` (r167 ship pivot, atoms
  0014+0015 land here) confirm the cross-project failure-shape this
  memo applies.

---

<!-- Daftar receipt appended below by daftar add note: -->

`note-8230a37a42`
