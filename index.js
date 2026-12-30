"use strict";

const { convert, convertAroundWords } = require("./lib/convert");
const { toSimplified, toTraditional } = require("./lib/dictionary");

/**
 * Converts the Traditional Chinese characters in a text to Simplified Chinese.
 */
function convertToSimplifiedChinese(text, options) {
  return convertWithOptions(text, toSimplified, options);
}

/**
 * Converts the Simplified Chinese characters in a text to Traditional Chinese, as in Taiwan.
 */
function convertToTraditionalChinese(text, options) {
  return convertWithOptions(text, toTraditional, options);
}

/**
 * Tells whether a text is in Simplified or Traditional Chinese.
 */
function detectChinese(text) {
  const simplified = countChanges(text, convertToTraditionalChinese(text));
  const traditional = countChanges(text, convertToSimplifiedChinese(text));

  if (simplified === traditional) {
    return null;
  }
  return simplified > traditional ? "zh-CN" : "zh-TW";
}

function convertWithOptions(text, dictionary, options) {
  const { words } = options || {};
  return words
    ? convertAroundWords(text, dictionary, words)
    : convert(text, dictionary);
}

// Every word in the dictionaries has the same length in both scripts.
function countChanges(text, converted) {
  let changes = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== converted[i]) {
      changes += 1;
    }
  }
  return changes;
}

module.exports = {
  convertToSimplifiedChinese,
  convertToTraditionalChinese,
  detectChinese,
};
