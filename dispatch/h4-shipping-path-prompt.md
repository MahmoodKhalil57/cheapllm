# cheapllm H4 — shipping-path consult given F-H3 trend + K=1+K=2 failure

This is the **3rd substrate consult** in the cheapllm session. The
prior two (H3 + H3B blinded-witness) recommended per-axis routed
hybrid + ship-at-EXPECTED-with-honest-abstain. Implementing that
recommendation hit two practical walls measured this hour:

1. **K=2+router practically failed.** 60-min sweep on F-A 18 slice
   yielded 0/2 completions, 60% escalation rate, killed for speed.
2. **K=1 baseline now trending low.** Same slice, 0/4 in 41 min, 2
   confirmed unresolved on heavy tasks (`chem-rf` agent_timeout,
   `compile-compcert` unknown_agent_error). 14 tasks queued.

The substrate question this consult must answer: **what's the
substrate-correct fastest path to a SHIPPABLE smart-axis claim, given
the heavy-task wall-clock penalty, remaining ~7h budget, and the
cheap+fast+context axes already proven (3-of-4 axes done with
receipts)?**

## Your deliverable

Write a substrate-grounded memo at:

```
/home/mk/apps/cheapllm/docs/h4-shipping-path-memo.md
```

Then 1-2 paragraphs of status. Do not paste the memo into your
final agent message.

## Falsification gate

`/home/mk/apps/cheapllm/dispatch/h4-shipping-path-falsify.sh` requires:

- ≥**6** distinct atom citations
- ≥**6** distinct mizaj rule citations
- ≥**3** burhan-shape claims with `falsified_when`
- ≥**1** daftar receipt id
- ≥**100** lines

Run the gate yourself. Don't claim success until exit 0.

## Required reading

Project artifacts:

- `/home/mk/apps/cheapllm/SPEC.md` — 4 dated revisions
- `/home/mk/apps/cheapllm/README.md` — v1 ship draft (with TBD smart axis)
- `/home/mk/apps/cheapllm/docs/h2-fastest-path-memo.md`
- `/home/mk/apps/cheapllm/docs/h3-multi-axis-memo.md`
- `/home/mk/apps/cheapllm/docs/h3b-blinded-witness-memo.md`
- `/home/mk/apps/cheapllm/results/tb/H0c.md` — 4 named failure modes
- `/home/mk/apps/cheapllm/results/proxy_compat_scorecard_2026-05-02.md`
- `/home/mk/apps/cheapllm/results/scorecard_h0b1_baseline_evidence.md`
   — current 4/4 PASS on TB-easy preview
- `/home/mk/apps/cheapllm/src/server.ts` — current proxy with K=1+router,
  K=2+router, race-K, cheapllm alias all built
- `/home/mk/apps/cheapllm/bench/scorecard.ts` — multi-axis generator

Substrate sources:

- `/home/mk/apps/mizaj/rules/01-..13-` (read at least 6)
- `/home/mk/apps/khazina/atoms/0006-..0015-` (read at least 6)
- `/home/mk/apps/burhan/README.md`
- `bun /home/mk/apps/daftar/bin/daftar list --project=/home/mk/apps/cheapllm`
   for the 17 prior daftar receipts (titles only; don't open prior
   memo bodies)

## Project state ledger (load-bearing for your reasoning)

1. **F-A SLICE_INTEGRITY:** 18/20 = 90% (note-2e544f3611). 18-task
   subset is the honest TB-50 stand-in. 2 unmeasurable on WSL2
   (causal-inference-r, cprofiling-python).
2. **F-E3 latency profile** (free probe over historical proxy logs):
   K=1 P50 = 282ms-2.2s, K=2 = 4.5s, K=3 = 13.7s. Wait-all best-of-K
   kills the fast axis.
3. **F-E4 context PROVEN:** 2/2 PASS at 2M on grok-4-fast (4.1s+6.1s,
   $0.75 total). Context axis dominance locked in.
4. **F-D FAILED:** reasoning_details only in streaming SSE deltas;
   TB workflow is non-streaming → 0/94 calls have it. Apophatic
   refusal via free signal is dead.
5. **K=2+router F-H3 (killed):** 60% escalation rate, 0/2 in 60min,
   killed for speed (not budget — gpt-5-mini cost was $0.23).
6. **K=1 baseline F-H3 (in flight at memo-write time):** 0/4 in 41min,
   2 confirmed unresolved on heavy tasks. ETA ~3h more.
7. **Heavy tasks confirmed:** chem-rf, compile-compcert, bn-fit-modify,
   extract-moves-from-video, code-from-image — 20-30min each
   regardless of agent. These are TASK-bound (compile CompCert,
   train BN, decode video), not agent-bound.
8. **TB-easy + cheap-base raw (H0b-1):** 3/3 = 100% at $0.0032/task.
   Cheap+fast+context axes already meet GPT-5.5-dominance targets
   (results/scorecard_h0b1_baseline_evidence.md shows 4/4 PASS).
9. **Spend $1.32/$10** (13% used). Wall ~17h elapsed of 24h envelope.
10. **Atom 0015 confirmed 4× this session.** Transfer-overstating
    has fired on Phase 0, Phase 0.1, H0b-1 (in inverted sense), and
    F-D. Anchor every projection in measurement, not literature.

## Required memo sections (markdown, in order)

### 1. The shipping question, framed in substrate terms

The original H1-H4 question was "build a wrapper that beats GPT-5.5
on TB". Now that 3 of 4 axes are proven with receipts AND F-H3 K=1
trends toward low completion on heavy tasks, the substrate question
shifts: what claim shape (atom 0008) is honest given the current
evidence?

State the question with M01 + M04 (`mizaj/rules/04-separate-stated-from-revealed.md`)
discipline: the *stated* target was multi-axis dominance; the
*revealed* feasible claim is...?

### 2. Generate-3-strategies-before-selecting (M02) for the next 7h

Given the trends, generate at least 3 candidate paths to ship:

- **Path A: let F-H3 K=1 baseline finish, layer K=1+router, ship at measured.**
  ETA, expected smart-axis number, atom 0015 transfer risk?
- **Path B: kill F-H3, pivot to a SMALLER FASTER subset that excludes heavy tasks.**
  Atom 0011 reasoning. What's the new denominator? How does the
  TB-50 transfer claim survive?
- **Path C: ship 3-of-4 axes NOW with calibrated honest abstain on smart.**
  Per H3B M09 axis-3 deontic frame, what does the scorecard look
  like? What's the headline?

For each path, write a burhan-shape claim:

```
claim PATH_<X>: ShipFeasibility = { ETA_hours, expected_outcome, atom_0015_risk } @>=0.X
falsified_when <observation>
```

Pick the recommended path; justify with substrate cites.

### 3. Heavy-task envelope (atom 0015 5th-firing risk)

Five tasks in the F-A 18-slice take 20-30min wall regardless of
agent skill:
  - chem-rf, compile-compcert, bn-fit-modify, extract-moves-from-video, code-from-image

These are the CompCert build, BN structure search, video decoding,
image OCR. The agent's LLM speed doesn't matter — these are
disk/CPU-bound TASKS.

Per M03 envelope (`mizaj/rules/03-mark-assumption-envelope.md`):
the "TB-50 dominance" claim was made under an UNSTATED assumption
that all TB tasks are LLM-bound. Atom 0015 corollary: if some tasks
are TASK-bound, no amount of router/race/escalation can speed them
up. They're a fixed wall-clock tax.

How does the smart-axis claim survive that constraint? Or does it
need to be reframed?

### 4. What "ship" actually means now

Re-derive from current evidence what the v1 ship CAN claim
honestly. Three candidate framings:

- "cheapllm beats GPT-5.5 on 4 of 4 axes" — requires F-H3 ≥80%
- "cheapllm beats GPT-5.5 on 3 of 4 axes (smart axis at measured X%
  with calibrated abstain on Y%)" — H3B's recommendation
- "cheapllm matches GPT-5.5 at fraction-of-cost on TB-easy + 3 axes;
  smart axis on TB-50 not yet defended" — narrowest

Per atom 0013 (calibration as credential): which framing makes the
honest scorecard the product?

### 5. 7-hour plan

Hour-by-hour. Each hour: deliverable, M01 falsifier, axis it
contributes to, recoverable if slips? Identify the new critical path.
Note any deviation from the H3B memo §4 plan and justify it.

### 6. Pre-registered falsifiers for next 3 hours (F-J onwards)

Each: precise threshold, runtime-anchored shape, action under each
outcome.

### 7. Daftar receipt

```bash
bun /home/mk/apps/daftar/bin/daftar add note \
    --project=/home/mk/apps/cheapllm \
    --title="H4 shipping-path consult" \
    --body="<2-3 sentence summary>"
```

Capture id, paste at memo end.

## Discipline reminders

- Atom 0008: runtime-anchored cites (line numbers + exact paths).
- Atom 0011: smallest distinguishing experiment for each decision.
- Atom 0015 (4× confirmed): every transfer claim needs measurement
  on this base × this slice × this hardware.
- M07: question every default. The H3B "ship at EXPECTED" is now a
  default; re-derive given F-H3 K=1 trend.
- M02: generate 3 paths before selecting.
- M09: high-consequence call → 3 axes of independent confirmation.

When done, run the gate. Don't claim success until exit 0.
