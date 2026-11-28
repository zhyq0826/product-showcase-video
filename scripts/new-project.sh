#!/bin/sh
# 用法：new-project.sh <工程目录> [--style <风格>] [--kit <组件包>]... [--example <案例>] [--no-install]
# 建好宣传片工程：按风格和组件包合成 assets/theme.css、assets/motion.js，复制渲染脚本，打包本地字体和 GSAP。
# --example 会带上案例的风格设定、素材和全部片子。重复执行不覆盖已改过的 brand.js 和素材。
set -eu
. "$(dirname "$0")/lib.sh"
dir="${1:?用法：new-project.sh <工程目录> [--style 风格] [--kit 组件包]... [--example 案例] [--no-install]}"
shift
style=""
kits=""
example=""
install=1
while [ $# -gt 0 ]; do
  case "$1" in
    --style) style="$2"; shift 2 ;;
    --kit) kits="${kits:+$kits }$2"; shift 2 ;;
    --example) example="$2"; shift 2 ;;
    --no-install) install=0; shift ;;
    *) echo "未知参数：$1" >&2; exit 1 ;;
  esac
done

mkdir -p "$dir/assets" "$dir/films" "$dir/renders" "$dir/docs"
dir="$(cd "$dir" && pwd)"

STYLE="saas-light"
KITS=""
[ -f "$dir/promo.conf" ] && . "$dir/promo.conf"
if [ -n "$example" ]; then
  src="$skill/examples/$example"
  [ -d "$src" ] || { echo "没有这个案例：$example" >&2; exit 1; }
  . "$src/example.conf"
fi
STYLE="${style:-$STYLE}"
KITS="${kits:-$KITS}"
for kit in $KITS; do [ -d "$skill/kits/$kit" ] || { echo "没有这个组件包：$kit" >&2; exit 1; }; done
printf 'STYLE=%s\nKITS="%s"\n' "$STYLE" "$KITS" > "$dir/promo.conf"

copy_new "$skill/engine/brand.js" "$dir/assets/brand.js"
copy_new "$skill/engine/render.sh" "$dir/render.sh"
copy_new "$skill/engine/package.json" "$dir/package.json"
copy_new "$skill/engine/gitignore" "$dir/.gitignore"
chmod +x "$dir/render.sh"

if [ -n "$example" ]; then
  cp "$src/assets/"* "$dir/assets/"
  cp -R "$src/films/" "$dir/films/"
  cp "$src/README.md" "$dir/docs/case.md"
fi
copy_new "$skill/styles/$STYLE/bg.jpg" "$dir/assets/bg.jpg"

build_assets "$dir"
for film in "$dir"/films/*/; do
  [ -d "$film" ] && ln -sfn ../../assets "${film}assets"
done

if [ "$install" = 1 ]; then
  (cd "$dir" && npm install --no-audit --no-fund)
fi
vendor_assets "$dir"

echo "工程已就绪：${dir}（风格 ${STYLE}，组件包 ${KITS:-无}）"
