"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const SKILL_DIR = path.resolve(__dirname, "..");
const IS_WIN = process.platform === "win32";
const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\(\s*(?!var\()[^)]*\)/g;
const VENDOR_FONTS = [
  ["noto-sans-sc", "400"],
  ["noto-sans-sc", "500"],
  ["noto-sans-sc", "600"],
  ["noto-sans-sc", "700"],
  ["jetbrains-mono", "400"],
  ["jetbrains-mono", "600"],
];

class CliError extends Error {}

function fail(message) {
  throw new CliError(message);
}

function runCli(main) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    if (err instanceof CliError) {
      console.error(err.message);
      process.exit(1);
    }
    throw err;
  }
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyNew(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.copyFileSync(src, dest);
  }
}

function readTextIfExists(filePath) {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
}

function listSubdirs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function linkDir(target, linkPath) {
  fs.rmSync(linkPath, { recursive: true, force: true });
  const resolved = IS_WIN ? path.resolve(path.dirname(linkPath), target) : target;
  fs.symlinkSync(resolved, linkPath, IS_WIN ? "junction" : "dir");
}

function formatSpawnArgs(bin, args) {
  const useShell = IS_WIN && (bin === "npm" || bin === "npx");
  if (!useShell) return { cmd: bin, cmdArgs: args, shell: false };
  const quoted = args.map((arg) => (/[\s"&|<>^()]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg));
  return { cmd: `${bin}.cmd`, cmdArgs: quoted, shell: true };
}

function execCmd(bin, args, options = {}) {
  const { cwd, allowFailure = false, quiet = false } = options;
  const { cmd, cmdArgs, shell } = formatSpawnArgs(bin, args);
  const stdio = quiet ? "pipe" : "inherit";
  const res = spawnSync(cmd, cmdArgs, { cwd, shell, stdio, encoding: "utf8" });
  if (res.error && !allowFailure) fail(`命令执行失败（${bin}）：${res.error.message}`);
  if (res.status !== 0 && !allowFailure) process.exit(res.status || 1);
  return res;
}

function captureCmd(bin, args, options = {}) {
  const { cwd, allowFailure = false } = options;
  const { cmd, cmdArgs, shell } = formatSpawnArgs(bin, args);
  const res = spawnSync(cmd, cmdArgs, { cwd, shell, stdio: "pipe", encoding: "utf8" });
  if (res.error && !allowFailure) fail(`命令执行失败（${bin}）：${res.error.message}`);
  if (res.status !== 0 && !allowFailure) {
    const detail = (res.stderr || res.stdout || "").trim();
    fail(detail || `命令退出码异常（${bin}）：${res.status}`);
  }
  return {
    status: res.status ?? 1,
    stdout: res.stdout || "",
    stderr: res.stderr || "",
    output: `${res.stdout || ""}${res.stderr || ""}`,
  };
}

function probeDuration(mediaPath) {
  const { stdout } = captureCmd("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "csv=p=0",
    mediaPath,
  ]);
  const seconds = Number.parseFloat(stdout.trim());
  if (!Number.isFinite(seconds)) fail(`无法读取媒体时长：${mediaPath}`);
  return seconds;
}

function readConf(confPath) {
  const conf = { style: "", kits: [] };
  if (!fs.existsSync(confPath)) return conf;
  for (const rawLine of fs.readFileSync(confPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    const val = line.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (key === "STYLE") conf.style = val;
    if (key === "KITS") conf.kits = val.split(/\s+/).filter(Boolean);
  }
  return conf;
}

function writeConf(confPath, { style, kits }) {
  fs.writeFileSync(confPath, `STYLE=${style}\nKITS="${kits.join(" ")}"\n`, "utf8");
}

function parseAttr(tag, attrName) {
  const match = tag.match(new RegExp(`\\b${attrName}="([0-9.]+)"`));
  return match ? Number.parseFloat(match[1]) : null;
}

function sectionTimes(htmlPath) {
  const html = fs.readFileSync(htmlPath, "utf8");
  const times = [];
  for (const match of html.matchAll(/<section\b[^>]*>/g)) {
    const start = parseAttr(match[0], "data-start");
    const duration = parseAttr(match[0], "data-duration");
    if (start === null || duration === null) continue;
    times.push((start + 0.6).toFixed(2), (start + duration - 0.4).toFixed(2));
  }
  return times.join(",");
}

function denseTimes(htmlPath) {
  const html = fs.readFileSync(htmlPath, "utf8");
  const rootMatch = html.match(/<[^>]*\bid="root"[^>]*>/);
  const duration = rootMatch ? parseAttr(rootMatch[0], "data-duration") : 0;
  const set = new Set(sectionTimes(htmlPath).split(",").filter(Boolean));
  for (let t = 1; t < (duration || 0); t += 2) {
    set.add(t.toFixed(2));
  }
  return [...set].sort((a, b) => Number(a) - Number(b)).join(",");
}

function lintPortable(htmlPath) {
  const html = fs.readFileSync(htmlPath, "utf8");
  let bad = 0;
  for (const block of html.matchAll(/<style>([\s\S]*?)<\/style>/g)) {
    for (const hit of block[1].matchAll(COLOR_RE)) {
      console.log(`  <style> 里写死颜色：${hit[0]}`);
      bad += 1;
    }
  }
  for (const tagMatch of html.matchAll(/<[a-zA-Z0-9]+\b([^>]*)>/g)) {
    const attrs = tagMatch[1];
    const styleMatch = attrs.match(/\bstyle="([^"]*)"/);
    if (!styleMatch || /\bclass="[^"]*\bavatar\b/.test(attrs)) continue;
    for (const hit of styleMatch[1].matchAll(COLOR_RE)) {
      console.log(`  行内样式写死颜色：${hit[0]}`);
      bad += 1;
    }
  }
  if (bad > 0) fail(`共发现 ${bad} 处写死颜色`);
}

function buildAssets(projectDir) {
  const { style, kits } = readConf(path.join(projectDir, "promo.conf"));
  const styleDir = path.join(SKILL_DIR, "styles", style);
  if (!style || !fs.existsSync(styleDir)) fail(`没有这个风格：${style}`);
  for (const kit of kits) {
    if (!fs.existsSync(path.join(SKILL_DIR, "kits", kit))) fail(`没有这个组件包：${kit}`);
  }

  const themeParts = [
    `/* 由 product-showcase-video 合成，不要手改。风格：${style}；组件包：${kits.length ? kits.join(" ") : "无"} */`,
    fs.readFileSync(path.join(styleDir, "tokens.css"), "utf8"),
    fs.readFileSync(path.join(SKILL_DIR, "engine/base.css"), "utf8"),
    ...kits.map((kit) => fs.readFileSync(path.join(SKILL_DIR, "kits", kit, "kit.css"), "utf8")),
    readTextIfExists(path.join(styleDir, "overrides.css")),
    readTextIfExists(path.join(projectDir, "assets/project.css")),
  ].filter(Boolean);
  fs.writeFileSync(path.join(projectDir, "assets/theme.css"), `${themeParts.join("\n")}\n`, "utf8");

  const motionParts = [
    "// 由 product-showcase-video 合成，不要手改。",
    fs.readFileSync(path.join(SKILL_DIR, "engine/motion.js"), "utf8"),
    ...kits.map((kit) => readTextIfExists(path.join(SKILL_DIR, "kits", kit, "kit.js"))),
    readTextIfExists(path.join(projectDir, "assets/project.js")),
  ].filter(Boolean);
  fs.writeFileSync(path.join(projectDir, "assets/motion.js"), `${motionParts.join("\n")}\n`, "utf8");
}

function vendorAssets(projectDir) {
  const notoDir = path.join(projectDir, "node_modules/@fontsource/noto-sans-sc");
  if (!fs.existsSync(notoDir)) {
    console.error("未安装依赖：跑过 npm install 后重新执行，生成 assets/fonts.css 和 assets/gsap.min.js");
    return;
  }
  const fontsDir = path.join(projectDir, "assets/fonts");
  ensureDir(fontsDir);
  const cssChunks = [];

  for (const [pkg, weight] of VENDOR_FONTS) {
    const pkgDir = path.join(projectDir, "node_modules/@fontsource", pkg);
    const rawCss = fs.readFileSync(path.join(pkgDir, `${weight}.css`), "utf8");
    cssChunks.push(
      rawCss
        .replace(/,\s*url\(\.\/files\/[^)]*\.woff\)\s*format\('woff'\)/g, "")
        .replace(/\.\/files\//g, "fonts/")
    );
    const suffix = `-${weight}-normal.woff2`;
    const filesDir = path.join(pkgDir, "files");
    for (const file of fs.readdirSync(filesDir)) {
      if (file.endsWith(suffix)) {
        fs.copyFileSync(path.join(filesDir, file), path.join(fontsDir, file));
      }
    }
  }

  fs.writeFileSync(path.join(projectDir, "assets/fonts.css"), cssChunks.join("\n"), "utf8");
  fs.copyFileSync(
    path.join(projectDir, "node_modules/gsap/dist/gsap.min.js"),
    path.join(projectDir, "assets/gsap.min.js")
  );
}

function latestSnapshotDir(filmDir) {
  const snapRoot = path.join(filmDir, ".hyperframes/artifacts/snapshots");
  if (!fs.existsSync(snapRoot)) return null;
  const dirs = fs
    .readdirSync(snapRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const fullPath = path.join(snapRoot, d.name);
      return { fullPath, mtimeMs: fs.statSync(fullPath).mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);
  return dirs.length > 0 ? dirs[0].fullPath : null;
}

module.exports = {
  SKILL_DIR,
  fail,
  runCli,
  ensureDir,
  copyNew,
  listSubdirs,
  linkDir,
  execCmd,
  captureCmd,
  probeDuration,
  readConf,
  writeConf,
  sectionTimes,
  denseTimes,
  lintPortable,
  buildAssets,
  vendorAssets,
  latestSnapshotDir,
};
