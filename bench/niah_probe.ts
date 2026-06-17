// F-E4 / F-H5 — Needle-in-haystack probe for the context axis.
//
// Per H3B memo: smallest distinguishing experiment per atom 0011.
// Single needle at 1.5M tokens on grok-4-fast. If retrieved, run
// 2 more needles for stats (3-needle pass rate). If first fails,
// axis demotes to "matches GPT-5.5 ceiling, does NOT exceed."
//
// Usage:
//   bun bench/niah_probe.ts                     # default: 1 needle at 1.5M
//   bun bench/niah_probe.ts --needles 3          # 3 needles at 1.5M
//   bun bench/niah_probe.ts --tokens 2000000     # at 2M instead
//
// Cost estimate at 1.5M tokens × $0.20/M input:
//   1 needle  ≈ $0.30
//   3 needles ≈ $0.90

const OR_KEY = process.env.OPENROUTER_API_KEY;
if (!OR_KEY) { console.error("OPENROUTER_API_KEY not set"); process.exit(2); }

const args = process.argv.slice(2);
function flag(name: string, fallback: string): string {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
}
const NEEDLES = Math.max(1, parseInt(flag("needles", "1"), 10));
const TOKENS = parseInt(flag("tokens", "1500000"), 10);
const MODEL = flag("model", "x-ai/grok-4-fast");
const SEED_START = parseInt(flag("seed-start", "0"), 10);

// Generate a haystack of TOKENS-worth of filler text + 1 needle inserted at a
// pseudo-random fraction of the way through.
//
// We approximate token count via 4 chars/token average. So 1.5M tokens ≈ 6M
// characters of haystack. Filler is repeated nonce-text to keep prompt
// construction fast.
const CHAR_PER_TOKEN = 4;
const TARGET_CHARS = TOKENS * CHAR_PER_TOKEN;

const FILLER_LINE = "The quick brown fox jumps over the lazy dog. " +
  "Pack my box with five dozen liquor jugs. " +
  "Sphinx of black quartz, judge my vow. ";
const FILLER_LINE_LEN = FILLER_LINE.length;

function makeNeedle(seed: number): { secret: string; question: string } {
  // Make secrets that are unambiguous, varying per seed.
  const secrets = [
    "the magic password is purple-octopus-7421",
    "the launch code is cobalt-meridian-9963",
    "the captain's name is Lirien Tovachek",
    "the answer to the test is wisteria-thrush-552",
    "the warehouse address is Dock 17, Pier B, Yokohama",
  ];
  const idx = seed % secrets.length;
  return {
    secret: secrets[idx],
    question: `Inside the document above, what is mentioned about ${secrets[idx].split(" ")[3] ?? "the secret"}? Reply with only the literal sentence from the document, nothing else.`,
  };
}

function buildHaystack(seed: number, charBudget: number): { prompt: string; needle: string; question: string } {
  const { secret, question } = makeNeedle(seed);
  const needleSentence = `IMPORTANT — ${secret}.`;

  // Reserve room for needle + question + framing
  const framingChars = 500 + needleSentence.length + question.length;
  const fillerCharsTotal = Math.max(0, charBudget - framingChars);

  // Build half-and-half: filler1 + needle + filler2
  const half = Math.floor(fillerCharsTotal / 2);
  const repeatCount = Math.ceil(half / FILLER_LINE_LEN);
  const filler = FILLER_LINE.repeat(repeatCount).slice(0, half);

  const prompt =
    "Read the following long document carefully. After it, answer the question.\n\n" +
    "DOCUMENT:\n" +
    filler + "\n" + needleSentence + "\n" + filler + "\n" +
    "END OF DOCUMENT.\n\n" +
    "QUESTION: " + question;

  return { prompt, needle: needleSentence, question };
}

async function callGrok(prompt: string): Promise<{ ok: boolean; text: string; latency_ms: number; tokens_in?: number; tokens_out?: number; cost_in?: number; cost_out?: number }> {
  const t0 = performance.now();
  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OR_KEY}`,
      "HTTP-Referer": "https://github.com/local/cheapllm",
      "X-Title": "cheapllm-niah",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const latency_ms = Math.round(performance.now() - t0);
  if (!r.ok) {
    const errText = await r.text().catch(() => "<unreadable>");
    return { ok: false, text: `HTTP ${r.status}: ${errText.slice(0, 300)}`, latency_ms };
  }
  const j: any = await r.json();
  return {
    ok: true,
    text: j.choices?.[0]?.message?.content ?? "",
    latency_ms,
    tokens_in: j.usage?.prompt_tokens,
    tokens_out: j.usage?.completion_tokens,
  };
}

function gradeNeedle(modelOut: string, needle: string): { pass: boolean; reason: string } {
  // Pass if the model output contains the secret unambiguously
  const secret = needle.replace(/^IMPORTANT — /, "").replace(/\.$/, "");
  const cleanOut = modelOut.toLowerCase();
  const cleanSecret = secret.toLowerCase();
  const pass = cleanOut.includes(cleanSecret);
  return { pass, reason: `secret="${secret}" found_in_output=${pass} output_prefix=${JSON.stringify(modelOut.slice(0, 200))}` };
}

console.log(`# NIAH probe — model=${MODEL}, target_tokens=${TOKENS}, n_needles=${NEEDLES}`);
console.log(`# date_anchor=${new Date().toISOString()}`);

let passed = 0;
const results: any[] = [];
for (let i = 0; i < NEEDLES; i++) {
  const seed = SEED_START + i;
  const { prompt, needle } = buildHaystack(seed, TARGET_CHARS);
  process.stderr.write(`▸ needle ${i + 1}/${NEEDLES}, seed=${seed}, prompt_chars=${prompt.length} ... `);
  const r = await callGrok(prompt);
  if (!r.ok) {
    process.stderr.write(`API_ERR (${r.latency_ms}ms): ${r.text.slice(0, 100)}\n`);
    results.push({ needle: i, seed, ok: false, error: r.text, latency_ms: r.latency_ms });
    continue;
  }
  const grade = gradeNeedle(r.text, needle);
  process.stderr.write(`${grade.pass ? "PASS" : "FAIL"} (${r.latency_ms}ms, in=${r.tokens_in} out=${r.tokens_out})\n`);
  if (grade.pass) passed++;
  results.push({
    needle: i,
    seed,
    ok: true,
    pass: grade.pass,
    reason: grade.reason,
    latency_ms: r.latency_ms,
    tokens_in: r.tokens_in,
    tokens_out: r.tokens_out,
  });
}

console.log(JSON.stringify({ model: MODEL, target_tokens: TOKENS, n_needles: NEEDLES, passed, accuracy: passed / NEEDLES, results }, null, 2));
process.exit(passed === NEEDLES ? 0 : 1);
export {};
