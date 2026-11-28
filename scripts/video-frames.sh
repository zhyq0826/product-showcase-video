#!/bin/sh
# 用法：video-frames.sh <成片 mp4> <输出 jpg> [截帧时间，逗号分隔，默认每 2.5 秒一张]
# 从渲染好的成片里截帧拼成联系表，和预览截帧对照。
set -eu
video="${1:?用法：video-frames.sh <成片> <输出 jpg> [时间]}"
out="${2:?缺少输出文件}"
times="${3:-}"
if [ -z "$times" ]; then
  len=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$video")
  times=$(awk -v l="$len" 'BEGIN { for (t = 0.5; t < l; t += 2.5) printf "%s%.2f", (t > 0.5 ? "," : ""), t }')
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
i=0
for t in $(echo "$times" | tr ',' ' '); do
  i=$((i + 1))
  ffmpeg -v error -y -ss "$t" -i "$video" -frames:v 1 -vf "scale=640:-1" "$tmp/$(printf %03d $i).jpg"
done
cols=4
rows=$(( (i + cols - 1) / cols ))
ffmpeg -v error -y -framerate 1 -i "$tmp/%03d.jpg" -vf "tile=${cols}x${rows}:padding=4" -frames:v 1 "$out"
echo "联系表：${out}（${i} 张，时间 ${times}）"
