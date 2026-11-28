#!/bin/sh
# 用法：check-film.sh <工程目录> <片子目录名> [截帧时间，逗号分隔]
# 先跑 hyperframes check，再截帧。默认在每个镜头开始后 0.6 秒和结束前 0.4 秒各截一张。
set -eu
dir="$(cd "${1:?用法：check-film.sh <工程目录> <片子> [时间]}" && pwd)"
film="${2:?缺少片子名}"
html="$dir/films/$film/index.html"

cd "$dir"
npx hyperframes check "films/$film"

times="${3:-}"
if [ -z "$times" ]; then
  times=$(grep -o '<section[^>]*data-start="[0-9.]*" data-duration="[0-9.]*"' "$html" \
    | sed -E 's/.*data-start="([0-9.]+)" data-duration="([0-9.]+)".*/\1 \2/' \
    | awk '{ printf "%s%.2f,%.2f", (NR > 1 ? "," : ""), $1 + 0.6, $1 + $2 - 0.4 }')
fi
echo "截帧时间：$times"
npx hyperframes snapshot "films/$film" --at "$times" --no-end || true
latest=$(ls -td "films/$film/.hyperframes/artifacts/snapshots/"*/ 2>/dev/null | head -1)
[ -n "$latest" ] && echo "截帧目录：${dir}/${latest}（总览 contact-sheet-*.jpg）"
