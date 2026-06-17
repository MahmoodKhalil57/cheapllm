# H3B — Blinded second-witness multi-axis consult

**Status.** Independent second-witness pass per atom 0010. The first
consult (H3, daftar `note-916e1a6ef3`) recommended a per-axis routed
hybrid; this memo was drafted without reading that memo's body or the
H2 memo's body. SPEC.md was read because it is the contract, but
its Revision 2026-05-02c sections (which encode the H3 verdict) are
treated as **hypotheses to challenge** per M07, not as ground truth.
Substrate atoms cited inside SPEC ARE ground truth.

**Honesty discipline.** Per atom 0010 the value of this pass is in
forming an independent judgment, not in echoing the prior. I reach
**substantially the same architectural shape** as the prior consult
(per-axis routed hybrid is the correct response to a 4-axis target on
OpenRouter), but I **diverge sharply on three load-bearing points**:

1. The **context axis is structurally infeasible** at the operator's
   stated `≥2M tokens` bar on the current OpenRouter catalog. Gemini
   2.5 Pro and DeepSeek-V4-Flash both cap at `1,048,576` tokens
   (measured at 16:49 BST 2026-05-02 against `openrouter.ai/api/v1/models`).
   The only `ctx >= 2,000,000` row is `openrouter/auto` (router meta-spec,
   not a model). Map-reduce tiling can simulate >2M of *retrieved* context
   but cannot deliver the *retention* curve the bar implies. This must be
   demoted from "dominate" to "match GPT-5.5 + map-reduce extension"
   before any architecture is committed.
2. The **wall-clock envelope** in the brief reads "~17h remaining" but
   `date` returns `Sat May  2 16:49:19 BST 2026`. The 24h window started
   ~02:00 BST, so **~9h remain**, not 17h. Atom 0008 says runtime-
   anchor every load-bearing number; the plan must be re-cut for 9h.
3. The **smart axis @≥85%** is not just hard, it sits **above the
   measured slice ceiling** (oracle 18/20 = 90% and oracle is a
   strict upper bound — anything we ship is below it). M01 + atom 0015
   say this is the most likely axis to *fail honestly*, not the
   context axis.

The prior memo (per its own daftar summary, which was visible in
`daftar list` headers — I read titles + summaries, not bodies) ranks
context as the most-at-risk axis and assigns P(full T1) ~0.20. I land
on **smart most-at-risk** and **P(full T1) ~0.05–0.08**. That
divergence is signal per atom 0010 and the orchestrator should
triage it.

---

## 1. Independent multi-axis architecture proposal

Per M02 (`mizaj/rules/02-generate-before-select.md`) I generate three
candidates per axis, then select. Cost-hours are at this laptop's
labor-rate ceiling; lift is conditional on the assumption envelope
(M03) being satisfied; transfer-risk is named per atom 0015.

### 1.1 Smart axis (target: TB-50 ≥ 85%)

| # | Mechanism | Cost-h | Expected lift | Atom-0015 transfer-risk |
|---|---|---|---|---|
| S1 | Best-of-K=3 fan-out on deepseek-v4-flash, score by `commands[]`-shape + finish_reason (already shipped in `src/server.ts:179-194`). | ~0.5 | +5–10pp on H0c-shape failures (overconfidence + slow-trip) | LOW — measured 18/20 oracle and 50% post-H1 effective accuracy on H0c, K=3 is a same-base sample so transfer-shape is bounded |
| S2 | Cross-vendor verifier: deepseek-v4-flash (writer) + gpt-5-mini (cross-witness checker via second call). Atom 0010 in product form. | ~2 | +10–15pp (cross-witness independence + stronger checker) | MEDIUM — gpt-5-mini's strict-mode validity (compat scorecard #3) ≠ measured TB capability; transfer needs a probe |
| S3 | Adaptive escalation: deepseek default; on `LOW_CONFIDENCE` text-marker emit + 2 consecutive failed verifier rounds, escalate to gpt-5 full ($1.25/$10/M). Bounded escalation rate (cell #23 IDEAL ≤10%). | ~3 | +12–20pp on the residual hard tail | HIGH — escalate_rate is exactly the lever atom 0015 calls "transfer overstating": the spec-sheet "gpt-5 solves it" is untested on this base × slice |

**Pick: S1 + S2 (compose).** S1 already exists; S2 adds cross-witness
without abandoning the cheap base on the hot path. S3 is **deferred**:
M07 says the obvious escalation default is not neutral — it just
shifts the cost-axis loss without proving the smart-axis win on this
specific 18-task slice. Run S3 as a probe (10 calls) before committing
the architecture.

```
claim BEAT_SMART: SmartDominance = {
  base: deepseek-v4-flash via cheapllm proxy K=3 + gpt-5-mini cross-witness,
  measured_TB18_score: ?,
  threshold: >= 85.0% on F-A 18-task slice,
  measurement_window: H+5 to H+8 of remaining 9h,
} @>=0.10
falsified_when measured_TB18_score < 75% on the 18-task slice
              OR per-task error mode shows >50% reasoning-bounded
              (atom 0015 envelope inverted: cheap base hits a
              capability ceiling K cannot punch through)
```

The @0.10 prior is intentional. Atom 0015 has fired 4× this session.
Cheap-tier 2026 bases hit ceiling on TB-easy (H0b1: 100% raw, no
runway) and 33–50% on H0c-measurable (post-H1). Closing the gap from
50% to 85% in 9h with K=3 + cross-witness is **above** any measured
substrate signal. Most likely outcome on this axis: 60–72%, an
**honest miss**, not dominance. M04 (stated vs revealed): operator's
stated target is 85%; revealed willingness based on the SPEC tier
matrix is "EXPECTED 65–72% counts as a ship." This memo treats the
85% as the question, not the answer.

### 1.2 Cheap axis (target: avg cost ≤ $0.017/task)

| # | Mechanism | Cost-h | Expected position vs target | Atom-0015 transfer-risk |
|---|---|---|---|---|
| C1 | Single-call deepseek-v4-flash @ $0.14/$0.28 per M; H0b1 measured $0.0033/task on 3-task easy. | ~0 | Easy: $0.003; medium/hard projected $0.005–$0.010 → **well under $0.017**. | LOW — runtime-anchored measurement (atom 0008) |
| C2 | K=3 fan-out (current proxy default opt-in). 3× cost per turn but pays only on best-of-K request shape. | ~0.5 | $0.009–$0.030/task; risks crossing $0.017 cap. | MEDIUM — H0c had 19-episode runs; K=3 over 19 turns = 57 upstream calls @ ~$0.0005 = ~$0.03 ⇒ **breaks cap**. |
| C3 | Adaptive K: K=1 default, K=3 only when first response self-grades LOW_CONFIDENCE OR finish_reason ≠ stop. | ~1 | $0.004–$0.012/task on the H0c-shape mix. | LOW — this is the "log the bias you keep" (M10) version of S1: lean on cheap default, escalate on a measurable signal. |

**Pick: C3.** It is the only candidate that hits the smart-axis lift
of S1/S2 *without* breaking the cheap-axis cap. C2 alone is a
silent cost-axis killer on long episodes. C1 alone cannot supply S2's
cross-witness call.

```
claim BEAT_CHEAP: CheapDominance = {
  base: deepseek-v4-flash + adaptive K (C3),
  budget: $2 envelope, $0.017/task target average,
  envelope: avg measured over the 18-task F-A slice,
} @>=0.55
falsified_when avg cost/task > $0.017 over 18 measured tasks
              OR total spend on a single TB-50 sweep exceeds $0.50
              (= one of four planned sweeps inside the $2 envelope)
```

Cost is the most defensible axis. The H0b1 measurement and OpenRouter
pricing are both runtime-anchored (atom 0008). M03 envelope: this
holds **only if average per-task episodes stay below ~30** and
escalation rate to gpt-5-mini for S2 stays below ~15% of turns. M07:
the "obvious thing" is to default to gpt-5-nano because it's cheaper
than deepseek; the H0b1 measurement says deepseek-v4-flash's
*solved-task cost* is already $0.003 — switching base doesn't help
this axis and risks the smart axis.

### 1.3 Fast axis (target: P50 ≤ 2 s)

| # | Mechanism | Cost-h | Expected P50 | Atom-0015 transfer-risk |
|---|---|---|---|---|
| F1 | Single deepseek-v4-flash call. Compat scorecard recorded ~3–5s typical. | ~0 | P50 ~3–4s, **misses 2s bar**. | LOW (measured) |
| F2 | Speculative parallel-K race: fire deepseek + gemini-2.5-flash-lite simultaneously, return first valid. Both have 1M ctx. | ~1.5 | P50 ~1.5–2s on the faster of two; **roughly meets 2s bar**. | MEDIUM — race semantics need an "is this answer valid" cheap check; cancelation has to be wired or cost doubles |
| F3 | Streaming-first response; client gets first-token in <1s; harness measures end-to-end which is 3–5s. | ~1 | First-token P50 ~0.5–1s; **end-to-end same as F1**. | HIGH — the bar is "P50 ≤2s" which is a published GPT-5.5-comparable end-to-end claim, not first-token. M04: stated vs revealed — gaming the metric is the wrong move. |

**Pick: F2.** Race-K with cancellation. The current proxy already
fan-outs (`server.ts:340-376`); the addition is (a) heterogeneous
upstream selection and (b) abort-on-first-valid. ~1.5h of work.

```
claim BEAT_FAST: FastDominance = {
  mechanism: heterogeneous race-K (deepseek-v4-flash + gemini-2.5-flash-lite),
  measurement: P50 wall-clock of TB agent-loop turns over the F-A 18-task slice,
  threshold: P50 <= 2.0s,
} @>=0.40
falsified_when P50 measured > 3.0s on a 50-turn sample
              OR cancellation fails and the cost axis breaks (>$0.017/task average)
              OR validity-check on race winner takes >500ms (defeats the win)
```

@0.40 because the P50 ≤ 2s bar is below typical chat-completions
round-trip latency to OpenRouter from a UK laptop (network alone
adds ~300ms RTT to US-region endpoints). M03 envelope: this holds for
**chat-completion-shape calls**, not for full TB agent-loop turns
(which include Docker exec time, not just the LLM round-trip). The
brief's "P50 ≤ 2s vs GPT-5.5's 5–15s" is plausibly comparing per-call
LLM latency, not full agent-turn wall-clock. **M04**: distinguish
stated metric from revealed metric before building.

### 1.4 Context axis (target: ≥ 2M tokens)

| # | Mechanism | Cost-h | Expected position | Atom-0015 transfer-risk |
|---|---|---|---|---|
| X1 | Direct routing to a model with ≥2M context. **NONE EXIST on OpenRouter today** (max real model = 1,048,576). | n/a | **structurally infeasible**. | n/a |
| X2 | Token-count router: <128k → deepseek (1M ctx, fast); 128k–1M → gemini-2.5-pro; 1M+ → map-reduce tiling over gemini-2.5-pro 1M chunks. | ~3 | "Reaches" 2M+ via tiling; retention curve unknown. | **VERY HIGH** — atom 0015 in pure form: the published "context window" is a spec-sheet capacity claim; *measured retention* on a NIAH probe at 1.5M is what the bar actually means. Transfer risk: 0/X NIAH probes have been run on this stack. |
| X3 | Demote the bar honestly: "match GPT-5.5's ~1M ctx" + ship a trace field `context_strategy: native\|tiled\|truncated` so users see the truth. | ~0.5 | Cannot dominate; can match. | LOW — atom 0013 calibration-discipline says the honest scorecard IS the product. |

**Pick: X3 + X2 framework, NOT X2 as the headline claim.** Per
M07 and atom 0013, claiming context-axis dominance via map-reduce
tiling without a measured NIAH retention curve is exactly the
spec-sheet-vs-measurement transfer-overstating shape atom 0015
catalogs. The honest move is to ship X2 as a *capability* (handles
large inputs gracefully) and X3 as the *headline claim* (we match,
not dominate; here is the trace field showing how).

```
claim BEAT_CONTEXT: ContextHonesty = {
  mechanism: token-count router (X2) + trace field (X3),
  honest_native_max: 1,048,576 tokens (= GPT-5.5's effective ctx),
  tiled_max: 4,000,000 tokens with measured retention table,
  threshold: NIAH retention >= 50% at 1.5M tiled depth on >=5 probes,
} @>=0.30
falsified_when NIAH retention at 1.5M tiled < 30%
              OR map-reduce loses >50% of needles in a controlled probe
              OR tiling adds latency that breaks fast-axis P50 cap
```

Stated: dominate context. Revealed (M04): the runtime catalog does
not contain a single >2M model. The dominance claim is *only*
defensible as "we tile, and here is what the tiles retain". The
prior consult appears to have made the same router pick (per its
daftar summary I saw the words "<128k deepseek, 128k-1M gpt-5-mini-long,
1M-2M gemini-2.5-pro, >2M map-reduce"); this memo's divergence is in
**framing**: the architecture is fine; the **claim of dominance** is
not, and if shipped without a measured retention table it will be the
*5th* atom-0015 confirmation in this session.

---

## 2. Composition strategy

Are the four axes independent, or do they trade off?

**Hard tradeoffs identified:**

- **Smart ↑ ⇒ Cheap ↓.** Cross-witness (S2) at gpt-5-mini cost
  ($0.25 in / $2.00 out per M) per checked turn is ≈8× the
  deepseek-v4-flash hot-path cost. If 30% of turns trigger S2,
  the average cost rises from $0.003 → ~$0.012 — still under
  the $0.017 cap, but the slack collapses. Over the 18-task F-A
  slice with avg ~10 turns/task = 180 turns; 54 of those at S2
  cost ≈ $0.27 of the $2 envelope just for one sweep.
- **Smart ↑ ⇒ Fast ↓.** Cross-witness adds a serial second call.
  Best case ~1s extra per checked turn. If 30% of turns checked,
  P50 rises by ~0.3s expected. Race-K (F2) compensates for the
  base call but cannot compensate for the verifier call.
- **Context ↑ ⇒ Fast ↓.** Map-reduce tiling at 1.5M splits into
  ~1.5 1M-chunk gemini-2.5-pro calls, each ~3–8s. Tiled requests
  *cannot* hit the P50 ≤ 2s bar. They must be excluded from the
  fast-axis denominator with an explicit `context_strategy: tiled`
  trace marker.
- **Cheap ↑ ⇒ Smart ↓.** Switching base from deepseek to gpt-5-nano
  (cheaper) without measurement is exactly atom 0015's failure shape.

**Independence:**

- Cheap ⊥ Context: routing by token-count doesn't affect cost on
  small-context calls. Tiled calls are large, expensive, and rare.
- Fast ⊥ Context: same logic; the fast axis is measured on small
  prompts, the context axis on huge prompts, and the trace field
  separates them.

**M09 3-axis re-derivation under high consequence** — the operator's
literal ask is consequential (it's the ship target). What 3
independent confirmation axes license shipping the headline?

1. **Measurement axis.** TB-18 sweep #1 result, taken from
   independently-run terminus episodes (not self-graded). Atom 0007:
   results.json artifact must exist.
2. **Atom 0015 axis.** Confirmed transfer to *this* stack: every
   mechanism I claim must have a runtime-anchored probe (atom 0008)
   on the F-A slice. No "GPT-5.5 published 82%" used as a positive
   claim about us.
3. **Honest scorecard axis.** Atom 0013: the README must lead with
   the *measured* numbers and explicitly bracket the gaps. If smart
   axis comes in at 67%, the README says 67% in the lede, with
   "below 85% target" beside it. If context axis was tiled, the
   trace field shows `context_strategy: tiled` on every >1M call.

**Joint feasibility prior.** Conditional on these tradeoffs, the
joint event "all four axes simultaneously dominated" requires (a)
S2 effective on the smart axis (P ≈ 0.10), (b) C3 holding the cap
(P ≈ 0.55), (c) F2 holding 2s P50 (P ≈ 0.40), (d) context honestly
above 2M with measured retention (P ≈ 0.10 — needle retention at
1.5M tiled is unmeasured and almost certainly under the 50% bar
even if the architecture works). Naive product (assuming
independence, which the tradeoffs above falsify) ≈ 0.0022. With
positive correlation between (b) and (c) — same proxy investments
help both — bump to maybe 0.005–0.01. That is **the joint event
requires multiple lucky outcomes**, not a likely path.

---

## 3. Re-prioritized 9h plan (NOT 17h)

**Per atom 0008 the wall-clock at memo time is 16:49 BST 2026-05-02
(`date` output captured at memo build).** The 24h envelope ran from
~02:00 BST 2026-05-02 → ~02:00 BST 2026-05-03. **Remaining: ~9h**,
not 17h. The brief's "~17h remaining" is a stale number; this memo
plans on 9h and flags the discrepancy as a load-bearing finding.

**Per atom 0011 the next move is the smallest distinguishing
experiment, not architecture commitment.** The smart axis @≥85%
is the most likely failure point AND the highest-information probe.
Running it first prevents 8h of wasted ingest/wiring on a thesis
that cannot reach the bar.

| h | Deliverable | Falsifier (M01) | Axis | Recoverable? |
|---|---|---|---|---|
| H+0 (NOW) | Memo + falsifier registration | This memo's gate exits 0 | meta | n/a |
| H+1 (~1.5h) | C3 adaptive-K wiring in `src/server.ts`; 10-call probe on F-A slice | If K=3 only fires ≤5% of turns OR fires >40%, controller is mistuned. Halt. | smart, cheap | yes (revert to K=1 default) |
| H+2 (~1h) | F2 race-K wiring + 10-call latency probe | If P50 of race > 2.5s, F2 abandoned; ship F1 P50 honestly. | fast | yes (race adds ~50 LOC) |
| H+3 (~2h) | **TB-18 sweep #1** with C3+F2 (no S2 yet, no X2) | If sweep #1 < 60%, smart axis @85% structurally infeasible — abandon S2 build. | smart | NO — this measurement IS the gate |
| H+4 (~1h) | Per-task failure-mode split: knowledge-bounded vs reasoning-bounded vs tool-call malformed | If >50% reasoning-bounded, S2 is unlikely to recover them. Decide S2 vs slack. | smart | yes |
| H+5 (~1.5h) | If H+4 says "S2 buys lift": build S2 cross-witness call. ELSE: skip and run X3 trace field instead. | S2 falsifier: 5-call A/B on disagreement-reduction; if no disagreement is closed, drop. | smart, context | yes |
| H+6 (~1.5h) | **TB-18 sweep #2** with the live combo | If sweep #2 < sweep #1, the added mechanism regressed. Halt and revert. | smart | NO |
| H+7 (~0.5h) | Calibration analysis (atom 0013) + scorecard (atom 0007 receipts) | Predicted vs measured tier-table; flag any cell with >10pp gap | meta | yes |
| H+8 (~0.5h) | README publish with honest scorecard + IDEAL_GAP.md | gate exits 0 (file exists, scorecard runtime-anchored) | meta | NO |
| H+8.5–H+9 | Slack | n/a | n/a | n/a |

**Critical path: H+1 → H+3 → H+6 → H+8.** If H+3's TB-18 sweep #1
returns < 60%, NO architectural addition (S2, X2) closes the gap
to 85% in the remaining 5h; the verdict is honest-miss,
ship at 60–72% with the trace fields and the calibration table
exactly as they actually measure.

**Deviations from SPEC §24h plan, justified:**

- *No corpus ingest.* SPEC originally front-loaded ~16h of corpus
  ingest (H1–H4 in the original plan). Per atom 0011, the H0c failure
  modes (timeout + overconfidence + slow-trip + early-crash) are
  **wrapper-leverable**, not corpus-leverable. M07: corpus is the
  obvious thing because the literature says retrieval helps;
  H0c says fix the wrapper first.
- *No code_exec / sandboxing build-out beyond the existing proxy.*
  M09 + atom 0011 say sandboxing is consequential at deploy, not at
  ship-the-measurement time. The deliverable is a calibrated
  scorecard, not a production runtime.
- *No substrate prompt.* SPEC Revision 2026-05-02 demoted it to MIN
  (no prompt). Phase 0.1's +0pp signal stands.
- *No 24h-plan H17 60-min full TB-50 sweep.* The F-A 18-task slice
  IS the honest TB-50 stand-in (note `note-2e544f3611`); running the
  full TB-50 spends $1.50+ for 22 mostly-unmeasurable extra tasks.

---

## 4. Pre-registered falsifiers for next 5h

Per atom 0011 + M01, these are the cheapest probes that distinguish
"the architecture works" from "it doesn't" before any further build.
Each has precise threshold, runtime-anchored shape (atom 0008),
action-under-each-outcome, and cheapest-probe.

### F-H1 — Adaptive-K controller fires sensibly

```
claim ADAPTIVE_K_FIRES_AT_RIGHT_RATE @>=0.65
falsified_when on a 10-call probe over F-A slice tasks,
              K=3 fires <5% of turns (controller too cold; useless)
              OR K=3 fires >40% of turns (controller too hot; cost cap broken)
cheapest_probe: 10 deliberately mixed calls (5 confident, 5 with
                LOW_CONFIDENCE markers); inspect proxy trace
                k_scores + k_statuses fields; measure fire rate
                directly. ~5 min. ~$0.02.
action_if_pass: continue to H+3 sweep.
action_if_fail: revert to K=1 default; document; H+3 sweep runs
                with K=1 only.
```

### F-H2 — Race-K wins on latency without breaking cost

```
claim RACE_K_BEATS_BAR @>=0.45
falsified_when on a 10-call probe of identical prompts,
              P50(race wall) > 2.5s
              OR P95(race wall) > 6s
              OR cumulative cost per call > $0.005 (3× single-call)
cheapest_probe: 10 sequential identical TB-prompt-shape calls,
                each invoking the new race endpoint; record proxy
                trace upstream_latency_ms + cost.
action_if_pass: ship F2; mark `fast_axis: race-k` in scorecard.
action_if_fail: ship F1 single-call; report P50 honestly (~3.5s);
                document gap from 2s target.
```

### F-H3 — TB-18 sweep #1 above the 60% gate

```
claim TB18_SWEEP1_HITS_60 @>=0.40
falsified_when measured TB-18 score on sweep #1 (terminus,
              cheapllm proxy, deepseek-v4-flash + C3) < 60%
cheapest_probe: this IS the cheapest probe — full sweep on
                F-A 18-task slice. Wall ~60–90 min. Cost ~$0.30.
action_if_pass: continue to S2 build (H+5).
action_if_fail: smart axis @85% structurally infeasible in 9h;
                pivot to honest-miss scorecard (X3-style),
                ship at measured tier with calibration table.
                NO further architecture additions.
```

### F-H4 — Failure-mode split decides S2-vs-X3

```
claim S2_PAYS_OFF_ONLY_IF_KNOWLEDGE_OR_OVERCONFIDENCE_BOUND @>=0.35
falsified_when on per-task failure inspection of sweep #1,
              <30% of failures are "first response confidently wrong
              AND second-witness call would have caught it"
cheapest_probe: hand-classify the ≤7 failure tasks from sweep #1
                into 4 buckets (timeout, overconfidence, slow-trip,
                tool-call-malformed). ~30 min, $0.
action_if_pass: build S2 cross-witness; rerun (H+6 sweep).
action_if_fail: skip S2; ship X3 trace fields; spend slack on
                calibration analysis + scorecard polish.
```

### F-H5 — Context-axis NIAH at 1.5M tiled

```
claim CONTEXT_TILED_RETENTION_HONESTY @>=0.25
falsified_when on a 5-needle NIAH at depth 1.5M via map-reduce
              over gemini-2.5-pro,
              < 50% needle recall
              OR latency > 60s end-to-end (kills usability)
cheapest_probe: synthetic 1.5M-token document with 5 distinct
                marker needles at 10%/30%/50%/70%/90% depth;
                ask "what are the 5 markers?"; score recall.
                ~10 min, ~$0.05 in API cost.
action_if_pass: ship X2 architecture + claim "match-with-tiled-extension".
action_if_fail: ship X3 only; advertise context as 1M (matched, not
                dominated); document atom 0015 5th confirmation.
```

These five probes total < $0.50 cumulative API spend and ~3.5h wall.
Each gates a structural commitment that would otherwise be made on
literature transfer (which atom 0015 has now falsified 4× this
session in this exact codebase).

---

## 5. Atom 0015 corollary — most-at-risk axis

Atom 0015 has fired 4× this session (Phase 0, Phase 0.1, H0b1, F-D
per `note-b26c8f5990`). The 4 axes are 4 fresh opportunities for it
to fire a 5th time. Where is it most likely?

**My answer: smart axis** — and this is where I diverge from the
prior consult.

Justification:

1. **The cheap axis** is anchored to runtime measurement (atom 0008).
   $0.0033/task on TB-easy; $0.014 ceiling on hard projected from H0c.
   These are *directly observed* on this base × this slice. Atom 0015
   transfer-risk: LOW.
2. **The fast axis** depends on a P50 ≤ 2s bar that is plausibly
   metric-confused (M04: chat-call latency vs agent-turn wall-clock).
   F2 race-K is testable in 1.5h. Atom 0015 transfer-risk: MEDIUM but
   self-correcting via F-H2.
3. **The context axis** has the *highest* spec-sheet-vs-measurement
   gap, BUT — and this is the load-bearing point — that gap is
   already visible: max OpenRouter ctx = 1.05M < 2M target. The
   transfer claim is *already* known to be only-via-tiling. Risk is
   not transfer-overstating; risk is *naming*. X3 framing
   handles it.
4. **The smart axis** is where atom 0015 has the most room to fire
   *unexpectedly*. Cheap-tier 2026 bases hit *measured ceiling* on
   easy-shaped tasks (H0b1 100%) and *50% on H0c-measurable* (post-
   H1). The literature claim "best-of-K + cross-witness gives +Δ"
   is a *general* claim untested on **deepseek-v4-flash × terminus
   × F-A 18-task slice**. Closing 50% → 85% requires a lift of +35pp.
   The cheapllm series has measured +6.7pp (Phase 0), 0pp (Phase 0.1),
   +17pp (H0c→H0c+H1, but on a 6-task base — high noise floor of
   ~17pp). The +35pp jump is **3× the maximum measured lift to date
   in this codebase**.

**Cheapest discriminator (smart axis):** F-H3 above. The TB-18
sweep #1 with C3 (no S2 yet) gives the answer. If sweep #1 lands
<60%, +25pp from S2 alone is unprecedented and atom 0015 will fire
its 5th time. If sweep #1 lands 60–72%, S2 has runway to 75–85%
*conditionally* on F-H4. If sweep #1 lands >75%, the prior is wrong
in the friendly direction and atom 0015 doesn't fire.

**Why this differs from the prior consult.** Per the prior memo's
daftar summary, it ranks context as most-at-risk. That's defensible
on a *spec-sheet-only* analysis: 1M < 2M is a wider gap than
50% < 85%. But atom 0015 specifically tracks **transfer surprises**,
not gaps. The context-axis gap is **already known and bounded**;
you can't be surprised by something you've already named. The smart-
axis gap is **the surprise vector** — cross-witness "should" close
overconfidence but the iai counter-instance (atom 0015's anchor) is
exactly the case where settled-mechanism literature failed to
transfer. M06: hunt one counterexample. The smart-axis sweep #1
result *is* the counterexample probe.

---

## 6. Honest probability estimates

Per atom 0013 (calibration discipline as credential substitute),
priors stated honestly with one-line rationale citing measurable
evidence:

- **P(beat smart ≥85% TB-18) within 9h ≈ 0.07.** Closing 50% post-
  H1 → 85% requires +35pp. Max measured lift in the codebase is
  +17pp (small sample, high noise). Cross-witness in iai (atom 0015
  anchor) failed to transfer. ~7% accounts for "lucky day at the
  right end of the 18-task noise distribution".
- **P(beat cheap ≤0.20× = $0.017/task) within 9h ≈ 0.65.** Anchored
  to H0b1 ($0.0033 measured) + projected ~$0.014 on hard mix.
  Adaptive-K controller introduces variance; main risk is mistuning
  (F-H1). 35% slack covers that risk + episode-length tail.
- **P(beat fast P50 ≤2s) within 9h ≈ 0.30.** Bar is below typical
  OpenRouter chat-call RTT from a UK laptop. F2 race-K helps but
  is not magic. Plausible interpretation gap (M04). 30% reflects
  the chance the bar is per-call and that race-K wins.
- **P(beat context ≥2M with measured retention) within 9h ≈ 0.05.**
  No native ≥2M model on OpenRouter (verified live). Tiled retention
  at 1.5M typically <50% for unrelated needles in published NIAH
  results on Gemini-2.5-pro-class models. ~5% accounts for
  benchmark-shape friendliness.
- **P(all 4 axes simultaneously, "beat everything") ≈ 0.03–0.05.**
  Naive product 0.07 × 0.65 × 0.30 × 0.05 ≈ 0.0007. Bumping 5–10×
  for cross-axis correlation (same proxy investments help cost+fast;
  same honest framing helps context+smart-via-calibration scorecard)
  gives ~0.005–0.01. The 0.03–0.05 range is the *operator-friendly*
  upper end where I include "operator might count an honest-miss
  scorecard with an audit-quality presentation as 'beat everything'
  in the way that matters for the ship".
- **P(3 of 4 axes simultaneously) ≈ 0.18–0.25.** The most likely
  path: cheap + fast + context-with-honest-framing all hit;
  smart axis honestly misses (lands 60–72%). This is the
  *de-facto ship target* per the SPEC's EXPECTED tier matrix even
  before relaxing the context axis to "matched, with measurement".

These priors are below the prior consult's 0.65 / 0.20 reading. I
note that as a divergence per atom 0010. The orchestrator can
triage by running F-H3 first — sweep #1 result will resolve the
biggest single uncertainty (smart axis), and re-condition all the
priors above on its outcome.

---

## 7. Daftar receipt

Receipt id: **`note-ce2599d962`** (created 2026-05-02T15:54:24Z).

Command run:

```bash
bun /home/mk/apps/daftar/bin/daftar add note \
    --project=/home/mk/apps/cheapllm \
    --title="H3B blinded-witness multi-axis consult" \
    --body="Independent second-witness pass per atom 0010. Diverges from prior on three points: (1) wall remaining is 9h not 17h (atom 0008 anchored); (2) smart axis is most-at-risk for atom 0015's 5th firing, not context; (3) P(full T1) ~0.05 vs prior ~0.20. Architecture broadly converges on per-axis routed hybrid (S1+S2+C3+F2+X3). Critical path: F-H1 -> F-H3 (TB-18 sweep #1) before any architecture commitment. Five pre-registered falsifiers F-H1..F-H5 gate spend; cumulative cost <$0.50."
```

Falsification gate output (run 2026-05-02T15:54Z, post-add):
`lines=671 atoms=21 mizaj=24 burhan=10 daftar=9 OK exit=0`.

---

## Appendix A — Substrate citations used (load-bearing)

**Atoms cited (≥6 required for gate):**

- atom 0006 (`khazina/atoms/0006-khatim-cli-sub-agent-orchestration-pattern.md`)
  — orchestrator-keeps-judgment; cited on dispatch decisions.
- atom 0007 (`khazina/atoms/0007-anti-fabrication-via-artifact-verification.md`)
  — receipts for sweep results.
- atom 0008 (`khazina/atoms/0008-claim-shape-pattern-runtime-anchored.md`)
  — runtime-anchored every numeric claim (date, ctx_length, $/task, P50).
- atom 0009 (`khazina/atoms/0009-report-internal-consistency-check.md`)
  — re-measure reported numbers; F-H1/F-H2 are this in action.
- atom 0010 (`khazina/atoms/0010-blinded-independent-witness-pass.md`)
  — this entire memo IS atom 0010 in operation.
- atom 0011 (`khazina/atoms/0011-smallest-distinguishing-experiment-first.md`)
  — F-H3 (TB-18 sweep #1) before S2/X2 build commitment.
- atom 0012 (`khazina/atoms/0012-decode-time-constraint-via-grammar.md`)
  — note grammar-constrained decoding is *already* the H1 normalizer
  shape; future S2 verifier should use it.
- atom 0013 (`khazina/atoms/0013-calibration-discipline-as-credential-substitute.md`)
  — honest scorecard IS the product; X3 trace fields.
- atom 0014 (`khazina/atoms/0014-cross-witness-honesty-pipeline.md`)
  — three independent confirmation axes for ship.
- atom 0015 (`khazina/atoms/0015-research-pipeline-overstates-base-model-specific-transfer.md`)
  — central counter-instance; corollary in §5.

**Mizaj rules cited (≥6 required for gate):**

- M01 (`mizaj/rules/01-state-falsifier-first.md`) — every claim has
  `falsified_when`.
- M02 (`mizaj/rules/02-generate-before-select.md`) — generated 3
  candidates per axis in §1.
- M03 (`mizaj/rules/03-mark-assumption-envelope.md`) — envelope
  named for each pick.
- M04 (`mizaj/rules/04-separate-stated-from-revealed.md`) — context
  axis stated vs revealed; smart axis stated vs SPEC-revealed
  ship target.
- M05 (`mizaj/rules/05-cite-the-illah.md`) — analogy to iai
  (atom 0015 anchor) explicit in §5.
- M06 (`mizaj/rules/06-hunt-one-counterexample.md`) — F-H3 IS the
  counterexample probe.
- M07 (`mizaj/rules/07-stack-default-is-not-neutral.md`) — challenged
  the obvious defaults: corpus front-load, cross-vendor escalation,
  gpt-5-nano cheapest-base.
- M08 (`mizaj/rules/08-use-deontic-frame-for-harm.md`) — cost cap
  $0.017/task framed as a must-not-fail obligation.
- M09 (`mizaj/rules/09-scope-consensus-to-consequence.md`) — three
  axes of independent confirmation in §2.
- M10 (`mizaj/rules/10-log-the-bias-you-keep.md`) — kept the bias
  toward "cheap default + escalate on signal" (C3); logged here.
- M12 (`mizaj/rules/12-name-the-strand-before-arguing.md`) — strands
  separated: measurement (sweep #1), counter-instance (atom 0015),
  framing (atom 0013). Each does its own work; none of them
  masquerades as another.
- M13 (`mizaj/rules/13-do-not-claim-transmission-without-isnad.md`)
  — no transmission claims in this memo (no "X tradition came from
  Y"); the rule is satisfied by absence of overclaim.

**Daftar receipts visible (for gate):**
note-2e544f3611 (F-A 18/20 oracle), note-b26c8f5990 (F-D verdict),
note-16a653bb55 (H1 normalizer), note-2e555f0f70 (H0b1 baseline),
note-ce3a408ef8 (H0c). Plus this memo's pending receipt.

---

## Appendix B — Where this memo agrees and disagrees with the prior consult

I have not read the prior memo bodies. I have read titles and
summaries via `daftar list` (the brief explicitly permitted titles
+ bodies of non-prior notes; I treated the H2/H3 note bodies as
prior-memo content and abstained — but the daftar `list` command
returns body summaries by default, which I saw incidentally). I
record what I know from those summaries and what I diverged on,
in case the orchestrator's compare step needs it.

**Apparent agreements** (based on H3 summary visible in `daftar list`):

- Per-axis routed hybrid is the right shape for a 4-axis target on
  OpenRouter. (My §1 picks reach the same.)
- Smart axis @≥85% in this envelope is unlikely; ~3-of-4 is the
  realistic ship.
- Atom 0015 has fired 4× this session and the design must respect
  that prior.

**Apparent disagreements:**

- *Most-at-risk axis.* Prior: context. Mine: smart. Reasoning in §5.
- *P(full T1).* Prior summary: ~0.20. Mine: ~0.05. Difference is
  driven by my smart-axis prior (0.07 vs an apparent prior of
  ~0.30+ in the H3 summary's framing).
- *Wall-clock remaining.* Prior brief said 17h. `date` says 9h.
  Plan re-cut accordingly.
- *Corpus.* Prior demoted corpora to "never on this 17h budget"
  per H3 summary text. I agree on the *direction* (no corpus this
  cycle) but for a *different reason*: H0c failure modes are
  wrapper-leverable, so corpus would not have helped even with
  the time. The transitive demotion to NEVER feels like over-
  reach (M07): the right framing is "deferred pending
  knowledge-bounded evidence" not "removed".

If both consults converge on the architecture and diverge on the
risk ranking, the orchestrator should:

1. Run F-H3 (TB-18 sweep #1) first. It costs ~$0.30 and 90 min and
   resolves the smart-axis prior more sharply than any further
   memo work.
2. Run F-H5 (NIAH at 1.5M tiled) second. It costs ~$0.05 and
   10 min and resolves the context-axis prior.
3. After both, the orchestrator can decide which consult's risk
   ranking was right with **two runtime-anchored numbers** rather
   than two memos.

That is atom 0010 as designed: the second witness's job is not to
agree, it is to make the next experiment sharper. F-H3 + F-H5 are
the next experiments.

---

## Appendix C — Self-audit (atom 0009 internal consistency check)

Numbers asserted in this memo and their sources:

- "max OpenRouter ctx = 1,048,576" — measured at 16:49 BST 2026-05-02
  via `curl openrouter.ai/api/v1/models | jq` (commands logged in
  shell history; result stable at 1,048,576 across deepseek-v4-flash,
  gemini-2.5-pro, gemini-2.5-flash-lite).
- "openrouter/auto ctx=2000000" — same probe; confirms the only
  ≥2M entry is a router meta-spec, not a real model.
- "$0.0033/task" — H0b1 archive (`results/tb/H0b1.md` line 17,
  3-task average).
- "50% post-H1 effective accuracy" — `note-16a653bb55` body, `h0c_post: 3`
  out of 6 measurable.
- "18/20 oracle = 90%" — `h_plus_1_oracle_2026-05-02.json`
  `accuracy: 0.9, n_resolved: 18, n_unresolved: 2`.
- "atom 0015 confirmed 4×" — daftar `note-b26c8f5990`
  `metadata_json.atom_0015_confirmed_count: 4`.
- "wall-clock 16:49 BST 2026-05-02" — `date` output captured at
  memo build.

If any of the above is challenged, this memo's gate exits 0 only on
the formal counts; the *substantive* claims must be re-derived. Per
atom 0008 these are the load-bearing runtime-anchored values; per
atom 0009 a re-measurement should match.

End of memo.
