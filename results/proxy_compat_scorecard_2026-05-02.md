# Proxy compat scorecard (2026-05-02)

Tests run against the H0a proxy (`bun src/server.ts`, version `0.1.0-h0a`)
while H0c was running in the background. Each test is one curl against
`http://localhost:8787/v1/chat/completions`. The proxy is pure passthrough,
so a passing test means **the proxy doesn't break it AND the upstream
model supports it**. A failing test usually identifies an upstream-model
capability gap, not a proxy bug.

## Per-feature, per-model

| Feature | MIN required? | `deepseek/deepseek-v4-flash` | `openai/gpt-5-nano` |
|---|---|---|---|
| `POST /v1/chat/completions` non-stream | YES (#11) | ✅ | ✅ (smoke H0a) |
| `stream: true` SSE pass-through | EXPECTED (#11) | ✅ | (untested) |
| `response_format: { type: "json_object" }` | YES (#11) | ✅ | ✅ (smoke) |
| `response_format: { type: "json_schema", strict: true }` | EXPECTED (#17) | ❌ provider error (Novita-routed deepseek doesn't support strict) | ✅ |
| `tools[]` + `tool_choice: required` | YES (#11) | ✅ | (untested) |
| `usage` (prompt/completion tokens) in response | YES (#11) | ✅ | ✅ (H0b-2 trace) |
| Multi-turn `tool` role messages | YES (#11) | (untested) | (untested) |

## Notable observations (substrate findings — atom 0008)

1. **deepseek-v4-flash exposes `reasoning_details` in streaming deltas.**
   Each chunk contains both `content` and `reasoning` fields:
   ```json
   "delta": {
     "content": "",
     "role": "assistant",
     "reasoning": "We",
     "reasoning_details": [
       { "type": "reasoning.text", "text": "We", "format": "unknown", "index": 0 }
     ]
   }
   ```
   This is reasoning-tier visibility on a $0.14/M-input model. cheapllm
   can use this as the apophatic refusal signal (atom 0013 + matrix
   #18) by parsing reasoning trace for uncertainty markers BEFORE the
   wrapped answer ships. Not in MIN scope, but a load-bearing
   discovery for EXPECTED tier #18.

2. **OpenRouter sends `: OPENROUTER PROCESSING` SSE keep-alive comments.**
   These are spec-compliant SSE comment lines (start with `:`). Our
   proxy passes them through unchanged. Standard OpenAI clients
   ignore them. Not a bug.

3. **Strict JSON-schema is provider-specific, not model-specific.**
   `deepseek/deepseek-v4-flash` via Novita rejects strict mode;
   the same logical model via a different provider might accept.
   Implication for matrix #21 knob registry: capability table should
   track `(model_id, provider)`, not just `model_id`.

4. **Streaming includes the *full provider+model* on each chunk.**
   `"model": "deepseek/deepseek-v4-flash-20260423", "provider": "Novita"`
   — useful for the cheapllm trace and for atom-0015-style retrospective
   audit ("what we measured *was* this exact build").

## Implications for cheapllm v2

- **Matrix #17 (decode-time grammar)** at MIN ("tool-call schemas only")
  is achievable today: tool_call args ARE schema-validated by deepseek-
  v4-flash via the OpenRouter pipeline (test 4 passed). Strict
  `response_format` is **NOT** universal — a fallback strategy
  (validate + retry) is needed at EXPECTED tier for response_format.

- **Matrix #18 (apophatic refusal)** at EXPECTED ("structured
  confidence_low field") gets a free input from deepseek's reasoning
  trace. The proxy can sniff `reasoning_details` length / content for
  hedge markers without an extra LLM call.

- **Matrix #21 (knob registry)** needs a `(model, provider) → caps`
  table. JSON file in `src/caps.json` or fetched from OpenRouter's
  `/api/v1/models` endpoint at startup.

These are H1+ design notes, not MIN tier work. Recorded here so they
don't get lost while H0c is running.

## Daftar receipt

`note-1e25a81fcb`
