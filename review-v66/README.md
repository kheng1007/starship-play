# STARSHIP EVOLUTION V6.6 验收记录

[横屏试玩](https://kheng1007.github.io/starship-play/play-v66/) · [Lv.10 测试档](https://kheng1007.github.io/starship-play/play-v66/?ads=test&demo=10) · [Lv.20 测试档](https://kheng1007.github.io/starship-play/play-v66/?ads=test&demo=20) · [经济表](ECONOMY.md) · [9 秒战斗录像](combat.mp4) · [线上核验](pages.txt)

从已部署的 [V6.5 ART](https://kheng1007.github.io/starship-play/play-v65-art/) 和 [PR #2](https://github.com/kheng1007/starship-play/pull/2) 核对基线。按 [Issue #3](https://github.com/kheng1007/starship-play/issues/3) 的追加要求，外观只在 10 和 20 级变化，保留旧数值段和独立的失败补偿。开发源码在 [orbital-lab-v66](../orbital-lab-v66)，起点为 c6733ff。main 的 d446270 仅增加 play-v66 下的 33 个运行文件。两个目录的 Git 树均为 d6c8bcab8d7bf452e955e92dfb27de53c0b5a1b9。没有替换首页、旧版或合并开发分支。

## 操作与改动

横屏，左摇杆或 WASD 移动，按住空白处或空格加速，松开结束。各炮位自动跟踪。点击雷达切换存活首领，留意方向和距离。拾取金色货币、蓝色星核，有加号的拾取物还能修理船体。按 EXTRACT 后继续机动 5 秒，承受船体伤害会中断，护盾完全吸收时可继续。阵亡保留一半金币向下取整，一半星核向上取整，经验全保留。

- 保留星港场景、美术和舰队布局。舰体按钮打开强化预览，装备页点击单个挂点查看模型、数值对比、实际成功率、单次花费和失败后果。强化成功有扫光和上行和弦，失败有红色脉冲和下降音。满级禁用。
- 原地图 4400 × 3200 扩为 6600 × 4800。速度调整到 285、230、192。四个首领距起点约 750、1242、1692、2043。周围补充巡逻敌机，场上最多九架普通或精英敌机，边界有虚线和折返提示，150 秒警告、180 秒追猎。
- 采用 Canvas 2.5D。新的行星和星云远景缓慢平移。八座轨道站、680 颗岩石和站区碎石带按世界深度与视距投影，空间站倾角、塔顶偏移和信标随视角变化。近景移出视野中心才显现。中景单独随战场运动。舰船有分层装甲、流动反光、侧倾、惯性跟镜和加速视野变化。场景物件不阻挡弹道。保留四种首领原画和攻击差异，增加引擎、热源、预警、命中反馈，区分曳光、导弹尾迹和激光，保留盾破、再充能、冲击波和多层合成声音。
- [craft.js](../orbital-lab-v66/craft.js) 中 frames 使用 320 单位、中心原点、舰首向上的坐标。ports 按固定主动武器槽顺序，erase 和 cut 清除原图枪管并铺设挂座，engines 指定喷口，wings、fins 和 accent 指定进化甲片。fixtures 分别配置每种武器的三档长度、宽度、发光或护盾分段。Rules.visual 统一分档。新舰需要原画、这些参数、装配表、经济属性和舰队入口，战斗渲染器可复用。本版只包含三舰一图。
- 炮座使用与船体相同的旋转及侧倾矩阵。炮塔沿自己的瞄准方向旋转，炮口、闪光、发射点共用枪管长度。曳光受实际飞行距离限制。导弹保留制导和范围伤害，激光束随挂点移动。大翼、光晕和护盾不扩大碰撞半径。基础舰队展示沿用获认可的透视原画，装备预览及进化模型共用战斗装甲和炮塔代码。

## 画面证据

同一浏览器、同一尺寸的前后对照。点击图片查看原尺寸。

| V6.5 ART | V6.6 |
|---|---|
| ![旧星港](frames/old-dock932.jpg) | ![新星港](frames/dock932.jpg) |
| ![旧战场](frames/old-flight932.jpg) | ![新战场](frames/flight932.jpg) |
| ![小屏旧星港](frames/old-dock667.jpg) | ![小屏新星港](frames/dock667.jpg) |
| ![小屏旧战场](frames/old-flight667.jpg) | ![小屏新战场](frames/flight667.jpg) |

| 舰型与等级 | 932×430 | 667×375 |
|---|---|---|
| AEGIS 1 | [星港](frames/fighter1-dock932.jpg) · [开火](frames/fighter1-combat932.jpg) | [星港](frames/fighter1-dock667.jpg) · [开火](frames/fighter1-combat667.jpg) |
| AEGIS 10 | [星港](frames/fighter10-dock932.jpg) · [开火](frames/fighter10-combat932.jpg) | [星港](frames/fighter10-dock667.jpg) · [开火](frames/fighter10-combat667.jpg) |
| AEGIS 20 | [星港](frames/fighter20-dock932.jpg) · [开火](frames/fighter20-combat932.jpg) | [星港](frames/fighter20-dock667.jpg) · [开火](frames/fighter20-combat667.jpg) |
| RAPTOR 1 | [星港](frames/bomber1-dock932.jpg) · [开火](frames/bomber1-combat932.jpg) | [星港](frames/bomber1-dock667.jpg) · [开火](frames/bomber1-combat667.jpg) |
| RAPTOR 10 | [星港](frames/bomber10-dock932.jpg) · [开火](frames/bomber10-combat932.jpg) | [星港](frames/bomber10-dock667.jpg) · [开火](frames/bomber10-combat667.jpg) |
| RAPTOR 20 | [星港](frames/bomber20-dock932.jpg) · [开火](frames/bomber20-combat932.jpg) | [星港](frames/bomber20-dock667.jpg) · [开火](frames/bomber20-combat667.jpg) |
| VANGUARD 1 | [星港](frames/cruiser1-dock932.jpg) · [开火](frames/cruiser1-combat932.jpg) | [星港](frames/cruiser1-dock667.jpg) · [开火](frames/cruiser1-combat667.jpg) |
| VANGUARD 10 | [星港](frames/cruiser10-dock932.jpg) · [开火](frames/cruiser10-combat932.jpg) | [星港](frames/cruiser10-dock667.jpg) · [开火](frames/cruiser10-combat667.jpg) |
| VANGUARD 20 | [星港](frames/cruiser20-dock932.jpg) · [开火](frames/cruiser20-combat932.jpg) | [星港](frames/cruiser20-dock667.jpg) · [开火](frames/cruiser20-combat667.jpg) |

[全部原始截图](frames) · [激光挂点](frames/gear10-667.jpg) · [满级](frames/gear20-667.jpg) · [舰体强化](frames/hull667.jpg) · [概率](frames/test-rate667.jpg) · [模拟提示](frames/test-dialog667.jpg) · [战损结算](frames/salvage667.jpg)

静帧冻结浏览器主循环，直接步进游戏逻辑和绘制函数。等级图使用测试钱包、指定转向、近距离首领和额外首领生命值便于对照。录像通过三次独立的 3 秒脚本飞行组成，按 48 Hz 模拟、24 fps 输出，无声。对照镜头隐藏测试角标，部分首领距离及生命值经调整。帧率另用实时循环测定。

## 经济、存档与平衡

[完整价格、强化次数、平均值及 P95](ECONOMY.md) · [模拟代码](sim.cjs) · [72 组实战路线](routes.txt) · [初始战机绕飞](pilot.txt)

旧版的品质抽取、图纸合成、装备掉落、品质附加弹和穿透分支已移除。金币来自普通敌机、精英和首领。普通 12 → 10，精英 36 → 29，分别约为原来的 83% 和 81%。星核只由首领掉落，事件中没有广告。船体、各武器及护盾按舰独立保存，钱包共享。旧版每级价格乘 1.4 的方式与高等级失败付费叠加后成本会急速增长，改为有限价表，按舰型乘 1、1.45、1.95，船体再乘 1.25，向上取整到 5。保留每级 1.14 倍成长。10、13、16、19、20 级需星核。每次强化至多结算一次，失败消耗明示价格，不降级。同一目标失败加 5 个百分点，成功清零。正常率上限 100%，完成可选广告后只把当次正常率翻倍并封顶。没有更改指定的基础成功率。

用固定随机种子对 18 种完整成长情境各跑 20,000 条路径，共 360,000 条，另按目标等级统计重试尾部。冲 20 级常规平均 3.92 次，P95 为 8 次，最迟第 18 次保证成功。按每分钟回收 22 个普通、2 个精英掉落和每两分钟击败一位对应首领估算，AEGIS、RAPTOR、VANGUARD 无广告单武器满级平均为 24.70、13.69、12.20 分钟，P95 为 38、20.67、16.20。无广告全舰所有槽满级平均分别约 99、67、76 分钟。独立的解锁模型假定先买船不升级，每两分钟结算一次，RAPTOR 平均约 4 分钟、VANGUARD 累计约 11 分钟。高阶舰模型使用更高收益首领，不代表更便宜。死亡、漏捡、菜单、广告播放时长和练习时间会改变实际结果。广告列按每次可用且完成计算，属于理想上限。

| 首领 | HP | 金币 | 星核 | VANGUARD 全槽 L10 带护卫，击杀 / 撤离秒数 | 星核每分钟 | 含沿途拾取金币每分钟 |
|---|---:|---:|---:|---:|---:|---:|
| Razor | 590 | 60 | 1 | 2.50 / 7.80 | 7.69 | 538 |
| Barrage | 1660 | 165 | 3 | 5.88 / 11.20 | 16.07 | 991 |
| Bastion | 3900 | 380 | 8 | 10.23 / 15.55 | 30.87 | 1505 |
| Ironwing | 9300 | 880 | 20 | 15.68 / 20.90 | 57.42 | 2750 |

上表是 60 Hz 实际逻辑下直接飞往首领、拾取、撤离的短程外推，不计菜单。优先打能稳定击败的高阶首领有明显优势。故意阵亡对 Razor 仍有一颗星核下限，可能省去撤离时间，但损失金币，无法匹配同级打高阶首领的效率。不要把短程峰值当作典型新手进度。

初测直冲 Razor 时首领和初始战机同帧阵亡，另有 11 条路线在击杀后 20 秒仍被打断撤离。将 Razor 生命从 650 调至 590、移远一架开局敌机、扩大星核吸附距离、让护盾挡下的伤害不再打断撤离。复测直冲 8.63 秒击杀剩 33 船体，站桩会在 11.15 秒阵亡并保住一颗星核。另跑十次新手船绕飞脚本，均在 15.12–26.08 秒内带一颗星核撤离。这是可行性验证，不能推断真实玩家胜率。

### 存档迁移

只写 starship.evolution.v66 及其 .backup，音量及静音各有 V6.6 键。先查主档、上次有效备份，然后查 v65.art、v65、v64 的 v4 格式主档及备份。不会合并多个旧档或写回旧键。测试入口从 .sim、.sim1、.sim10 或 .sim20 独立读取，等级测试首次使用预置船只、等级和货币。读取旧档要求同一浏览器及同一网站来源。

保留持有权、选中舰、金币、经验、出击数和征服标志。旧船体等级加 1，旧水晶按 1 比 1 换星核。品质 0–5 给原槽位等级加 0、2、3、5、6、8，封顶 20，保留原单发倍率价值。每张橙图纸或橙装补 3 核，红色补 8 核。旧特殊效果没有逐项复制。购舰、强化把余额、等级和失败次数一起写入一份校验后的 JSON，写失败回滚。结算写失败仅保留在内存并提示。无服务端签名或多标签并发仲裁，请避免多标签同时修改同一档。

## 广告与平台核查

V6.5 ART 没有已启用的商业 SDK。Pages 不加载第三方脚本，生产版没有广告请求。仅在获批的分发环境完成平台初始化、同意管理和生命周期对接后，由宿主在加载 rewards.js 前注入 window.starshipPortal，字段为 enabled、name、sdk。需要相应的发布资格与平台验收，以下只完成接口适配及模拟回调测试。

| 官方文档 | 适配方式 |
|---|---|
| [CrazyGames 广告要求](https://docs.crazygames.com/requirements/ads/) · [视频 SDK](https://docs.crazygames.com/sdk/video-ads/) | crazy 传入 SDK，仅在允许广告的完整发布环境启用。requestAd 使用 rewarded，adStarted 静音，adFinished 才发奖，adError 不发。复活仅每第三场有资格。 |
| [Y8 广告](https://docs.y8.com/sdk/advertising/) · [展示要求](https://docs.y8.com/sdk/ad-placement-guidelines/) | y8 传入带 showAd 的 SDK。用户明确点选后才请求 reward，beforeReward 接收展示函数，beforeAd 静音，adViewed 记录完成，adBreakDone 结算，adDismissed 不给奖。 |
| [GamePix JS](https://partners.gamepix.com/sdk/doc/javascript) · [提交指引](https://partners.gamepix.com/guidelines/submission) | gamepix 传入完成加载通知的 GamePix。接收 pause 事件，ads.reward() 的 success 严格为 true 才发奖。宿主还应处理平台通用 pause/resume。 |

无插屏。可选按钮仅存在于港内付费强化、阵亡停战和结算。强化提高单次成功率，仍支付正常材料。结算只追加一次实际入账金币和整数星核，不翻倍 XP。复活每场至多一次，满血满盾并清空敌弹。进行中禁止重复操作，完成或错误只接受首个终态，超时 90 秒按失败处理并恢复音量。真实接口成功冷却 90 秒，失败 20 秒。离线、缺 SDK、用户跳过均无奖励。修复了同步回调与重复点击可能重新打开弹窗的问题。模拟入口明确标注 LOCAL AD TEST，没有真实广告、填充率或收入数据。

## 浏览器、性能与复核

[断言及数值误差](checks.txt) · [实时采样](performance.txt) · [十分钟模拟](soak.txt) · [线上校验](pages.txt)

Linux x86_64 云环境，CPU 配额 2 核，Chromium 156.0.8078.79，Playwright headless、触控、允许 SwiftShader，Canvas 2D。每项预热 30 帧，再记录 240 个 requestAnimationFrame 间隔。普通场景是 AEGIS 转弯飞行。压力场景用满级 VANGUARD，保持至少 90 发在场弹体，每 6 帧增加爆炸。DPR 为浏览器配置，实际战场缓冲随画面负载调整，文字和触控使用 CSS 坐标。

| 横屏 / DPR | 飞行 FPS | 均值 / P95 毫秒 | 压力 FPS | 均值 / P95 毫秒 |
|---|---:|---:|---:|---:|
| 932×430 / 1 | 59.51 | 16.80 / 16.7 | 55.17 | 18.12 / 33.3 |
| 667×375 / 2 | 59.75 | 16.74 / 16.7 | 56.25 | 17.78 / 33.3 |
| 932×430 / 3 | 58.54 | 17.08 / 16.8 | 57.83 | 17.29 / 16.8 |

早期 932×430 DPR 3 压测仅 32.43 FPS，667×375 DPR 2 为 42.23 FPS。缓存远景及暗角，设置动态像素预算，剔除屏外粒子和远处弹体绘制，高负载减少火花寿命和普通弹光晕。最终样本有改善，仍有丢帧和动态清晰度损失。没有测实体 iPhone、移动 Safari、热降频、长时耗电或真机音箱表现。十分钟测试以 60 Hz 步进 36,000 次逻辑，每两秒绘制，击杀 363，按期追猎和击杀 Ironwing，拾取物达到 100 上限。另一路到达右下边界并验证坐标限制。

| 验收项 | 证据和保留意见 |
|---|---|
| 战斗美术与深度 / 25 | 检查星港、四位首领、两种横屏、三舰各三档、转向录像。修复重复枪管、机翼纹理和预览裁切。行星仍是远景画，不是球体网格，近景采用透视投影。 |
| 操作和声音 / 20 | 触控协议同时拖杆和加速并松开，验证暂停、音频上下文解锁、静音和恢复，脚本验证首领难度。贴近大型首领有轮廓重叠。尚需人手手感和试听评价。 |
| UI / 15 | 检查紧凑屏装备挂点、舰体概率、战损、方向与星核标记。667 宽的多槽文字偏小，更窄刘海屏未实测。 |
| 经济 / 20 | 价格、成长、解锁和失败尾部见经济表。实测购买、切换、回档、失败补偿、读写异常。无真实玩家长期留存数据。 |
| 广告 / 10 | 模拟器三种场景及三个平台模拟接口。重复完成、取消、离线和异常均有断言。没有门户沙盒或商业验收。 |
| 性能和稳定 / 10 | 实时帧时和逻辑长测分开。高负载尚未稳定 60 FPS。 |

90 分是验收目标。没有独立评委、实体设备或平台投放结果，不把目标记为已通过的分数。

### 挂点回归

[hardpoints.py](hardpoints.py) 跨三舰、舰体与武器各三档交叉组合、左中右侧倾、每 1° 航向检查 87,480 个挂点及对应枪炮、导弹和激光发射原点与伤害。另在每 45° 截取真实 Canvas 绘制矩阵，1,944 次炮口投影最大绝对误差低于 0.000002 世界单位。108 次命中边界断言验证自身宽度 × 0.34、敌机宽度 × 0.42 内外各一点。原固定挂点偏移改为当前装甲上的局部坐标，实体弹路径相应改变，射速、直接伤害公式和判定半径独立于装甲美术。导弹范围由武器档位明确设为 93、110、130，巡洋舰乘 1.25。不同弹道可能改变实际命中率。

### 素材及商用边界

新 reach.webp 与 miner.webp 为本次用 OpenAI 图像生成的远景及轨道站，在本地编码为 WebP。新装甲、炮塔、挂点和特效由代码绘制并复用本项目舰体纹理，声音用 Web Audio 振荡器和程序噪声合成。无外购素材、字体、商业录音或第三方游戏资源。核对 [OpenAI 使用条款](https://openai.com/policies/terms-of-use/) 的内容所有权和相似性条款，适用法律允许范围内，用户拥有输出，输出可能不唯一。具体账户适用协议、可版权性、商标及第三方清权仍需发行方确认。

沿用 [V6.5 ART 素材清单](https://github.com/kheng1007/starship-play/blob/e82037e/orbital-lab-v65-art/README.md) 中 dock、ship0–5、boss0–3、asteroid_1–3、plume 以及既有 UI 和代码。enemy 和 explosion_00–05 来自项目旧版。项目没有可独立证明旧素材全部商用权的许可证，因此不能提供全项目商用清权保证。

### 复现

在仓库根目录运行 python -m http.server 4174 --bind 127.0.0.1。另一个终端进入 review-v66，需要 Node.js、Python Playwright、/usr/bin/chromium 和 ffmpeg。不要与性能测试并发跑其他场景。

```sh
node sim.cjs > ECONOMY.md
python -B browser.py
python -B capture.py
python -B check.py
python -B hardpoints.py
python -B routes.py
python -B pilot.py
python -B soak.py
python -B perf.py
python -B film.py
python -B smoke.py
GAME_SERVER=https://kheng1007.github.io/starship-play/ GAME_PATH=play-v66/ python -B smoke.py
```
