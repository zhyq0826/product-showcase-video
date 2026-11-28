#!/bin/sh
# 用法：use-style.sh <工程目录> <风格> [--assets]
# 把工程换成另一个风格：改 promo.conf，重新合成 assets/theme.css 和 assets/motion.js。
# 默认保留工程自己的背景；带 --assets 才用新风格的默认背景替换 assets/bg.jpg。
set -eu
. "$(dirname "$0")/lib.sh"
dir="$(cd "${1:?用法：use-style.sh <工程目录> <风格> [--assets]}" && pwd)"
style="${2:?缺少风格名}"
[ -d "$skill/styles/$style" ] || { echo "没有这个风格：${style}（可选：$(ls "$skill/styles" | tr '\n' ' ')）" >&2; exit 1; }

KITS=""
. "$dir/promo.conf"
printf 'STYLE=%s\nKITS="%s"\n' "$style" "$KITS" > "$dir/promo.conf"
[ "${3:-}" = --assets ] && cp "$skill/styles/$style/bg.jpg" "$dir/assets/bg.jpg"
build_assets "$dir"
echo "已切换到风格 ${style}，改完重新检查、重新渲染"
