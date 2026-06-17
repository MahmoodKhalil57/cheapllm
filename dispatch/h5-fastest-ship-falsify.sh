#!/usr/bin/env bash
set -u
MEMO=/home/mk/apps/cheapllm/docs/h5-fastest-ship-memo.md
[ -f "$MEMO" ] || { echo "FAIL: memo missing"; exit 10; }
LINES=$(wc -l <"$MEMO")
[ "$LINES" -ge 80 ] || { echo "FAIL: only $LINES lines (need >=80)"; exit 11; }
ATOM=$(grep -oE '(atom[ -]0[0-9]{3}|0[0-9]{3}-[a-z][a-z-]+)' "$MEMO" | sort -u | wc -l)
MIZAJ=$(grep -oE '(\bM[0-9]{2}\b|mizaj/rules/[0-9]{2}-)' "$MEMO" | sort -u | wc -l)
BURHAN=$(grep -c 'falsified_when' "$MEMO")
DAFTAR=$(grep -cE 'note-[0-9a-f]{8,}' "$MEMO")
echo "lines=$LINES atoms=$ATOM mizaj=$MIZAJ burhan=$BURHAN daftar=$DAFTAR"
[ "$ATOM" -ge 5 ] || { echo "FAIL: $ATOM atoms (need >=5)"; exit 12; }
[ "$MIZAJ" -ge 5 ] || { echo "FAIL: $MIZAJ mizaj (need >=5)"; exit 13; }
[ "$BURHAN" -ge 3 ] || { echo "FAIL: $BURHAN burhan (need >=3, one per Q1/Q2/Q3)"; exit 14; }
[ "$DAFTAR" -ge 1 ] || { echo "FAIL: no daftar receipt"; exit 15; }
echo OK
