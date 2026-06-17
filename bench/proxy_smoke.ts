// Proxy smoke test — runs the MIN-tier compat checks against a live
// cheapllm proxy and reports pass/fail per feature. Reusable as a
// regression gate for src/server.ts.
//
// Usage:
//   PROXY_URL=http://localhost:8787 bun bench/proxy_smoke.ts
//   bun bench/proxy_smoke.ts                       # default localhost:8787
//
// Exits 0 if all MIN-tier features pass; non-zero otherwise.
// Tests requiring strict JSON-schema (provider-specific) are
// classified as EXPECTED tier — failures there don't break exit code.

const PROXY_URL = process.env.PROXY_URL ?? "http://localhost:8787";
const MODEL_CHEAP = process.env.SMOKE_MODEL ?? "deepseek/deepseek-v4-flash";
// gpt-5-nano is used only for strict JSON schema test; some providers
// don't support strict mode and that's not a MIN-tier failure.
const MODEL_STRICT = process.env.SMOKE_MODEL_STRICT ?? "openai/gpt-5-nano";

type Tier = "MIN" | "EXPECTED";
type Test = {
  id: string;
  tier: Tier;
  run: () => Promise<{ pass: boolean; evidence: string }>;
};

async function callChat(body: unknown, init: RequestInit = {}, extraHeaders: Record<string, string> = {}): Promise<Response> {
  return fetch(`${PROXY_URL}/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer ignored", ...extraHeaders },
    body: JSON.stringify(body),
    ...init,
  });
}

const tests: Test[] = [
  {
    id: "health",
    tier: "MIN",
    async run() {
      const r = await fetch(`${PROXY_URL}/health`);
      const t = await r.text();
      return { pass: r.status === 200 && t.includes(`"ok":true`), evidence: `status=${r.status} body=${t}` };
    },
  },
  {
    id: "chat_completions_basic",
    tier: "MIN",
    async run() {
      const r = await callChat({
        model: MODEL_CHEAP,
        messages: [{ role: "user", content: "Reply with exactly the word PONG and nothing else." }],
      });
      const j: any = await r.json().catch(() => ({}));
      const c = j?.choices?.[0]?.message?.content?.trim() ?? "";
      const hasUsage = typeof j?.usage?.prompt_tokens === "number";
      return {
        pass: r.status === 200 && c.toUpperCase().includes("PONG") && hasUsage,
        evidence: `status=${r.status} content=${JSON.stringify(c.slice(0, 80))} hasUsage=${hasUsage}`,
      };
    },
  },
  {
    id: "json_object",
    tier: "MIN",
    async run() {
      const r = await callChat({
        model: MODEL_CHEAP,
        messages: [{ role: "user", content: 'Return JSON with a single key "status" set to "ok".' }],
        response_format: { type: "json_object" },
      });
      const j: any = await r.json().catch(() => ({}));
      const c = j?.choices?.[0]?.message?.content ?? "";
      let parsed: any;
      try { parsed = JSON.parse(c); } catch { parsed = null; }
      return {
        pass: r.status === 200 && parsed?.status === "ok",
        evidence: `status=${r.status} content=${JSON.stringify(c.slice(0, 200))}`,
      };
    },
  },
  {
    id: "tool_calls_required",
    tier: "MIN",
    async run() {
      const r = await callChat({
        model: MODEL_CHEAP,
        messages: [{ role: "user", content: "What is the weather in Tokyo today?" }],
        tools: [{
          type: "function",
          function: {
            name: "get_weather",
            description: "Get weather for a city",
            parameters: {
              type: "object",
              properties: { city: { type: "string" } },
              required: ["city"],
            },
          },
        }],
        tool_choice: "required",
      });
      const j: any = await r.json().catch(() => ({}));
      const tc = j?.choices?.[0]?.message?.tool_calls?.[0];
      let argsOk = false;
      try {
        const a = JSON.parse(tc?.function?.arguments ?? "{}");
        argsOk = typeof a.city === "string" && a.city.length > 0;
      } catch { /* argsOk stays false */ }
      return {
        pass: r.status === 200 && tc?.function?.name === "get_weather" && argsOk,
        evidence: `status=${r.status} tool_call=${JSON.stringify(tc).slice(0, 200)}`,
      };
    },
  },
  {
    id: "streaming_sse",
    tier: "EXPECTED",
    async run() {
      const r = await callChat({
        model: MODEL_CHEAP,
        messages: [{ role: "user", content: "Say PONG and stop." }],
        stream: true,
      });
      if (r.status !== 200 || !r.body) {
        return { pass: false, evidence: `status=${r.status} body_present=${!!r.body}` };
      }
      // Read first ~16KB or until [DONE], whichever first.
      const reader = r.body.getReader();
      let bytesRead = 0;
      let sawDataChunk = false;
      let sawDone = false;
      const decoder = new TextDecoder();
      let buf = "";
      while (bytesRead < 16384) {
        const { value, done } = await reader.read();
        if (done) break;
        bytesRead += value.byteLength;
        buf += decoder.decode(value, { stream: true });
        if (/^data:\s*\{/m.test(buf)) sawDataChunk = true;
        if (/data:\s*\[DONE\]/.test(buf)) { sawDone = true; break; }
      }
      try { reader.cancel(); } catch {}
      return {
        pass: sawDataChunk,
        evidence: `bytes=${bytesRead} sawDataChunk=${sawDataChunk} sawDone=${sawDone}`,
      };
    },
  },
  {
    id: "json_schema_strict",
    tier: "EXPECTED",
    async run() {
      const r = await callChat({
        model: MODEL_STRICT,
        messages: [{ role: "user", content: "Return a person named Alice age 30." }],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "Person",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: ["name", "age"],
              properties: {
                name: { type: "string" },
                age: { type: "integer" },
              },
            },
          },
        },
      });
      const j: any = await r.json().catch(() => ({}));
      const c = j?.choices?.[0]?.message?.content ?? "";
      let parsed: any;
      try { parsed = JSON.parse(c); } catch { parsed = null; }
      return {
        pass:
          r.status === 200 &&
          parsed?.name === "Alice" &&
          parsed?.age === 30 &&
          Object.keys(parsed).length === 2,
        evidence: `status=${r.status} content=${JSON.stringify(c.slice(0, 200))}`,
      };
    },
  },
  {
    id: "models_proxy",
    tier: "EXPECTED",
    async run() {
      const r = await fetch(`${PROXY_URL}/v1/models`);
      const j: any = await r.json().catch(() => ({}));
      const n = (j?.data?.length ?? 0) as number;
      return { pass: r.status === 200 && n > 100, evidence: `status=${r.status} n_models=${n}` };
    },
  },
  // H1: response_format normalization. Terminus and other harnesses
  // emit `{type:"json", schema:...}` which strict providers reject.
  // The proxy converts it to a spec-compliant shape before forwarding.
  {
    id: "h1_normalize_json_with_schema",
    tier: "MIN",
    async run() {
      // Send the malformed shape terminus actually sends.
      const r = await callChat({
        model: MODEL_STRICT,  // gpt-5-nano supports strict; verifies the rewrite is valid
        messages: [{ role: "user", content: "Return a person named Alice age 30." }],
        response_format: {
          type: "json", // ← invalid per OpenAI spec
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["name", "age"],
            properties: { name: { type: "string" }, age: { type: "integer" } },
          },
        },
      });
      const j: any = await r.json().catch(() => ({}));
      const c = j?.choices?.[0]?.message?.content ?? "";
      let parsed: any;
      try { parsed = JSON.parse(c); } catch { parsed = null; }
      return {
        pass: r.status === 200 && parsed?.name === "Alice" && parsed?.age === 30,
        evidence: `status=${r.status} content=${JSON.stringify(c.slice(0, 160))}`,
      };
    },
  },
  {
    id: "h1_normalize_json_no_schema",
    tier: "MIN",
    async run() {
      // Use the more reliable strict-supporting model to isolate
      // the test from upstream rate-limit noise that deepseek hits
      // intermittently. We are testing the normalizer, not the
      // model's behavior.
      const r = await callChat({
        model: MODEL_STRICT,
        messages: [{ role: "user", content: 'Return JSON {"status":"ok"} only.' }],
        response_format: { type: "json" }, // ← invalid; should normalize to json_object
      });
      const j: any = await r.json().catch(() => ({}));
      const c = j?.choices?.[0]?.message?.content ?? "";
      let parsed: any;
      try { parsed = JSON.parse(c); } catch { parsed = null; }
      return {
        pass: r.status === 200 && parsed?.status === "ok",
        evidence: `status=${r.status} content=${JSON.stringify(c.slice(0, 160))}`,
      };
    },
  },
  // L1 (H+2 lever): best-of-K. Verify the fan-out path fires when
  // X-Cheapllm-K header is set, returns one valid response, and
  // doesn't break K=1 default behavior (covered by tests above).
  {
    id: "l1_best_of_k_fanout",
    tier: "EXPECTED",
    async run() {
      const r = await callChat(
        {
          model: MODEL_STRICT,
          messages: [{ role: "user", content: "Reply with exactly the single word OK." }],
        },
        {},
        { "X-Cheapllm-K": "2" },
      );
      const j: any = await r.json().catch(() => ({}));
      const c = j?.choices?.[0]?.message?.content?.trim() ?? "";
      // Pass: 200, content present and contains "OK"-shape, usage present
      const hasUsage = typeof j?.usage?.prompt_tokens === "number";
      return {
        pass: r.status === 200 && /OK/i.test(c) && hasUsage,
        evidence: `status=${r.status} content=${JSON.stringify(c.slice(0, 120))} hasUsage=${hasUsage}`,
      };
    },
  },
  // S2/A2 router (H+5 lever): with X-Cheapllm-Strategy: router + low
  // threshold (forces escalation), the proxy issues an extra call to
  // ESCALATE_MODEL (default openai/gpt-5-mini). The smoke does NOT
  // verify the *content* came from gpt-5-mini specifically (we don't
  // have a reliable per-call attribution channel) — it verifies the
  // path doesn't break and returns a valid response.
  {
    id: "s2_router_path_works",
    tier: "EXPECTED",
    async run() {
      const r = await callChat(
        {
          model: MODEL_STRICT,
          messages: [{ role: "user", content: "Reply with exactly the single word ROUTED." }],
        },
        {},
        { "X-Cheapllm-K": "2", "X-Cheapllm-Strategy": "router" },
      );
      const j: any = await r.json().catch(() => ({}));
      const c = j?.choices?.[0]?.message?.content?.trim() ?? "";
      const hasUsage = typeof j?.usage?.prompt_tokens === "number";
      return {
        pass: r.status === 200 && /ROUTED/i.test(c) && hasUsage,
        evidence: `status=${r.status} content=${JSON.stringify(c.slice(0, 120))} hasUsage=${hasUsage}`,
      };
    },
  },
  // S3/C2 race-K (fast axis): with X-Cheapllm-Strategy: fast + K>=2,
  // the proxy fires K parallel calls and returns the first to score
  // >= MIN_RACE_SCORE, cancelling the others. Smoke verifies the
  // path returns a valid response in less time than wait-all K=2.
  {
    id: "s3_race_k_fast",
    tier: "EXPECTED",
    async run() {
      const t0 = performance.now();
      const r = await callChat(
        {
          model: MODEL_STRICT,
          messages: [{ role: "user", content: "Reply with exactly: FAST." }],
        },
        {},
        { "X-Cheapllm-K": "2", "X-Cheapllm-Strategy": "fast" },
      );
      const elapsed = Math.round(performance.now() - t0);
      const j: any = await r.json().catch(() => ({}));
      const c = j?.choices?.[0]?.message?.content?.trim() ?? "";
      // Pass: 200 + content present. Latency check is observational only —
      // we don't enforce a number here because upstream variability dominates.
      return {
        pass: r.status === 200 && /FAST/i.test(c),
        evidence: `status=${r.status} content=${JSON.stringify(c.slice(0, 120))} elapsed_ms=${elapsed}`,
      };
    },
  },
  // CHEAPLLM ALIAS: with model="cheapllm", proxy auto-resolves to the
  // smart strategy (deepseek + K=3 + router). Verifies the alias is
  // accepted and a valid response is returned. This is the primary
  // smoke for the blackbox shipping interface.
  {
    id: "cheapllm_alias_default",
    tier: "MIN",
    async run() {
      const r = await callChat({
        model: "cheapllm",
        messages: [{ role: "user", content: "Reply with exactly the single word ALIAS." }],
      });
      const j: any = await r.json().catch(() => ({}));
      const c = j?.choices?.[0]?.message?.content?.trim() ?? "";
      const hasUsage = typeof j?.usage?.prompt_tokens === "number";
      return {
        pass: r.status === 200 && /ALIAS/i.test(c) && hasUsage,
        evidence: `status=${r.status} content=${JSON.stringify(c.slice(0, 120))} hasUsage=${hasUsage}`,
      };
    },
  },
];

async function main() {
  console.error(`smoke testing ${PROXY_URL}`);
  console.error(`models: cheap=${MODEL_CHEAP} strict=${MODEL_STRICT}`);
  let anyMinFail = false;
  const lines: string[] = [];
  for (const t of tests) {
    const t0 = performance.now();
    let result: { pass: boolean; evidence: string };
    try { result = await t.run(); }
    catch (e) { result = { pass: false, evidence: `exception: ${(e as Error).message}` }; }
    const ms = Math.round(performance.now() - t0);
    const mark = result.pass ? "✓" : "✗";
    const line = `${mark} [${t.tier}] ${t.id} (${ms}ms)  ${result.evidence}`;
    console.error(line);
    lines.push(line);
    if (!result.pass && t.tier === "MIN") anyMinFail = true;
  }
  console.error("");
  console.error(anyMinFail ? "MIN tier FAIL — proxy does not meet contract" : "MIN tier OK");
  process.exit(anyMinFail ? 1 : 0);
}

await main();
export {};
