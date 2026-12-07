#!/usr/bin/env node
"use strict";

// 用法：node scripts/make-background.js <输出 jpg> [原图 | light | dark] [叠色，默认 0xdbe8ff] [叠色不透明度，默认 0.35]
// 原图：裁成 1920x1080、降饱和、叠一层浅色，保证上面的黑字清楚。
// light（默认）：白底加底部浅蓝光晕。dark：深色底加底部蓝紫光晕。

const fs = require("node:fs");
const path = require("node:path");
const { fail, runCli, ensureDir, execCmd } = require("./lib");

const USAGE = "用法：node scripts/make-background.js <输出 jpg> [原图|light|dark] [叠色] [不透明度]";
const GLOW = "exp(-((X-960)*(X-960)+(Y-1250)*(Y-1250))/900000)";

const STRATEGIES = {
  light: ({ out }) => [
    "-v", "error", "-y",
    "-f", "lavfi", "-i", "color=c=white:s=1920x1080",
    "-vf", `format=rgb24,geq=r='255-40*${GLOW}':g='255-22*${GLOW}':b='255'`,
    "-frames:v", "1", "-q:v", "3", out,
  ],
  dark: ({ out }) => [
    "-v", "error", "-y",
    "-f", "lavfi", "-i", "color=c=black:s=1920x1080",
    "-vf", `format=rgb24,geq=r='11+30*${GLOW}':g='13+34*${GLOW}':b='18+80*${GLOW}'`,
    "-frames:v", "1", "-q:v", "3", out,
  ],
  photo: ({ out, source, tint, opacity }) => {
    if (!fs.existsSync(source)) fail(`原图不存在：${source}`);
    const filter = [
      "[0]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,eq=saturation=0.6:brightness=0.04,format=rgb24[img]",
      "[1]format=rgb24[tint]",
      `[img][tint]blend=all_mode=normal:all_opacity=${opacity}`,
    ].join(";");
    return [
      "-v", "error", "-y",
      "-i", source,
      "-f", "lavfi", "-i", `color=c=${tint}:s=1920x1080`,
      "-filter_complex", filter,
      "-frames:v", "1", "-q:v", "3", out,
    ];
  },
};

runCli((argv) => {
  const [out, source = "light", tint = "0xdbe8ff", opacity = "0.35"] = argv;
  if (!out) fail(USAGE);
  ensureDir(path.dirname(path.resolve(out)));

  const buildArgs = STRATEGIES[source] || STRATEGIES.photo;
  execCmd("ffmpeg", buildArgs({ out, source, tint, opacity }));
  console.log(`背景已生成：${out}`);
});
