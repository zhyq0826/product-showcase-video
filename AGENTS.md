# AGENTS.md

本文件面向维护或使用本仓库的 Coding Agent，说明仓库分工、架构边界、Node.js 脚本接口与改动验收方式。

## 文档分工

- [README.md](README.md)：面向人类用户的简明介绍、效果说明与上手指南。**不要**把脚本速查表、内部目录树、配置文件字段或底层机制写回 `README.md`。
- [SKILL.md](SKILL.md)：技能主文档，定义制作产品宣传片的五步流程、交互确认点与检查清单。
- [film-types.md](film-types.md)：片型目录、镜头结构与默认时长。
- [components.md](components.md)：通用组件、动效 API、CSS 变量表、画面规则与常见坑。
- `AGENTS.md`（本文件）：本仓库的工程约定、脚本接口、修改边界与验收命令。

## 仓库目录结构

```
product-showcase-video/
├── SKILL.md                  # 技能主文档：五步制作流程与检查清单
├── AGENTS.md                 # 仓库工程约定与脚本速查（本文件）
├── README.md                 # 面向人类用户的极简介绍与上手指南
├── film-types.md             # 片型目录与镜头结构
├── components.md             # 组件、动效接口、风格变量与常见坑
├── engine/                   # 核心引擎：base.css、motion.js、brand.js、film.html、render.js、package.json、gitignore
├── styles/<风格>/            # 风格包：tokens.css、style.md、可选 overrides.css、默认 bg.jpg（saas-light、midnight）
├── kits/<组件包>/            # 按题材选装的组件与动效：kit.css + kit.js（ai-agent）
├── scripts/                  # 跨平台 Node.js 自动化脚本与公共库 lib.js
└── examples/ai-workspace/    # 完整可复现案例（1 支总宣 + 7 支场景片 + 素材）
```

## 架构分层与修改边界

1. **合成产物禁止手改**
   - 目标工程内的 `assets/theme.css`（依次合并 `tokens.css`、`engine/base.css`、各 `kit.css`、`overrides.css`、`assets/project.css`）和 `assets/motion.js`（依次合并 `engine/motion.js`、各 `kit.js`、`assets/project.js`）均由 `scripts/lib.js` 的 `buildAssets` 合成。
   - 工程内局部样式或动效改动写入 `assets/project.css` / `assets/project.js`，然后重新执行 `node scripts/new-project.js <工程目录> --no-install` 合成。
2. **样式变量隔离**
   - `styles/<name>/tokens.css` 只定义颜色与视觉变量；`engine/`、`kits/` 以及标准样片 `examples/ai-workspace/films/02-recommend/index.html` 禁止写死颜色（`.avatar` 头像底色除外），保证切换风格时不改片子代码。
3. **跨平台 Node.js 脚本约定**
   - `scripts/*.js` 与 `engine/render.js` 均使用 Node.js 18+ CommonJS，零外部 npm 依赖；外部命令仅依赖 `node`、`npm`/`npx`、`ffmpeg`/`ffprobe`，禁止引入 `sh`、`bash` 或 `rsync`。
   - 文件路径、子进程调用与软链接统一走 `scripts/lib.js`（`execCmd`、`captureCmd`、`linkDir`），保持 Windows 兼容（`.cmd` 参数转义与目录 `junction`）。
4. **渲染必须解引用软链接**
   - HyperFrames 不跟随软链接，不能直接对 `films/<name>` 运行 `hyperframes render`。必须通过工程内的 `node render.js`（底层 `fs.cpSync(..., { dereference: true })`）拷贝到临时目录后再渲染，支持 `all` 顺序排队渲染。

## 脚本速查表

在仓库根目录执行 `scripts/*.js`；在生成后的视频工程目录内执行 `render.js`。

| 脚本 | 作用 | 示例 |
|---|---|---|
| `scripts/lib.js` | 公共库：CLI 错误处理、配置读写、资产合成、字体/GSAP 打包、`ffprobe` 封装 | （被各脚本 `require("./lib")` 引用） |
| `scripts/new-project.js` | 建工程或重新合成资源，支持 `--style`、`--kit`、`--example`、`--no-install` | `node scripts/new-project.js $P --style midnight --kit ai-agent` |
| `scripts/use-style.js` | 切换已有工程风格并重新合成（`--assets` 连同默认 `bg.jpg` 替换） | `node scripts/use-style.js $P saas-light --assets` |
| `scripts/new-film.js` | 按 `engine/film.html` 创建片子骨架并软链接共享 `assets/` | `node scripts/new-film.js $P 01-intro 25.2 "产品介绍"` |
| `scripts/check-film.js` | 运行 `hyperframes check` 并按镜头首尾（或指定时刻）截帧 | `node scripts/check-film.js $P 01-intro 3.2,11.6` |
| `scripts/reference-frames.js` | 拆解参考视频：按 fps 抽帧、拼联系表、导出音轨 | `node scripts/reference-frames.js ref.mp4 $P/docs/reference 4` |
| `scripts/make-background.js` | 生成 `light`/`dark` 光晕背景，或将照片裁切降饱和叠色为 1920x1080 | `node scripts/make-background.js $P/assets/bg.jpg photo.jpg` |
| `scripts/loop-music.js` | 将配乐首尾交叉淡化循环拼接到目标秒数以上 | `node scripts/loop-music.js bgm.m4a $P/assets/music-long.m4a 45` |
| `scripts/video-frames.js` | 从渲染好的 MP4 抽帧并生成联系表 | `node scripts/video-frames.js $P/renders/01-intro.mp4 $P/renders/01-intro-frames.jpg` |
| `scripts/snapshot-films.js` | 批量抽取工程内片子的密集帧，用于改动前后对比 | `node scripts/snapshot-films.js $P /tmp/before` |
| `scripts/compare-frames.js` | 逐张对比两次截帧的 PSNR（默认阈值 50 dB） | `node scripts/compare-frames.js /tmp/before /tmp/after` |
| `scripts/verify-styles.js` | 用标准样片校验所有或指定风格（加 `--render` 额外执行草稿渲染） | `node scripts/verify-styles.js` |
| `engine/render.js` | 复制到工程根目录的渲染入口；解引用软链接并支持单支或 `all` 排队渲染 | `node render.js all high`（或 `npm run render -- all high`） |

## 改动后的验收命令

1. **脚本语法检查**（改动 `engine/render.js` 或 `scripts/*.js` 后必跑）：
   ```sh
   node --check engine/render.js scripts/*.js
   ```
2. **风格与标准样片校验**（改动 `engine/`、`styles/`、`kits/` 或脚手架脚本后必跑）：
   ```sh
   node scripts/verify-styles.js
   ```
   涉及渲染入口或输出链路改动时加 `--render`：
   ```sh
   node scripts/verify-styles.js --render
   ```
3. **共享样式/动效视觉回归**（在已有工程上修改共享层时）：
   ```sh
   node scripts/snapshot-films.js $P /tmp/before
   node scripts/new-project.js $P --no-install
   node scripts/snapshot-films.js $P /tmp/after
   node scripts/compare-frames.js /tmp/before /tmp/after
   ```
4. **文档同步**：修改脚本名、CLI 参数或新增风格包/组件包时，同步更新本文件与 `SKILL.md`；仅当影响人类用户的安装或内置案例预览命令时才更新 `README.md`。
