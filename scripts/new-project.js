#!/usr/bin/env node
"use strict";

// 用法：node scripts/new-project.js <工程目录> [--style <风格>] [--kit <组件包>]... [--example <案例>] [--no-install]
// 建好宣传片工程：按风格和组件包合成 assets/theme.css、assets/motion.js，复制渲染脚本，打包本地字体和 GSAP。

const fs = require("node:fs");
const path = require("node:path");
const {
  SKILL_DIR,
  fail,
  runCli,
  ensureDir,
  copyNew,
  listSubdirs,
  linkDir,
  execCmd,
  readConf,
  writeConf,
  buildAssets,
  vendorAssets,
} = require("./lib");

const USAGE = "用法：node scripts/new-project.js <工程目录> [--style 风格] [--kit 组件包]... [--example 案例] [--no-install]";

function parseArgs(argv) {
  if (argv.length === 0) fail(USAGE);
  const opts = { dir: argv[0], style: "", kits: [], example: "", install: true };
  for (let i = 1; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--no-install") {
      opts.install = false;
    } else if (arg === "--style" || arg === "--kit" || arg === "--example") {
      const val = argv[i + 1];
      if (!val) fail(`缺少参数值：${arg}`);
      i += 1;
      if (arg === "--style") opts.style = val;
      if (arg === "--example") opts.example = val;
      if (arg === "--kit" && !opts.kits.includes(val)) opts.kits.push(val);
    } else {
      fail(`未知参数：${arg}`);
    }
  }
  return opts;
}

function copyExample(exampleName, projectDir) {
  const src = path.join(SKILL_DIR, "examples", exampleName);
  const srcAssets = path.join(src, "assets");
  for (const name of fs.readdirSync(srcAssets)) {
    const from = path.join(srcAssets, name);
    if (fs.statSync(from).isFile()) {
      fs.copyFileSync(from, path.join(projectDir, "assets", name));
    }
  }
  fs.cpSync(path.join(src, "films"), path.join(projectDir, "films"), { recursive: true });
  fs.copyFileSync(path.join(src, "README.md"), path.join(projectDir, "docs/case.md"));
}

runCli((argv) => {
  const opts = parseArgs(argv);
  for (const sub of ["assets", "films", "renders", "docs"]) {
    ensureDir(path.join(opts.dir, sub));
  }
  const dir = path.resolve(opts.dir);

  let conf = { style: "saas-light", kits: [] };
  const existing = readConf(path.join(dir, "promo.conf"));
  if (existing.style) conf.style = existing.style;
  if (existing.kits.length) conf.kits = existing.kits;

  if (opts.example) {
    const exampleDir = path.join(SKILL_DIR, "examples", opts.example);
    if (!fs.existsSync(exampleDir)) fail(`没有这个案例：${opts.example}`);
    const exConf = readConf(path.join(exampleDir, "example.conf"));
    if (exConf.style) conf.style = exConf.style;
    if (exConf.kits.length) conf.kits = exConf.kits;
  }

  const style = opts.style || conf.style;
  const kits = opts.kits.length ? opts.kits : conf.kits;
  if (!fs.existsSync(path.join(SKILL_DIR, "styles", style))) fail(`没有这个风格：${style}`);
  for (const kit of kits) {
    if (!fs.existsSync(path.join(SKILL_DIR, "kits", kit))) fail(`没有这个组件包：${kit}`);
  }
  writeConf(path.join(dir, "promo.conf"), { style, kits });

  copyNew(path.join(SKILL_DIR, "engine/brand.js"), path.join(dir, "assets/brand.js"));
  copyNew(path.join(SKILL_DIR, "engine/render.js"), path.join(dir, "render.js"));
  copyNew(path.join(SKILL_DIR, "engine/package.json"), path.join(dir, "package.json"));
  copyNew(path.join(SKILL_DIR, "engine/gitignore"), path.join(dir, ".gitignore"));
  fs.chmodSync(path.join(dir, "render.js"), 0o755);

  if (opts.example) copyExample(opts.example, dir);
  copyNew(path.join(SKILL_DIR, "styles", style, "bg.jpg"), path.join(dir, "assets/bg.jpg"));

  buildAssets(dir);
  for (const film of listSubdirs(path.join(dir, "films"))) {
    linkDir("../../assets", path.join(dir, "films", film, "assets"));
  }

  if (opts.install) {
    execCmd("npm", ["install", "--no-audit", "--no-fund"], { cwd: dir });
  }
  vendorAssets(dir);

  console.log(`工程已就绪：${dir}（风格 ${style}，组件包 ${kits.length ? kits.join(" ") : "无"}）`);
});
