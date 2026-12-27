# Save the Chick · Mom’s Special Edition (v20)

🌐 [简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Русский](README.ru.md)

**v19 update: full 1080×1920 quality restored + real gravity tilt.** A plank held by one nail now swings around that nail as you tilt the phone (no longer the whole screen). Nails fall onto the side ramps, roll to the centre and drop into the unchanged slots. The link is now the stable GitHub Pages site.

**v18 update: stacking fix + frame-rate work.** Nails now obey actual paint order — if a front board or nail cap covers them, they stay untappable until that blocker is cleared. Phone builds cache board/screw sprites, render at 432×768 and cap at 30fps. The mom link is the silent build (no SFX or music); this repo keeps the full sound edition. [CHANGELOG.md](CHANGELOG.md)

**New in v17: motion tilt.** Settings → 📱 Motion tilt (on by default). Tilt your phone and the boards follow its direction; tap targets stay aligned. The first reading is the neutral baseline — turn it off and on to recalibrate.

**This project may NOT be used for any commercial purpose, in any form or by any means.**


**You can play solo.** This is a fully offline H5 mini-game: tap a screw → two neighboring screws of the same color cancel out → remove every plank → rescue the chick. The game, its sound effects, and your saved progress are all local to your device; no login, internet connection, or server is needed. After the first load, it works offline, and once installed as a PWA, it can open in its own window.

> An unofficial practice clone. All characters, scenes, levels, text, and sound effects were redrawn or rewritten from scratch. No code, levels, images, or audio assets from the original are included.

![Save the Chick · 8-panel interface overview](preview.jpg)

## Play Now

- **Play online**: open [GitHub Pages](https://ggqqss.github.io/save-the-chick/) (if Pages has just been enabled, give it a few dozen seconds).
- **Play locally**: download and extract `救救小鸡-仿制版.zip`, then double-click `index.html`. On Windows, you can also double-click `play.cmd`.
- **Install to your desktop**: open the [Installation Guide](install.html), or click “Install this app” in your browser’s address bar on the game page.

## Browser PWA Edition for Four Platforms

The same PWA supports all four operating systems. After downloading, extract the archive; for details, see the `安装说明-*.txt` files included in the package.

| System | Package | How to Install |
| --- | --- | --- |
| Windows | `救救小鸡-PWA-Windows.zip` | Use the install icon in the Edge/Chrome address bar, or open `play.cmd` directly |
| macOS | `救救小鸡-PWA-macOS.zip` | Double-click `启动-救救小鸡.command`, then use Chrome/Edge/Safari to install it as an app or add it to the Dock |
| Android | `救救小鸡-PWA-Android.zip` | Chrome menu → Install app / Add to Home screen |
| HarmonyOS | `救救小鸡-PWA-HarmonyOS.zip` | Huawei Browser menu → Add to Home screen / Install app |

A PWA is a web app installed by a browser, **not a native program** (there is no .exe / .dmg / .apk / .hap). Installation and the first load require an internet connection; once installed, you can play offline. You will lose your saved progress if you switch browsers or domains, or clear site data.

## Game Specifications (v20)

- **Type**: fully offline H5 Canvas mini-game; no network required; progress, collection, recipes, and the ledger are stored in localStorage
- **Levels**: a single linear progression; 10,000 levels per cycle, 8 cycles in total (80,000 levels)
- **Rules**: in the tray, a pair clears only when **two adjacent screws are the same color**; a different color in between doesn’t count. The tray has 4 slots; if it fills up with different colors, you lose
- **Colors**: every level uses all 12 colors
- **Planks**: start at 24, capped at 34; 4→6 layers; level 100 has 34 planks, 68 screws, and 12 colors
- **Themes**: 8 sets, changing every 25 levels (a 200-level cycle): Sunlit Garden, Warmly Lit Kitchen, Moonlit Attic, Flaming Oven, Boiling Oil Pot, Cloud-and-Mist Steamer, Bubbling Clay Pot, and Old Hearth Braising Pot; each set has its own recipe clues and failure messages
- **Recipes**: 40 dishes; each theme draws from its own recipe pool
- **Collectible chickens**: 18; the Old Magic Bean Chicken’s screw-stealing event has an appearance rate of **10.07%** (1,007 occurrences across 10,000 tested levels); its card is at the bottom left, top 1270
- **Music**: 8 soothing background tracks synthesized with WebAudio (no external audio); each step lasts 0.58–0.68 seconds and uses only sine/triangle waves; the mute button controls both sound effects and BGM
- **Economy**: on failure, the chicken becomes a cooked dish → tokens → revive coins → level-clear coins; 120 tokens = 1 revive coin, 3 revive coins = 1 level-clear coin
- **Saves**: browser localStorage; no login, no ads, no network dependency
- **Entry points**: `index.html`, or `play.cmd` on Windows

## A Note from the Author

The first author of this game is its original version (some of you probably know who I mean), the second author is DeepSeek Harness, and I’m only the third author. I made this fan version because my mom can’t stand having to watch ads to revive, and I have the ability to help her. I hope to get feedback from more people, and I hope more people will come to like this little game. So I made four versions of it (essentially, AI magic) and released them.

This game can be played solo and installed on your phone through a browser; it isn’t a native package. I don’t currently have more money to spend on optimizing the code (and my device doesn’t support it either). Anyone is welcome to become a contributor to this project. This is my first time publishing a repository, so I’m not expecting many stars either. Of course, I’m still going to ask for stars, even though I don’t know what they’re good for. Thank you, everyone.

Oh, and there’s a mysterious little mechanic in this game—see if you can find it. The package is virus-free.

<!-- Author's note: leave this blank for the author to edit personally. -->

## More Information

- [Game Installation Guide (Windows / macOS / Android / HarmonyOS)](install.html)
- [Complete Development Guide](DEV-README.md)
- [v20 Regression Report](QA-REPORT-v19.md)
- For the platform packages’ SHA-256 checksums, see `SHA256SUMS.txt`; for the general main package, see `救救小鸡-仿制版.zip`.

---

Contributions welcome: [CONTRIBUTING.md](CONTRIBUTING.md) · [CONTRIBUTORS.md](CONTRIBUTORS.md) · [Non-Commercial License](LICENSE)
