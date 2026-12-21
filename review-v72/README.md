# Starship Evolution V7.2 · Meridian

[正常游戏](https://kheng1007.github.io/starship-play/play-v72/) · [Lv.10](https://kheng1007.github.io/starship-play/play-v72/?ads=test&demo=10) · [Lv.20](https://kheng1007.github.io/starship-play/play-v72/?ads=test&demo=20) · [好友公测](https://kheng1007.github.io/starship-play/public-beta-v72/)

[ATLAS 追击与撤离录像](hunt.mp4) · [首飞与 VEGA 录像](live.mp4) · [设计与审查范围](DESIGN.md) · [经济模拟与价格表](ECONOMY.md) · [完整截图](frames/)

**最快体验**　用 Lv.20 选 ATLAS，Launch 后按三次雷达追踪 IRONWING。用左摇杆或 WASD 向东北飞，按住空白区或空格冲刺。武器自动瞄准。演示版已开放全部航线。验证首次开图请用正常版或好友公测，击杀 IRONWING 后可回港点 Galaxy Map，选择 Faraday Yard。撤离期间要连续 5 秒避免舰体受伤。

## 改动前后

以下为浏览器实拍，左为 V7.1，右为 V7.2。镜头对照使用相同输入或固定时间步及接敌位置。战斗随机数、敌人状态与奖励随规则变化。点击图片可看原尺寸。

| 场景 | V7.1 | V7.2 |
|---|---|---|
| 星港 | ![](frames/old-port-932.jpg) | ![](frames/new-port-932.jpg) |
| 武器强化 | ![](frames/old-gear-667.jpg) | ![](frames/new-gear-667.jpg) |
| AEGIS | ![](frames/old-fighter-667.jpg) | ![](frames/new-fighter-667.jpg) |
| ATLAS | ![](frames/old-siege-932.jpg) | ![](frames/new-siege-932.jpg) |
| IRONWING | ![](frames/old-siege-boss-932.jpg) | ![](frames/new-siege-boss-932.jpg) |
| NEMESIS | ![](frames/old-lance-boss-667.jpg) | ![](frames/new-lance-boss-667.jpg) |
| 星图 | ![](frames/old-map-667.jpg) | ![](frames/new-map-667.jpg) |

| 破盾 | 舰体升级 | 星核提示 |
|---|---|---|
| ![](frames/shield-break.jpg) | ![](frames/upgrade-667.jpg) | ![](frames/need-core.jpg) |
| 击毁 | 实际结算 | 免费开图 |
| ![](frames/collapse.jpg) | ![](frames/victory.jpg) | ![](frames/unlocked.jpg) |

三阶段舰体图集　[AEGIS](frames/forms-fighter.jpg) · [RAPTOR](frames/forms-bomber.jpg) · [VANGUARD](frames/forms-cruiser.jpg) · [VEGA](frames/forms-lance.jpg) · [ATLAS](frames/forms-siege.jpg)

## 两轮审查

1. 保留旧图集和硬点。缓存机身分区反光与进化涂装、敌舰命中遮罩，叠加远景银河、独立视差和船坞投影。舰体实际跨度决定基础倍率，接敌及 Boost 平滑过渡。ATLAS Lv.20 在 932×430 静止时从 1 降至 0.722，水平可视范围扩大约 38.5%。AEGIS 初始仍为 1。碰撞半径仍为舰宽的 0.34 倍，武器射程、虚拟摇杆和 HUD 坐标独立。Boss 停靠距离从 135 改为 192，减少贴身重叠。合并 Boss 多重通知，加入定向受击、分离式破盾碎片、枪弹命中音、激光脉冲、导弹轮廓及拾取提示。
2. 截图发现连续命中压白装甲、大型设施分散注意力、星球与按钮重合，已收敛反光与矿站对比度、缩小并移开远景星球。接敌时雷达优先指向交火目标，仍可手动切换。避免普通掉落冲掉星核提示。升级比较加入实际百分比、20 段进度、进化节点与缺星核提示。减少动态效果模式会抑制震屏、接敌拉远与高速星线。保留既有配乐与音效系统，未引入外部音源。已用 2/2 轮，剩余 0 轮。

## 经济与进度

| 项目 | V7.1 | V7.2 |
|---|---|---|
| 第二星域 | 拥有 RAPTOR 且带回 BASTION 战绩 | 击杀 IRONWING 立即保存，任意舰，零费用 |
| 首图普通 / 精英血量 | 90 / 260 | 78 / 232 |
| 首图普通 / 精英金币 | 10 / 29 | 14 / 36 |
| 二图普通 / 精英金币 | 24 / 66 | 28 / 76 |
| 首图四个首领金币 | 60 / 138 / 255 / 438 | 105 / 210 / 385 / 940 |
| 首图四个首领星核 | 1 / 3 / 8 / 20 | 2 / 5 / 10 / 25 |
| IRONWING / NEMESIS 血量 | 9,300 / 25,000 | 6,500 / 27,000 |
| NEMESIS 金币 / 星核 | 1,280 / 37 | 1,800 / 44 |
| 普通 / 星核吸附距离 | 165 / 245 | 195 / 390 |
| AEGIS L2 舰体 / 武器金币 | 50 / 40 | 40 / 30 |
| AEGIS L10 舰体 / 武器金币 | 265 / 210 | 235 / 190 |
| AEGIS L20 舰体 / 武器金币 | 1,120 / 900 | 1,120 / 900 |
| RAPTOR 金币 + 星核 | 8,200 + 24 | 3,600 + 16 |
| VANGUARD / VEGA / ATLAS 金币 | 23,500 / 110,000 / 220,000 | 15,500 / 89,000 / 186,000 |

L10 前每级属性乘 1.14，之后乘 1.082。L10 仍需星核且必成，之后失败消耗资源、等级不降、下次加 5 个百分点。航线解锁与撤离战绩独立。未撤离时日志可能仍显示未带回，开图照常生效。第二星域推荐战力 950，允许提前探索，后期旗舰仍有成长空间。

[模型](model.cjs)直接读取两个版本的价格、掉落和成功率。每版三种策略，每种 3,000 条无广告路径。标准策略假设每分钟 25 杀、85% 普通回收、17% 战损、79% 首领胜率，按舰序训练，先购 RAPTOR，再处理最终首领并转图。此顺序仅是模拟假设。累计时间中位数如下。

| 目标 | 原分钟 | 新分钟 | 新 P95 分钟 |
|---|---:|---:|---:|
| RAPTOR | 39.7 | 16.2 | 18.4 |
| VANGUARD | 94.1 | 46.7 | 50.3 |
| VEGA | 261.8 | 157.5 | 164.0 |
| ATLAS | 518.6 | 335.9 | 347.0 |
| 五舰全满 | 1,465.8 | 1,062.6 | 1,132.1 |

[开局对照](opening.txt)在真实运行时按 60 Hz 加速推进，绕圈，45 秒后尝试撤离，回港循环购买必成强化。每版一次，未计菜单思考时间。前 30 秒击杀 18 → 16，携带金币 198 → 224。300 秒累计入账 1,752 → 2,538，购买 25 → 32 次，后者抵达四条 L9，缺星核。挂机轨迹不能推断真人时长。长期预测没有从玩家数据校准，首领胜率与玩家操作、装备、路线相关，P95 只反映模型内部随机性。

## 验收与边界

- [线上四入口](pages.txt)均完成加载、发射、移动、暂停与恢复。普通版先完成武器升级，两种测试版进入二图，公测从独立新手档进入。开发包 54、好友包 55 个文件逐项 SHA-256 匹配。实拍 [普通](frames/pages-normal.jpg)、[10](frames/pages-10.jpg)、[20](frames/pages-20.jpg)、[公测](frames/pages-public.jpg)。
- [操作](controls.txt)覆盖转向、双指 Boost、取消事件、失焦、4 秒冲刺、充能与重置。 [线上移动模拟](mobile.txt)在 Chromium 使用 iPhone 14 Pro Max 和 Pixel 7 设备参数，竖屏转横屏、多点触控与取消、暂停恢复。另测 667×375、932×430 和 [1366×768 桌面键盘](frames/desktop-flight.jpg)。[布局检查](detail.txt)抽查面板无超过 2px 的滚动溢出。未覆盖所有刘海安全区、浏览器缩放和字体设置。
- [开图与存档](journey.txt)用旧版零金币、未购 RAPTOR 的 L20 AEGIS 档定位至 Boss 附近，正常射击击杀。撤离入账 1,046 金和 25 核。另测击杀瞬间重载、击杀后模拟沉船和半额入账，均可无费选二图且重载保留。拥有百万金仍无法越过首领。旧有资格迁移，旧档原文不变。 [强化与故障恢复](arsenal.txt)含 L10 进化、指定失败掷值、精确余额购舰、受控破盾、损坏主档回退、公测隔离。部分静态图使用固定位置、预载资源或构造结算，仅用于显示校验。
- [性能](perf.txt)为云端 Chromium 156，每组预热 30 帧、测 240 个 RAF 间隔。两尺寸、DPR 1/2/3、常规与高负载共 12 组。压力场景为二图 ATLAS、维持至少 90 发弹体及周期爆炸。平均 53.53–60 FPS，P95 帧间隔 16.7–33.3 ms。最慢组 29/240 帧超过 25 ms，动态降分辨率生效。短样本未验证长时温升、耗电或低端 GPU。
- 录像由本地同构建实时键鼠/触屏输入和 Web Audio 总线录制，编码 24 fps，转码增益 +4 dB。[首飞电平](levels.txt)及 [追击电平](hunt-levels.txt)检查录音峰值。未验证实体扬声器、蓝牙延迟、iOS Safari、Android 真机和真人留存。存档依赖浏览器本地存储，清除站点数据或禁用写入仍可能丢失。
- 基线 95e4910 的 play-v71。开发源在 orbital-lab-v72。主分支发布提交 f25045b 仅增加两个试玩目录。正常版优先读自身档，缺失时按对应模式读取旧版档，公测只沿用公测命名空间。未改原目录，未合并游戏 PR。沿用素材和 OFL 许可证，未对历史素材做商业授权鉴定。

## 复现

在仓库根运行 python -B review-v72/build.py 生成隔离公测包，用 python -m http.server 4178 --bind 127.0.0.1 提供本地服务。在 review-v72 下运行 node model.cjs。浏览器脚本使用 Python Playwright 和 /usr/bin/chromium。scenes.py、compare.py、journey.py、arsenal.py、opening.py、controls.py、detail.py、perf.py、smoke.py 各写独立场景或输出结果。旧版场景用 OLD=1，线上 smoke 用 GAME_SERVER=https://kheng1007.github.io/starship-play/ 。live.py 额外使用 FFmpeg，BOSS_RUN=1 录制追击。

按需使用 12 项技能，包括 router、game-loop、create-game-assets、game-visuals、game-feel、audio-design、game-ui-ux、camera-systems、level-design、save-systems、performance-optimization 和 web-game-playtest。
