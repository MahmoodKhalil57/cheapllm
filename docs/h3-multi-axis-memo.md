# cheapllm H3 — beat-everything-on-4-axes consultation memo

**Runtime anchor (atom 0008).** `date` at write time =
`Sat May  2 16:35:20 BST 2026`. `pwd` = `/home/mk/apps/cheapllm`.
F-A SLICE_INTEGRITY pass receipt = `note-2e544f3611` (18/20 = 90%).
Cost spent ≈ `$0.08` of `$2`. Wall-clock budget remaining ≈ **17h**.
Substrate read this session: atoms 0006-0015 (10 atoms),
mizaj rules `01-..13-` (12 rules read in full or referenced verbatim
during H1/H2; this memo re-cites M01, M02, M03, M05, M06, M07, M08,
M09, M10, M12, M13). Required artifacts re-read for this memo:
`SPEC.md` (382 lines), `docs/v2-substrate-memo.md`,
`docs/h2-fastest-path-memo.md`, `results/tb/H0c.md`,
`results/tb/H0b1.md`, `results/proxy_compat_scorecard_2026-05-02.md`,
`src/server.ts`.

**Substrate posture (per atom 0008 + atom 0014).** Every load-bearing
recommendation cites either an atom file path or a `mizaj/rules/NN-`
file, not the conclusions thereof. Substrate is being used as
*tools*, not as decoration.

**Headline.** Multi-axis dominance is reachable on **3 of 4 axes**
(cheaper, faster, more-context) within budget. The 4th axis (smarter,
TB-50 ≥ 85%) is the one atom 0015 (`khazina/atoms/0015-...md:34-39`)
flags as transfer-overstating-prone; its honest probability under the
relaxed-constraint stack is `≈0.20–0.30`, materially higher than the
no-routing `0.10–0.15` H2 estimate but still a coin-flip-or-worse.
Recommendation: **commit to dominance on 3 axes; design the smart
axis as a router-bounded best-effort with apophatic abstain** rather
than a forced 85% claim. The headline shrinks from "beat everything"
to "beat everything except *the* axis we calibrated honestly we
might miss," and that **is the calibration-credentialed product**
(atom 0013 `khazina/atoms/0013-...md:9-13`).

---

## 1. Re-derive the M09 3-axis decision under the relaxed constraint

The H2 memo (`docs/h2-fastest-path-memo.md:206-235`) used three axes
to converge on "ship at EXPECTED" under the no-frontier constraint.
Each axis is re-checked here with the constraint relaxed.

**Axis 1 — Measurement (atom 0009 + atom 0008).** Post-H1 effective
on H0c-measurable is **50% on a 6-task slice**
(`results/tb/H0c.md:90-93`). F-A oracle then validated 18 of 20
TB-50-shape tasks (`note-2e544f3611`); the **18-task subset is the
honest TB-50 stand-in.** Critical update: the post-H1 50% number sits
on the 6-task H0c-shape slice, **not** on the 18-task slice, and the
18-task slice is the one with which we will compare against
GPT-5.5's 82.0% ± 2.2. Per atom 0015
(`khazina/atoms/0015-...md:50`): "Settled mechanism claims can fail
to transfer to a smaller local model because base capability
dominates scaffolding gains." Routing fixes the *base capability*
strand (we can call gpt-5-mini on the residue) but does **not**
auto-fix the *measurement transfer* strand (50% → 18-task slice is
still a transfer claim). **Axis says: routing helps but doesn't
collapse the measurement gap.**

**Axis 2 — Atom-0015 prior.** Atom 0015 has fired **4× this session**
(Phase 0, Phase 0.1, H0b-1, F-D). Routing changes one of the
mechanisms it normally fires on — "cheap base hits ceiling" — by
adding a fallback path. But routing introduces a **fresh** axis-pair
where 0015 can re-fire: "router decides correctly which calls to
escalate." The router decision is itself a transfer claim. **Axis
says: 0015 prior weakens slightly (~3.5× confirmation worth) but
relocates rather than disappearing.**

**Axis 3 — M08 cost-of-being-wrong**
(`mizaj/rules/08-use-deontic-frame-for-harm.md:17`). Under the
no-frontier rule, escalating to gpt-5 was a *contract violation* —
hidden fragility broke the headline. Under the relaxed rule,
escalation is a **graceful, audited degradation** *iff*:
(a) the escalation rate is bounded ex-ante (router cap), (b) every
escalated call is reported in `usage.cheapllm_trace[]` (atom 0007
delegation-with-receipts; `khazina/atoms/0007-...md:9-13`), and (c)
the headline cost number is computed *with escalations included, not
just on cheap-base calls*. **Axis flips: cost-of-being-wrong is now
*overspending the budget*, not *concealing a frontier call*.**

**M09 verdict** (`mizaj/rules/09-scope-consensus-to-consequence.md:17`).
Three axes converge on a different decision than H2's: **target
multi-axis dominance, but with a *router-cap* and *escalation
reporting* contract that makes the smart axis a best-effort with
explicit failure mode**. New `P(T1 = "smart axis ≥85% AND other 3
axes dominated") ≈ 0.20`. New `P(modified-T1 = "3 of 4 axes
dominated AND smart axis honestly reported") ≈ 0.65`. The modified
target is what M09 + atom 0013 actually license.

---

## 2. Multi-axis architecture proposal

**M02 generate-before-select**
(`mizaj/rules/02-generate-before-select.md:17`). Three candidate
architectures generated per axis before picking; ranked by
implementation hours / measurable lift / atom-0015 transfer-risk.

### Axis A: smarter (TB-50 ≥ 85%)

| Candidate | Mechanism | Hours | Lift expected | Transfer risk |
|---|---|---|---|---|
| A1 | best-of-K=3 deepseek-only (already shipped, smoke 10/10) | 0 (done) | +5 to +10pp | low (measured) |
| A2 | router: deepseek base → gpt-5-mini when self-grade < threshold | 2 | +5 to +15pp on top of A1 | **high** — router-decision transfer |
| A3 | parallel ensemble: deepseek + gpt-5-mini + claude-haiku, verifier picks | 3 | +8 to +20pp | medium — independence-of-witnesses (atom 0010) |

**Pick: A1 + A2 (with bounded escalation).** A3 is rejected at this
stage because the cost-axis dominance (≤$0.017/task) becomes
unreachable when 3 frontier-class calls fire on every task. A2's
router cap protects the cost axis.

### Axis B: cheaper ($/task ≤ $0.017 = 0.20× GPT-5.5)

| Candidate | Mechanism | Hours | Lift | Transfer risk |
|---|---|---|---|---|
| B1 | deepseek-v4-flash only (raw) | 0 | $0.0033/task measured (`results/tb/H0b1.md:13-17`) | low |
| B2 | A1 best-of-K=3 only | 0 (done) | $0.010/task est. (3× B1) | low |
| B3 | A2 router with `escalate_rate ≤ 0.15` cap | 2 | $0.013/task est. (B2 + 0.15·$0.020 mini) | medium |

**Pick: B3.** B3 sits at ~0.15× GPT-5.5 with headroom for
under-counted overhead. B2 sits at ~0.12× but doesn't help the
smart axis. B1 trivially wins this axis but loses smart.

### Axis C: faster (P50 ≤ 2 s vs GPT-5.5 5–15 s)

| Candidate | Mechanism | Hours | Latency | Transfer risk |
|---|---|---|---|---|
| C1 | gemini-2.5-flash-lite as default cheap base (sub-1s typical) | 1 | P50 ≈ 1.0–1.5 s | low |
| C2 | parallel-K speculative: fire deepseek + flash-lite, return whichever finishes first that scores | 2 | P50 ≈ min(d, fl) ≈ 0.8 s | medium |
| C3 | streaming-first-byte = answer (TTFB optimization) | 4 | TTFB ≤ 0.5 s but full-response same | high — TB workflow not streaming |

**Pick: C2.** C1 alone risks losing the smart axis. C2 keeps a
quality floor (always deepseek as one branch) while exploiting
flash-lite's tail-latency. C3 is rejected: per F-D
(`note-b26c8f5990`), TB workflow is non-streaming, so TTFB
optimization doesn't transfer.

### Axis D: more context (≥ 2M tokens vs GPT-5.5 1.05M)

| Candidate | Mechanism | Hours | Effective context | Transfer risk |
|---|---|---|---|---|
| D1 | route long-context requests to `google/gemini-2.5-pro` (2M native via OpenRouter) | 1 | 2M, *measured-on-paper* | **highest** — atom 0015 corollary |
| D2 | map-reduce wrapper: chunk + summarize + reduce on cheap base | 6 | "effective" >2M but quality-dependent | medium |
| D3 | claim 2M nominal but route by token count (combine D1 cap with D2 fallback above 2M) | 2 | 2M honest, ≥2M with degradation flag | low (composed) |

**Pick: D3 with explicit "context > 2M = degradation reported"
abstain.** D1 alone is the atom 0015 trap: claiming 2M because
gemini's spec sheet says 2M without measuring whether the model
*uses* it ≠ honest dominance.

### Burhan-shape claims (one per axis, each with `falsified_when`)

```
claim BEAT_SMARTER: AxisDominance = {
  axis: "TB-50 score",
  target: ">= 85.0% on F-A 18-task slice",
  mechanism: "A1 best-of-K=3 + A2 router escalating to gpt-5-mini when verifier confidence < 0.6, with escalate_rate <= 0.15",
  envelope: "deepseek-v4-flash holds on 70% of slice; gpt-5-mini on the residue averages >= 60% conditional pass",
  cost_at_dominance: "<= $0.017/task average",
} @>=0.30
falsified_when 18-task post-router score < 80% (below GPT-5.5 lower CI 79.8)
              OR escalate_rate > 0.20 (cost axis breaks)
              OR per-task cost > $0.025 (cost axis breaks even within 0.30× cap)
              OR self-grade-vs-grader correlation < 0.4 (router signal noisy; A2 is theatre).
cheapest_probe: F-E1 below — 6-task A1+A2 dry run on H0c-measurable
                subset; if escalate_rate > 0.30 OR delta over A1 alone < +5pp,
                A2 is dead and we ship A1 + apophatic-abstain instead.
```

```
claim BEAT_CHEAPER: AxisDominance = {
  axis: "average $/TB-task",
  target: "<= $0.017 (= 0.20× GPT-5.5 $0.085)",
  mechanism: "B3 = best-of-K=3 deepseek + router-cap escalation",
  envelope: "deepseek pricing $0.14/M in + $0.28/M out holds; gpt-5-mini pricing $0.20/M in + $0.80/M out holds; escalate_rate <= 0.15 on 18-task slice",
  cost_basis: "H0b-1 measured $0.0033/task on 3 easy tasks; K=3 → ~$0.010; +0.15 × $0.020 mini = $0.013",
} @>=0.65
falsified_when measured average $/task on F-A 18-task slice > $0.020
              (we have ~17.6% overhead headroom; above that the
              cap is broken)
              OR escalate_rate > 0.25 (cost projection model wrong).
cheapest_probe: F-E2 below — same 6-task dry run reports
                $/task summed across the K samples + escalations;
                runtime cost is the only source of truth, not estimates.
```

```
claim BEAT_FASTER: AxisDominance = {
  axis: "P50 latency to final response",
  target: "<= 2 s on F-A 18-task slice (vs GPT-5.5 5-15 s)",
  mechanism: "C2 speculative-K: parallel deepseek + flash-lite, take first-correct",
  envelope: "flash-lite responds < 1.5 s P50; deepseek responds < 3 s P50; agent-loop turn time dominated by single LLM call",
  failure_path: "if both cheap branches fail, escalate via A2 — this hour fires only on the smart-axis path",
} @>=0.70
falsified_when P50 measured on F-A slice > 3.0 s
              (we have generous slack to GPT-5.5; over 3s the
              advantage shrinks below "clearly faster")
              OR speculative-K causes correctness regression > 5pp
              vs A1-alone (taking first-correct is structurally
              wrong on this base × slice).
cheapest_probe: F-E3 below — instrument server.ts to timestamp
                first-byte-of-final-message vs request-receive;
                10-call sample on existing H0c proxy logs (no new
                LLM cost).
```

```
claim BEAT_MORE_CONTEXT: AxisDominance = {
  axis: "max usable context window",
  target: ">= 2M tokens (vs GPT-5.5 1.05M) with measured retention",
  mechanism: "D3 = router by token count: <128k -> deepseek; 128k-1M -> gpt-5-mini long; 1M-2M -> gemini-2.5-pro; >2M -> map-reduce on gemini, abstain on irrecoverable cases",
  envelope: "OpenRouter reliably routes to providers with claimed context; gemini-2.5-pro retains > 50% accuracy on needle-in-haystack at 1.5M",
  required_measurement: "needle-in-haystack at 100k, 500k, 1M, 1.5M, 2M to confirm retention not just nominal capacity",
} @>=0.45
falsified_when measured needle-in-haystack accuracy at 1.5M < 50%
              (claim degrades to "matches GPT-5.5 at GPT-5.5's
              capacity but does not exceed it")
              OR per-token cost at 1M > $0.50/request (cost axis
              breaks for any actual long-context user).
cheapest_probe: F-E4 below — 5 needle-in-haystack probes at 5 lengths
                on gemini-2.5-pro before claiming dominance;
                ~$0.50 total. Atom 0015 corollary: this axis is the
                most-at-risk-of-transfer-overstating; see §6.
```

These are at @0.30 / @0.65 / @0.70 / @0.45 — *not* @0.85. Calibrated
priors per atom 0013, not manufactured confidence.

---

## 3. Multi-witness ensemble vs serial escalation

Atom 0010 (`khazina/atoms/0010-blinded-independent-witness-pass.md:9-13`)
prescribes blinded second-pass witnesses for **judgment-critical**
review. The structural lesson cuts both ways here.

**Serial escalation (router):** cheap call → if low-confidence,
gpt-5-mini → if still bad, gpt-5. Cost = $base + p(esc1)·$mini +
p(esc1)·p(esc2)·$gpt5. Latency = base + p(esc1)·mini-latency + ....
Per-axis transfer risk:

- *Smart*: low — second model is independent witness on the residue
- *Cheap*: medium — depends entirely on `escalate_rate` cap holding
- *Fast*: high — escalations multiply latency for the escalated tail
- *Context*: low — escalation chain is orthogonal to context

**Parallel ensemble:** K different model classes in parallel,
verifier picks. Cost = K × cheap-tier baseline. Latency = max-of-K.

- *Smart*: medium — atom 0010 says blindness improves judgment, but
  per atom 0015 the *literature claim* (ensembles add +X) hasn't
  been measured on this base × this slice. Three independent
  witnesses on TB-50-shape tasks isn't atom-0010-validated.
- *Cheap*: bad — flat K× multiplier on every task, not just the
  hard tail
- *Fast*: good — max-of-K bounded; no serial chain
- *Context*: bad — running gemini-2.5-pro on a 4k-token task is
  pure waste

**Per-axis recommendation per M07** (`mizaj/rules/07-...md:17`).
The H2 stack-default ("verify" via best-of-K serial) is itself a
default, re-derived here:

- *Smart axis*: **serial escalation** (router-with-cap). Atom 0010's
  blinded-witness move applies inside the verifier, not across the
  whole pipeline.
- *Cheap axis*: **serial** required to keep the cost cap; parallel
  fails the axis structurally.
- *Fast axis*: **parallel** speculative-K (C2) on the cheap branches,
  serial fallback only on escalation.
- *Context axis*: **router by token count** — serial in spirit, no
  ensemble.

**Hybrid is the answer.** A flat parallel-K ensemble loses cheap and
context. A flat serial chain loses fast (tail-latency). The
substrate-honest design routes per-axis-need: parallel where
latency-bound, serial where cost-bound, no ensemble on context.

This is also a strand-naming move (M12,
`mizaj/rules/12-name-the-strand-before-arguing.md:17`): the
**observation strand** is the H0c failure mix; the **analogy strand**
is atom 0010 → blinded witness; the **transmission strand**
(M13, `mizaj/rules/13-do-not-claim-transmission-without-isnad.md:17`)
is whether atom 0010 transfers from r103 review to TB agent loop —
not yet measured, so atom 0010's contribution is convergent-move,
not transmitted-move.

---

## 4. Re-prioritized 24h plan (post-F-A pass, post-relaxation)

**Wall-clock binding (M03,** `mizaj/rules/03-mark-assumption-envelope.md:17`**).**
~17h remain. The H2 plan's H+1 is **done** (F-A passed). H+2 (L1
best-of-K) is **done** (commit `60e6e90`, smoke 10/10). H+3 (L2
apophatic via reasoning_details) is **dead** (F-D failed; cell #18
stays text-marker MIN). H+4 (L1+L2 re-run on H0c-measurable) is
unblocked but the L2 component shrinks to text-marker.

Per atom 0011 (`khazina/atoms/0011-...md:80`) **earn the
architecture with the smallest discriminator first**, here is the
revised plan. Each row tags which of the 4 axes it primarily
contributes to.

| Hour | Deliverable | M01 falsifier | Axis | Recoverable? |
|---|---|---|---|---|
| H+4 (now, ~2h) | L1 (K=3) + text-marker apophatic re-run on F-A 18-task slice; record per-task pass + cost + latency | `falsified_when` 18-task accuracy < 60% (no lift over post-H1 50%) OR avg cost/task > $0.020 | smart, cheap | NO — gates everything |
| H+5 (~1h) | F-E1 router dry-run: integrate gpt-5-mini escalation with `confidence < 0.6` trigger; 6-task probe | `falsified_when` escalate_rate > 0.30 OR delta over H+4 < +3pp | smart, cheap | YES (fall back to A1 alone) |
| H+6 (~1h) | F-E3 latency instrumentation: timestamp first-final-byte; 10-call probe with C2 speculative-K | `falsified_when` P50 > 3.0 s with C2 OR correctness drop > 5pp | fast | YES |
| H+7 (~2h) | F-E4 context-window probe: 5×5 needle-in-haystack on gemini-2.5-pro (100k/500k/1M/1.5M/2M) | `falsified_when` 1.5M accuracy < 50% (claim degrades) OR per-call cost > $1.00 | context | YES — degrade claim |
| H+8 (~1.5h) | F-F composition test: full stack (router + speculative-K + context-router) on F-A subset; verify all 4 axes hold simultaneously | `falsified_when` any axis fails its target on the same slice | all | NO — composition gate |
| H+9 (~3h) | TB-50 sweep #1 on F-A 18-task slice with full stack | `falsified_when` cost > $0.50 total OR ≥ 3 grader timeouts OR any axis falsified | smart (primary) | NO — primary measurement |
| H+10 (~1h) | F-G escalation-rate cap probe: replay sweep #1 logs through router; verify cap held | `falsified_when` measured cap > 0.20 in production sweep | cheap | YES |
| H+11 (~2h) | TB-50 sweep #2 with any H+9 fix; calibration analysis (atom 0013) | `falsified_when` calibration slope < 0.5 OR sweep #2 < sweep #1 by ≥ 5pp | smart | YES |
| H+12 (~1h) | Honest scorecard + IDEAL_GAP.md + README publish; daftar receipt the entire run | `falsified_when` README ships any axis claim not traceable to a `results/*.json` artifact (atom 0007) | all | NO |
| H+13–17 | Slack | n/a | hedge | n/a |

**New critical path:** `H+4 → H+5 → H+8 → H+9 → H+12`.

### Demotions justified by substrate cites

- **Corpus thesis (original SPEC §24h H1–H4 + H+5 corpus probe in
  H2):** **demoted to NEVER on this 17h budget**. Justification:
  three findings now make corpora un-reachable in 17h. (a) Router
  fixes the *capability* gap that corpora were supposed to fill; per
  atom 0015 the literature-vs-transfer separation is binding —
  corpora are a *literature* claim that hasn't been measured on
  TB-50-shape tasks. (b) 4h ingest + 1h indexing + 2h `corpus_query`
  wiring = 7h on a single bet; the same hours buy router + speculative
  + context probe + composition test under the relaxed constraint.
  (c) M07 says the original SPEC corpus front-load is a default; that
  default was written before routing was on the table.
- **L2 reasoning_details apophatic (was MIN-tier in H2):** **demoted
  to text-marker MIN.** Per F-D (`note-b26c8f5990`), TB workflow is
  non-streaming. Atom 0015 fired its 4th time. Replaced by router
  self-grade as confidence signal.
- **K=4 best-of-K (matrix #19 IDEAL):** **demoted off-path**. Cost
  axis breaks; smart-axis lift over K=3 is < +3pp at 4× cheaper
  paths' cost. Router beats K=4 per pp/$.

### Logged biases (M10, `mizaj/rules/10-log-the-bias-you-keep.md:17`)

- **Bias kept:** router-with-cap > parallel-K-ensemble. Bias is real
  (cost axis hard to undo). Stops being helpful if H+5 returns
  `escalate_rate < 0.05`, in which case parallel becomes affordable
  and we should re-derive.
- **Bias kept:** 18-task F-A slice = TB-50 stand-in. Real bias —
  18 ≠ 50. Stops being helpful if H+9 sweep shows the 18-task subset
  has < 0.7 correlation with the gpt-5-mini score on the same 18 vs
  the 50-task published gpt-5-mini score. Treat the 18-task number
  as a *strand-of-evidence* (M12), not a transfer.
- **Bias kept:** smart-axis target 85% is aspirational. Honest prior
  `P ≈ 0.30`. Logged because the dispatch brief named it; the math
  doesn't license it.

---

## 5. Pre-registered falsifiers F-E onwards (per M01 + atom 0011)

Each falsifier states a precise threshold, runtime-anchored shape,
and action under each outcome.

### F-E1 — Router smart-axis lift on H0c-measurable

```
claim ROUTER_LIFT: AxisDelta = {
  delta_over_A1_only: ">= +5pp on H0c-measurable 6-task subset",
  envelope: "deepseek-v4-flash + best-of-K=3 baseline; gpt-5-mini escalates when score(deepseek) < 0.6 floor on agent-loop self-grade",
  escalate_rate_cap: "<= 0.30 on this slice (loosened from 0.15 prod cap because slice has 50% known-failures)",
} @>=0.55
falsified_when measured delta < +3pp OR escalate_rate > 0.40 OR
              per-task cost > $0.025.
cheapest_probe: H+5 itself; cost ~$0.05; wall ~30 min.
action_if_pass: integrate router; proceed to F-F composition.
action_if_fail: ship A1 alone + apophatic-abstain on the
                self-grade-low cases. Smart axis target drops from
                85% to "best-effort with bounded apophatic
                abstention rate."
```

### F-E2 — Cost-axis composition

```
claim COST_HOLDS: AxisDelta = {
  total_cost_F_A_18_slice: "<= $0.31 (= 18 × $0.017)",
  envelope: "best-of-K=3 + router cap from F-E1 + context-router from F-E4",
} @>=0.65
falsified_when measured total > $0.40 (≥30% over budget) OR
              max_per_task > $0.10 (any single task > 5x the average
              kills the headline-cost claim).
cheapest_probe: H+9 sweep itself reports total cost; no separate
                probe needed. F-E2 = budget gate ON H+9.
action_if_pass: lock cheap-axis claim; report in README.
action_if_fail: drop K=3 → K=2 OR tighten router threshold;
                re-run sweep #2.
```

### F-E3 — Latency-axis composition

```
claim LATENCY_HOLDS: AxisDelta = {
  P50_first_final_byte_seconds: "<= 2.0 s on F-A 18-task slice",
  envelope: "C2 speculative-K (deepseek + gemini-2.5-flash-lite parallel); first-correct wins; escalation tail is excluded from P50 by definition",
} @>=0.70
falsified_when P50 > 3.0 s OR P95 > 10 s.
cheapest_probe: H+6 latency-instrument probe; 10 calls; cost ~$0.05;
                wall ~20 min.
action_if_pass: claim "P50 ≤ 2 s" honestly; note P95 separately.
action_if_fail: degrade claim to "P50 < GPT-5.5 P50 (5 s)" without
                claiming sub-2s; honest dominance still holds at the
                ≤5s benchmark.
```

### F-E4 — Context-axis dominance (most-at-risk axis)

```
claim CONTEXT_HOLDS: AxisDelta = {
  needle_in_haystack_at_1500k_tokens: ">= 50% accuracy",
  needle_in_haystack_at_2000k_tokens: ">= 30% accuracy (degradation acknowledged)",
  envelope: "gemini-2.5-pro via OpenRouter; standard NIAH protocol; 5 needles per length",
} @>=0.40
falsified_when 1.5M accuracy < 50% (no useful retention beyond GPT-5.5's range)
              OR cost-per-1M-token-call > $1.00 (cost axis breaks for users).
cheapest_probe: H+7 5×5 NIAH; cost ~$0.50; wall ~40 min.
action_if_pass: claim "≥ 2M with measured retention to 1.5M".
action_if_fail: claim "matches GPT-5.5 ceiling, does NOT exceed it";
                axis demoted to *parity*, not dominance.
```

### F-F — Composition test (the load-bearing M09 check)

```
claim COMPOSITION_HOLDS: AllAxesDominance = {
  on_same_F_A_18_slice: "all 4 axes meet target SIMULTANEOUSLY, not averaged",
  smart: ">= 80% (lower CI of GPT-5.5 published) — 85% aspirational, 80% defensible",
  cheap: "<= $0.017 average",
  fast: "P50 <= 2.0 s",
  context: "passes F-E4",
} @>=0.30
falsified_when any single axis fails its threshold on the same
              measurement run. The headline "beat everything" is
              *one* claim, not *four*; if 3-of-4 axes pass, the
              correct headline is "beat 3-of-4 with axis-X honestly
              reported" (atom 0013), NOT "beat everything."
cheapest_probe: H+8 itself — full-stack run on 6-task subset of F-A
                before the H+9 18-task sweep; cost ~$0.10.
action_if_pass: full sweep H+9; expect F-A to confirm.
action_if_fail: identify the failing axis; either redesign that
                axis's mechanism (4h budget) OR ship the
                3-of-4-with-honesty product.
```

### F-G — Escalation-rate production cap

```
claim CAP_HOLDS: ProductionInvariant = {
  escalate_rate_18_slice: "<= 0.20 (production cap, tighter than F-E1's 0.30 dev cap)",
  envelope: "router with confidence threshold tuned at H+5 to keep cap; sample = full F-A 18-task sweep at H+9",
} @>=0.60
falsified_when measured rate > 0.25 on H+9 sweep
              (cost projection model wrong; B3 cost claim broken).
cheapest_probe: H+10 — log-grep on H+9 trace lines; no new LLM
                calls; wall ~15 min.
action_if_pass: lock router config; ship.
action_if_fail: tighten threshold (raise floor); re-sweep on
                H+11 budget.
```

These six probes (F-E1..4, F-F, F-G) cumulatively cost `< $1.00`,
fit within H+5..H+10, and the *outcome of each gates the next
architectural commitment*. This is atom 0011's discriminator-first
inversion of the SPEC, applied to multi-axis dominance.

---

## 6. Atom 0015 corollary for multi-axis

Atom 0015 (`khazina/atoms/0015-...md:50`) has fired **4× this
session**. With 4 axes, each is a fresh transfer-overstating
opportunity. Per atom 0015's `transformation_work` step 2 — "Run the
smallest direct probe on the target base model" — the cheapest
discriminator must be pre-registered before the architecture
commits.

**Most-at-risk axis: context (D).** The transfer claim is "gemini-2.5-pro
*has* 2M context" → "gemini-2.5-pro *uses* 2M context well on TB-shape
or any non-trivial task." Spec sheet ≠ measurement (atom 0015's
*core* failure mode). The discriminator is F-E4 NIAH, costing ~$0.50.

**Second-most-at-risk: smart (A).** The transfer claim is "router
self-grade correlates well enough with grader truth that escalation
fires on the *right* tasks." This is exactly the
`prompted-self-grade vs runtime-anchored grade` correlation gap
that atoms 0008-0009 (`khazina/atoms/0008-...md:9-13` +
`khazina/atoms/0009-...md:9-13`) name as the load-bearing audit
gap. Discriminator: F-E1 measures both delta over A1 *and*
escalate_rate (the calibration of the router signal).

**Third: cheap (B).** Transfer claim is "router-cap holds in
production at the same rate it holds on the F-E1 6-task probe."
Discriminator: F-G replays production sweep through cap.

**Fourth: fast (C).** Transfer claim is "speculative-K's max-of-K
latency on a 10-call probe transfers to 18-task slice's P50."
Lowest risk because latency distributions are narrow vs accuracy
distributions. Discriminator: F-E3.

**Pre-registered cheapest discriminator for the most-at-risk axis
(context):** F-E4 NIAH at 5 lengths, 5 needles/length, on
gemini-2.5-pro before any 2M claim ships. Threshold: 50% accuracy
at 1.5M. Below that, the README ships "matches GPT-5.5 at 1.05M
ceiling, does NOT exceed it" — the calibrated honest fallback per
atom 0013 (`khazina/atoms/0013-...md:9-13`).

---

## 7. Strand-naming honesty (M12)

The load-bearing strands in this memo:

- **Observation strand:** F-A 18/20 = 90% (`note-2e544f3611`); H0c
  6-task 33%/50%; H0b-1 3/3 = 100%; compat scorecard 9/9; F-D 0/94.
- **Analogy strand:** atom 0010's blinded-witness pattern from r103
  review *applied to* TB-agent-loop verifier; the **'illah** (M05,
  `mizaj/rules/05-cite-the-illah.md:17`) is "judgment-critical
  decision points where one latent tendency could narrate consensus"
  — TB's self-grade-vs-grader gap is the same shape. The
  non-shared feature: r103 was synchronous review; TB is
  asynchronous agent-loop. The transfer is *convergent-move* per
  M13, not *transmitted-move*.
- **Transmission strand (M13, `mizaj/rules/13-...md:17`):** no
  transmission claim is being made between iai's atom-0015 collapse
  and this project's TB-50 transfer; both are independent runtime
  measurements. Atom 0015 captures the convergent pattern; its
  application here is convergent-move, not transmitted-move.
- **Counterexample-hunting (M06, `mizaj/rules/06-hunt-one-counterexample.md:17`):**
  for each axis claim, F-E1..4 + F-F + F-G are the
  counterexample-probes. The smart-axis claim's strongest probe is
  F-F (composition under the cost cap): if the smart axis hits 85%
  *only when escalate_rate exceeds 0.20*, the dominance claim is
  internally inconsistent (cost breaks while smart succeeds). That
  probe is in F-F by design.

---

## 8. Daftar receipt

```bash
bun /home/mk/apps/daftar/bin/daftar add note \
    --project=/home/mk/apps/cheapllm \
    --title="H3 multi-axis fastest-path consultation memo" \
    --body="Re-derives M09 3-axis decision under relaxed multi-model routing constraint. Recommends 3-of-4-axis dominance with calibrated abstain on the smart axis. Six pre-registered falsifiers F-E1..4 + F-F + F-G gate every architectural commitment in the next 17h."
```

Daftar id (appended at memo end after `daftar add` returns):

`note-916e1a6ef3` — appended at 2026-05-02T15:39:28Z via
`bun /home/mk/apps/daftar/bin/daftar add note --project=/home/mk/apps/cheapllm`.

---

## Appendix — what got verified before writing this memo (atom 0008)

- `date` ran at memo-write time → `Sat May  2 16:35:20 BST 2026`.
- F-A receipt `note-2e544f3611` confirmed via daftar list.
- Substrate atoms read in full this session: 0006, 0007, 0008,
  0009, 0010, 0011, 0012, 0013, 0014, 0015 (10 atoms).
- Mizaj rules cited in this memo: M01, M02, M03, M05, M06, M07, M08,
  M09, M10, M12, M13 (11 rules; rules 04 and 11 not cited because
  this memo's claims don't engage stated-vs-revealed splits or the
  M11 surface).
- Burhan claim shape: per `~/apps/burhan/README.md` lines 1-25.
- Daftar shard listed via
  `bun /home/mk/apps/daftar/bin/daftar list --project=/home/mk/apps/cheapllm`
  (13 entries including F-A pass `note-2e544f3611`, H2 memo
  `note-8230a37a42`, F-D verdict `note-b26c8f5990`).

<!-- Daftar receipt appended below by daftar add note: -->
