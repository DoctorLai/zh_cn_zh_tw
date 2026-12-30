# zh_cn_zh_tw

[![CI](https://github.com/DoctorLai/zh_cn_zh_tw/actions/workflows/ci.yaml/badge.svg?branch=main)](https://github.com/DoctorLai/zh_cn_zh_tw/actions/workflows/ci.yaml)
[![Deploy](https://github.com/DoctorLai/zh_cn_zh_tw/actions/workflows/deploy.yaml/badge.svg?branch=main)](https://github.com/DoctorLai/zh_cn_zh_tw/actions/workflows/deploy.yaml)
[![npm version](https://img.shields.io/npm/v/zh_cn_zh_tw?logo=npm)](https://www.npmjs.com/package/zh_cn_zh_tw)
[![npm downloads](https://img.shields.io/npm/dm/zh_cn_zh_tw)](https://www.npmjs.com/package/zh_cn_zh_tw)
[![Node.js version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FDoctorLai%2Fzh_cn_zh_tw%2Fmain%2Fpackage.json&query=%24.engines.node&label=node&logo=nodedotjs&color=5fa04e)](package.json)
[![License](https://img.shields.io/github/license/DoctorLai/zh_cn_zh_tw)](LICENSE)
[![Privacy policy](https://img.shields.io/badge/privacy-policy-blue)](PRIVACY.md)
[![Code style: Prettier](https://img.shields.io/badge/code_style-prettier-ff69b4?logo=prettier)](https://prettier.io)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)](CONTRIBUTING.md)

<details>
<summary>Repository activity and languages</summary>

[![Top language](https://img.shields.io/github/languages/top/DoctorLai/zh_cn_zh_tw)](https://github.com/DoctorLai/zh_cn_zh_tw)
[![JavaScript](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FDoctorLai%2Fzh_cn_zh_tw%2Fbadges%2Fjavascript.json)](https://github.com/DoctorLai/zh_cn_zh_tw/tree/badges)
[![Repo size](https://img.shields.io/github/repo-size/DoctorLai/zh_cn_zh_tw)](https://github.com/DoctorLai/zh_cn_zh_tw)
[![Last commit](https://img.shields.io/github/last-commit/DoctorLai/zh_cn_zh_tw)](https://github.com/DoctorLai/zh_cn_zh_tw/commits/main)
[![Commit activity](https://img.shields.io/github/commit-activity/y/DoctorLai/zh_cn_zh_tw)](https://github.com/DoctorLai/zh_cn_zh_tw/graphs/commit-activity)
[![Open issues](https://img.shields.io/github/issues/DoctorLai/zh_cn_zh_tw)](https://github.com/DoctorLai/zh_cn_zh_tw/issues)
[![Open pull requests](https://img.shields.io/github/issues-pr/DoctorLai/zh_cn_zh_tw)](https://github.com/DoctorLai/zh_cn_zh_tw/pulls)
[![Stars](https://img.shields.io/github/stars/DoctorLai/zh_cn_zh_tw)](https://github.com/DoctorLai/zh_cn_zh_tw)
[![Watchers](https://img.shields.io/github/watchers/DoctorLai/zh_cn_zh_tw)](https://github.com/DoctorLai/zh_cn_zh_tw)
[![Forks](https://img.shields.io/github/forks/DoctorLai/zh_cn_zh_tw)](https://github.com/DoctorLai/zh_cn_zh_tw/forks)

</details>

Converts between Simplified Chinese (zh-CN) and Traditional Chinese (zh-TW) in Node.js, the browser
or the terminal.

```js
const {
  convertToSimplifiedChinese,
  convertToTraditionalChinese,
} = require("zh_cn_zh_tw");

convertToTraditionalChinese("发现干净的头发"); // "發現乾淨的頭髮"
convertToSimplifiedChinese("發現乾淨的頭髮"); // "发现干净的头发"
```

[Try it in your browser](https://doctorlai.github.io/zh_cn_zh_tw/) |
[简体中文](https://doctorlai.github.io/zh_cn_zh_tw/zh-CN/) |
[繁體中文](https://doctorlai.github.io/zh_cn_zh_tw/zh-TW/) |
[Documentation](https://doctorlai.github.io/zh_cn_zh_tw/docs.html) |
[Ask DeepWiki](https://deepwiki.com/DoctorLai/zh_cn_zh_tw)

- Looks at words, not only at characters: 发 becomes 髮 in 头发 (hair), but 發 in 发现 (to discover).
- Covers 3,200 traditional character forms and over 1,700 word exceptions, using Taiwan conventions.
- Tells you whether a text is in Simplified or Traditional Chinese.
- Has no dependencies and works offline.
- Comes with TypeScript types and a command.

## Installation

```sh
npm install zh_cn_zh_tw
```

It needs Node.js 14 or later.

## Usage

Load the package with `require`, as above, or with `import`:

```js
import {
  convertToSimplifiedChinese,
  convertToTraditionalChinese,
  detectChinese,
} from "zh_cn_zh_tw";
```

### convertToTraditionalChinese(text, options)

Converts the Simplified Chinese characters in a text and keeps everything else. Many of them have
several traditional forms, and the words tell which one is right:

| Simplified       | Traditional      | Meaning                        |
| ---------------- | ---------------- | ------------------------------ |
| 头发, 发现       | 頭髮, 發現       | hair, to discover              |
| 皇后, 后来       | 皇后, 後來       | queen, later                   |
| 干净, 干部, 干涉 | 乾淨, 幹部, 干涉 | clean, official, to interfere  |
| 复杂, 恢复, 答复 | 複雜, 恢復, 答覆 | complicated, to restore, reply |

### convertToSimplifiedChinese(text, options)

Converts the Traditional Chinese characters in a text and keeps everything else. It also knows the
forms that are usual in Hong Kong.

```js
convertToSimplifiedChinese("臺灣的歷史"); // "台湾的历史"
convertToSimplifiedChinese("隨著這本著作"); // "随着这本著作"
```

### Your own words

Both functions accept the option `words`, an object with the words that you want to replace in your
own way. They come first, and the text around them is converted as usual.

```js
const words = { 软件: "軟體", 内存: "記憶體" };

convertToTraditionalChinese("软件和内存"); // "軟件和內存"
convertToTraditionalChinese("软件和内存", { words }); // "軟體和記憶體"
```

### detectChinese(text)

Returns `"zh-CN"` for Simplified Chinese and `"zh-TW"` for Traditional Chinese. It compares how many
characters would change in each direction and returns `null` on a tie, including when neither
conversion changes the text.

```js
detectChinese("头发"); // "zh-CN"
detectChinese("頭髮"); // "zh-TW"
detectChinese("头发頭髮"); // null
detectChinese("你好"); // null
```

### Command line

```console
$ npx zh_cn_zh_tw 发现干净的头发
發現乾淨的頭髮
$ npx zh_cn_zh_tw --to zh-cn 發現乾淨的頭髮
发现干净的头发
$ echo 台风过后 | npx zh_cn_zh_tw
颱風過後
```

Without text, it converts standard input, so `npx zh_cn_zh_tw < simplified.txt > traditional.txt`
converts a file. `npx zh_cn_zh_tw --help` lists all options.

### Browsers

The package uses nothing that is specific to Node.js, so bundlers such as Vite, webpack and esbuild
can include it in a web page. It adds about 34 KB after compression. It also works without a bundler:

```html
<script type="module">
  import { convertToTraditionalChinese } from "https://cdn.jsdelivr.net/npm/zh_cn_zh_tw/+esm";

  document.body.append(convertToTraditionalChinese("头发"));
</script>
```

## Limits

It converts characters, not vocabulary. Software is 软件 in mainland China and 軟體 in Taiwan, but you
get 軟件, unless you use the option [`words`](#your-own-words).

The list of words covers the common cases. In all others, a character gets its usual form, which can
be wrong. Now and then, a word also matches by accident where two other words meet. And some words have
two meanings: 不准 is 不准 (not allowed) or 不準 (not accurate).

```js
convertToTraditionalChinese("手表不准"); // "手錶不准"

const words = { 不准: "不準" };
convertToTraditionalChinese("手表不准", { words }); // "手錶不準"
```

If a common word comes out wrong, please [report it](https://github.com/DoctorLai/zh_cn_zh_tw/issues)
or [add it](CONTRIBUTING.md#changing-the-dictionaries).

If you need a large dictionary, the vocabulary of Taiwan or the characters of Hong Kong, then
[opencc-js](https://www.npmjs.com/package/opencc-js) is a better choice. For both directions, it adds
about 500 KB after compression.

## Development

Use the Node.js version in [`.nvmrc`](.nvmrc) for the development tools.

```sh
npm ci
npm run check
```

`npm run check` verifies formatting, runs ESLint and TypeScript, enforces 80% test coverage, builds
the website and runs a smoke test on your Node.js version. [CONTRIBUTING.md](CONTRIBUTING.md) lists the
other commands and explains how to change the dictionaries or add a translation.

## More

- [CHANGELOG.md](CHANGELOG.md): what changed in each version
- [SUPPORT.md](SUPPORT.md): where to ask questions, and how to support the project
- [SECURITY.md](SECURITY.md): how to report a vulnerability
- [PRIVACY.md](PRIVACY.md): how the website uses Google Analytics and AdSense, and how to opt out

By the same author:

- [Simplified and Traditional Chinese](https://github.com/DoctorLai/Simplified-and-Traditional-Chinese),
  a Chrome extension that converts web pages
- [chinese_pinyin](https://github.com/DoctorLai/chinese_pinyin), a package that converts Chinese text
  to Pinyin
- [Online converter](https://justyy.com/tools/chinese-converter/), in Chinese

## License

[MIT](LICENSE)
