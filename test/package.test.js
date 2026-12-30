import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";

// npm hands its own options to scripts. Without them, these tests also pass when they run as part
// of "npm publish --dry-run".
const env = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => !name.startsWith("npm_")),
);

// Installs the package like a user would, which shows whether it contains every file it needs.
let project;

const run = (command, args, cwd = project) =>
  execFileSync(command, args, { cwd, env, encoding: "utf8" });

beforeAll(async () => {
  project = await mkdtemp(join(tmpdir(), "zh_cn_zh_tw-"));
  await writeFile(join(project, "package.json"), "{}");
  // npm 12 prints an object with the name of the package as the key, and older versions an array.
  const [{ filename }] = Object.values(
    JSON.parse(
      run("npm", ["pack", "--json", "--pack-destination", project], "."),
    ),
  );
  run("npm", ["install", "--offline", "--no-audit", "--no-fund", filename]);
}, 60_000);

afterAll(() => rm(project, { recursive: true, force: true }));

test("can be required", () => {
  const code = `
    const zh = require("zh_cn_zh_tw");
    console.log(zh.convertToTraditionalChinese("头发"));
  `;
  expect(run(process.execPath, ["-e", code])).toBe("頭髮\n");
});

test("can be imported, with named exports", () => {
  const code = `
    import {
      convertToSimplifiedChinese,
      convertToTraditionalChinese,
      detectChinese,
    } from "zh_cn_zh_tw";
    const text = convertToTraditionalChinese("头发");
    console.log(text, convertToSimplifiedChinese(text), detectChinese(text));
  `;
  expect(run(process.execPath, ["--input-type=module", "-e", code])).toBe(
    "頭髮 头发 zh-TW\n",
  );
});

test("installs the command and no other packages", () => {
  expect(run("npx", ["--no-install", "zh_cn_zh_tw", "头发"])).toBe("頭髮\n");
  const { dependencies } = JSON.parse(run("npm", ["ls", "--all", "--json"]));
  expect(Object.keys(dependencies)).toEqual(["zh_cn_zh_tw"]);
  expect(dependencies.zh_cn_zh_tw.dependencies).toBeUndefined();
});

test("sample.js runs in a copy of the repository", () => {
  expect(run(process.execPath, ["sample.js"], ".")).toBe(
    "梦\n夢\n發現乾淨的頭髮\nzh-CN\n",
  );
});
