#!/bin/sh
# 用法：make-background.sh <输出 jpg> [原图] [叠色，默认 0xdbe8ff] [叠色不透明度，默认 0.35]
# 有原图：裁成 1920x1080、降饱和、叠一层浅色，保证上面的黑字清楚。
# 没原图：生成白底加底部浅蓝光晕。
set -eu
out="${1:?用法：make-background.sh <输出 jpg> [原图] [叠色] [不透明度]}"
image="${2:-}"
tint="${3:-0xdbe8ff}"
opacity="${4:-0.35}"

if [ -n "$image" ]; then
  ffmpeg -v error -y -i "$image" -f lavfi -i "color=c=$tint:s=1920x1080" -filter_complex \
    "[0]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,eq=saturation=0.6:brightness=0.04,format=rgb24[img];\
[1]format=rgb24[tint];[img][tint]blend=all_mode=normal:all_opacity=$opacity" \
    -frames:v 1 -q:v 3 "$out"
else
  ffmpeg -v error -y -f lavfi -i "color=c=white:s=1920x1080" -vf \
    "format=rgb24,geq=r='255-40*exp(-((X-960)*(X-960)+(Y-1250)*(Y-1250))/900000)':g='255-22*exp(-((X-960)*(X-960)+(Y-1250)*(Y-1250))/900000)':b='255'" \
    -frames:v 1 -q:v 3 "$out"
fi
echo "背景已生成：$out"
