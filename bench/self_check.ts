// M06 hunt-counterexample for the graders themselves: feed each grader a
// canonically-correct answer and assert pass=true. If any of these fail,
// the grader is broken — fix it before spending API budget.

import { TASKS } from "./tasks.ts";

const GOLD: Record<string, string> = {
  py_fix_function: "```python\ndef merge_overlapping(intervals):\n    if not intervals:\n        return []\n    s = sorted(intervals, key=lambda x: x[0])\n    out = [s[0]]\n    for a, b in s[1:]:\n        last = out[-1]\n        if a <= last[1] + 1:\n            out[-1] = (last[0], max(last[1], b))\n        else:\n            out.append((a, b))\n    return out\n```",
  bash_unique_col2: "```bash\ncut -d, -f2 /tmp/cheapllm_t2.csv | sort -u | wc -l\n```",
  extract_emails_sorted: "admin+root@10-9-foo.dev\nalice@example.com\nbob.smith+work@corp.io\ncarol_99@sub.example.org",
  py_diagnose_fix: "```python\ndef avg(xs):\n    if not xs:\n        return 0.0\n    return float(sum(xs)) / len(xs)\n```",
  bash_log_top_ip: "```bash\nawk '{print $1}' | sort | uniq -c | sort -k1,1nr -k2,2 | awk 'NR==1{print $2, $1}'\n```",
};

let allOk = true;
for (const t of TASKS) {
  const gold = GOLD[t.id];
  if (!gold) {
    console.error(`✗ ${t.id}: no canonical gold defined`);
    allOk = false;
    continue;
  }
  const g = await t.grade(gold);
  const ok = g.pass;
  console.error(`${ok ? "✓" : "✗"} ${t.id}: pass=${g.pass}  evidence=${g.evidence.slice(0, 220)}`);
  if (!ok) allOk = false;
}
process.exit(allOk ? 0 : 1);
