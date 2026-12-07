#!/usr/bin/env node
"use strict";

// 用法：node scripts/check-film.js <工程目录> <片子目录名> [截帧时间，逗号分隔]
// 先跑 hyperframes check，再截帧。默认在每个镜头开始后 0.6 秒和结束前 0.4 秒各截一张。

const fs = require("node:fs");
const path = require("node:path");
const { fail, runCli, execCmd, sectionTimes, latestSnapshotDir } = require("./lib");

const USAGE = "用法：node scripts/check-film.js <工程目录> <片子> [时间]";

runCli((argv) => {
  const [rawDir, film, customTimes] = argv;
  if (!rawDir) fail(USAGE);
  if (!film) fail("缺少片子名");
  if (!fs.existsSync(rawDir)) fail(`工程目录不存在：${rawDir}`);

  const dir = path.resolve(rawDir);
  const filmRel = path.join("films", film);
  const htmlPath = path.join(dir, filmRel, "index.html");
  if (!fs.existsSync(htmlPath)) fail(`没有找到片子：${htmlPath}`);

  execCmd("npx", ["hyperframes", "check", filmRel], { cwd: dir });

  const times = customTimes || sectionTimes(htmlPath);
  console.log(`截帧时间：${times}`);
  execCmd("npx", ["hyperframes", "snapshot", filmRel, "--at", times, "--no-end"], {
    cwd: dir,
    allowFailure: true,
  });

  const latest = latestSnapshotDir(path.join(dir, filmRel));
  if (latest) {
    console.log(`截帧目录：${latest}（总览 contact-sheet-*.jpg）`);
  }
});
