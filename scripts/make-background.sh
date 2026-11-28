#!/bin/sh
# 用法：make-background.sh <输出 jpg> [原图 | light | dark] [叠色，默认 0xdbe8ff] [叠色不透明度，默认 0.35]
# 原图：裁成 1920x1080、降饱和、叠一层浅色，保证上面的黑字清楚。
# light（默认）：白底加底部浅蓝光晕。dark：深色底加底部蓝紫光晕。
set -eu
out="${1:?用法：make-background.sh <输出 jpg> [原图|light|dark] [叠色] [不透明度]}"
source="${2:-light}"
tint="${3:-0xdbe8ff}"
opacity="${4:-0.35}"
glow="exp(-((X-960)*(X-960)+(Y-1250)*(Y-1250))/900000)"

case "$source" in
  light)
    ffmpeg -v error -y -f lavfi -i "color=c=white:s=1920x1080" -vf \
      "format=rgb24,geq=r='255-40*$glow':g='255-22*$glow':b='255'" -frames:v 1 -q:v 3 "$out" ;;
  dark)
    ffmpeg -v error -y -f lavfi -i "color=c=black:s=1920x1080" -vf \
      "format=rgb24,geq=r='11+30*$glow':g='13+34*$glow':b='18+80*$glow'" -frames:v 1 -q:v 3 "$out" ;;
  *)
    ffmpeg -v error -y -i "$source" -f lavfi -i "color=c=$tint:s=1920x1080" -filter_complex \
      "[0]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,eq=saturation=0.6:brightness=0.04,format=rgb24[img];\
[1]format=rgb24[tint];[img][tint]blend=all_mode=normal:all_opacity=$opacity" \
      -frames:v 1 -q:v 3 "$out" ;;
esac
echo "背景已生成：$out"
