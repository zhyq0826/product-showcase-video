#!/bin/sh
# 用法：./render.sh <片子目录名|all> [draft|standard|high]
# 渲染器不跟随软链接，先把片子连同共用 assets 复制成真实文件再渲染。all 时一支接一支排队渲染。
set -eu
target="${1:?用法：./render.sh <片子|all> [draft|standard|high]}"
quality="${2:-high}"
root="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$root/renders"

render_one() {
  film="$1"
  stage="$(mktemp -d)"
  rsync -aL --exclude .hyperframes "$root/films/$film/" "$stage/"
  npx --prefix "$root" hyperframes render "$stage" --quality "$quality" --output "$root/renders/$film.mp4"
  rm -rf "$stage"
  ffprobe -v error -show_entries format=duration,size -of compact "$root/renders/$film.mp4"
}

if [ "$target" = all ]; then
  for dir in "$root"/films/*/; do render_one "$(basename "$dir")"; done
else
  render_one "$target"
fi
