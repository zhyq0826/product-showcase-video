# 脚本共用的函数，由其他脚本 source。
skill="$(cd "$(dirname "$0")/.." && pwd)"

# 目标不存在才复制，已有的文件（用户改过的）保持不动。
copy_new() {
  [ -e "$2" ] || cp "$1" "$2"
}

cat_if() {
  if [ -f "$1" ]; then cat "$1"; fi
}

# 每个镜头开始后 0.6 秒、结束前 0.4 秒，逗号分隔。
section_times() {
  grep -o '<section[^>]*data-start="[0-9.]*" data-duration="[0-9.]*"' "$1" \
    | sed -E 's/.*data-start="([0-9.]+)" data-duration="([0-9.]+)".*/\1 \2/' \
    | awk '{ printf "%s%.2f,%.2f", (NR > 1 ? "," : ""), $1 + 0.6, $1 + $2 - 0.4 }'
}

# 镜头时间点加上每 2 秒一张，用于改动前后对比，长镜头也能覆盖到。
dense_times() {
  duration="$(grep -o 'id="root"[^>]*data-duration="[0-9.]*"' "$1" | sed -E 's/.*data-duration="([0-9.]+)".*/\1/')"
  {
    section_times "$1" | tr ',' '\n'
    echo
    awk -v d="$duration" 'BEGIN { for (t = 1; t < d; t += 2) printf "%.2f\n", t }'
  } | grep . | sort -n -u | paste -sd, -
}

# 可换风格的片子不能写死颜色：<style> 和行内样式里只能用变量，头像（class 含 avatar）的底色例外。
lint_portable() {
  perl -0777 -ne '
    my $bad = 0;
    while (/<style>(.*?)<\/style>/sg) {
      my $css = $1;
      while ($css =~ /(#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\))/g) { print "  <style> 里写死颜色：$1\n"; $bad++ }
    }
    while (/<[a-z0-9]+([^>]*)>/g) {
      my $attrs = $1;
      next unless $attrs =~ /style="([^"]*)"/;
      my $inline = $1;
      next if $attrs =~ /class="[^"]*\bavatar\b/;
      while ($inline =~ /(#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\))/g) { print "  行内样式写死颜色：$1\n"; $bad++ }
    }
    exit($bad ? 1 : 0);
  ' "$1"
}

# 按工程 promo.conf 里的 STYLE 和 KITS 合成 assets/theme.css 和 assets/motion.js。
build_assets() {
  project="$1"
  STYLE=""
  KITS=""
  . "$project/promo.conf"
  [ -d "$skill/styles/$STYLE" ] || { echo "没有这个风格：$STYLE" >&2; return 1; }
  {
    echo "/* 由 product-promo-video 合成，不要手改。风格：${STYLE}；组件包：${KITS:-无} */"
    cat "$skill/styles/$STYLE/tokens.css" "$skill/engine/base.css"
    for kit in $KITS; do cat "$skill/kits/$kit/kit.css"; done
    cat_if "$skill/styles/$STYLE/overrides.css"
    cat_if "$project/assets/project.css"
  } > "$project/assets/theme.css"
  {
    echo "// 由 product-promo-video 合成，不要手改。"
    cat "$skill/engine/motion.js"
    for kit in $KITS; do cat_if "$skill/kits/$kit/kit.js"; done
    cat_if "$project/assets/project.js"
  } > "$project/assets/motion.js"
}

# 从 npm 包里打包本地字体和 GSAP。
vendor_assets() {
  project="$1"
  if [ ! -d "$project/node_modules/@fontsource/noto-sans-sc" ]; then
    echo "未安装依赖：跑过 npm install 后重新执行，生成 assets/fonts.css 和 assets/gsap.min.js" >&2
    return 0
  fi
  mkdir -p "$project/assets/fonts"
  : > "$project/assets/fonts.css"
  for font in noto-sans-sc:400 noto-sans-sc:500 noto-sans-sc:600 noto-sans-sc:700 jetbrains-mono:400 jetbrains-mono:600; do
    pkg="${font%:*}"
    weight="${font#*:}"
    sed -e "s#, url(\./files/[^)]*\.woff) format('woff')##" -e 's#\./files/#fonts/#g' \
      "$project/node_modules/@fontsource/$pkg/$weight.css" >> "$project/assets/fonts.css"
    cp "$project/node_modules/@fontsource/$pkg/files/"*"-$weight-normal.woff2" "$project/assets/fonts/"
  done
  cp "$project/node_modules/gsap/dist/gsap.min.js" "$project/assets/gsap.min.js"
}
