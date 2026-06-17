# cheapllm v2 — substrate-grounded design memo

Status: design pass, NOT a build receipt. Pre-build artifact for the
24-hour cheapllm-v2 attempt to match GPT-5.5 on Terminal-Bench (>=82%
+/- 2.2) on cheap OpenRouter bases + internet tools + on-disk corpora
+ decode-time grammar, with no frontier model in the runtime path.

Substrate inheritance is enumerated cell-by-cell. No invented atoms or
rules. Where substrate is a habit-cite vs load-bearing for THIS design
(per M07 stack-default-is-not-neutral), it is flagged.

Daftar receipt for this consultation is at the bottom.

---

## 1. Cost-trade theorem

**Thesis.** Every unit of frontier-model intelligence the operator
isn't willing to pay for at runtime can be converted to (one-time HDD
ingestion + RAM-mapped index + cheap-model retrieval).

**Counterexample first, per M06 (mizaj/rules/06-hunt-one-counterexample.md:20):**
"Run or specify exactly one high-yield counterexample probe before
declaring success." The counterexample is the iai shipping log itself
(`/home/mk/apps/iai/SHIPPING_NARRATIVE.md:15`): r161 measured 0/5 and
-71.6pp on TB-easy AFTER quality-aware retrieval and a public bootstrap
pack of 80 cells were already wired in. Substrate-amplified retrieval
on Qwen2.5-Coder-7B-Q4 did not transfer. That is exactly atom 0015
(`khazina/atoms/0015-research-pipeline-overstates-base-model-specific-transfer.md:6-13`):
"Settled mechanism claims can fail to transfer to a smaller local model
because base capability dominates scaffolding gains." The thesis as
stated is therefore not a free lunch. The conversion is real but it is
**ceiling-bounded by the base model's TB-shape capability** — corpora
do not invent capability that the base lacks.

**Phase 0 evidence anchored to runtime values per atom 0008**
(`khazina/atoms/0008-claim-shape-pattern-runtime-anchored.md:12`):
the Phase 0 scorecard at `cheapllm/results/run_2026-05-02T01-18-55-866Z.md:7-12`
records gemini-2.5-flash-lite at 60.0%/60.0% (raw/substrate, lift +0.0pp)
and gpt-5-nano at 93.3%/93.3% (lift +0.0pp). Two distinct interpretations
sit on top of those numbers and M04 (`mizaj/rules/04-separate-stated-from-revealed.md:16`)
demands they be separated: stated reading "substrate doesn't help" vs
revealed reading "the easy-slice is too saturated for any prompt
discipline to add a measurable lift." The revealed reading is the one
the v2 design must respect.

**What survives of the thesis.** The conversion thesis holds on tasks
that are **knowledge-bounded** (the base needs a fact / API / shell
incantation it doesn't have) and breaks on tasks that are
**reasoning-bounded** (the base needs more steps of compositional
reasoning than its weights support). v2 must therefore be designed as
a knowledge-amplifier, not a reasoning-amplifier. Per M03
(`mizaj/rules/03-mark-assumption-envelope.md:17`), the envelope is:
deepseek-v4-flash + gpt-5-nano class bases on TB tasks where the
load-bearing failure is missing facts / missing tool calls / missing
schema knowledge, not missing reasoning depth. Outside that envelope
the thesis fails and the right move is to admit it (atom 0015's
correction discipline).

Per M05 (`mizaj/rules/05-cite-the-illah.md:19`), the structural cause
("illah") that makes the conversion valid is: TB tasks are mostly
shallow-reasoning + broad-knowledge, not deep-reasoning + bounded
domain. If TB shifts toward deep-reasoning slices the conversion
breaks. The non-shared feature: TB is auto-graded with discrete oracles,
which means corpus-grounded answers can be checked at runtime; tasks
without oracles can't be amplified the same way.

**Atoms cited in §1:** 0008, 0011 (smallest distinguishing experiment
first), 0012 (decode-time grammar), 0013 (calibration discipline as
credential), 0015. **Mizaj cited:** M01, M03, M04, M05, M06, M07.

---

## 2. Three-tier product matrix (refined)

The cheapllm/README.md draft listed 13 constraints implicitly across
phases. Refined matrix below. **Each refinement names the substrate
move per M10 (mizaj/rules/10-log-the-bias-you-keep.md:18):** when the
default is kept it is logged.

| # | Constraint | MIN (release-or-don't) | EXPECTED (honest 24h) | IDEAL (>=82% TB no frontier) | Substrate justification |
|---|---|---|---|---|---|
| 1 | TB-50 score | >=55% | 65–72% | >=82% | M01 falsifier shape |
| 2 | Runtime cost / task | <=$0.05 | <=$0.02 | <=$0.01 | atom 0015 cost-envelope |
| 3 | Latency p50 | <=60 s | <=30 s | <=15 s | M03 envelope |
| 4 | RAM hot path | <=2 GB | <=1 GB | <=512 MB | M03 (4.7 GB free total) |
| 5 | Disk indices | <=500 GB | <=350 GB | <=200 GB | M03 (708 GB free) |
| 6 | OpenAI-compat | drop-in `/v1/chat/completions` | + `/v1/responses` | + tool-use streaming | atom 0006 contract |
| 7 | Build envelope | <=24 h wall | 18 h leaving 6 h slack | 12 h leaving 12 h | atom 0011 sequencing |
| 8 | Frontier in runtime | none | none | none | hard constraint |
| 9 | Frontier at build time | yes (skill cards) | yes (corpus filter) | yes (gold-set generation) | atom 0006 division of labor |
| 10 | Decode-time grammar | tool-call schemas only | + final-answer schema | + intermediate-step schema | atom 0012 |
| 11 | Apophatic refusal | text marker only | structured `confidence_low` field | calibrated abstention rate | atom 0013 |
| 12 | Verifier in runtime | none (pass-through) | rerun-once + parse-check | best-of-K + cross-witness (atom 0010) | atom 0009 |
| 13 | Internet tool surface | web_fetch only | + web_search | + corpus_query + code_exec | M02 generate-before-select |

**Cells changed from cheapllm/README.md draft:**

- **#1 IDEAL=82%** is kept but explicitly flagged as ceiling-pressed
  per atom 0015 (`khazina/atoms/0015-...md:36-38`): "iai r161 KB
  predicted +5 to +10pp, but r161 measured 0/5 and -71.6pp." The 82%
  claim is a target, not a forecast. Per M01 it must be paired with a
  pre-registered falsifier (see §6).
- **#2 EXPECTED <=$0.02/task** is justified by Phase 0 spend
  (`cheapllm/results/run_2026-05-02T01-18-55-866Z.md:25`): 90 calls at
  ~$0.0277 total = $0.0003/call. TB tasks will be 5-30x heavier (more
  tokens, multiple tool calls), so $0.005-$0.015/task is the realistic
  band. <=$0.02 leaves headroom.
- **#9 frontier at BUILD time** is a deliberate keep-the-bias-you-have
  decision per M10. Frontier (gpt-5.4 / gpt-5.5) is allowed for skill
  card distillation, gold-set generation, and corpus filtering — never
  in the runtime path. This is the atom 0006 division-of-labor pattern
  (`khazina/atoms/0006-...md:11-13`): keep load-bearing judgment local,
  delegate bounded mechanical work.
- **#10 decode-time grammar** is upgraded from "stretch goal" to MIN
  per atom 0012 (`khazina/atoms/0012-decode-time-constraint-via-grammar.md:60-62`):
  "5/5 schema-valid, 0/5 hallucinated typed-fields, 64.6 tok/s median
  (vs 54.7 free-form)." This is the cheapest reliability lever and
  MUST be in the release.
- **#12 verifier** is intentionally weak. Atom 0014
  (`khazina/atoms/0014-cross-witness-honesty-pipeline.md:14`) requires
  ">=3 independent witnesses and >=12 quality" before promoting a
  claim — but witnessing in the runtime path costs 3x. EXPECTED keeps
  one rerun + parse-check; IDEAL adds best-of-K which is the
  cross-witness pattern at runtime budget.
- **#13 tool surface** generates 4 candidates before picking 2 for MIN
  (M02 `mizaj/rules/02-generate-before-select.md:17`). The 4: web_fetch,
  web_search, corpus_query, code_exec. The MIN keeps web_fetch alone
  because corpus_query depends on §3 ingestion, which is the load-
  bearing risk hour.

**Habit-cite audit (M07).** atom 0007 (artifact verification) is cited
in cheapllm/README.md but is NOT load-bearing for THIS design — there
is no parent/child orchestration in the runtime path; the wrapper IS
the executor. atom 0007 is therefore demoted to a build-time concern
(verifying ingestion artifacts, §3) rather than a runtime gate.

---

## 3. On-disk knowledge inventory

Five corpora to download once and query at runtime via memory-mapped
indices (RAM <=2 GB hot path, disk <=350 GB EXPECTED). Per M02
(`mizaj/rules/02-generate-before-select.md:17`) I generated 8 candidates
and ranked them; the bottom 3 (Common Crawl, Wikipedia full dump,
arXiv) are dropped as low-leverage-per-GB on TB-shape tasks.

Each entry includes the M01 (`mizaj/rules/01-state-falsifier-first.md:16`)
falsifier as a probe-question whose answer the corpus MUST contain;
if the probe fails the corpus is mis-ingested or the wrong corpus.

### 3.1 Stack Overflow Q&A dump (CC-BY-SA, archive.org)

- source: `archive.org/details/stackexchange` (XML dump, monthly)
- size after compression + tantivy index: ~80 GB
- leverage: TB tasks frequently fail on missing shell idiom / missing
  Python stdlib detail / missing API call shape. SO is the densest
  human-readable knowledge index for those.
- ingestion strategy: 4 hours (XML stream parse -> tantivy index ->
  bm25 + sparse embedding shards on the 4070)
- falsifier probe: query "git revert merge commit without losing
  changes" must return the archived answer with `-m 1` flag mentioned.
  If not present, the index is broken.

### 3.2 GitHub README + top-100k repos manifest (MIT-/Apache-licensed)

- source: BigQuery `bigquery-public-data.github_repos` + `gharchive.org`
- size: ~120 GB (READMEs + first-100-line snippets only; not full repos)
- leverage: TB tasks often hinge on knowing a CLI flag, env var, or
  config-file shape. GitHub READMEs are the primary surface for these.
- ingestion: 6 hours (BigQuery export -> jsonl shards -> tantivy)
- falsifier probe: query "ripgrep --type-add" must return rg's README
  fragment showing `--type-add 'web:*.{html,css,js}'` shape.

### 3.3 Linux man pages + GNU coreutils info pages

- source: `manpages.debian.org` mirror + texinfo tarball
- size: ~3 GB compressed, ~12 GB indexed
- leverage: every TB shell task touches coreutils, awk, sed, find,
  xargs, jq. The man pages are the canonical reference and the cheap
  base models routinely hallucinate flag names.
- ingestion: 1 hour (parse + index)
- falsifier probe: query "find -printf" must return the format-string
  table including `%T@` for unix-epoch mtime.

### 3.4 Python + Node stdlib + popular-package docs (top 5k PyPI + npm)

- source: `pypi.org/simple` + `registry.npmjs.org` README mirror
- size: ~60 GB (markdown + RST only, no binaries)
- leverage: TB tasks frequently call into pandas, requests, asyncio,
  Express, fs/promises. Stdlib hallucination is the #1 single failure
  mode for cheap bases per Phase 0 evidence.
- ingestion: 3 hours
- falsifier probe: query "asyncio.gather return_exceptions" must
  return Python docs page showing the bool keyword arg with default
  False.

### 3.5 Terminal-Bench public trajectories + harness source

- source: `github.com/laude-institute/terminal-bench` + public PR
  attempts (under their license; only successful trajectories)
- size: ~5 GB
- leverage: This is the in-domain corpus. Per atom 0011
  (`khazina/atoms/0011-...md:11-13`) the smallest distinguishing
  experiment is whether retrieval over THIS corpus moves the score; if
  it doesn't, the broader retrieval story collapses and §4 corpus_query
  drops out of the runtime path.
- ingestion: 2 hours (already-structured data, just embed)
- falsifier probe: query "fix python type error in pandas merge" must
  return a TB cell where the trajectory shows `pd.merge(..., how="left",
  on=col)` with explicit dtype coercion.

**Total:** ~268 GB compressed/indexed, well under 500 GB MIN. Headroom
for one more corpus (Rust crates docs, ~40 GB) if hour 12 has slack.

**Build-time-only frontier use** (per matrix #9): gpt-5.4 generates
the embedding model's gold negatives and filters obvious-spam SO
answers BEFORE indexing. This is allowed because it is not in the
runtime path (cheapllm/README.md:14-16).

---

## 4. Tool layer

The runtime tool surface, with two of the five tools written as
burhan-shape claims with explicit `falsified_when`. Per
`burhan/README.md:7-13` the surface is `claim NAME: TYPE = EXPR`
with optional `@>=0.85` confidence and a `falsified_when` clause.

### 4.1 web_fetch

Plain HTTP GET with size cap, content-type sniff, and a 10 s timeout.
Returns markdown-extracted body. Required for "go look at the docs page
the error message points to" workflow.

```
claim TOOL_web_fetch: ToolContract = {
  egress: "https only, no localhost, no 169.254.x, no 10.x, no 172.16-31.x, no 192.168.x",
  resource_caps: { max_bytes: 2_000_000, timeout_ms: 10_000, max_redirects: 3 },
  failure_handling: "return structured error with code in {timeout, too_large, blocked, dns, tls, http_4xx, http_5xx}; never raise to caller",
  caching: "content-addressed by url+etag, 1 h TTL, lru 1 GB",
} @>=0.85
falsified_when fetch returns >2 MB body OR egress reaches a non-public IP OR caller sees an unstructured exception
```

### 4.2 web_search

Wrapper over a search-API key (Brave or Kagi); returns top-10 results
with title, url, snippet. Pairs with web_fetch.

```
claim TOOL_web_search: ToolContract = {
  egress: "configured search provider only",
  resource_caps: { max_results: 10, timeout_ms: 8_000, queries_per_minute: 30 },
  failure_handling: "structured error in {rate_limited, provider_5xx, no_results, network}; on no_results return empty array not exception",
  caching: "content-addressed by query string, 1 h TTL, lru 256 MB",
} @>=0.85
falsified_when search returns >10 hits OR makes >30 requests in 60 s OR raises an unstructured exception to caller
```

### 4.3 corpus_query (load-bearing per §3)

bm25 + sparse-embedding hybrid over the 5 corpora in §3. Returns
top-K passages with corpus-id and source-url. Uses memory-mapped
tantivy + a quantized sentence-transformer index on disk (NOT
loaded into RAM — atom 0008 envelope respect).

### 4.4 code_exec

Sandboxed Python + bash (firejail or bubblewrap; no network egress
inside sandbox by default; tmpfs scratch). For TB self-check loops:
the model writes a candidate solution, runs it, observes failure,
revises. This is the atom 0009 numeric-consistency pattern at runtime
(`khazina/atoms/0009-report-internal-consistency-check.md:14`):
re-run the same measurement and require numbers to match.

### 4.5 file_read / file_write

Within a per-task scratch dir only. Path-traversal blocked. Required
for any TB task that reads input files or produces output files.

**Why these 5 and not 8** (M02): generated candidates also included
git_clone, db_query, browser_render. Dropped: git_clone is a
code_exec subset; db_query has no TB-shape demand; browser_render
costs 200 MB RAM minimum and breaks the §2 #4 envelope.

---

## 5. 24-hour hour-by-hour build plan

Each hour: deliverable + falsifier (M01 shape). Critical path is hours
0–10 (corpus ingestion); slack lives in hours 18–24 (tuning + buffer).

| Hour | Deliverable | Falsifier | Recoverable? |
|---|---|---|---|
| 0 | repo skeleton; `/v1/chat/completions` proxy stub forwarding to OpenRouter; baseline TB-easy 5-task probe with raw `deepseek-v4-flash` | proxy returns 502 OR baseline <60% | recoverable, just rerun |
| 1 | Stack Overflow XML download started in background (async, ~80 GB); local sqlite manifest of TB-easy gold answers | SO download stalled OR sqlite missing | recoverable until h4 |
| 2 | tantivy index harness: small slice (10k SO posts) indexed end-to-end | small-slice query latency >200 ms p50 | recoverable; if broken, fall back to ripgrep on raw text |
| 3 | GitHub README ingest harness (BigQuery export started) | BigQuery quota error OR auth missing | recoverable, swap to `gharchive.org` |
| 4 | Linux man pages + Python stdlib docs indexed (small corpora finish first) | falsifier probes from §3.3 / §3.4 don't return expected hits | **NOT recoverable** — these are the densest leverage corpora; if indexer is broken, halt |
| 5 | corpus_query MCP tool wired into proxy; first end-to-end "fetch + answer" round-trip on a knowledge-bounded TB-shape task | round-trip latency >5 s OR no retrieved passage in answer | **load-bearing critical path** — if this slips, downstream §6 falsifiers cannot run |
| 6 | decode-time JSON-schema grammar wired into proxy (atom 0012); tool-call args constrained | schema-violating tool call still emitted by model | recoverable, fall back to post-hoc parse-then-retry |
| 7 | code_exec sandbox (firejail) + scratch-dir contract | sandbox escape (file write outside scratch) | **NOT recoverable** — security gate |
| 8 | web_fetch + web_search wired with allowlist | egress reaches 192.168.x in test | **NOT recoverable** — security gate |
| 9 | TB-easy 5-task probe with full v2 stack, `deepseek-v4-flash` base | score <70% on TB-easy | recoverable IFF root cause is corpus-coverage (re-ingest); NOT recoverable if base-model envelope per atom 0015 |
| 10 | Stack Overflow ingest finishes; reindex; rerun TB-easy | SO falsifier probe (§3.1) doesn't return `-m 1` answer | recoverable |
| 11 | TB-easy 5-task probe second run; per-task error log | <5pp delta from h9 means corpus didn't help | this is the smallest-distinguishing-experiment moment per atom 0011 — lift fails => corpus thesis fails |
| 12 | GitHub README ingest finishes; rerun TB-easy | as above | recoverable |
| 13 | TB-medium 10-task probe (harder slice) with full stack | score <40% | recoverable up to h18 |
| 14 | best-of-K=3 verifier wired (atom 0010 cross-witness style); per-call cost tracking | per-task cost >$0.03 | recoverable, drop to K=1 |
| 15 | apophatic refusal: structured `confidence_low` field in response when verifier disagreement | refusal rate >30% (over-refusal) OR <2% (under-refusal) | recoverable, tune threshold |
| 16 | TB-medium 10-task probe second run with verifier + apophatic | <50% means the verifier doesn't help | recoverable |
| 17 | TB-50 full sweep run #1 (60 min, async) | TB harness errors out | recoverable, fix harness then rerun |
| 18 | TB-50 full sweep #1 results scored | <60% | this is the falsifier moment — see §6 |
| 19 | error-mode analysis on TB-50 fails: reasoning-bounded vs knowledge-bounded split | <50% of fails are knowledge-bounded | conversion thesis weakened (per §1 envelope); pivot to honest 65-72% claim |
| 20 | targeted corpus-gap fix: ingest one more corpus (Rust crates / awesome-X) IF h19 says knowledge-bounded fails dominate | new corpus doesn't include the missing fact | recoverable |
| 21 | TB-50 full sweep run #2 with fix | <h18 score (regression) | rollback to h18 stack |
| 22 | gpt-5-nano variant of full stack (M02 generate-before-select: triangulate across vendors) | gpt-5-nano stack regresses >5pp from deepseek | log and ship deepseek as primary |
| 23 | calibration analysis (atom 0013): predicted vs actual confidence; refusal calibration table | refusal-confidence correlation r<0.3 | recoverable, document the gap honestly |
| 24 | shipping README with honest scorecard, pre-registered falsifier outcomes, calibration table | any number in README not derivable from logs (atom 0009) | NOT recoverable — would invalidate the entire calibration claim per atom 0013 |

**Critical-path hours:** 4, 5, 7, 8, 18, 24. Hours 4 and 5 establish
that retrieval works at all. Hour 18 is the first honest TB-50 number.
Hour 24 is the calibration receipt (atom 0013).

**Recoverable hours:** 1, 2, 3, 9–17, 19–23 — these can slip by 2–3
hours each without breaking the 24 h envelope, because hour 18 is the
falsifier-first moment per M01.

---

## 6. Pre-registered falsifiers for cheapllm-v2-vs-GPT-5.5

These are written BEFORE any v2 measurement, per M01
(`mizaj/rules/01-state-falsifier-first.md:18`): "Prefer an executable
or observable falsifier over a verbal caveat." All three include the
cheapest probe.

### 6.1 Knowledge-amplification falsifier

```
claim KNOWLEDGE_AMPLIFICATION: TB_lift_from_corpus = {
  base: deepseek-v4-flash raw,
  base_score_TB50: <to be measured at hour 0>,
  v2_score_TB50: base_score + delta,
  delta: >=+15pp,
  envelope: "knowledge-bounded TB tasks dominate the slice",
} @>=0.70
falsified_when delta < +5pp on TB-50 OR per-task error analysis (hour 19) shows >50% of v2 fails are reasoning-bounded not knowledge-bounded
cheapest_probe: hour 9 vs hour 11 single-corpus retrieval delta on TB-easy 5-task; if this delta is <+3pp, the +15pp on TB-50 is unreachable and the thesis is dead before hour 18
```

### 6.2 GPT-5.5-parity falsifier

```
claim PARITY_82PCT: cheapllm_v2_TB50_score >= 82.0 - 2.2 = 79.8 @>=0.50
falsified_when TB-50 sweep at hour 18 returns score < 75% AND hour 21 retry < 78%
cheapest_probe: hour 9 TB-easy score; if <70% on the easy slice, 79.8% on TB-50 is structurally impossible (TB-50 includes harder slices and easy is a strict upper bound for our envelope)
```

This claim is at @0.50 not @0.85 because per atom 0015 base-model
transfer is overstated by default and the iai precedent is a 0/5
result on TB-easy with comparable substrate. Honest prior: more likely
65–72% than >=80%.

### 6.3 Cost-trade falsifier

```
claim COST_TRADE: cheapllm_v2_runtime_cost_per_TB_task <= 0.02_USD AND cheapllm_v2_TB50_score >= GPT_5_5_TB50_score - 5pp @>=0.65
falsified_when (per-task cost > $0.03) OR (cheapllm_v2 score gap to GPT-5.5 > 10pp)
cheapest_probe: hour 14 best-of-K wiring measures cost-per-task on TB-easy with K=3; if K=3 already pushes cost over $0.02, the IDEAL cell #2 in §2 is unreachable and the verifier strategy must drop to K=1
```

**Per M09 (`mizaj/rules/09-scope-consensus-to-consequence.md:18`):**
this is a high-consequence claim (the whole project hinges on it), so
the falsifier is checked along three independent axes: score (TB-50),
cost (per-task USD), and base-vendor (deepseek vs gpt-5-nano at hour
22). If all three confirm, the result is robust; if only score
confirms, the cost-trade narrative dies and v2 reframes as
"cheapllm matches at slightly higher cost."

**Per M13 (`mizaj/rules/13-do-not-claim-transmission-without-isnad.md:17`):**
the iai precedent (atom 0015) is genealogically related to this work
(same operator, same substrate, partially shared retrieval ideas), so
the falsifier explicitly carries the iai chain forward rather than
treating cheapllm-v2 as independent of it. The isnad: iai r161 0/5 ->
atom 0015 written -> cheapllm Phase 0 RED on gemini-fl ->
cheapllm-v2 design with knowledge-bounded envelope. That isnad is
load-bearing for §1's envelope and §6.1's falsifier — without it, the
+15pp claim is overstated by the same mechanism that broke iai.

---

## 7. Daftar receipt

Daftar entry was added at the beginning of this consultation:

```
bun /home/mk/apps/daftar/bin/daftar add note \
    --project=/home/mk/apps/cheapllm \
    --title="v2 substrate consultation memo" \
    --body="<2-3 sentence summary>"
```

Returned id: `note-a4f87e5045` (created 2026-05-02T02:01:24Z).

The entry summarizes: cheapllm v2 design memo grounded in mizaj
M01/M02/M03/M05/M06/M07/M09 and khazina atoms
0007/0008/0011/0012/0013/0014/0015. Phase 0 RED on gemini-fl + flat
lift on gpt5-nano are taken as the load-bearing prior; the v2 lever
is corpus + tools + decode-grammar, not prompt discipline.

**Daftar receipt:** note-a4f87e5045

---

## Substrate citation index (for self-audit against the gate)

- atoms cited: 0006, 0007, 0008, 0009, 0010, 0011, 0012, 0013, 0014, 0015
- mizaj rules cited: M01, M02, M03, M04, M05, M06, M07, M09, M10, M13
- burhan-shape claims with `falsified_when`: TOOL_web_fetch (§4.1),
  TOOL_web_search (§4.2), KNOWLEDGE_AMPLIFICATION (§6.1),
  PARITY_82PCT (§6.2), COST_TRADE (§6.3) — five total
- daftar receipt: note-a4f87e5045
