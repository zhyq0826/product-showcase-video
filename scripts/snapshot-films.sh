#!/bin/sh
# 用法：snapshot-films.sh <工程目录> <输出目录> [片子目录名...]
# 在每个镜头开始后 0.6 秒、结束前 0.4 秒，以及每 2 秒截一帧，存到 <输出目录>/<片子>/。改共享样式前后各跑一次，再用 compare-frames.sh 对比。
set -eu
. "$(dirname "$0")/lib.sh"
dir="$(cd "${1:?用法：snapshot-films.sh <工程目录> <输出目录> [片子...]}" && pwd)"
mkdir -p "${2:?缺少输出目录}"
out="$(cd "$2" && pwd)"
shift 2
films="$*"
[ -n "$films" ] || films="$(ls "$dir/films")"

cd "$dir"
for film in $films; do
  times="$(dense_times "films/$film/index.html")"
  npx hyperframes snapshot "films/$film" --at "$times" --no-end > /dev/null 2>&1 || true
  latest="$(ls -td "films/$film/.hyperframes/artifacts/snapshots/"*/ | head -1)"
  rm -rf "${out:?}/$film"
  mkdir -p "$out/$film"
  cp "$latest"frame-*.png "$out/$film/"
  echo "${film}：$(ls "$out/$film" | wc -l | tr -d ' ') 张"
done
