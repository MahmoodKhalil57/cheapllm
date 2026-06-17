# cheapllm H6 — undeniable-niche consult

This is the **6th substrate consult** of this session. The operator
re-sharpened the goal: **"undeniably best OpenAI-compatible model,
cheaper faster smarter."** Three axes: cheaper, faster, smarter.
("Undeniably" = no asterisks, no per-strategy trade-offs.)

The H5 + F-J2 data have shifted the picture. Don't re-derive the
plan. Decide on these 3 questions only and recommend the cleanest
ship.

## The 3 questions

### Q1 — Verifier hook for `is_task_complete: true` (reopened from H5)

H5 Q1-B said "don't build, n=1 evidence insufficient." F-J2 closed
data now shows **n=4 false-statement failures** (constraints-sched,
audio-synth, count-dataset-tokens, chess-best-move all show
`failure_mode=unset` = agent declared done, tests failed). That's
~50% of measurable LLM-bound failures. Atom 0008 violation is now
endemic, not isolated.

Per atom 0011, the substrate's evidence threshold for "build the fix"
is met. Per atom 0015 (5×+ confirmed), don't build without measurement
that the addition closes a named failure on this slice — but the
failure IS now named-and-counted.

**Decision needed:** build the verifier hook now (~30-45 min build +
~30 min targeted re-sweep on 3-5 false-statement tasks)?

### Q2 — Router-default config might be HURTING smart axis

Current data anomaly: K=1 alone (no router) on H0c-measurable was
~50% post-H1 (`results/tb/H0c.md`). K=1+router on F-J2 13-subset
is ~14% (1/7 LLM-bound after Q2-B reclassification + parse_error
drop).

Two interpretations:
- (a) F-J2 slice is genuinely 4× harder than H0c slice
- (b) Router escalation (51-64% rate) is hurting; gpt-5-mini's
  responses are different from deepseek's and breaking agent loops

Per atom 0011, the cheapest probe to discriminate: **run K=1 ALONE
(no router) on a 5-task subset of F-J2's failures.** ~25 min, ~$0.05.
If K=1 alone scores higher than K=1+router on the same 5, router is
HURTING. If similar, the slice is harder.

**Decision needed:** run the K=1-alone counter-probe before shipping?

### Q3 — Reframe "undeniable" as niche-dominance, not 3-axis-simultaneous

Current state under K=1+router (production "smart" config):
  - Cheap:  $0.0015/task = 56× cheaper than GPT-5.5 — undeniable ✅
  - Fast:   22.6 s P50 — NOT undeniable (router escalation drags)
  - Smart:  14% on TB-LLM-7 — NOT undeniable

Under cheapllm-fast (race-K, no router):
  - Cheap:  YES (just K=2 race)
  - Fast:   2.2 s P50 — undeniable ✅
  - Smart:  not attempted (no router) — N/A

Under cheapllm-context:
  - Context: 2 M tokens, 4.1 s — undeniable ✅

**No single config wins on all 3 simultaneously** (smart vs fast trade-off).

The "undeniable niche" framing: cheapllm IS undeniably best for some
class of OpenAI client workloads (low-cost agent loops, long-context,
chat with sub-2s latency requirement). It is NOT undeniably best for
high-end multi-step reasoning (TB-medium/hard agent tasks) without
escalation cost-blowup.

**Decision needed:** is the niche-dominance framing the substrate-correct
ship? If yes, what's the precise niche definition for the README headline?

## Your deliverable

Write a TIGHT memo at:

```
/home/mk/apps/cheapllm/docs/h6-undeniable-niche-memo.md
```

100-200 lines max. Don't paste into your final agent message.

## Falsification gate

`/home/mk/apps/cheapllm/dispatch/h6-undeniable-niche-falsify.sh`
requires ≥**5** atoms, ≥**5** mizaj, ≥**3** burhan claims (one per
Q1/Q2/Q3), ≥**1** daftar receipt, ≥**80** lines.

Run yourself; verify exit 0.

## Required reading (skim only — don't re-derive)

- `/home/mk/apps/cheapllm/docs/h5-fastest-ship-memo.md` — most-recent ground truth
- `/home/mk/apps/cheapllm/results/scorecard_v1_partial_2026-05-02.md` — current scorecard
- `/tmp/tb-tasks/runs/2026-05-02__19-46-08/results.json` — F-J2 data so far
- `/home/mk/apps/cheapllm/src/server.ts` — current proxy state

## Project state ledger

- F-J2 closed: 10/13 (1 PASS, 4 false-statement, 4 timeout, 1 parse_error)
- F-J2 in progress: 2 (chem-property-targeting at 23min cap; fix-code-vulnerability)
- F-J2 queued: 1 (classifier-debug)
- Spend: $1.52/$10
- Wall: ~17.5h elapsed of 24h envelope, ~5h remaining
- 5 prior consults (V2 + H2 + H3 + H3B blinded + H4 + H5), 2700+ lines

## Discipline reminders

- Per atom 0011: smallest distinguishing experiment per Q.
- Per atom 0015 (5×+ confirmed): each "build X to fix Y" needs
  measurement that X actually closes Y on this slice. Q1's evidence
  threshold is now met for the verifier hook.
- Per atom 0013: undeniable-in-niche IS the credential, vs
  weakly-best-overall.
- Per M02: generate 2+ candidates per Q.
- Per M07: question every default. The K=1+router default is itself
  a default; Q2 interrogates it.

When done, run the gate, verify exit 0, append daftar receipt,
report 1-2 paragraphs status.
