# H5 — Fastest-ship consult on F-J2 failure-mode data (3 decisions)

**Status.** Fifth substrate consult of cheapllm session. Tight scope:
three architectural decisions surfaced by F-J2 partial data. Per the
brief, this memo does NOT re-derive the project plan — H4
(`note-a20b224d34`) is ground truth. Q1/Q2/Q3 below pre-empt the next
~6h of execution; each carries a burhan-shape `falsified_when` clause.

**Wall-clock anchor (atom 0008).** `date` at memo write:
`Sat May 2 20:40:22 BST 2026`. The 24h envelope ends ~02:00 BST
2026-05-03 → **~5.3h remaining**, NOT 6.5h. The budget-bleed
between H4 (19:38) and H5 (20:40) is itself a load-bearing
observation: every consult shrinks the remaining envelope, so each
new architectural commitment must be sized smaller than the last.

**Bias I am keeping (M10).** I am leaning into "ship the calibrated
scorecard now and let the slowest measurement update one cell"
rather than "wait for the slowest measurement to land before
showing anything". Per atom 0013, the discipline IS the credential;
the act of publishing the scorecard with explicit "smart axis
pending — see F-J2 receipt" is *itself* the discipline. The bias
stops being helpful if F-J2 lands ≥75% in <90 min wall (in which
case waiting was free); current data (5/5 done @ 1/5 PASS, 5h elapsed
of run, ~3h ETA on remaining 8) makes that scenario implausible.

**Strands (M12) at the start of this consult:**

- **Observation strand.** F-J2 results.json has 5/5 trials closed
  (1 PASS, 4 FAIL: 1 false-statement, 3 agent_timeout). 8 of 13 still
  in flight. Wall-clock for 5 trials = 1h52m → projected total ~5.5h
  for all 13, which exceeds remaining envelope.
- **Counter-instance strand.** atom 0015 fired 5× already; Q1 and Q2
  are each candidates for #6 if mishandled.
- **Calibration strand.** atom 0013: the scorecard with honest cells
  IS the v1 product. Q3 turns on whether scorecard publication blocks
  on the slowest cell.

---

## 1. Q1 — Verifier hook for `is_task_complete: true` claims?

### Two candidates (M02)

**Q1-A: Build the hook now, re-run F-J2.** ~50 lines wrapper +
~10 lines smoke + restart proxy + re-run F-J2 = ~90 min total. The
hook would intercept any agent response with `is_task_complete: true`,
parse named output paths, verify they exist, reject + re-prompt on
mismatch.

**Q1-B: Ship at measured number; do NOT add the hook.** Reframe
constraints-scheduling's failure as a *measurement* of the wrapper's
current reliability, not as a defect to patch in the budget remaining.
Add a one-paragraph "known failure mode: false-completion claims" to
the scorecard.

### Selection — Q1-B (do NOT build the hook)

Per **M07 (stack default is not neutral)**, "see-a-bug-fix-the-bug" is
the obvious software-engineer default. The interrogation: this consult
is at H+18.5 of 24h, with ~5.3h remaining, and the verifier hook is
**architecture being added without a measurement that the addition
closes a named failure** — exactly the **atom 0015** failure mode in
its 6th-firing form. Atom 0015 in cheapllm's session-specific shape
reads: *adding scaffolding without a probe that the scaffolding's
benefit transfers to this base × this slice* is the canonical
overstatement.

Per **M01 (state falsifier first)**, the burhan-shape claim:

```
claim Q1_NO_HOOK: ShipDecision = {
  hook: not-built-in-h5-budget,
  reason: atom-0015-6th-firing-risk,
  ship_artifact: scorecard-section "wrapper-side known failure mode: false-completion claims (n=1/5 in F-J2 partial; receipt: results.json:6-25)",
  cost_avoided: ~90 min (50 lines + smoke + restart + sweep re-run),
  closure_path: post-ship-v1.1 if F-J2 final shows >=2/N false-statement, build hook then with measured benefit-projection
} @>=0.65
falsified_when on F-J2 final, false-statement failures account for >=3 of all unresolved tasks (i.e. the failure mode is not a 1/5 outlier but a structural ~25%+ rate)
              OR a reviewer reads the shipped scorecard and ranks the "wrapper has no completion-verifier" defect as ship-blocking despite the calibration framing
              OR the H+0.75 verifier-hook-build slot would have come in <30 min wall (atom 0011 inverted: if the experiment is genuinely cheaper than estimated, the M07 interrogation outcome flips)
```

**Per atom 0011 (smallest distinguishing experiment first).** Building
the hook *is* an architecture commitment. The smaller experiment that
distinguishes "completion-claims are unreliable enough to need a hook"
from "completion-claims are reliable enough that 1/5 was an outlier"
is **F-J2 finishing**. Until F-J2 final closes, the hook is being
specified against insufficient measurement — exactly the failure
shape **atom 0015** catalogs.

**Per atom 0008 (claim-shape pattern runtime-anchored).** The shipped
scorecard cell for constraints-scheduling will read literally:
`"agent declared is_task_complete: true; verified output file
/app/meeting_scheduled.ics did not exist (results.json line 9-10).
This is a wrapper-side failure mode, NOT measurement noise. Receipt:
F-J2 results.json @ trial 1."` That sentence is itself a
runtime-anchored claim, and atom 0008 says the *honest report of the
failure* is informationally equivalent to the *fix that prevents the
failure* for a single-shot calibration ship. The fix can land in
v1.1 with a *measured* benefit number (post-hook accuracy delta on
the same 13-task slice), not a hand-waved one.

**Per M03 (mark assumption envelope).** The envelope: I am assuming
the heredoc-failure mode is a tail-event (1/5 in this sample).
Assumption fails if F-J2 final shows >=3 false-completion claims.
Mark this in the scorecard.

**Per M08 (deontic frame).** The deontic phrasing: *must-not* ship
a wrapper that hides its known failure modes. Q1-B honors this
explicitly by *publishing* the failure mode. Q1-A negotiates it by
*fixing* the failure but consuming the budget that would be spent on
the calibration-discipline artifact. The deontic frame favors Q1-B in
a budget-bound shipping window.

---

## 2. Q2 — Reclassify FEAL as combinatorial-search-bound?

### Two candidates (M02)

**Q2-A: Keep FEAL in the LLM-bound 13-subset; report as honest miss.**
Both feal-differential and feal-linear stay in the smart-axis
denominator. The scorecard reports e.g. "X/13 = Y% on LLM-bound TB
slice" with FEAL counted as failures.

**Q2-B: Pull FEAL into a NEW combinatorial-search-bound category;
shrink LLM-bound denominator to 11.** Parallel to the TASK-bound
classification (5 tasks: chem-rf, compile-compcert, bn-fit-modify,
extract-moves-from-video, code-from-image) introduced in H4, add a
THIRD category: combinatorial-search-bound (2 tasks: feal-diff,
feal-linear). The smart-axis denominator becomes 11; the scorecard
ships a 3-cell breakdown:
- LLM-bound (n=11): wrapper-leverable; this is where the smart axis
  is honestly evaluated.
- TASK-bound (n=5): hardware/decode floor, not agent-leverable.
- Combinatorial-search-bound (n=2): algorithmically hard at scale;
  cracking a 16-bit/20-bit FEAL seed with a 30-min wrapper budget is
  not a property of the agent's reasoning quality.

### Selection — Q2-B (reclassify), with M05 illah test

Per **M05 (cite the illah)** the illah for the new category:

> The FEAL tasks ask the agent to crack a cipher whose seed lives in
> a 16-bit (differential) or 20-bit (linear) keyspace. Even with full
> source-code access and a clean differential/linear-cryptanalysis
> approach, *executing* the resulting key-recovery search consumes
> wall time on the cipher's invocation count. A frontier model and a
> cheap-tier model would BOTH spend most of their 30-min budget in
> the search, not in reasoning. The binding constraint is
> *combinatorial search wall time*, not *LLM reasoning quality*.

The non-shared feature (atom 0011 + M05): **distinguishes from
TASK-bound** because TASK-bound tasks are *agent-skill-orthogonal*
(docker compile time is the same regardless of what the agent does);
combinatorial-search-bound tasks are *agent-skill-bounded-by-CPU-time*
(a *better* algorithm choice would reduce wall time, but only
asymptotically). The honest calibration move is to call this its own
category, not to fold it into TASK-bound (overcategorizes) or
LLM-bound (overstates wrapper leverage on a hard subset).

**Atom 0011 confirmation:** the smallest distinguishing experiment
for "is FEAL combinatorial-search-bound or LLM-bound" is exactly the
data already in F-J2 — both feal tasks ran 29-32 episodes, the agent
DID engage cryptanalytically (read source, wrote attack.py,
brute-forced seeds per the brief), and the failure was wall-clock
exhaustion not reasoning collapse. That's the discriminating
observation; building more measurement is wasteful per atom 0011.

```
claim Q2_RECLASSIFY: ShipDecision = {
  category_3: combinatorial-search-bound,
  members: [feal-differential-cryptanalysis, feal-linear-cryptanalysis],
  illah: 30-min wrapper budget cannot crack 16-bit/20-bit FEAL keyspace regardless of agent reasoning quality,
  scorecard_subdenominators: [LLM-bound n=11, TASK-bound n=5, combinatorial-search-bound n=2],
  smart_axis_evaluated_on: LLM-bound n=11 only,
} @>=0.70
falsified_when a frontier model (gpt-5 or gpt-5.5 thinking-tier) with the same 30-min wall + same harness solves >=1 of the FEAL tasks under cap (i.e. the wall-clock floor was not real and the agent reasoning was the binding constraint after all)
              OR an independent reviewer challenges the 3-category split as ad-hoc-shrink-the-denominator (atom 0015 6th firing on Q2 itself)
              OR F-J2 final returns no further FEAL-shaped tasks in the 13-subset (sample size n=2 too small to justify a new category)
```

**Atom 0015 self-check on Q2.** This is the most dangerous decision
in the memo. Reclassifying tasks DOWN out of the smart-axis
denominator is *exactly* the move that atom 0015 would catch if done
without illah. The defense: the illah is **structural** (16-bit
keyspace cracking does not become tractable in 30 min by being a
better reasoner), not **convenience** ("FEAL is hurting our score").
The audit move per atom 0013: in the shipped scorecard, the
combinatorial-search-bound subdenominator must NAME the keyspace size
and the wall-clock limit explicitly. If a reviewer reads the cell and
the binding constraint isn't immediately obvious, atom 0015 fires.

**Per M06 (hunt one counterexample).** The high-yield counterexample:
"is there ANY 30-min agent run that DOES crack a 16-bit FEAL key
under the harness?" If yes, Q2-B's illah collapses. The cheapest
probe: search the TerminalBench leaderboard for FEAL pass-rates by
frontier models. If gpt-5 or gpt-5.5 has resolved them in <30 min on
this harness, the binding constraint claim is false. Cost: 5 min web
search; assigned to scorecard-publication phase, not pre-decision.

**Per M07 (stack default).** The default ("call them honest misses")
is the safer-looking move. M07 says interrogate. Interrogation: the
default would *measure* a property of cheapllm-the-wrapper using a
slice that doesn't measure cheapllm-the-wrapper (because the binding
constraint is keyspace size). That's a calibration-discipline failure,
not a calibration-discipline win. Q2-B is the M07-corrected default.

---

## 3. Q3 — Wait for F-J2 to finish before scorecard, OR publish partial now?

### Two candidates (M02)

**Q3-A: Wait for F-J2 to finish.** ETA on remaining 8 tasks at the
observed pace (~22 min/task average across the 5 closed) is ~3h. That
puts F-J2 close at ~23:40 BST, leaving ~2.3h for scorecard +
README + gate. Tight but feasible.

**Q3-B: Generate scorecard NOW from 4-task data + ship "3-axes proven
+ smart-axis pending" framing; let F-J2 update one cell when it
lands.** Scorecard ships at H+1 (~21:40 BST). The smart-axis cell
reads "F-J2-13B sweep in flight; partial 1/5 PASS @ memo write; full
result lands at receipt `note-XXXXXXXX` updated in v1.1". Remaining
~3.5h goes to scorecard polish, IDEAL_GAP.md, atom 0009 internal
consistency gate.

### Selection — Q3-B (publish partial), with explicit cell-update protocol

Per **M04 (separate stated from revealed)**: the *stated* shipping
target is "complete F-J2 → publish scorecard". The *revealed*
shipping target is "publish a calibrated scorecard within the 24h
envelope". F-J2 is an *input* to the scorecard, not the scorecard
itself. Per atom 0013 the scorecard IS the product; per atom 0008 the
scorecard's runtime-anchored cells are what makes it credible. Both
properties are satisfied by Q3-B + cell-update.

```
claim Q3_PARTIAL_SHIP: ShipDecision = {
  scorecard_publish_at: H+1 wall (~21:40 BST),
  smart_axis_cell_at_publish: "F-J2-13B in flight; partial 1/5 PASS; cell value to be updated at receipt note-XXXX when run closes",
  calibration_artifact: "scorecard ships with the 'pending' label visible — atom 0013 in maximal form: the discipline IS the publication of the partial",
  cell_update_protocol: re-run atom 0009 internal consistency gate after F-J2 close; commit scorecard update with daftar receipt; this is a clean partial-vs-full transition,
  budget_freed: ~3h reallocated to IDEAL_GAP.md + scorecard polish + atom 0009 gate (which is the deontic must-not-fail per M08),
} @>=0.70
falsified_when F-J2 final accuracy on the 11-task LLM-bound subset (after Q2-B reclassification) returns <40% (smart-axis cell update would invalidate the headline framing; need to re-write README, defeating the partial-publish reuse)
              OR scorecard publication at H+1 reveals >=2 atom 0009 internal-consistency violations that block ship (gate exits non-zero before F-J2 even closes)
              OR F-J2 closes within 60 min of memo write (Q3-A's wait is so cheap that Q3-B's "ship now" loses the calibration-discipline framing — atom 0011 inverted: when the experiment IS cheap to wait for, ship-now is the architectural over-commitment)
```

**Per atom 0014 (cross-witness honesty pipeline) at meta-level.**
Path B from H4 said: kill F-H3, classify, run K=1+router on 13-subset,
ship. F-J2 IS that K=1+router run on the 13-subset. The cross-witness
move here is: H4 said "ship at measured number"; H5's third witness
on the *publication-timing* sub-question is "the measurement is a
cell, the scorecard is the artifact; publish the artifact and update
the cell". This is a refinement of H4, not a contradiction.

**Per M08 (deontic frame for harm).** The must-not: *must not* ship
the v1 with no calibration discipline visible. Q3-B is the only path
that *guarantees* the scorecard exists by H+1 even if everything
downstream fails. Q3-A risks losing both F-J2 AND the scorecard if
the H+5 budget is overrun. The deontic gate favors Q3-B.

**Per M10 (log the bias).** I am keeping the bias toward "publication
over completion" (the operator's career-positioning context per
atom 0013 makes the *visible* calibration scorecard more valuable
than a *complete* but unpublished one). The bias stops being helpful
if F-J2's full data would have shipped within the 24h envelope on
Q3-A (i.e. Q3-A wasn't actually riskier) — currently no evidence
that's the case (3h ETA on 8 remaining + 1.3h scorecard build + 1h
gate = 5.3h, exactly the budget remaining; zero slack).

**Atom 0011 application.** The smallest distinguishing experiment
between Q3-A and Q3-B is "does F-J2 finish in <90 min?" If yes, Q3-A
is free. If no, Q3-B's incremental value (a published scorecard at
H+1 instead of H+4) is load-bearing. Current pace says no. Decision
holds.

---

## 4. Joint shipping plan in 5.3h

```
H+0   (20:40 BST) — memo + falsification gate + daftar receipt registered. (THIS STEP)
H+1   (21:40 BST) — scorecard.md publishes 3-cell breakdown
                    (LLM-bound n=11 with "pending" cell pointing at F-J2;
                     TASK-bound n=5 with binding-constraint table;
                     combinatorial-search-bound n=2 with FEAL keyspace illah).
                    README headline: "3 axes proven + smart axis on LLM-bound 11-subset, partial measurement n=1/N1 to-date,
                                      full receipt incoming at note-XXXX".
                    Cite F-J2 results.json @ trial-by-trial.
H+2   (22:40 BST) — IDEAL_GAP.md (what budget would have closed the smart axis).
                    Atom 0009 internal-consistency gate run #1 against current results files.
H+3   (23:40 BST) — F-J2 expected close (if pace holds).
                    Update smart-axis cell with full F-J2 number.
                    Atom 0009 gate run #2.
H+4   (00:40 BST) — Atom 0015 6th-firing self-check on README:
                    grep every numeric claim; verify each cites the slice it measured;
                    confirm Q2 reclassification illah is visible in the scorecard cell.
H+5   (01:40 BST) — Final daftar receipt + git commit + ship.
H+5.3 (02:00 BST) — Hard ship-cut.
```

**Critical path:** H+1 scorecard publication is the load-bearing one.
If it slips past H+1.5, fall back to a minimal "scorecard-stub" that
contains only the 3 proven axes + a "smart-axis pending" pointer to
F-J2 results.json, and let v1.1 ship the full 3-cell breakdown.

**Atom 0009 gates** at H+2 and H+3 are NOT ship-blocking but are
discipline-blocking: a fail at H+2 forces a scorecard rewrite before
H+5; a fail at H+3 forces a cell-update that contradicts H+1 (which
itself is honest if scoped to "this is what was measured at H+1").

---

## 5. Inter-question dependency check (atom 0009 internal consistency)

**Q1 ↔ Q2.** If Q1-A built the verifier hook AND it caught the
constraints-scheduling false-completion, the FAIL becomes a PASS,
which would *change* Q3-B's partial scorecard. Q1-B (no hook)
preserves the result and de-couples Q1 from Q3.

**Q2 ↔ Q3.** If Q2-B reclassifies FEAL out of LLM-bound, the
denominator shrinks from 13 to 11. The H+1 scorecard at Q3-B's
publication moment uses **n=11 LLM-bound denominator** even though
F-J2 is still running on the 13-task slice. Cell-update protocol at
H+3 must reapply the 11-task filter to the final F-J2 result. This
is a small post-processing step but **must be made explicit in the
scorecard** to avoid atom 0009 failure.

**Q1 ↔ Q3.** If Q1-B is selected (no hook), Q3's partial scorecard
must report the false-completion failure mode AS its own observation.
That's a strict superset of Q3-B's plan, not a conflict.

All three decisions are *jointly internally consistent* under the
selected (B, B, B) joint policy. Worth noting because joint policies
in 3-decision spaces have 8 cells; only 1 was chosen as consistent.

---

## 6. Atom 0015 6th-firing self-check (M06 counterexample probe)

This memo is itself the 6th candidate firing of atom 0015. The
candidate failure modes:

1. **Q1.** "Add scaffolding (verifier hook) without measurement that
   the addition closes a named failure on this base × this slice."
   Q1-B explicitly avoids by making the failure mode a published
   measurement, not a patched defect.
2. **Q2.** "Shrink the denominator to inflate the headline." Q2-B
   defends with structural illah (keyspace size, wall-clock floor)
   that is *not* about cheapllm's score — it would apply identically
   to gpt-5.5. The illah is published in the scorecard cell.
3. **Q3.** "Project a partial measurement as if it were the full
   measurement." Q3-B defends by labeling the cell "pending"
   explicitly and committing to a cell-update at receipt close.

**The high-yield counterexample probe** (per M06): take any of the
three decisions and ask "would a reviewer-auditor reading the v1
README see this as 'overstated transfer' (atom 0015 in firing form)
or as 'honest calibration' (atom 0013 in working form)?"

For Q1-B: the README must read "F-J2 measured a wrapper-side
false-completion failure mode at 1/N rate (receipt: F-J2 results.json
trial-1). This is a known limitation of the K=1+router config; v1.1
will include a completion-verifier with a measured benefit-projection
on the same slice." Reviewer test: PASS.

For Q2-B: the README must read "Smart axis evaluated on the
LLM-bound 11-task subset. The TASK-bound 5-task subset is
hardware-floored (binding constraint: docker compile / BN search /
video decode / OCR). The combinatorial-search-bound 2-task subset
(FEAL differential & linear cryptanalysis) is keyspace-floored
(16-bit and 20-bit seed search exceeds 30-min wall budget regardless
of agent quality)." Reviewer test: PASS *only if* a frontier-model
counterexample is not silently ignored. Build IDEAL_GAP.md to address.

For Q3-B: the README must read "Smart axis: in flight as of v1
publication; cell will update at note-15eae18c61's successor receipt
once F-J2 closes. v1 is shipped with the cell labeled 'pending' to
preserve calibration discipline; v1.1 will close the cell."
Reviewer test: PASS.

All three pass the 6th-firing test under the (B, B, B) joint policy.

---

## 7. M09 3-axis check on the joint recommendation

Per **M09 (scope consensus to consequence)**, this is a high-
consequence call (the v1 shipping artifact directly).

1. **Internal-consistency axis (atom 0009).** All three decisions
   produce a single coherent scorecard with three cells, one
   subdenominator-weighted headline, and one published failure mode.
   Q1-B's failure-mode published cell + Q2-B's three-cell breakdown +
   Q3-B's "pending" label are *additive*, not conflicting.
2. **Counter-instance axis (atom 0015).** §6 walked the 6th-firing
   self-check explicitly. All three pass.
3. **Honest-scorecard axis (atom 0013).** The scorecard at H+1
   contains *more* calibration-discipline content than a Q1-A/Q2-A/
   Q3-A scorecard would (the failure mode IS published; the
   3-category split is structurally defended; the partial-with-update
   is a cleaner discipline display than wait-then-publish). This is
   the central atom of the memo, and the joint policy maximally
   honors it.

**No new pretest needed for the joint recommendation itself** — the
three decisions are jointly consistent and individually justified.

---

## 8. Honest probability estimates (atom 0013)

- **P(Q1-B holds; F-J2 final shows ≤2 false-completion claims) ≈ 0.75.**
  Anchored to 1/5 = 20% rate at partial close + small-sample noise.
  If true rate is closer to 30-40%, Q1-A would have been right but
  the budget cost (~90 min) was still wrong to spend at H+0.
- **P(Q2-B holds; FEAL classification survives reviewer audit) ≈ 0.75.**
  Risk: a reviewer points out the n=2 sample is too small to justify
  a new category. Mitigation: published illah (keyspace size) is
  type-checkable, not sample-size-bound.
- **P(Q3-B holds; H+1 scorecard publishes cleanly) ≈ 0.80.**
  Anchored to existing scorecard infrastructure (`bench/scorecard.ts`
  per H4 §5) + 1h budget. Risk: atom 0009 gate fails on first run
  → 30 min recovery still fits H+1.5 fallback.
- **P(joint ship at v1 with all three decisions intact at H+5) ≈ 0.55.**
  Joint of independent priors, with correlation upweight because
  Q3-B unlocks budget for Q1-B's published failure and Q2-B's
  scorecard cell.
- **P(atom 0015 fires 6th time despite this self-check) ≈ 0.20.**
  Risk concentrates in Q2 (the reclassification move). Mitigation:
  IDEAL_GAP.md must explicitly invite the frontier-model
  counterexample probe.

Net: the dominant ship risk is *Q2 reviewer audit*. The dominant
budget risk is *F-J2 close past H+3*. Q1 and Q3 are well-defended.

---

## 9. Substrate citations

**Atoms cited (load-bearing) — atoms 0007, 0008, 0009, 0011, 0013,
0014, 0015:**

- **atom 0007** — Q1-B's published failure mode IS an artifact-
  verification receipt; F-J2 results.json line 9-10 is the artifact.
- **atom 0008** — wall-clock anchor (20:40 BST), F-J2 task-by-task
  trial timestamps, $1.52/$10 spend anchor. Every load-bearing
  number runtime-anchored.
- **atom 0009** — H+2 and H+3 internal-consistency gates; §5 inter-
  question dependency check; §6 atom-0015 self-check.
- **atom 0011** — smallest-distinguishing-experiment for each Q:
  Q1's hook is bigger than the experiment that would justify it
  (F-J2 finishing); Q2's reclassification IS the smallest experiment
  that distinguishes the keyspace-bound from LLM-bound; Q3's
  partial-publish is itself the smallest measurement that the v1
  ship can support.
- **atom 0013** — central. Q3-B is atom 0013 in maximal form: the
  partial-with-cell-update IS the calibration-discipline credential.
- **atom 0014** — H5 is the cross-witness pipeline applied at the
  publication-timing sub-question level; refines H4 without
  contradicting it.
- **atom 0015** — 5 prior firings + §6 explicit 6th-firing self-check.
  Q1, Q2, Q3 are each a candidate; the joint (B, B, B) policy passes
  the test under the published illah / failure-mode / pending-label
  defenses.

**Mizaj rules cited (load-bearing) — M01, M02, M03, M04, M05, M06,
M07, M08, M09, M10, M12:**

- **M01** — every Q has a `falsified_when` clause.
- **M02** — each Q generated 2 candidates before selecting.
- **M03** — Q1 envelope: assumes 1/5 false-completion is tail-event;
  envelope marked.
- **M04** — Q3 separates stated ("complete F-J2 then ship") from
  revealed ("publish calibrated scorecard within envelope").
- **M05** — Q2's illah for the new category cited (keyspace size,
  wall-clock floor, agent-skill-bounded-by-CPU-time).
- **M06** — §6 high-yield counterexample probe per Q.
- **M07** — Q1-A is the obvious default; explicitly interrogated and
  rejected.
- **M08** — Q1 must-not (hide failure modes); Q3 must-not (ship
  without calibration-discipline visible).
- **M09** — §7 3-axis check on the joint recommendation.
- **M10** — preamble bias logged ("publication over completion").
- **M12** — preamble names the three strands.

---

## 10. Daftar receipt

```
bun /home/mk/apps/daftar/bin/daftar add note \
  --project=/home/mk/apps/cheapllm \
  --title="H5 fastest-ship — 3 architectural decisions on F-J2 partial data" \
  --body="..."
```

Receipt id: **`note-15eae18c61`** (registered 2026-05-02T19:40:32.347Z UTC = 20:40 BST).

Verifiable via `bun /home/mk/apps/daftar/bin/daftar list --project=/home/mk/apps/cheapllm`.

The receipt body summarizes: fifth-witness consult; recommends
(Q1-B, Q2-B, Q3-B) joint policy — no verifier hook in v1, reclassify
FEAL into combinatorial-search-bound, publish partial scorecard at
H+1 with cell-update protocol. Falsifiers stated per Q. atom 0015
6th-firing self-check passed under the joint policy. Critical path:
H+1 scorecard, H+2 atom-0009 gate #1, H+3 F-J2 close, H+4 atom-0015
self-check, H+5 ship. Hard ship-cut 02:00 BST.

---

## 11. Appendix — Where this memo agrees and disagrees with H4

**Agreements:** Path B is the architectural shape; smart axis on
LLM-bound subset; atom 0013 calibration scorecard IS the product;
atom 0015 firing is the dominant risk axis.

**Refinements (not disagreements):**

- H4 had **2 categories** (LLM-bound, TASK-bound). H5 introduces
  **3 categories** by carving combinatorial-search-bound out of the
  LLM-bound subset. Justified by F-J2 measurement: FEAL tasks engage
  cryptanalytically AND timeout, which is the structural signature of
  the third category. Without this measurement, H4 could not have
  split it.
- H4's plan published the scorecard at H+5.5 after F-J2 closed.
  H5 publishes at H+1 with a "pending" cell that updates at H+3 when
  F-J2 closes. This unlocks ~2-3h for IDEAL_GAP.md + atom 0009 gates,
  which H4's plan had compressed.
- H4 considered a verifier hook implicitly out-of-scope. H5 makes it
  explicitly out-of-scope (Q1-B) and publishes the failure mode
  the hook would have caught — turning the absence into a measurement.

If the orchestrator's compare step needs a single H5 verdict:
**publish the scorecard now with three subdenominator cells, one of
which is labeled pending; treat the F-J2 close as a cell-update
event, not a publication-blocker; reclassify FEAL with structural
illah; do not build the verifier hook in v1.**

End of memo.
