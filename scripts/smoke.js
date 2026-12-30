"use strict";

// Checks the package on Node.js versions that are too old for the test tools.
const assert = require("assert");
const { execFileSync } = require("child_process");
const path = require("path");

const {
  convertToSimplifiedChinese,
  convertToTraditionalChinese,
  detectChinese,
} = require("..");

const cli = path.join(__dirname, "..", "bin", "zh_cn_zh_tw.js");
const run = (args, input) =>
  execFileSync(process.execPath, [cli, ...args], { encoding: "utf8", input });

assert.strictEqual(convertToTraditionalChinese("发现头发"), "發現頭髮");
assert.strictEqual(convertToSimplifiedChinese("發現頭髮"), "发现头发");
assert.strictEqual(
  convertToTraditionalChinese("软件", { words: { 软件: "軟體" } }),
  "軟體",
);
assert.strictEqual(detectChinese("头发"), "zh-CN");
assert.strictEqual(run(["头发"]), "頭髮\n");
assert.strictEqual(run(["--to", "zh-cn"], "歷史\r\n臺灣"), "历史\r\n台湾");

console.log(`The package works on Node.js ${process.version}`);
