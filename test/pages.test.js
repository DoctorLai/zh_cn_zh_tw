import { readdir, readFile } from "node:fs/promises";
import { describe, expect, test } from "vitest";
import packageJson from "../package.json";
import { renderPages, renderSitemap } from "../scripts/pages.mjs";
import { LANGUAGES, matchLanguage, pathOf } from "../site/languages.mjs";
import english from "../site/lang/en.json";

const { homepage } = packageJson;
const pages = await renderPages("2026-07-13 (054ffe1)");
const htmlOf = (path) => pages.find((page) => page.path === path).html;

test("every language in the menu has a file", async () => {
  const files = await readdir("site/lang");
  expect(files.sort()).toEqual(
    LANGUAGES.map(({ code }) => `${code}.json`).sort(),
  );
});

describe.each(LANGUAGES)("the page in $name", ({ code, dir = "ltr" }) => {
  const html = htmlOf(pathOf(code));

  test("has every message in its source", async () => {
    const { default: messages } = await import(`../site/lang/${code}.json`);
    expect(Object.keys(messages)).toEqual(Object.keys(english));
    for (const message of Object.values(messages)) {
      expect(message.trim()).not.toBe("");
      expect(html).toContain(message);
    }
    expect(html).toContain(`<html lang="${code}" dir="${dir}">`);
  });

  test("tells search engines its address and the other languages", () => {
    const url = homepage + pathOf(code);
    expect(html).toContain(`<link rel="canonical" href="${url}" />`);
    expect(html.match(/<link rel="alternate" hreflang="[^"]+"/g)).toHaveLength(
      LANGUAGES.length + 1,
    );
    expect(html).toContain(`hreflang="${code}" href="${url}" />`);
  });
});

test("the documentation and the privacy notice come from the Markdown files", () => {
  const docs = htmlOf("docs.html");
  expect(docs).toContain('<h2 id="limits">Limits</h2>');
  expect(docs).toContain('<a href="#your-own-words">Your own words</a>');
  expect(docs).toContain('href="privacy.html"');
  expect(docs).toContain("/blob/main/CONTRIBUTING.md");
  expect(docs).not.toContain("img.shields.io");
  expect(htmlOf("privacy.html")).toContain('<h1 id="privacy">Privacy</h1>');
});

test("every page shows the version", () => {
  for (const { html } of pages) {
    expect(html).toContain('<bdi id="version">2026-07-13 (054ffe1)</bdi>');
  }
});

test("previews load no third-party resources by default", () => {
  for (const { html } of pages) {
    expect(html).not.toMatch(/ src="(\w+:|\/\/)/);
    expect(html).not.toMatch(/<link rel="(stylesheet|icon)" href="\w+:/);
  }
});

test("the deployed converter and docs load Google tags, but the privacy notice does not", async () => {
  const adsenseClient = "ca-pub-0123456789012345";
  const deployed = await renderPages("", { analytics: true, adsenseClient });
  for (const { path, html } of deployed) {
    if (path === "privacy.html") {
      expect(html).not.toMatch(/ src="https:/);
      expect(html).toContain(
        'href="https://adssettings.google.com/partnerads"',
      );
      continue;
    }
    expect(html).toContain('async src="https://doctorlai.github.io/ga.js"');
    expect(html).toContain(
      `async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}" crossorigin="anonymous"`,
    );
  }
});

test("a malformed publisher ID fails the build", async () => {
  await expect(renderPages("", { adsenseClient: "invalid" })).rejects.toThrow(
    "ADSENSE_CLIENT_ID",
  );
});

test("the privacy notice lists every setting that the website stores", async () => {
  const privacy = await readFile("PRIVACY.md", "utf8");
  const sources = await Promise.all(
    ["app.js", "theme.js"].map((file) => readFile(`site/${file}`, "utf8")),
  );
  const stored = sources
    .join("")
    .matchAll(/save\("(\w+)"/g)
    .map(([, name]) => name);
  const listed = privacy
    .matchAll(/`zh_cn_zh_tw:(\w+)`/g)
    .map(([, name]) => name);
  expect([...listed].sort()).toEqual([...stored].sort());
});

test("links are yellow in dark mode", async () => {
  const styles = await readFile("site/styles.css", "utf8");
  const [, dark] = styles.match(/\[data-theme="dark"\] \{(.*?)\}/s);
  expect(dark).toContain("--link: #ffeb3b;");
  expect(styles).toMatch(/^a \{\s+color: var\(--link\);/m);
});

test("the sitemap has every page", () => {
  const sitemap = renderSitemap(pages);
  const urls = [...sitemap.matchAll(/<loc>(.*)<\/loc>/g)].map(([, url]) => url);
  expect(urls).toEqual(pages.map(({ path }) => homepage + path));
});

describe("matchLanguage", () => {
  test.each([
    [["fr-CA", "en"], "fr"],
    [["xx", "pt-BR"], "pt"],
    [["zh"], "zh-CN"],
    [["zh-SG"], "zh-CN"],
    [["zh-Hans-HK"], "zh-CN"],
    [["zh-TW"], "zh-TW"],
    [["zh-HK"], "zh-TW"],
    [["zh-Hant"], "zh-TW"],
    [["en-US@posix", "de"], "de"],
    [["xx"], "en"],
    [[], "en"],
  ])("picks for %j the language %s", (tags, expected) => {
    expect(matchLanguage(tags)).toBe(expected);
  });
});
