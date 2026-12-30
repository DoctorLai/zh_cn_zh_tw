import { spawn } from "node:child_process";
import { once } from "node:events";
import { Readable, Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import cli from "../lib/cli.js";
import packageJson from "../package.json";

async function run(args, input = [], stdout = collect()) {
  const stdin = Array.isArray(input) ? Readable.from(input) : input;
  const stderr = collect();

  const exitCode = await cli.run(args, { stdin, stdout, stderr });
  return { exitCode, stdout: stdout.text, stderr: stderr.text };
}

function collect() {
  return {
    text: "",
    write(text) {
      this.text += text;
      return true;
    },
  };
}

describe("arguments", () => {
  test.each([
    [["头发", "历史"], "頭髮 歷史\n"],
    [["--to", "zh-cn", "頭髮"], "头发\n"],
    [["-t", "zh-CN", "頭髮"], "头发\n"],
    [["--to=zh-tw", "头发"], "頭髮\n"],
    [["--", "-t", "头发"], "-t 頭髮\n"],
  ])("%j prints %j", async (args, stdout) => {
    expect(await run(args)).toEqual({ exitCode: 0, stdout, stderr: "" });
  });

  test.each([
    [["--loud", "头发"], "Unknown option --loud"],
    [["头发", "--to"], "--to needs a value"],
    [["--to", "en", "头发"], "Unknown language en, expected zh-tw or zh-cn"],
  ])("%j is an error", async (args, message) => {
    const { exitCode, stdout, stderr } = await run(args);
    expect(exitCode).toBe(1);
    expect(stdout).toBe("");
    expect(stderr).toContain(message);
  });
});

describe("standard input", () => {
  test("keeps its line endings", async () => {
    const { stdout } = await run([], ["头发\r\n\n历史\n台风"]);
    expect(stdout).toBe("頭髮\r\n\n歷史\n颱風");
    expect((await run([])).stdout).toBe("");
  });

  test("may be split anywhere, even in the middle of a character", async () => {
    const bytes = Buffer.from("头发\n台风");
    const chunks = [...bytes].map((byte) => Buffer.of(byte));
    expect((await run([], chunks)).stdout).toBe("頭髮\n颱風");
  });

  test("waits for a slow reader", async () => {
    const waiting = [];
    const slow = new Writable({
      highWaterMark: 1,
      write(chunk, encoding, done) {
        waiting.push(slow.writableLength / chunk.length);
        setTimeout(done);
      },
    });
    await run([], ["头发\n", "历史\n", "台风"], slow);
    expect(waiting).toEqual([1, 1, 1]);
  });
});

test("reports output that cannot be written", async () => {
  const full = {
    write() {
      throw new Error("no space left on device");
    },
  };
  const { exitCode, stderr } = await run([], ["头发"], full);
  expect(exitCode).toBe(1);
  expect(stderr).toBe("zh_cn_zh_tw: no space left on device\n");
});

test("prints the version and the help", async () => {
  expect((await run(["--version"])).stdout).toBe(`${packageJson.version}\n`);
  expect((await run(["-h"])).stdout).toMatch(/^Usage: zh_cn_zh_tw/);
  // Without text in a terminal, there is nothing to convert.
  expect((await run([], { isTTY: true })).stdout).toMatch(/^Usage/);
});

test("stops quietly when its output is closed", async () => {
  const child = spawn(process.execPath, [
    fileURLToPath(new URL("../bin/zh_cn_zh_tw.js", import.meta.url)),
  ]);
  let stderr = "";
  child.stderr.on("data", (chunk) => (stderr += chunk));
  // The command can exit before it has read everything.
  child.stdin.on("error", () => {});
  child.stdin.end("头发\n".repeat(200_000));

  await once(child.stdout, "data");
  child.stdout.destroy();
  const [exitCode] = await once(child, "close");

  expect({ exitCode, stderr }).toEqual({ exitCode: 0, stderr: "" });
});
