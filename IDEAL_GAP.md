# IDEAL_GAP — what cheapllm v1.0 does NOT yet do

This is the substrate-grounded honest disclosure of every gap between
v1.0 and the IDEAL "beat GPT-5.5 on all 4 axes simultaneously." Per
atom 0013 (calibration discipline as credential), the honest scorecard
IS the product. Each gap below has a named cause + a v1.x path.

## Per-axis honest miss

### Smart axis — measured 33% on TB-3 measurable, vs GPT-5.5 82%

**Honest miss: -49 percentage points.** The largest gap.

Decomposition (substrate-confirmed via 7 atom-0015 firings + 6 consult memos):

#### TB tasks where cheapllm v1.0 honestly under-performs

| Slice | Count | Failure mode | v1.x path |
|---|---|---|---|
| LLM-bound TB-medium/hard | 11 (after F-A oracle reclass) | mix of false-statement + cap-bound + slow-iteration | verify hook (shipped) catches false-statement; longer wall budget catches cap-bound; multi-tier escalation (gpt-5 not just gpt-5-mini) catches some slow-iteration |
| **TASK-bound** (5: chem-rf, compile-compcert, bn-fit-modify, extract-moves-from-video, code-from-image) | 5 | docker/CPU/decode/OCR wall-clock — same as ANY agent (frontier or cheap) | not wrapper-fixable. These are CompCert builds, BN training, video decode, OCR. Honest envelope floor. |
| **Combinatorial-search-bound** (2: feal-differential-cryptanalysis, feal-linear-cryptanalysis) | 2 | keyspace × wall budget — agent iterated 29-32 episodes with distinct approaches but cipher cracking takes longer than budget | atom 0015 6th firing: structural illah is keyspace exhaustion, not skill. Honest envelope floor. |

#### Verifier hook (shipped in v1.0, lift not yet measured at scale)

Per H6 Q1-A, the hook intercepts `is_task_complete: true` claims that
mention filesystem paths and forces a verification round. F-J2 showed
n=4 false-statement failures of this exact shape. Hook unit tests
6/6 pass. Live targeted re-sweep to measure lift is a v1.1 candidate.

#### Router (shipped opt-in via `cheapllm-smart`)

Per Q2 counter-probe, K=1 alone outperforms K=1+router on the
F-J2 slice (1/3 measurable vs 0/4). Router has NEGATIVE lift on
this slice — atom 0015 7th firing. v1.0 default is K=1 (no router);
router is opt-in via `cheapllm-smart` for users who specifically
want escalation cost-blowup for hardest reasoning tasks. v1.x path:
better router design (selective escalation conditions, multi-tier).

### Fast axis — measured 2.74 s P50, vs GPT-5.5 5–15 s

**Beat by 2-7×, but P95 is 79 s on Q2 trace** — driven by long-running
agent loops on heavy tasks. v1.x path: race-K with tighter timeout
caps + early-return-on-good-enough.

### Cheap axis — measured $0.0085/task, vs GPT-5.5 $0.085

**10× cheaper.** Honest disclosure: the $0.0015/task on TB-easy is even
better; the $0.0085 on Q2 reflects deeper agent loops on harder tasks.
Either number beats GPT-5.5. v1.x path: multi-base routing (auto-pick
the cheapest model that handles the request shape).

### Context axis — measured 2 M tokens at 4.1 s, vs GPT-5.5 1.05 M

**~2× wider context, 3-4× cheaper at the wide end.** Honest disclosure:
n=2 needles at 2M (1 at seed-0, 1 at seed-1; both passed). v1.1 path:
extend to n=5 needles per length for stronger statistical claim.

## Substrate-discipline gaps not closed in v1.0

### Atom 0015 firing count: 7

Each firing was a substrate-discipline catch AGAINST what we wanted to
believe. v1.0 ships with all 7 documented:

1. Phase 0 — substrate prompt didn't transfer to easy slice
2. Phase 0.1 — substrate prompt was a LIABILITY at higher difficulty
3. H0b-1 — cheap base ALREADY at GPT-5.5 quality on TB-easy (inverted)
4. F-D — `reasoning_details` streaming-only; not in TB workflow
5. H4 META-meta — prior consults assumed all-LLM-bound
6. H6 META — H5 said "don't build verifier hook on n=1"; F-J2 inverted
7. **Q2 — the router itself over-stated transfer; K=1 alone is better on this slice**

v1.x path: each firing is a research lever waiting for measurement.
None should be closed without atom 0011 distinguishing experiment.

### Substrate prompt (Phase 0 / 0.1 finding)

Hand-rolled substrate prompts demonstrably HURT cheap base on harder
tasks. v1.0 ships WITHOUT a substrate prompt. v1.x candidate: ablated,
calibrated prompt with measured per-task lift.

## Roadmap (v1.x, not committed to dates)

**v1.1 (post-evidence):**
- Verifier hook live-validation re-sweep on 3-5 false-statement tasks
  (target: confirm the hook lifts smart-axis on this slice)
- Router multi-tier escalation: gpt-5-mini → gpt-5 (full) for the
  hardest residue (cost cap bumps to 0.30× GPT-5.5)
- More NIAH needles (n=5 per length) for stronger context-axis claim

**v1.2 (substrate-correct):**
- Closed-loop calibration: track production traces, identify failure
  modes, build per-failure-mode levers measured against atom 0015
- Substrate prompt ablation with per-prompt benchmark gate

**v1.x (deferred):**
- Corpora ingest (per H4 §4 demoted to NEVER on this 24h budget)
- Streaming proxy with reasoning_details aggregation (F-D failure mode)

## Receipts (substrate-grounded)

- 6 substrate consults (V2 + H2 + H3 + H3B blinded + H4 + H5 + H6)
- 19+ daftar entries (project shard `~/apps/cheapllm`)
- 25+ commits with substrate-citation messages
- F-A SLICE_INTEGRITY oracle 18/20 = 90% pass (denominator integrity)
- F-J2 + Q2 + F-E3 + F-E4 measurement evidence
- 6/6 verifier hook unit tests pass

The honest scorecard at `results/scorecard_v1_final_2026-05-03.md` is
the canonical receipt-of-record at v1.0 ship time.
