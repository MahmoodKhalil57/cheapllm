# cheapllm

OpenAI-compliant wrapper around a single cheap fast OpenAI model
(`gpt-5-nano` or `gpt-5-mini`) that uses substrate-derived discipline
(decode-time grammar, falsifier-first prompting, runtime-anchored claims,
self-verification within the same model) to lift Terminal-Bench performance
above the raw cheap baseline — without ever escalating to a stronger model
at runtime.

## Hard constraints

1. **Single model at runtime.** No mid-stream escalation. Apophatic gate
   emits a low-confidence marker; it never reroutes to a stronger model.
2. **Stronger models (gpt-5.4 / gpt-5.5) are allowed only at build time** —
   skill-card distillation, test-set generation, offline analysis. Never in
   the runtime path.
3. **OpenAI-compatible interface.** Drop-in `/v1/chat/completions` so
   Terminal-Bench harnesses don't notice the wrapper.

## Substrate inheritance

This project is built under the discipline of:

- `~/apps/mizaj/rules/` — falsifier-first (M01), generate-before-select
  (M02), hunt-counterexample (M06), stack-default-not-neutral (M07).
- `~/apps/burhan/` — claim shape with `falsified_when`.
- `~/apps/khazina/atoms/` — atom 0008 (runtime-anchored claim shape),
  atom 0011 (smallest distinguishing experiment first), atom 0012
  (decode-time grammar constraint), atom 0015 (base-model transfer
  overstated).
- `~/apps/daftar/` — round-by-round shard at `--project=/home/mk/apps/cheapllm`.
- `~/apps/iai/` — prior art on the substrate-amplifies-base thesis;
  `iai/skills/*/SKILL.md` source for skill-card injection (read-only).

## Phase 0: smallest distinguishing experiment (atom 0011)

Before building the wrapper, measure whether substrate-style prompting
lifts cheap-fast-reliable BASE models AT ALL. Three bases triangulate
across vendors (M02 generate-before-select + M07 audit against OpenAI
lock-in):

| base                              | $/M in | $/M out | role            |
| --------------------------------- | ------ | ------- | --------------- |
| `google/gemini-2.5-flash-lite`    | 0.10   | 0.40    | Google cheap    |
| `deepseek/deepseek-v4-flash`      | 0.14   | 0.28    | non-OpenAI code-strong |
| `openai/gpt-5-nano`               | 0.05   | 0.40    | OpenAI anchor   |

Each base × {raw, substrate} = 6 cells. Five hand-rolled TB-shaped tasks,
auto-graded in-process. No Docker, no harness. With `--n 3`: 6 × 5 × 3 =
**90 calls, estimated < $0.10 total.**

### Pre-registered falsifier (M01, written before any run)

A base **qualifies** for Phase 1 iff BOTH:

1. `substrate% − raw% ≥ +8pp`  (the lift threshold)
2. `substrate% ≥ 60%`           (absolute floor — wrapper output should
   clear half-plus on TB-shaped tasks; below this the base can't be the
   foundation regardless of how much substrate lifts it)

| Outcome                                 | Action                                           |
| --------------------------------------- | ------------------------------------------------ |
| ≥1 base qualifies                        | green-light Phase 1, target the highest-substrate qualifier |
| 0 bases qualify (all fail lift OR floor) | halt, write Khazīna atom 0016 about the failure shape |

This falsifier is the contract. Do not run Phase 0 and then move the
goalposts. Failure on all three bases is informative — it would mean
substrate-amplification doesn't transfer to cheap-tier (atom 0015 at a
new envelope).

To override the base list:

```bash
export CHEAPLLM_BASES="anthropic/claude-haiku-4.5,google/gemini-2.5-flash"
```

## Phase 1 (only after Phase 0 green-light)

Drop-in `/v1/chat/completions` proxy with three runtime-only layers:

1. **Pre-call**: classify turn, splice 1–2 skill-cards into system prompt.
2. **Decode-time grammar (atom 0012)**: strict tool schemas + structured
   `response_format: json_schema` for any output expected to be parseable.
3. **Self-verification within same model**: best-of-K, parse-check, single
   re-roll with explicit error feedback. Apophatic emit on persistent
   low confidence (no escalation).

Phase 1 is gated on Phase 0's measured lift. Do not start Phase 1 if the
falsifier kills the thesis.

## Run

```bash
cd ~/apps/cheapllm
bun install
export OPENROUTER_API_KEY=sk-or-...        # default endpoint
bun bench/run.ts                  # 4 cells × 5 tasks × 1 sample = 20 calls (~$0.30)
bun bench/run.ts --n 3            # 4 × 5 × 3 = 60 calls (~$1, much tighter signal)
bun bench/run.ts --cell D_mini_substrate --task py_fix_function   # single-cell debug
bun bench/run.ts --dry            # validate graders without spending
```

Default endpoint is OpenRouter (`https://openrouter.ai/api/v1`). Default
model IDs are OpenRouter-prefixed: `openai/gpt-5-nano` and
`openai/gpt-5-mini`. To use a different gateway:

```bash
# Direct OpenAI (set OPENAI_API_KEY, override IDs):
export OPENAI_BASE_URL=https://api.openai.com/v1
export OPENAI_API_KEY=sk-...
export CHEAPLLM_NANO_MODEL=gpt-5-nano
export CHEAPLLM_MINI_MODEL=gpt-5-mini

# Local opencode/Sanad proxy (e.g. ChatGPT-OAuth path):
export OPENAI_BASE_URL=http://localhost:4096/v1
export OPENAI_API_KEY=anything
export CHEAPLLM_NANO_MODEL=<whatever-the-proxy-exposes>
```

`--n` matters: with one sample, a single unlucky output flips a 5-task
score by 20pp. Three samples per cell-task is the cheapest way to keep
the verdict from being noise.

Results land in `results/run_<utc>.jsonl` (per-cell-task) and
`results/run_<utc>.md` (summary scorecard with the falsifier verdict).
