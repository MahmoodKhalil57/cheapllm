// Summarize a Terminal-Bench run directory into a markdown scorecard.
// Usage:
//   bun bench/tb_summarize.ts <run-dir> [<task-difficulty-tsv>] [<model-pricing-id>]
//
// Inputs:
//   <run-dir>                e.g. /tmp/tb-tasks/runs/2026-05-02__12-15-18
//   <task-difficulty-tsv>    optional: lines of "<difficulty> <task_id>"
//                            (output of /tmp/tb-task-difficulty.txt). If
//                            omitted, by-difficulty split is skipped.
//   <model-pricing-id>       optional: openrouter model id for cost calc.
//                            Defaults to "deepseek/deepseek-v4-flash".
//
// Output: markdown to stdout. No mutation of the run dir.
//
// Atom 0008 (runtime-anchored): every cell commits to actually-observed
// values from the run's results.json + agent logs. No estimation.

import { readFileSync, existsSync, statSync } from "node:fs";
import { join, basename } from "node:path";

const PRICING: Record<string, { in: number; out: number }> = {
  "deepseek/deepseek-v4-flash":   { in: 0.14, out: 0.28 },
  "google/gemini-2.5-flash-lite": { in: 0.10, out: 0.40 },
  "openai/gpt-5-nano":            { in: 0.05, out: 0.40 },
  "openai/gpt-5-mini":            { in: 0.25, out: 2.00 },
};

const args = process.argv.slice(2);
if (args.length < 1) {
  console.error("usage: bun bench/tb_summarize.ts <run-dir> [<difficulty-tsv>] [<model-id>]");
  process.exit(2);
}
const runDir = args[0];
const difficultyTsv = args[1];
const modelId = args[2] ?? "deepseek/deepseek-v4-flash";

if (!existsSync(runDir)) {
  console.error(`run dir not found: ${runDir}`);
  process.exit(2);
}
const resultsPath = join(runDir, "results.json");
if (!existsSync(resultsPath)) {
  console.error(`results.json not found in ${runDir}`);
  process.exit(2);
}

type TaskResult = {
  task_id: string;
  is_resolved: boolean;
  failure_mode?: string;
  total_input_tokens?: number;
  total_output_tokens?: number;
  agent_started_at?: string;
  agent_ended_at?: string;
  trial_started_at?: string;
  trial_ended_at?: string;
  parser_results?: Record<string, string>;
};
type Results = { results?: TaskResult[]; accuracy?: number };

const data: Results = JSON.parse(readFileSync(resultsPath, "utf8"));
const results = data.results ?? [];

const difficultyMap = new Map<string, string>();
if (difficultyTsv && existsSync(difficultyTsv)) {
  for (const line of readFileSync(difficultyTsv, "utf8").split("\n")) {
    const [d, ...t] = line.trim().split(/\s+/);
    const tid = t.join("/").split("/").pop();
    if (d && tid) difficultyMap.set(tid, d);
  }
}

const price = PRICING[modelId] ?? { in: 0, out: 0 };
function costFor(r: TaskResult): number {
  const i = r.total_input_tokens ?? 0;
  const o = r.total_output_tokens ?? 0;
  return (i / 1e6) * price.in + (o / 1e6) * price.out;
}
function wallSec(start?: string, end?: string): number {
  if (!start || !end) return 0;
  return Math.round((new Date(end).getTime() - new Date(start).getTime()) / 1000);
}
function fmtSec(s: number): string {
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60); const r = s % 60;
  return `${m}m${r.toString().padStart(2, "0")}s`;
}

const totalIn = results.reduce((s, r) => s + (r.total_input_tokens ?? 0), 0);
const totalOut = results.reduce((s, r) => s + (r.total_output_tokens ?? 0), 0);
const totalCost = results.reduce((s, r) => s + costFor(r), 0);
const totalWall = results.reduce((s, r) => s + wallSec(r.agent_started_at, r.agent_ended_at), 0);
const resolved = results.filter(r => r.is_resolved).length;
const accuracy = results.length ? (resolved / results.length) * 100 : 0;

// By-difficulty split
type BucketStat = { n: number; passed: number; cost: number; wall: number };
const byDifficulty = new Map<string, BucketStat>();
for (const r of results) {
  const d = difficultyMap.get(r.task_id) ?? "unknown";
  const b = byDifficulty.get(d) ?? { n: 0, passed: 0, cost: 0, wall: 0 };
  b.n += 1;
  if (r.is_resolved) b.passed += 1;
  b.cost += costFor(r);
  b.wall += wallSec(r.agent_started_at, r.agent_ended_at);
  byDifficulty.set(d, b);
}

const lines: string[] = [];
lines.push(`# TB scorecard — ${basename(runDir)}`);
lines.push(``);
lines.push(`**Model:** \`${modelId}\` (\$${price.in.toFixed(2)}/M in, \$${price.out.toFixed(2)}/M out)`);
lines.push(`**Run dir:** \`${runDir}\``);
lines.push(``);
lines.push(`## Aggregate`);
lines.push(``);
lines.push(`| | Value |`);
lines.push(`| --- | --- |`);
lines.push(`| Tasks | ${results.length} |`);
lines.push(`| Resolved | ${resolved} |`);
lines.push(`| Unresolved | ${results.length - resolved} |`);
lines.push(`| **Accuracy** | **${accuracy.toFixed(1)}%** |`);
lines.push(`| Total input tokens | ${totalIn.toLocaleString()} |`);
lines.push(`| Total output tokens | ${totalOut.toLocaleString()} |`);
lines.push(`| Total cost (USD) | \$${totalCost.toFixed(4)} |`);
lines.push(`| Total wall (agent) | ${fmtSec(totalWall)} |`);
lines.push(`| Mean cost / task | \$${(totalCost / Math.max(1, results.length)).toFixed(4)} |`);
lines.push(`| Mean wall / task | ${fmtSec(Math.round(totalWall / Math.max(1, results.length)))} |`);
lines.push(``);

if (byDifficulty.size > 0) {
  lines.push(`## By difficulty`);
  lines.push(``);
  lines.push(`| Difficulty | n | Resolved | Accuracy | Cost | Wall |`);
  lines.push(`| --- | --- | --- | --- | --- | --- |`);
  const order = ["easy", "medium", "hard", "extreme", "unknown"];
  const sorted = [...byDifficulty.entries()].sort(
    (a, b) => order.indexOf(a[0]) - order.indexOf(b[0]),
  );
  for (const [d, b] of sorted) {
    const acc = b.n ? (b.passed / b.n) * 100 : 0;
    lines.push(
      `| ${d} | ${b.n} | ${b.passed} | ${acc.toFixed(1)}% | \$${b.cost.toFixed(4)} | ${fmtSec(b.wall)} |`,
    );
  }
  lines.push(``);
}

lines.push(`## Per-task`);
lines.push(``);
lines.push(`| Task | Diff | Resolved | In | Out | Cost | Wall | Failure mode |`);
lines.push(`| --- | --- | --- | --- | --- | --- | --- | --- |`);
for (const r of results) {
  const d = difficultyMap.get(r.task_id) ?? "?";
  const ok = r.is_resolved ? "✅" : "❌";
  const inT = (r.total_input_tokens ?? 0).toLocaleString();
  const outT = (r.total_output_tokens ?? 0).toLocaleString();
  const cost = costFor(r);
  const w = wallSec(r.agent_started_at, r.agent_ended_at);
  const fm = (!r.is_resolved && r.failure_mode && r.failure_mode !== "unset") ? r.failure_mode : "—";
  lines.push(
    `| \`${r.task_id}\` | ${d} | ${ok} | ${inT} | ${outT} | \$${cost.toFixed(4)} | ${fmtSec(w)} | ${fm} |`,
  );
}

lines.push(``);
lines.push(`---`);
lines.push(`Generated: ${new Date().toISOString()}`);
console.log(lines.join("\n"));
