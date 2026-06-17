# cheapllm H3 — beat-everything-on-4-axes consultation

**The constraint relaxed.** The operator clarified two things on
2026-05-02 16:1x BST (after the H2 memo) that change the ceiling:

1. **Multi-model routing within OpenRouter is permitted** (was the
   operator's original constraint #3 all along; the H2 memo's
   "frontier in runtime: NONE" was over-tightening).
2. **The new target is multi-axis dominance**, not just smarter:
   beat GPT-5.5 on Terminal-Bench-50 (≥82.0% ± 2.2 ⟹ aim ≥85%) AND
   beat GPT-5.5 on average-cost (≪ $0.085/task) AND beat GPT-5.5 on
   p50-latency (≪ 5–15 s) AND beat GPT-5.5 on context (≫ 1.05M).
   "Beat everything since we have more flexibility."

The cost cap (still binding for the "much cheaper" claim): average
per-task cost ≤ ~0.20× GPT-5.5 = ~$0.017/task. Not non-negotiable
but if exceeded the headline shrinks from "much cheaper" to
"slightly cheaper."

**F-A SLICE_INTEGRITY just passed.** H+1 oracle on 20 TB-50-shape
tasks: 18/20 = 90% (note-2e544f3611). The 18-task subset is the
honest TB-50 stand-in for this project. 2 unmeasurable on WSL2
(causal-inference-r, cprofiling-python) are dropped from the
denominator.

## Your deliverable

Write a substrate-grounded memo at the EXACT path:

```
/home/mk/apps/cheapllm/docs/h3-multi-axis-memo.md
```

Then report 1-2 short paragraphs of status. Do not paste the memo
into your final agent message.

## Falsification gate

`/home/mk/apps/cheapllm/dispatch/h3-multi-axis-falsify.sh` requires:

- ≥**6** distinct atom citations (atoms 0006–0015)
- ≥**6** distinct mizaj rule citations (M01–M13)
- ≥**4** burhan-shape claims with `falsified_when` lines
- ≥**1** daftar receipt id (form `note-XXXXXXXX`)
- ≥**120** lines total

If gate fails, fix the memo and re-run. Don't claim success until the
gate exits 0.

## Required reading (do these BEFORE drafting)

Existing artifacts (substrate's own evidence trail):

- `/home/mk/apps/cheapllm/SPEC.md` — 18-cell × 3-tier contract +
  Revision 2026-05-02 + Revision 2026-05-02b
- `/home/mk/apps/cheapllm/docs/v2-substrate-memo.md` — first consult,
  cost-trade theorem
- `/home/mk/apps/cheapllm/docs/h2-fastest-path-memo.md` — second
  consult; recommended ship-at-EXPECTED **under the no-frontier
  constraint** that has now been relaxed
- `/home/mk/apps/cheapllm/results/tb/H0c.md` — 4 named failure modes
- `/home/mk/apps/cheapllm/results/tb/H0b1.md` — TB-easy 100% raw
  (cheap base IS frontier-equivalent on easy)
- `/home/mk/apps/cheapllm/results/proxy_compat_scorecard_2026-05-02.md` —
  reasoning_details (only-streaming, F-D failed) + provider-specific
  strict mode
- `/home/mk/apps/cheapllm/src/server.ts` — current proxy: H1
  normalizer + L1 best-of-K fan-out via env CHEAPLLM_DEFAULT_K + header

Substrate sources (READ — atoms cite exact files):

- `/home/mk/apps/mizaj/rules/01-..13-` (read at least 6, prefer M01,
  M02, M05, M06, M07, M09, M10, M12)
- `/home/mk/apps/khazina/atoms/0006-..0015-` (read at least 6, prefer
  0008 runtime-anchor, 0010 cross-witness, 0011 smallest-distinguishing,
  0012 decode-time-grammar, 0013 calibration-credential, 0015
  transfer-overstated)
- `/home/mk/apps/burhan/README.md` (claim shape syntax)
- `bun /home/mk/apps/daftar/bin/daftar list --project=/home/mk/apps/cheapllm`
  (now 13 entries on the cheapllm shard)

## Latest project state ledger (must be load-bearing in your reasoning)

1. F-A PASS 90% (`note-2e544f3611`) — 18-task TB-50-shape slice
   measurable; this is the new denominator
2. Post-H1 effective 50% on H0c-measurable (response_format normalizer)
3. L1 best-of-K shipped, smoke 10/10 (`commit 60e6e90`)
4. F-D FAILED — reasoning_details NOT in TB workflow; cell #18 stays
   text-marker MIN
5. Atom 0015 confirmed 4× this session (Phase 0, Phase 0.1, H0b-1,
   F-D itself)
6. ~$0.08 spent of $2 budget; ~17h wall-clock budget remains
7. Constraint relaxed: multi-model routing (incl. occasional
   gpt-5-mini / gpt-5 / gpt-5.4) within OpenRouter is now OK with
   cost cap

## Required memo sections (markdown headings, in order)

### 1. Re-derive the M09 3-axis decision under the relaxed constraint

The H2 memo's "ship at EXPECTED" used three axes:
- measurement (50% post-H1 sits on H0c-shape, not TB-50)
- atom-0015 prior (transfer-overstated 3×)
- M08 cost-of-being-wrong (forced 79% with hidden fragility breaks
  the claim)

With multi-model routing, **the cost-of-being-wrong axis flips**:
escalating to gpt-5-mini on the hard residue is a graceful degradation,
not hidden fragility, IF the escalation rate is bounded and reported.

Re-derive: under multi-axis dominance + multi-model routing, what's
the new M09 decision? P(T1) re-estimate? Cite each of the 3 axes
explicitly with file path + line number per atom 0008.

### 2. Multi-axis architecture proposal

For each of the 4 axes, identify the cheapest mechanism (in
implementation hours) that produces measurable lift. Specifically
address whether any axis can be EXCEEDED, not just matched:

| Axis | Cheapest mechanism | Measurable lift target | Hours |
|---|---|---|---|
| smarter (TB-50) | ? | ≥85% (above GPT-5.5 + 2.2 upper) | ? |
| cheaper ($/task) | ? | ≤$0.017 avg = 0.20× GPT-5.5 | ? |
| faster (P50 latency) | ? | ≤2s (vs GPT-5.5 5–15 s) | ? |
| more context | ? | 2M tokens (vs GPT-5.5 1.05M) | ? |

Write at least 4 burhan-shape claims (one per axis) with explicit
`falsified_when` and a cheapest probe per claim:

```
claim BEAT_<axis>: AxisDominance = { ... } @>=0.X
falsified_when <observation>
```

### 3. Multi-witness ensemble vs serial escalation

Atom 0010 (`khazina/atoms/0010-blinded-independent-witness-pass.md`)
suggests multi-witness blinded ensemble. With routing:

- **Serial escalation**: cheap call → if low-confidence, gpt-5-mini
  call → if still bad, gpt-5 call. Cost = sum-of-tiers when escalation
  fires.
- **Parallel ensemble**: K different model classes (deepseek +
  gpt-5-mini + claude-haiku) in parallel; verifier picks. Cost =
  K × cheap-tier; latency = max-of-K.

Argue which is better for each axis. Per atom 0015, what's the
transfer risk for each architecture? Per M07, which is the
stack-default that should be re-derived?

### 4. Re-prioritized 24h plan (post-F-A pass, post-relaxation)

Take the H2 memo's hour-by-hour plan and revise. The 18-task slice
exists now (H+1 done). H+4 gate is next. Map remaining ~17h with
explicit:

- deliverable
- M01 falsifier
- which of the 4 axes the hour primarily contributes to
- recoverable if slips?

Identify the new critical path. Mark hours that BECOME LESS
LOAD-BEARING under multi-model routing (e.g., does the corpus thesis
get demoted? Does L2 apophatic still matter?). Justify each demotion
with substrate cites.

### 5. Pre-registered falsifiers for the next 5 hours (F-E onwards)

Per M01, BEFORE building anything in H+3..H+7, pre-register:

- F-E: cheapest probe for each axis individually (so we don't
  optimize one and lose another)
- F-F: composition test — do all 4 axes hold simultaneously, not
  averaged?
- F-G: escalation-rate cap probe — when does router exceed budget?

Each falsifier needs precise threshold + runtime-anchored shape +
action under each outcome.

### 6. Atom 0015 corollary for multi-axis

The atom has fired 4× this session. With 4 axes, there are 4 fresh
opportunities for it to fire. Identify which axis is MOST at risk of
transfer-overstating (e.g., "more context" is suspicious — having 1M
context window doesn't mean the model uses it well). Pre-register
the cheapest discriminator for that axis so we don't ship a context
claim we haven't measured.

### 7. Daftar receipt

```bash
bun /home/mk/apps/daftar/bin/daftar add note \
    --project=/home/mk/apps/cheapllm \
    --title="H3 multi-axis fastest-path consultation memo" \
    --body="<2-3 sentence summary>"
```

Capture id and paste at memo end.

## Discipline reminders

- Runtime-anchored values per atom 0008. Cite line numbers + paths.
- Per atom 0011: smallest distinguishing experiment first.
- Per atom 0015 (now confirmed 4×): every "wrapper composes its way
  past base-capability gap" claim needs a transfer falsifier.
- Per M07: question every default. The H2 memo IS a default. The
  multi-axis target IS a default. Re-derive.
- Per M02 (`mizaj/rules/02-generate-before-select.md`): generate at
  least 3 candidate architectures per axis before picking one.
- No invented atoms or rules. The substrate has 15 atoms; 13 mizaj
  rules.

When done, run `dispatch/h3-multi-axis-falsify.sh` and verify exit 0.
Don't claim success until the gate passes.
