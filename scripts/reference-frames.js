#!/usr/bin/env node
"use strict";

// 用法：node scripts/reference-frames.js <参考视频> <输出目录> [每秒几帧，默认 1]
// 拆解参考片：按秒截帧、拼联系表、导出原曲，并打印时长和分辨率。

const fs = require("node:fs");
const path = require("node:path");
const { fail, runCli, ensureDir, execCmd, captureCmd } = require("./lib");

const USAGE = "用法：node scripts/reference-frames.js <参考视频> <输出目录> [fps]";

runCli((argv) => {
  const [video, out, fps = "1"] = argv;
  if (!video) fail(USAGE);
  if (!out) fail("缺少输出目录");
  if (!fs.existsSync(video)) fail(`视频文件不存在：${video}`);

  const framesDir = path.join(out, "frames");
  fs.rmSync(framesDir, { recursive: true, force: true });
  ensureDir(framesDir);

  execCmd("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration:stream=width,height",
    "-of", "compact",
    video,
  ]);

  const framePattern = path.join(framesDir, "%03d.jpg");
  execCmd("ffmpeg", ["-v", "error", "-y", "-i", video, "-vf", `fps=${fps},scale=960:-1`, framePattern]);

  const count = fs.readdirSync(framesDir).filter((f) => f.endsWith(".jpg")).length;
  const cols = 5;
  const rows = Math.max(1, Math.ceil(count / cols));
  const contactSheet = path.join(out, "contact-sheet.jpg");
  execCmd("ffmpeg", [
    "-v", "error",
    "-y",
    "-framerate", "1",
    "-i", framePattern,
    "-vf", `scale=384:-1,tile=${cols}x${rows}:padding=4`,
    "-frames:v", "1",
    contactSheet,
  ]);

  const audioCheck = captureCmd("ffprobe", [
    "-v", "error",
    "-select_streams", "a",
    "-show_entries", "stream=codec_type",
    "-of", "csv=p=0",
    video,
  ]);
  if (audioCheck.stdout.includes("audio")) {
    const musicPath = path.join(out, "music.m4a");
    execCmd("ffmpeg", ["-v", "error", "-y", "-i", video, "-vn", "-c:a", "aac", "-b:a", "192k", musicPath]);
    console.log(`原曲：${musicPath}`);
  }

  console.log(`截帧 ${count} 张：${framesDir}/，联系表：${contactSheet}`);
});
