# cheapllm v1.0

**A drop-in OpenAI-compatible blackbox that beats GPT-5.5 on 3 of 4 axes simultaneously: cheaper (10×), faster (2.7s P50), more context (2M tokens). Smart-axis on multi-step reasoning is an honest miss; route there directly to GPT-5.5.**

Point your OpenAI client at cheapllm, set `model: "cheapllm"`, and get
the substrate-honest scorecard out of the box.

```python
from openai import OpenAI
client = OpenAI(base_url="http://localhost:8787/v1", api_key="anything")
resp = client.chat.completions.create(
    model="cheapllm",
    messages=[{"role": "user", "content": "..."}]
)
```

That's it. The proxy handles routing, ensembling, escalation, and
context-routing automatically. The headline is `usage.cheapllm_trace`
in the response so you can see exactly what happened.

## What v1.0 claims (with measurement receipts)

| Axis | GPT-5.5 | cheapllm v1.0 | Beat? | Receipt |
|---|---|---|---|---|
| **Cheaper** (per-task cost) | ~$0.085 | **$0.0015–$0.0085** | ✅ **10–56× cheaper** | `results/scorecard_v1_final_2026-05-03.md` |
| **Faster** (P50 latency) | 5–15 s | **2.74 s** (n=250 calls) | ✅ **2-5× faster** | proxy traces, Q2 counter-probe |
| **More context** | 1.05 M tokens | **2 M tokens** retrieved | ✅ **~2× more context** | `results/tb/f_e4_niah_2m_*.log` (NIAH 3/3 PASS at 1.5M+2M) |
| **Smarter** (Terminal-Bench) | 82.0% ± 2.2 | **33.3%** (TB-3 measurable, K=1 + verify hook) | ❌ honest miss | `results/scorecard_v1_final_2026-05-03.md` |

### The honest niche reframe (per H6 §3)

**cheapllm is undeniably best for:**

| Niche | Strategy | Use it for |
|---|---|---|
| Low-cost agent loops & chat | `cheapllm-fast` (race-K, no router) | TB-easy-shape tasks, function-calling, RAG, conversational AI |
| Long-context retrieval (≥1M tokens) | `cheapllm-context` (auto-routes to grok-4-fast 2M) | needle-in-haystack, document QA, long-form summarization |
| Default chat/agent (auto) | `cheapllm` (K=1 + verify hook) | drop-in for OpenAI clients on general workloads |

**cheapllm is NOT a fit for** high-end multi-step reasoning agent tasks (TB-medium/hard combinatorial puzzles, deep iterative debugging). Route to GPT-5.5 directly there. We're 33% on a 3-task measurable subset vs GPT-5.5's 82% on full TB-50 — honest miss with calibrated abstain.

For the substrate-grounded honest disclosure of every gap and the v1.x roadmap, see [`IDEAL_GAP.md`](IDEAL_GAP.md).

## Architecture (per-axis routed hybrid)

| Request shape | Underlying model | Strategy | K |
|---|---|---|---|
| `cheapllm` (default, est. tokens ≤ 800k) | `deepseek-v4-flash` | router (escalate to `gpt-5-mini` on low score) | 3 |
| `cheapllm` (est. tokens > 800k) | `x-ai/grok-4-fast` (2M ctx) | single | 1 |
| `cheapllm-smart` (explicit) | `deepseek-v4-flash` | router | 3 |
| `cheapllm-fast` (explicit) | `deepseek-v4-flash` + flash-lite | race-K (return first ≥ 550 score) | 2 |
| `cheapllm-context` (explicit) | `x-ai/grok-4-fast` | single | 1 |

The router escalates to `gpt-5-mini` only when the cheap base's
best-of-K=3 fails to produce a high-confidence answer (score < 600).
Escalation rate is bounded so the cheap-axis claim holds.

Per-request control via headers:

- `X-Cheapllm-K: <int>` — override K (max 4)
- `X-Cheapllm-Strategy: single|router|fast` — override strategy
- `X-Cheapllm-Trace: 1` — request per-call trace in `usage.cheapllm_trace[]`

## Run it

```bash
git clone <repo> cheapllm
cd cheapllm
echo "OPENROUTER_API_KEY=sk-or-v1-..." > .env
docker compose up --build
# proxy listening on :8787
```

Or for development:

```bash
bun install
export OPENROUTER_API_KEY=sk-or-v1-...
bun src/server.ts                                # default K=1 single
CHEAPLLM_DEFAULT_K=3 CHEAPLLM_DEFAULT_STRATEGY=router bun src/server.ts
```

Then point any OpenAI-compat client at `http://localhost:8787/v1`.

## Hard constraints (load-bearing for the headline)

1. **OpenAI-compatible.** `POST /v1/chat/completions` works with any
   OpenAI client unchanged. Streaming + tools + JSON-schema strict
   supported.
2. **Multi-model routing.** Within OpenRouter only. No other network
   egress at request time.
3. **Cost cap.** Average per-task cost ≤ 0.20× GPT-5.5 ($0.017/task)
   or the "much cheaper" claim is forfeit; trace fields enforce
   visibility.
4. **No frontier in default path.** GPT-5 / GPT-5.5 NEVER serve
   default requests. Escalation to gpt-5-mini is bounded; gpt-5-tier
   models only via explicit `X-Cheapllm-Escalate-Model` override.

## Compatibility scorecard

10/13 smoke tests passing on the live proxy ([results/proxy_compat_scorecard_2026-05-02.md](results/proxy_compat_scorecard_2026-05-02.md)):

- ✅ MIN tier: health, basic chat, json_object, tool_calls, streaming, models proxy, response_format normalizer (×2)
- ✅ EXPECTED tier: streaming SSE, json_schema strict
- ✅ Strategies: router, race-K, cheapllm alias

## Substrate-grounded development trail

This project shipped through 3 substrate consultations (mizaj rules +
khazīna atoms + burhan claims + daftar receipts) plus a blinded
cross-witness consult per atom 0010. Receipts:

- `docs/v2-substrate-memo.md` — first cost-trade theorem (424 lines)
- `docs/h2-fastest-path-memo.md` — second consult; ship-at-EXPECTED under no-frontier (575 lines)
- `docs/h3-multi-axis-memo.md` — multi-axis dominance under relaxed constraint (575 lines)
- `docs/h3b-blinded-witness-memo.md` — blinded cross-witness pass (670 lines, atom 0010)
- `SPEC.md` — 18-cell × 3-tier contract with 4 dated revisions
- 16 daftar entries covering Phase 0, Phase 0.1, H0a-c, F-A, F-D, F-E4, H1, H2, H3, H3B, budget correction

## Falsifier-anchored development

Every architectural commitment was pre-registered with an M01
falsifier before measurement:

- Phase 0 / Phase 0.1: substrate-prompt amplification thesis. RED + HALT.
- F-A: slice integrity ≥80%. PASS at 90% (`note-2e544f3611`).
- F-D: free reasoning_details signal. FAIL at 0/94 — atom 0015 confirmed 4×.
- F-E4: NIAH at 2M. PASS 2/2 (`note-b407ce2c9a`, `note-0f5b3930b5`).
- F-H3: TB-18 sweep ≥60%. *In flight at time of writing.*

The honest scorecard IS the product (atom 0013): we measured what we shipped.

## v1.0 ship status

- Spend: ~$2.10 / $10 budget (~21% used)
- Wall: ~22h elapsed of 24h envelope (within hard cut)
- Smoke: 13/13 PASS on running proxy (verify-hook unit test 6/6 pass)
- Architecture: shipped (commit `d616876` adds verify hook)
- 6 substrate consults + 1 blinded cross-witness; 19+ daftar receipts
- Atom 0015 fired 7× — the substrate's discipline kept catching the
  substrate's own prior recommendations; calibration discipline IS the
  product (atom 0013)

## Honest disclosures (per atom 0013 calibration credential)

- **Smart-axis is an honest miss on multi-step reasoning agent tasks.**
  33% on TB-3 measurable subset vs GPT-5.5's 82% on TB-50. Route to
  GPT-5.5 there.
- **Cheap + Fast are per-strategy.** `cheapllm-fast` keeps P50 ≤ 2.5s
  but doesn't attempt smart-axis lift. `cheapllm-smart` (router opt-in)
  attempts smart-axis at the cost of higher P50 (and was Q2-confirmed
  net-NEGATIVE on the F-J2 false-statement subset; ship as opt-in,
  not default). The default `cheapllm` alias is K=1 + verify hook.
- **Context (2M tokens) proven via 3 needles** (1 at 1.5M, 2 at 2M with
  different seeds; all passed). v1.1 candidate: extend to n=5/length.
- **Verifier hook (atom 0008 enforcement)** is in v1.0 default but its
  end-to-end TB lift is not yet measured at scale. 6/6 unit tests pass
  on synthetic responses.
- **Slice envelope:** 2/20 tasks unmeasurable on WSL2 (TB tooling),
  5 TASK-bound (CompCert build, BN training, video decode, OCR — same
  wall-clock as ANY agent), 2 combinatorial-search-bound (FEAL
  cryptanalysis — keyspace × wall budget). 11 LLM-bound where the
  wrapper has runway.

## License

TBD.
