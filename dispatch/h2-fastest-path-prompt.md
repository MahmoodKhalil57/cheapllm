# cheapllm H2 — fastest-path-to-targets memo (post-H1)

You are consulting on the **fastest path** for cheapllm to hit its
targets given everything measured in this session. Targets, in
priority order:

- **T1 (operator's literal ask):** make $200 ChatGPT Plus
  subscription unnecessary by matching/beating GPT-5.5 on
  Terminal-Bench (≥82.0% ± 2.2) on cheap OpenRouter bases + tools +
  on-disk knowledge + decode-time grammar, no frontier model in the
  runtime path, in the remaining ~17.5h of a 24h envelope, on a
  laptop with 4.7 GB free RAM and 708 GB free disk.
- **T2 (substrate-corrected tiers, SPEC.md):** MIN ≥55% / EXPECTED
  65-72% / IDEAL ≥79.8% on TB-50.

## Your deliverable

Write a substrate-grounded memo at the EXACT path:

```
/home/mk/apps/cheapllm/docs/h2-fastest-path-memo.md
```

Then report 1-2 short paragraphs of status. Do not paste the memo into
your final message.

## Required: substrate as TOOLS, not decoration

The falsification gate at
`/home/mk/apps/cheapllm/dispatch/h2-fastest-path-falsify.sh` will
check the memo for:

- ≥**6** distinct atom citations (atoms 0006–0015)
- ≥**6** distinct mizaj rule citations (M01–M13)
- ≥**3** burhan-shape claims with `falsified_when` lines
- ≥**1** daftar receipt id (form `note-XXXXXXXX`)
- ≥**100** lines total

If the gate fails, fix the memo and re-run. Don't claim success until
the gate exits 0.

## Required reading (do these BEFORE drafting)

Existing artifacts:
- `/home/mk/apps/cheapllm/SPEC.md` — 18-cell × 3-tier contract
- `/home/mk/apps/cheapllm/docs/v2-substrate-memo.md` — prior substrate consult (424 lines)
- `/home/mk/apps/cheapllm/PHASE_0_1.md` — Phase 0.1 HALT verdict
- `/home/mk/apps/cheapllm/PHASE_H0c.md` — H0c pre-registration
- `/home/mk/apps/cheapllm/results/tb/H0c.md` — H0c verdict + failure-mode analysis
- `/home/mk/apps/cheapllm/results/tb/H0b1.md` — TB-easy 100% baseline
- `/home/mk/apps/cheapllm/results/tb/H0b2.md` — proxy verification
- `/home/mk/apps/cheapllm/results/proxy_compat_scorecard_2026-05-02.md` — compat findings + reasoning trace exposure
- `/home/mk/apps/cheapllm/src/server.ts` — current proxy code (incl. H1 normalizer)

Substrate sources:
- `/home/mk/apps/mizaj/rules/01-..13-` (read at least 6)
- `/home/mk/apps/khazina/atoms/0006-..0015-` (read at least 6)
- `/home/mk/apps/burhan/README.md` (claim shape syntax)
- `bun /home/mk/apps/daftar/bin/daftar list --project=/home/mk/apps/cheapllm`
  to see all 10 prior daftar entries on the cheapllm shard
- `bun /home/mk/apps/daftar/bin/daftar query "<keywords>" --project=/home/mk/apps/iai`
  for prior-art on the same problem shape

## Latest findings (the substrate's evidence — must be load-bearing in your reasoning)

1. **Phase 0** (note-6909d844db): cheap bases hit 93% raw on easy
   hand-rolled probes; substrate prompt +6.7pp not enough to clear
   pre-registered +8pp threshold. RED.
2. **Phase 0.1** (note-e0fc94abbf): cheap bases hit 80% raw on harder
   hand-rolled probes; substrate prompt +0pp; substrate prompt HURT 2
   tasks (`NonExistentTimeError` import + `LOW_CONFIDENCE` premature
   emit). HALT. **Substrate-prompt-discipline demoted to liability.**
3. **H0b-1** (note-2e555f0f70): deepseek-v4-flash + terminus = 3/3 =
   100% on real TB-easy slice ($0.0097 total, 22m46s wall).
   **Cheap-tier 2026 bases ARE frontier-equivalent on TB-easy.**
4. **H0b-2** (note-0da8993ade): cheapllm proxy correct + inert
   through TB end-to-end (25 calls flowed, all 200).
5. **H0c** (note-ce3a408ef8): 8-task TB-medium/hard slice, initial
   2/8 = 25%; oracle revealed 2/8 unmeasurable on WSL2; effective
   2/6 = **33.3% → GO** per pre-registered falsifier.
6. **H1** (note-16a653bb55): response_format normalizer (~30 lines)
   closes `configure-git-webserver` failure → effective 50.0%.
7. **Compat scorecard** (note-1e25a81fcb): proxy MIN 3/3 + EXPECTED
   4/4 + 2 H1 tests = 9/9 PASS. **deepseek-v4-flash exposes
   `reasoning_details` in stream deltas — apophatic refusal #18 gets
   a free signal**. Strict mode is **provider-specific**, not
   model-specific.
8. **Atom 0015** confirmed THREE times: substrate-prompt-discipline
   does not transfer to TB-shape tasks regardless of slice.
9. **Cost is comically loose**: ~$0.08 spent of $2 budget. Wall-clock
   is binding, money is not.
10. **TB harness has bugs**: ~25% of any picked slice may be
    unmeasurable on WSL2 (gold-solution failures + parse_error mode).
    Adds oracle-pre-validation as a procedural step.
11. **Failure-mode mix is FAVORABLE**: 3 of 4 measurable H0c failures
    map cleanly to wrapper levers (response_format ✓, apophatic
    refusal candidate, parallel calls candidate). 1 (terminus crash
    post-response) is NOT wrapper-fixable.

## Required memo sections (markdown headings, in order)

### 1. Findings ledger (validate or refine)
For each of the 11 findings above, mark:
- **Stable** (load-bearing for next steps)
- **Refine** (what changes about the framing?)
- **Drop** (no longer applies)

For each Stable / Refine: cite the substrate atom or mizaj rule that
makes it load-bearing. For each Drop: state the falsifier-condition
that would re-instate it.

### 2. Re-prioritized 24h plan (post-H1, ~17.5h remaining)
The original 24h plan in SPEC.md front-loaded corpus ingestion
(hours 1-10). Latest findings show:
- Corpus thesis hasn't been tested (atom 0015 transfer warning applies)
- 3 of 4 H0c failure modes are wrapper-addressable WITHOUT corpora
- Wall-clock is the binding constraint, not money

Produce a **re-prioritized hour-by-hour plan** for the remaining
~17.5h. For each hour:
- deliverable (1 sentence)
- M01-shape falsifier (1 sentence)
- recoverable if it slips? (yes/no)
- which target tier this hour primarily contributes to (MIN / EXPECTED / IDEAL / T1)

Identify the new critical path. Justify any deviation from the
original SPEC §24h plan with substrate citations (atom 0011 smallest
distinguishing experiment, atom 0015 transfer-overstated, M07
stack-default-not-neutral, etc.).

### 3. Failure-mode → lever map (refined)
The 4 measurable H0c failure modes mapped to SPEC matrix levers
already (H0c.md). Refine: based on findings #2 (substrate prompt
liability) and #7 (reasoning trace exposed), are there levers we
should ADD or REMOVE from the matrix? What is the cheapest lever
per failure mode in implementation hours?

For each remaining failure mode (overconfidence, slow round-trip,
terminus crash), produce a burhan-shape claim:
```
claim LEVER_<mode>: WrapperFix = { mechanism, cost_hours, expected_lift_pp, ... } @>=0.X
falsified_when <observation that would invalidate the lever>
```

At least 3 of these claims must be in the memo (counts toward gate).

### 4. T1 vs EXPECTED tradeoff
Given remaining ~17.5h:
- Probability we reach EXPECTED (65-72%) — argue with cited evidence
- Probability we reach IDEAL/T1 (≥79.8%) — argue with cited evidence
- The decision: push for T1 vs ship at EXPECTED + extend deadline?

Apply M09 (`mizaj/rules/09-scope-consensus-to-consequence.md`):
high-consequence call requires 3 axes of agreement. State the 3
axes you check.

### 5. Re-pre-registered falsifiers for next 3-5 hours
Per M01 + atom 0011, BEFORE building anything in the next 3-5 hours,
pre-register:
- The cheapest probe that distinguishes "thesis works" from "thesis
  doesn't"
- The threshold for each (precise number, runtime-anchored shape)
- The action under each outcome

At least 1 of these should target a load-bearing assumption that
hasn't been tested yet (e.g., "does the cheap base actually fail
≥X% on a representative TB-50 slice?").

### 6. Architectural decisions the latest findings DEMAND
Anything in the original SPEC matrix that should:
- Move from EXPECTED → MIN (proven cheap)
- Move from MIN → EXPECTED (proven harder than expected)
- Move from any tier to NEVER (proven wrong)
- Be added that wasn't there

Justify each with substrate citations + measured evidence.

### 7. Daftar receipt
Append a daftar entry summarizing this consultation. Capture the id
and paste at the bottom.

```bash
bun /home/mk/apps/daftar/bin/daftar add note \
  --project=/home/mk/apps/cheapllm \
  --title="H2 fastest-path consultation memo" \
  --body="<2-3 sentence summary>"
```

## Discipline reminders

- Runtime-anchored values per atom 0008: cite line numbers + exact
  file paths, not "the rule about X."
- Per atom 0011: smallest distinguishing experiment first.
- Per atom 0015: every literature/intuition claim about transfer
  needs a transfer falsifier on this base+slice.
- Per M07: question every default. The original SPEC §24h plan IS a
  default. Re-derive from current evidence.
- No invented atoms or rules.

When done, run the falsification gate. If it fails, fix the memo and
re-run. Don't claim success until the gate exits 0.
