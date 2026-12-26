# v16：五语界面 · 多语言文档 · 欢迎贡献

## 完成内容

- 游戏内语言切换：设置 → 🌐 Language：简体中文（默认）、English、日本語、한국어、Русский。`i18n.js` 保存 `std_savetheduck_lang_v1` 后刷新；自动本地化 body 文本、title、aria-label/title/placeholder 属性，MutationObserver 处理动态 DOM；中文源默认不替换。
- 翻译数据：`i18n-data.js` 为 4 语言合并字典（每种 664 个键，约 298KB）；包含 503 条 game.js、17 条 index.html 静态标签、35 条首页/HUD 补译与动态模板、53 条 generator 文案、71 条设置/玩法说明/妈妈教程整句。
- 多语言文档：README.en/ja/ko/ru.md，docs.en/ja/ko/ru.md；顶部五语导航，底部 CONTRIBUTING / CONTRIBUTORS / 非商业许可链接。作者的话在每种语言 README 中按作者原文翻译（原中文在 README.md，原文已提交 `daa0fe2 Add the author note`）。
- 贡献者开放：`LICENSE`（全项目非商业许可：不可以以任何方式用于商业，ggqqss and contributors）、`CONTRIBUTING.md`（中英双语如何提 Issue/PR/翻译/玩法建议）、`CONTRIBUTORS.md`。仓库 Public。
- `index.html` 引入 i18n-data.js、i18n.js；`sw.js` cache 升级 v16-shell-1，SHELL 加 i18n 文件共13项；`styles.css` 语言下拉样式；`game.js` openSettings 增加语言下拉。
- 四个平台 zip（Windows/macOS/Android/HarmonyOS）和主包均含新 i18n 文件、说明文档重打；`SHA256SUMS.txt` 更新。

## 验证

- `node --check i18n.js i18n-data.js game.js generator.js art.js sw.js` 通过。
- 无头 Chromium 切换 en/ja/ko/ru：document.lang/title 更新、语言下拉5项并选中当前；英文首页无中文（仅LOGO“救救小鸡”品牌字形保留）；韩语/俄语首页仅LOGO汉字；日语首页的汉字是正常日语。英文设置菜单 modalHan=0；弹窗/帮助/教程覆盖整句。
- 所有语言 664 键数据非空，占位符 ${...} 数量保持，英文/日文弹窗71句为翻译代理逐句版本；韩/俄弹窗 71×2句用 MyMemory 逐句机翻后备（可能有措辞生硬，未逐句人工审校）。主界面、README/安装文档由翻译代理完成并校验链接/行内代码/数字。
- 包大小/哈希见 SHA256SUMS；四 zip testzip None；macOS command 保留 100755 权限位和 LF。未在 macOS/Android/HarmonyOS 真机验证。

## 交付入口

- https://github.com/ggqqss/save-the-chick
- https://ggqqss.github.io/save-the-chick/
- README.md / README.en.md / README.ja.md / README.ko.md / README.ru.md

## v16.1 许可补充

按作者要求，v16 原 MIT 许可已作废并替换为 `LICENSE` 非商业许可：不可以以任何方式用于商业。README 五种语言顶部均加该声明，贡献指南不再使用 MIT 说法。
