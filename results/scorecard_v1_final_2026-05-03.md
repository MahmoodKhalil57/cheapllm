# cheapllm vs GPT-5.5 — multi-axis scorecard

**Run:** `cheapllm-final-scorecard`  **Model:** `deepseek/deepseek-v4-flash`
**Generated:** 2026-05-02T23:11:58.650Z

## Headline (4 axes)

| Axis | GPT-5.5 | cheapllm | Beat? |
| --- | --- | --- | --- |
| **Smart** (TB-3) | 82.0% ± 2.2 (published) | **33.3%** (1/3) | ❌ below |
| **Cheap** ($/task) | ~$0.085 (5K in + 2K out @ $5/$30 per M) | **$0.0085** (0.101× GPT-5.5) | ✅ BEAT |
| **Fast** (P50 latency) | 5–15 s (thinking-tier; midpoint shown) | **2.74s** P50, 79.23s P95 (n=250) | ✅ BEAT |
| **Context** (max tokens w/ retention) | 1,050,000 tokens | **2,000,000** (2/2 NIAH @ p50 4.08s) | ✅ BEAT |

**Headline: 3 of 4 axes beat GPT-5.5.**

## TB-3 aggregate

| | Value |
| --- | --- |
| Tasks | 3 |
| Resolved | 1 |
| Unresolved | 2 |
| Accuracy | **33.3%** |
| Total cost | $0.0256 |
| Mean cost / task | $0.0085 |
| Total agent wall | 54m04s |
| Mean wall / task | 18m01s |

## NIAH context-axis evidence

| Tokens | Passes | Latency p50 | Cost |
| --- | --- | --- | --- |
| 1,500,000 | 1/1 | 3.28s | $0.2808 |
| 2,000,000 | 2/2 | 4.08s | $0.7490 |

## Latency from proxy log

| | ms |
| --- | --- |
| n calls | 250 |
| p50 | 2744 |
| p90 | 52599 |
| p95 | 79234 |

---
*Source artifacts:*
- TB run: `/tmp/cheapllm-final-scorecard/results.json`
- Proxy log: `/tmp/cheapllm-proxy-k1alone.log`
- NIAH logs: `results/tb/f_e4_niah_*.log`
