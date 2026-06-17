# cheapllm v2 — SPEC

**Status:** contract. Pre-registered before build. Refinements after
release require a new dated section + falsifier; do not edit in place.

**Substrate justification:** every cell in the matrix below is anchored
to either a Mizaj rule or a Khazīna atom. Full justification lives in
[`docs/v2-substrate-memo.md`](docs/v2-substrate-memo.md). This SPEC is
the tight contractual surface; the memo is the receipt.

**Daftar receipt:** `note-a4f87e5045` (consultation memo) and
`note-6909d844db` (Phase 0 RED).

---

## The bar

cheapllm v2 makes the **$200/month ChatGPT Plus subscription
unnecessary.** A cheap OpenRouter base + internet tool use + on-disk
pre-computed knowledge + substrate discipline + decode-time grammar
match or beat GPT-5.5 on Terminal-Bench.

> **Conditional on:** the TB task slice is knowledge-bounded (cheap
> base needs missing facts / APIs / shell idioms it doesn't have), not
> reasoning-bounded (cheap base needs deeper compositional reasoning
> than its weights support). Per atom 0015 + memo §1, this envelope is
> load-bearing — outside it the thesis fails.

---

## Tier definitions (kill-criteria pre-registered, not negotiable)

| Tier | What it means | Kill-criterion (M01) |
|---|---|---|
| **MIN** | Below this, **we do not ship.** If 24h aren't enough to hit MIN, we extend the deadline rather than release a worse product. | Any single MIN cell fails its bound → halt release. |
| **EXPECTED** | Realistic v1.0 inside the 24h envelope. Best-honest case post-Phase-0. | <80% of EXPECTED cells pass → ship as v0.9 + document the gap; do not claim v1. |
| **IDEAL** | Design north star. Gaps from EXPECTED → IDEAL are the **post-v1 roadmap**, not v1 features. | No kill-criterion; tracked as `IDEAL_GAP.md` items. |

`MIN ⊆ EXPECTED ⊆ IDEAL`.

---

## Matrix (18 cells × 3 tiers)

Sourced from memo §2 and merged with the original 13-constraint list.

### Performance

| # | Constraint | MIN | EXPECTED | IDEAL | Substrate |
|---|---|---|---|---|---|
| 1 | TB-50 score | ≥ 55% | **65–72%** | ≥ **79.8%** (GPT-5.5 lower CI) | M01; atom 0015 |
| 2 | Knowledge-bounded slice score | ≥ 65% | ≥ 75% | ≥ 85% | memo §1 envelope |
| 3 | Tool-call schema validity | ≥ 90% | ≥ 99% | ≥ 99.5% | atom 0012 |
| 4 | Self-sufficient response (no harness re-prompt) | well-formed only | correction-rate ≤ 5% | ≤ 1% | atom 0009 |

### Cost & latency

| # | Constraint | MIN | EXPECTED | IDEAL | Substrate |
|---|---|---|---|---|---|
| 5 | Runtime cost / TB task | ≤ $0.05 | ≤ **$0.02** | ≤ $0.01 | atom 0015 cost-envelope |
| 6 | OpenRouter calls / request | P50 ≤ 4 | P50 ≤ **2**, P95 ≤ 4 | P50 = 1 | M02 generate-before-select |
| 7 | Latency p50 | ≤ 60 s | ≤ **30 s** | ≤ 15 s | M03 envelope |

### Hardware envelope (laptop)

| # | Constraint | MIN | EXPECTED | IDEAL | Substrate |
|---|---|---|---|---|---|
| 8 | RAM hot path | ≤ 2 GB | ≤ **1 GB** | ≤ 512 MB | M03; 4.7 GB free total |
| 9 | Disk indices | ≤ 500 GB | ≤ **350 GB** | ≤ 200 GB | M03; 708 GB free |
| 10 | Build envelope (wall) | ≤ 24 h | 18 h + 6 h slack | 12 h + 12 h slack | atom 0011 |

### Architecture & contract

| # | Constraint | MIN | EXPECTED | IDEAL | Substrate |
|---|---|---|---|---|---|
| 11 | OpenAI compat | drop-in `/v1/chat/completions` | + streaming + strict JSON-schema | + `/v1/responses`, `/v1/embeddings` | atom 0006 |
| 12 | Frontier model in runtime | **none** | **none** | **none** | hard contract |
| 13 | Frontier at build time | yes (skill cards) | yes (corpus filter) | yes (gold-set) | atom 0006 |
| 14 | Multi-model strategy | framework supports; default single | 1 strategy: `verify` (cheap → cheaper-checker), parallel | 4 strategies, per-request override | M02 |
| 15 | Context window | 1M (routed) | + auto-route by token-count | > 1M map-reduce | memo §3 |
| 16 | Sandboxing & egress allow-list | Docker + iptables → openrouter.ai+search-provider only | + bwrap subprocess sandbox + iai's freezability_smoke 3 frozen probes pass | + signed image + airgap demo | iai SHIPPING_NARRATIVE invariant; tool layer §4 burhan claims |
| 17 | Decode-time grammar | tool-call schemas only | + final-answer schema | + intermediate-step schema | atom 0012 |
| 18 | Apophatic refusal (atom 0013) | text marker only | structured `confidence_low` field | calibrated abstention rate | atom 0013 |
| 19 | Verifier in runtime | none (pass-through) | rerun-once + parse-check | best-of-K + cross-witness | atom 0009; atom 0010 |
| 20 | Internet tool surface | `web_fetch` only | + `web_search` | + `corpus_query` + `code_exec` | M02 |
| 21 | Tweakable knobs | skills/ filesystem only | 4 categories (skills/router/strategy/tools), hot-reload | full registry + bench-per-knob | M07 |
| 22 | Deepeval coverage | 1 metric (`TaskCompletionMetric`) | 5 metrics with pre-registered floors | full grid + 2 substrate-derived custom metrics | M01 |

---

## What is **never** in scope (any tier)

- **Not** an LLM provider — we never train, fine-tune, or distill.
- **Not** a stateful agent — no cross-session memory; every request is independent.
- **Not** a multi-protocol surface — only OpenAI-compat. No Anthropic
  `/v1/messages`, no Ollama, no proprietary shape.
- **Not** a billing/auth layer — pass-through to OpenRouter; user's OR
  key is the credential.
- **Not** a frontier model in disguise — `usage` always reports actual
  OpenRouter spend; trace mode shows every sub-call. No GPT-5.x in the
  runtime path, ever.

---

## Pre-registered falsifiers (M01, written before build)

Verbatim from memo §6. Cheapest probe stated for each.

### F1 — Knowledge-amplification

```
claim KNOWLEDGE_AMPLIFICATION: TB_lift_from_corpus = {
  base: deepseek-v4-flash raw,
  v2_score_TB50: base_score + delta,
  delta: >= +15pp,
  envelope: "knowledge-bounded TB tasks dominate the slice",
} @>=0.70
falsified_when delta < +5pp on TB-50 OR per-task error analysis (hour 19)
              shows >50% of v2 fails are reasoning-bounded not knowledge-bounded
cheapest_probe: hour 9 vs hour 11 single-corpus delta on TB-easy 5-task;
                if <+3pp, the +15pp on TB-50 is unreachable — thesis dead
                before hour 18.
```

### F2 — GPT-5.5 parity

```
claim PARITY_82PCT: cheapllm_v2_TB50_score >= 79.8 @>=0.50
falsified_when TB-50 sweep at hour 18 returns < 75% AND hour 21 retry < 78%
cheapest_probe: hour 9 TB-easy score; if <70% on the easy slice, 79.8% on
                TB-50 is structurally impossible (TB-50 includes harder slices,
                easy is a strict upper bound for our envelope).
```

Confidence is **@0.50, not @0.85**: per atom 0015 base-model transfer
is overstated by default; the iai precedent is 0/5 on TB-easy with
comparable substrate. Honest prior: more likely **65–72%** than ≥80%.

### F3 — Cost-trade

```
claim COST_TRADE: cheapllm_v2_runtime_cost_per_TB_task <= $0.02
                  AND cheapllm_v2 score gap to GPT-5.5 <= 5pp @>=0.65
falsified_when (per-task cost > $0.03) OR (gap to GPT-5.5 > 10pp)
cheapest_probe: hour 14 best-of-K=3 wiring measures cost-per-task on
                TB-easy; if K=3 already pushes cost over $0.02, the IDEAL
                cell #5 in the matrix is unreachable and verifier strategy
                must drop to K=1.
```

---

## 24-hour build plan (memo §5, condensed)

> **Revision 2026-05-02:** H0 baseline replaced after Phase 0.1 HALT.
> The original H0 ("baseline TB-easy 5-task probe with raw
> deepseek-v4-flash") was attempted with hand-rolled tasks in Phase
> 0.1 and hit a 80% ceiling — see PHASE_0_1.md for the verdict and
> daftar `note-e0fc94abbf`. New H0 below uses real TB tasks via
> Docker, not hand-rolled. The substrate-prompt-discipline signal is
> 0pp on harder probes, so H0+ should NOT depend on
> `prompts/substrate.md` carrying the lift; tools + corpora must.

Critical path: hours **4, 5, 7, 8, 18, 24**. Slack lives in 19–23.

```
H0    proxy stub /v1/chat/completions → OpenRouter; baseline TB-easy w/ deepseek-v4-flash raw
H1    SO XML download (async ~80 GB); sqlite manifest of TB-easy gold
H2    tantivy index harness (10k SO posts end-to-end)
H3    GitHub README ingest (BigQuery export start)
H4 ★  Linux man pages + Python stdlib indexed (small, dense leverage) — NOT recoverable
H5 ★  corpus_query MCP wired into proxy; first end-to-end "fetch + answer" — NOT recoverable
H6    decode-time JSON-schema grammar wired (atom 0012)
H7 ★  code_exec sandbox (firejail) + scratch-dir contract — security gate, NOT recoverable
H8 ★  web_fetch + web_search wired with allowlist — security gate, NOT recoverable
H9    TB-easy 5-task probe with full v2 stack
H10   SO ingest finishes, reindex, rerun
H11 ◆ TB-easy 2nd run; if delta < +3pp from H9 the corpus thesis is dead — STOP
H12   GitHub README ingest finishes, rerun
H13   TB-medium 10-task probe
H14   best-of-K=3 verifier wired (atom 0010)
H15   apophatic refusal: structured confidence_low field
H16   TB-medium 2nd run with verifier + apophatic
H17   TB-50 full sweep #1 (async, ~60 min)
H18 ★ TB-50 #1 results — falsifier F1/F2/F3 all gate here
H19   error-mode split: knowledge-bounded vs reasoning-bounded
H20   targeted corpus-gap fix (1 more corpus IF h19 says knowledge-bounded dominates)
H21   TB-50 sweep #2 with fix
H22   gpt-5-nano variant of full stack (M02 cross-vendor triangulation)
H23   calibration analysis (atom 0013): predicted vs actual confidence
H24 ★ shipping README with honest scorecard + calibration table — NOT recoverable
```

★ = critical-path, not recoverable. ◆ = smallest-distinguishing-experiment moment per atom 0011.

---

## On-disk knowledge inventory (memo §3)

| Corpus | Size (indexed) | Leverage on TB | Build h | Falsifier probe |
|---|---|---|---|---|
| Stack Overflow Q&A dump | ~80 GB | densest human-readable knowledge for shell/Python idiom misses | 4h | "git revert merge commit without losing changes" → answer must show `-m 1` |
| GitHub READMEs (top 100k) | ~120 GB | CLI flags, env vars, config-file shapes | 6h | "ripgrep --type-add" → must return `'web:*.{html,css,js}'` shape |
| Linux man pages + GNU info | ~12 GB | every TB shell task touches coreutils/awk/sed/find/jq | 1h | "find -printf" → must return `%T@` row |
| Python + Node stdlib + top-5k pkg docs | ~60 GB | stdlib hallucination is #1 cheap-base failure mode (Phase 0) | 3h | "asyncio.gather return_exceptions" → must show `bool kw, default False` |
| Terminal-Bench public trajectories | ~5 GB | in-domain corpus; per atom 0011 if retrieval over THIS doesn't help, broader retrieval collapses | 2h | "fix python type error in pandas merge" → must return TB cell w/ `pd.merge(..., how="left", on=col)` |
| **Total** | **~268 GB** | well under 500 GB MIN; ~80 GB headroom | **16h ingest, parallelized** | each probe runs at ingest gate |

---

## Tool surface (memo §4, condensed; full burhan claims in memo)

| Tool | MIN | EXPECTED | IDEAL | Constraint |
|---|---|---|---|---|
| `web_fetch` | required | + caching (1h TTL, lru 1 GB) | + signed-egress audit | https-only, max 2 MB, 10s timeout, no private IPs |
| `web_search` | optional | required (Brave or Kagi) | + provider triangulation | max 10 hits, 30 q/min |
| `corpus_query` | optional | required (BM25 + sparse over 5 corpora) | + cross-corpus rerank | mmap'd indices, no in-RAM load |
| `code_exec` | optional | required (firejail Python+bash) | + bwrap + ulimit + tmpfs scratch | no network egress in sandbox |
| `file_read` / `file_write` | required | required | required | per-task scratch dir; path-traversal blocked |

---

## Drop-in compatibility (common to all tiers + GPT-5.5 + GPT-5-nano)

These contracts are the surface every harness depends on; cheapllm-MIN must implement them identically:

1. `POST /v1/chat/completions` (request body: `model, messages[], temperature?, max_tokens?, tools?, tool_choice?, response_format?, stream?, stop?`)
2. SSE streaming with `[DONE]` terminator
3. Tool calling: `tools[]`, `tool_choice ∈ {auto,none,required,{type:"function",...}}`, response `tool_calls[]`
4. System prompts as `messages[0]`
5. Multi-turn: alternating `user`/`assistant`/`tool` accepted as-is
6. `usage.{prompt_tokens, completion_tokens, total_tokens}`
7. JSON mode + strict JSON-schema response_format
8. Stop sequences via `stop`
9. `finish_reason ∈ {stop, length, tool_calls, content_filter}`
10. Bearer-token auth via `Authorization`

**cheapllm extension headers** (non-breaking; clients ignore unknown):

- `X-Cheapllm-Strategy: <single|verify|chain|vote>`
- `X-Cheapllm-Budget-Calls: <int>`
- `X-Cheapllm-Trace: 1` (returns per-call trace in `usage.cheapllm_trace[]`)

---

## Decision rules baked in

1. **Tier downgrades, not feature deletes.** If verifier won't fit in 24h, ship the request path with `verify` disabled but framework in place — MIN-tier verifier with EXPECTED-tier framework. Never delete the strategy registry.
2. **Each MIN cell that fails forces release-deferral.** No exceptions.
3. **Each EXPECTED→MIN downgrade gets logged in `IDEAL_GAP.md`** with reason + smallest-distinguishing-experiment (atom 0011) needed to close it later.
4. **No tier-creep at runtime.** Request can't switch from MIN to IDEAL behavior just because it has time/budget — tier is set at deploy.
5. **Hour 11 is the abort gate.** If single-corpus retrieval delta on TB-easy < +3pp, the corpus thesis is structurally dead — abort the build, do not continue to hour 12+.

---

## Comparison table (with measured priors)

| | GPT-5.5 | GPT-5-nano | cheapllm-MIN | cheapllm-EXPECTED | cheapllm-IDEAL |
|---|---|---|---|---|---|
| **TB-50** | 82.0% ± 2.2 (published) | ~30–50% (forecast; measure h0) | → ≥ 55% | → **65–72%** | → ≥ **79.8%** |
| **$/task** | ~$0.085 | ~$0.001 | → ≤ $0.05 | → ≤ **$0.02** | → ≤ $0.01 |
| **vs GPT-5.5 cost** | 1.0× | 0.012× | → ≤ 0.6× | → ≤ **0.24×** | → ≤ 0.12× |
| **P50 latency** | 5–15 s | 0.3–1 s | → ≤ 60 s | → ≤ **30 s** | → ≤ 15 s |
| **Frontier model in runtime** | yes (is one) | no (cheap tier) | **no** | **no** | **no** |
| **OR calls / request** | n/a | 1 | P50 ≤ 4 | P50 ≤ **2** | P50 = 1 |
| **Tool-call schema validity** | ~95% | ~85% | ≥ 90% | ≥ **99%** | ≥ 99.5% |
| **Sandbox** | none (hosted) | none (hosted) | Docker + iptables | + bwrap | + signed image |
| **Knobs** | none | none | skills only | 4 categories hot-reload | full bench-per-knob registry |

---

## Revision 2026-05-02d — Budget reality + cross-witness divergences

Two corrections from operator + H3B blinded witness:

1. **Budget is $10, not $2.** Earlier memos (v2-substrate, h2, h3, h3b)
   referenced a `$2 envelope` because that was my misread of operator
   intent. Operator confirmed actual budget is **$10**; spend at this
   point is $0.844 (≈8.4% used). All subsequent probes operate within
   the corrected envelope. Cell-level cost-per-task targets unchanged
   (those are a different invariant — the per-task $ ceiling for the
   "much cheaper" claim against GPT-5.5 is still $0.017/task EXPECTED).

2. **Wall-clock is ~9h remaining, not ~17h** (per H3B verification).
   24h envelope from 2026-05-02 02:06 BST first commit; current
   ~17:18 BST → 15h elapsed → ~9h remaining. My earlier "17h
   remaining" claim was a system-time-habit memory violation
   (didn't re-anchor `date`).

Both corrections accepted; the project plan stays substrate-correct
under both. The cost headroom is generous; wall-clock is the binding
constraint.

---

## Revision 2026-05-02c — H3 multi-axis consultation (memo `docs/h3-multi-axis-memo.md`, daftar `note-916e1a6ef3`)

**Constraint relaxed by operator:** multi-model routing within
OpenRouter is permitted (operator's original constraint #3).
Cell #12 ("frontier in runtime: NONE/NONE/NONE") was an over-tightening
in earlier revisions; corrected here.

**New target shape:** multi-axis dominance over GPT-5.5 — beat on
smarter (TB-50 ≥85%) AND cheaper (avg ≤0.20× = $0.017/task) AND
faster (P50 ≤2 s) AND more context (≥2M tokens).

**M09 3-axis re-derivation under the relaxation** (memo §1):
escalation flips from "contract violation" to "graceful audited
degradation" iff (a) escalate_rate is bounded ex-ante, (b) every
escalated call is reported in `usage.cheapllm_trace[]`, (c) headline
cost includes escalations. P(modified-T1: 3-of-4 dominated + honest
smart) ≈ 0.65. P(full T1: smart axis ≥85% simultaneously) ≈ 0.20.

**Architectural changes locked by this revision:**

1. **Cell #12 (frontier in runtime) — REWRITTEN.**
   - MIN: default = cheap-tier; escalation permitted on L1 verifier
     disagreement; total avg cost ≤ 0.25× GPT-5.5
   - EXPECTED: + escalate_rate metric tracked, capped ≤ 20% turns;
     avg cost ≤ 0.15× GPT-5.5
   - IDEAL: + multi-tier router (deepseek → gpt-5-mini → gpt-5);
     escalate_rate ≤ 10%; avg cost ≤ 0.10× GPT-5.5

2. **NEW Cell #23 — escalation rate.** MIN ≤30% / EXPECTED ≤20% /
   IDEAL ≤10%. Pre-registered cap so the wrapper can't drift to
   "default to gpt-5 because reliable" (M07 stack-default trap).

3. **NEW Cell #24 — per-axis dominance.** A scorecard cell, not a
   target — 4 sub-rows (smart/cheap/fast/context), each with target +
   measured value + measurement timestamp. Per atom 0013, the
   honest scorecard IS the product.

4. **Cell #2 (knowledge-bounded MIN floor) — KEEP DEMOTED** per
   Revision 2026-05-02b; H3 reaffirms.

5. **Cell #18 (apophatic refusal) — STAYS at text-marker MIN** per
   Revision 2026-05-02b (F-D failure). H3 router self-grade
   replaces reasoning-sniff as the confidence signal.

6. **Cell #20 (corpus_query) — DEMOTED TO NEVER on this 17h budget.**
   Justification (memo §4): (a) routing fixes the *capability* gap
   corpora were meant to fill; per atom 0015 corpora are a
   *literature* claim untested on TB-50. (b) 7h ingest+wire vs 2h
   router buys nothing extra under the relaxed constraint.
   (c) M07 — original SPEC §24h corpus front-load was a default
   written before routing was on the table. Re-evaluable post-v1.

7. **Architecture is per-axis routed hybrid** (memo §3): serial
   escalation on smart/cheap (router-with-cap), parallel
   speculative-K on fast (C2: deepseek + flash-lite first-correct),
   token-count router on context (D3: <128k deepseek, 128k-1M
   gpt-5-mini-long, 1M–2M **`x-ai/grok-4-fast`** at $0.20/$0.50/M
   2M ctx **(corrected by H3B from gemini-2.5-pro which is only
   1.05M ctx; H3 was wrong)**, >2M map-reduce).
   **NOT** flat parallel ensemble (kills cost+context axes).
   **NOT** flat serial (kills fast tail).

**H+4 onwards plan** (canonical: memo §4):
```
H+4 (~2h)   re-run L1 K=3 + text-marker apophatic on F-A 18-task slice
H+5 (~1h)   F-E1 router dry-run with gpt-5-mini escalation
H+6 (~1h)   F-E3 latency instrumentation + 10-call C2 speculative-K probe
H+7 (~2h)   F-E4 5x5 NIAH on gemini-2.5-pro (most-at-risk axis)
H+8 (~1.5h) F-F composition test (all 4 axes simultaneously, F-A 6-task)
H+9 (~3h)   TB-50 sweep #1 on F-A 18-task with full stack
H+10 (~1h)  F-G escalation-rate cap probe on H+9 logs
H+11 (~2h)  TB-50 sweep #2 + calibration analysis
H+12 (~1h)  honest scorecard + IDEAL_GAP.md + README publish
H+13..H+17  slack
```

**Critical path:** H+4 → H+5 → H+8 → H+9 → H+12.

**Pre-registered falsifiers F-E1..F-G** (memo §5) gate every
architectural commitment. Cumulative cost <$1.00, fit H+5..H+10.

**Most-at-risk axis (atom 0015 corollary):** context. F-E4 NIAH at
1.5M is the gatekeeper. If <50% accuracy, axis demotes from
"dominance" to "parity at GPT-5.5 ceiling."

---

## Revision 2026-05-02b — H2 fastest-path consultation (memo `docs/h2-fastest-path-memo.md`, daftar `note-8230a37a42`)

The H2 consultation re-derived the 24h plan from current evidence
(H0c GO @ 33.3% → 50% post-H1, atom 0015 confirmed 3-then-4× including
F-D in this revision). Substrate verdict: **ship at EXPECTED 65–72%,
not T1**. M09 3-axis check converged across measurement (50% sits on
H0c-shape not TB-50), atom-0015 prior, and M08 cost-of-being-wrong.
P(IDEAL/T1 in 17.5h) ≈ 0.10–0.15.

**Architectural changes locked by this revision:**

1. **Cell #18 (apophatic refusal) — STAYS at text-marker MIN.** The
   memo proposed adding a "reasoning-trace sniff" sub-row at MIN
   based on compat-scorecard finding #6 (`reasoning_details` exposed
   in deepseek-v4-flash stream deltas). Pre-registered F-D probe
   (`note-b26c8f5990`) measured 0/94 TB calls have
   `reasoning_details` — TB's workflow is non-streaming, and
   non-streaming responses have `reasoning: null`. The "free" signal
   does NOT transfer to TB's workflow. **Atom 0015 confirmed for the
   4th time this session — even substrate findings about transfer
   can themselves over-state transfer.** EXPECTED-tier apophatic
   refusal now requires a separate-call mechanism (self-grade
   second LLM call, OR force-streaming proxy aggregation) — both
   non-zero cost.

2. **Cell #11 (response_format) — H1 normalizer is MIN-stable.**
   `note-16a653bb55` confirms 1/4 H0c failures closed, 9/9 smoke
   green. Lock at MIN.

3. **Cell #2 (knowledge-bounded slice score) — DEMOTE MIN floor**
   pending TB-50 oracle-validated denominator. Asserting "≥ 65% MIN
   on knowledge-bounded slice of TB-50" without an oracle-validated
   measurement is exactly atom 0015's transfer-overstating shape.

4. **ADD: Oracle pre-validation as H+1.** A TB-50 number whose
   denominator wasn't oracle-receipted counts `parse_error` and
   gold-broken tasks as model failures. Atom 0007 + atom 0009 make
   this load-bearing. Was H10.5 in `H0c.md`; now H+1.

5. **ADD: `(model, provider)` capability table** for matrix #21.
   Compat scorecard finding #3: strict mode is provider-specific.
   `src/caps.json` populated at startup from OpenRouter `/v1/models`.

6. **DEFER: original SPEC §24h H1–H4 corpus front-load.** Demote to
   *post-discriminator* (H+5/H+6 gate) per atom 0011 + M07. The
   original 16h ingest-first ordering was a default written before
   H0c failure-mode evidence. Now we know 3 of 4 H0c failures map
   to wrapper levers without any corpus.

**Revised hour-by-hour plan** (canonical reference: memo §2; this is
the one-line summary):

```
H+1 (60 min, $0.30) — oracle pre-validate 20 TB-50-shape tasks → SLICE_INTEGRITY gate (F-A)
H+2 (~2 h)         — L1: best-of-K=3 verifier in proxy (atom 0010)
H+3 (~1.5 h)       — L2: apophatic refusal — text-marker MIN since reasoning-sniff failed F-D
H+4 (~150 min)     — re-run H0c-measurable subset through L1+L2 → WRAPPER_ALONE_MIN gate (F-B)
H+5 (~4 h ingest, parallel) — Linux man + Python stdlib indices; TB-easy probe → CORPUS_DELTA gate (F-C)
H+6                — corpus pivot decision gate
H+7..H+11          — conditional corpus + targeted fix
H+12 (~60 min)     — TB-50 sweep #1 (PRIMARY T1 measurement)
H+13               — calibration analysis (atom 0013)
H+14 (~60 min)     — TB-50 sweep #2 + cross-vendor triangulation (M02)
H+15.5             — honest scorecard + IDEAL_GAP.md + README publish
Slack 16–17.5      — recovery buffer
```

**Pre-registered falsifiers F-A, F-B, F-C** (memo §5) gate
architectural commitments. F-D already ran (FAILED), action applied.

---

## Revision 2026-05-02 — Phase 0.1 substrate-prompt drop

Phase 0.1 (daftar `note-e0fc94abbf`) measured `prompts/substrate.md`
at **+0pp on harder hand-rolled TB-shape probes** AND surfaced two
substrate-induced regressions on tasks raw passes (over-engineering,
premature `LOW_CONFIDENCE` emit). The substrate prompt is therefore
a **measured liability, not asset**, on this base × slice envelope.

**MIN tier change:** ships with **NO substrate prompt**. The system-
message position is open for end-user system prompts pass-through
only. Substrate-discipline at MIN tier comes from decode-time grammar
(atom 0012, matrix #17) and tool sandboxing (#16), not prompt text.

**EXPECTED tier change:** may reintroduce a CALIBRATED substrate
prompt — but only after an ablation re-runs Phase 0.1 (or a real-TB
slice) and the prompt's measured lift is `≥ +5pp AND no regressed
tasks`. Until that gate passes, EXPECTED also ships without a
substrate prompt.

**IDEAL tier change:** unchanged — substrate prompt may be one of the
hot-reload knob categories (#21), but only entries that pass per-knob
benchmark gates ship.

This revision honors atom 0015 (transfer overstated) and M01
(falsifier-first): rather than rationalizing the +6.7pp Phase-0
signal as proof, the +0pp Phase-0.1 signal at higher difficulty
falsifies the substrate-amplification thesis on this lever and
demotes it. The 24h build no longer depends on `prompts/substrate.md`
carrying any of the EXPECTED tier's TB-50 score.

---

## Sign-off

This SPEC is in effect once committed to `master`. Refinements after
that require a new dated section (`## Revision YYYY-MM-DD`) plus a
falsifier explaining why the change is load-bearing. The original
matrix stays; nothing edits in place.
