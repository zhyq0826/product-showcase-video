#!/usr/bin/env node
"use strict";

// 用法：node scripts/loop-music.js <原曲> <输出 m4a> <至少多少秒> [交叉淡化秒数，默认 1.5]
// 把原曲首尾交叉淡化循环拼接，直到长度够用。

const fs = require("node:fs");
const path = require("node:path");
const { fail, runCli, ensureDir, execCmd, probeDuration } = require("./lib");

const USAGE = "用法：node scripts/loop-music.js <原曲> <输出> <秒数> [交叉淡化]";

function calcCopies(len, need, fade) {
  if (len <= fade && len < need) {
    fail(`交叉淡化时长（${fade}s）必须小于原曲时长（${len.toFixed(2)}s）`);
  }
  let copies = 1;
  while (copies * len - (copies - 1) * fade < need) {
    copies += 1;
  }
  return copies;
}

function buildLoopArgs(input, out, copies, fade) {
  if (copies === 1) {
    return ["-v", "error", "-y", "-i", input, "-c:a", "aac", "-b:a", "192k", out];
  }
  const inputs = [];
  for (let i = 0; i < copies; i += 1) inputs.push("-i", input);

  const stages = [`[0][1]acrossfade=d=${fade}:c1=tri:c2=tri[a1]`];
  for (let i = 2; i < copies; i += 1) {
    stages.push(`[a${i - 1}][${i}]acrossfade=d=${fade}:c1=tri:c2=tri[a${i}]`);
  }
  return [
    "-v", "error", "-y",
    ...inputs,
    "-filter_complex", stages.join(";"),
    "-map", `[a${copies - 1}]`,
    "-c:a", "aac", "-b:a", "192k", out,
  ];
}

runCli((argv) => {
  const [input, out, rawNeed, rawFade = "1.5"] = argv;
  if (!input) fail(USAGE);
  if (!out) fail("缺少输出文件");
  if (!rawNeed) fail("缺少目标秒数");
  if (!fs.existsSync(input)) fail(`原曲不存在：${input}`);

  const need = Number.parseFloat(rawNeed);
  const fade = Number.parseFloat(rawFade);
  if (!Number.isFinite(need) || need <= 0) fail(`无效的目标秒数：${rawNeed}`);
  if (!Number.isFinite(fade) || fade < 0) fail(`无效的交叉淡化秒数：${rawFade}`);

  ensureDir(path.dirname(path.resolve(out)));
  const len = probeDuration(input);
  const copies = calcCopies(len, need, fade);

  execCmd("ffmpeg", buildLoopArgs(input, out, copies, fade));
  const outLen = probeDuration(out);
  console.log(`已生成：${out}（${outLen.toFixed(2)} 秒）`);
});
