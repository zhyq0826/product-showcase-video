# product-promo-video

一个给 AI 编程助手（Cursor、Claude Code 等支持 Agent Skills 的工具）用的技能：一句话需求，产出一套风格统一的产品宣传片。

画面不录屏，用 HTML 重画简化的产品界面，[GSAP](https://gsap.com/) 做动效，[HyperFrames](https://github.com/heygen-com/hyperframes) 渲染成 MP4。没有旁白，靠标题、按钮状态变化和模拟鼠标讲故事，结尾统一落在品牌卡上。

## 能做什么

- **片型**：总宣、场景片、上手演示、卖点快剪、新功能发布、前后对比、数据成果。
- **一键流程**：开头问一次问题，然后自己完成建工程、拆参考风格、写镜头表、准备素材、做样片、检查；样片评审通过后批量制作，排队渲染。
- **换品牌只改一处**：产品名、团队名、口号、按钮、logo、品牌色都在 `assets/brand.js`。
- **换风格一条命令**：同一套片子可以在浅色 `saas-light` 和暗色 `midnight` 之间切换，片子不用改；新风格只要写一张配色卡。
- **自带完整案例**：一个虚构的 AI 工作台产品，1 支总宣加 7 支场景片，一条命令就能还原并渲染。

## 安装

```sh
git clone <仓库地址> product-promo-video

# Cursor
ln -s "$(pwd)/product-promo-video" ~/.cursor/skills/product-promo-video

# Claude Code
ln -s "$(pwd)/product-promo-video" ~/.claude/skills/product-promo-video
```

运行环境：Node 18+、ffmpeg、rsync。第一次建工程会从 npm 安装 HyperFrames、GSAP 和字体包。

## 使用

在 AI 助手里直接说需求，技能会自动加载：

> 给我们的产品做一套宣传片，参考这个视频：<链接>

也可以手动跑脚本，先还原案例看看效果：

```sh
cd product-promo-video
sh scripts/new-project.sh ~/work/acme-promo --example ai-workspace
cd ~/work/acme-promo
./render.sh 02-recommend draft          # 单支
./render.sh all high                    # 全部，排队渲染
```

同一套案例换成暗色风格：

```sh
sh scripts/use-style.sh ~/work/acme-promo midnight --assets
```

从零开始做一支新片：

```sh
sh scripts/new-project.sh ~/work/my-promo --style saas-light
sh scripts/new-film.sh ~/work/my-promo 01-intro 25.2 "产品介绍"
sh scripts/check-film.sh ~/work/my-promo 01-intro
```

## 目录

```
product-promo-video/
├── SKILL.md          # 技能主文件：流程、决策点、检查清单
├── film-types.md     # 片型目录
├── components.md     # 组件、动效接口、画面规则、常见坑
├── engine/           # 引擎：通用布局和组件、动效、brand.js、片子模板、render.sh
├── styles/           # 风格包：每个风格一张配色卡 tokens.css + 默认背景（saas-light 浅色、midnight 暗色）
├── kits/             # 组件包：按题材选用的组件和动效（ai-agent）
├── scripts/          # 建工程、换风格、建片子、拆参考片、处理背景、循环配乐、检查、截帧对比
└── examples/ai-workspace/   # 完整案例
```

## 素材与授权

- 本仓库代码以 [MIT](LICENSE) 协议开源。
- 案例里的产品名、团队名、数据都是虚构的。案例自带的配乐取自 Notara 宣传片原曲、背景取自 Unsplash，只用于演示；发布自己的片子前请换成有授权的素材，详见 [案例说明](examples/ai-workspace/README.md#素材来源)。
- 依赖的 HyperFrames（Apache 2.0）、GSAP、Noto Sans SC 与 JetBrains Mono（SIL OFL）在建工程时从 npm 安装，不随仓库分发，使用时遵守各自协议。
- 拆解参考视频、使用参考视频的原曲前，请确认你有相应授权。
