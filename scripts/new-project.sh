#!/bin/sh
# 用法：new-project.sh <工程目录> [--example <案例名>] [--no-install]
# 建好宣传片工程：共享资产、渲染脚本、本地字体和 GSAP；--example 会把案例的素材和全部片子一起放进来。
set -eu
skill="$(cd "$(dirname "$0")/.." && pwd)"
dir="${1:?用法：new-project.sh <工程目录> [--example <案例名>] [--no-install]}"
shift
example=""
install=1
while [ $# -gt 0 ]; do
  case "$1" in
    --example) example="$2"; shift 2 ;;
    --no-install) install=0; shift ;;
    *) echo "未知参数：$1" >&2; exit 1 ;;
  esac
done

mkdir -p "$dir/assets" "$dir/films" "$dir/renders" "$dir/docs"
dir="$(cd "$dir" && pwd)"

cp -n "$skill/template/assets/"* "$dir/assets/"
cp -n "$skill/template/render.sh" "$dir/render.sh"
cp -n "$skill/template/package.json" "$dir/package.json"
cp -n "$skill/template/gitignore" "$dir/.gitignore"
chmod +x "$dir/render.sh"

if [ -n "$example" ]; then
  src="$skill/examples/$example"
  [ -d "$src" ] || { echo "没有这个案例：$example" >&2; exit 1; }
  cp "$src/assets/"* "$dir/assets/"
  cp -R "$src/films/" "$dir/films/"
  cp "$src/README.md" "$dir/docs/case.md"
fi

[ -f "$dir/assets/bg.jpg" ] || sh "$skill/scripts/make-background.sh" "$dir/assets/bg.jpg"

for film in "$dir"/films/*/; do
  [ -d "$film" ] && ln -sfn ../../assets "${film}assets"
done

if [ "$install" = 1 ]; then
  (cd "$dir" && npm install --no-audit --no-fund)
fi

if [ -d "$dir/node_modules/@fontsource/noto-sans-sc" ]; then
  mkdir -p "$dir/assets/fonts"
  : > "$dir/assets/fonts.css"
  for font in noto-sans-sc:400 noto-sans-sc:500 noto-sans-sc:600 noto-sans-sc:700 jetbrains-mono:400 jetbrains-mono:600; do
    pkg="${font%:*}"
    weight="${font#*:}"
    sed -e "s#, url(\./files/[^)]*\.woff) format('woff')##" -e 's#\./files/#fonts/#g' \
      "$dir/node_modules/@fontsource/$pkg/$weight.css" >> "$dir/assets/fonts.css"
    cp "$dir/node_modules/@fontsource/$pkg/files/"*"-$weight-normal.woff2" "$dir/assets/fonts/"
  done
  cp "$dir/node_modules/gsap/dist/gsap.min.js" "$dir/assets/gsap.min.js"
else
  echo "未安装依赖：跑过 npm install 后重新执行本脚本，生成 assets/fonts.css 和 assets/gsap.min.js" >&2
fi

echo "工程已就绪：$dir"
