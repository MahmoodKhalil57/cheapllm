// Unit test for maybeApplyVerifyHook (atom 0008 enforcement).
//
// Tests the hook deterministically without any API spend. Verifies:
// 1. Hook fires on synthetic TB-shape response with is_task_complete=true + paths
// 2. Hook does NOT fire when content has no parseable JSON
// 3. Hook does NOT fire when state_analysis already says "verified"
// 4. Hook does NOT fire when no paths in response
// 5. Hook correctly extracts paths and rewrites commands

import { maybeApplyVerifyHook } from "../src/server.ts";

type Test = { id: string; input: any; expectApplied: boolean; expectPaths?: string[] };

function buildResponse(content: any): any {
  return {
    choices: [{
      finish_reason: "stop",
      message: {
        role: "assistant",
        content: typeof content === "string" ? content : JSON.stringify(content),
      },
    }],
    usage: { prompt_tokens: 100, completion_tokens: 50 },
  };
}

const tests: Test[] = [
  {
    id: "fires_on_complete_with_path",
    input: buildResponse({
      state_analysis: "I created the output file successfully.",
      explanation: "Wrote the answer to /app/output.txt for grading.",
      commands: [{ keystrokes: "echo done\n", is_blocking: true, timeout_sec: 5 }],
      is_task_complete: true,
    }),
    expectApplied: true,
    expectPaths: ["/app/output.txt"],
  },
  {
    id: "does_not_fire_when_already_verified",
    input: buildResponse({
      state_analysis: "I verified the output file exists at /app/output.txt and contents are correct.",
      explanation: "Done.",
      commands: [],
      is_task_complete: true,
    }),
    expectApplied: false,
  },
  {
    id: "does_not_fire_when_not_complete",
    input: buildResponse({
      state_analysis: "Working on it.",
      explanation: "Will write to /app/output.txt next.",
      commands: [{ keystrokes: "echo wip\n", is_blocking: true, timeout_sec: 5 }],
      is_task_complete: false,
    }),
    expectApplied: false,
  },
  {
    id: "does_not_fire_no_paths",
    input: buildResponse({
      state_analysis: "All done.",
      explanation: "Computed the answer.",
      commands: [],
      is_task_complete: true,
    }),
    expectApplied: false,
  },
  {
    id: "does_not_fire_on_non_json_content",
    input: buildResponse("Just some plain text response, /app/foo.txt mentioned but not JSON shape."),
    expectApplied: false,
  },
  {
    id: "extracts_two_paths",
    input: buildResponse({
      state_analysis: "Wrote to /tmp/result.json and /app/meeting_scheduled.ics",
      explanation: "Both files created with correct content.",
      commands: [],
      is_task_complete: true,
    }),
    expectApplied: true,
    expectPaths: ["/tmp/result.json", "/app/meeting_scheduled.ics"],
  },
];

let pass = 0;
let fail = 0;
for (const t of tests) {
  const inputText = JSON.stringify(t.input);
  const r = maybeApplyVerifyHook(inputText);
  const matches = r.applied === t.expectApplied;
  const pathsMatch = !t.expectPaths || (
    r.paths_verified !== undefined &&
    t.expectPaths.every(p => r.paths_verified!.includes(p))
  );
  const ok = matches && pathsMatch;
  if (ok) {
    pass++;
    console.log(`✓ ${t.id}  applied=${r.applied}${r.paths_verified ? ` paths=[${r.paths_verified.join(",")}]` : ""}`);
  } else {
    fail++;
    console.log(`✗ ${t.id}  expected.applied=${t.expectApplied} got.applied=${r.applied}  expected.paths=${JSON.stringify(t.expectPaths)} got.paths=${JSON.stringify(r.paths_verified)}`);
  }

  // For "fires" cases, verify the rewritten output has hook markers
  if (t.expectApplied && r.applied) {
    const out = JSON.parse(r.text);
    const newContent = JSON.parse(out.choices[0].message.content);
    const hasHookMarker = String(newContent.explanation ?? "").includes("[cheapllm-verify-hook]");
    const hasInjected = Array.isArray(newContent.commands) &&
      newContent.commands.some((c: any) => String(c.keystrokes ?? "").includes("CHEAPLLM_VERIFY_DONE"));
    const flippedComplete = newContent.is_task_complete === false;
    if (!hasHookMarker || !hasInjected || !flippedComplete) {
      fail++; pass--;
      console.log(`  ! post-hook check FAILED: marker=${hasHookMarker} injected=${hasInjected} flipped=${flippedComplete}`);
    } else {
      console.log(`  → post-hook: marker✓ injected_cmd✓ is_task_complete=false✓`);
    }
  }
}

console.log(`\n${pass}/${pass + fail} pass`);
process.exit(fail === 0 ? 0 : 1);

export {};
