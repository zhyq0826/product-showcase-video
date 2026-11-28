#!/bin/sh
# 用法：new-film.sh <工程目录> <编号-名称> [总时长秒数，默认 25.2] [标题]
# 按模板建 films/<编号-名称>/index.html（三个镜头 + 3 秒品牌卡），并软链接共享 assets。
set -eu
skill="$(cd "$(dirname "$0")/.." && pwd)"
dir="${1:?用法：new-film.sh <工程目录> <编号-名称> [总时长] [标题]}"
name="${2:?缺少片子名，例如 08-search}"
duration="${3:-25.2}"
title="${4:-$name}"
film="$dir/films/$name"

[ -e "$film/index.html" ] && { echo "已存在：$film/index.html" >&2; exit 1; }
mkdir -p "$film"
ln -sfn ../../assets "$film/assets"

shot=$(awk -v d="$duration" 'BEGIN { printf "%.2f", (d - 3) / 3 }')
at2=$shot
at3=$(awk -v s="$shot" 'BEGIN { printf "%.2f", s * 2 }')
brand_at=$(awk -v d="$duration" 'BEGIN { printf "%.2f", d - 3 }')

music=""
for f in music-long.m4a music.m4a; do
  [ -f "$dir/assets/$f" ] && { music="$f"; break; }
done
audio=""
[ -n "$music" ] && audio="      <audio id=\"bgm\" src=\"assets/$music\" data-start=\"0\" data-duration=\"$duration\" data-track-index=\"10\" data-volume=\"0.9\"></audio>"

awk -v title="$title" -v duration="$duration" -v shot="$shot" -v at2="$at2" -v at3="$at3" \
    -v brand_at="$brand_at" -v audio="$audio" '
  $0 == "{{AUDIO}}" { if (audio != "") print audio; next }
  {
    gsub(/\{\{TITLE\}\}/, title); gsub(/\{\{DURATION\}\}/, duration); gsub(/\{\{SHOT\}\}/, shot)
    gsub(/\{\{AT2\}\}/, at2); gsub(/\{\{AT3\}\}/, at3); gsub(/\{\{BRAND_AT\}\}/, brand_at)
    print
  }' "$skill/template/film.html" > "$film/index.html"

echo "已创建：$film/index.html（${duration} 秒，配乐：${music:-无}）"
