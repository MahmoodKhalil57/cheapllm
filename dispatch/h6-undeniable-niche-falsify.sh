#!/usr/bin/env bash
set -u
MEMO=/home/mk/apps/cheapllm/docs/h6-undeniable-niche-memo.md
[ -f "$MEMO" ] || { echo "FAIL: memo missing"; exit 10; }
LINES=$(wc -l <"$MEMO")
[ "$LINES" -ge 80 ] || { echo "FAIL: $LINES lines"; exit 11; }
ATOM=$(grep -oE '(atom[ -]0[0-9]{3}|0[0-9]{3}-[a-z][a-z-]+)' "$MEMO" | sort -u | wc -l)
MIZAJ=$(grep -oE '(\bM[0-9]{2}\b|mizaj/rules/[0-9]{2}-)' "$MEMO" | sort -u | wc -l)
BURHAN=$(grep -c 'falsified_when' "$MEMO")
DAFTAR=$(grep -cE 'note-[0-9a-f]{8,}' "$MEMO")
echo "lines=$LINES atoms=$ATOM mizaj=$MIZAJ burhan=$BURHAN daftar=$DAFTAR"
[ "$ATOM" -ge 5 ] || { echo FAIL; exit 12; }
[ "$MIZAJ" -ge 5 ] || { echo FAIL; exit 13; }
[ "$BURHAN" -ge 3 ] || { echo FAIL; exit 14; }
[ "$DAFTAR" -ge 1 ] || { echo FAIL; exit 15; }
echo OK
