# V7.1 银河导航与界面

Issue #10。独立分支 evolution/v71，从 main fe3e9bd 建立。PR #9 3b1c0e6 与已发布的 play-v70 都包含 43 项相同文件，从 PR 构建的 public-beta 与已发布的 44 项文件一致。旧版和 PR 保留。

第一阶段已对 667×375、932×430 各留十张旧版截图。保留星港透视、机体位置、金币和晶核。旧版两段式地图卡片在小屏上挤压奖励和状态，改为全屏航线、星体和单一详情栏。先预览后确认，返回不改变目的地。维持 V7.0 数据格式，V7.1 仅在自己命名空间写入，各入口只读同类型旧档，公测仍无广告与开发功能。

运行 python -B review-v71/build.py 后从仓库根运行 python -m http.server 4177 --bind 127.0.0.1。开发入口 /orbital-lab-v71/，公测 /review-v71/out/public-beta-v71/。

## 已完成

- 028b872 完成星图与界面，ab69666 整理字体许可证。运行文件位于 orbital-lab-v71，公测按 review-v71/build.py 生成。导航数据从 navigation.js 的 waypoints、game.js 的 sectors 和现有通关记录取得。未来位置不要接入不存在的关卡。
- main 的 3b9e8af 只增加 play-v71 和 public-beta-v71，不动旧包。开发分支 evolution/v71 保持独立。Issue #10 复核时没有新增评论。旧 PR #2、#4、#6、#7、#9 仍开放。
- [完整报告、截图与录制](review-v71/README.md)。两个包共 103 个文件已与 Pages 逐个核对。四个入口都已进入战斗。公测仅使用 beta71 与旧 beta70，新版重置不会改动旧版。
- 待真机验证 iOS Safari、Android、WhatsApp 内置浏览器的系统手势与长时表现。高 DPR 压力场景有掉帧，暂不调整原有渲染档位。未开展新音效、BGM 或额外玩法。
