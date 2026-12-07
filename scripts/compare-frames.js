#!/usr/bin/env node
"use strict";

// 用法：node scripts/compare-frames.js <改动前目录> <改动后目录> [最低 PSNR，默认 50]
// 逐张对比 snapshot-films.js 的截帧。完全一致记为 inf；任何一张低于阈值或缺图就以非 0 退出。

const fs = require("node:fs");
const path = require("node:path");
const { fail, runCli, listSubdirs, captureCmd } = require("./lib");

const USAGE = "用法：node scripts/compare-frames.js <改动前> <改动后> [阈值]";

function collectPngs(rootDir) {
  const results = [];
  for (const film of listSubdirs(rootDir)) {
    const filmDir = path.join(rootDir, film);
    const pngs = fs.readdirSync(filmDir).filter((f) => f.endsWith(".png")).sort();
    for (const png of pngs) {
      results.push(path.join(film, png));
    }
  }
  return results;
}

function computePsnr(imgA, imgB) {
  const res = captureCmd(
    "ffmpeg",
    ["-hide_banner", "-i", imgA, "-i", imgB, "-lavfi", "psnr", "-f", "null", "-"],
    { allowFailure: true }
  );
  const matches = [...res.output.matchAll(/average:([0-9.]+|inf)/g)];
  return matches.length ? matches[matches.length - 1][1] : "";
}

runCli((argv) => {
  const [before, after, rawFloor = "50"] = argv;
  if (!before) fail(USAGE);
  if (!after) fail("缺少改动后目录");
  if (!fs.existsSync(before)) fail(`目录不存在：${before}`);
  if (!fs.existsSync(after)) fail(`目录不存在：${after}`);

  const floor = Number.parseFloat(rawFloor);
  const files = collectPngs(before);
  let bad = 0;

  for (const rel of files) {
    const fileA = path.join(before, rel);
    const fileB = path.join(after, rel);
    if (!fs.existsSync(fileB)) {
      console.log(`缺图：${rel}`);
      bad += 1;
      continue;
    }
    const psnr = computePsnr(fileA, fileB);
    if (psnr !== "inf" && (!psnr || Number.parseFloat(psnr) < floor)) {
      console.log(`不一致：${rel}（PSNR ${psnr || "未知"} dB）`);
      bad += 1;
    }
  }

  console.log(`对比 ${files.length} 张，不一致 ${bad} 张`);
  if (bad > 0) process.exit(1);
});
