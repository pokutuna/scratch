#!/bin/sh
# acemusic のモデルプロセスのメモリ (top の MEM 列、Metal の確保分を含む) を 1 秒ごとに測り、
# 合計の最大値を表示する。make run と同時に別のターミナルで動かし、Ctrl-C で止める
max=0
trap 'echo "peak total: ${max} MB"; exit 0' INT TERM
while :; do
  pids=$(pgrep -f 'acemusic\.(backend|generate)' | sed 's/^/-pid /' | tr '\n' ' ')
  if [ -n "$pids" ]; then
    # MEM は 123M や 4.5G の形式。MB に揃えて合計する
    total=$(top -l 1 $pids -stats mem | awk '
      /^[0-9.]+[KMG]\+?-?$/ {
        v = $1; sub(/[+-]+$/, "", v); u = substr(v, length(v)); n = substr(v, 1, length(v) - 1)
        if (u == "G") n *= 1024; else if (u == "K") n /= 1024
        s += n
      } END { printf "%d", s }')
    [ "$total" -gt "$max" ] && max=$total
    printf '%s total=%s MB peak=%s MB\n' "$(date +%T)" "$total" "$max"
  fi
  sleep 1
done
