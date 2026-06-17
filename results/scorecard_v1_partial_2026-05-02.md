# cheapllm vs GPT-5.5 — multi-axis scorecard

**Run:** `cheapllm-fj2-llmbound`  **Model:** `deepseek/deepseek-v4-flash`
**Generated:** 2026-05-02T19:46:13.233Z

## Headline (4 axes)

| Axis | GPT-5.5 | cheapllm | Beat? |
| --- | --- | --- | --- |
| **Smart** (TB-5) | 82.0% ± 2.2 (published) | **20.0%** (1/5) | ❌ below |
| **Cheap** ($/task) | ~$0.085 (5K in + 2K out @ $5/$30 per M) | **$0.0015** (0.018× GPT-5.5) | ✅ BEAT |
| **Fast** (P50 latency) | 5–15 s (thinking-tier; midpoint shown) | **22.61s** P50, 131.25s P95 (n=127) | ❌ |
| **Context** (max tokens w/ retention) | 1,050,000 tokens | **2,000,000** (2/2 NIAH @ p50 4.08s) | ✅ BEAT |

**Headline: 2 of 4 axes beat GPT-5.5.**

## TB-5 aggregate

| | Value |
| --- | --- |
| Tasks | 5 |
| Resolved | 1 |
| Unresolved | 4 |
| Accuracy | **20.0%** |
| Total cost | $0.0077 |
| Mean cost / task | $0.0015 |
| Total agent wall | 45m43s |
| Mean wall / task | 9m09s |

## NIAH context-axis evidence

| Tokens | Passes | Latency p50 | Cost |
| --- | --- | --- | --- |
| 1,500,000 | 1/1 | 3.28s | $0.2808 |
| 2,000,000 | 2/2 | 4.08s | $0.7490 |

## Latency from proxy log

| | ms |
| --- | --- |
| n calls | 127 |
| p50 | 22615 |
| p90 | 69949 |
| p95 | 131245 |

---
*Source artifacts:*
- TB run: `/tmp/cheapllm-fj2-llmbound/results.json`
- Proxy log: `/tmp/cheapllm-proxy-ship-k1router.log`
- NIAH logs: `results/tb/f_e4_niah_*.log`
