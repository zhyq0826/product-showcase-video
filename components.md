# 组件、动效与画面规则

写片子时查这份。通用样式在 `engine/base.css`，动效在 `engine/motion.js`，题材组件在 `kits/<组件包>/`，颜色在 `styles/<风格>/tokens.css`，品牌设定在工程的 `assets/brand.js`。工程里的 `assets/theme.css`、`assets/motion.js` 由它们合成，不要手改。案例 `examples/ai-workspace/films/` 里每种组件都有用法，看一眼比读说明快。

## 片子骨架

```html
<head> 依次引入：assets/fonts.css → assets/gsap.min.js → assets/brand.js → assets/motion.js → assets/theme.css

<div id="root" data-composition-id="main" data-start="0" data-width="1920" data-height="1080" data-duration="29.2">
  <section id="s1" class="clip scene" data-start="0" data-duration="5" data-track-index="1">
    <div class="fill"></div>
    <h1 id="s1-title" class="headline">一句标题。</h1>
    <div class="frame"><div class="window" id="s1-win">…</div></div>
  </section>
  …
  <section id="s9" class="clip scene" data-start="26.2" data-duration="3" data-track-index="1"
           data-brand="s9" data-sub="关键词 · 关键词 · 关键词"></section>
  <audio id="bgm" src="assets/music-long.m4a" data-start="0" data-duration="29.2" data-track-index="10" data-volume="0.9"></audio>
</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  const { ease, enter, leave, typeIn, tap, click, swap, stepDone, brandOutro } = createMotion(tl); // stepDone 来自组件包 ai-agent
  // … 各镜头动画 …
  brandOutro("s9", 26.2, 29.2);
  window.__timelines["main"] = tl;
</script>
```

**四个数必须相等**：`#root` 的 `data-duration`、最后一个 `section` 的结束时间、`audio` 的 `data-duration`、`brandOutro` 的第三个参数。

## brand.js

| 字段 | 作用 | 覆盖方式 |
|---|---|---|
| `product` | 品牌卡产品名，也填进所有 `.product-name` | — |
| `team` | 填进所有 `.team-name` | `createMotion(tl, { team: "xx" })` |
| `title` | 品牌卡大标题 | 品牌卡 section 上写 `data-title` |
| `cta` | 品牌卡黑色按钮文字 | — |
| `logo` | 品牌卡 logo 路径，空则只显示产品名 | — |
| `accent` | 覆盖 CSS 变量 `--accent` | — |

## motion.js：`createMotion(tl, { team })`

| 函数 | 作用 |
|---|---|
| `enter(targets, at, vars)` | 从透明、下移 36px 进场，0.6 秒；`vars` 可改 `y`、`duration`、`stagger`、`scale` |
| `leave(targets, at)` | 上移 24px 淡出，0.3 秒 |
| `typeIn(selector, at, duration)` | 把文字拆成单字逐个出现 |
| `click(prefix, arriveAt)` | 鼠标从右下方移入，在 `arriveAt` 点击出涟漪 |
| `tap(prefix, at)` | 鼠标原地点击（鼠标已在画面上时用） |
| `swap(from, to, at)` | 两段文字原地替换，配合 `.swap` 容器 |
| `stepDone(id, at)` | 执行步骤进场，"执行中…"变成"✓ 完成"（组件包 `ai-agent`） |
| `brandOutro(prefix, at, filmEnd)` | 品牌卡动画，并在最后 1.2 秒把 `#bgm` 音量降到 0 |

鼠标：在要点的元素里放 `<div class="cursor" data-cursor="c1"></div>`，然后 `click("c1", 时间)`；点完用 `tl.set("#c1-cursor", { opacity: 0 }, 时间)` 隐藏。

替换文字：

```html
<span class="swap"><span id="b-copy">Copy</span><span id="b-done">✓ Copied</span></span>
```
```js
tl.set("#b-done", { opacity: 0 }, 0);  // 先藏起来
swap("#b-copy", "#b-done", 6.2);
```

组件包和工程的 `assets/project.js` 用同一种写法往 `createMotion` 里加函数：

```js
window.PROMO_KITS.push((tl, { enter }) => ({
  popIn(id, at) { enter(`#${id}`, at, { scale: 0.96 }); },
}));
```

## 组件

标"ai-agent"的来自组件包 `kits/ai-agent/`，工程 `promo.conf` 的 `KITS` 里有它才能用；其余来自 `engine/base.css`。

| 类名 | 用途 |
|---|---|
| `.scene` `.fill` | 每个镜头铺满整屏背景，`.fill` 放在每个 section 最底层 |
| `.headline` | 顶部大标题（top 96px，80px 字号），一镜一句 |
| `.sub` | 副标题，自己给 `top` |
| `.frame` | 标题下方的内容区，居中放一个主体 |
| `.window` `.win-bar` `.dots` `.scope` | 简化的产品窗口，`.scope` 写"产品名 · 页面名" |
| `.bubble` | 用户提问气泡（靠右） |
| `.composer` `.txt` `.send` | 输入框和发送按钮 |
| `.steps` `.step` `.ico.{skill,data,code,file}` `.status .st-run .st-done` | 执行过程列表（ai-agent） |
| `.done-row .tick` | "✓ 已完成 N 步"一行（ai-agent） |
| `.answer` `h3` `p` | 回答卡 |
| `.tag.{warn,gray,bad,ok}` | 状态标签 |
| `.chips .chip(.plain)` | 出处、参数小块 |
| `.popover .pfile .ln(.hl) .c .k` | 深色代码弹层，`.hl` 高亮行（ai-agent） |
| `table th td` | 结果表格；`td.pid` `td.src` 来自 ai-agent |
| `.people .person .avatar .strike` | 开场"以前要问好几个人"的人物胶囊，`.strike` 划掉（ai-agent） |
| `.duo .card .who` | 左右分栏对比 |
| `.brand .logo .brand-name .cta-wrap .cta` | 品牌卡（由 `motion.js` 自动生成，不要手写） |
| `.cursor .ripple` | 鼠标和涟漪（由 `motion.js` 生成） |

需要新组件时，先写在片子自己的 `<style>` 里；第二支片子也要用时，挪进工程的 `assets/project.css`；别的产品也用得上时，做成组件包 `kits/<名字>/kit.css`（加 `kit.js` 可选）。

## 风格变量

片子、组件包、`project.css` 里的颜色只能写这些变量（头像 `.avatar` 底色例外），换风格时才不用改片子。每个风格包的 `tokens.css` 必须给全部变量赋值，新风格从 `styles/saas-light/tokens.css` 复制改值。

| 分组 | 变量 |
|---|---|
| 字体 | `--font` `--mono` |
| 背景 | `--bg` `--bg-image` `--bg-position` |
| 文字 | `--text` `--text-2` `--text-3` `--text-4` `--muted`（由深到浅） |
| 面板 | `--surface` `--surface-card` `--surface-pill` `--surface-solid` `--surface-2` `--surface-3` `--line` `--line-soft` `--dot` |
| 阴影 | `--shadow-rgb` `--edge-rgb`（写成 `rgba(var(--shadow-rgb), .18)`） |
| 强调和状态 | `--accent` `--accent-rgb` `--accent-soft` `--accent-ink` `--action` `--action-text` `--success` `--danger` `--warning` `--tag-{warn,bad,ok,gray}-bg` |
| 代码弹层 | `--code-bg` `--code-text` `--code-file` `--code-comment` `--code-keyword` `--code-hl-bg` `--code-hl-text` |
| 品牌卡和鼠标 | `--cta-bg` `--cta-text` `--logo-shadow` `--cursor-fill` `--cursor-stroke` `--brand-top` `--brand-title-top` `--cta-top` `--brand-sub-top` |

`brand.js` 的 `accent` 会覆盖 `--accent`，并自动算出 `--accent-rgb`、`--accent-soft`、`--accent-ink`。检查片子有没有写死颜色：`verify-styles.js` 会先查标准样片，自己的片子换风格前用 `use-style.js` 切过去跑一遍 `check-film.js` 看截帧。

## 画面规则

- 每个镜头都铺满背景，不缩小、不裁切、不用动画收拢背景。
- 一镜一句标题，句号结尾，最多两行；界面放在 `.frame` 里。
- 用按钮和状态的变化讲故事，不加解说字幕。
- 一个窗口贯穿多个镜头时，用一个持续的 `section` 加多个 `h1`，在时间线上轮换标题和面板（看案例 `01-team-context`、`05-roles`）。
- 结尾 3 秒是品牌卡：空 `section` 加 `data-brand="<前缀>"` 和 `data-sub="三个关键词"`。
- 第一个镜头的标题用 `tl.from(..., { scale: 1.04 })` 进场，保证 t=0 就有标题。

## 常见坑

| 现象 | 修法 |
|---|---|
| `check` 报布局属性动画 error | 只用 `opacity` 和 `transform` 做动画；要"展开"就用绝对定位浮层淡入 |
| 元素在进场前一直看不见 | `from` 会立刻设成起始状态。要"先隐藏、稍后出现"，用 `tl.set(x, { opacity: 0 }, 0)` 再 `tl.to(x, { opacity: 1 })` |
| 弹窗被判重叠，或标签文字浮在遮罩上 | 有意叠放的加 `data-layout-allow-overlap`；弹窗外层 `position: absolute` 且 `z-index` 高于界面里的标签 |
| 图标字符被查对比度 | 写成 `<div class="ico skill" data-g="✦"></div>`，由 CSS `::before` 输出 |
| 浮层被后面的行盖住 | 带 `transform` 的元素会形成新层叠上下文，给浮层所在行加 `position: relative; z-index` |
| 内容超出窗口被报遮挡 | 算好高度；放不下就把内容整体上移，模拟滚动（看案例 `05-roles` 的 `#cfg`） |
| "执行中"和"✓ 完成"叠在一起 | 用 `stepDone`（组件包 `ai-agent`），两个状态在同一个绝对定位容器里 |
| 换成暗色风格后某块露白或字看不清 | 片子里写死了颜色，改成上面的变量 |
| 改了 `theme.css` 后又被还原 | 它是合成出来的，改动写进 `assets/project.css` 再跑 `node scripts/new-project.js $P --no-install` |
| 渲染出来缺素材 | 渲染器不跟随软链接，只用 `node render.js` 渲染，不要直接对 `films/` 调 `hyperframes render` |
| snapshot 报 "Browser process did not exit" | 图片通常已经写出，直接看最新的截帧目录 |

`check` 的 warning 可以保留：小字号 `text_below_floor`、`line_unread`、弹窗遮罩下的对比度、`audio_volume_tween_overrides_gain`。error 必须清零。不要另外给 `#bgm` 写音量动画，片尾淡出由 `brandOutro` 负责。
