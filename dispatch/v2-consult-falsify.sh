#!/usr/bin/env bash
# Falsification gate for the v2 consult dispatch. Runs AFTER the agent
# reports success. Verifies the memo exists, has substrate citations
# (atoms/mizaj/burhan), and references a daftar receipt.

set -u
MEMO=/home/mk/apps/cheapllm/docs/v2-substrate-memo.md

if [ ! -f "$MEMO" ]; then
  echo "FAIL: memo missing at $MEMO"
  exit 10
fi

LINES=$(wc -l <"$MEMO")
if [ "$LINES" -lt 80 ]; then
  echo "FAIL: memo only $LINES lines (need >=80, design memos shouldn't be tiny)"
  exit 11
fi

# Atom citations: forms like "atom 0012", "atom-0007", "0015-research-..."
ATOM_COUNT=$(grep -oE '(atom[ -]0[0-9]{3}|0[0-9]{3}-[a-z][a-z-]+)' "$MEMO" | sort -u | wc -l)
# Mizaj rule citations: forms like "M01", "M06", or path "mizaj/rules/06-..."
MIZAJ_COUNT=$(grep -oE '(\bM[0-9]{2}\b|mizaj/rules/[0-9]{2}-)' "$MEMO" | sort -u | wc -l)
# Burhan claims: must contain "falsified_when" lines
BURHAN_COUNT=$(grep -c 'falsified_when' "$MEMO")
# Daftar receipt: mentions a note-XXXXXXX id
DAFTAR_COUNT=$(grep -cE 'note-[0-9a-f]{8,}' "$MEMO")

echo "atoms=$ATOM_COUNT  mizaj=$MIZAJ_COUNT  burhan=$BURHAN_COUNT  daftar=$DAFTAR_COUNT"

[ "$ATOM_COUNT"  -ge 5 ] || { echo "FAIL: only $ATOM_COUNT atom citations (need >=5)";  exit 12; }
[ "$MIZAJ_COUNT" -ge 5 ] || { echo "FAIL: only $MIZAJ_COUNT mizaj citations (need >=5)"; exit 13; }
[ "$BURHAN_COUNT" -ge 2 ] || { echo "FAIL: only $BURHAN_COUNT burhan claims (need >=2)"; exit 14; }
[ "$DAFTAR_COUNT" -ge 1 ] || { echo "FAIL: no daftar receipt id in memo";                exit 15; }

echo "OK"
