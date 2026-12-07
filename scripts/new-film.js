#!/usr/bin/env node
"use strict";

// 用法：node scripts/new-film.js <工程目录> <编号-名称> [总时长秒数，默认 25.2] [标题]
// 按模板建 films/<编号-名称>/index.html（三个镜头 + 3 秒品牌卡），并软链接共享 assets。

const fs = require("node:fs");
const path = require("node:path");
const { SKILL_DIR, fail, runCli, ensureDir, linkDir } = require("./lib");

const USAGE = "用法：node scripts/new-film.js <工程目录> <编号-名称> [总时长] [标题]";

function findMusic(projectDir) {
  for (const candidate of ["music-long.m4a", "music.m4a"]) {
    if (fs.existsSync(path.join(projectDir, "assets", candidate))) return candidate;
  }
  return "";
}

runCli((argv) => {
  const [rawDir, name, duration = "25.2", title = name] = argv;
  if (!rawDir) fail(USAGE);
  if (!name) fail("缺少片子名，例如 08-search");
  if (!fs.existsSync(rawDir)) fail(`工程目录不存在：${rawDir}`);

  const totalSec = Number.parseFloat(duration);
  if (!Number.isFinite(totalSec) || totalSec <= 3) {
    fail(`总时长必须大于 3 秒（当前：${duration}）`);
  }

  const dir = path.resolve(rawDir);
  const filmDir = path.join(dir, "films", name);
  const indexPath = path.join(filmDir, "index.html");
  if (fs.existsSync(indexPath)) fail(`已存在：${indexPath}`);

  ensureDir(filmDir);
  linkDir("../../assets", path.join(filmDir, "assets"));

  const shotNum = (totalSec - 3) / 3;
  const shot = shotNum.toFixed(2);
  const at2 = shot;
  const at3 = (Number.parseFloat(shot) * 2).toFixed(2);
  const brandAt = (totalSec - 3).toFixed(2);

  const music = findMusic(dir);
  const audioLine = music
    ? `      <audio id="bgm" src="assets/${music}" data-start="0" data-duration="${duration}" data-track-index="10" data-volume="0.9"></audio>`
    : "";

  const template = fs.readFileSync(path.join(SKILL_DIR, "engine/film.html"), "utf8");
  const lines = [];
  for (const line of template.split(/\r?\n/)) {
    if (line === "{{AUDIO}}") {
      if (audioLine) lines.push(audioLine);
      continue;
    }
    lines.push(
      line
        .replaceAll("{{TITLE}}", title)
        .replaceAll("{{DURATION}}", String(duration))
        .replaceAll("{{SHOT}}", shot)
        .replaceAll("{{AT2}}", at2)
        .replaceAll("{{AT3}}", at3)
        .replaceAll("{{BRAND_AT}}", brandAt)
    );
  }

  fs.writeFileSync(indexPath, lines.join("\n"), "utf8");
  console.log(`已创建：${indexPath}（${duration} 秒，配乐：${music || "无"}）`);
});
