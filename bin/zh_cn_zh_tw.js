#!/usr/bin/env node
"use strict";

const { run } = require("../lib/cli");

process.stdout.on("error", (error) => {
  // Stop quietly when the reader is gone, as in "zh_cn_zh_tw < book.txt | head".
  if (error.code === "EPIPE") {
    process.exit();
  }
  console.error(`zh_cn_zh_tw: ${error.message}`);
  process.exit(1);
});

run(process.argv.slice(2), process).then((exitCode) => {
  process.exitCode = exitCode;
});
