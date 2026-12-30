import { describe, expect, test } from "vitest";
import zh from "../index.js";

const {
  convertToSimplifiedChinese,
  convertToTraditionalChinese,
  detectChinese,
} = zh;

describe("convertToTraditionalChinese", () => {
  test.each([
    ["梦", "夢"],
    ["夢", "夢"],
    // Characters that were wrong or missing in version 1.0.7
    ["影响历史", "影響歷史"],
    ["注意模型", "注意模型"],
    ["农村的凌晨", "農村的凌晨"],
    ["里面的关系", "裡面的關係"],
    // The words around a character decide.
    ["头发、发现", "頭髮、發現"],
    ["皇后、后来", "皇后、後來"],
    ["干净、干部、干涉", "乾淨、幹部、干涉"],
    ["复杂、恢复、答复", "複雜、恢復、答覆"],
    ["联系、关系、系统", "聯繫、關係、系統"],
    ["一只猫、只有", "一隻貓、只有"],
    ["日历、历史", "日曆、歷史"],
    ["冲洗、冲突", "沖洗、衝突"],
    ["台风、台湾", "颱風、台灣"],
    // Characters that belong to the word next to them
    ["从头发现", "從頭發現"],
    ["校长发言", "校長發言"],
    ["头发生长、发生", "頭髮生長、發生"],
    ["太后悔了", "太後悔了"],
    ["相关系统", "相關系統"],
    ["中国历史", "中國歷史"],
    ["考试制度、控制作用", "考試制度、控制作用"],
    ["制作者", "製作者"],
    ["恢复合作", "恢復合作"],
    ["这只是歌手表演", "這只是歌手表演"],
    ["本文采用", "本文採用"],
    ["下游客户", "下游客戶"],
    ["整合并优化", "整合並優化"],
    ["十分钟离开", "十分鐘離開"],
    ["宿舍生活", "宿舍生活"],
    ["西周末期、周末期间", "西周末期、週末期間"],
    ["体系指导", "體系指導"],
  ])("converts %s to %s", (text, expected) => {
    expect(convertToTraditionalChinese(text)).toBe(expected);
  });
});

describe("convertToSimplifiedChinese", () => {
  test.each([
    ["夢", "梦"],
    ["梦", "梦"],
    ["臺灣歷史、裡面", "台湾历史、里面"],
    ["嚮往瀋陽", "向往沈阳"],
    ["委託諮詢", "委托咨询"],
    // Forms from Hong Kong and older texts
    ["衆人爲羣峯喝采", "众人为群峰喝采"],
    // Characters that stay in some words
    ["隨著著名的著作", "随着著名的著作"],
    ["隨著名單", "随着名单"],
    ["乾隆的乾淨頭髮", "乾隆的干净头发"],
    ["藉口、慰藉", "借口、慰藉"],
    ["反覆覆蓋", "反复覆盖"],
    // Several ways to write a word in Taiwan
    ["計畫和計劃", "计划和计划"],
    ["設計畫面、沈默、英哩", "设计画面、沉默、英里"],
  ])("converts %s to %s", (text, expected) => {
    expect(convertToSimplifiedChinese(text)).toBe(expected);
  });
});

describe.each([
  ["convertToTraditionalChinese", convertToTraditionalChinese, "头发", "頭髮"],
  ["convertToSimplifiedChinese", convertToSimplifiedChinese, "頭髮", "头发"],
])("%s", (_, convert, word, expected) => {
  test("keeps everything else", () => {
    const text = " Hello, 123!\r\n\t“你好”😀𠀀 ";
    expect(convert(text)).toBe(text);
    expect(convert(`${text}${word}${text}`)).toBe(`${text}${expected}${text}`);
    expect(convert("")).toBe("");
  });

  test("ignores extra arguments from callbacks", () => {
    expect([word, word].map(convert)).toEqual([expected, expected]);
    expect(`a${word}b`.replace(/\p{Script=Han}+/u, convert)).toBe(
      `a${expected}b`,
    );
    expect(convert(word, null)).toBe(expected);
  });

  test.each([[undefined], [null], [Buffer.from(word)], [[word]]])(
    "rejects %j",
    (text) => {
      expect(() => convert(text)).toThrow(TypeError);
    },
  );
});

describe("words", () => {
  test("replace the dictionary, also inside of other words", () => {
    const words = { 软件: "軟體", 干: "乾" };
    expect(convertToTraditionalChinese("软件干部的头发", { words })).toBe(
      "軟體乾部的頭髮",
    );
    expect(
      convertToSimplifiedChinese("軟體", { words: { 軟體: "软件" } }),
    ).toBe("软件");
  });

  test("prefer the longest word", () => {
    const words = { 计: "short", 计算机: "long", 计算: "middle" };
    expect(convertToTraditionalChinese("计算机计算计", { words })).toBe(
      "longmiddleshort",
    );
  });

  test("may have any characters and any length", () => {
    const words = { "C++ (语言)": "C++", "": "never", "[": "" };
    expect(convertToTraditionalChinese("[C++ (语言)头发", { words })).toBe(
      "C++頭髮",
    );
    expect(convertToTraditionalChinese("头发", { words: {} })).toBe("頭髮");
  });

  test("may be many", () => {
    const words = Object.fromEntries(
      Array.from({ length: 10_000 }, (_, i) => [`word ${i};`, `(${i})`]),
    );
    const text = "头发 word 9999; ".repeat(2000);
    expect(convertToTraditionalChinese(text, { words })).toBe(
      "頭髮 (9999) ".repeat(2000),
    );
  });
});

describe("detectChinese", () => {
  test.each([
    ["头发", "zh-CN"],
    ["頭髮", "zh-TW"],
    ["头发 and 頭", "zh-CN"],
    ["你好", null],
    ["皇后的著作", null],
    ["Hello", null],
    ["", null],
  ])("tells that %j is %j", (text, expected) => {
    expect(detectChinese(text)).toBe(expected);
  });
});
