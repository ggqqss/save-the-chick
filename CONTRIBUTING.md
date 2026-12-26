# 参与贡献 · Contributing

谢谢你想让《救救小鸡》更好。**有想法的人都可以成为贡献者**：不一定要会写代码——玩到 bug、一个好点子、一处翻译改进、一个关卡体验建议，都算贡献。

## 三种最直接的参与方式

1. **有想法 / 报 bug**：在 GitHub 新建 Issue，说清楚「你当时在做什么、看到了什么、期待是什么」。截图很有帮助。
2. **改进文案 / 翻译**：README 的 `README.<语言>.md`、安装说明和游戏内 `i18n-game-<语言>.json` 都欢迎修正。翻译请保持角色语气和数字/占位符原样。游戏内所有界面文字都以 `i18n.js` 的运行时词典驱动。
3. **改代码 / 加内容**：Fork 后改，提 Pull Request。贡献被采纳后，欢迎把名字加进 `CONTRIBUTORS.md`。

## 本地试玩与开发

```bash
cd savetheduck
python3 -m http.server 8766
# 浏览器打开 http://127.0.0.1:8766/
```

也可以直接打开 `index.html`。游戏是纯 H5 Canvas，无构建步骤、无后端依赖。改完先 `node --check game.js generator.js art.js`，再用浏览器真点一两关。PWA 相关改动请检查 manifest 与 Service Worker 是否仍可离线。

## 改动的几条共识

- 只使用原创/重画的代码、美术、关卡与音效，不要把原版素材或别人的付费资源带进来。
- 玩法规格是「卡槽里**前后相邻**两颗同色才消除」。改这条或改难度参数时，要同步生成器、求解器、提示、打乱、文案和对应测试；不能只改一处。
- 新增或修改界面文字时，请同步中文源和 `i18n-game-<en|ja|ko|ru>.json`，并通过 `research/build_i18n_data.py` 生成 `i18n-data.js`。
- 保持原有存档结构兼容（`localStorage` key 不要随意改名）；新增存档字段必须给旧档默认值。
- `README.md` 的「作者的话 / A Note from the Author」是作者本人的文字，除作者本人外请不要改写它。
- 一次 PR 解决一件事，说明动机、改了什么、怎么验证的。

## How to contribute (English)

Everyone with an idea is welcome — you do not need to be a programmer. Open an Issue for a bug, a feature idea, a translation fix or playtest feedback. Fork the repo and send a Pull Request for code or content changes. By contributing, you agree your work is shared under the project's non-commercial license (see LICENSE). Add your name to `CONTRIBUTORS.md` if your idea or change is accepted.

No build step is needed: serve `savetheduck/` with `python3 -m http.server 8766` (or open `index.html`), run `node --check` on the JS files, and test a stage in a real browser. Please never add original-game assets; everything here is redrawn/rewritten. When changing game text, update both the Chinese source and the i18n dictionaries. Do not edit the author's personal note unless you are the author.
