# v15：Windows / macOS / Android / HarmonyOS 四平台浏览器 PWA 版

用户：「那个浏览器方案再做mac、安卓和windows版本的。全给我准备好，都要上传GitHub。」

## 实现

- `savetheduck/install.html`: 中文安装指南页，四系统步骤 + 说明（PWA 非 .exe/.dmg/.apk/.hap；需 https/localhost，首次联网，之后离线）。
- manifest 增 `id:"./index.html"`, `categories:["games"]`, `prefer_related_applications:false`。
- `sw.js` cache `save-the-chick-v13-shell-1 → save-the-chick-v15-shell-1`，SHELL 加 `./install.html`（11 项）。
- gateway `install.html` allowlist + reload。
- 四个约156KB 的小平台包在 `release/v15/`，共同核心（index,styles,generator,art,game,manifest,sw,favicon,192/512 icons,install.html,play.cmd,README,chicks-preview）+ 平台说明：
  - Windows：play.cmd（file://直接玩） + 安装说明-Windows.txt
  - macOS：启动-救救小鸡.command（exec 100755，LF；python3 http.server随机端口，open localhost，本地服务关闭即停） + 说明
  - Android：说明（Chrome 安装应用）
  - HarmonyOS：说明（华为浏览器添加到桌面）
  - `SHA256SUMS.txt` 含四包哈希。

## 包哈希

- Windows `F83E8D287EE16A30F83077E1DC2FDEEEF6D99FB285DB1A6586E2786ECAA6E2E6`
- macOS `14CBF2201A13C706E870D6A42766AC100AA683A034B85250D0E666EDAE6CB7CB`
- Android `B76203E5CD445E9A691A69EEBEC2343414EBE12717FCA15DC23923FA4716B1D9`
- HarmonyOS `8A68EA838F71FF6A157B8D6B84F722D053B44113AA0CB66C3F6AA2D22200D9F9`

## 验证

- install.html HTTP 200；manifest parse errors []，Page.getInstallabilityErrors []。
- reload 后 SW 由旧 v13 更新为 v15，cache `save-the-chick-v15-shell-1` 11 entries，controller true。
- 四 zip testzip None、entry数15/16/15/15；mac command info.external_attr>>16 =0o100755，shebang LF。
- 未在 macOS 或 Android / HarmonyOS 真机验证；只本机 Windows Chromium 无头通过。
- GitHub 已登录（ggqqss），仓库创建后补记上传结果。

- 最终主包 `救救小鸡-仿制版.zip`：45 entries，25882675 bytes，SHA-256 `B812CBB268E83FDC4D249407C6E633C2C7C75A859AAE63D2381776CA0CD0DB34`；逐项一致、testzip None；上一版 v14 备份 `research/救救小鸡-v14-PWA.zip`。README 已补“可以单机游玩”，平台包按更新后的 README 重打过。
