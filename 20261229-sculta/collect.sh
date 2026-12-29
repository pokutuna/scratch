#!/bin/sh
# サブエージェントの作業フォルダと記録から models/ と logs/ を作り直す
# 使い方: ./collect.sh <作業フォルダの親> <記録のフォルダ> <id>=<agent id> ...
set -e
cd "$(dirname "$0")"
base=$1; records=$2; shift 2
for pair in "$@"; do
  id=${pair%%=*}
  mkdir -p "models/$id"
  cp "$base/$id"/v[0-9]*.sculta "models/$id/"
  uv run -q extract-log.py "$id" "$records/agent-${pair#*=}.jsonl" "$base/$id"
done
