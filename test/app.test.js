// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { renderPages } from "../scripts/pages.mjs";
import { startApp } from "../site/app.js";
import { initTheme } from "../site/theme.js";

const pages = await renderPages("");

const find = (id) => document.getElementById(id);
const output = () => find("output").value;

function change(select, value) {
  select.value = value;
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

function type(text) {
  find("input").value = text;
  find("input").dispatchEvent(new Event("input", { bubbles: true }));
}

function openPage(path = "") {
  const { html } = pages.find((page) => page.path === path);
  document.documentElement.lang = html.match(/<html lang="([^"]+)"/)[1];
  // The tests start the app themselves, so they leave out its script.
  document.body.innerHTML = html.match(/<body>(.*)<script/s)[1];
  initTheme();
  startApp();
}

beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, "", "/");
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.spyOn(navigator, "languages", "get").mockReturnValue(["en-GB"]);
  vi.spyOn(location, "assign").mockImplementation(() => {});
  vi.spyOn(location, "replace").mockImplementation(() => {});
  openPage();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("converter", () => {
  test.each([
    ["头发", "頭髮", "zh-TW", "Traditional", "convertToTraditionalChinese"],
    ["頭髮", "头发", "zh-CN", "Simplified", "convertToSimplifiedChinese"],
    ["你好", "你好", "zh-TW", "Traditional", "convertToTraditionalChinese"],
  ])("finds the direction for %s", (text, converted, lang, label, name) => {
    type(text);
    expect(output()).toBe(converted);
    expect(find("output").lang).toBe(lang);
    expect(find("output-label").textContent).toBe(`${label} Chinese`);
    expect(document.querySelector("pre + pre").textContent).toBe(
      `const { ${name} } = require("zh_cn_zh_tw");\n\n${name}(text);`,
    );
  });

  test("keeps the direction that the visitor chooses", () => {
    type("头发和頭髮");
    change(find("target"), "zh-CN");
    expect(output()).toBe("头发和头发");
    change(find("target"), "zh-TW");
    expect(output()).toBe("頭髮和頭髮");
  });

  test("converts the text that the browser brings back", () => {
    find("input").value = "头发";
    window.dispatchEvent(new Event("pageshow"));
    expect(output()).toBe("頭髮");
  });

  test("clears the text and brings back an example that changes", () => {
    find("clear").click();
    expect([find("input").value, output()]).toEqual(["", ""]);

    for (const target of ["auto", "zh-CN", "zh-TW"]) {
      change(find("target"), target);
      find("example").click();
      expect(output()).not.toBe(find("input").value);
    }
  });

  test("remembers settings under prefixed keys, but never the text", () => {
    type("秘密");
    change(find("target"), "zh-CN");
    find("theme").click();
    change(find("language"), "fr");

    expect({ ...localStorage }).toEqual({
      "zh_cn_zh_tw:target": "zh-CN",
      "zh_cn_zh_tw:theme": "dark",
      "zh_cn_zh_tw:language": "fr",
    });

    openPage();
    expect(find("target").value).toBe("zh-CN");
    expect(find("output").lang).toBe("zh-CN");
  });

  test("ignores saved settings that do not exist", () => {
    localStorage.setItem("zh_cn_zh_tw:target", "toString");
    localStorage.setItem("zh_cn_zh_tw:language", "xx");
    localStorage.setItem("zh_cn_zh_tw:theme", "pink");
    openPage();
    expect(find("target").value).toBe("auto");
    expect(find("language").value).toBe("en");
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  test("works when the browser blocks storage", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    openPage();
    change(find("target"), "zh-CN");
    type("頭髮");
    expect(output()).toBe("头发");
  });
});

describe("theme", () => {
  test("follows the system until the visitor chooses", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    openPage();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(find("theme").getAttribute("aria-pressed")).toBe("true");

    find("theme").click();
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(find("theme").getAttribute("aria-pressed")).toBe("false");

    openPage();
    expect(document.documentElement.dataset.theme).toBe("light");
  });
});

describe("copy", () => {
  test("copies the result and says so for a moment", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue();
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    type("头发");
    find("copy").click();
    await vi.advanceTimersByTimeAsync(0);
    expect(writeText).toHaveBeenCalledWith("頭髮");
    expect(find("status").textContent).toBe("Copied");
    await vi.advanceTimersByTimeAsync(2000);
    expect(find("status").textContent).toBe("");
  });

  test("selects the result when the browser denies access", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const select = vi.spyOn(find("output"), "select");
    find("copy").click();
    await vi.waitFor(() => expect(select).toHaveBeenCalled());
    expect(find("status").textContent).toBe("");
  });
});

describe("language", () => {
  test("sends visitors of the start page on to their own language", () => {
    expect(location.replace).not.toHaveBeenCalled();
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["zh-HK"]);
    openPage();
    expect(location.replace).toHaveBeenLastCalledWith("zh-TW/");

    localStorage.setItem("zh_cn_zh_tw:language", "fr");
    openPage();
    expect(location.replace).toHaveBeenLastCalledWith("fr/");
  });

  test("lets visitors stay on a page that they opened or chose", () => {
    openPage("fr/");
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["zh-HK"]);
    localStorage.setItem("zh_cn_zh_tw:language", "en");
    openPage();
    // The address is enough if the browser blocks storage.
    localStorage.clear();
    history.replaceState(null, "", "?lang=en");
    openPage();
    expect(location.replace).not.toHaveBeenCalled();
  });

  test("remembers a choice and opens its page", () => {
    change(find("language"), "fr");
    expect(location.assign).toHaveBeenLastCalledWith("./fr/");
    expect(localStorage.getItem("zh_cn_zh_tw:language")).toBe("fr");

    openPage("fr/");
    change(find("language"), "ar");
    expect(location.assign).toHaveBeenLastCalledWith("../ar/");
    expect(find("language").value).toBe("fr");

    change(find("language"), "en");
    expect(location.assign).toHaveBeenLastCalledWith("../?lang=en");
  });
});
