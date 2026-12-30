"use strict";

const { once } = require("events");
const {
  convertToSimplifiedChinese,
  convertToTraditionalChinese,
} = require("../index");
const { version } = require("../package.json");

const HELP = `Usage: zh_cn_zh_tw [options] [text...]

Converts Simplified Chinese to Traditional Chinese, or the other way around. Without text, converts
standard input.

Options:
  -t, --to <language>  zh-tw for Traditional Chinese (default) or zh-cn for Simplified Chinese
  -h, --help           print this help
  -v, --version        print the version
`;

const CONVERTERS = new Map([
  ["zh-tw", convertToTraditionalChinese],
  ["zh-cn", convertToSimplifiedChinese],
]);

class UsageError extends Error {}

/**
 * Runs the command line tool and resolves to its exit code.
 */
async function run(argv, { stdin, stdout, stderr }) {
  try {
    const { options, words } = parseArguments(argv);
    const convert = CONVERTERS.get(options.to.toLowerCase());

    if (convert === undefined) {
      const known = [...CONVERTERS.keys()].join(" or ");
      throw new UsageError(`Unknown language ${options.to}, expected ${known}`);
    }

    if (options.version) {
      stdout.write(`${version}\n`);
    } else if (options.help || (words.length === 0 && stdin.isTTY)) {
      stdout.write(HELP);
    } else if (words.length > 0) {
      stdout.write(`${convert(words.join(" "))}\n`);
    } else {
      await convertStream(stdin, stdout, convert);
    }
    return 0;
  } catch (error) {
    const hint =
      error instanceof UsageError ? "Try 'zh_cn_zh_tw --help'.\n" : "";
    stderr.write(`zh_cn_zh_tw: ${error.message}\n${hint}`);
    return 1;
  }
}

// Converts whole lines, because a chunk can end in the middle of a word.
async function convertStream(input, output, convert) {
  let rest = "";

  input.setEncoding("utf8");
  for await (const chunk of input) {
    const end = chunk.lastIndexOf("\n") + 1;
    if (end > 0) {
      const isWritten = output.write(convert(rest + chunk.slice(0, end)));
      rest = "";
      // A slow reader would otherwise fill the memory.
      if (!isWritten) {
        await once(output, "drain");
      }
    }
    rest += chunk.slice(end);
  }
  output.write(convert(rest));
}

// Written by hand because util.parseArgs is missing from the oldest supported Node.js versions.
function parseArguments(argv) {
  const options = { to: "zh-tw" };
  const words = [];
  const rest = [...argv];

  while (rest.length > 0) {
    const argument = rest.shift();

    if (argument === "--") {
      words.push(...rest.splice(0));
    } else if (argument === "-t" || argument === "--to") {
      if (rest.length === 0) {
        throw new UsageError(`${argument} needs a value`);
      }
      options.to = rest.shift();
    } else if (argument.startsWith("--to=")) {
      options.to = argument.slice("--to=".length);
    } else if (argument === "-h" || argument === "--help") {
      options.help = true;
    } else if (argument === "-v" || argument === "--version") {
      options.version = true;
    } else if (/^-./.test(argument)) {
      throw new UsageError(`Unknown option ${argument}`);
    } else {
      words.push(argument);
    }
  }

  return { options, words };
}

module.exports = { run };
