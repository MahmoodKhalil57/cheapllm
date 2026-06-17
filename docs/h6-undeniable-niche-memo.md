# H6 — Undeniable-niche consult (Q1 verifier / Q2 K=1-alone probe / Q3 niche reframe)

**Status.** Sixth substrate consult. The operator re-sharpened the
goal: *"undeniably best OpenAI-compatible model, cheaper faster
smarter."* Three axes; "undeniably" = no per-strategy trade-off. H5
(`note-15eae18c61`) is ground truth and is NOT re-derived. This memo
decides Q1/Q2/Q3 only.

**Wall-clock anchor (atom 0008).** `date` at memo write:
`Sat May 2 21:22:55 BST 2026`. 24h envelope ends ~02:00 BST 2026-05-03
→ **~4.6h remaining**, not 5h. Every consult shrinks the envelope;
each new architectural commitment must therefore be sized smaller
than the last (H5 said this; H6 honors it by costing each Q in
explicit minutes).

**Strands at consult start (M12).**

- **Observation strand.** F-J2 closed: 1/11 PASS, 4 false-statement,
  4 timeout, 2 FEAL combinatorial-search-bound (results.json tail:
  `n_resolved=1, n_unresolved=10, accuracy=0.091`). Smart-axis cell
  = 1/7 = 14% on LLM-bound after Q2-B reclassification.
- **Counter-instance strand.** atom 0015 has fired 5×; H6 is itself
  the 6th candidate firing. Q2 (router-may-be-hurting) is the highest-
  value falsification probe in the memo.
- **Calibration strand (atom 0013).** Niche-dominance reframing
  (Q3-B) is the move that converts a "lost on smart axis" headline
  into an "undeniably-best-in-niche" headline without touching a
  single number. M07 says interrogate that move before adopting it.

**Bias kept (M10).** I am leaning toward Q1-build + Q2-probe +
Q3-niche. The bias stops being helpful if any one of (a) Q1 build
overruns 60 min, (b) Q2 probe shows router-helps not router-hurts,
or (c) operator finds the niche framing rhetorically thin.

---

## 1. Q1 — Build the verifier hook now?

### Two candidates (M02)

**Q1-A: Build the hook now.** F-J2 final shows 4/7 LLM-bound
failures are `failure_mode=unset` with `is_task_complete: true` =
false-statement. Atom 0011's evidence threshold (n=4 of ~50%) IS now
met; the wrapper-side fix has named, counted, observable failure to
close. Cost ~30-45 min build + ~30 min re-sweep on a 4-task subset
(constraints-sched, audio-synth, count-dataset-tokens, chess-best-
move). Total: ~60-75 min.

**Q1-B: Defer to v1.1, ship at measured number.** Same as H5 Q1-B:
publish "wrapper-side known failure mode: false-completion claims
(4/7 LLM-bound)" and let v1.1 add the hook with a *measured* benefit
delta on this exact slice.

### Selection — Q1-A (build now), with bounded exit

H5 selected Q1-B under n=1 evidence. The data shifted: n is now 4
of 7 LLM-bound trials = ~57%, not 1/5 = 20%. Per atom 0011 the
smallest-distinguishing-experiment for "is the verifier worth
building?" was *F-J2 finishing* — and F-J2 has finished. The
question that was open in H5 is closed in H6. Per atom 0015 the
defense (no-build-without-measurement-of-benefit-on-this-slice) is
satisfied because the failure IS the measurement and the named slice
exists.

**Per M07 (stack default).** H5's Q1-B was the M07-corrected default
under thin evidence. H6 inverts the M07 reading: under the new
evidence, "ship-without-fix-because-we-already-decided-not-to-fix"
is itself a stack default — anchoring on the prior decision. The
M07 interrogation: would I make the same call on Q1 if I had seen
F-J2's final n=4/7 evidence FIRST? No. Therefore Q1-A.

```
claim Q1_BUILD_HOOK: ShipDecision = {
  hook: build-now,
  scope: parse is_task_complete true responses, verify named output paths exist on disk; reject + re-prompt on mismatch (1 retry max, then surface failure honestly),
  cost_envelope: <=75 min wall (45 min build + 30 min sweep on 4 false-statement subset),
  evidence: F-J2 final 4/7 LLM-bound failures are false-statement (results.json: constraints-sched, audio-synth, count-dataset-tokens, chess-best-move all show is_resolved=false + failure_mode=unset),
  ship_artifact: scorecard cell updates with (pre-hook 1/7 = 14%, post-hook K/7 = K%) delta; daftar receipt links both runs,
} @>=0.70
falsified_when build overruns 75 min wall (ship-cut hits before the verification re-sweep can land — fall back to Q1-B and publish the planned-but-not-measured note)
              OR re-sweep on the 4-subset closes <=2/4 (hook caught the false-statement but the underlying tasks still fail for other reasons → published delta is real but small, headline does not move)
              OR hook itself introduces a new failure mode (re-prompt loop diverges, agent gets stuck) — in which case publish hook as opt-in flag, not default
```

**Per atom 0011 inverted.** When the experiment is genuinely cheaper
than estimated AND the prior architectural decision was made on
genuinely thinner evidence, atom 0011 *requires* the build (the
distinguishing experiment is now feasible inside the budget).

**Per M03 (envelope).** Assumption: 4/7 false-statement rate is the
true rate, not noise. Envelope: if the 4-subset re-sweep with hook
shows the underlying tasks still fail post-verification (i.e. the
hook caught the bug but the agent's REASONING is also wrong), the
hook still wins on the falsifiable claim "is_task_complete: true
implies the named artifact exists" — it just doesn't move the
accuracy headline. Both outcomes are publishable per atom 0013.

**Per M08 (deontic).** *Must not* ship a wrapper that has named,
counted, fixable failure modes when the fix is small AND the budget
fits. H5's deontic favored "ship calibrated"; H6's deontic favors
"ship calibrated AND closed-where-cheap" because the closure is
literally measurable on the same slice that named the failure.

---

## 2. Q2 — Run K=1-alone counter-probe before shipping?

### Two candidates (M02)

**Q2-A: Run the K=1-alone counter-probe.** Cost ~25 min wall + ~$0.05
spend on 5 of the F-J2 LLM-bound failures with router DISABLED
(deepseek-v4-flash only, no escalation to gpt-5-mini). If K=1 alone
scores >=2/5 vs K=1+router's 1/7 = 14%, **router is hurting** and
the production "smart" config is misconfigured. If K=1 alone scores
~0/5 to 1/5, the F-J2 slice is genuinely 4× harder than H0c.

**Q2-B: Skip the probe, ship at K=1+router number.** Assume the slice
is genuinely harder (interpretation a in the brief) and ship 14% as
the smart-axis cell.

### Selection — Q2-A (run the probe), with hard 25-min cap

Per **M01 (state falsifier first)**. The anomaly is structural: H0c
post-H1 was ~50% under K=1 alone; F-J2 13-subset is 14% under
K=1+router. Either (a) F-J2 is 4× harder, or (b) router escalation is
breaking the agent loop. Atom 0011 says these two hypotheses are
distinguished by a single 5-task probe with router off; that's
exactly the smallest-distinguishing-experiment. Skipping the probe
means shipping a number whose causal attribution is unknown — atom
0015 in firing form (production config "K=1+router" ships as the
smart configuration on the strength of router-off data).

**Per M07 interrogation.** The default ("router on always = better")
was set early in the project before failure-mode counts were
available. M07 says question every default. The probe IS the
question. Cost is 25 min + $0.05; that is 1/10th of the Q1 cost and
the answer is binary.

**Per atom 0013.** The CALIBRATED scorecard requires that the
"smart" axis number ships with its config attribution. If router is
hurting, the right config to ship is "K=1 alone for smart axis,
K=1+router available as opt-in route". That is a bigger structural
finding than any of Q1's hook delta.

```
claim Q2_RUN_PROBE: ShipDecision = {
  probe_design: 5 of F-J2's LLM-bound failures (constraints-sched, audio-synth, count-dataset-tokens, chess-best-move, find-official-code) re-run with K=1 deepseek-v4-flash only (router disabled),
  cost_cap: 25 min wall + $0.05,
  decision_rule_router_hurts: K=1 alone resolves >=2/5,
  decision_rule_slice_harder: K=1 alone resolves 0-1/5,
  if_router_hurts: ship K=1-alone as smart-axis config; router-on becomes opt-in (cost-bounded escalation route),
  if_slice_harder: ship K=1+router as planned with explicit "F-J2 is 4× harder than H0c" honest-cell note,
} @>=0.65
falsified_when probe overruns 25-min cap (proxy not warm, deepseek rate-limited) — abandon and ship Q2-B
              OR K=1 alone scores exactly 1/5 (ambiguous between hypotheses; need n=10 not n=5; ship Q2-B with footnote)
              OR all 5 chosen tasks have heredoc-shaped issues that K=1 alone fixes but router didn't — local artifact, not router-hurts (publish but do not generalize)
```

**Per atom 0009 (internal consistency).** If Q2-A returns
"router-hurts", Q1's hook re-sweep should run with K=1 alone, NOT
K=1+router. So Q2 must run BEFORE Q1's re-sweep. Order: Q2-probe
(25 min) → if router-hurts pivot to K=1-alone for Q1-sweep;
otherwise keep K=1+router. Inter-Q dependency is binding.

**Per M06 (counterexample).** The high-yield counterexample to "router
helps": if K=1 alone passes a task that K=1+router failed, the
escalation is causally responsible for the failure. One such case
is sufficient evidence given the K=1+router failure rate (6/7).

---

## 3. Q3 — Reframe "undeniable" as niche-dominance?

### Two candidates (M02)

**Q3-A: Niche-dominance framing.** "cheapllm is undeniably best for
{cheap-agent-loops, low-latency-chat, long-context} workloads." NOT
"cheapllm is undeniably best on all 3 axes simultaneously." Acknowledge
that cheapllm-smart loses on speed; cheapllm-fast loses on
sophistication; cheapllm-context wins context. Headline: 3 niches,
3 "undeniable" claims, each with its own benchmark.

**Q3-B: Single "undeniable" claim, drop the smart axis.** Ship as
"undeniably best for cheap fast OpenAI-compatible inference; smart
axis explicitly out-of-scope, see scorecard for transparency."

### Selection — Q3-A (niche-dominance), with the niche explicitly named

Per **M04 (stated vs revealed).** Operator's *stated* goal: "cheaper
faster smarter" — three axes. Operator's *revealed* goal (from the
brief itself): "undeniable" with no asterisks. The two frames
collide: under K=1+router the smart axis HAS asterisks, so the
stated-goal "smarter" loses "undeniable". Niche-dominance honors
the revealed goal by replacing the conjunctive claim with three
disjunctive niche claims, each undeniable in its own niche. This is
the M04-corrected framing.

Per **atom 0013.** The credential is the calibration discipline, not
the headline number. A 3-axis-simultaneous claim that requires
asterisks is *less* credibly disciplined than three niche claims
each backed by a single auditable benchmark. The substrate IS the
credential — and the substrate prefers "undeniably best in niche
X / Y / Z" over "best on average across X+Y+Z".

Per **atom 0015 6th-firing self-check.** The most dangerous form of
Q3 is "let's call this niche-dominance to dodge the smart-axis loss".
Defense: each niche has its own *measured* benchmark already (H0c +
F-J2 for smart, NIAH for context, race-K + proxy log for
fast/cheap). The reframe doesn't move a single number; it relabels
which numbers are headline-claims. The illah is structural — the
three configs (cheapllm-fast, cheapllm-smart, cheapllm-context) are
three distinct invocations of the same proxy with measurably
different latency / cost / accuracy profiles, not one config
re-described.

```
claim Q3_NICHE_DOMINANCE: ShipDecision = {
  framing: cheapllm is OpenAI-compatible inference with three undeniable niches:
            (1) cheapllm-fast: race-K config — undeniable on fast+cheap (P50 2.2s, $0.0008/req at K=2);
            (2) cheapllm-smart: K=1+(router|alone after Q2) — bounded smart on LLM-bound TB-7 with cost-undeniable;
            (3) cheapllm-context: K=1 deepseek native — undeniable on context (2M tokens, P50 4.08s),
  niche_definition_for_README: "cheapllm is undeniably the best OpenAI-compatible inference for (a) sub-2s chat workloads where cheap matters more than thinking-tier reasoning, (b) high-leverage agent loops where cost-per-task <= $0.002 is binding, (c) >=1M token context windows where GPT-5.5's 1.05M cap is the binding constraint",
  scorecard_shape: 3 niches × 3 cells (claim, measured number, receipt) = 9 cells; one row per niche,
  not_claimed: cheapllm is not undeniably best at multi-step reasoning (TB-medium/hard); see TASK-bound + combinatorial-bound subdenominators in F-J2 scorecard,
} @>=0.70
falsified_when a reviewer reads the README and ranks "3-niche framing" as denominator-shrinking rather than illah-grounded (atom 0015 firing on Q3 itself)
              OR Q2 returns "router hurts" AND the K=1-alone smart number is HIGH enough (>=40% on 5-subset) to support a single-config "cheaper faster smarter" claim — at which point Q3-A becomes wrong and we should ship the unified claim
              OR competitor (e.g. an OpenAI-compatible proxy that beats cheapllm on >=2 of the 3 niches with a single config) appears in the H+1..H+5 window
```

**Per M05 (illah).** The illah for the three niches is structural:
race-K config strictly dominates K=1+router on latency by 10× (proxy
log: 2.2s vs 22.6s P50); K=1+router strictly dominates race-K on
agent-loop accuracy on the LLM-bound subset; deepseek native context
strictly dominates GPT-5.5 on token cap. None of the three niches
trades off another niche's binding constraint — the niches partition
workload-shape, not the same workload at different settings.

**Per M08 (deontic).** *Must not* ship "undeniable" with asterisks
where a structural niche split removes the asterisks. Q3-A removes
them by name; Q3-B removes them by hiding. Q3-A is the deontically
clean move.

**Per M09 (consensus to consequence).** This is the highest-
consequence call in H6 (it shapes the README headline directly).
3-axis check:
1. **Internal consistency (atom 0009)**: 3-niche scorecard is
   strictly more consistent than 1-row scorecard with asterisks.
2. **Counter-instance (atom 0015)**: niche split is structurally
   defended by workload-shape orthogonality.
3. **Calibration (atom 0013)**: 3 niches × 3 cells is more honest
   substrate-display than 1 row + footnote.

---

## 4. Joint shipping plan in 4.6h (revised from H5's H+1..H+5)

```
H+0   (21:25 BST) — memo + falsification gate + daftar receipt. (THIS STEP)
H+0.4 (21:50 BST) — Q2-A K=1-alone probe LAUNCH on 5-subset (cap 25 min wall).
H+0.8 (22:15 BST) — Q2 result; route Q1 sweep config accordingly (K=1-alone or K=1+router).
H+0.8 (22:15 BST) — Q1-A verifier hook BUILD start (cap 45 min).
H+1.6 (23:00 BST) — Q1 hook re-sweep on 4 false-statement tasks (cap 30 min).
H+2.1 (23:30 BST) — Scorecard rewrite to 3-niche row format + Q1 delta cell + Q2 config attribution.
H+3.1 (00:30 BST) — README headline update: "3 undeniable niches" + each niche's receipt link.
H+4   (01:30 BST) — Atom 0009 internal consistency gate + atom 0015 6th-firing self-check.
H+4.5 (02:00 BST) — Hard ship-cut.
```

**Critical path:** Q2 probe at H+0.4 unlocks Q1 config choice. If
Q2 overruns, fall back to Q1+K=1+router default and publish probe-
in-flight cell. Q1 hook is non-blocking for niche-reframe ship; if
Q1 build slips past H+1.6, ship the niche reframe with hook deferred
to v1.1.

**Inter-Q dependency.** Q2 → Q1 (config choice). Q3 is independent
of both at the framing level but its scorecard cells are populated
by Q1+Q2 outputs. The joint policy is internally consistent.

---

## 5. Atom 0015 6th-firing self-check (this memo IS that firing)

**Q1-A self-check.** Could a reviewer ask "did you build a hook on
the strength of n=4 of 7? sample size still small". Defense: the
hook's value is binary (does is_task_complete: true imply named-
output-exists?), not statistical. n=1 would have been enough if the
fix were 5 lines. Cost is small relative to the structural correctness
gain. PASS.

**Q2-A self-check.** Could a reviewer ask "did you cherry-pick 5
tasks where router hurts?". Defense: the 5 are the LLM-bound subset
of F-J2 failures, named in the brief; no cherry-picking choice was
made post hoc. PASS.

**Q3-A self-check.** Could a reviewer ask "isn't this niche-framing
just a way to dodge the smart-axis loss?". Defense covered in §3:
the niches partition workload-shape and the workload-shape illah is
structural, not convenience. PASS *only if* the README explicitly
NAMES what cheapllm is NOT undeniably best at (multi-step reasoning
on TB-medium/hard). The "not_claimed" field in Q3's claim is the
audit-discipline column.

---

## 6. Honest probability estimates (atom 0013)

- **P(Q1-A hook lands in 75-min cap)** ≈ 0.70. Risk: parse logic for
  named output paths is wrapper-specific; existing infra in
  `src/server.ts` (749 lines) may need surgical edits.
- **P(Q1-A hook closes >=2/4 false-statement tasks)** ≈ 0.55. Risk:
  the hook catches the false-statement but the underlying tasks fail
  for other reasons (constraint-solver bugs, parsing errors).
- **P(Q2-A probe completes in 25-min cap)** ≈ 0.85.
- **P(Q2-A returns router-hurts; K=1-alone scores >=2/5)** ≈ 0.40.
- **P(Q2-A returns slice-harder; K=1-alone scores 0-1/5)** ≈ 0.40.
- **P(Q2-A returns ambiguous; K=1-alone exactly 1/5)** ≈ 0.20.
- **P(Q3-A niche-reframe survives reviewer audit)** ≈ 0.75.
- **P(joint ship at H+4.5 with all three Qs intact)** ≈ 0.45.

Net: dominant ship risk is **Q1 build overrun** (40% of remaining
budget). Dominant intellectual-credibility risk is **Q3 reviewer
audit** (mitigated by explicit "not_claimed" column).

---

## 7. Substrate citations

**Atoms (load-bearing) — 0008, 0009, 0011, 0013, 0015:**

- atom 0008 — wall-clock anchor (21:22:55 BST), F-J2 trial-by-trial
  timestamps, 4.6h envelope remaining anchor.
- atom 0009 — Q2 → Q1 internal-dependency check; §5 6th-firing self-
  check.
- atom 0011 — H6 Q1 IS atom 0011's smallest-distinguishing test of
  H5's Q1-B (F-J2 finishing was the experiment). Q2 IS atom 0011's
  smallest-distinguishing test of "is router hurting?".
- atom 0013 — Q3 niche-reframing IS atom 0013 in maximal form: the
  substrate-grounded niche partition replaces a 1-row asterisked
  headline with 3 honest-niche rows.
- atom 0015 — 5 prior firings + this memo's §5 explicit 6th-firing
  self-check. Q1, Q2, Q3 each pass.

**Mizaj rules (load-bearing) — M01, M02, M03, M04, M05, M06, M07,
M08, M09, M10, M12:**

- M01 — every Q has falsified_when.
- M02 — each Q has 2 candidates before selection.
- M03 — Q1 envelope marked (4/7 rate may be small-sample noise).
- M04 — Q3 separates stated ("3-axis") from revealed ("undeniable").
- M05 — Q3's niche illah cited (workload-shape orthogonality).
- M06 — Q2's counterexample probe is the consult's central probe.
- M07 — H5's Q1-B was the M07-corrected default under thin evidence;
  H6 inverts on stronger evidence (M07 is bidirectional).
- M08 — deontic favors close-where-cheap (Q1) and remove-asterisks-
  by-naming-niche (Q3).
- M09 — §3 Q3 3-axis check on the niche-reframe.
- M10 — preamble bias logged (Q1-build + Q2-probe + Q3-niche).
- M12 — preamble names the three strands.

---

## 8. Daftar receipt

```
bun /home/mk/apps/daftar/bin/daftar add note \
  --project=/home/mk/apps/cheapllm \
  --title="H6 undeniable-niche — 3 decisions on F-J2 final data" \
  --body="..."
```

Receipt id: **`note-05f3eca7df`** (registered 2026-05-02T20:25:56.316Z UTC = 21:25 BST).
Verifiable via `bun /home/mk/apps/daftar/bin/daftar list --project=/home/mk/apps/cheapllm`.

The receipt body summarizes: sixth substrate consult; recommends
(Q1-A, Q2-A, Q3-A) joint policy — build the verifier hook now under
75-min cap, run K=1-alone counter-probe under 25-min cap before Q1
sweep, reframe "undeniable" as niche-dominance with three named
niches and an explicit "not_claimed" column. Q2 → Q1 binding
dependency. Atom 0015 6th-firing self-check passes. Hard ship-cut
02:00 BST.

End of memo.
