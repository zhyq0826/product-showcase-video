#!/usr/bin/env node
"use strict";

// 用法：node render.js <片子目录名|all> [draft|standard|high]
// 渲染器不跟随软链接，先把片子连同共用 assets 复制成真实文件再渲染；all 时按顺序排队渲染。

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const IS_WIN = process.platform === "win32";

function run(bin, args) {
  const useShell = IS_WIN && bin === "npx";
  const cmd = useShell ? "npx.cmd" : bin;
  const cmdArgs = useShell
    ? args.map((a) => (/[\s"&|<>^()]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a))
    : args;
  const res = spawnSync(cmd, cmdArgs, { stdio: "inherit", shell: useShell });
  if (res.error) {
    console.error(`命令执行失败（${bin}）：${res.error.message}`);
    process.exit(1);
  }
  if (res.status !== 0) process.exit(res.status || 1);
}

function renderOne(root, film, quality) {
  const srcDir = path.join(root, "films", film);
  if (!fs.existsSync(srcDir)) {
    console.error(`没有找到片子目录：${srcDir}`);
    process.exit(1);
  }
  const output = path.join(root, "renders", `${film}.mp4`);
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), "promo-render-"));
  try {
    fs.cpSync(srcDir, stage, {
      recursive: true,
      dereference: true,
      filter: (src) => path.basename(src) !== ".hyperframes",
    });
    run("npx", ["--prefix", root, "hyperframes", "render", stage, "--quality", quality, "--output", output]);
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
  run("ffprobe", ["-v", "error", "-show_entries", "format=duration,size", "-of", "compact", output]);
}

function main() {
  const [target, quality = "high"] = process.argv.slice(2);
  if (!target) {
    console.error("用法：node render.js <片子|all> [draft|standard|high]");
    process.exit(1);
  }
  const root = __dirname;
  fs.mkdirSync(path.join(root, "renders"), { recursive: true });

  const filmsDir = path.join(root, "films");
  const films =
    target === "all"
      ? fs
          .readdirSync(filmsDir, { withFileTypes: true })
          .filter((d) => d.isDirectory())
          .map((d) => d.name)
          .sort()
      : [target];

  for (const film of films) {
    renderOne(root, film, quality);
  }
}

main();
