# QA-REPORT v20

- 静音入口：`https://ggqqss.github.io/save-the-chick/index.html?silent=1`
- 本地测试：`?silent=1` → html.silent-mode=true, save.sound=false, getMusicState {theme:null,timer:false,contextState:null}; 去掉参数同源重载仍 silent=true/sound=false（localStorage stc-silent=1）；removeItem 后重载恢复 sound=true。
- 无头 GitHub Pages v19: SW active, installabilityErrors=[]（v20 同结构）。v20 画布 default 1080×1920（low=false）。
- 完整音效版保留：普通 URL（无 silent 参数）默认 sound=true，设置内静音开关可见。
