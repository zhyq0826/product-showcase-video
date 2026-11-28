---
name: product-promo-video
description: >-
  Produces product promo videos end to end with HyperFrames (HTML to MP4) from
  one request: scaffolds a ready project from an engine, a swappable style pack
  (light or dark) and component kits (local fonts, render queue), breaks down
  a reference style, writes shot lists
  for scene films, overview films, feature demos, launch teasers and
  before/after comparisons, prepares music/background/logo, builds and reviews
  a sample film, then batch-produces and queue-renders the rest. Ships a
  complete reproducible case (a fictional AI workspace, 8 films). Use when the user asks for a
  宣传片、产品视频、宣发视频、功能演示视频、promo video, a product launch film,
  or a series of feature videos in a consistent style.
---

# 产品宣传片制作（product-promo-video）

用户给一个产品，产出一套风格统一的宣传片：总宣、场景片、上手演示、卖点快剪、新功能发布、前后对比都可以。画面不录屏，用 HTML 重画简化界面，GSAP 做动效，HyperFrames 渲染成 MP4。

## 技能里有什么

```
product-promo-video/
├── SKILL.md                 # 本文件：流程、决策点、检查清单
├── film-types.md            # 片型目录：每种片子的镜头结构和默认时长
├── components.md            # 组件、动效接口、画面规则、常见坑
├── engine/                  # 引擎：和风格无关的部分
│   ├── base.css             # 布局和通用组件，颜色全用变量
│   ├── motion.js            # 动效 createMotion，组件包可往里加函数
│   ├── brand.js             # 品牌设定模板：产品名、团队名、口号、按钮、logo、品牌色
│   ├── film.html            # 新片子骨架（三个镜头 + 品牌卡）
│   ├── render.sh            # 渲染入口，支持 all 排队渲染
│   └── package.json、gitignore
├── styles/<风格>/           # 风格包：tokens.css 配色卡、style.md、默认背景 bg.jpg
│   ├── saas-light/          # 浅色（默认）
│   └── midnight/            # 暗色
├── kits/<组件包>/           # 组件包：kit.css + kit.js，按片子题材选用
│   └── ai-agent/            # 执行步骤、代码弹层、人物胶囊、stepDone
├── scripts/                 # 直接执行，不用读源码
│   ├── new-project.sh       # 建工程（--style、--kit、--example）
│   ├── use-style.sh         # 给已有工程换风格
│   ├── verify-styles.sh     # 标准样片在每个风格下检查、截帧
│   ├── snapshot-films.sh    # 改共享代码前后各截一次帧
│   ├── compare-frames.sh    # 对比两次截帧是否一致
│   ├── new-film.sh          # 按模板建一支片子
│   ├── reference-frames.sh  # 拆解参考片：截帧、联系表、导出原曲
│   ├── make-background.sh   # 处理背景图，或生成默认背景
│   ├── loop-music.sh        # 配乐循环拼接到指定长度
│   ├── check-film.sh        # hyperframes check + 按镜头截帧
│   └── video-frames.sh      # 从成片截帧拼联系表
└── examples/ai-workspace/   # 完整案例：虚构产品的 8 支片子 + 素材 + 设定
```

- 工程的 `assets/theme.css` 和 `assets/motion.js` 是脚本按 `promo.conf`（`STYLE=`、`KITS=`）合成的，**不要手改**：theme.css = 风格的 `tokens.css` + `engine/base.css` + 各组件包 `kit.css` + 工程自己的 `assets/project.css`；motion.js = `engine/motion.js` + 各 `kit.js` + `assets/project.js`。
- 边界：风格包只给变量赋值，不写组件；组件包只用变量，不写颜色值；片子只写自己的镜头，颜色只用变量（头像底色除外），这样同一支片子换风格不用改。变量表见 [components.md](components.md)。
- 片型和镜头结构见 [film-types.md](film-types.md)；写 HTML 时查 [components.md](components.md)；完整案例和它的设定见 [examples/ai-workspace/README.md](examples/ai-workspace/README.md)。
- HyperFrames 本身的细节（composition 约定、CLI 参数、禁用命令）以 `html-video-production` 技能为准，本技能不重复。没装这个技能时，看 [HyperFrames 官方仓库](https://github.com/heygen-com/hyperframes) 和 `npx hyperframes --help`。
- 工程目录里有 `README.md` 或 `AGENTS.md` 时先读，项目约定优先于本技能。
- 下文 `$SKILL` 指本技能目录，`$P` 指宣传片工程目录。
- 运行环境：Node 18+、ffmpeg、rsync。

## 两种用法

- **新产品（默认）**：走下面的完整流程。
- **复刻或参考案例**：`sh $SKILL/scripts/new-project.sh $P --example ai-workspace`，一条命令得到能直接渲染的 8 支片子，可以在上面改成新产品。案例自带背景和配乐，开箱可渲染；配乐只用于演示，发布前要换成有授权的音乐。

## 一键完成的执行方式

用户说"帮我做宣传片"时，按下面的节奏一次做完，**中途只停两次**：开头问一次问题（决策点 1~8 合成一张表单），样片做完请用户评审一次。其余步骤自己往下走，每步做完勾掉进度清单；某一步检查不通过就修，不要带着问题往下走。

```mermaid
flowchart TD
    Q["一次表单<br/>决策点 1~8"] --> P0["0 建工程<br/>new-project.sh"]
    P0 --> P1["1 拆解参考风格"]
    P1 --> P2["2 写脚本<br/>选片型、写镜头表"]
    P2 --> P3["3 准备素材<br/>brand.js、背景、配乐、logo"]
    P3 --> P4["4 做样片"]
    P4 --> P5["5 检查"]
    P5 --> R{"样片评审<br/>决策点 9"}
    R -- "要改" --> P4
    R -- "通过" --> P6["6 沉淀共享资产"]
    P6 --> P7["7 批量做片子<br/>可并行写"]
    P7 --> P8["8 排队渲染<br/>每支都检查"]
    P8 --> D["交付"]
    style Q fill:#fef3c7,stroke:#78350f,color:#111111
    style R fill:#fef3c7,stroke:#78350f,color:#111111
    style P4 fill:#fee2e2,stroke:#7f1d1d,color:#111111
    style P6 fill:#ede9fe,stroke:#4c1d95,color:#111111
    style P8 fill:#dcfce7,stroke:#14532d,color:#111111
```

把这份进度清单复制到回复里，边做边勾：

```
进度：
- [ ] 决策点 1~8 已收集（或已用默认值并告知）
- [ ] 0 建工程
- [ ] 1 拆解参考风格
- [ ] 2 写脚本（片子清单 + 每支镜头表）
- [ ] 3 准备素材
- [ ] 4 做样片
- [ ] 5 检查样片
- [ ] 样片评审通过
- [ ] 6 沉淀共享资产
- [ ] 7 批量做片子
- [ ] 8 渲染全部成片并逐支检查
- [ ] 交付
```

## 需要用户补充或决定的地方（AskQuestion）

这些是用户说了算的事。决策点 1~8 在开工前合成**一张表单**一次问完，决策点 9 在样片做完后问。每个问题要单独能看懂；推荐项放第一个并标"（推荐）"；问之前先在消息里说清楚为什么要问。用户跳过或选"你定"时用默认值，并在回复里列出用了哪些默认值。

| # | 问什么 | 选项示例 | 用户没给时的默认值 |
|---|---|---|---|
| 1 | 风格或参考视频 | 浅色 `saas-light`；暗色 `midnight`；给参考视频链接或文件；你定 | `saas-light`：浅色背景、黑色粗体短句标题、重画简化界面、模拟鼠标点击、品牌卡收尾。给了参考视频就按步骤 1 拆解后选最接近的风格包，差得多再新建风格包 |
| 2 | 产品名、团队名、角色 | 产品全称（必填）；团队名；出场角色 | 产品名没给就**必须追问**，不能编；团队名用"团队名"占位，只在 `brand.js` 改一处；角色取产品的真实用户，提问的一般是业务方 |
| 3 | 用真实案例还是虚构案例 | 真实案例（用户提供）；虚构但贴近真实；混合 | 混合：功能、按钮、字段名必须和源码或文档一致；ID、数据、结论可以编，片子之间前后一致，不出现真实用户信息 |
| 4 | 要哪些片型、场景列表、每支时长 | 从 [film-types.md](film-types.md) 里勾选；或"按功能自动拆" | 1 支总宣（40 秒）+ 每个核心功能 1 支场景片（25.2 秒），最多 7 支；脚本写完后把片子清单给用户确认 |
| 5 | 音乐 | 用参考视频原曲（版权已处理）；用户给音乐文件；先不要音乐 | 用户给了文件就用；否则先不放音乐（`new-film.sh` 会自动不加音轨），交付时提醒补，不擅自用没授权的原曲 |
| 6 | 背景 | 用风格包自带背景；用户给图片；纯色 | 用风格包自带的 `bg.jpg`（`new-project.sh` 自动复制）；用户给图片时用 `make-background.sh` 处理 |
| 7 | logo | 用户给文件路径；只用文字 | 只显示产品名，`brand.js` 的 `logo` 留空，拿到文件只改一处 |
| 8 | 品牌卡口号和按钮文字、品牌色 | 用户给；你定 | 从产品介绍里提一句讲结果的口号（句号结尾），按钮写"立即体验"，品牌色用默认蓝 |
| 9 | 样片评审 | 通过，开始批量；要改（写下哪里）；只改文案；换风格 | **不能默认通过**。没有明确"通过"就停在这里，不做步骤 6、7 |

---

## 步骤 0：建工程

```sh
sh $SKILL/scripts/new-project.sh $P                                   # 新产品，默认 saas-light，不带组件包
sh $SKILL/scripts/new-project.sh $P --style midnight --kit ai-agent   # 指定风格和组件包，--kit 可写多次
sh $SKILL/scripts/use-style.sh $P midnight --assets                   # 已有工程换风格；--assets 连背景一起换
```

脚本会：写 `promo.conf`、合成 `theme.css` 和 `motion.js`、复制 `brand.js` 和渲染脚本、复制风格包的背景、`npm install`、从 npm 包里打包本地字体（Noto Sans SC 400/500/600/700，JetBrains Mono 400/600）和 GSAP。重复执行只重新合成，不会覆盖已改过的 `brand.js`、背景和片子。组件包按片子题材选：AI 助手、执行过程、代码出处类的片子带 `ai-agent`。

工程结构：

```
$P/
├── promo.conf       # 风格和组件包
├── assets/          # 全片共享：合成的 theme.css、motion.js，可改的 brand.js、project.css/js、bg.jpg、音乐、logo，打包的 fonts、gsap
├── films/<编号-名称>/index.html   # 一支片子一个文件；assets 是指向 ../../assets 的软链接
├── renders/         # 成片和联系表
├── docs/            # style.md 风格说明、script.md 脚本和镜头表
└── render.sh
```

检查清单：

```
- [ ] 脚本输出"工程已就绪"
- [ ] assets/ 下有 fonts.css、fonts/、gsap.min.js、bg.jpg
- [ ] 工程如果要进 git，.gitignore 已排除 node_modules、.hyperframes、renders、打包出的字体
```

## 步骤 1：拆解参考风格

目标：把参考片变成一份照着就能做的风格说明，写进 `$P/docs/style.md`。

```sh
sh $SKILL/scripts/reference-frames.sh <参考视频> $P/docs/reference      # 每秒一帧 + 联系表 + 原曲
sh $SKILL/scripts/reference-frames.sh <参考视频> $P/docs/reference 4    # 动效密集处每秒 4 帧
```

网页上的视频，从页面源码里找 `<video>` 或 `.mp4` 地址下载。逐张看截帧，按五个维度写：

- **结构**：开场一句话 → 几个卖点（每个几秒、一屏讲几件事）→ 价格或号召 → 结尾怎么收。
- **画面**：背景、标题字号、字重、行数和标点，卡片圆角与阴影，按钮样式。
- **动效**：转场方式、鼠标和点击、状态变化（如 Copy 变成 ✓ Copied）、通知卡、分栏。
- **文案**：讲结果还是讲功能名；有没有主动打消顾虑。
- **音乐**：时长、节拍点时间（循环拼接要用）。

没有参考片时，直接用选定风格包的 `styles/<风格>/style.md`，共同的节奏是：开场标语，每个卖点一屏只讲一件事；粗体短句标题，最多两行，句号断开；大圆角、柔和阴影、胶囊按钮；模拟鼠标点击加涟漪；中段左右分栏换节奏；结尾品牌卡。

参考片和现有风格包都差得多时，新建风格包：复制 `styles/saas-light/` 为 `styles/<新名字>/`，只改 `tokens.css` 里的值（变量一个都不能少），写 `style.md`，用 `make-background.sh` 生成 `bg.jpg`，然后跑 `sh $SKILL/scripts/verify-styles.sh <新名字>`，check 0 error、截帧逐张看过才算能用。只是这一个工程要的小调整，写进工程的 `assets/project.css`，不要改风格包。

检查清单：

```
- [ ] 截帧逐张看过，不是只看首尾
- [ ] 五个维度都写了，每条有数值或明确做法
- [ ] 记下了音乐节拍点时间
```

## 步骤 2：写脚本

目标：一份片子清单，加每支片子的镜头表，写进 `$P/docs/script.md`。

1. 读产品的 README、功能文档，必要时读源码，列出真实能力清单；记下每个功能对应的源码位置，后面核对文案用。
2. 按决策点 4 选片型，镜头结构照 [film-types.md](film-types.md)。
3. 选案例：一个案例 = 一个具体的人带着一个具体问题，用产品解决。案例比功能列表好看。
4. 每支片子写镜头表：

   ```markdown
   ## 02-recommend：帖子为什么没上推荐（场景片，25.2 秒）
   | 镜头 | 起止 | 标题 | 画面 | 动效 |
   |---|---|---|---|---|
   | 1 | 0–3.6 | 以前，这要问三个人。 | 三个角色胶囊被划掉，输入框 | 划线、打字、点击发送 |
   | 2 | 3.6–8.5 | 它会自己查数据、读代码。 | 执行步骤列表 | 步骤逐条变 ✓ |
   | … | | | | |
   | 6 | 22.2–25.2 | （品牌卡） | 产品名、口号、按钮、三个关键词 | brandOutro |
   ```

规则：

- 产品名全片统一用全称；团队名、产品名只来自 `brand.js`（`.team-name`、`.product-name`）。
- 角色只用确认过的几种。
- 按钮文字、表单字段、菜单名逐个对源码；源码里没有的行为不要画。
- ID、规则、数据、结论可以编，但同一个数在不同片子里要一致。
- 标题讲结果不讲功能名：写"有原因，有出处。"，不写"溯源功能"。

检查清单：

```
- [ ] 片子清单里每支都有片型、时长、一句话内容
- [ ] 每支镜头表时间首尾相接，最后 3 秒是品牌卡，总长和清单一致
- [ ] 每个标题不超过两行、句号结尾、讲结果
- [ ] 画面上每个按钮和字段名都核实过来源
- [ ] 片子清单已给用户看过（一键模式下随样片评审一起确认也可以）
```

## 步骤 3：准备素材

所有素材放进 `$P/assets/`，渲染时不依赖网络。

| 素材 | 做法 | 验收 |
|---|---|---|
| 品牌设定 | 改 `assets/brand.js`：`product`、`team`、`title`、`cta`、`logo`、`accent` | 每个字段都填了或确认留空 |
| 背景 | 风格包的默认背景已复制。用户给图：`sh $SKILL/scripts/make-background.sh $P/assets/bg.jpg <原图> [叠色] [不透明度]` | 背景上放一行标题（浅色风格黑字、暗色风格白字）能看清；调色时一次只改一个参数，截图给用户比 |
| 配乐 | 文件放成 `assets/music.m4a`。片子比原曲长时：`sh $SKILL/scripts/loop-music.sh $P/assets/music.m4a $P/assets/music-long.m4a <最长片子秒数>`，交叉淡化默认 1.5 秒，最好落在节拍点上 | 接缝处听不出跳拍 |
| logo | 复制为 `assets/logo.png`（透明底优先），`brand.js` 里 `logo: "assets/logo.png"` | 在背景上清楚 |

检查清单：

```
- [ ] brand.js 已按决策点 2、7、8 填好
- [ ] bg.jpg 上黑字可读
- [ ] 有音乐时：music-long.m4a 比最长那支片子长，接缝听过
- [ ] 所有素材都是本地文件，没有网络地址
```

## 步骤 4：做样片

先只做一支，把风格、动效、检查流程全部跑通。选**画面最复杂的场景片**（有输入、有执行过程、有结果、有分栏），不选总宣。

```sh
sh $SKILL/scripts/new-film.sh $P 02-recommend 25.2 "帖子为什么没上推荐"
```

脚本按模板生成三个镜头加品牌卡，时间已经算好，有 `music-long.m4a` 或 `music.m4a` 时自动加音轨。然后照镜头表改：

- 镜头数和时间改成镜头表里的值；每个 `section` 的 `data-start`、`data-duration` 和时间线上的动画时间要对得上。
- 组件和动效函数查 [components.md](components.md)；不知道怎么写时，打开案例里同片型的片子照抄结构，例如 `examples/ai-workspace/films/02-recommend/index.html`。
- 下一个镜头的 `enter` 比镜头开始晚 0.05 秒左右，上一个镜头在结束前 0.3 秒 `leave`。
- 品牌卡 section 上的 `data-sub` 写这支片子的三个关键词。

检查清单：

```
- [ ] 骨架里的四个时长相等（root、最后一个 section 结束、audio、brandOutro 第三个参数）
- [ ] 每个镜头一句标题，t=0 就有标题
- [ ] 点击、打字、状态切换都用了 motion.js 的函数
- [ ] 产品名、团队名没有写死在片子里
- [ ] 片子的 `<style>` 和行内样式没有写死颜色，只用变量（头像底色除外）
```

## 步骤 5：检查

每次改完都跑，**样片和每支批量片子都要过**。

```sh
sh $SKILL/scripts/check-film.sh $P 02-recommend              # check + 每个镜头开始和结束前各截一张
sh $SKILL/scripts/check-film.sh $P 02-recommend 3.2,11.6     # 额外看点击、弹层出现的时刻
```

1. `check` 的 error 必须清零；warning 里哪些可以保留见 [components.md](components.md) 的"常见坑"。
2. 打开脚本最后打印的截帧目录，逐张看总览图 `contact-sheet*.jpg`，有疑问再看单帧：有没有重叠、遮挡、叠字、空白帧、溢出窗口、标题超过两行。
3. 修完再跑一遍，直到截帧没有问题。

常见问题和修法在 [components.md](components.md) 的"常见坑"里，先对照那张表。

检查清单：

```
- [ ] check 0 error
- [ ] 每个镜头的截帧都看过，没有重叠、遮挡、叠字、空白帧、溢出
- [ ] 点击、弹层、状态切换的时刻单独截帧看过
```

### 样片评审（决策点 9）

先渲染样片（`cd $P && ./render.sh 02-recommend high`），再按步骤 8 从成片截帧。把成片路径和联系表发给用户，用 AskQuestion 问是否通过。没有明确"通过"就回到步骤 4。用户反馈里如果有全局设定（产品名、角色、团队名、配色、口号），立刻改 `brand.js`、换风格（`use-style.sh`）或改 `assets/project.css`，并记进 `docs/style.md`。

## 步骤 6：沉淀共享资产

样片通过后，把它里面以后还会用到的东西挪进共享资产，后面每支片子只写自己的镜头。

- 样片 `<style>` 里新写的组件，第二支片子也会用的，挪进 `assets/project.css`（颜色只用变量）。
- 新写的动效组合（例如"弹窗打开再关闭"），写进 `assets/project.js`，写法和 `kits/ai-agent/kit.js` 一样，用 `window.PROMO_KITS.push(...)` 往 `createMotion` 里加函数；接口补进本工程的 `docs/style.md`。
- 改完重新合成：`sh $SKILL/scripts/new-project.sh $P --no-install`。
- 别的产品也用得上的组件，做成新组件包 `kits/<名字>/`，而不是留在工程里。
- 改共享资产前先截帧 `sh $SKILL/scripts/snapshot-films.sh $P /tmp/before`，改完再截到 `/tmp/after`，`sh $SKILL/scripts/compare-frames.sh /tmp/before /tmp/after` 通过才算完成。

检查清单：

```
- [ ] 样片里不再有其他片子也会用到的私有样式或动效
- [ ] 没有手改合成出的 theme.css、motion.js
- [ ] compare-frames.sh 通过，样片和通过版本一致
```

## 步骤 7：批量做片子

- 每支片子：`new-film.sh` 建骨架 → 照镜头表改 → 跑步骤 5 的检查。
- 场景片可以并行写（例如每个子代理写一支），但每个子代理**只改自己的 `films/<编号>/`**；要改共享资产时，交回主流程统一改，改完已通过的片子重新检查。
- 总宣最后做：从各场景片里挑最好看的镜头压成 2~4 秒一段（看案例 `00-overview`）。

检查清单：

```
- [ ] 每支片子都按镜头表实现
- [ ] 没有在单支片子里复制共享样式或动效
- [ ] 每支片子都过了步骤 5
- [ ] 产品名、角色、团队名、编造的数据在所有片子里一致
```

## 步骤 8：渲染

```sh
cd $P && ./render.sh 02-recommend draft    # 单支，draft / standard / high
cd $P && ./render.sh all high              # 全部片子一支接一支排队渲染
sh $SKILL/scripts/video-frames.sh $P/renders/02-recommend.mp4 $P/renders/02-recommend-frames.jpg
```

- **渲染排队，一次只跑一个**。渲染很吃 CPU，笔记本上并行会互相拖慢甚至失败；`render.sh all` 本身就是排队的。
- 渲染时间长，放后台跑并轮询输出，不要干等；其他命令超过 1 分钟没结束就停掉换办法。
- 只用 `render.sh` 渲染：渲染器不跟随软链接，脚本会先复制成真实文件。不用云渲染。
- 每支渲染完从成片截帧拼联系表，和步骤 5 的截帧对照。

检查清单：

```
- [ ] 每支成片时长和镜头表一致（render.sh 会打印时长）
- [ ] 每支都从成片截帧看过，和预览一致
- [ ] 音乐在片尾跟着淡出
```

## 交付

告诉用户：

- 每支成片的路径、时长，以及联系表路径。
- 用了哪些默认值（决策点里用户没回答的）。
- 之后只需改一处的东西：`brand.js`（产品名、团队名、口号、logo、品牌色）、`assets/music*.m4a`、`assets/bg.jpg`、风格（`use-style.sh $P <风格> --assets`）；改完跑 `./render.sh all high` 重出全部片子。
