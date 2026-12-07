#!/usr/bin/env node
"use strict";

// 用法：node scripts/verify-styles.js [--render] [风格...]
// 标准样片（案例场景 2）在每个风格下：检查有没有写死颜色、hyperframes check、按镜头截帧；带 --render 再草稿渲染。

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {
  SKILL_DIR,
  fail,
  runCli,
  ensureDir,
  listSubdirs,
  linkDir,
  execCmd,
  captureCmd,
  sectionTimes,
  lintPortable,
  latestSnapshotDir,
} = require("./lib");

function ensureCachedDeps(cacheDir) {
  ensureDir(cacheDir);
  if (fs.existsSync(path.join(cacheDir, "node_modules"))) return;
  fs.copyFileSync(path.join(SKILL_DIR, "engine/package.json"), path.join(cacheDir, "package.json"));
  execCmd("npm", ["install", "--no-audit", "--no-fund"], { cwd: cacheDir, quiet: true });
}

function verifyOneStyle(style, { work, caseDir, sample, render }) {
  console.log(`== 风格 ${style}`);
  const p = path.join(work, style);
  fs.rmSync(p, { recursive: true, force: true });
  ensureDir(path.join(p, "assets"));
  ensureDir(path.join(p, "films/02-recommend"));

  fs.copyFileSync(sample, path.join(p, "films/02-recommend/index.html"));
  for (const asset of ["brand.js", "logo.png", "music.m4a", "music-long.m4a"]) {
    const src = path.join(caseDir, "assets", asset);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(p, "assets", asset));
  }
  linkDir(path.join(work, "cache/node_modules"), path.join(p, "node_modules"));

  captureCmd(process.execPath, [
    path.join(SKILL_DIR, "scripts/new-project.js"),
    p,
    "--style", style,
    "--kit", "ai-agent",
    "--no-install",
  ]);

  const checkRes = captureCmd("npx", ["hyperframes", "check", "films/02-recommend"], {
    cwd: p,
    allowFailure: true,
  });
  if (!checkRes.output.includes("Check passed")) {
    console.log(`  check 未通过：cd ${p} && npx hyperframes check films/02-recommend`);
    return false;
  }
  console.log("  check 通过");

  const times = sectionTimes(path.join(p, "films/02-recommend/index.html"));
  captureCmd("npx", ["hyperframes", "snapshot", "films/02-recommend", "--at", times, "--no-end"], {
    cwd: p,
    allowFailure: true,
  });

  const sheet = latestSnapshotDir(path.join(p, "films/02-recommend"));
  if (sheet) console.log(`  截帧：${path.join(sheet, "contact-sheet*.jpg")}`);

  if (render) {
    const renderRes = captureCmd(process.execPath, [path.join(p, "render.js"), "02-recommend", "draft"], {
      cwd: p,
    });
    const lines = renderRes.output.trim().split(/\r?\n/).filter(Boolean);
    if (lines.length) console.log(`  ${lines[lines.length - 1]}`);
    console.log(`  成片：${path.join(p, "renders/02-recommend.mp4")}`);
  }
  return true;
}

runCli((argv) => {
  const args = [...argv];
  const render = args[0] === "--render" ? (args.shift(), true) : false;
  const styles = args.length ? args : listSubdirs(path.join(SKILL_DIR, "styles"));
  const caseDir = path.join(SKILL_DIR, "examples/ai-workspace");
  const sample = path.join(caseDir, "films/02-recommend/index.html");
  const work = path.join(os.tmpdir(), "promo-verify");

  console.log("== 标准样片规则检查");
  lintPortable(sample);
  console.log("  通过：没有写死颜色");

  ensureCachedDeps(path.join(work, "cache"));

  let failed = false;
  for (const style of styles) {
    if (!verifyOneStyle(style, { work, caseDir, sample, render })) failed = true;
  }
  if (failed) fail("部分风格校验未通过");
});
