# cheapllm v2 substrate-grounded design memo — consultation brief

You are consulting on the cheapllm v2 design. cheapllm is an
OpenAI-compatible (`/v1/chat/completions`) wrapper that uses cheap
OpenRouter models, internet tool use, local on-disk knowledge, and
substrate discipline (mizaj/burhan/khazina/aapi/daftar) to match or
beat GPT-5.5 on Terminal-Bench (≥82.0% ± 2.2) at a fraction of the
cost — making the $200/month ChatGPT Plus subscription unnecessary.

You MUST use the substrate suite as **tools**, not as decoration. Read
files, grep atoms, query daftar, write burhan-shape claims. Citations
without receipts will fail the falsification gate.

## Your task

Produce a substrate-grounded design memo at the exact path:

```
/home/mk/apps/cheapllm/docs/v2-substrate-memo.md
```

The memo is the deliverable. The agent message is just a status report.

## Required sections (in order)

### 1. Cost-trade theorem
The thesis: every unit of (frontier-model intelligence) the operator
isn't willing to pay for at runtime can be converted to (one-time HDD
ingestion + RAM-mapped index + cheap-model retrieval).

Validate or critique this thesis. Cite at least 3 mizaj rules and 3
khazina atoms with file paths + line refs. Lead with the strongest
counterexample you can find (M06 hunt-counterexample).

### 2. Three-tier product matrix (refined)
The operator already drafted MIN/EXPECTED/IDEAL tiers across 13
constraints. Read it at `/home/mk/apps/cheapllm/README.md` and the
prior 3-tier matrix carefully. For each tier, refine using substrate:
- which mizaj rules apply per cell
- which khazina atom is the load-bearing structural move per cell
- where the substrate suggests the operator's draft is too easy / too
  hard / mis-shaped

The new bar (raised from prior README): IDEAL = ≥82% TB without ANY
frontier model at runtime; EXPECTED = the honest 24h achievable point
with substrate-amplified cheap models + internet + on-disk substrate;
MIN = release-or-do-not gates.

### 3. On-disk knowledge inventory
What does the wrapper download once, store on /home/mk's 708 GB free
disk, and query at runtime? Hardware constraint: only **4.7 GB free
RAM**, so indices must be memory-mapped (HNSW / DiskANN / FAISS-IVF
on-disk), not loaded. RTX 4070 with 8 GB VRAM available for embedding
generation; 20 CPU cores; no other GPU.

For each candidate corpus, list:
- name + source URL pattern
- approximate size on disk after compression + indexing
- expected leverage on TB-shape tasks (1 sentence)
- ingestion strategy (hours of build time)
- falsifier: a probe-question whose answer the corpus must contain

Prioritize by leverage-per-GB. Aim for 5-8 corpora total. Stay under
500 GB end-to-end so we leave headroom.

### 4. Tool layer
The wrapper grants the cheap OpenRouter model a tool surface. List
each tool, its sandbox boundary, and which substrate discipline guards
it. Include at minimum:
- web_fetch (curl-bounded, size-capped, no cookies)
- web_search (one provider, single-query)
- corpus_query (BM25 + ANN over on-disk indices)
- code_exec (bwrap subprocess, timeout, ulimit)
- file_read / file_write within sandbox cwd

For each tool, write a burhan-shape claim of the form:
```
claim TOOL_<name>: ToolContract = {
  egress: ...,
  resource_caps: ...,
  failure_handling: ...,
  ...
} @>=0.85
falsified_when <observation that would invalidate the contract>
```

### 5. 24-hour hour-by-hour build plan
Hours 0-24. Each hour: deliverable + falsifier (per M01). Identify the
load-bearing critical path. Mark which hours are recoverable if they
slip vs which hours block downstream.

### 6. Pre-registered falsifiers for cheapllm-v2-vs-GPT-5.5
At least 3 falsifiers, written before any measurement. Use the M01
shape: claim → one observation that would falsify it → the cheapest
probe to surface that observation.

### 7. Daftar receipt
Append a daftar entry summarizing the consultation:
```bash
bun /home/mk/apps/daftar/bin/daftar add note \
  --project=/home/mk/apps/cheapllm \
  --title="v2 substrate consultation memo" \
  --body="<2-3 sentence summary>"
```
Capture the returned `id` and paste it at the bottom of the memo as
`Daftar receipt: note-XXXXXXXXXX`.

## Substrate touch requirements (verified by falsification gate)

- **Mizaj rules**: read at least **5** files from `/home/mk/apps/mizaj/rules/`,
  cite each by ID (`M01`–`M13`) with the file path. Pull the EXACT
  language from each rule into your reasoning. Anti-pattern: citing
  `M06 hunt-counterexample` without showing what one counterexample
  you actually hunted.
- **Khazīna atoms**: grep `/home/mk/apps/khazina/atoms/` and read at
  least **5** atoms in full. Cite each by ID (`0001`–`00xx`). Anchor
  the cost-trade theorem to a specific atom (atom 0007 + 0012 + 0015
  are obvious starters; find others). Anti-pattern: name-dropping
  atoms without showing a structural move applied.
- **Daftar**: query `/home/mk/apps/daftar/bin/daftar query "<keywords>"
  --project=/home/mk/apps/cheapllm` and at least one other project
  (`/home/mk/apps/iai`, `/home/mk/apps/aapi`). Show the returned
  entries you used.
- **Burhan**: write at least **2** burhan-shape claims in the memo
  (each with `claim <NAME>: <TYPE> = <EXPR>` AND `falsified_when ...`).
- **AAPI** (optional but rewarded): if any AAPI strand or atom is
  applicable to the cheapllm-design move, cite it.

## Hardware reminders (do not forget)

- 4.7 GB free RAM — RAM-mapped indices, not in-memory loads
- 708 GB free disk — generous, but stay under 500 GB
- RTX 4070 mobile, 8 GB VRAM — embedding generation, not main inference
- main inference goes via OpenRouter (cheap-fast-reliable bases:
  `deepseek/deepseek-v4-flash`, `google/gemini-2.5-flash-lite`,
  `openai/gpt-5-nano`)

## Output discipline

- Write the memo file. Do not print the memo into the chat — write to
  the path. Final agent message: 1-2 short paragraphs of status.
- Use markdown headings exactly as listed in §1-§7 above.
- Runtime-anchored values per atom 0008: cite line numbers and exact
  file paths, not "the rule about hunting counterexamples."
- No invented atoms or rules. If a referenced atom doesn't exist,
  surface that as a finding.
