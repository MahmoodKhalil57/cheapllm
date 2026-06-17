// Five TB-shaped tasks, single-turn, auto-gradable in-process.
// Selected from 6 candidates (M02 generate-before-select); the dropped
// candidate was a git-trivia regex-match (regex grading is too brittle
// to be a fair signal). Each task probes a distinct failure mode.

import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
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

// ----- helpers -----
function extractFenced(raw: string, lang?: string): string {
  // Pull the first fenced block. If lang is given, prefer that language.
  const re = lang
    ? new RegExp("```" + lang + "\\s*\\n([\\s\\S]*?)\\n```")
    : /```(?:[a-zA-Z0-9]+)?\s*\n([\s\S]*?)\n```/;
  const m = raw.match(re);
  if (m) return m[1];
  // Fallback: any fenced
  const m2 = raw.match(/```(?:[a-zA-Z0-9]+)?\s*\n([\s\S]*?)\n```/);
  if (m2) return m2[1];
  // Final fallback: trim and return raw (model may have skipped the fence).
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

// ----- Task 1: Python code synthesis under hidden tests -----
const task1: Task = {
  id: "py_fix_function",
  probes: "code synthesis from spec + hidden tests",
  prompt: `Write a Python 3 function with this exact signature:

    def merge_overlapping(intervals: list[tuple[int, int]]) -> list[tuple[int, int]]:

It takes a list of [start, end] integer intervals (inclusive). Return a new
list of merged non-overlapping intervals, sorted by start. Two intervals
[a,b] and [c,d] are considered overlapping if c <= b+1 (so [1,3] and [4,6]
merge into [1,6]). Empty input returns []. Return ONLY the function inside
a single python fenced block, no imports, no example usage, no commentary.`,
  async grade(raw) {
    const code = extractFenced(raw, "python");
    const harness = `
${code}

def _t(actual, expected, name):
    if actual != expected:
        raise SystemExit(f"FAIL:{name}:got={actual}:want={expected}")

_t(merge_overlapping([]), [], "empty")
_t(merge_overlapping([(1,3),(2,6),(8,10),(15,18)]), [(1,6),(8,10),(15,18)], "basic")
_t(merge_overlapping([(1,3),(4,6)]), [(1,6)], "adjacent_merges")
_t(merge_overlapping([(1,4),(0,2),(3,5)]), [(0,5)], "unsorted")
_t(merge_overlapping([(5,5)]), [(5,5)], "singleton")
_t(merge_overlapping([(1,10),(2,3),(4,5)]), [(1,10)], "engulfed")
print("PASS")
`;
    const r = runWithTimeout("python3", ["-c", harness], { timeoutMs: 4000 });
    const pass = r.status === 0 && r.stdout.includes("PASS");
    return {
      pass,
      evidence: `status=${r.status} stdout=${JSON.stringify(r.stdout.slice(0, 200))} stderr=${JSON.stringify(r.stderr.slice(0, 200))}`,
    };
  },
};

// ----- Task 2: bash one-liner against a fixture -----
const task2: Task = {
  id: "bash_unique_col2",
  probes: "shell tool composition with fixture",
  prompt: `Write a single bash one-liner that reads /tmp/cheapllm_t2.csv (no
header, comma-separated) and prints a single integer: the number of
DISTINCT values in column 2. Do not print anything else. Use POSIX/GNU
coreutils only. Return ONLY the one-liner inside a single bash fenced
block, no commentary.`,
  async grade(raw) {
    const cmd = extractFenced(raw, "bash").trim();
    if (!cmd || cmd.includes("\n")) {
      return { pass: false, evidence: `not a one-liner: ${JSON.stringify(cmd.slice(0, 120))}` };
    }
    const dir = mkdtempSync(join(tmpdir(), "cheapllm-t2-"));
    try {
      const csv = "1,a,x\n2,b,y\n3,a,z\n4,c,w\n5,b,v\n6,a,q\n7,d,r\n";
      writeFileSync("/tmp/cheapllm_t2.csv", csv);
      const r = runWithTimeout("bash", ["-lc", cmd], { cwd: dir, timeoutMs: 3000 });
      const out = r.stdout.trim();
      const pass = out === "4" && r.status === 0;
      return {
        pass,
        evidence: `cmd=${JSON.stringify(cmd)} stdout=${JSON.stringify(out)} status=${r.status}`,
      };
    } finally {
      try { rmSync(dir, { recursive: true, force: true }); } catch {}
      try { rmSync("/tmp/cheapllm_t2.csv", { force: true }); } catch {}
    }
  },
};

// ----- Task 3: structured extraction from messy text -----
const task3: Task = {
  id: "extract_emails_sorted",
  probes: "structured extraction discipline",
  prompt: `Extract every email address that appears in the text below, then
output them one per line, sorted lexicographically (ASCII order),
deduplicated. Output ONLY the lines. No fencing, no commentary, no
trailing blank line.

Text:
---
Sent to Alice <alice@example.com> on Tue. CC'd bob.smith+work@corp.io and
"Carol" <carol_99@sub.example.org>. The meeting note also mentions the
old address alice@example.com (duplicate) plus admin+root@10-9-foo.dev
which is a private testbed. Please ignore the literal "test@" string.
---`,
  async grade(raw) {
    const want = [
      "admin+root@10-9-foo.dev",
      "alice@example.com",
      "bob.smith+work@corp.io",
      "carol_99@sub.example.org",
    ].join("\n");
    const got = raw.replace(/```[a-z]*\n?/gi, "").trim();
    const pass = got === want;
    return {
      pass,
      evidence: `got=${JSON.stringify(got.slice(0, 240))} want=${JSON.stringify(want)}`,
    };
  },
};

// ----- Task 4: diagnose error + minimal Python fix -----
const task4: Task = {
  id: "py_diagnose_fix",
  probes: "bug diagnosis + minimal fix under spec",
  prompt: `The Python function below is supposed to return the average of a
list of numbers, returning 0.0 for an empty list. It currently raises
ZeroDivisionError on []. Return the FIXED function. The fix must:
  - keep the function name and signature
  - not import anything
  - return 0.0 (a float) for an empty list
  - return a float for non-empty input

Return ONLY the fixed function inside a single python fenced block, no
commentary.

\`\`\`python
def avg(xs):
    return sum(xs) / len(xs)
\`\`\``,
  async grade(raw) {
    const code = extractFenced(raw, "python");
    const harness = `
${code}

def _t(actual, expected, name):
    if actual != expected:
        raise SystemExit(f"FAIL:{name}:got={actual!r}:want={expected!r}")

import math
res = avg([])
if res != 0.0 or not isinstance(res, float):
    raise SystemExit(f"FAIL:empty:got={res!r}")
res = avg([1, 2, 3, 4])
if not isinstance(res, float) or not math.isclose(res, 2.5):
    raise SystemExit(f"FAIL:basic:got={res!r}")
res = avg([10.0])
if not math.isclose(res, 10.0):
    raise SystemExit(f"FAIL:single:got={res!r}")
print("PASS")
`;
    const r = runWithTimeout("python3", ["-c", harness], { timeoutMs: 3000 });
    const pass = r.status === 0 && r.stdout.includes("PASS");
    return {
      pass,
      evidence: `status=${r.status} stdout=${JSON.stringify(r.stdout.slice(0, 200))} stderr=${JSON.stringify(r.stderr.slice(0, 200))}`,
    };
  },
};

// ----- Task 5: multi-line bash script with assertions -----
const task5: Task = {
  id: "bash_log_top_ip",
  probes: "multi-line script structure + parse-and-aggregate",
  prompt: `Write a bash script that reads an nginx-style access log from
stdin and prints a single line: the IP address that made the most
requests, followed by a single space, followed by the count. If two IPs
tie, pick the lexicographically smallest IP. Lines look like:

  10.0.0.1 - - [01/May/2026:12:00:01 +0000] "GET / HTTP/1.1" 200 123

Use awk/sort/uniq/head only, no python/perl. Return ONLY the script
inside a single bash fenced block. Do NOT include a shebang or anything
outside the fenced block.`,
  async grade(raw) {
    const script = extractFenced(raw, "bash").trim();
    if (!script) return { pass: false, evidence: "no fenced bash block" };
    const log = [
      `10.0.0.1 - - [01/May/2026:12:00:01 +0000] "GET / HTTP/1.1" 200 1`,
      `10.0.0.2 - - [01/May/2026:12:00:02 +0000] "GET /a HTTP/1.1" 200 2`,
      `10.0.0.1 - - [01/May/2026:12:00:03 +0000] "GET /b HTTP/1.1" 200 3`,
      `10.0.0.3 - - [01/May/2026:12:00:04 +0000] "GET /c HTTP/1.1" 200 4`,
      `10.0.0.1 - - [01/May/2026:12:00:05 +0000] "GET /d HTTP/1.1" 200 5`,
      `10.0.0.2 - - [01/May/2026:12:00:06 +0000] "GET /e HTTP/1.1" 200 6`,
      `10.0.0.3 - - [01/May/2026:12:00:07 +0000] "GET /f HTTP/1.1" 200 7`,
      `10.0.0.3 - - [01/May/2026:12:00:08 +0000] "GET /g HTTP/1.1" 200 8`,
      ``,
    ].join("\n");
    const r = runWithTimeout("bash", ["-c", script], { input: log, timeoutMs: 4000 });
    const out = r.stdout.trim();
    // 10.0.0.1 -> 3, 10.0.0.2 -> 2, 10.0.0.3 -> 3. Tie => smallest = 10.0.0.1
    const pass = out === "10.0.0.1 3" && r.status === 0;
    return {
      pass,
      evidence: `stdout=${JSON.stringify(out)} stderr=${JSON.stringify(r.stderr.slice(0, 200))} status=${r.status}`,
    };
  },
};

export const TASKS: Task[] = [task1, task2, task3, task4, task5];
