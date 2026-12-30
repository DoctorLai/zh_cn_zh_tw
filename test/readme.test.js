import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import zh from "../index.js";

const readme = readFileSync("README.md", "utf8");
const codeBlocks = (language) =>
  [...readme.matchAll(/^```(\w+)\n(.*?)^```$/gms)]
    .filter(([, name]) => name === language)
    .map(([, , code]) => code);

// Every statement with a comment such as // "夢" must have that result.
const examples = codeBlocks("js").filter((code) => code.includes("); // "));

test.each(examples)("the results are correct in\n%s", (code) => {
  const results = [];
  const script = code.replace(
    /^((?:convert|detect).*); \/\/ (.*)$/gm,
    "results.push({ actual: $1, expected: $2 });",
  );
  expect(script).not.toContain("//");

  // The first example loads the package. The others build on it.
  const load = code.includes("require(")
    ? ""
    : `const { ${Object.keys(zh).join(", ")} } = require();`;
  new Function("require", "results", load + script)(() => zh, results);
  for (const { actual, expected } of results) {
    expect(actual).toBe(expected);
  }
});

test("the table of words is correct", () => {
  const rows = [...readme.matchAll(/^\| (\p{Script=Han}.*?) +\| (.*?) +\|/gmu)];
  expect(rows.length).toBeGreaterThan(0);
  for (const [, simplified, traditional] of rows) {
    expect(zh.convertToTraditionalChinese(simplified)).toBe(traditional);
  }
});

test("the output of the command is correct", () => {
  const [session] = codeBlocks("console");
  const steps = [...session.matchAll(/^\$ (.*)\n([^$]*)/gm)];
  expect(steps.length).toBeGreaterThan(0);

  for (const [, command, output] of steps) {
    const local = command.replace("npx zh_cn_zh_tw", "node bin/zh_cn_zh_tw.js");
    expect(execSync(local, { encoding: "utf8" })).toBe(output);
  }
});
