#!/usr/bin/env node
"use strict";

// 用法：node scripts/use-style.js <工程目录> <风格> [--assets]
// 把工程换成另一个风格：改 promo.conf，重新合成 assets/theme.css 和 assets/motion.js。
// 默认保留工程自己的背景；带 --assets 才用新风格的默认背景替换 assets/bg.jpg。

const fs = require("node:fs");
const path = require("node:path");
const { SKILL_DIR, fail, runCli, listSubdirs, readConf, writeConf, buildAssets } = require("./lib");

const USAGE = "用法：node scripts/use-style.js <工程目录> <风格> [--assets]";

runCli((argv) => {
  const [rawDir, style, flag] = argv;
  if (!rawDir) fail(USAGE);
  if (!style) fail("缺少风格名");
  if (!fs.existsSync(rawDir)) fail(`工程目录不存在：${rawDir}`);
  if (flag && flag !== "--assets") fail(`未知参数：${flag}`);

  const styleDir = path.join(SKILL_DIR, "styles", style);
  if (!fs.existsSync(styleDir)) {
    const available = listSubdirs(path.join(SKILL_DIR, "styles")).join(" ");
    fail(`没有这个风格：${style}（可选：${available}）`);
  }

  const dir = path.resolve(rawDir);
  const { kits } = readConf(path.join(dir, "promo.conf"));
  writeConf(path.join(dir, "promo.conf"), { style, kits });

  if (flag === "--assets") {
    fs.copyFileSync(path.join(styleDir, "bg.jpg"), path.join(dir, "assets/bg.jpg"));
  }
  buildAssets(dir);
  console.log(`已切换到风格 ${style}，改完重新检查、重新渲染`);
});
