# v18：五语界面 · 多语言文档 · 欢迎贡献

## 完成内容

- 游戏内语言切换：设置 → 🌐 Language：简体中文（默认）、English、日本語、한국어、Русский。`i18n.js` 保存 `std_savetheduck_lang_v1` 后刷新；自动本地化 body 文本、title、aria-label/title/placeholder 属性，MutationObserver 处理动态 DOM；中文源默认不替换。
- 翻译数据：`i18n-data.js` 为 4 语言合并字典（每种 664 个键，约 298KB）；包含 503 条 game.js、17 条 index.html 静态标签、35 条首页/HUD 补译与动态模板、53 条 generator 文案、71 条设置/玩法说明/妈妈教程整句。
- 多语言文档：README.en/ja/ko/ru.md，docs.en/ja/ko/ru.md；顶部五语导航，底部 CONTRIBUTING / CONTRIBUTORS / 非商业许可链接。作者的话在每种语言 README 中按作者原文翻译（原中文在 README.md，原文已提交 `daa0fe2 Add the author note`）。
- 贡献者开放：`LICENSE`（全项目非商业许可：不可以以任何方式用于商业，ggqqss and contributors）、`CONTRIBUTING.md`（中英双语如何提 Issue/PR/翻译/玩法建议）、`CONTRIBUTORS.md`。仓库 Public。
- `index.html` 引入 i18n-data.js、i18n.js；`sw.js` cache 升级 v18-shell-1，SHELL 加 i18n 文件共13项；`styles.css` 语言下拉样式；`game.js` openSettings 增加语言下拉。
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

## v18.1 许可补充

按作者要求，v18 原 MIT 许可已作废并替换为 `LICENSE` 非商业许可：不可以以任何方式用于商业。README 五种语言顶部均加该声明，贡献指南不再使用 MIT 说法。

## v18：体感倾斜

- `deviceorientation`：首读数为基准，gamma ±26°、beta ±28°映射到[-1,1]，dt平滑 (k=dt*11)。`drawGame`背景后对整个棋盘层旋转/平移（绕540,840；角度=x*4.8+y*1.2度，位移x*16,y*18）；`eventPoint`逆变换保证点击/命中一致；教练气泡用tiltViewPoint跟随。
- 设置新增「📱 体感倾斜」开关（默认开启，旧存档`o.tilt !== false`兼容），关闭清除并停用偏转；方向传感器权限（DeviceOrientationEvent.requestPermission，如存在）在用户首次触摸时请求。
- 无头手机尺寸验收：stub DeviceOrientationEvent 后，同连续脚本基线→+20°倾斜，angle≈4.89°、最远可点钉位移54px；倾斜前原坐标 hover=16（错钉），倾斜后变换坐标 hover=44(正确)，pointerdown 44变成 flying；自动 `SW cache v18`。真机传感器未测（无鸿蒙真机），已提供 `__STD__.getTilt()` 调试接口。

## v18：叠压遮挡与掉帧

- **叠压**：`inFront(a,b)=(a.layer>b.layer)||(同层&&a.id>b.id)`，同层前后纳入 `blockedBy`；`blockedByNails` 记录前层钉帽与后层的重叠（中心距<84，钉帽r=42）；`BLOCK_PAD` 30→42，只露一点边仍算被挡。`constructOrder/simulateOrder/analyzeSolutions` 同步 blockedByNails；绘制改为逐块 (layer,id)「板→该板钉」。冒烟：四难度各 stage 1–20 共80次子进程生成全部1.5s内成功，normal/hard=multi，hell=unique。第1关可点钉18→14；19颗钉被前层钉帽覆盖；隔离验证：去木板block后仍被钉帽挡，去前钉后立刻可点；14颗可点钉无活跃遮挡。
- **掉帧实测（Chromium手机仿真 412×915 DPR3，1080×1920画布，headless --disable-gpu）**：优化前1× CPU 15.3fps。①木板/螺丝/锁头/背景离屏缓存，矩形裁剪，1×→24.1fps；②锁头缓存；③手机低功耗（UA判定）720×1280+30fps cap→1×稳30fps；④手机低功耗最终432×768：1× 30.3fps、2× 30.2fps（4× 17.7fps，极低压力线）。最终1×/2×目标30fps，4×为极低压力线不达。实现：drawBoard/ drawScrew/ drawLockBadge sprite缓存，drawThemeScene+ bg 合并 `game.bgScene`，每关清 boardSpriteCache；手机判定 `lowPower` 加 Android/HarmonyOS/Mobile/iPhone/iPad UA 或 maxTouchPoints>1；`renderScale=2/5`。
- **静音妈妈版**：独立目录 `release/v18-mom-silent`，`sound:false`、`loadSave s.sound=false`、getAudio 直接 null、startBgm 直接 return；主仓库不改音效默认。

## v19：恢复原画质 + 重力铰链 + 坡道滚钉 + 稳定入口

- 撤销 v18 的移动 UA 强制低功耗（renderScale 2/5）。恢复原条件 `deviceMemory<=2` 才2/3画布；手机默认 1080×1920，`low=false`；无损的木板/螺丝/锁头/背景 sprite 缓存保留。
- 移除 v17 `drawGame` 的整画布 tilt 旋转及其点击逆变换。新增 `hingeRestAngle(h)`、`b.hinge={pivotX,pivotY,nx,ny}` 和 loose 状态每帧跟踪：`gx=tiltState.x*2.2, gy=1-tiltState.y*.25`，让只剩一颗钉的木板绕该钉随手机 tilt 转圈。无头模拟：第6板拆钉后 loose，tilt x→1 时 angle 450→384.67（−65.33°），枢轴钉世界坐标变化0px。
- `flightPosition` 改为：上方落至同侧坡面(斜坡线 `977+((min(x,1080-x)+20)*(346/498))`)→沿坡滚到坡口478/602→中央540下落原targetY。实测点：from(288,485)→(288,1191)落坡→(380,1255)在坡上→(478,1323)坡口→(540,1634)槽口1；`slotY=[1634,1534,1434,1334]` 未改。flight dur .64→.96s。
- 入口：Serveo多次失联，Cloudflare quick tunnel 429，localhost.run过慢；GitHub Pages `https://ggqqss.github.io/save-the-chick/` 无头验收 `Page.getInstallabilityErrors=[]`、SW active、manifest全，PWA可安装。后续给GitHub Pages链接（永久）。
