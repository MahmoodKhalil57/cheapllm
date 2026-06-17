// Phase 0 cell runner. 4 cells × 5 tasks = 20 calls. Total budget < $2.
// Every row is runtime-anchored (atom 0008): model_id, variant, task_id,
// raw_output, pass, evidence, latency_ms, usage. Falsifier verdict
// rendered at the end against the pre-registered thresholds in README.

import { TASKS as TASKS_V1 } from "./tasks.ts";
import { TASKS as TASKS_V2 } from "./tasks_v2.ts";
import type { Task, GradeResult } from "./tasks.ts";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

// ---- config ----
// OpenRouter is the default endpoint. Three cheap-fast-reliable bases
// triangulate across vendors (M02 generate-before-select + M07 audit
// against OpenAI lock-in). Override the BASES list via CHEAPLLM_BASES
// env (comma-separated openrouter IDs).
const ENDPOINT = process.env.OPENAI_BASE_URL ?? "https://openrouter.ai/api/v1";

type Base = { id: string; short: string };
const DEFAULT_BASES: Base[] = [
  { id: "google/gemini-2.5-flash-lite", short: "gemini-fl" },
  { id: "deepseek/deepseek-v4-flash",   short: "deepseek-fl" },
  { id: "openai/gpt-5-nano",            short: "gpt5-nano" },
];
const BASES: Base[] = process.env.CHEAPLLM_BASES
  ? process.env.CHEAPLLM_BASES.split(",").map(s => {
      const id = s.trim();
      return { id, short: id.split("/").pop()!.replace(/[^a-z0-9-]/gi, "-") };
    })
  : DEFAULT_BASES;

// Rough per-1M-token costs for cost estimation only. OpenRouter returns
// actual `usage`. M07 audit: prices drift — verify against
// https://openrouter.ai/api/v1/models if the bill looks off. Pulled
// 2026-05-02 from the live /models endpoint.
const PRICING: Record<string, { in: number; out: number }> = {
  "google/gemini-2.5-flash-lite": { in: 0.10, out: 0.40 },
  "deepseek/deepseek-v4-flash":   { in: 0.14, out: 0.28 },
  "openai/gpt-5-nano":   { in: 0.05, out: 0.40 },
  "openai/gpt-5-mini":   { in: 0.25, out: 2.00 },
  "openai/gpt-5":        { in: 1.25, out: 10.00 },
  "google/gemini-2.5-flash":      { in: 0.30, out: 2.50 },
  "anthropic/claude-haiku-4.5":   { in: 1.00, out: 5.00 },
  "qwen/qwen3.6-35b-a3b":         { in: 0.16, out: 0.97 },
};

type Variant = "raw" | "substrate";
type Cell = { model: string; variant: Variant; label: string };

const CELLS: Cell[] = BASES.flatMap(b => [
  { model: b.id, variant: "raw" as Variant,       label: `${b.short}_raw` },
  { model: b.id, variant: "substrate" as Variant, label: `${b.short}_substrate` },
]);

const RAW_PROMPT       = readFileSync(new URL("../prompts/raw.md", import.meta.url), "utf8");
const SUBSTRATE_PROMPT = readFileSync(new URL("../prompts/substrate.md", import.meta.url), "utf8");

// ---- CLI flags ----
const args = process.argv.slice(2);
function flag(name: string): string | undefined {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
}
const onlyCell = flag("cell");
const onlyTask = flag("task");
const samples = Math.max(1, parseInt(flag("n") ?? "1", 10));
const tasksSet = flag("tasks") ?? "v1"; // "v1" (Phase 0) or "v2" (Phase 0.1)
const dryRun = args.includes("--dry");

const TASKS: Task[] =
  tasksSet === "v2" ? TASKS_V2 :
  tasksSet === "v1" ? TASKS_V1 :
  (() => { console.error(`unknown --tasks ${tasksSet} (expected v1|v2)`); process.exit(2); })();

// ---- API call ----
async function callModel(model: string, system: string, user: string): Promise<{
  text: string;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number;
  error?: string;
}> {
  const apiKey = process.env.OPENROUTER_API_KEY ?? process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY (or OPENAI_API_KEY) not set");
  const body: Record<string, unknown> = {
    model,
    messages: [
      ...(system ? [{ role: "system", content: system }] : []),
      { role: "user", content: user },
    ],
  };
  // Newer OpenAI reasoning-tier models reject temperature/top_p; same
  // is true for some Gemini reasoning variants. M07 audit: the right
  // default depends on the model. Skip temperature for OpenAI gpt-5*
  // (reasoning); send temperature=0 for everyone else (Gemini Flash,
  // DeepSeek, etc., all accept it and benefit from determinism).
  const isReasoningModel = /(?:^|\/)gpt-5/.test(model);
  if (!isReasoningModel) body.temperature = 0;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  };
  // OpenRouter optional headers for analytics + leaderboard ranking.
  // No-op for direct OpenAI; harmless to send unconditionally.
  if (ENDPOINT.includes("openrouter.ai")) {
    headers["HTTP-Referer"] = "https://github.com/local/cheapllm";
    headers["X-Title"] = "cheapllm-phase0";
  }
  // 90s hard timeout per call. Without this, a hung TCP connection
  // (e.g., post-suspend) freezes the runner forever — empirically
  // observed during Phase 0.1 when the laptop was suspended mid-run.
  const timeoutMs = parseInt(process.env.CHEAPLLM_TIMEOUT_MS ?? "90000", 10);
  const ac = new AbortController();
  const tid = setTimeout(() => ac.abort(), timeoutMs);
  const t0 = performance.now();
  let r: Response;
  try {
    r = await fetch(`${ENDPOINT}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: ac.signal,
    });
  } catch (e) {
    clearTimeout(tid);
    const latencyMs = Math.round(performance.now() - t0);
    const isAbort = (e as Error).name === "AbortError";
    return {
      text: "", promptTokens: 0, completionTokens: 0, latencyMs,
      error: isAbort ? `timeout after ${timeoutMs}ms` : `fetch error: ${(e as Error).message}`,
    };
  }
  clearTimeout(tid);
  const latencyMs = Math.round(performance.now() - t0);
  if (!r.ok) {
    const errText = await r.text().catch(() => "<unreadable>");
    return { text: "", promptTokens: 0, completionTokens: 0, latencyMs, error: `HTTP ${r.status}: ${errText.slice(0, 300)}` };
  }
  const j = (await r.json()) as {
    choices?: { message?: { content?: string } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  return {
    text: j.choices?.[0]?.message?.content ?? "",
    promptTokens: j.usage?.prompt_tokens ?? 0,
    completionTokens: j.usage?.completion_tokens ?? 0,
    latencyMs,
  };
}

// ---- main ----
type Row = {
  cell: string;
  model: string;
  variant: Variant;
  task_id: string;
  sample: number;
  pass: boolean;
  evidence: string;
  raw_output: string;
  prompt_tokens: number;
  completion_tokens: number;
  latency_ms: number;
  cost_usd: number;
  error?: string;
  ts: string;
};

async function runOne(cell: Cell, task: Task, sampleIdx: number): Promise<Row> {
  const system = cell.variant === "raw" ? RAW_PROMPT : SUBSTRATE_PROMPT;
  const out = await callModel(cell.model, system, task.prompt);
  let grade: GradeResult = { pass: false, evidence: "(not graded: api error)" };
  if (!out.error) {
    try {
      grade = await task.grade(out.text);
    } catch (e) {
      grade = { pass: false, evidence: `grader exception: ${(e as Error).message}` };
    }
  }
  const p = PRICING[cell.model] ?? { in: 0, out: 0 };
  const cost = (out.promptTokens / 1e6) * p.in + (out.completionTokens / 1e6) * p.out;
  return {
    cell: cell.label,
    model: cell.model,
    variant: cell.variant,
    task_id: task.id,
    sample: sampleIdx,
    pass: grade.pass,
    evidence: grade.evidence,
    raw_output: out.text,
    prompt_tokens: out.promptTokens,
    completion_tokens: out.completionTokens,
    latency_ms: out.latencyMs,
    cost_usd: cost,
    error: out.error,
    ts: new Date().toISOString(),
  };
}

function summarize(rows: Row[]): string {
  const byCell = new Map<string, Row[]>();
  for (const r of rows) {
    if (!byCell.has(r.cell)) byCell.set(r.cell, []);
    byCell.get(r.cell)!.push(r);
  }
  const score = (label: string) => {
    const cellRows = byCell.get(label) ?? [];
    const passes = cellRows.filter(r => r.pass).length;
    const n = cellRows.length;
    return { passes, n, pct: n ? (passes / n) * 100 : 0 };
  };

  // Pre-registered thresholds (see README Phase 0 falsifier).
  const LIFT_THRESHOLD = 8;        // pp absolute lift required
  const ABS_THRESHOLD  = 60;       // % substrate-cell pass rate floor

  type BaseVerdict = {
    base: Base;
    raw: ReturnType<typeof score>;
    sub: ReturnType<typeof score>;
    lift: number;
    qualifies: boolean;
    reason: string;
  };

  const perBase: BaseVerdict[] = BASES.map(b => {
    const raw = score(`${b.short}_raw`);
    const sub = score(`${b.short}_substrate`);
    const lift = sub.pct - raw.pct;
    const liftOk = lift >= LIFT_THRESHOLD;
    const absOk  = sub.pct >= ABS_THRESHOLD;
    const qualifies = liftOk && absOk;
    let reason = "QUALIFIES for Phase 1";
    if (!liftOk && !absOk) reason = `lift ${lift.toFixed(1)}pp < ${LIFT_THRESHOLD}pp AND abs ${sub.pct.toFixed(1)}% < ${ABS_THRESHOLD}%`;
    else if (!liftOk)      reason = `lift ${lift.toFixed(1)}pp < ${LIFT_THRESHOLD}pp threshold`;
    else if (!absOk)       reason = `abs substrate score ${sub.pct.toFixed(1)}% < ${ABS_THRESHOLD}% floor`;
    return { base: b, raw, sub, lift, qualifies, reason };
  });

  const qualified = perBase.filter(v => v.qualifies);
  const winner = qualified.sort((a, b) => b.sub.pct - a.sub.pct)[0];

  const overall = winner
    ? `OVERALL GREEN: Phase 1 green-lit. Highest-substrate qualifier: **${winner.base.id}** (substrate ${winner.sub.pct.toFixed(1)}%, lift +${winner.lift.toFixed(1)}pp).`
    : `OVERALL RED: no base qualified. Substrate-amplification thesis fails on this slice — write Khazīna atom 0016 about the failure shape.`;

  const totalCost = rows.reduce((s, r) => s + r.cost_usd, 0);

  const cellRows: string[] = [];
  for (const v of perBase) {
    cellRows.push(`| ${v.base.short}_raw       | ${v.base.id} | raw       | ${v.raw.passes} | ${v.raw.n} | ${v.raw.pct.toFixed(1)}% |`);
    cellRows.push(`| ${v.base.short}_substrate | ${v.base.id} | substrate | ${v.sub.passes} | ${v.sub.n} | ${v.sub.pct.toFixed(1)}% |`);
  }

  const liftRows = perBase.map(v =>
    `- **${v.base.short}**: raw ${v.raw.pct.toFixed(1)}% → substrate ${v.sub.pct.toFixed(1)}%  (lift **${v.lift >= 0 ? "+" : ""}${v.lift.toFixed(1)}pp**) — ${v.qualifies ? "✅" : "❌"} ${v.reason}`
  );

  const lines = [
    `# Phase 0 results — ${new Date().toISOString()}`,
    ``,
    `## Cell scores`,
    ``,
    `| Cell | Model | Variant | Pass | n | % |`,
    `| ---- | ----- | ------- | ---- | - | - |`,
    ...cellRows,
    ``,
    `## Per-base lifts (threshold: lift ≥ +${LIFT_THRESHOLD}pp AND abs ≥ ${ABS_THRESHOLD}%)`,
    ``,
    ...liftRows,
    ``,
    `## Verdict (pre-registered, README falsifier)`,
    ``,
    `- ${overall}`,
    ``,
    `## Spend`,
    ``,
    `- estimated total: **$${totalCost.toFixed(4)}**`,
    ``,
    `## Per-task fail evidence`,
    ``,
    ...rows.filter(r => !r.pass).map(r =>
      `- **${r.cell} / ${r.task_id}**: ${r.error ? `error=${r.error}` : r.evidence.slice(0, 240)}`
    ),
  ];
  return lines.join("\n");
}

async function main() {
  if (!process.env.OPENROUTER_API_KEY && !process.env.OPENAI_API_KEY && !dryRun) {
    console.error("OPENROUTER_API_KEY (or OPENAI_API_KEY) not set. Pass --dry to validate the harness without spending.");
    process.exit(2);
  }
  const cells = onlyCell ? CELLS.filter(c => c.label === onlyCell) : CELLS;
  const tasks = onlyTask ? TASKS.filter(t => t.id === onlyTask) : TASKS;
  if (cells.length === 0) { console.error(`no cell matches --cell ${onlyCell}`); process.exit(2); }
  if (tasks.length === 0) { console.error(`no task matches --task ${onlyTask}`); process.exit(2); }
  console.error(`Plan: ${cells.length} cells × ${tasks.length} tasks × ${samples} sample(s) = ${cells.length * tasks.length * samples} calls.`);

  if (dryRun) {
    // Validate that graders run against canned bad input without crashing.
    for (const t of tasks) {
      const g = await t.grade("```\n# placeholder\n```");
      console.error(`[dry] ${t.id}: pass=${g.pass} evidence-prefix=${g.evidence.slice(0, 100)}`);
    }
    console.error("Dry-run validation complete. No API calls made.");
    return;
  }

  const rows: Row[] = [];
  for (const cell of cells) {
    for (const task of tasks) {
      for (let s = 0; s < samples; s++) {
        const tag = samples > 1 ? `${task.id}#${s + 1}` : task.id;
        process.stderr.write(`▸ ${cell.label} / ${tag} ... `);
        const row = await runOne(cell, task, s);
        rows.push(row);
        process.stderr.write(`${row.pass ? "PASS" : "FAIL"}  (${row.latency_ms}ms, $${row.cost_usd.toFixed(4)})\n`);
      }
    }
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const jsonlPath = `results/run_${stamp}.jsonl`;
  const mdPath    = `results/run_${stamp}.md`;
  writeFileSync(jsonlPath, rows.map(r => JSON.stringify(r)).join("\n") + "\n");
  const summary = summarize(rows);
  writeFileSync(mdPath, summary);
  console.error(`\nWrote ${jsonlPath}\nWrote ${mdPath}\n`);
  console.log(summary);
}

main().catch(e => { console.error(e); process.exit(1); });
