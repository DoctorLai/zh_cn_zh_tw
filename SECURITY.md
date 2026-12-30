# Security

## Supported versions

Security fixes go into the latest version on [npm](https://www.npmjs.com/package/zh_cn_zh_tw).

## Reporting a vulnerability

Please do not open a public issue. [Report the vulnerability in private][report] on GitHub, or send an
email to <dr.zhihua.lai@gmail.com>. Describe the problem, its effect and how to reproduce it.

You will get an answer as soon as possible. When a fix is available, it is published together with an
advisory that credits you, unless you prefer to stay anonymous.

[report]: https://github.com/DoctorLai/zh_cn_zh_tw/security/advisories/new

## What to expect from the package

- It has no dependencies, opens no network connections, and reads no files apart from its own.
- The functions keep everything that is not Chinese, including HTML. Escape their output before you
  put it into a web page, like any other text from a user.
