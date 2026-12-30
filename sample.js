"use strict";

// In your own project, use require("zh_cn_zh_tw") instead.
const {
  convertToSimplifiedChinese,
  convertToTraditionalChinese,
  detectChinese,
} = require("./index");

console.log(convertToSimplifiedChinese("夢")); // 梦
console.log(convertToTraditionalChinese("梦")); // 夢
console.log(convertToTraditionalChinese("发现干净的头发")); // 發現乾淨的頭髮
console.log(detectChinese("头发")); // zh-CN
