# Starship Evolution V7.0 · Faraday Yard

[好友公测](https://kheng1007.github.io/starship-play/public-beta/) · [正常游戏](https://kheng1007.github.io/starship-play/play-v70/) · [Lv.10](https://kheng1007.github.io/starship-play/play-v70/?ads=test&demo=10) · [Lv.20](https://kheng1007.github.io/starship-play/play-v70/?ads=test&demo=20) · [有声实战录像 MP4](https://raw.githubusercontent.com/kheng1007/starship-play/evolution/v70/review-v70/live.mp4) · [全部截图](frames/) · [完整经济表](ECONOMY.md)

[Issue #8](https://github.com/kheng1007/starship-play/issues/8) 正文与 3 条评论。开发构建 c092282，基于 5e79bcf 含重置修补，已与 PR #7 fd8881e 核对。[Pages 发布提交 fe3e9bd](https://github.com/kheng1007/starship-play/commit/fe3e9bd) 在 main 仅新增两个独立目录。首页、旧包、旧 PR 保留，未合并。公测是候选试玩版，尚未商业清权、真机验收或验证留存。

## 快速上手

横屏进入，左杆或 WASD / 方向键移动，自动射击。第二指按住空白战场或按空格冲刺。点击雷达切换目标，离开红色瞄准线，接近掉落物拾取。按 EXTRACT 并保护舰体 5 秒，护盾吸收伤害不打断，舰体受损需重新启动。阵亡保留一半货币向下取整，不能完成击杀撤离目标。150 秒预警，180 秒追猎。

好友版从 AEGIS、全 Lv.1、80 金币、0 核心和 0 XP 起步。仅第一次显示教学，右上设置可重看或选 FEEDBACK，玩家决定复制或通过系统分享给邀请人。无身份字段，无自动上报或反馈数据库。可直接分享上面的公测 URL。进度存在当前浏览器本地，切换聊天内置浏览器和 Safari 可能读到不同进度，清除网站数据会丢档。

正常版首次可读取 V6.7.1 和更早本地进度。重置需确认，当前版本主档与备份写入同一零资源初始状态，其他版本和声音设置不受影响。测试入口各有独立持久档，包含奖励模拟器。进入测试版点击左下 MAPS → FARADAY YARD，点右侧战舰，再点 LAUNCH。公测包去除参数解析、广告适配器和模拟界面，独立 beta70 键，不导入旧档。

## 实际画面与审查

| 线上公测出击 | 第二星域战斗 |
|---|---|
| ![Pages](frames/pages-public.jpg) | ![NEMESIS](frames/fight3.jpg) |
| ![VEGA](frames/lance-932-20.jpg) | ![ATLAS](frames/siege-kit-932-20.jpg) |
| ![星图](frames/sectors.jpg) | ![锁线](frames/lock.jpg) |

[教学](frames/welcome.jpg) · [锁定条件](frames/locked.jpg) · [日志](frames/yard-log.jpg) · [SHEAR](frames/boss0.jpg) · [HELIX](frames/boss1.jpg) · [TALON](frames/boss2.jpg) · [NEMESIS](frames/boss3.jpg) · [舰体剪影](frames/silhouettes.jpg)

[667 旧](frames/play-v671-flight-667.jpg) / [667 新](frames/orbital-lab-v70-flight-667.jpg) · [932 旧](frames/play-v671-flight-932.jpg) / [932 新](frames/orbital-lab-v70-flight-932.jpg)。frames 目录含两种尺寸的三档星港和装备页。pages 开头为实际公网截图。Boss 图通过测试脚本把玩家定位到交战距离后用游戏引擎模拟和绘制。[录像](live.mp4) 由 Chromium 正常 RAF 运行，直接用键盘操控，公测初战、VEGA 对 TALON、ATLAS 对 NEMESIS 三段拼接。CDP 按实际时间戳采样至 24 fps，Web Audio 主输出混音，40.92 秒，H.264 / AAC。录制帧率不作为性能样本。

新星域有冰月、拆解船坞、废舰、分层视差、横移敌机和密集狙击。SHEAR 的双刀向锁定位置交汇，HELIX 旋转十向弹幕，TALON 交替交叉与外扩火线，NEMESIS 多列重炮、召援与低血环射。两图各自记录首领征服和成功撤离，奖品按当局击杀掉落。猎杀主舰即可记征服，日志和解锁另外要求成功撤离。

审查修正了敌舰第一版白底、667 界面第五舰被裁、狙击箭头偏离标签、护盾干扰使受击高光持续太久等问题。战斗与港口共用舰体、挂点和独立炮塔。VEGA 用紫白翼面、双束和轻甲，ATLAS 用铜色分舱、双导弹大范围爆炸和重惯性。对照 [舰体规范](../SHIP_ART_STANDARD.md)，48 个挂点中心落在实心舰体上，覆盖舰体和武器各 3 档、360° 和 3 种侧倾的 [155,520 次挂点与伤害检查](hardpoints.txt)，含 3,456 次实际绘制及 180 次碰撞边界检查。[变化分辨率、震屏和变焦](detail.txt) 下新舰投影最大偏差低于 0.001 CSS 像素。取样结果只覆盖测试姿态。仍为 2.5D 投影，近场材质和厚度模拟，未制作全三维网格。

## 解锁与收益

第二星域要求持有 RAPTOR，并在第一图击败 BASTION 后成功撤离。任何已拥有舰均可进入。下表均要求前舰舰体和指定任一武器 Lv.10，使用前舰完成相应首领击杀和撤离。表中为无广告标准模型，分钟数含作战、返航、菜单和强化操作。

| 目标 | 使用舰 / 武器 | 击杀后撤离 | 金币 / 核心 | 本阶段中位 | 累计中位 / P95 |
|---|---|---|---:|---:|---:|
| RAPTOR | AEGIS 主炮 | 01 BARRAGE | 8,200 / 24 | 39.7 | 39.7 / 42.8 |
| VANGUARD | RAPTOR 主炮 | 01 BASTION | 23,500 / 55 | 54.2 | 94.0 / 98.4 |
| VEGA | VANGUARD 主炮 | 02 HELIX | 110,000 / 480 | 167.7 | 261.8 / 269.4 |
| ATLAS | VEGA 激光 | 02 TALON | 220,000 / 1,020 | 256.7 | 518.6 / 530.7 |
| 全部 Lv.20 | 五舰及全部装备 | 两图共用钱包 | 含失败 | 见分项 | 1,466.3 / 1,552.7 |

[模拟代码](model.cjs) 从游戏读取价格、概率和掉落，固定种子 67005。每种 10,000 条完整路径。标准玩家假设每分钟击杀 25、拾取率 85%、阵亡概率 17%、目标击杀概率 79%、菜单 12 秒，每次强化操作 2.4 秒。阶段依据主装备档位和撤离记录选择目标，普通路线 62–92 秒另计撤离和菜单，可能顺路打第二目标。阵亡时间截短，减半入账，事件按触发、绕行与完成概率计入。速刷采用按图和目标分档的较短时间。可选奖励情景假设 24 秒播放和 90 秒冷却，仅建模。使用舰体与主武器优先、其余装备先升 6 或 9 级、第五舰达 10 级后回补旧舰的路线。Lv.10 前保证成功，之后沿用 80% 至 15% 和同项目每败增加 5 个百分点，不掉级。单次强化金币按舰型 ×1 / 1.64 / 2.24 / 4.6 / 6.2，舰体再 ×1.25，核心在关键级消耗。

全部满级中位约为新手 46.0 小时、标准 24.4、熟练 16.8、速刷 11.4，低频与高频可选奖励分别 20.5、17.3 小时。标准纯飞行约 20.6 小时。这些是条件模型估计，P95 反映同一假设下路径的随机波动，不代表真实人群。

[引擎路线](routes.txt) 按 60Hz 直飞实测 240 种组合，包括有无护航、失败和返回。Lv.10 RAPTOR 可在新图击杀 SHEAR 并于 12 秒撤离。两例 HELIX 直飞击杀后站桩撤离超过测试上限，计未入账。按 [回补对照](backfill.txt) 用 Lv.20 VEGA 有护航直飞样本和 8 秒换局，每个目标各 10,000 次 AEGIS 回补，最高效率从 IRONWING 的 1,285 金币/分到 NEMESIS 的 2,973，约 2.31 倍，核心从 57.36 到 85.95。回补中位从 46.5 降至 22.6 分钟。此处取固定成功路线的乐观上限，未证明全局最优。新图首个目标收益低于旧图最终首领。未来五图建议以同档有效金币每分钟约 ×1 / 2.5 / 6 / 15 / 35 作为起始假设，核心另按首领击杀与撤离成功率校准，未实现后三图。

## 远程压力与稳定性

- [射程](standoff.txt) 按最长有效自动武器 ×1.32 向上取整，设计上限 790。实测从 375 对 495 至 555 对 733。32 秒后开始派遣，第一图最多一架，第二图最多两架，锁线 1.62 / 1.28 秒。命中延迟护盾恢复，开火后进入可反击距离并限时撤离。两图五舰三档均测试了停船受击和横移脱离。没有增加专门的挂机计时扣款。
- [固定时长](idle.txt) 1 / 3 / 10 / 20 分钟，单次出击原地样本都为零入账。Lv.20 主动反复航线 10 分钟入账 7,114–16,320 金币，112–306 核心。[额外三轮](repeat.txt) 每图每舰各三个十分钟窗口，阵亡后等待 8 秒重开，最后未完局按阵亡半额计。30 个窗口中 29 个为零，最高 28 金币、0 核心，对应主动 7,412 金币的 0.38%。压边或卡角单局最多 193 金币，最多 1 核心。持续转圈可以存活和积货，20 分钟样本最高未结算 24,160 金币及 41 核心。保留合理绕圈，不宣称防脚本或阻断所有自动化。
- [存档、游戏币解锁和公测隔离](verify.txt) · [触控与重置](controls.txt) · [奖励模拟回调和失败回滚](check.txt) · [事件和日志](events.txt) · [十分钟模拟](soak.txt)。固定步进长测 437 击杀，预警、追猎、征服正常。其间抽样绘制，不等于真机持续渲染测试。
- [公网验证](pages.txt) 四入口均加载、进入战斗、移动、暂停和继续，运行包 43 + 44 文件逐一比对 SHA-256。冷启动单次样本 1.60–3.85 秒。另用 [Chromium 手机布局模拟](mobile.txt) 竖屏启动后横屏、双指、触控取消、暂停恢复。摇杆底座、帽及控制直径均调大 10%，测试视口中心偏移小于 0.01 像素。冲刺 4 秒，倍率 1.8，充满 10 秒，耗尽另锁 3 秒，恢复 1 秒储量后可重新按下。失去焦点、捕获、页面隐藏和转屏均清理输入。
- [独立性能复测](perf-solo.txt) 采用 Linux Chromium 156 无头浏览器，932×430 和 667×375，DPR 1/2/3。30 帧预热后取 240 帧，普通 AEGIS 54.14–60.00 FPS，第二星域 ATLAS 每 6 帧爆炸并补足 90 弹的压力场景 52.94–60.00 FPS，P95 帧时 16.7–33.4 ms。场景动态预算 61/43.5/31 万像素，舰体另设最高 2.5 倍局部画布。已缓存密集远弹，限制高负荷火花。[初测](perf.txt)、[与截图回归争用资源](perf-concurrent.txt) 和 [复测](perf-final.txt) 均保留。并发样本最低 36.09 FPS，P95 最差 83.3 ms。仍有掉帧，不能保证设备锁 60 FPS。

**发布限制。** 未使用实体 iPhone 或 Android，也未在 Safari、ChatGPT 内置窗口、WhatsApp 浮窗和系统边缘手势上复现。须实机核对误触恢复、刘海安全区、持续发热、扬声器、反馈系统分享及聊天预览。没有实测真实广告或发放收益。初版新手平衡和长期经济应按自愿试玩反馈调整。

**素材。** 新 shipyard.webp、ice.webp 和 ice0–5.webp 来自 OpenAI 图像生成工具，敌舰重新去底后按格编码 WebP。船坞结构、特效和炮位由代码绘制，声音为 Web Audio 合成。旧 22 项资源随 play-v671 复用。[V6.7.1](https://github.com/kheng1007/starship-play/tree/fd8881e/review-v671) 的 raptor，[V6.7](https://github.com/kheng1007/starship-play/tree/1e77365/review-v67) 的 fleet 和金币、核心图标，[V6.6](https://github.com/kheng1007/starship-play/tree/36eff1f/review-v66) 的 reach、miner，以及 [V6.5](https://github.com/kheng1007/starship-play/blob/e82037e/orbital-lab-v65-art/README.md) 的 dock、boss0–3、asteroid_1–3、plume。enemy 与 explosion_00–05 沿用早期项目，缺少单独商用许可证明。需核对原图来源、适用的[生成服务条款](https://openai.com/policies/terms-of-use/)、相似性与平台权利。未引入外部游戏角色、广告 SDK、第三方分析或商业音轨。

**复验。** 从仓库根运行 `python -B review-v70/build.py` 后运行 `python -m http.server 4176 --bind 127.0.0.1`。另开终端执行 `python -B review-v70/smoke.py`，或在前面加 `GAME_SERVER=https://kheng1007.github.io/starship-play/` 检查公网。其他同名 py 对应各 txt，需 Playwright、/usr/bin/chromium，录像另需 ffmpeg。单独运行 perf.py 减少干扰。执行 `node review-v70/model.cjs` 和 `node review-v70/backfill.cjs` 复现经济结果。
