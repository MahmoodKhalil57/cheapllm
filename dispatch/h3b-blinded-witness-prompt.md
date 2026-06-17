# cheapllm H3B — BLINDED second-pass on the multi-axis fastest path

This is a **cross-witness honesty pass per atom 0010**
(`khazina/atoms/0010-blinded-independent-witness-pass.md`). A first
consultation (H3) just produced a memo recommending a per-axis
routed hybrid. To check whether that recommendation is
substrate-robust or shaped by the consulting agent's particular
priors, this consult is **BLINDED** — you must NOT read the prior
memos. Form your own judgment from the underlying evidence.

## BLINDED — do NOT open these files

- `/home/mk/apps/cheapllm/docs/h2-fastest-path-memo.md`
- `/home/mk/apps/cheapllm/docs/h3-multi-axis-memo.md`
- `/home/mk/apps/cheapllm/dispatch/h3-multi-axis-prompt.md`
- `/home/mk/apps/cheapllm/dispatch/h2-fastest-path-prompt.md`

These contain the prior consults' verdicts. Reading them defeats the
blinded-witness pattern. The orchestrator will compare your output
against them after the fact.

You MAY (and must) read the underlying evidence (artifacts + substrate),
listed below. Just not the prior consult memos.

## Your deliverable

Write a substrate-grounded memo at the EXACT path:

```
/home/mk/apps/cheapllm/docs/h3b-blinded-witness-memo.md
```

Then report 1–2 short paragraphs of status. Do not paste the memo
into your final agent message.

## Falsification gate

`/home/mk/apps/cheapllm/dispatch/h3b-blinded-witness-falsify.sh`
requires:

- ≥**6** distinct atom citations (atoms 0006–0015)
- ≥**6** distinct mizaj rule citations (M01–M13)
- ≥**4** burhan-shape claims with `falsified_when` lines
- ≥**1** daftar receipt id (form `note-XXXXXXXX`)
- ≥**100** lines total

Run the gate yourself after writing the memo. Don't claim success
until exit 0.

## Required reading — evidence and substrate (NOT prior memos)

Project artifacts you MUST read:

- `/home/mk/apps/cheapllm/SPEC.md` — 18-cell × 3-tier contract +
  Revisions (read all). Note SPEC has a Revision 2026-05-02c
  reflecting the H3 verdict; you can read SPEC but it will
  influence you. **You have to read it anyway since it's the
  contract — but treat the H3-revision sections as *something to
  challenge*, not as ground truth.** The substrate's strands
  (the underlying atoms/mizaj cited) ARE ground truth; the
  recommendations are not.
- `/home/mk/apps/cheapllm/results/tb/H0c.md` — 4 named failure modes
  on TB-medium/hard
- `/home/mk/apps/cheapllm/results/tb/H0b1.md` — TB-easy 100% raw
  baseline
- `/home/mk/apps/cheapllm/results/tb/h_plus_1_oracle_2026-05-02.json`
  — F-A SLICE_INTEGRITY pass (18/20 = 90%)
- `/home/mk/apps/cheapllm/results/proxy_compat_scorecard_2026-05-02.md`
  — compat findings + reasoning_details streaming-only fact
- `/home/mk/apps/cheapllm/src/server.ts` — current proxy: H1
  normalizer + L1 best-of-K fan-out (env `CHEAPLLM_DEFAULT_K` +
  `X-Cheapllm-K` header)

Substrate sources (READ — atoms cite exact files):

- `/home/mk/apps/mizaj/rules/01-..13-` (read at least 6)
- `/home/mk/apps/khazina/atoms/0006-..0015-` (read at least 6)
- `/home/mk/apps/burhan/README.md`
- `bun /home/mk/apps/daftar/bin/daftar list --project=/home/mk/apps/cheapllm`
  for the chronological evidence trail (you can read titles + bodies
  but **don't open `note-916e1a6ef3` (H3 memo) or `note-8230a37a42`
  (H2 memo) bodies** — they're the prior consult conclusions).

## Project state ledger (load-bearing for your reasoning)

1. **Target (operator's literal ask, expanded 2026-05-02):** beat
   GPT-5.5 on Terminal-Bench-50 simultaneously on FOUR axes — smarter
   (TB-50 ≥85%) AND cheaper (avg ≤0.20× = $0.017/task) AND faster
   (P50 ≤2 s) AND more context (≥2M tokens). "Beat everything since
   we have more flexibility." Multi-model routing within OpenRouter
   is permitted (was original constraint #3); occasional escalation
   to gpt-5-mini / gpt-5 / gpt-5.4 is acceptable.
2. **Budget:** ~$2 max, ~17h wall-clock remaining (24h envelope from
   2026-05-02 ~02:00 BST start).
3. **Hardware:** RTX 4070 mobile 8 GB VRAM (idle), 4.4–11 GB free
   RAM, 708 GB free disk.
4. **F-A SLICE_INTEGRITY result (note-2e544f3611):** oracle
   pre-validation on 20 TB-50-shape tasks returned 18/20 = 90%
   resolved. The 18-task subset is the honest TB-50 stand-in. Two
   unmeasurable on this WSL2 host: causal-inference-r,
   cprofiling-python.
5. **H0c failure-mode mix (results/tb/H0c.md):** 4 measurable
   failures of cheap base on TB-medium/hard:
   - 1 wall-clock timeout while reasoning correctly
   - 1 overconfidence without runtime grounding (claimed "test
     passed" but TB grader said no)
   - 1 slow LLM round-trip (3 episodes in 20 min)
   - 1 early agent crash (terminus tooling)
6. **H1 result (note-16a653bb55):** response_format normalizer
   (~30 lines) closed configure-git-webserver. Effective accuracy
   on H0c-measurable: 33% → 50%.
7. **L1 result (commit 60e6e90):** best-of-K=N fan-out shipped.
   Smoke 10/10. Default K=1; opt-in via env or header.
8. **F-D result (note-b26c8f5990):** reasoning_details only in
   streaming SSE deltas, NOT in non-streaming responses. 0/94 TB
   calls had it. The "free apophatic refusal signal" via
   reasoning-trace sniff is dead.
9. **Atom 0015 confirmed 4× this session** (Phase 0, Phase 0.1,
   H0b-1, F-D). Transfer-overstating is a documented project
   pattern.
10. **Cost on TB-easy (note-2e555f0f70):** deepseek-v4-flash raw
    via terminus = 100% on 3 cherry-picked easy tasks at
    $0.0033/task average.
11. **OpenRouter live pricing** (2026-05-02): deepseek-v4-flash
    $0.14/M in $0.28/M out; gpt-5-nano $0.05/$0.40; gpt-5-mini
    $0.25/$2.00; gpt-5 (full) $1.25/$10.00; GPT-5.5 $5/$30;
    gemini-2.5-flash-lite $0.10/$0.40 (1M ctx); gemini-2.5-pro
    pricing (look up via `bun /home/mk/apps/daftar/bin/daftar` or
    `curl https://openrouter.ai/api/v1/models | jq` if needed for
    accuracy on the context axis).

## Required memo sections (markdown headings, in order)

### 1. Independent multi-axis architecture proposal

For each of the 4 axes (smart, cheap, fast, more-context), propose
the cheapest mechanism per implementation hour that produces
measurable lift. Per M02
(`mizaj/rules/02-generate-before-select.md`) generate at least 3
candidates per axis before picking, listing them in a comparison
table with cost-hours / lift / atom-0015-transfer-risk.

Pick one architecture per axis. Write a burhan-shape claim per axis
(one of the four with explicit `falsified_when`):

```
claim BEAT_<axis>: AxisDominance = { ... } @>=0.X
falsified_when <observation that would invalidate the claim>
```

At least 4 such claims must appear in the memo (gate threshold).

### 2. Composition strategy

Are the 4 axes independent, or does dominating one trade off another?
Specifically: can you simultaneously hit cost (≤0.20×) AND smart
(≥85% TB) AND fast (P50 ≤2 s) on the SAME measurement run, or do
they pull in opposite directions? Per M09 high-consequence
(`mizaj/rules/09-scope-consensus-to-consequence.md`) what 3 axes
of independent confirmation would license shipping the headline?

### 3. Re-prioritized 24h plan (~17h remaining)

Hour-by-hour. Each hour: deliverable + M01 falsifier + axis tag +
recoverable? Identify the critical path. Justify deviations from
the original SPEC §24h plan with substrate cites (atom 0011 + M07
typically the relevant ones).

### 4. Pre-registered falsifiers for next 5 hours

Per atom 0011 + M01, BEFORE building anything in the next 5 hours
pre-register the cheapest probes that distinguish "the architecture
works" from "doesn't." Each falsifier needs: precise threshold,
runtime-anchored shape, action under each outcome, cheapest probe.

### 5. Atom 0015 corollary

Atom 0015 has fired 4× this session. With 4 axes there are 4 fresh
opportunities for it to fire. Identify which axis is MOST at risk
of transfer-overstating (spec-sheet capacity vs measured behavior).
Pre-register the cheapest discriminator for that axis.

### 6. Honest probability estimates

Calibrated priors per atom 0013
(`khazina/atoms/0013-calibration-discipline-as-credential-substitute.md`):

- P(beat GPT-5.5 on smart axis ≥85% TB-50) within 17h
- P(beat on cheap axis ≤0.20×) within 17h
- P(beat on fast axis P50 ≤2 s) within 17h
- P(beat on context axis ≥2M with measured retention) within 17h
- P(all 4 axes simultaneously, "beat everything")
- P(3 of 4 axes simultaneously)

State each estimate with a one-line rationale citing evidence.

### 7. Daftar receipt

```bash
bun /home/mk/apps/daftar/bin/daftar add note \
    --project=/home/mk/apps/cheapllm \
    --title="H3B blinded-witness multi-axis consult" \
    --body="<2-3 sentence summary>"
```

Capture the id, paste at memo end.

## Discipline reminders

- Runtime-anchored values (atom 0008): cite exact line numbers + paths.
- Per atom 0011: smallest distinguishing experiment first.
- Per atom 0015 (4× confirmations): every transfer claim needs a
  measurement falsifier on this base × this slice.
- Per atom 0010: you ARE the second witness. Your value is in
  forming an independent judgment. If you reach the same conclusion
  as the prior memo, that's signal. If you reach a different one,
  that's also signal — and the orchestrator will triage. Be honest
  either way.
- Per M07: question every default. The H3 SPEC revision is itself a
  default by now; treat it as a hypothesis.
- No invented atoms or rules.

When done, run the gate. Don't claim success until it exits 0.
