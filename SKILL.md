---
name: product-showcase-video
description: >-
  Creates clean, consistent product showcase videos end to end from HTML to MP4
  with GSAP and HyperFrames: pick a fitting template (overview, scenario,
  feature demo, highlight teaser, new feature, before/after, data results, or a
  full suite), provide only the product name and background, optionally point to
  docs or a repo so the agent reads and infers features, confirm the product
  summary and editable shot/component/motion checklist, then scaffold, verify,
  and queue-render MP4s. Ships a complete reproducible example (a fictional AI
  workspace, 8 films). Use when the user asks for a product showcase video,
  product intro video, promo video, product launch film, feature demo video, or
  in Chinese: 产品介绍视频、产品展示视频、产品宣传片、产品宣发视频、产品演示视频、
  功能演示视频、场景短片.
---

# product-showcase-video

向别人介绍一个产品时，比起堆砌功能清单或录一段冗长的操作视频，一支节奏利落的产品短片更容易让人一眼看懂它能解决什么问题。本技能用 HTML 重画简洁的产品界面，用 GSAP 驱动动效，再由 HyperFrames 渲染成 MP4——不需要旁白，靠短句标题、界面状态变化和模拟鼠标把产品故事讲清楚，结尾自然落在品牌卡上。

## 介绍一个产品的自然步骤

顺着平时给人介绍产品的思路来走，一共五步：**选讲法 → 说清产品 → 对齐理解 → 敲定清单 → 做出来出片**。你在前四步把方向和内容拍板，第五步的工程搭建、检查与渲染交给技能一气呵成。

```mermaid
flowchart TD
    S1["1 选讲法<br/>挑片型或案例模板"] --> S2["2 说清产品<br/>产品名 + 背景（可选给文档/仓库）"]
    S2 --> S3["3 对齐理解<br/>读文档与源码 → 总结产品理解"]
    S3 --> C1{"理解准确吗？"}
    C1 -- "补充/纠正" --> S3
    C1 -- "确认" --> S4["4 敲定分镜清单<br/>起草镜头、组件与动效"]
    S4 --> C2{"清单满意吗？"}
    C2 -- "勾选/修改" --> S4
    C2 -- "拍板开工" --> S5["5.1 建工程与准备素材"]
    S5 --> S6["5.2 制作样片并检查"]
    S6 --> C3{"成套制作时<br/>样片通过吗？"}
    C3 -- "调整画面" --> S6
    C3 -- "通过 / 单支完成" --> S7["5.3 批量制作与排队渲染"]
    S7 --> D["交付成片与联系表"]
    style S1 fill:#dbeafe,stroke:#1e3a8a,color:#111111
    style S2 fill:#dbeafe,stroke:#1e3a8a,color:#111111
    style S3 fill:#dbeafe,stroke:#1e3a8a,color:#111111
    style S4 fill:#dbeafe,stroke:#1e3a8a,color:#111111
    style C1 fill:#fef3c7,stroke:#78350f,color:#111111
    style C2 fill:#fef3c7,stroke:#78350f,color:#111111
    style C3 fill:#fef3c7,stroke:#78350f,color:#111111
    style S6 fill:#fee2e2,stroke:#7f1d1d,color:#111111
    style S7 fill:#dcfce7,stroke:#14532d,color:#111111
```

制作时把进度清单复制到回复里，完成一项勾一项：

```
进度：
- [ ] 第一步：选定片型或案例模板
- [ ] 第二步：明确产品名与背景信息
- [ ] 第三步：整理产品理解并获得确认
- [ ] 第四步：起草可编辑分镜/组件/动效清单并获得拍板
- [ ] 第五步：建工程与素材 → 做样片与检查 →（多支时批量制作）→ 排队渲染并交付
```

---

## 第一步：先挑怎么讲（选片型与模板）

介绍同一个产品，场合不同，讲法也不同。开头先展示现有模板，让用户按表达目的直接挑一个，或挑一组组合：

| 你想怎么介绍 | 对应片型 / 模板 | 默认时长 | 可参考的现成案例 |
|---|---|---|---|
| 一次性把产品全貌和核心场景讲透 | 完整故事套系（全景故事片 + 多支场景片） | 全景片 39s + 场景片 25.2s | `examples/ai-workspace`（8 支全套） |
| 用一个具体问题带出产品价值（单支首选） | 场景片 | 25.2 秒 | `02-recommend` |
| 官网首页或发布会上做整体介绍 | 全景故事片 | 35~45 秒 | `00-overview` |
| 带观众走一遍某个功能的完整操作 | 上手演示 | 25~30 秒 | `07-mcp` |
| 发社媒或群聊，几秒内抓住注意力 | 亮点快剪 | 15~20 秒 | `00-overview` 前半段 |
| 宣布新版本或刚上线的新能力 | 新功能故事 | 15~25 秒 | `06-skills` |
| 突出"以前很麻烦，现在一步搞定" | 前后对比 | 20~25 秒 | `02-recommend` 镜头 1、5 |
| 展示报表、看板或量化成果 | 数据成果 | 25.2 秒 | `03-dashboard` |

各片型的标准镜头结构见 [film-types.md](film-types.md)。如果用户想先跑通一遍看成品效果，也可以直接还原内置案例体验：

```sh
node $SKILL/scripts/new-project.js $P --example ai-workspace
```

> 内置案例自带背景与演示配乐，开箱可渲染；配乐仅作演示，对外发布前请换成有授权的音乐。

---

## 第二步：说清它是谁、做什么（产品名与背景）

选定讲法后，只需要用户提供两项核心信息，其余全部按需补全：

- **产品名（必填）**：展示在界面与结尾品牌卡上的产品全称，不能凭空编造，未提供时追问确认。
- **产品背景（必填）**：一段简短说明，或直接指向产品文档、README、代码仓库路径；若介绍的就是当前工作区里的项目，说明即可。
- **其他偏好（全部可选）**：视觉风格（默认浅色 `saas-light`，也可选暗色 `midnight` 或提供参考视频）、真实案例素材、背景图、配乐、logo、品牌卡口号、按钮文字、品牌色。用户顺带提了就采用，没提就全部走默认值，随时可改。

默认配置如下：

- **风格**：`saas-light`（浅色背景、黑色粗体短句标题、白色简化窗口、模拟鼠标点击、品牌卡收尾）；开发者工具或偏技术类的产品，可在第三步顺带建议 `midnight`。
- **演示数据**：界面名称、按钮、字段严格贴合真实产品；示例 ID、数字与结果用贴近真实的虚构内容，跨片保持一致，不泄露真实用户数据。
- **背景与 logo**：背景使用风格包自带的 `bg.jpg`；logo 默认留空只显示产品名，拿到图片后改一处 `brand.js` 即可生效。
- **配乐**：默认不加音轨（`new-film.js` 会自动省略 `<audio>`），不擅自使用未授权音乐，交付时提醒按需补配。
- **品牌卡文案与强调色**：由助手在第三步从产品材料里提炼一句讲结果的口号（句号结尾），按钮默认"立即体验"，品牌色沿用风格默认强调色。

> 如果用户在第一句话里已经说清了片型、产品名和背景（例如"给当前仓库的 XXX 做一支场景片"），直接进入第三步，不需要额外多问一轮；如果还没选片型，用 `AskQuestion` 请用户从第一步的模板里挑一个。

---

## 第三步：读材料，先对齐"产品理解"

在动手写脚本之前，先确认自己真的理解了这个产品，再向用户汇报核对：

1. **主动查阅材料**：
   - 用户指向了文档或代码仓库时，主动阅读 `README`、功能文档、目录结构，必要时查看关键源码（页面组件、路由、按钮文案、表单字段、CLI 命令等），梳理出产品的真实能力，并记下每个功能对应的源码或文档位置，方便后续核对画面文字。
   - 用户只给了简短文字描述时，基于描述整理核心亮点与故事线，并明确说明哪些演示细节和示例数据会用合理虚构补齐。
   - 用户提供了参考视频时，可以用 `reference-frames.js` 抽帧看节奏和视觉要点，一并放进理解摘要。
2. **输出一段"这是我对这个产品的理解"**：
   - **一句话定位**：它帮什么人解决什么问题（同时给出结尾品牌卡口号草案）。
   - **典型使用者与场景**：谁会在什么情境下打开它、想达成什么结果。
   - **核心能力清单**：按重要程度列出 3~7 项真实能力，注明文档或源码出处。
   - **建议配置与默认值**：推荐的风格包（`saas-light` / `midnight`）、是否适合带 `ai-agent` 组件包（涉及 AI 执行步骤、代码出处弹层、人物胶囊划掉时建议带上），以及其余未指定项当前采用的默认值。
3. **请用户确认或纠正**：用简洁问题或 `AskQuestion` 确认理解是否准确、有没有漏掉或想重点突出的亮点；收到调整后再进入第四步。

---

## 第四步：敲定怎么讲（确认分镜、组件与动效清单）

理解对齐后，助手结合第一步选定的模板和第三步确认的产品特点，起草一份**可直接勾选、修改、删减的制作清单**给用户拍板：

### 1. 清单包含的内容

- **片子清单**：每支片的编号、主题、片型、参考模板、时长和一句话故事。
- **逐镜可编辑表**：对照 [film-types.md](film-types.md) 安排节奏，对照 [components.md](components.md) 和组件包写明每个镜头用的**组件类名**和**动效函数**：

```markdown
### [x] 02-recommend：帖子为什么没上推荐（场景片，25.2 秒，参考 02-recommend）
| 保留 | 镜头 | 起止 | 标题 | 画面与案例 | 组件 | 动效 |
|---|---|---|---|---|---|---|
| [x] | 1 痛点 | 0–3.6 | 以前，这要问三个人。 | 角色胶囊被划掉，输入框提问 | `.people` `.strike` `.composer` | `typeIn` `click` |
| [x] | 2 过程 | 3.6–8.5 | 它会自己查数据、读代码。 | 执行步骤列表逐条完成 | `.window` `.steps`（ai-agent） | `stepDone` |
| [x] | 3 结果 | 8.5–14.2 | 有原因，有出处。 | 回答卡 + 出处小块 + 代码弹层 | `.answer` `.chips` `.popover` | `enter` `click` |
| [x] | 4 规模 | 14.2–19.0 | 一次查一批。 | 批量结果表格逐行出现 | `table` | 逐行 `enter` |
| [x] | 5 一致 | 19.0–22.2 | 谁来问，都是同一套规则。 | 左右分栏展示一致结果 | `.duo` `.card` | `enter` |
| [x] | 6 品牌卡 | 22.2–25.2 | （品牌卡） | 产品名、口号、按钮、三个关键词 | `data-brand` | `brandOutro` |
```

- **配置一览**：列出即将采用的 `STYLE`、`KITS`、`brand.js` 草案，以及背景、配乐和 logo 安排，方便用户一并微调。

### 2. 写分镜与文案的原则

- **讲结果，不报功能名**：写"有原因，有出处。"，不写"溯源功能"。
- **短句标题**：每镜一句，不超过两行，句号结尾；第一镜在 `t=0` 就能看见标题。
- **用真实界面说话**：按钮文字、表单字段、菜单名逐个对照文档或源码，不画产品里没有的行为。
- **案例具体、数据自洽**：一个具体的人带着一个具体问题来用产品；编造的 ID、规则、数字在同一支或整套片子里保持前后一致。
- **时间首尾相接**：各镜头连续衔接，最后 3 秒固定落品牌卡，总时长与片子清单一致。
- **产品名不写死**：全片统一使用全称，只通过 `brand.js`（`.product-name` 与品牌卡）注入。

### 3. 确认后开工

把清单发给用户，用 `AskQuestion` 确认（例如：`确认清单，开始制作与渲染（推荐）` / `调整部分镜头、文案或组件` / `增删片子` / `修改风格或素材配置`）。**拿到用户明确确认后，再进入第五步建工程、制作与渲染。**

---

## 第五步：做出来、看一遍、出成片

### 5.1 建工程与准备素材

```sh
node $SKILL/scripts/new-project.js $P                                   # 默认 saas-light，不带组件包
node $SKILL/scripts/new-project.js $P --style midnight --kit ai-agent   # 指定风格与组件包，--kit 可写多次
node $SKILL/scripts/use-style.js $P midnight --assets                   # 已有工程换风格；--assets 连背景一起换
```

脚本会写入 `promo.conf`、合成 `assets/theme.css` 和 `assets/motion.js`、复制 `brand.js` 与 `render.js`、拷贝默认背景、安装依赖并打包本地字体（Noto Sans SC 400/500/600/700、JetBrains Mono 400/600）与 GSAP。重复执行只会重新合成，不会覆盖已修改的 `brand.js`、素材和片子。

把确认好的风格要点和脚本清单分别写入 `$P/docs/style.md` 和 `$P/docs/script.md`。

**如果用户给了参考视频**，拆帧记下风格再落入 `$P/docs/style.md`：

```sh
node $SKILL/scripts/reference-frames.js <参考视频> $P/docs/reference      # 每秒一帧 + 联系表 + 原曲
node $SKILL/scripts/reference-frames.js <参考视频> $P/docs/reference 4    # 动效密集处每秒 4 帧
```

逐张看截帧，按五个维度记下数值和做法：**结构**（开场、叙事节奏、收尾）、**画面**（背景、字号字重、卡片圆角与阴影、按钮）、**动效**（转场、鼠标点击、状态切换、分栏）、**文案**（讲结果方式）、**音乐**（时长与节拍点）。若参考风格与现有风格包差异很大，可复制 `styles/saas-light/` 为 `styles/<新名字>/`，只改 `tokens.css` 变量值、写 `style.md`、生成 `bg.jpg`，并跑 `node $SKILL/scripts/verify-styles.js <新名字>` 校验 0 error 且截帧无误；仅当前工程需要的小调整写入 `$P/assets/project.css`。

**准备本地素材**（全部放在 `$P/assets/`，渲染不依赖网络）：

| 素材 | 做法 | 验收要点 |
|---|---|---|
| 品牌设定 | 编辑 `assets/brand.js`：`product`、`title`、`cta`、`logo`、`accent` | 必填已填，可选已确认或留空 |
| 背景图 | 默认已复制风格包 `bg.jpg`；换图用 `node $SKILL/scripts/make-background.js $P/assets/bg.jpg <原图> [叠色] [不透明度]` | 标题字在背景上清晰可读；调色每次只改一个参数 |
| 配乐 | 放入 `assets/music.m4a`；片子更长时用 `node $SKILL/scripts/loop-music.js $P/assets/music.m4a $P/assets/music-long.m4a <最长秒数>` | 接缝处听不出跳拍，长度大于最长片子 |
| logo | 放为 `assets/logo.png`（透明底优先），在 `brand.js` 填 `logo: "assets/logo.png"` | 在背景上清晰可辨 |

检查清单：

```
- [ ] new-project.js 输出"工程已就绪"，assets/ 下有 fonts.css、fonts/、gsap.min.js、bg.jpg
- [ ] 若纳入 git，.gitignore 已排除 node_modules、.hyperframes、renders 和打包字体
- [ ] docs/style.md、docs/script.md 已写入，brand.js 已配好，所有素材均为本地文件
- [ ] 如有配乐，长度覆盖最长片子且接缝平滑
```

### 5.2 先做一支样片

成套制作时先只做一支，选**画面最复杂的场景片**（涵盖输入、过程、结果或分栏），不选全景故事片；单支制作则直接做这一支：

```sh
node $SKILL/scripts/new-film.js $P 02-recommend 25.2 "帖子为什么没上推荐"
```

对照第四步确认的镜头表修改生成的 `index.html`：

- 镜头数量、每个 `section` 的 `data-start` / `data-duration` 与时间线动画时刻一一对应。
- 组件和动效写法查 [components.md](components.md)，拿不准时直接参考同片型案例（如 `examples/ai-workspace/films/02-recommend/index.html`）。
- 下一镜头的 `enter` 晚于镜头开始约 0.05 秒，上一镜头在结束前约 0.3 秒 `leave`。
- 品牌卡 `section` 的 `data-sub` 填本支片子的三个关键词。

检查清单：

```
- [ ] 四个时长相等（#root、最后一个 section 结束时间、#bgm 音轨、brandOutro 第三个参数）
- [ ] 每镜一句标题，t=0 即显示标题
- [ ] 点击、打字、状态切换均调用 motion.js 及已选组件包函数
- [ ] 产品名不写死；<style> 与行内样式不写死颜色，只用 CSS 变量（头像底色除外）
```

### 5.3 检查画面与样片确认

每次改动完都要检查，样片和每一支成片都不例外：

```sh
node $SKILL/scripts/check-film.js $P 02-recommend              # hyperframes check + 每镜首尾截帧
node $SKILL/scripts/check-film.js $P 02-recommend 3.2,11.6     # 额外抽取点击、弹层等关键时刻
```

1. `check` 的 error 必须清零（可保留的 warning 见 [components.md](components.md) 的"常见坑"）。
2. 打开输出目录里的 `contact-sheet*.jpg` 逐张核对，必要时看单帧：确认无重叠、无遮挡、无叠字、无空白帧、无溢出窗口、标题不超两行。
3. 发现问题立即修复并重跑，直到截帧干净。

**成套制作时的样片评审**：先渲染样片（`cd $P && node render.js 02-recommend high`）并用 `video-frames.js` 拼联系表，把成片路径和联系表发给用户，用 `AskQuestion` 确认是否通过（`通过，继续制作其余片子` / `要调整画面` / `只改文案` / `换风格`）。未明确通过前不进入批量制作；如涉及全局修改，同步更新 `brand.js`、`use-style.js` 或 `assets/project.css` 并记入 `docs/style.md`。单支片子检查通过后可直接进入 5.5 渲染交付。

### 5.4 沉淀共享资产并批量制作（成套制作时）

样片通过后，先把后续片子会复用的部分抽到共享层，再批量做其余片子：

- 可复用样式移入 `$P/assets/project.css`（颜色只用变量）；可复用动效移入 `$P/assets/project.js`（仿照 `kits/ai-agent/kit.js` 用 `window.PROMO_KITS.push(...)` 注册，并记入 `docs/style.md`）；跨产品通用的组件可沉淀为新组件包 `kits/<名字>/`。
- 改共享代码前先截帧 `node $SKILL/scripts/snapshot-films.js $P /tmp/before`，改完执行 `node $SKILL/scripts/new-project.js $P --no-install` 重新合成，再截到 `/tmp/after`，运行 `node $SKILL/scripts/compare-frames.js /tmp/before /tmp/after` 确认样片画面零回归。
- 其余片子按"建骨架 `new-film.js` → 照确认清单实现 → 跑 `check-film.js`"逐支完成；场景片可并行编写，但每个任务只改自己的 `films/<编号>/` 目录；全景故事片留到最后，从各场景片里挑最出彩的镜头压成 2~4 秒一段（参考 `00-overview`）。

检查清单：

```
- [ ] 没有手改合成出的 theme.css 和 motion.js，compare-frames.js 验证通过
- [ ] 每支片子均按确认清单完成并通过 check-film.js 检查
- [ ] 产品名与虚构演示数据在全套片子里前后一致
```

### 5.5 排队渲染与交付

```sh
cd $P && node render.js 02-recommend draft    # 单支渲染，支持 draft / standard / high
cd $P && node render.js all high              # 全部片子依次排队渲染
node $SKILL/scripts/video-frames.js $P/renders/02-recommend.mp4 $P/renders/02-recommend-frames.jpg
```

- **顺序排队渲染**：一次只跑一支，避免并行占满 CPU 导致卡慢或失败；`node render.js all` 已内置排队。
- 渲染耗时较长时放后台运行并轮询进度；其他辅助命令超过 1 分钟无响应则中止排查。
- **始终通过 `node render.js` 渲染**：渲染器不跟随软链接，`render.js` 会先解引用软链接并拷贝为真实文件再渲染；不使用云渲染。
- 每支成片渲染后用 `video-frames.js` 抽帧对照预览联系表，核对时长与片尾音乐淡出（如有音轨）。

**交付时向用户说明**：

- 每支成片的路径、时长和联系表路径。
- 本次采用了哪些默认可选配置（例如未加配乐、使用默认背景或默认品牌色）。
- 后续单点替换方式：改产品名/口号/按钮/logo/品牌色只改 `assets/brand.js`；换背景改 `assets/bg.jpg`；补音乐放 `assets/music*.m4a`；换浅色/暗色风格跑 `node $SKILL/scripts/use-style.js $P <风格> --assets`，改完运行 `node render.js all high` 即可重出全部成片。

---

## 技能目录与底层约定

```
product-showcase-video（$SKILL）/
├── SKILL.md                 # 本文件：product-showcase-video 五步制作流程与操作清单
├── film-types.md            # 片型目录：各片型的镜头结构与默认时长
├── components.md            # 通用组件、动效接口、风格变量、画面规则与常见坑
├── engine/                  # 风格无关的核心引擎
│   ├── base.css             # 通用布局与组件样式，颜色全部使用 CSS 变量
│   ├── motion.js            # 通用动效 createMotion，支持组件包扩展
│   ├── brand.js             # 单点品牌配置：产品名、口号、按钮、logo、品牌色
│   ├── film.html            # 新片子骨架（三镜头 + 品牌卡）
│   ├── render.js            # 渲染入口，处理软链接并支持 all 排队渲染
│   └── package.json、gitignore
├── styles/<风格>/           # 可切换风格包：tokens.css、style.md、默认背景 bg.jpg
│   ├── saas-light/          # 浅色（默认）
│   └── midnight/            # 暗色
├── kits/<组件包>/           # 按题材选装的组件与动效：kit.css + kit.js
│   └── ai-agent/            # 执行步骤、代码弹层、人物胶囊、stepDone
├── scripts/                 # 自动化脚本（Node.js，跨平台）
│   ├── lib.js               # 公共工具函数（配置、合成、ffmpeg/hyperframes 调用）
│   ├── new-project.js       # 建工程与合成资源（--style、--kit、--example、--no-install）
│   ├── use-style.js         # 给已有工程一键换风格
│   ├── verify-styles.js     # 校验新风格包与标准样片
│   ├── snapshot-films.js    # 改共享资源前后的批量截帧
│   ├── compare-frames.js    # 对比两次截帧做视觉回归
│   ├── new-film.js          # 按模板创建新片子
│   ├── reference-frames.js  # 拆解参考视频：抽帧、联系表、导出音轨
│   ├── make-background.js   # 处理或生成背景图
│   ├── loop-music.js        # 配乐交叉淡化循环拼接
│   ├── check-film.js        # hyperframes check + 镜头截帧
│   └── video-frames.js      # 从成片抽帧拼联系表
└── examples/ai-workspace/   # 完整可复现案例：虚构 AI 工作台的 8 支片子与素材
```

工程结构：

```
$P/
├── promo.conf               # 当前 STYLE 与 KITS 配置
├── assets/                  # 共享资源：合成的 theme.css、motion.js，可改的 brand.js、project.css/js、bg.jpg、音乐、logo，本地字体与 gsap
├── films/<编号-名称>/index.html  # 单支片子；内含指向 ../../assets 的软链接
├── renders/                 # 渲染输出的 MP4 与联系表
├── docs/                    # style.md 风格说明、script.md 确认后的脚本与镜头表
└── render.js
```

底层约束：

- `$SKILL` 指本技能目录，`$P` 指视频工程目录；运行环境需 Node 18+、ffmpeg（含 ffprobe），跨平台支持 macOS / Linux / Windows。
- `assets/theme.css`（风格 `tokens.css` + `engine/base.css` + 各 `kit.css` + `assets/project.css`）和 `assets/motion.js`（`engine/motion.js` + 各 `kit.js` + `assets/project.js`）均由脚本合成，**不要手改**。
- 分层边界：风格包只定义变量；组件包和片子只用变量不写死颜色（头像底色除外），保证切换风格时不用改片子。
- HyperFrames 的底层约定、CLI 参数与禁用命令以 `html-video-production` 技能为准；未安装时参考 [HyperFrames 官方仓库](https://github.com/heygen-com/hyperframes) 与 `npx hyperframes --help`。
- 若目标工程目录内已有 `README.md` 或 `AGENTS.md`，先读并优先遵循其中的项目约定。
