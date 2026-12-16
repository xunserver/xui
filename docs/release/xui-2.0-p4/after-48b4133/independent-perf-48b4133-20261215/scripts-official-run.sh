#!/usr/bin/env bash
set -u
EVID="/var/tmp/xui-p4-independent-perf-48b4133-20261215"
WS="/home/xun/orca/workspaces/xui/xui-p4-grid-terminal"
OUT="/var/tmp/xui-p4-independent-perf-48b4133-20261215/official-paired/batch-1"
mkdir -p "$OUT" "/var/tmp/xui-p4-independent-perf-48b4133-20261215/logs"
MON="/var/tmp/xui-p4-independent-perf-48b4133-20261215/logs/system-monitor-batch-1.log"
WRAP_LOG="/var/tmp/xui-p4-independent-perf-48b4133-20261215/logs/official-paired-batch-1.wrapper.log"
emit() {
  local ts=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  local load=$(cat /proc/loadavg)
  local cpus=$(awk '/^cpu[0-3] /{printf "%s %s %s %s %s %s %s;",$1,$2,$3,$4,$5,$6,$7}' /proc/stat)
  local top=$(ps -eo pid,pcpu,pmem,comm --sort=-pcpu | head -7 | tr '\n' '|' )
  echo "$ts load=[$load] cpu0to3=[$cpus] top=[$top]" >> "$MON"
}
: > "$MON"
emit
node "$WS/docs/release/xui-2.0-p4/browser-perf-paired.mjs" \
  --label independent-official-batch-1 \
  --outDir "$OUT" \
  --baselineUrl http://127.0.0.1:15110 \
  --baselineFixture /var/tmp/xui-p4-81-baseline-5d2ce99-20261214/fixture-dist \
  --baselineSha 5d2ce999990d53d77396937b6df602fb64682de9 \
  --afterUrl http://127.0.0.1:15117 \
  --afterFixture /var/tmp/xui-p4-after-48b4133/fixture-dist \
  --afterSha 48b41337e20c3676979a49cc5ad8281fac9299c7 \
  --fixtureSource "$EVID/fixture-source" \
  --pairs 5 --warmups 1 > "$WRAP_LOG" 2>&1 &
WPID=$!
echo $WPID > "/var/tmp/xui-p4-independent-perf-48b4133-20261215/logs/official-paired-batch-1.pid"
while kill -0 $WPID 2>/dev/null; do sleep 5; emit; done
wait $WPID
EC=$?
emit
echo "WRAPPER_EXIT=$EC" >> "$WRAP_LOG"
echo "WRAPPER_EXIT=$EC"
