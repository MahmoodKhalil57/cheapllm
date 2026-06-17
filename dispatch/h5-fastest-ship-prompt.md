# cheapllm H5 — fastest-ship consult given F-J2 failure-mode data

This is the **5th substrate consult** of this session. Tight scope —
3 specific architectural decisions surfaced by F-J2's partial data
(4/13 done, 1 PASS, 3 FAIL). Don't re-derive the project plan; H4
already did that. Decide on these 3 questions only.

## The 3 questions

### Q1 — Verifier hook for `is_task_complete: true` claims (atom 0008 enforcement)

`constraints-scheduling` failed with **FALSE STATEMENT**: agent ran 1
episode, declared `is_task_complete: true`, claimed wrote
`/app/meeting_scheduled.ics`, but the file didn't exist. Heredoc
failed silently. The wrapper had no atom 0008 enforcement at the
agent-to-task interface — claims of completion aren't verified
against runtime state.

**Fix:** add a wrapper-side hook that intercepts responses with
`is_task_complete: true`, runs a lightweight verification probe
(e.g., parse the response for file paths, verify they exist via a
shell command), and rejects/re-prompts if mismatch. ~50 lines.

Decision needed: **build the hook now and re-run F-J2 with it, or
ship at measured number without it?**

### Q2 — Reclassify FEAL cryptanalysis tasks (atom 0015 6th-firing)

`feal-differential-cryptanalysis` and `feal-linear-cryptanalysis`
both timed out at 20-min cap. Both ran 29-32 episodes with distinct
approaches (read source, write attack.py, brute-force seeds). Router
escalation IS engaging. **The tasks are genuinely cryptanalysis-hard**
within wall-clock budget — even gpt-5-mini can't crack a cipher in
30 turns of 5-min budget.

H4 classified these as LLM-bound. The new finding: there's a 3rd
category neither H4 nor H3 named — **combinatorial-search-bound**:
not docker/decode-bound (TASK-bound) and not slow-LLM-bound, but
algorithmically-hard-at-scale.

Decision needed: **keep FEAL in the 13-subset OR move them to a 7-task
combinatorial-bound subset (parallel to the 5 TASK-bound)?** If moved,
LLM-bound subset shrinks to 11.

### Q3 — Ship config given current data trajectory

F-J2 partial data: 1/4 = 25% accuracy, 51-64% router escalation rate
climbing, 4/13 done at 45-min wall mark, ETA ~70 min more.

If F-J2 final accuracy is:
- ≥ 60%: ship F2 framing as-planned (3 axes proven + smart axis on 13-subset)
- 30-59%: ship "honest 3-of-4 + smart axis missed by Xpp on this base × this slice"
- < 30%: ship "matches GPT-5.5 at fraction-of-cost on cheap+fast+context; smart axis below ceiling — calibrated abstain on Y%"

Decision needed: **wait for F-J2 to finish before scorecard, OR
generate a partial scorecard NOW from the 4-task data + ship the
"3 axes proven + smart axis pending" framing?**

## Your deliverable

Write a TIGHT memo at:

```
/home/mk/apps/cheapllm/docs/h5-fastest-ship-memo.md
```

Memo must answer Q1, Q2, Q3 with a substrate-grounded recommendation.
Aim for 150-300 lines (not 800 like H4 — focused). Use existing
prior memos as ground truth, don't re-derive.

## Falsification gate

`/home/mk/apps/cheapllm/dispatch/h5-fastest-ship-falsify.sh` requires:

- ≥**5** distinct atom citations (lower than H4 because tighter scope)
- ≥**5** distinct mizaj rule citations
- ≥**3** burhan-shape claims with `falsified_when` (one per Q1/Q2/Q3)
- ≥**1** daftar receipt id
- ≥**80** lines

Run yourself. Don't claim success until exit 0.

## Required reading (limited — focus on what's new)

- `/home/mk/apps/cheapllm/docs/h4-shipping-path-memo.md` — current plan
- F-J2 partial data:
  - `/tmp/tb-tasks/runs/2026-05-02__19-46-08/results.json` (or per-task)
  - constraints-scheduling: 1 episode, is_task_complete=true, file missing
  - FEAL tasks: 29-32 episodes, agent_timeout, router escalating actively
  - conda-env-conflict-resolution: PASS
- `/home/mk/apps/cheapllm/src/server.ts` — current ship config (K=1 + router default)

You may skim H2/H3/H3B but don't re-derive their conclusions.

## Project state ledger (load-bearing for your decisions)

1. **Spend:** $1.32 + ~$0.20 from F-J2 ≈ $1.52 of $10. Cost is fine.
2. **Wall-clock:** ~17.5h elapsed of 24h envelope. ~6.5h remaining.
3. **Cheap+fast+context axes:** PROVEN. Receipts archived.
4. **Smart axis:** F-J2 in flight, 4/13 = 25% so far.
5. **Atom 0015 firing count:** 5 (Phase 0, Phase 0.1, H0b-1 inverted, F-D, H4 meta-meta). Q2 may be #6.
6. **F-J2 ETA:** ~70 min more.
7. **Verifier hook (Q1) implementation cost estimate:** ~50 lines + 1 smoke test + restart proxy + re-run F-J2 = ~90 min total (build+test+sweep).

## Discipline reminders

- Per atom 0011: smallest distinguishing experiment per decision.
- Per atom 0015 (5× confirmed): don't add architecture without
  measurement that the addition closes a named failure.
- Per M01: state falsifier before claim.
- Per M02: generate at least 2 candidates per Q before selecting.
- Per M07: question every default. The "wait and see" default has
  to be re-derived against the "build verifier now" alternative.
- Per atom 0013: honest scorecard IS the product.

When done, run the gate, verify exit 0, append daftar receipt at
memo end. Report 1-2 paragraphs of status.
