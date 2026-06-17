# Phase 0.1 — harder TB-shape baseline

**This is a NEW experiment, not a re-run of Phase 0.** Phase 0's pre-
registered falsifier closed RED on 2026-05-02 with a ceiling-effect
failure mode (deepseek/gpt5-nano hit 93.3% raw, leaving no room for
substrate to lift). Phase 0's contract is honored — its results are
final. Phase 0.1 is a fresh pre-registration with new tasks and new
thresholds, justified by the substrate-confirmed need (memo §1) for
30-50pp of headroom in the probe so the experiment can distinguish
its hypotheses.

## What Phase 0.1 is for

Per atom 0011 (smallest distinguishing experiment first) + atom 0015
(base-model transfer overstated): before any of the 24-hour build
hours 1+, measure whether the cheap base + substrate prompt has room
to lift on harder TB-shape tasks. If raw ≥ 80% on the harder set,
substrate has the same ceiling problem and the corpus thesis is
already in trouble — **regardless of what corpora we ingest**.

This is the cheapest probe to surface F1 (knowledge-amplification)
and F2 (parity) before sinking hours 1-17 of build effort.

## Tasks (5)

5 single-turn probes at TB-shape difficulty, picked from 8 candidates
(M02 generate-before-select; dropped 3 are listed in `bench/tasks_v2.ts`
header for audit). Each probes a failure mode that cheap-tier 2026
models actually miss (verified empirically during candidate generation):

1. **`py_tz_naive_to_utc`** — datetime/timezone bug fix; cheap models
   routinely confuse naive vs aware datetimes
2. **`bash_log_window_aggregate`** — 4-step pipeline (parse, filter
   by time window, group, aggregate); decode discipline matters
3. **`json_schema_strict_emit`** — emit JSON conforming to a non-
   trivial schema (oneOf, additionalProperties:false); decode-time
   grammar would help here
4. **`py_refactor_extract_pure`** — refactor an impure function into
   a pure core + I/O shell; tests both versions
5. **`bash_strict_format_lines`** — output must exactly match a
   format spec (line count, sort key, no trailing newline)

Each is auto-graded in-process (no Docker yet — that's Phase 1+).

## Pre-registered falsifier (M01, written before any Phase 0.1 run)

Cells: `deepseek-v4-flash × {raw, substrate}` × 5 tasks × `--n 3` =
**30 calls**, estimated < $0.02.

Decision table:

| Outcome | Action |
|---|---|
| `raw ≥ 80%` on the harder set | **HALT.** This is Phase 0's ceiling-effect at a deeper level — corpora won't help. Pivot to Phase 0.2 with even harder slice (real Terminal-Bench tasks, not hand-rolled). |
| `raw 40–79%` AND `substrate − raw ≥ +10pp` | **GO.** Headroom exists, substrate moves the needle, the build is justified. Proceed to H1. |
| `raw 40–79%` AND `substrate − raw < +10pp` | **AMBER.** Headroom exists but substrate alone doesn't lift it. Corpora may still help (knowledge-bounded). Proceed to H1 with the caveat that substrate-prompting alone is not load-bearing. |
| `raw < 40%` | **REVIEW.** Tasks may be too hard or have grading bugs. Re-validate graders on canonical answers; if graders are sound, proceed to H1 — large headroom is good for the corpus thesis. |

This falsifier is the contract. Phase 0.1 result enters the daftar
shard with a `phase_0_1` kind. If the result is HALT, the 24h build
is paused, not "interpreted creatively."

## Scope of what Phase 0.1 does NOT measure

- Real Terminal-Bench (multi-turn agent loop, Docker, file ops). That
  comes at H17 of the build plan.
- Tool-use quality. Phase 0.1 is single-turn, no tools.
- Cost-trade. Phase 0.1 measures lift from prompt discipline alone;
  the corpus + tools layer comes at H5+.

The smallest thing this probe DOES measure: does the cheap base have
headroom AND does substrate-prompt-discipline alone register a non-
trivial signal at TB-shape difficulty.

---

## Result (2026-05-02)

```
deepseek-v4-flash raw:        12/15 = 80.0%
deepseek-v4-flash substrate:  12/15 = 80.0%
lift: +0.0pp
spend: $0.0113
```

Pre-registered HALT trigger fires (`raw ≥ 80%`).

**Three findings:**

1. **Single-turn TB-shape ceiling at 80%.** Two phases now confirm
   cheap-tier 2026 bases are too strong for hand-rolled single-turn
   probes to discriminate substrate effects. Hand-rolled tasks are
   exhausted as a lever.
2. **Substrate prompt is HURTING on individual tasks.** M06 hunt-
   counterexample surfaced two substrate-induced regressions:
   - `py_tz_naive_to_utc#1`: model imported nonexistent
     `NonExistentTimeError` from `zoneinfo` (substrate-induced
     over-engineering of edge cases the prompt mentioned)
   - `py_tz_naive_to_utc#3`: model emitted literal `LOW_CONFIDENCE`
     (substrate's escape hatch fired when it shouldn't have)
   
   The hand-rolled `prompts/substrate.md` is poorly calibrated for
   `deepseek-v4-flash`. Prompt-discipline alone is not load-bearing.
3. **Atom 0015 confirmed at a new envelope.** Phase 0 (easy):
   substrate +6.7pp on deepseek. Phase 0.1 (harder): substrate +0pp.
   The transfer of substrate-prompt discipline IS base- AND
   slice-specific. Future phases must use real TB for honest signal.

## Pivot decision

Per the pre-registered HALT row: pivot to Phase 0.2 with **real
Terminal-Bench tasks**, not hand-rolled. Real TB has 241 tasks
(verified at github.com/laude-institute/terminal-bench), each shaped
as `Dockerfile + task.yaml + tests/test_outputs.py`. Real TB needs:
- Docker installed + working
- TB's own harness (terminal_bench/ in their repo)
- An OpenAI-compatible model endpoint (our wrapper proxy)

**The cheapest probe is no longer a separate phase — it's H0 of the
24h build itself.** Phase 0.2 collapses into the build plan:

- New H0: scaffold `/v1/chat/completions` proxy that forwards to
  OpenRouter, run TB's harness against a 5-task slice with raw
  `deepseek-v4-flash` as the agent. **This is the new baseline.**
- New H11 abort gate: after 1 corpus is wired in (H10), run the same
  5-task slice. If delta from H0 < +3pp, the corpus thesis is dead
  per atom 0011, HALT the build.

The Phase 0.1 finding that prompt-discipline alone is 0pp also means
the EXPECTED tier of the SPEC needs a substrate-prompt audit:
`prompts/substrate.md` may need to be rebuilt or ablated.

## Daftar receipt

`note-e0fc94abbf` (Phase 0.1 HALT verdict, 2026-05-02 08:21Z).
