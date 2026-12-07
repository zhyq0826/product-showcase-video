#!/usr/bin/env node
"use strict";

// 用法：node scripts/snapshot-films.js <工程目录> <输出目录> [片子目录名...]
// 在每个镜头开始后 0.6 秒、结束前 0.4 秒，以及每 2 秒截一帧，存到 <输出目录>/<片子>/。

const fs = require("node:fs");
const path = require("node:path");
const { fail, runCli, ensureDir, listSubdirs, captureCmd, denseTimes, latestSnapshotDir } = require("./lib");

const USAGE = "用法：node scripts/snapshot-films.js <工程目录> <输出目录> [片子...]";

runCli((argv) => {
  const [rawDir, rawOut, ...rest] = argv;
  if (!rawDir) fail(USAGE);
  if (!rawOut) fail("缺少输出目录");
  if (!fs.existsSync(rawDir)) fail(`工程目录不存在：${rawDir}`);

  const dir = path.resolve(rawDir);
  ensureDir(rawOut);
  const out = path.resolve(rawOut);
  const films = rest.length ? rest : listSubdirs(path.join(dir, "films"));

  for (const film of films) {
    const filmDir = path.join(dir, "films", film);
    const htmlPath = path.join(filmDir, "index.html");
    if (!fs.existsSync(htmlPath)) fail(`没有找到片子：${htmlPath}`);

    const times = denseTimes(htmlPath);
    captureCmd("npx", ["hyperframes", "snapshot", path.join("films", film), "--at", times, "--no-end"], {
      cwd: dir,
      allowFailure: true,
    });

    const latest = latestSnapshotDir(filmDir);
    if (!latest) fail(`未生成截帧目录：${film}`);

    const destDir = path.join(out, film);
    fs.rmSync(destDir, { recursive: true, force: true });
    ensureDir(destDir);

    const frames = fs.readdirSync(latest).filter((f) => /^frame-.*\.png$/.test(f)).sort();
    for (const frame of frames) {
      fs.copyFileSync(path.join(latest, frame), path.join(destDir, frame));
    }
    console.log(`${film}：${frames.length} 张`);
  }
});
