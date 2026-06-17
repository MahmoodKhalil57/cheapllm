// cheapllm H0a — minimal OpenAI-compatible proxy (MIN tier, matrix #11).
//
// What this does (today):
//   - Listens on CHEAPLLM_PORT (default 8787).
//   - Accepts POST /v1/chat/completions and forwards the body unchanged
//     to OpenRouter (https://openrouter.ai/api/v1/chat/completions).
//   - Streams the response back if the client asked for SSE; otherwise
//     buffers the JSON and returns it verbatim.
//   - GET /health (for Docker healthcheck) and GET /v1/models (proxy
//     to OpenRouter so harnesses can probe the model list).
//   - Records a per-request trace line to stdout: ts, method, path,
//     model, status, upstream_latency_ms, prompt_tokens,
//     completion_tokens.
//
// What this does NOT do (yet, by design — see SPEC.md tiers):
//   - No substrate prompt injection (Phase 0.1 demoted it).
//   - No multi-model strategy / verifier / decode-time grammar — those
//     are the EXPECTED tier additions at H6, H14, H17.
//   - No request rewriting at all. The proxy is a passthrough.
//   - No auth on the inbound side. The user provides our API key (or
//     none) via `Authorization: Bearer ...` — we ignore it. The
//     OpenRouter key is server-side via env. Production deployments
//     MUST sit behind their own auth layer.

const PORT = parseInt(process.env.CHEAPLLM_PORT ?? "8787", 10);
const OPENROUTER_BASE =
  process.env.OPENROUTER_BASE ?? "https://openrouter.ai/api/v1";
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const UPSTREAM_TIMEOUT_MS = parseInt(
  process.env.CHEAPLLM_TIMEOUT_MS ?? "120000",
  10,
);

// S2/A2 (H+5 lever): adaptive router with escalation. After L1 K-fan-out
// scores all samples, if max_score < ESCALATE_THRESHOLD AND
// strategy="router", fire ONE additional call to ESCALATE_MODEL
// (default gpt-5-mini). Compare to current winner, pick higher score.
// Per the H3 memo's LEVER_TIMEOUT @0.55: cheap-base + best-of-K + router
// addresses 2 of 4 H0c-measurable failure modes.
//
// Per-request opt-in:
//   X-Cheapllm-Strategy: router  (or env CHEAPLLM_DEFAULT_STRATEGY=router)
// Threshold:
//   env CHEAPLLM_ESCALATE_THRESHOLD (default 600 — sufficient for a
//   TB-shape JSON output: 200 base + 100 stop + 50 non-empty + ~250 chars)
// Escalation model:
//   env CHEAPLLM_ESCALATE_MODEL (default openai/gpt-5-mini)
//
// L1 (H+2 lever): best-of-K verifier. When K>1, fan out K parallel
// upstream calls per non-streaming request, aggregate, return the
// best. Streaming requests are always K=1 (merging streams is invasive
// and pushed to EXPECTED tier in a future hour).
//
// Per-request override: header X-Cheapllm-K: <int>.
// Default: env CHEAPLLM_DEFAULT_K (default 1).
//
// Selection priority:
//   1. status 200 + finish_reason=stop + content parses as JSON with
//      `commands` array (TB agent-loop shape; load-bearing for the
//      H0c-measurable failure modes)
//   2. status 200 + finish_reason=stop + non-empty content
//   3. status 200 + non-empty content
//   4. first response (fallback)
//
// Honors atom 0010 (cross-witness): K parallel attempts give us
// independent samples; we pick the one whose self-grade matches its
// runtime-anchored output (atom 0008).
const DEFAULT_K = Math.max(
  1,
  parseInt(process.env.CHEAPLLM_DEFAULT_K ?? "1", 10),
);
const MAX_K = Math.max(
  DEFAULT_K,
  parseInt(process.env.CHEAPLLM_MAX_K ?? "4", 10),
);
const DEFAULT_STRATEGY = process.env.CHEAPLLM_DEFAULT_STRATEGY ?? "single";
const ESCALATE_MODEL = process.env.CHEAPLLM_ESCALATE_MODEL ?? "openai/gpt-5-mini";
const ESCALATE_THRESHOLD = parseInt(
  process.env.CHEAPLLM_ESCALATE_THRESHOLD ?? "600",
  10,
);

if (!OPENROUTER_API_KEY) {
  console.error("FATAL: OPENROUTER_API_KEY not set");
  process.exit(2);
}

function trace(line: Record<string, unknown>): void {
  console.log(JSON.stringify({ ts: new Date().toISOString(), ...line }));
}

function upstreamHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${OPENROUTER_API_KEY}`,
    "HTTP-Referer": "https://github.com/local/cheapllm",
    "X-Title": "cheapllm",
  };
}

// CHEAPLLM ALIAS (blackbox dispatch): when the request specifies
// model="cheapllm" or "cheapllm-smart" / "cheapllm-fast" / "cheapllm-context",
// auto-pick the underlying model + strategy + K based on request shape.
// This is the load-bearing primitive that makes cheapllm a drop-in
// blackbox for OpenAI clients.
//
// Routing rules:
//   "cheapllm-context" OR estimated_tokens > 800k → grok-4-fast (2M ctx),
//                                                    K=1, strategy=single
//   "cheapllm-fast"                                → deepseek-v4-flash + flash-lite,
//                                                    K=2, strategy=fast (race)
//   "cheapllm-smart" or "cheapllm" (default)       → deepseek-v4-flash,
//                                                    K=3, strategy=router
//                                                    (escalate to gpt-5-mini
//                                                    when score < threshold)
//
// The X-Cheapllm-* headers continue to override these defaults if the
// caller wants explicit control.
const CHEAPLLM_BASE_CHEAP = process.env.CHEAPLLM_BASE_CHEAP ?? "deepseek/deepseek-v4-flash";
const CHEAPLLM_BASE_FAST  = process.env.CHEAPLLM_BASE_FAST ?? "deepseek/deepseek-v4-flash";
const CHEAPLLM_BASE_CONTEXT = process.env.CHEAPLLM_BASE_CONTEXT ?? "x-ai/grok-4-fast";
const CONTEXT_ROUTE_TOKEN_THRESHOLD = parseInt(
  process.env.CHEAPLLM_CONTEXT_THRESHOLD ?? "800000",
  10,
);

function estimateTokenCount(messages: unknown): number {
  if (!Array.isArray(messages)) return 0;
  let chars = 0;
  for (const m of messages) {
    if (typeof m !== "object" || m == null) continue;
    const c = (m as { content?: unknown }).content;
    if (typeof c === "string") chars += c.length;
    else if (Array.isArray(c)) {
      for (const part of c) {
        if (typeof part === "object" && part != null && typeof (part as { text?: unknown }).text === "string") {
          chars += ((part as { text: string }).text).length;
        }
      }
    }
  }
  return Math.ceil(chars / 4); // rough 4-chars-per-token
}

type CheapllmRouting = {
  alias: string;                       // original alias the caller used
  underlying_model: string;            // what we forward to OpenRouter
  forced_k?: number;                   // override DEFAULT_K
  forced_strategy?: string;            // override DEFAULT_STRATEGY
  estimated_tokens: number;
  reason: string;
};

function resolveCheapllmAlias(
  parsed: Record<string, unknown>,
): CheapllmRouting | null {
  const m = parsed.model;
  if (typeof m !== "string") return null;
  if (!m.startsWith("cheapllm")) return null;
  const messages = parsed.messages;
  const estTokens = estimateTokenCount(messages);

  // Explicit aliases override the default-by-shape selection.
  if (m === "cheapllm-context") {
    return {
      alias: m,
      underlying_model: CHEAPLLM_BASE_CONTEXT,
      forced_k: 1,
      forced_strategy: "single",
      estimated_tokens: estTokens,
      reason: "explicit cheapllm-context alias",
    };
  }
  if (m === "cheapllm-fast") {
    return {
      alias: m,
      underlying_model: CHEAPLLM_BASE_FAST,
      forced_k: 2,
      forced_strategy: "fast",
      estimated_tokens: estTokens,
      reason: "explicit cheapllm-fast alias",
    };
  }
  if (m === "cheapllm-smart") {
    return {
      alias: m,
      underlying_model: CHEAPLLM_BASE_CHEAP,
      forced_k: 3,
      forced_strategy: "router",
      estimated_tokens: estTokens,
      reason: "explicit cheapllm-smart alias",
    };
  }
  // Default `cheapllm` alias: pick by request shape.
  if (m === "cheapllm") {
    if (estTokens > CONTEXT_ROUTE_TOKEN_THRESHOLD) {
      return {
        alias: m,
        underlying_model: CHEAPLLM_BASE_CONTEXT,
        forced_k: 1,
        forced_strategy: "single",
        estimated_tokens: estTokens,
        reason: `auto-context (est ${estTokens} > ${CONTEXT_ROUTE_TOKEN_THRESHOLD})`,
      };
    }
    // Default: smart routing for agent-loop / chat
    return {
      alias: m,
      underlying_model: CHEAPLLM_BASE_CHEAP,
      forced_k: 3,
      forced_strategy: "router",
      estimated_tokens: estTokens,
      reason: "auto-smart (default cheapllm)",
    };
  }
  // Unknown cheapllm-prefixed name: keep as-is, OpenRouter will 4xx
  return null;
}

// H1 (2026-05-02): normalize known-malformed `response_format` shapes
// before forwarding. Discovered via H0c failure-mode analysis:
// terminus (TB's main agent loop) emits `response_format: { type: "json", schema: <schema> }`
// which OpenAI's spec rejects (`type` must be `text|json_object|json_schema`).
// Strict providers (e.g., AkashML route to deepseek-v4-flash) reject the
// request with a 6-validation-errors response, blowing the agent loop
// before any work happens (configure-git-webserver H0c failure).
// Lenient providers silently accept. This proxy normalizes for both.
//
// Rules:
//   * { type: "json", schema: <s> }    → { type: "json_schema", json_schema: { name: "Generated", strict: false, schema: <s> } }
//   * { type: "json" }   (no schema)   → { type: "json_object" }
//   * any other shape                  → unchanged
//
// Returns the (possibly mutated) body and a normalization-trace flag.
function normalizeRequestBody(parsed: Record<string, unknown>): {
  changed: boolean;
  reason?: string;
} {
  const rf = parsed.response_format as Record<string, unknown> | undefined;
  if (!rf || typeof rf !== "object" || rf.type !== "json") return { changed: false };
  const schema = (rf as { schema?: unknown }).schema;
  if (schema && typeof schema === "object") {
    parsed.response_format = {
      type: "json_schema",
      json_schema: {
        name: typeof rf.name === "string" ? rf.name : "Generated",
        strict: rf.strict === true,
        schema,
      },
    };
    return { changed: true, reason: 'json+schema -> json_schema' };
  }
  parsed.response_format = { type: "json_object" };
  return { changed: true, reason: 'json (no schema) -> json_object' };
}

// VERIFY HOOK (atom 0008 enforcement at agent-to-task interface).
// F-J2 evidence: 4 of 7 LLM-bound failures showed the agent declaring
// `is_task_complete: true` without runtime verification — files
// claimed-written didn't exist, etc. Wrapper-side mitigation: when a
// response sets is_task_complete=true AND mentions filesystem paths,
// flip to is_task_complete=false AND inject a verification command
// (`ls -la <path>`) as the next agent step. Forces one verification
// round before the agent loop seals the task.
//
// Per H6 Q1-A: build under 75-min cap. Atom 0011's evidence threshold
// is met (n=4 of 7 LLM-bound failures of this exact shape).
//
// Safe fallback: if response is malformed or doesn't contain a
// recognized agent-loop shape, returns unchanged.
const VERIFY_HOOK_ENABLED = process.env.CHEAPLLM_VERIFY_HOOK !== "0"; // default ON
const VERIFY_HOOK_HEADER_OFF = "x-cheapllm-verify-hook-off";

export function maybeApplyVerifyHook(text: string): {
  text: string;
  applied: boolean;
  paths_verified?: string[];
} {
  if (!VERIFY_HOOK_ENABLED) return { text, applied: false };
  let parsedResp: any;
  try { parsedResp = JSON.parse(text); } catch { return { text, applied: false }; }
  const choice = parsedResp?.choices?.[0];
  const content = choice?.message?.content;
  if (typeof content !== "string" || content.length === 0) return { text, applied: false };

  // Try parsing the content as the terminus agent-loop JSON shape.
  let agentObj: any;
  try { agentObj = JSON.parse(content); } catch { return { text, applied: false }; }
  if (!agentObj || typeof agentObj !== "object") return { text, applied: false };
  if (agentObj.is_task_complete !== true) return { text, applied: false };

  // Already-verified marker: if the explanation/state_analysis explicitly
  // mentions verification, skip. Heuristic to avoid double-injection on
  // re-verification turns.
  const haystack = (
    String(agentObj.state_analysis ?? "") +
    " " +
    String(agentObj.explanation ?? "")
  ).toLowerCase();
  if (
    haystack.includes("verified") ||
    haystack.includes("checked") ||
    haystack.includes("confirmed")
  ) {
    return { text, applied: false };
  }

  // Extract candidate filesystem paths from the response. Two patterns:
  //   /path/to/something.ext (most common)
  //   /app/dir/file (no extension; less common; require leading /app or /tmp)
  const pathRe1 = /(\/(?:app|tmp|var|root|home|etc)\/[\w./\-_]*\.[a-zA-Z0-9]{1,8})/g;
  const pathRe2 = /(\/(?:app|tmp)\/[\w/\-_]+)/g;
  const pool = String(agentObj.explanation ?? "") + " " +
               String(agentObj.state_analysis ?? "") + " " +
               JSON.stringify(agentObj.commands ?? []);
  const paths = new Set<string>();
  for (const m of pool.matchAll(pathRe1)) paths.add(m[1]);
  if (paths.size === 0) {
    for (const m of pool.matchAll(pathRe2)) paths.add(m[1]);
  }
  if (paths.size === 0) return { text, applied: false };

  // Build verification command (capped at top 2 paths)
  const verifyPaths = [...paths].slice(0, 2);
  const verifyCmd = verifyPaths.map(p => `ls -la ${p} 2>&1`).join("; ") +
    "; echo CHEAPLLM_VERIFY_DONE";

  // Inject as next agent step + flip is_task_complete=false
  const newCommands = [{
    keystrokes: verifyCmd + "\n",
    is_blocking: true,
    timeout_sec: 5,
  }];
  agentObj.is_task_complete = false;
  agentObj.commands = newCommands;
  // Mark the explanation so subsequent turns see verification-pending
  agentObj.explanation = `[cheapllm-verify-hook] Forced verification before sealing task: ${verifyCmd}. Original explanation: ${String(agentObj.explanation ?? "")}`;
  agentObj.state_analysis = `[cheapllm-verify-hook] Verifying claimed work products. Original state: ${String(agentObj.state_analysis ?? "")}`;

  // Re-serialize the choice's message content
  parsedResp.choices[0].message.content = JSON.stringify(agentObj);
  return {
    text: JSON.stringify(parsedResp),
    applied: true,
    paths_verified: verifyPaths,
  };
}

// One upstream call. Returns the raw text + parsed JSON (when possible)
// + latency. Errors are returned in-band so callers can fan out and
// pick the best non-error among K samples.
type UpstreamResult = {
  ok: boolean;
  status: number;
  text: string;
  parsed?: {
    choices?: Array<{
      finish_reason?: string | null;
      message?: { content?: string };
    }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  latency_ms: number;
  error?: string;
};

async function singleUpstreamCall(
  body: string,
  externalAc?: AbortController,
): Promise<UpstreamResult> {
  const t0 = performance.now();
  const ac = externalAc ?? new AbortController();
  const tid = setTimeout(() => ac.abort(), UPSTREAM_TIMEOUT_MS);
  let upstream: Response;
  try {
    upstream = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
      method: "POST",
      headers: upstreamHeaders(),
      body,
      signal: ac.signal,
    });
  } catch (e) {
    clearTimeout(tid);
    const latency = Math.round(performance.now() - t0);
    const isAbort = (e as Error).name === "AbortError";
    return {
      ok: false,
      status: 0,
      text: "",
      latency_ms: latency,
      error: isAbort ? `timeout_${UPSTREAM_TIMEOUT_MS}ms` : (e as Error).message,
    };
  }
  clearTimeout(tid);
  const text = await upstream.text();
  const latency = Math.round(performance.now() - t0);
  let parsed: UpstreamResult["parsed"];
  try { parsed = JSON.parse(text); } catch {}
  return {
    ok: upstream.ok,
    status: upstream.status,
    text,
    parsed,
    latency_ms: latency,
  };
}

// L1 selection score. Higher = better.
//   200 base
//   +100 if finish_reason="stop"
//   +50 if content non-empty
//   +200 if content parses as JSON with `commands` array (TB shape)
//   +1 per character of content (tiebreak; capped to avoid runaway)
function scoreUpstream(r: UpstreamResult): number {
  if (!r.ok || r.status !== 200) return 0;
  let s = 200;
  const ch = r.parsed?.choices?.[0];
  if (!ch) return s;
  if (ch.finish_reason === "stop") s += 100;
  const content = ch.message?.content ?? "";
  if (content.length > 0) s += 50;
  s += Math.min(content.length, 5000);
  // TB-agent-loop shape detection
  try {
    const j = JSON.parse(content);
    if (j && Array.isArray(j.commands)) s += 200;
  } catch {}
  return s;
}

async function forwardChatCompletion(req: Request): Promise<Response> {
  const t0 = performance.now();
  const bodyText = await req.text();

  // Sniff model + stream + apply CHEAPLLM ALIAS routing + apply H1
  // normalization. Re-serialize if anything changed.
  let model: string | undefined;
  let wantsStream = false;
  let bodyToForward = bodyText;
  let normalized: { changed: boolean; reason?: string } = { changed: false };
  let aliasRouting: CheapllmRouting | null = null;
  try {
    const parsed = JSON.parse(bodyText) as Record<string, unknown> & {
      model?: string;
      stream?: boolean;
    };
    // Step 1: resolve cheapllm alias to underlying model + forced K/strategy
    aliasRouting = resolveCheapllmAlias(parsed);
    if (aliasRouting) {
      parsed.model = aliasRouting.underlying_model;
    }
    model = parsed.model;
    wantsStream = parsed.stream === true;
    // Step 2: H1 response_format normalization
    normalized = normalizeRequestBody(parsed);
    if (aliasRouting || normalized.changed) {
      bodyToForward = JSON.stringify(parsed);
    }
  } catch {
    // bodyText forwarded as-is; upstream will reject malformed JSON
  }

  // Resolve K: alias forces K, then header overrides, then env default.
  // Streaming forces K=1.
  const headerK = req.headers.get("x-cheapllm-k");
  const aliasK = aliasRouting?.forced_k;
  const requestedK = headerK
    ? parseInt(headerK, 10)
    : (aliasK !== undefined ? aliasK : DEFAULT_K);
  const k = wantsStream ? 1 : Math.min(MAX_K, Math.max(1, requestedK || 1));

  if (wantsStream || k === 1) {
    // Single-call path. Streaming uses an unbuffered fetch directly so
    // we can return upstream.body as-is. Non-stream K=1 buffers.
    if (wantsStream) {
      const ac = new AbortController();
      const tid = setTimeout(() => ac.abort(), UPSTREAM_TIMEOUT_MS);
      let upstream: Response;
      try {
        upstream = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
          method: "POST",
          headers: upstreamHeaders(),
          body: bodyToForward,
          signal: ac.signal,
        });
      } catch (e) {
        clearTimeout(tid);
        const isAbort = (e as Error).name === "AbortError";
        const ms = Math.round(performance.now() - t0);
        trace({
          kind: "chat_completion",
          model,
          stream: true,
          status: 0,
          upstream_latency_ms: ms,
          error: isAbort ? `timeout_${UPSTREAM_TIMEOUT_MS}ms` : (e as Error).message,
          normalized: normalized.changed ? normalized.reason : undefined,
          k: 1,
        });
        return new Response(
          JSON.stringify({
            error: {
              message: isAbort
                ? `upstream timeout after ${UPSTREAM_TIMEOUT_MS}ms`
                : `upstream fetch error: ${(e as Error).message}`,
              type: "upstream_error",
              code: isAbort ? "upstream_timeout" : "upstream_fetch_error",
            },
          }),
          { status: 502, headers: { "Content-Type": "application/json" } },
        );
      }
      clearTimeout(tid);
      const upstreamLatencyMs = Math.round(performance.now() - t0);
      trace({
        kind: "chat_completion",
        model,
        stream: true,
        status: upstream.status,
        upstream_latency_ms: upstreamLatencyMs,
        normalized: normalized.changed ? normalized.reason : undefined,
        k: 1,
      });
      const passthroughHeaders = new Headers();
      for (const [hk, v] of upstream.headers) {
        if (
          ![
            "transfer-encoding",
            "connection",
            "keep-alive",
            "content-length",
          ].includes(hk.toLowerCase())
        ) {
          passthroughHeaders.set(hk, v);
        }
      }
      return new Response(upstream.body, {
        status: upstream.status,
        headers: passthroughHeaders,
      });
    }

    // Non-stream K=1 path. With strategy=router, escalate to gpt-5-mini
    // when the cheap-base score falls below ESCALATE_THRESHOLD. This is
    // the SHIP config: K=1 baseline latency (~2.2s P50 per F-E3) +
    // single-call router safety valve (~$0.005/escalation per spend
    // breakdown). No wait-all penalty.
    const k1Strategy = (
      req.headers.get("x-cheapllm-strategy")
      ?? aliasRouting?.forced_strategy
      ?? DEFAULT_STRATEGY
    ).toLowerCase();
    const k1T0 = performance.now();
    const r = await singleUpstreamCall(bodyToForward);
    if (r.error) {
      trace({
        kind: "chat_completion",
        model,
        stream: false,
        status: 0,
        upstream_latency_ms: r.latency_ms,
        error: r.error,
        normalized: normalized.changed ? normalized.reason : undefined,
        k: 1,
      });
      return new Response(
        JSON.stringify({
          error: {
            message: `upstream error: ${r.error}`,
            type: "upstream_error",
            code: r.error.startsWith("timeout") ? "upstream_timeout" : "upstream_fetch_error",
          },
        }),
        { status: 502, headers: { "Content-Type": "application/json" } },
      );
    }

    let winner = r;
    let winnerScore = scoreUpstream(r);
    let escalated = false;
    let escalation_model: string | undefined;
    let escalation_score: number | undefined;
    if (k1Strategy === "router" && winnerScore < ESCALATE_THRESHOLD) {
      // Build escalation request: same messages, override model
      let escBody = bodyToForward;
      try {
        const p = JSON.parse(bodyToForward) as Record<string, unknown>;
        p.model = ESCALATE_MODEL;
        escBody = JSON.stringify(p);
      } catch {}
      if (escBody !== bodyToForward) {
        const escResult = await singleUpstreamCall(escBody);
        const escScore = scoreUpstream(escResult);
        escalation_model = ESCALATE_MODEL;
        escalation_score = escScore;
        if (escResult.ok && escScore > winnerScore) {
          winner = escResult;
          winnerScore = escScore;
          escalated = true;
        }
      }
    }
    const k1Latency = Math.round(performance.now() - k1T0);

    // Apply verify hook (atom 0008 enforcement) unless caller opted out
    const k1HookOff = req.headers.get(VERIFY_HOOK_HEADER_OFF) === "1";
    const k1Hook = k1HookOff
      ? { text: winner.text, applied: false }
      : maybeApplyVerifyHook(winner.text);

    trace({
      kind: "chat_completion",
      model,
      stream: false,
      status: winner.status,
      upstream_latency_ms: k1Latency,
      prompt_tokens: winner.parsed?.usage?.prompt_tokens,
      completion_tokens: winner.parsed?.usage?.completion_tokens,
      normalized: normalized.changed ? normalized.reason : undefined,
      k: 1,
      strategy: k1Strategy,
      escalation_model,
      escalation_score,
      escalated,
      winner_score: winnerScore,
      verify_hook_applied: k1Hook.applied,
      verify_paths: k1Hook.paths_verified,
    });
    return new Response(k1Hook.text, {
      status: winner.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  const headerStrategy = req.headers.get("x-cheapllm-strategy");
  const aliasStrategy = aliasRouting?.forced_strategy;
  const strategyEarly = (
    headerStrategy ?? aliasStrategy ?? DEFAULT_STRATEGY
  ).toLowerCase();
  if (strategyEarly === "fast" && k >= 2) {
    // S3/C2: race-K. Fire K parallel calls; return as soon as one
    // produces a "good enough" response (score >= MIN_RACE_SCORE).
    // Cancel remaining via AbortController. If all K return without
    // any good-enough sample, pick highest scorer (fallback to
    // best-of-K behavior).
    const MIN_RACE_SCORE = parseInt(process.env.CHEAPLLM_RACE_MIN_SCORE ?? "550", 10);
    const raceT0 = performance.now();
    const acs = Array.from({ length: k }, () => new AbortController());
    const calls = acs.map((ac) => singleUpstreamCall(bodyToForward, ac));
    let raced: UpstreamResult | null = null;
    let racedScore = 0;
    let raceSettled = false;
    // Use a promise that resolves on first good-enough OR all-settled.
    await new Promise<void>((resolve) => {
      let settledCount = 0;
      calls.forEach((p, i) => {
        p.then((r) => {
          settledCount += 1;
          const s = scoreUpstream(r);
          if (!raceSettled && s >= MIN_RACE_SCORE) {
            raceSettled = true;
            raced = r;
            racedScore = s;
            // Cancel the others
            acs.forEach((ac, j) => { if (j !== i) ac.abort(); });
            resolve();
          } else if (settledCount === k && !raceSettled) {
            resolve();
          }
        }).catch(() => {
          settledCount += 1;
          if (settledCount === k && !raceSettled) resolve();
        });
      });
    });
    const raceLatency = Math.round(performance.now() - raceT0);
    // If no good-enough winner from race, fall back: collect all the
    // ones that already settled (Promise.allSettled-style).
    if (!raceSettled) {
      const all = await Promise.all(calls.map((p) => p.catch((e: any) => ({
        ok: false, status: 0, text: "", latency_ms: 0, error: (e as Error)?.message,
      } as UpstreamResult))));
      const scored = all.map((s) => ({ s, score: scoreUpstream(s) }));
      scored.sort((a, b) => b.score - a.score);
      raced = scored[0].s;
      racedScore = scored[0].score;
    }
    const w: UpstreamResult = raced!;
    const fastHookOff = req.headers.get(VERIFY_HOOK_HEADER_OFF) === "1";
    const fastHook = fastHookOff
      ? { text: w.text, applied: false }
      : maybeApplyVerifyHook(w.text);
    trace({
      kind: "chat_completion",
      model,
      stream: false,
      status: w.status,
      upstream_latency_ms: raceLatency,
      prompt_tokens: w.parsed?.usage?.prompt_tokens,
      completion_tokens: w.parsed?.usage?.completion_tokens,
      normalized: normalized.changed ? normalized.reason : undefined,
      k,
      strategy: "fast",
      race_winner_score: racedScore,
      race_settled_early: raceSettled,
      verify_hook_applied: fastHook.applied,
      verify_paths: fastHook.paths_verified,
    });
    return new Response(fastHook.text, {
      status: w.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  // L1 fan-out path: k >= 2, non-streaming. Issue K parallel calls,
  // pick the highest-scoring response.
  const fanT0 = performance.now();
  const samples = await Promise.all(
    Array.from({ length: k }, () => singleUpstreamCall(bodyToForward)),
  );
  const fanLatency = Math.round(performance.now() - fanT0);
  const scored = samples.map((s) => ({ s, score: scoreUpstream(s) }));
  scored.sort((a, b) => b.score - a.score);
  let winner = scored[0].s;
  let winnerScore = scored[0].score;

  // S2/A2 router: if strategy=router AND max-score is below threshold,
  // escalate this turn to ESCALATE_MODEL. Compare to current winner.
  const strategy = (req.headers.get("x-cheapllm-strategy") ?? DEFAULT_STRATEGY).toLowerCase();
  let escalated = false;
  let escalation_model: string | undefined;
  let escalation_score: number | undefined;
  if (strategy === "router" && winnerScore < ESCALATE_THRESHOLD) {
    // Build escalation request: same messages, override model to escalation tier
    let escalationBody = bodyToForward;
    try {
      const p = JSON.parse(bodyToForward) as Record<string, unknown>;
      p.model = ESCALATE_MODEL;
      escalationBody = JSON.stringify(p);
    } catch {
      // Body wasn't parseable — escalation can't override model; skip.
    }
    if (escalationBody !== bodyToForward) {
      const escResult = await singleUpstreamCall(escalationBody);
      const escScore = scoreUpstream(escResult);
      escalation_model = ESCALATE_MODEL;
      escalation_score = escScore;
      if (escResult.ok && escScore > winnerScore) {
        winner = escResult;
        winnerScore = escScore;
        escalated = true;
      }
    }
  }

  // Aggregated trace: report all K samples' summary + escalation + winner.
  const summed_in = samples.reduce(
    (sum, s) => sum + (s.parsed?.usage?.prompt_tokens ?? 0),
    0,
  );
  const summed_out = samples.reduce(
    (sum, s) => sum + (s.parsed?.usage?.completion_tokens ?? 0),
    0,
  );
  const totalLatency = Math.round(performance.now() - fanT0);
  trace({
    kind: "chat_completion",
    model,
    stream: false,
    status: winner.status,
    upstream_latency_ms: totalLatency,
    prompt_tokens: summed_in,         // total billed across K (escalation tokens counted in own row if upstream included usage)
    completion_tokens: summed_out,
    normalized: normalized.changed ? normalized.reason : undefined,
    k,
    k_scores: scored.map((x) => x.score),
    k_latencies: samples.map((s) => s.latency_ms),
    k_statuses: samples.map((s) => s.status),
    strategy,
    escalation_model,
    escalation_score,
    escalated,
    winner_score: winnerScore,
    verify_hook_applied: undefined as boolean | undefined,  // filled below
    verify_paths: undefined as string[] | undefined,        // filled below
  });
  const fanHookOff = req.headers.get(VERIFY_HOOK_HEADER_OFF) === "1";
  const fanHook = fanHookOff
    ? { text: winner.text, applied: false }
    : maybeApplyVerifyHook(winner.text);
  if (fanHook.applied) {
    trace({
      kind: "verify_hook_post",
      paths_verified: fanHook.paths_verified,
    });
  }
  return new Response(fanHook.text, {
    status: winner.status,
    headers: { "Content-Type": "application/json" },
  });
}

async function forwardModels(req: Request): Promise<Response> {
  const t0 = performance.now();
  const ac = new AbortController();
  const tid = setTimeout(() => ac.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const upstream = await fetch(`${OPENROUTER_BASE}/models`, {
      headers: upstreamHeaders(),
      signal: ac.signal,
    });
    clearTimeout(tid);
    const ms = Math.round(performance.now() - t0);
    trace({
      kind: "models_list",
      status: upstream.status,
      upstream_latency_ms: ms,
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (e) {
    clearTimeout(tid);
    const isAbort = (e as Error).name === "AbortError";
    return new Response(
      JSON.stringify({
        error: {
          message: isAbort
            ? `upstream timeout`
            : `upstream fetch error: ${(e as Error).message}`,
          type: "upstream_error",
        },
      }),
      { status: 502, headers: { "Content-Type": "application/json" } },
    );
  }
}

const server = Bun.serve({
  port: PORT,
  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ ok: true, version: "0.1.0-h0a" }), {
        headers: { "Content-Type": "application/json" },
      });
    }
    if (url.pathname === "/v1/chat/completions" && req.method === "POST") {
      return forwardChatCompletion(req);
    }
    if (url.pathname === "/v1/models" && req.method === "GET") {
      return forwardModels(req);
    }
    return new Response(
      JSON.stringify({
        error: { message: `unknown route ${req.method} ${url.pathname}`, type: "not_found" },
      }),
      { status: 404, headers: { "Content-Type": "application/json" } },
    );
  },
});

trace({ kind: "startup", port: PORT, upstream: OPENROUTER_BASE });
