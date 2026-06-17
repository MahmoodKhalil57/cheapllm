#!/usr/bin/env bash
# Falsification gate for the H3 multi-axis fastest-path consult.

set -u
MEMO=/home/mk/apps/cheapllm/docs/h3-multi-axis-memo.md

if [ ! -f "$MEMO" ]; then
  echo "FAIL: memo missing at $MEMO"
  exit 10
fi

LINES=$(wc -l <"$MEMO")
if [ "$LINES" -lt 120 ]; then
  echo "FAIL: memo only $LINES lines (need >=120)"
  exit 11
fi

ATOM_COUNT=$(grep -oE '(atom[ -]0[0-9]{3}|0[0-9]{3}-[a-z][a-z-]+)' "$MEMO" | sort -u | wc -l)
MIZAJ_COUNT=$(grep -oE '(\bM[0-9]{2}\b|mizaj/rules/[0-9]{2}-)' "$MEMO" | sort -u | wc -l)
BURHAN_COUNT=$(grep -c 'falsified_when' "$MEMO")
DAFTAR_COUNT=$(grep -cE 'note-[0-9a-f]{8,}' "$MEMO")

echo "lines=$LINES  atoms=$ATOM_COUNT  mizaj=$MIZAJ_COUNT  burhan=$BURHAN_COUNT  daftar=$DAFTAR_COUNT"

[ "$ATOM_COUNT"  -ge 6 ] || { echo "FAIL: only $ATOM_COUNT atom citations (need >=6)";  exit 12; }
[ "$MIZAJ_COUNT" -ge 6 ] || { echo "FAIL: only $MIZAJ_COUNT mizaj citations (need >=6)"; exit 13; }
[ "$BURHAN_COUNT" -ge 4 ] || { echo "FAIL: only $BURHAN_COUNT burhan claims (need >=4)"; exit 14; }
[ "$DAFTAR_COUNT" -ge 1 ] || { echo "FAIL: no daftar receipt id in memo";                 exit 15; }

echo "OK"
