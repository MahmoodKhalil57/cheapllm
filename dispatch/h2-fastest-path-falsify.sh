#!/usr/bin/env bash
# Falsification gate for the H2 fastest-path consult.
# Verifies the memo exists, has substrate citations (atoms/mizaj/burhan),
# and references a daftar receipt.

set -u
MEMO=/home/mk/apps/cheapllm/docs/h2-fastest-path-memo.md

if [ ! -f "$MEMO" ]; then
  echo "FAIL: memo missing at $MEMO"
  exit 10
fi

LINES=$(wc -l <"$MEMO")
if [ "$LINES" -lt 100 ]; then
  echo "FAIL: memo only $LINES lines (need >=100)"
  exit 11
fi

# Atom citations: forms like "atom 0012", "atom-0007", "0015-research-..."
ATOM_COUNT=$(grep -oE '(atom[ -]0[0-9]{3}|0[0-9]{3}-[a-z][a-z-]+)' "$MEMO" | sort -u | wc -l)
# Mizaj rule citations: forms like "M01"–"M13" or "mizaj/rules/06-..."
MIZAJ_COUNT=$(grep -oE '(\bM[0-9]{2}\b|mizaj/rules/[0-9]{2}-)' "$MEMO" | sort -u | wc -l)
# Burhan claims: must contain "falsified_when" lines
BURHAN_COUNT=$(grep -c 'falsified_when' "$MEMO")
# Daftar receipt: mentions a note-XXXXXXX id
DAFTAR_COUNT=$(grep -cE 'note-[0-9a-f]{8,}' "$MEMO")

echo "lines=$LINES  atoms=$ATOM_COUNT  mizaj=$MIZAJ_COUNT  burhan=$BURHAN_COUNT  daftar=$DAFTAR_COUNT"

[ "$ATOM_COUNT"  -ge 6 ] || { echo "FAIL: only $ATOM_COUNT atom citations (need >=6)";  exit 12; }
[ "$MIZAJ_COUNT" -ge 6 ] || { echo "FAIL: only $MIZAJ_COUNT mizaj citations (need >=6)"; exit 13; }
[ "$BURHAN_COUNT" -ge 3 ] || { echo "FAIL: only $BURHAN_COUNT burhan claims (need >=3)"; exit 14; }
[ "$DAFTAR_COUNT" -ge 1 ] || { echo "FAIL: no daftar receipt id in memo";                 exit 15; }

echo "OK"
