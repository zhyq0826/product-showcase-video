#!/usr/bin/env node
"use strict";

// 用法：node scripts/video-frames.js <成片 mp4> <输出 jpg> [截帧时间，逗号分隔，默认每 2.5 秒一张]
// 从渲染好的成片里截帧拼成联系表，和预览截帧对照。

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { fail, runCli, ensureDir, execCmd, probeDuration } = require("./lib");

const USAGE = "用法：node scripts/video-frames.js <成片> <输出 jpg> [时间]";

function resolveTimes(video, rawTimes) {
  if (rawTimes) return rawTimes.split(",").map((t) => t.trim()).filter(Boolean);
  const len = probeDuration(video);
  const list = [];
  for (let t = 0.5; t < len; t += 2.5) {
    list.push(t.toFixed(2));
  }
  return list.length ? list : ["0.00"];
}

runCli((argv) => {
  const [video, out, rawTimes] = argv;
  if (!video) fail(USAGE);
  if (!out) fail("缺少输出文件");
  if (!fs.existsSync(video)) fail(`视频文件不存在：${video}`);

  ensureDir(path.dirname(path.resolve(out)));
  const times = resolveTimes(video, rawTimes);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "promo-frames-"));

  try {
    times.forEach((t, idx) => {
      const framePath = path.join(tmp, `${String(idx + 1).padStart(3, "0")}.jpg`);
      execCmd("ffmpeg", ["-v", "error", "-y", "-ss", t, "-i", video, "-frames:v", "1", "-vf", "scale=640:-1", framePath]);
    });

    const cols = 4;
    const rows = Math.max(1, Math.ceil(times.length / cols));
    execCmd("ffmpeg", [
      "-v", "error", "-y",
      "-framerate", "1",
      "-i", path.join(tmp, "%03d.jpg"),
      "-vf", `tile=${cols}x${rows}:padding=4`,
      "-frames:v", "1",
      out,
    ]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  console.log(`联系表：${out}（${times.length} 张，时间 ${times.join(",")}）`);
});
