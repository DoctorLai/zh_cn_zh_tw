// Checked by "npm run typecheck". It is never executed.
import {
  convertToSimplifiedChinese,
  convertToTraditionalChinese,
  detectChinese,
  type Options,
} from "../index";
import zh = require("../index");

const options: Options = { words: { 软件: "軟體" } };
const traditional: string = convertToTraditionalChinese("软件", options);
const simplified: string = convertToSimplifiedChinese(traditional);
const language: "zh-CN" | "zh-TW" | null = detectChinese(simplified);

export const results = [language, zh.detectChinese(traditional)];

// Array.map passes an index as the second argument, not conversion options.
["头发"].map(convertToTraditionalChinese);
["頭髮"].map(convertToSimplifiedChinese);

// @ts-expect-error The text is required.
convertToTraditionalChinese();
// @ts-expect-error Numbers are not text.
convertToSimplifiedChinese(1);
// @ts-expect-error An index is not a valid options argument in a direct call.
convertToTraditionalChinese("头发", 1);
// @ts-expect-error Unknown option.
convertToTraditionalChinese("软件", { word: {} });
// @ts-expect-error The result can be null.
detectChinese("软件").length;
