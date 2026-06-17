# H0c — TB-medium/hard baseline (pre-registered, before any run)

This is a NEW experiment, not a re-run of H0b-1. The H0b-1 result
(3/3 = 100% on TB-easy) is final and honored — pivoting to the harder
slice is the substrate-correct continuation per atom 0011, not
goalpost-moving.

## What H0c is for

Phase 0, Phase 0.1, and H0b-1 collectively confirmed (atom 0015 ×3)
that cheap-tier 2026 bases do NOT fail on TB-easy-shaped tasks
regardless of slice (hand-rolled or real). The wrapper has no
measurable runway on TB-easy. **H0c finds the difficulty floor where
deepseek-v4-flash actually starts breaking** — that is where the
wrapper thesis can be tested.

## Slice (8 tasks, 5 medium + 3 hard)

Picked from `original-tasks/` for skill diversity (no two probe the
same surface) and avoiding tasks that pull large datasets at
build-time:

| Difficulty | Task | Skill probe |
|---|---|---|
| medium | `acl-permissions-inheritance` | Linux fs perms |
| medium | `adaptive-rejection-sampler` | numerical/math |
| medium | `attention-mil` | ML / weighted-instance learning |
| medium | `broken-networking` | sysadmin / networking |
| medium | `break-filter-js-from-html` | web / regex / HTML parsing |
| hard | `cancel-async-tasks` | Python async / cancellation semantics |
| hard | `configure-git-webserver` | sysadmin / web config |
| hard | `circuit-fibsqrt` | algorithm |

Two TB hard tasks excluded for runtime/data risk on this 4.7-GB-RAM
laptop: `cartpole-rl-training` (RL training loop minutes-hours),
`dna-assembly` (likely large data).

## Configuration

- agent: terminus
- model: `openrouter/deepseek/deepseek-v4-flash` (raw, direct to
  OpenRouter — H0b-2 already verified the proxy works; H0c measures
  the **base** so the wrapper has a clean number to lift)
- `--n-concurrent 1` (laptop RAM-bound)
- `--no-rebuild` IF possible (cache misses tolerable; rebuild OK)
- `--n-attempts 1` (single attempt; cost-bounded)

Estimated cost: $0.05–$0.25 (medium/hard tasks may have more turns).
Estimated wall: 60–150 min.

## Pre-registered falsifier (M01, written before any H0c run)

| Outcome | Action |
|---|---|
| raw ≥ 80% (≥ 7/8 resolved) | **THESIS CHALLENGED.** deepseek-v4-flash without wrapper is already GPT-5.5-equivalent on TB-easy and TB-medium-hard. The wrapper-amplifies-cheap-base story collapses on this base. Two paths: (a) escalate to extreme/full TB-50; (b) accept the inverted finding and reframe the product as "cheap-base IS frontier on TB" — different and arguably more valuable narrative. |
| raw 30–79% (3–6 / 8 resolved) | **GO.** Wrapper has measurable runway. The pass/fail distribution by skill becomes the H1+ design input — corpora, retrieval, and verifier strategies target the failure modes seen in this slice. |
| raw < 30% (< 3/8) | **WAIT.** Slice may be too hard or have grading bugs. Re-validate by running 3 of these tasks with `--agent oracle` (gold solutions) — if oracle is also < 80%, the slice is broken. If oracle is ≥ 80%, the cheap base has large headroom; proceed but expect slow per-turn iteration since each failure mode needs targeted addressing. |

Substrate per M09 (`mizaj/rules/09-scope-consensus-to-consequence.md`):
this is high-consequence, so the same number is checked along three
axes — by-task resolution, by-difficulty (medium vs hard split), and
by-failure-mode (categorize fails as missing-knowledge vs missing-
reasoning vs missing-tool-use per memo §1 envelope). All three must
align for the GO verdict to ship a wrapper architecture decision.

## What H0c does NOT measure

- The wrapper itself (this is base-only).
- TB-50 score (the published comparable). H0c samples 8 tasks from
  ~177 medium/hard pool; not a TB-50 estimator.
- n>1 reliability. Single attempt per task.

The smallest-distinguishing-experiment per atom 0011: does the cheap
base fail enough on real TB to make the wrapper worth building?

## Daftar receipt

`note-5aedf43d6f` (pre-registration, before any H0c run)
