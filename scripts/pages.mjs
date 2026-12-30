// Renders the pages of the website. Every language gets a page of its own, so that search engines
// find the translated text. The documentation and the privacy notice are made from the Markdown
// files, so that there is only one version of them.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Marked } from "marked";
import { getHeadingList, gfmHeadingId } from "marked-gfm-heading-id";
import { LANGUAGES, pathOf } from "../site/languages.mjs";

const read = (path) => readFile(join(import.meta.dirname, "..", path), "utf8");

const { homepage, keywords } = JSON.parse(await read("package.json"));
const REPOSITORY = "https://github.com/DoctorLai/zh_cn_zh_tw/blob/main/";

const DOCUMENTS = {
  "README.md": {
    path: "docs.html",
    hasContents: true,
    title: "Documentation of zh_cn_zh_tw",
    description:
      "How to convert between Simplified and Traditional Chinese in Node.js, the browser or the terminal with zh_cn_zh_tw: installation, examples and all options.",
  },
  "PRIVACY.md": {
    path: "privacy.html",
    title: "Privacy notice of zh_cn_zh_tw",
    description: "What the zh_cn_zh_tw package and its website do with data.",
  },
};

/**
 * Returns the path and the HTML of every page.
 */
export async function renderPages(version, services = {}) {
  const layout = await read("site/layout.html");
  const converter = await read("site/converter.html");
  const googleTags = renderGoogleTags(services);
  const pages = [];

  function addPage(path, messages, values) {
    const page = {
      ...messages,
      root: path.includes("/") ? "../" : "./",
      url: homepage + path,
      keywords: escapeHtml(keywords.join(", ")),
      revision: version,
      googleTags: path === DOCUMENTS["PRIVACY.md"].path ? "" : googleTags,
      ...values,
    };
    const body = values.body ?? fill(converter, page);
    pages.push({ path, html: fill(layout, { ...page, body }) });
  }

  for (const { code, dir = "ltr" } of LANGUAGES) {
    const messages = await readMessages(code);
    addPage(pathOf(code), messages, {
      lang: code,
      dir,
      description: `${messages.tagline} ${messages.privacy}`,
      alternates: renderAlternates(),
      languageOptions: renderLanguageOptions(code),
    });
  }

  const english = await readMessages("en");
  for (const [source, document] of Object.entries(DOCUMENTS)) {
    const { path, title, description, hasContents } = document;
    const content = renderMarkdown(await read(source), hasContents);
    addPage(path, english, {
      lang: "en",
      dir: "ltr",
      title,
      description,
      alternates: "",
      body: `<nav><a href="./">${english.title}</a></nav>\n    <main>${content}</main>`,
    });
  }

  return pages;
}

function renderGoogleTags({ analytics, adsenseClient }) {
  const tags = [];
  if (analytics) {
    tags.push(
      '<script async src="https://doctorlai.github.io/ga.js"></script>',
    );
  }
  if (adsenseClient) {
    if (!/^ca-pub-\d{16}$/.test(adsenseClient)) {
      throw new Error(
        "ADSENSE_CLIENT_ID must be ca-pub- followed by 16 digits",
      );
    }
    tags.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}" crossorigin="anonymous"></script>`,
    );
  }
  return tags.join("\n    ");
}

export function renderSitemap(pages) {
  const urls = pages.map(
    ({ path }) => `  <url><loc>${homepage}${path}</loc></url>\n`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("")}</urlset>
`;
}

// Tells search engines about the same page in the other languages.
function renderAlternates() {
  const alternates = LANGUAGES.map(({ code }) => [code, code]);
  alternates.push(["x-default", "en"]);
  return alternates
    .map(
      ([hreflang, code]) =>
        `<link rel="alternate" hreflang="${hreflang}" href="${homepage}${pathOf(code)}" />`,
    )
    .join("\n    ");
}

function renderLanguageOptions(current) {
  return LANGUAGES.map(({ code, name }) => {
    const selected = code === current ? " selected" : "";
    return `<option value="${code}" lang="${code}"${selected}>${name}</option>`;
  }).join("\n        ");
}

function renderMarkdown(text, hasContents) {
  const markdown = new Marked(gfmHeadingId(), {
    // Links between files lead to the page made from the file, or to the file on GitHub.
    walkTokens(token) {
      if (token.type === "link" && !/^(\w+:|#)/.test(token.href)) {
        token.href =
          DOCUMENTS[token.href]?.path ?? `${REPOSITORY}${token.href}`;
      }
    },
  });
  // The badges at the top of the README are for GitHub.
  const html = markdown.parse(text.replace(/\[!\[[\s\S]*?<\/details>/, ""));
  if (!hasContents) {
    return html;
  }

  const contents = getHeadingList()
    .filter(({ level }) => level === 2 || level === 3)
    .map(
      ({ id, level, text }) =>
        `<li class="level-${level}"><a href="#${id}">${text}</a></li>\n`,
    )
    .join("");
  return html.replace("<h2", `<ul class="contents">\n${contents}</ul>\n<h2`);
}

async function readMessages(code) {
  const messages = JSON.parse(await read(`site/lang/${code}.json`));
  return Object.fromEntries(
    Object.entries(messages).map(([key, text]) => [key, escapeHtml(text)]),
  );
}

function escapeHtml(text) {
  return text.replace(
    /[&<>"]/g,
    (character) => `&#${character.charCodeAt(0)};`,
  );
}

function fill(template, values) {
  return template.replace(/{{(\w+)}}/g, (placeholder, name) => {
    if (values[name] === undefined) {
      throw new Error(`The website has no text for ${placeholder}`);
    }
    return values[name];
  });
}
