#!/bin/sh
# 用法：verify-styles.sh [--render] [风格...]
# 标准样片（案例场景 2）在每个风格下：检查有没有写死颜色、hyperframes check、按镜头截帧；带 --render 再草稿渲染。
# 工作目录在 ${TMPDIR:-/tmp}/promo-verify，依赖只装一次。
set -eu
. "$(dirname "$0")/lib.sh"
render=0
[ "${1:-}" = --render ] && { render=1; shift; }
styles="$*"
[ -n "$styles" ] || styles="$(ls "$skill/styles")"
case_dir="$skill/examples/ai-workspace"
sample="$case_dir/films/02-recommend/index.html"
work="${TMPDIR:-/tmp}/promo-verify"
mkdir -p "$work/cache"

echo "== 标准样片规则检查"
lint_portable "$sample"
echo "  通过：没有写死颜色"

if [ ! -d "$work/cache/node_modules" ]; then
  cp "$skill/engine/package.json" "$work/cache/"
  (cd "$work/cache" && npm install --no-audit --no-fund > /dev/null)
fi

failed=0
for style in $styles; do
  echo "== 风格 $style"
  p="$work/$style"
  rm -rf "$p"
  mkdir -p "$p/assets" "$p/films/02-recommend"
  cp "$sample" "$p/films/02-recommend/index.html"
  cp "$case_dir/assets/brand.js" "$case_dir/assets/logo.png" "$case_dir/assets/"music*.m4a "$p/assets/"
  ln -s "$work/cache/node_modules" "$p/node_modules"
  sh "$skill/scripts/new-project.sh" "$p" --style "$style" --kit ai-agent --no-install > /dev/null

  if (cd "$p" && npx hyperframes check films/02-recommend 2>&1) | grep -q "Check passed"; then
    echo "  check 通过"
  else
    echo "  check 未通过：cd $p && npx hyperframes check films/02-recommend"
    failed=1
    continue
  fi
  (cd "$p" && npx hyperframes snapshot films/02-recommend --at "$(section_times films/02-recommend/index.html)" --no-end > /dev/null 2>&1) || true
  sheet="$(ls -td "$p/films/02-recommend/.hyperframes/artifacts/snapshots/"*/ | head -1)"
  echo "  截帧：${sheet}contact-sheet*.jpg"
  if [ "$render" = 1 ]; then
    (cd "$p" && ./render.sh 02-recommend draft | tail -1)
    echo "  成片：$p/renders/02-recommend.mp4"
  fi
done
[ "$failed" = 0 ]
