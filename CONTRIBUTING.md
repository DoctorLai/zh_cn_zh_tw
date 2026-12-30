# Contributing

Bug reports, ideas and pull requests are welcome. For a larger change, please open an issue first, so
that we can agree on the direction before you spend time on it. Everyone who takes part follows the
[code of conduct](CODE_OF_CONDUCT.md).

## Getting started

Use `nvm use` to select the version of Node.js in [`.nvmrc`](.nvmrc). The development tools support
Node.js 22 (22.13 or later), 24 and 26. The package itself still runs on Node.js 14 and later.

```sh
git clone https://github.com/DoctorLai/zh_cn_zh_tw.git
cd zh_cn_zh_tw
npm ci
npm run check
```

## Commands

| Command              | Effect                                                                     |
| -------------------- | -------------------------------------------------------------------------- |
| `npm run check`      | Runs all the checks below, like CI. Run it before you open a pull request. |
| `npm run ci`         | Installs the exact dependencies of the lockfile, then runs `check`.        |
| `npm test`           | Runs the tests.                                                            |
| `npm run test:watch` | Runs the tests again after every change.                                   |
| `npm run coverage`   | Runs the tests and fails if they cover less than 80% of the code.          |
| `npm run format`     | Formats all files with Prettier. `format:check` only checks them.          |
| `npm run lint`       | Looks for mistakes with ESLint. `lint:fix` also fixes some of them.        |
| `npm run typecheck`  | Checks the TypeScript types.                                               |
| `npm run build`      | Builds the website into `_site/`.                                          |
| `npm run dev`        | Builds the website and serves it on your computer.                         |
| `npm run smoke`      | Tries the package without any test tools, for old Node.js versions.        |

## Where things are

| Path                                      | Content                                                         |
| ----------------------------------------- | --------------------------------------------------------------- |
| [`index.js`](index.js)                    | The functions, with their types in [`index.d.ts`](index.d.ts)   |
| [`lib/`](lib)                             | The conversion and the command                                  |
| [`data/`](data)                           | The dictionaries: characters and words                          |
| [`site/`](site)                           | The website, with its translations in [`site/lang/`](site/lang) |
| [`scripts/`](scripts)                     | The build of the website and helpers for CI                     |
| [`test/`](test)                           | The tests, including one that runs the examples in the README   |
| [`.github/workflows/`](.github/workflows) | CI, and the deployment of the website                           |

## Rules for changes

- The package has no dependencies, and it works in browsers. Please keep it that way.
- The code in `index.js`, `lib/`, `data/` and `bin/` runs on Node.js 14 and later. ESLint rejects
  newer syntax, and CI tries the package on the old versions.

## Changing the dictionaries

[`data/characters.js`](data/characters.js) has every simplified character with its traditional forms:

```js
发: "發 髮",
里: "里 裡 裏",
```

Simplified text gets the first form, unless a word says otherwise. In the other direction, all forms
become the simplified character. The usual form is the one that people in Taiwan write most.

[`data/words.js`](data/words.js) has the words in which a character does not have its usual form:

```js
头发: "頭髮",
计划: "計劃 計畫",
```

- The converter goes from the end of a text to its start and takes the longest word that it knows. So
  a word must not match by accident: 天后 (a goddess) is not in the list because of 三天后 (three days
  later), but 天后宫 (her temple) is.
- Sometimes it helps to add the word next to it. 发现 has the usual forms, but it keeps 从头发现 from
  becoming 從頭髮現. Such words are in [`data/common-words.js`](data/common-words.js).
- A word has the same length in both scripts. `detectChinese()` relies on that.

The tests check that every word works in both directions. They also compare all characters with version
1.0.7, so a character that changes needs a new item in the list of corrections in
[`test/dictionary.test.js`](test/dictionary.test.js).

## Adding or improving a translation

The website has a file for every language in `site/lang/`, and native speakers can surely improve some of
them. To add a language, copy `en.json`, translate the values and add the language to
[`site/languages.mjs`](site/languages.mjs). The tests check that no message is missing.

## Changing the website

The build makes a page for every language from [`site/converter.html`](site/converter.html), and the
documentation and the privacy notice from `README.md` and `PRIVACY.md`. If the website stores a new
setting or loads something from another website, please update `PRIVACY.md` as well.

The footer shows the date and the hash of the commit that the website was built from.

Local builds omit Google tags by default. In the [Pages workflow](.github/workflows/deploy.yaml),
set `GOOGLE_ANALYTICS` to `"false"` to disable Analytics. Set `ADSENSE_CLIENT_ID` to your publisher ID
or `""` to disable ads. The privacy page never loads either tag.

## Pull requests

Create a branch, commit your changes and open a pull request against `main`. CI runs the checks and
comments with the coverage. If users will notice your change, add it to the
[changelog](CHANGELOG.md).

## Releasing a version

This is for maintainers.

1. In a pull request, set the new version with `npm version <version> --no-git-tag-version` and
   describe it in `CHANGELOG.md`.
2. Merge the pull request. This also deploys the website.
3. From a clean, up-to-date `main`, run `npm ci` and `npm publish --dry-run`. Check the version and
   the list of files in the package.
4. Publish to npm, then create the GitHub release from the same commit:

   ```sh
   version=$(node -p "require('./package.json').version")
   npm publish --access public &&
     gh release create "v$version" --target "$(git rev-parse HEAD)" --generate-notes
   ```
