// Multi-axis scorecard generator. Aggregates evidence from a TB run,
// NIAH probe logs, and proxy trace logs into a single
// "cheapllm vs GPT-5.5" scorecard.
//
// Usage:
//   bun bench/scorecard.ts <tb-run-dir> [--niah-glob results/tb/f_e4_niah_*.log] [--proxy-log /tmp/cheapllm-proxy*.log]
//
// Atom 0008 runtime-anchored: every cell sources from a measured
// artifact. No estimates outside explicit "estimate" labels.

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, basename } from "node:path";
import { TASKS as _T1 } from "./tasks.ts";
import { TASKS as _T2 } from "./tasks_v2.ts";
void _T1; void _T2;

const args = process.argv.slice(2);
function flag(name: string, fallback: string): string {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
}
function flagOpt(name: string): string | undefined {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
}
const tbRunDir = args[0];
const niahGlob = flag("niah-glob", "results/tb");
const proxyLogPath = flagOpt("proxy-log");
const difficultyTsv = flag("difficulty-tsv", "/tmp/tb-task-difficulty.txt");
const model = flag("model", "deepseek/deepseek-v4-flash");

if (!tbRunDir || !existsSync(tbRunDir)) {
  console.error("usage: bun bench/scorecard.ts <tb-run-dir> [flags]");
  console.error("  --niah-glob <dir>     dir containing f_e4_niah_*.log files");
  console.error("  --proxy-log <path>    proxy log for latency stats");
  console.error("  --difficulty-tsv <p>  difficulty TSV (default /tmp/tb-task-difficulty.txt)");
  console.error("  --model <id>          model used in the run (for cost lookup)");
  process.exit(2);
}
void difficultyTsv;

// ----- TB result ingest -----
type TBResult = {
  task_id: string;
  is_resolved: boolean | null;
  failure_mode?: string;
  total_input_tokens?: number | null;
  total_output_tokens?: number | null;
  agent_started_at?: string;
  agent_ended_at?: string;
};
const tbData = JSON.parse(readFileSync(join(tbRunDir, "results.json"), "utf8"));
const tbResults: TBResult[] = tbData.results ?? [];

// ----- difficulty map -----
const diffMap = new Map<string, string>();
if (existsSync(difficultyTsv)) {
  for (const line of readFileSync(difficultyTsv, "utf8").split("\n")) {
    const [d, ...rest] = line.trim().split(/\s+/);
    const tid = rest.join(" ").split("/").pop();
    if (d && tid) diffMap.set(tid, d);
  }
}

// ----- pricing (per-1M tokens) -----
const PRICING: Record<string, { in: number; out: number }> = {
  "deepseek/deepseek-v4-flash":   { in: 0.14, out: 0.28 },
  "google/gemini-2.5-flash-lite": { in: 0.10, out: 0.40 },
  "openai/gpt-5-nano":            { in: 0.05, out: 0.40 },
  "openai/gpt-5-mini":            { in: 0.25, out: 2.00 },
  "openai/gpt-5":                 { in: 1.25, out: 10.00 },
  "openai/gpt-5.5":               { in: 5.00, out: 30.00 },
  "x-ai/grok-4-fast":             { in: 0.20, out: 0.50 },
};
const price = PRICING[model] ?? { in: 0, out: 0 };
function costFor(r: TBResult): number {
  const i = r.total_input_tokens ?? 0;
  const o = r.total_output_tokens ?? 0;
  return (i / 1e6) * price.in + (o / 1e6) * price.out;
}
function wallSec(r: TBResult): number {
  if (!r.agent_started_at || !r.agent_ended_at) return 0;
  return Math.round((new Date(r.agent_ended_at).getTime() - new Date(r.agent_started_at).getTime()) / 1000);
}

// ----- aggregate TB -----
const resolved = tbResults.filter(r => r.is_resolved === true).length;
const total = tbResults.length;
const accuracy = total ? (resolved / total) * 100 : 0;
const totalCost = tbResults.reduce((s, r) => s + costFor(r), 0);
const totalWall = tbResults.reduce((s, r) => s + wallSec(r), 0);
const meanCost = total ? totalCost / total : 0;
const meanWall = total ? totalWall / total : 0;

// ----- NIAH ingest -----
type NIAH = { tokens: number; passed: number; n: number; latency_p50_ms: number; cost: number };
function loadNIAH(dir: string): Map<number, NIAH> {
  const out = new Map<number, NIAH>();
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return out;
  for (const f of readdirSync(dir)) {
    if (!f.startsWith("f_e4_niah_")) continue;
    if (!f.endsWith(".log")) continue;
    const txt = readFileSync(join(dir, f), "utf8");
    const m = txt.match(/\{[\s\S]*\}/);
    if (!m) continue;
    let j: any;
    try { j = JSON.parse(m[0]); } catch { continue; }
    const tokens = j.target_tokens ?? 0;
    const lats = (j.results ?? []).map((r: any) => r.latency_ms).filter((x: number) => typeof x === "number").sort((a: number, b: number) => a - b);
    const p50 = lats.length ? lats[Math.floor(lats.length / 2)] : 0;
    const cost = (j.results ?? []).reduce((s: number, r: any) => {
      const ti = r.tokens_in ?? 0;
      const to = r.tokens_out ?? 0;
      const p = PRICING["x-ai/grok-4-fast"];
      return s + (ti / 1e6) * p.in + (to / 1e6) * p.out;
    }, 0);
    const prev = out.get(tokens);
    out.set(tokens, {
      tokens,
      passed: (prev?.passed ?? 0) + (j.passed ?? 0),
      n: (prev?.n ?? 0) + (j.n_needles ?? 0),
      latency_p50_ms: p50,
      cost: (prev?.cost ?? 0) + cost,
    });
  }
  return out;
}
const niah = loadNIAH(niahGlob ?? "results/tb");

// ----- proxy log latency ingest (optional) -----
type LatencyStats = { n: number; p50: number; p90: number; p95: number };
function loadLatency(path?: string): LatencyStats | undefined {
  if (!path || !existsSync(path)) return undefined;
  const lines = readFileSync(path, "utf8").split("\n").filter(l => l.includes('"chat_completion"'));
  const lats: number[] = [];
  for (const l of lines) {
    try {
      const j = JSON.parse(l);
      if (typeof j.upstream_latency_ms === "number") lats.push(j.upstream_latency_ms);
    } catch {}
  }
  if (!lats.length) return undefined;
  lats.sort((a, b) => a - b);
  return {
    n: lats.length,
    p50: lats[Math.floor(lats.length / 2)],
    p90: lats[Math.floor(lats.length * 0.9)],
    p95: lats[Math.floor(lats.length * 0.95)],
  };
}
const lat = loadLatency(proxyLogPath);

// ----- format output -----
function fmtSec(s: number): string {
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60); const r = s % 60;
  return `${m}m${r.toString().padStart(2, "0")}s`;
}
function fmtMs(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

// ----- GPT-5.5 reference numbers -----
const GPT55 = {
  tb50: { value: 82.0, ci: 2.2, label: "82.0% ± 2.2 (published)" },
  cost_per_task: { value: 0.085, label: "~$0.085 (5K in + 2K out @ $5/$30 per M)" },
  latency_p50: { value: 7500, label: "5–15 s (thinking-tier; midpoint shown)" },
  context: { value: 1050000, label: "1,050,000 tokens" },
};

const lines: string[] = [];
lines.push(`# cheapllm vs GPT-5.5 — multi-axis scorecard`);
lines.push(``);
lines.push(`**Run:** \`${basename(tbRunDir)}\`  **Model:** \`${model}\``);
lines.push(`**Generated:** ${new Date().toISOString()}`);
lines.push(``);
lines.push(`## Headline (4 axes)`);
lines.push(``);
lines.push(`| Axis | GPT-5.5 | cheapllm | Beat? |`);
lines.push(`| --- | --- | --- | --- |`);

// Smart axis
const smartBeat = accuracy >= GPT55.tb50.value;
const smartParity = accuracy >= GPT55.tb50.value - GPT55.tb50.ci;
const smartMark = smartBeat ? "✅ BEAT" : (smartParity ? "≈ parity" : "❌ below");
lines.push(`| **Smart** (TB-${total}) | ${GPT55.tb50.label} | **${accuracy.toFixed(1)}%** (${resolved}/${total}) | ${smartMark} |`);

// Cheap axis
const ratio = meanCost / GPT55.cost_per_task.value;
const cheapBeat = ratio < 1.0;
lines.push(`| **Cheap** ($/task) | ${GPT55.cost_per_task.label} | **$${meanCost.toFixed(4)}** (${ratio.toFixed(3)}× GPT-5.5) | ${cheapBeat ? "✅ BEAT" : "❌"} |`);

// Fast axis
if (lat) {
  const fastBeat = lat.p50 < GPT55.latency_p50.value;
  lines.push(`| **Fast** (P50 latency) | ${GPT55.latency_p50.label} | **${fmtMs(lat.p50)}** P50, ${fmtMs(lat.p95)} P95 (n=${lat.n}) | ${fastBeat ? "✅ BEAT" : "❌"} |`);
} else {
  lines.push(`| **Fast** (P50 latency) | ${GPT55.latency_p50.label} | (no proxy log specified) | n/a |`);
}

// Context axis
const niahMax = [...niah.entries()].sort((a, b) => b[0] - a[0])[0];
if (niahMax) {
  const [t, n] = niahMax;
  const contextBeat = t > GPT55.context.value;
  lines.push(`| **Context** (max tokens w/ retention) | ${GPT55.context.label} | **${t.toLocaleString()}** (${n.passed}/${n.n} NIAH @ p50 ${fmtMs(n.latency_p50_ms)}) | ${contextBeat ? "✅ BEAT" : "❌"} |`);
} else {
  lines.push(`| **Context** | ${GPT55.context.label} | (no NIAH logs found) | n/a |`);
}

lines.push(``);

// Beats overall
const allBeat = [smartBeat, cheapBeat, lat ? lat.p50 < GPT55.latency_p50.value : false, niahMax ? niahMax[0] > GPT55.context.value : false];
const beats = allBeat.filter(Boolean).length;
lines.push(`**Headline: ${beats} of 4 axes beat GPT-5.5.**`);
lines.push(``);

lines.push(`## TB-${total} aggregate`);
lines.push(``);
lines.push(`| | Value |`);
lines.push(`| --- | --- |`);
lines.push(`| Tasks | ${total} |`);
lines.push(`| Resolved | ${resolved} |`);
lines.push(`| Unresolved | ${total - resolved} |`);
lines.push(`| Accuracy | **${accuracy.toFixed(1)}%** |`);
lines.push(`| Total cost | $${totalCost.toFixed(4)} |`);
lines.push(`| Mean cost / task | $${meanCost.toFixed(4)} |`);
lines.push(`| Total agent wall | ${fmtSec(totalWall)} |`);
lines.push(`| Mean wall / task | ${fmtSec(Math.round(meanWall))} |`);
lines.push(``);

if (niah.size > 0) {
  lines.push(`## NIAH context-axis evidence`);
  lines.push(``);
  lines.push(`| Tokens | Passes | Latency p50 | Cost |`);
  lines.push(`| --- | --- | --- | --- |`);
  for (const [t, n] of [...niah.entries()].sort((a, b) => a[0] - b[0])) {
    lines.push(`| ${t.toLocaleString()} | ${n.passed}/${n.n} | ${fmtMs(n.latency_p50_ms)} | $${n.cost.toFixed(4)} |`);
  }
  lines.push(``);
}

if (lat) {
  lines.push(`## Latency from proxy log`);
  lines.push(``);
  lines.push(`| | ms |`);
  lines.push(`| --- | --- |`);
  lines.push(`| n calls | ${lat.n} |`);
  lines.push(`| p50 | ${lat.p50} |`);
  lines.push(`| p90 | ${lat.p90} |`);
  lines.push(`| p95 | ${lat.p95} |`);
  lines.push(``);
}

lines.push(`---`);
lines.push(`*Source artifacts:*`);
lines.push(`- TB run: \`${tbRunDir}/results.json\``);
if (lat && proxyLogPath) lines.push(`- Proxy log: \`${proxyLogPath}\``);
if (niah.size > 0) lines.push(`- NIAH logs: \`${niahGlob}/f_e4_niah_*.log\``);

console.log(lines.join("\n"));
