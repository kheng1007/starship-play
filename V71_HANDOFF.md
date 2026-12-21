# V7.1 银河导航与界面

Issue #10。独立分支 evolution/v71，从 main fe3e9bd 建立。PR #9 3b1c0e6 与已发布的 play-v70 都包含 43 项相同文件，从 PR 构建的 public-beta 与已发布的 44 项文件一致。旧版和 PR 保留。

第一阶段已对 667×375、932×430 各留十张旧版截图。保留星港透视、机体位置、金币和晶核。旧版两段式地图卡片在小屏上挤压奖励和状态，改为全屏航线、星体和单一详情栏。先预览后确认，返回不改变目的地。维持 V7.0 数据格式，V7.1 仅在自己命名空间写入，各入口只读同类型旧档，公测仍无广告与开发功能。

运行 python -B review-v71/build.py 后从仓库根运行 python -m http.server 4177 --bind 127.0.0.1。开发入口 /orbital-lab-v71/，公测 /review-v71/out/public-beta-v71/。
