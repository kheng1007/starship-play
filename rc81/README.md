# Starship Evolution V8.1 — Commercial Release Candidate

源码基线为 V8.0 32457e4，运行时 c606707。已完成一轮集中实现及一轮修正，功能冻结。仅发布独立 Pages 目录，未提交 CrazyGames、签协议或合并开发分支。

[正常版](https://kheng1007.github.io/starship-play/play-v81/) · [好友试玩](https://kheng1007.github.io/starship-play/public-beta-v81/) · [英文资料及权利清单](kit/Release.md) · [Basic Launch ZIP](https://kheng1007.github.io/starship-play/play-v81/kit/Basic-Launch.zip)

## 实际体验

![旧版](shots/old.jpg)
![新版](shots/card932.jpg)
![二级效果](shots/second800.jpg)

[冷启动](shots/iframe.jpg) · [紧凑横屏](shots/card667.jpg) · [旗舰](shots/flagship.jpg) · [首领](shots/oblivion.jpg) · [撤离](shots/rift.jpg) · [结算](shots/cargo.jpg) · [强化](shots/forge.jpg)

- [计时脚本](smoke.txt) 在 Chromium 模拟 667×375、800×450、844×390、932×430 与 1366×768。每步 1/60 秒运行实际更新，首批两艘敌舰由正前方接近，2.42 秒首发、3.57 秒首杀。4.23 秒起向上半速移动约 1.9 秒，5.12 秒首次拾取。停在原地可能收不到这笔金。首战 10 秒暂停选卡、90 秒第二张，后续 10 秒不停，30 秒暂停。保存的是已出击次数，不保存战斗科技。战斗中刷新会结束本局。
- [战斗模拟](route.txt) 九条首战航线均获得两张卡，八条活至 180 秒，一条在 105.88 秒沉没。熟练路线前两局分别带回 407 与 427 金币，加初始 80，足够支付 255 强化与 640 购买成本。第二局即取得 RAPTOR，未改价格和资格。脚本固定种子与不同转向并非玩家留存。十舰均跑过 60 秒，满级代表舰五区均击杀首领并成功撤离。
- [回归](regress.txt) 覆盖旧玩家数据、试听设置、剧情跳过与重播、舰队升级与炮位、九种有序科技组合、模拟复活与翻倍、重复结算、键盘、十舰购买条件和 300 秒战斗模拟。五分钟模拟稀疏绘图，仅验证逻辑。序章结束、首战、ARC、RAZOR、撤离、回港与升级由实际 Web Audio [录屏](movie.txt) 验证。
- [音频](audio.txt) 三首配乐、13 个正式采样文件与旧版一致。浏览器验证点击、枪弹、激光、命中、爆炸、升级、失败、进化、禁用音效和模拟页面隐藏恢复。并非 iOS 真机听感评测。
- [ZIP 独立运行](verify.txt) 重新解压后在 800×450 iframe 使用 10 Mbps 下行、2 Mbps 上行、60 ms 延迟、禁用缓存。导航至资源就绪约 6.66 秒。带模拟测试参数仍是正常 AEGIS 初始资源，广告不可用。模拟横竖切换恢复，首战 HUD 字号抽查仅图标式暂停按钮隐藏文字。完整游戏各页面所有语言未穷尽。V8 旧档以复制导入，核对终战记录、金币、旗舰船体及旧档原文。不同平台域名不能自动共享存档。

## Basic Launch 与交付范围

已核对 [官方技术规范](https://docs.crazygames.com/requirements/technical/)、[玩法与显示](https://docs.crazygames.com/requirements/gameplay/) 及 [封面与预告](https://docs.crazygames.com/requirements/game-covers/)。Basic Launch 禁止广告，暂不接 SDK，未接 SDK 的构建按总大小计算。ZIP 根目录含 index.html，81 文件，未压缩 8,858,091 字节。保留署名及许可，未引入外部运行时服务。好友版保留自愿反馈。发行包不包含好友入口、模拟广告、查询参数开关、满级初始化、调试按钮、录像或宣传材料。

[英文发行说明](kit/Release.md) · [三种封面与两段真实游戏预告](kit/) · [编码检查](clips.txt) · [录屏混音](mix.txt)。预告按原速剪辑，十舰总览来自游戏预览渲染，竖版对战斗裁取中心，卡牌与总览按完整画幅缩放。封面和插图为本次 AI 辅助创作，不作为实机证据。

未验证实体 iPhone / Android、真实 Safari 中断与恢复、平台预览及正式 SDK、真人留存和长时间发热。未对历史美术与代码权利做独立法律审计。发行前需权利人确认和平台审核。没有接触实际玩家存档。

## 复现

将 32457e4 的 orbital-lab-v74 解至 rc81/base/，将 bdd9165 的同一目录解至 war-qa/base/ 用于更早的迁移样本。仓库根目录用 localhost 4180 提供静态服务。先执行 python -B review-v74/build.py，在 rc81 运行 python -B pack.py，再分别执行 smoke.py、regress.py、route.py、verify.py、audio.py、perf.py。stress.py 依次传 rc81/base/orbital-lab-v74 和 orbital-lab-v74。使用本项目 Router、game-ui-ux、performance-optimization 和 web-game-playtest。

## 性能预算

Linux / Chromium 156 无头，虚拟触屏。V8.0 与 RC 同为 932×430、DPR 1、第二星域、186 秒、额外编队及周期爆炸。预热 30 帧后记录 240 帧。[独立复测](perf.txt) 两者均 59.75 FPS，P95 分别 16.8 / 16.7 ms，敌舰峰值均 45。另保留[与录制竞争时的样本](concurrent.txt)，31.65 / 37.90 FPS，不能推断设备普遍能达 60。

[分项测量](profile.txt) 发现深度场景占绘制计时约 23%。低档画质重用远景约 135 ms，降低世界画布分辨率，简化近景尾迹、火花和重复光束，保留独立舰体层。没有减少碰撞、实际炮位、怪物和伤害。667×375 第五星域 ETERNITY、散射与电弧、CPU 4 倍限速，210 帧，[原版](before.txt) 18.82 FPS，[首轮](after.txt) 41.33 FPS，[最终复测](finalstress.txt) 27.93 FPS。自适应与实际战况会波动，不能视为稳定通过 30 FPS。最终样本峰值 30 敌舰、149 特效、34 弹丸、16 声部。

[公网运行记录](online.txt) 两个入口成功进入战斗，音频运行并解码 13 个采样。发布 ZIP、三段视频、三张封面与卡牌对照图均与本地文件逐字节一致。Pages 3d3e46e 仅新增 174 个文件。
