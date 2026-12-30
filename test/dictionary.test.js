import { describe, expect, test } from "vitest";
import characters from "../data/characters.js";
import commonWords from "../data/common-words.js";
import words from "../data/words.js";
import zh from "../index.js";
import version107 from "./fixtures/characters-1.0.7.json";

const { convertToSimplifiedChinese, convertToTraditionalChinese } = zh;

const common = commonWords.trim().split(/\s+/);

function convertCharacters(word) {
  return Array.from(word, (character) =>
    (characters[character] ?? character).slice(0, 1),
  ).join("");
}

describe("every word", () => {
  const entries = [
    ...Object.entries(words),
    ...common.map((word) => [word, convertCharacters(word)]),
  ].map(([simplified, forms]) => ({ simplified, forms: forms.split(" ") }));

  test("becomes its usual form, and all its forms become the word", () => {
    const wrong = entries.filter(
      ({ simplified, forms }) =>
        convertToTraditionalChinese(simplified) !== forms[0] ||
        forms.some((form) => convertToSimplifiedChinese(form) !== simplified),
    );
    expect(wrong).toEqual([]);
  });

  test("stays the same if it is already converted", () => {
    const wrong = entries.filter(
      ({ simplified, forms }) =>
        convertToSimplifiedChinese(simplified) !== simplified ||
        forms.some((form) => convertToTraditionalChinese(form) !== form),
    );
    expect(wrong).toEqual([]);
  });

  test("has several characters, and as many in both scripts", () => {
    const wrong = entries.filter(
      ({ simplified, forms }) =>
        simplified.length < 2 ||
        forms.some((form) => form.length !== simplified.length),
    );
    expect(wrong).toEqual([]);
  });
});

test("no word is in the lists twice", () => {
  const all = [...Object.keys(words), ...common];
  expect(all.filter((word, i) => all.indexOf(word) !== i)).toEqual([]);
});

test("every character has single, different forms", () => {
  const wrong = Object.entries(characters).filter(([simplified, value]) => {
    const forms = value.split(" ");
    return (
      [simplified, ...forms].some((character) => character.length !== 1) ||
      new Set(forms).size !== forms.length
    );
  });
  expect(wrong).toEqual([]);
});

// These forms belong to a rare character as well, so the order of the file matters.
test.each([
  "託托",
  "諮咨",
  "鍾钟",
  "鉅巨",
  "逕径",
  "瀋沈",
  "餘余",
  "麼么",
  "線线",
])("%s: the common character wins", ([form, common]) => {
  expect(convertToSimplifiedChinese(form)).toBe(common);
});

// Every item has a character, its form in version 1.0.7 and its form now. A change to the
// dictionaries that is not listed here is a mistake.
describe("the characters of version 1.0.7 only changed where they were wrong", () => {
  const { simplified, traditional } = version107;

  test.each([
    {
      name: "to Traditional Chinese",
      from: simplified,
      to: traditional,
      convert: convertToTraditionalChinese,
      corrections: `
        勋勛勳 启啓啟 咴噅咴 响嚮響 垧坰垧 埯垵埯 奸姦奸 嵛崳嵛 雕彫雕 复複復 凄悽淒 叠曡疊
        桊棬桊 槔橰槔 苘檾苘 凼氹凼 冱沍冱 冲沖衝 凌淩凌 愍湣愍 漓灕漓 滟灧灩 煅煆煅 焰燄焰
        耀燿耀 床牀床 呆獃呆 珉瑉珉 症癥症 御禦御 谷穀谷 筱篠筱 蓑簑蓑 藤籐藤 模糢模 饥饑飢
        鉴鑒鑑 绦縧絛 襁繈襁 翱翺翱 肷膁肷 癯臒癯 皋臯皋 艳艷豔 艹艸艹 莜蓧莜 芸蕓芸 姜薑姜
        闲閑閒 蔑衊蔑 幞襆幞 注註注 狸貍狸 鼗鞀鼗 赍賫齎 蜷踡蜷 郄郤郄 狍麅狍 丬爿丬 纟糸糹
        鞴韝鞴 鸴鴬鷽 村邨村 䴘鷈鷉 䴙鷿鸊 扦扡扦 扎紮扎 藁槁藁 沓遝沓`,
    },
    {
      name: "to Simplified Chinese",
      from: traditional,
      to: simplified,
      convert: convertToSimplifiedChinese,
      corrections: `
        噅咴噅 嚮响向 坰垧坰 垵埯垵 棬桊棬 氹凼氹 湣愍湣 瀋渖沈 煆煅煆 艸艹艸 蓧莜蓧 郤郄郤
        爿丬爿 糸纟糸 韝鞴鞲 鴬鸴莺 飈飚飙 鉅钜巨 壠垅垄 逕迳径 鍾锺钟 扡扦扡 諮谘咨 槁藁槁
        託讬托 鉋铇刨`,
    },
  ])("$name", ({ from, to, convert, corrections }) => {
    // Version 1.0.7 used the first of several entries.
    const changes = [...new Set(from)]
      .map((character) => [
        character,
        to[from.indexOf(character)],
        convert(character),
      ])
      .filter(([, before, now]) => before !== now)
      .map((items) => items.join(""));
    expect(changes).toEqual(corrections.trim().split(/\s+/));
  });
});
