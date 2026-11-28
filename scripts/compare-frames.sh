#!/bin/sh
# 用法：compare-frames.sh <改动前目录> <改动后目录> [最低 PSNR，默认 50]
# 逐张对比 snapshot-films.sh 的截帧。完全一致记为 inf；任何一张低于阈值或缺图就以非 0 退出。
set -eu
before="${1:?用法：compare-frames.sh <改动前> <改动后> [阈值]}"
after="${2:?缺少改动后目录}"
floor="${3:-50}"
bad=0
total=0
for a in "$before"/*/*.png; do
  rel="${a#"$before"/}"
  b="$after/$rel"
  total=$((total + 1))
  if [ ! -f "$b" ]; then
    echo "缺图：$rel"
    bad=$((bad + 1))
    continue
  fi
  psnr="$(ffmpeg -hide_banner -i "$a" -i "$b" -lavfi psnr -f null - 2>&1 | sed -nE 's/.*average:([0-9.]+|inf).*/\1/p' | tail -1)"
  if [ "$psnr" != inf ] && awk -v p="$psnr" -v f="$floor" 'BEGIN { exit !(p < f) }'; then
    echo "不一致：${rel}（PSNR ${psnr} dB）"
    bad=$((bad + 1))
  fi
done
echo "对比 ${total} 张，不一致 ${bad} 张"
[ "$bad" = 0 ]
