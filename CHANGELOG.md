# Changelog

This file lists the changes that users will notice. It follows [Keep a Changelog][], and versions
follow [Semantic Versioning][].

[Keep a Changelog]: https://keepachangelog.com/en/1.1.0/
[Semantic Versioning]: https://semver.org/spec/v2.0.0.html

## [1.1.1] - 2026-12-30

This includes the changes prepared for 1.1.0, which was not published to npm.

Both converters still accept a single string, but some results differ from 1.0.7. In 17
million characters from web pages, `convertToTraditionalChinese()` differed from [OpenCC][] in 1 of 98
characters before, and now it does in 1 of 1,100. This does not count variants such as 台 and 臺.

[OpenCC]: https://github.com/BYVoid/OpenCC

### Added

- `convertToTraditionalChinese()` looks at words. 头发 becomes 頭髮 and 发现 becomes 發現, 皇后 stays
  皇后 and 后来 becomes 後來.
- `convertToSimplifiedChinese()` knows 391 more characters, among them common ones such as 歷, 復, 裡,
  製, 臺, 麵, 週 and 係.
- `convertToTraditionalChinese()` knows 44 more characters, such as 历.
- The option `words` replaces words in your own way.
- `detectChinese()` tells whether a text is in Simplified or Traditional Chinese.
- The `zh_cn_zh_tw` command.
- TypeScript declarations that support passing either converter directly to `Array.map`.
- A [website](https://doctorlai.github.io/zh_cn_zh_tw/) with a converter in 25 languages, documentation
  and a [privacy notice](PRIVACY.md) with opt-outs for Google Analytics and personalized ads.

### Changed

- The package says which Node.js versions it supports: 14 and later.

### Fixed

- 69 simplified characters became the wrong traditional character, or one that is unusual in Taiwan:
  影响, 注意, 模型, 农村 and 恢复 became 影嚮, 註意, 糢型, 農邨 and 恢複.
- 26 traditional characters became the wrong simplified character, or an unusual one: 委託, 諮詢, 嚮往
  and 瀋陽 became 委讬, 谘询, 响往 and 渖阳.
- 著 stays the same in words such as 著名, which became 着名.
- 計畫 and 規畫 become 计划 and 规划, not 计画 and 规画. 沈默, 重覆 and 英哩 become 沉默, 重复 and 英里.
- `sample.js` runs in a copy of the repository.
- `package.json` no longer names the license file of another project.

## [1.0.7] - 2020-05-25

### Changed

- Shortened the README.

## [1.0.6] - 2018-01-02

### Fixed

- The tests cover both functions, and run without `make`.

## [1.0.5] - 2018-01-02

### Changed

- Extended the README.

## [1.0.4] - 2017-12-28

### Fixed

- `sample.js` had misspelled names and broken characters.

## [1.0.3] - 2017-12-28

### Fixed

- The example in the README had a misspelled name.

## [1.0.2] - 2017-12-28

### Fixed

- The package can be loaded. Versions 1.0.0 and 1.0.1 have a syntax error.

## [1.0.1] - 2017-12-28

### Added

- An example in `sample.js`.

## [1.0.0] - 2017-12-28

- First version.

[1.1.1]: https://www.npmjs.com/package/zh_cn_zh_tw/v/1.1.1
[1.0.7]: https://www.npmjs.com/package/zh_cn_zh_tw/v/1.0.7
[1.0.6]: https://www.npmjs.com/package/zh_cn_zh_tw/v/1.0.6
[1.0.5]: https://www.npmjs.com/package/zh_cn_zh_tw/v/1.0.5
[1.0.4]: https://www.npmjs.com/package/zh_cn_zh_tw/v/1.0.4
[1.0.3]: https://www.npmjs.com/package/zh_cn_zh_tw/v/1.0.3
[1.0.2]: https://www.npmjs.com/package/zh_cn_zh_tw/v/1.0.2
[1.0.1]: https://www.npmjs.com/package/zh_cn_zh_tw/v/1.0.1
[1.0.0]: https://www.npmjs.com/package/zh_cn_zh_tw/v/1.0.0
