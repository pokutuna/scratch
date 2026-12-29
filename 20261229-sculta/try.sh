#!/bin/sh
# 使い方: ./try.sh pelican/v8 [view]   models/pelican/v8.sculta をビルドして out/ に画像と GLB を出す
set -e
cd "$(dirname "$0")"
name=$(echo "$1" | tr / -)
mkdir -p out
npx sculta-3d eval --strict --critique --profile visual --scene --size 1024 --view "${2:-quad}" \
  --out "out/$name.glb" --render "out/$name.png" "models/$1.sculta"
