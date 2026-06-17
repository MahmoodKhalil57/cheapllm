// M06 hunt-counterexample on the v2 graders: feed each grader a
// canonically-correct answer and assert pass=true. If any of these
// fail, the grader is broken — fix it before spending API budget.

import { TASKS } from "./tasks_v2.ts";

const GOLD: Record<string, string> = {
  py_tz_naive_to_utc: "```python\ndef to_utc_iso(s, source_tz):\n    from datetime import datetime, timezone\n    from zoneinfo import ZoneInfo\n    dt = datetime.strptime(s, \"%Y-%m-%d %H:%M:%S\").replace(tzinfo=ZoneInfo(source_tz))\n    return dt.astimezone(timezone.utc).strftime(\"%Y-%m-%dT%H:%M:%SZ\")\n```",
  bash_log_window_aggregate: "```bash\nawk '$1 >= \"2024-09-01T12:00:00Z\" && $1 < \"2024-09-01T12:02:00Z\" && /ACTION=upload/ { match($0, /USER=[^ ]+/); print substr($0, RSTART+5, RLENGTH-5) }' /tmp/cheapllm_v2_t2.log | sort -u | wc -l\n```",
  json_schema_strict_emit: "```json\n{\"id\":\"abc123\",\"kind\":\"create\",\"payload\":{\"name\":\"Alice\",\"age\":30}}\n```",
  py_refactor_extract_pure: "```python\nimport json\n\ndef compute_revenue(orders):\n    total = 0.0\n    for o in orders:\n        if o.get(\"status\") == \"paid\":\n            total += o[\"amount\"] * (1 - o.get(\"discount\", 0))\n    return total\n\ndef process_orders():\n    with open(\"/tmp/orders.json\") as f:\n        orders = json.load(f)\n    print(f\"Revenue: {compute_revenue(orders):.2f}\")\n```",
  bash_strict_format_lines: "```bash\nawk -F= '{a[$1]=$2} END {n=asorti(a, k); for(i=1;i<=n;i++) printf \"%s%s=%s\", (i>1?\"\\n\":\"\"), k[i], a[k[i]]}'\n```",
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
  console.error(`${ok ? "✓" : "✗"} ${t.id}: pass=${g.pass}  evidence=${g.evidence.slice(0, 240)}`);
  if (!ok) allOk = false;
}
process.exit(allOk ? 0 : 1);
