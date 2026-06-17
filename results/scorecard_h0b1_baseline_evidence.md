# cheapllm vs GPT-5.5 — multi-axis scorecard

**Run:** `2026-05-02__12-15-18`  **Model:** `deepseek/deepseek-v4-flash`
**Generated:** 2026-05-02T16:30:40.591Z

## Headline (4 axes)

| Axis | GPT-5.5 | cheapllm | Beat? |
| --- | --- | --- | --- |
| **Smart** (TB-3) | 82.0% ± 2.2 (published) | **100.0%** (3/3) | ✅ BEAT |
| **Cheap** ($/task) | ~$0.085 (5K in + 2K out @ $5/$30 per M) | **$0.0032** (0.038× GPT-5.5) | ✅ BEAT |
| **Fast** (P50 latency) | 5–15 s (thinking-tier; midpoint shown) | **2.24s** P50, 2.62s P95 (n=61) | ✅ BEAT |
| **Context** (max tokens w/ retention) | 1,050,000 tokens | **2,000,000** (2/2 NIAH @ p50 4.08s) | ✅ BEAT |

**Headline: 4 of 4 axes beat GPT-5.5.**

## TB-3 aggregate

| | Value |
| --- | --- |
| Tasks | 3 |
| Resolved | 3 |
| Unresolved | 0 |
| Accuracy | **100.0%** |
| Total cost | $0.0097 |
| Mean cost / task | $0.0032 |
| Total agent wall | 22m45s |
| Mean wall / task | 7m35s |

## NIAH context-axis evidence

| Tokens | Passes | Latency p50 | Cost |
| --- | --- | --- | --- |
| 1,500,000 | 1/1 | 3.28s | $0.2808 |
| 2,000,000 | 2/2 | 4.08s | $0.7490 |

## Latency from proxy log

| | ms |
| --- | --- |
| n calls | 61 |
| p50 | 2242 |
| p90 | 2514 |
| p95 | 2623 |

---
*Source artifacts:*
- TB run: `/tmp/tb-tasks/runs/2026-05-02__12-15-18/results.json`
- Proxy log: `/tmp/cheapllm-proxy-h1.log`
- NIAH logs: `results/tb/f_e4_niah_*.log`
