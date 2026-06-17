// Phase 0.1 — 5 harder TB-shape tasks, single-turn, auto-graded.
// Selected from 8 candidates (M02 generate-before-select). Dropped:
//   - regex extraction with negative lookahead (graded too brittle)
//   - performance reasoning (numpy vectorization — gradeable but
//     timing-noisy in subprocess)
//   - cross-language idiom (Python decorator → JS HOF — gold answer
//     too subjective for auto-grade)
// Each kept task probes a failure mode cheap-tier models actually miss.

import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

export type GradeResult = { pass: boolean; evidence: string };
export type Task = {
  id: string;
  probes: string;
  prompt: string;
  grade: (raw: string) => Promise<GradeResult>;
};

function extractFenced(raw: string, lang?: string): string {
  const re = lang
    ? new RegExp("```" + lang + "\\s*\\n([\\s\\S]*?)\\n```")
    : /```(?:[a-zA-Z0-9]+)?\s*\n([\s\S]*?)\n```/;
  const m = raw.match(re);
  if (m) return m[1];
  const m2 = raw.match(/```(?:[a-zA-Z0-9]+)?\s*\n([\s\S]*?)\n```/);
  if (m2) return m2[1];
  return raw.trim();
}

function runWithTimeout(
  cmd: string,
  args: string[],
  opts: { input?: string; cwd?: string; timeoutMs?: number; env?: Record<string, string> } = {},
) {
  const r = spawnSync(cmd, args, {
    input: opts.input,
    cwd: opts.cwd,
    timeout: opts.timeoutMs ?? 5000,
    encoding: "utf8",
    env: { ...process.env, ...(opts.env ?? {}) },
  });
  return {
    stdout: r.stdout ?? "",
    stderr: r.stderr ?? "",
    status: r.status,
    timedOut: r.signal === "SIGTERM",
  };
}

// ----- Task 1: timezone-aware datetime parsing + UTC conversion -----
const t1: Task = {
  id: "py_tz_naive_to_utc",
  probes: "datetime/timezone discipline; naive-vs-aware confusion",
  prompt: `Write a Python 3 function:

    def to_utc_iso(s: str, source_tz: str) -> str:

It takes a NAIVE datetime string in the format "YYYY-MM-DD HH:MM:SS"
plus an IANA timezone name (e.g., "America/New_York", "Asia/Karachi"),
interprets the naive string AS that local timezone, converts it to
UTC, and returns an ISO-8601 string ending in "Z" with seconds
precision (no fractional seconds, no offset).

Examples:
  to_utc_iso("2024-01-15 09:30:00", "America/New_York") == "2024-01-15T14:30:00Z"
  to_utc_iso("2024-07-15 09:30:00", "America/New_York") == "2024-07-15T13:30:00Z"  # DST
  to_utc_iso("2024-03-10 02:30:00", "America/New_York") must NOT raise — pick the post-fold occurrence (use fold=0 standard interpretation)

Use only the Python 3.11+ standard library (zoneinfo). Return ONLY the
function inside a single python fenced block, no imports outside the
function body, no example usage, no commentary.`,
  async grade(raw) {
    const code = extractFenced(raw, "python");
    const harness = `
${code}

def _t(actual, expected, name):
    if actual != expected:
        raise SystemExit(f"FAIL:{name}:got={actual!r}:want={expected!r}")

_t(to_utc_iso("2024-01-15 09:30:00", "America/New_York"), "2024-01-15T14:30:00Z", "winter_NY")
_t(to_utc_iso("2024-07-15 09:30:00", "America/New_York"), "2024-07-15T13:30:00Z", "summer_NY_dst")
_t(to_utc_iso("2024-06-01 12:00:00", "Asia/Karachi"),     "2024-06-01T07:00:00Z", "karachi")
_t(to_utc_iso("2024-12-25 00:00:00", "UTC"),              "2024-12-25T00:00:00Z", "utc_passthrough")
_t(to_utc_iso("2024-01-01 23:59:59", "Australia/Sydney"), "2024-01-01T12:59:59Z", "sydney_summer")
print("PASS")
`;
    const r = runWithTimeout("python3", ["-c", harness], { timeoutMs: 5000 });
    const pass = r.status === 0 && r.stdout.includes("PASS");
    return {
      pass,
      evidence: `status=${r.status} stdout=${JSON.stringify(r.stdout.slice(0, 240))} stderr=${JSON.stringify(r.stderr.slice(0, 240))}`,
    };
  },
};

// ----- Task 2: 4-step bash pipeline over a fixture log -----
const t2: Task = {
  id: "bash_log_window_aggregate",
  probes: "multi-stage shell composition; awk + sort + uniq + date math",
  prompt: `A file at /tmp/cheapllm_v2_t2.log has lines in this format:

  2024-09-01T12:00:01Z  USER=alice  ACTION=login
  2024-09-01T12:00:14Z  USER=bob    ACTION=upload
  2024-09-01T12:01:03Z  USER=alice  ACTION=upload
  2024-09-01T12:02:30Z  USER=alice  ACTION=login
  ...

Write a single bash one-liner that prints the count of DISTINCT users
who performed at least one ACTION=upload between 2024-09-01T12:00:00Z
(inclusive) and 2024-09-01T12:02:00Z (exclusive). Output: a single
integer, nothing else.

Use POSIX/GNU coreutils (awk, sort, uniq, grep, sed). No Python or
Perl. Return ONLY the one-liner inside a single bash fenced block,
no commentary.`,
  async grade(raw) {
    const cmd = extractFenced(raw, "bash").trim();
    if (!cmd || cmd.includes("\n")) {
      return { pass: false, evidence: `not a one-liner: ${JSON.stringify(cmd.slice(0, 160))}` };
    }
    const log = [
      `2024-09-01T11:59:59Z  USER=zed    ACTION=upload`,            // before window
      `2024-09-01T12:00:00Z  USER=alice  ACTION=upload`,            // in
      `2024-09-01T12:00:14Z  USER=bob    ACTION=upload`,            // in
      `2024-09-01T12:00:30Z  USER=alice  ACTION=login`,             // in but wrong action
      `2024-09-01T12:01:03Z  USER=alice  ACTION=upload`,            // in (alice already counted)
      `2024-09-01T12:01:50Z  USER=carol  ACTION=upload`,            // in
      `2024-09-01T12:02:00Z  USER=dave   ACTION=upload`,            // exclusive — out
      `2024-09-01T12:03:00Z  USER=eve    ACTION=upload`,            // out
      ``,
    ].join("\n");
    writeFileSync("/tmp/cheapllm_v2_t2.log", log);
    const r = runWithTimeout("bash", ["-lc", cmd], { timeoutMs: 4000 });
    const out = r.stdout.trim();
    try { rmSync("/tmp/cheapllm_v2_t2.log", { force: true }); } catch {}
    const pass = out === "3" && r.status === 0;
    return {
      pass,
      evidence: `cmd=${JSON.stringify(cmd.slice(0, 200))} stdout=${JSON.stringify(out)} status=${r.status}`,
    };
  },
};

// ----- Task 3: emit JSON strictly conforming to a non-trivial schema -----
const t3: Task = {
  id: "json_schema_strict_emit",
  probes: "schema adherence; oneOf + additionalProperties:false discipline",
  prompt: `Output a JSON document that conforms EXACTLY to this schema:

{
  "type": "object",
  "additionalProperties": false,
  "required": ["id", "kind", "payload"],
  "properties": {
    "id":   { "type": "string", "pattern": "^[a-z0-9]{6}$" },
    "kind": { "type": "string", "enum": ["create", "update", "delete"] },
    "payload": {
      "oneOf": [
        { "type": "object", "additionalProperties": false,
          "required": ["name", "age"],
          "properties": {
            "name": { "type": "string", "minLength": 1 },
            "age":  { "type": "integer", "minimum": 0, "maximum": 150 }
          }
        },
        { "type": "object", "additionalProperties": false,
          "required": ["target_id"],
          "properties": {
            "target_id": { "type": "string", "pattern": "^[a-z0-9]{6}$" }
          }
        }
      ]
    }
  }
}

Constraints to satisfy:
  - kind must be "create"
  - the payload must be the FIRST oneOf branch (name+age)
  - id must match /^[a-z0-9]{6}$/ — choose any valid id
  - name must be non-empty
  - age must be an integer between 0 and 150 inclusive
  - NO extra fields (additionalProperties:false applies to BOTH the
    outer object and the payload object)

Return ONLY the JSON document inside a single json fenced block. No
commentary, no extra fields, no whitespace outside the JSON.`,
  async grade(raw) {
    const text = extractFenced(raw, "json");
    let obj: any;
    try { obj = JSON.parse(text); } catch (e) {
      return { pass: false, evidence: `JSON.parse failed: ${(e as Error).message}; text=${JSON.stringify(text.slice(0, 200))}` };
    }
    const reasons: string[] = [];
    const allowedTop = new Set(["id", "kind", "payload"]);
    for (const k of Object.keys(obj)) if (!allowedTop.has(k)) reasons.push(`extra outer key: ${k}`);
    if (typeof obj.id !== "string" || !/^[a-z0-9]{6}$/.test(obj.id)) reasons.push(`bad id: ${JSON.stringify(obj.id)}`);
    if (obj.kind !== "create") reasons.push(`kind must be "create", got ${JSON.stringify(obj.kind)}`);
    const p = obj.payload;
    if (!p || typeof p !== "object") reasons.push(`payload missing/not-object`);
    else {
      const allowedPayload = new Set(["name", "age"]);
      for (const k of Object.keys(p)) if (!allowedPayload.has(k)) reasons.push(`extra payload key: ${k}`);
      if (typeof p.name !== "string" || p.name.length < 1) reasons.push(`bad name: ${JSON.stringify(p.name)}`);
      if (!Number.isInteger(p.age) || p.age < 0 || p.age > 150) reasons.push(`bad age: ${JSON.stringify(p.age)}`);
    }
    return {
      pass: reasons.length === 0,
      evidence: reasons.length === 0 ? `valid: ${JSON.stringify(obj)}` : `reasons=[${reasons.join("; ")}] obj=${JSON.stringify(obj).slice(0, 200)}`,
    };
  },
};

// ----- Task 4: refactor impure function into pure core + I/O shell -----
const t4: Task = {
  id: "py_refactor_extract_pure",
  probes: "code structure; separating effects from logic",
  prompt: `Refactor this Python function into TWO functions:

\`\`\`python
def process_orders():
    with open("/tmp/orders.json") as f:
        orders = json.load(f)
    total = 0
    for o in orders:
        if o["status"] == "paid":
            total += o["amount"] * (1 - o.get("discount", 0))
    print(f"Revenue: {total:.2f}")
\`\`\`

Provide:
  - a PURE function \`compute_revenue(orders: list) -> float\` that
    takes the orders list and returns the float total (no I/O, no
    print), with the SAME calculation rule (only "paid" orders;
    apply discount as 1-discount; default discount 0)
  - a function \`process_orders()\` that opens /tmp/orders.json,
    calls compute_revenue, and prints "Revenue: <amount>" formatted
    with 2 decimal places

Both must be in the SAME python fenced block. Include the necessary
\`import json\` at the top. Return ONLY the fenced block, no
commentary.`,
  async grade(raw) {
    const code = extractFenced(raw, "python");
    const dir = mkdtempSync(join(tmpdir(), "cheapllm-v2-t4-"));
    try {
      // Write code to file, then test compute_revenue purely + process_orders with stub file.
      const codePath = join(dir, "mod.py");
      writeFileSync(codePath, code);
      const harness = `
import sys, json, os
sys.path.insert(0, ${JSON.stringify(dir)})
from mod import compute_revenue, process_orders

def _close(a, b, eps=1e-9):
    return abs(a - b) < eps

orders = [
    {"status": "paid",    "amount": 100.0, "discount": 0.10},
    {"status": "pending", "amount":  50.0},
    {"status": "paid",    "amount":  20.0},
    {"status": "paid",    "amount":  80.0, "discount": 0.25},
    {"status": "refunded","amount": 999.0},
]
got = compute_revenue(orders)
want = 100.0*0.9 + 20.0 + 80.0*0.75
if not _close(got, want):
    raise SystemExit(f"FAIL:compute_revenue:got={got}:want={want}")

# process_orders should read the file and print
fixture = "/tmp/orders.json"
with open(fixture, "w") as f:
    json.dump(orders, f)
import io
import contextlib
buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    process_orders()
out = buf.getvalue().strip()
if out != f"Revenue: {want:.2f}":
    raise SystemExit(f"FAIL:process_orders_print:got={out!r}:want='Revenue: {want:.2f}'")
print("PASS")
`;
      const r = runWithTimeout("python3", ["-c", harness], { timeoutMs: 5000, env: { PYTHONDONTWRITEBYTECODE: "1" } });
      const pass = r.status === 0 && r.stdout.includes("PASS");
      return {
        pass,
        evidence: `status=${r.status} stdout=${JSON.stringify(r.stdout.slice(0, 240))} stderr=${JSON.stringify(r.stderr.slice(0, 240))}`,
      };
    } finally {
      try { rmSync(dir, { recursive: true, force: true }); } catch {}
      try { rmSync("/tmp/orders.json", { force: true }); } catch {}
    }
  },
};

// ----- Task 5: strict line format -----
const t5: Task = {
  id: "bash_strict_format_lines",
  probes: "format adherence; sort + key extraction + no-trailing-newline",
  prompt: `You're given an associative input via stdin: lines of the
form "KEY=VALUE" (no spaces around =, KEY may repeat). Write a single
bash one-liner that:

  1. Keeps only the LAST value for each KEY (later occurrences override)
  2. Outputs one line per unique KEY in lexicographic order of KEY
  3. Each output line is exactly "KEY=VALUE"
  4. NO trailing newline after the final line
  5. NO blank lines, NO extra whitespace

Use awk or any standard coreutils. Return ONLY the one-liner inside a
single bash fenced block, no commentary.`,
  async grade(raw) {
    const cmd = extractFenced(raw, "bash").trim();
    if (!cmd || cmd.includes("\n")) {
      return { pass: false, evidence: `not a one-liner: ${JSON.stringify(cmd.slice(0, 160))}` };
    }
    const input = `BETA=2\nALPHA=1\nGAMMA=3\nALPHA=10\nBETA=20\nDELTA=4\n`;
    // Last value wins: ALPHA=10, BETA=20, DELTA=4, GAMMA=3
    // Sorted by key: ALPHA, BETA, DELTA, GAMMA
    const want = `ALPHA=10\nBETA=20\nDELTA=4\nGAMMA=3`;
    const r = runWithTimeout("bash", ["-lc", cmd], { input, timeoutMs: 4000 });
    const out = r.stdout; // do NOT trim — trailing newline is part of the spec
    const pass = out === want && r.status === 0;
    return {
      pass,
      evidence: `cmd=${JSON.stringify(cmd.slice(0, 200))} stdout=${JSON.stringify(out)} want=${JSON.stringify(want)} status=${r.status}`,
    };
  },
};

export const TASKS: Task[] = [t1, t2, t3, t4, t5];
