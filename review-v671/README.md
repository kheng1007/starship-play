# V6.7.1 · Golden Wing

[正式试玩](https://kheng1007.github.io/starship-play/play-v671/) · [Lv10](https://kheng1007.github.io/starship-play/play-v671/?ads=test&demo=10) · [Lv20](https://kheng1007.github.io/starship-play/play-v671/?ads=test&demo=20) · [战斗录像](live.mp4) · [经济明细](ECONOMY.md) · [舰船美术规范](../SHIP_ART_STANDARD.md)

按 [Issue #5](https://github.com/kheng1007/starship-play/issues/5) 和三条补充实施。以[最后的冲刺与美术规则](https://github.com/kheng1007/starship-play/issues/5#issuecomment-7901704151)和[最终范围](https://github.com/kheng1007/starship-play/issues/5#issuecomment-7901747627)为准。先复测 [V6.7 线上三个入口与 31 个文件](baseline.txt)，main 的 85b2675 下 play-v67 与 PR #6 的 1e77365 下 orbital-lab-v67 目录树相同，均为 `521dbcfdef1bbbae7e6d1beff63090ddf683d5f3`。

**快速上手**　横屏点 LAUNCH，左拇指转向或用 WASD，武器自动瞄准。按住空白区域或空格冲刺。点雷达切换首领导航，靠近拾取，点 EXTRACT 后保护舰体 5 秒。星港 EVOLUTION 预览三档，点左下 LOG 看战绩、收藏和下一目标。快速看新舰可进 Lv10 选 RAPTOR B1。两个等级入口首次创建独立的全舰档，之后保留各自进度。

![RAPTOR 实际出击](frames/bomber10-combat932.jpg)

## 视觉与战斗复核

目标是手机小屏先读舰艏与威胁方向，再读武器、材质、升级差异与纵深。保留已认可的星港、行星、轨道站和地图尺寸。旧版 RAPTOR 双侧长舱和机身平行，侧倾时不易读出翼型。旧版 540 像素舰体缓存经 512 像素光照中间层再缩入自适应世界画布，高负载时仅约 1 倍 CSS 分辨率。新方案把预算用于玩家注视的位置。

| 667×375 同场景 | V6.7 | V6.7.1 |
|---|---|---|
| 初始 | ![旧](before/bomber1-combat667.jpg) | ![新](frames/bomber1-combat667.jpg) |
| 进化 | ![旧](before/bomber10-combat667.jpg) | ![新](frames/bomber10-combat667.jpg) |
| 终极 | ![旧](before/bomber20-combat667.jpg) | ![新](frames/bomber20-combat667.jpg) |
| 终极星港 | ![旧](before/bomber20-dock667.jpg) | ![新](frames/bomber20-dock667.jpg) |

- RAPTOR 采用全新 2172×724 透明三档母图，厚实短飞翼、阶梯后掠翼、前掠弯翼。中轴弹舱、金属肩座、导弹架、双喷口和四喷口按档位布置。复看小屏后加深纵向比例，避免侧倾时过薄。更新各舰炮身、导轨与后坐表现。后坐沿炮口固定点伸缩，舰体与武器仍分槽进化。
- 继续使用 Canvas 2.5D。局部 WebGL 可以提供真实几何转面，但现有资源主要是预渲染图，需要额外网格、材质和坐标同步。采用近场透明画布直绘玩家、火光、护盾和近身敌弹，复用世界投影与瞄准矩阵。方向光场提高到 256 像素。高清层常规上限 2.5 倍、最高压力档 2 倍，世界画布独立调节。没有实现完整三维网格或做 WebGL 对照跑分。大角度侧倾依然是近似投影，高密度弹幕下细小装甲纹理仍有损失。
- [正常运行录像](live.mp4)为两段连续 Chromium 实时录屏，按时间戳重采样为 24 FPS，无声。[录制脚本](live.py)只操作页面和键盘，先新档 AEGIS，后 Lv10 入口 RAPTOR 击破 Barrage。未替换逻辑时钟、敌人位置或血量。另有[固定机位脚本](capture.py)控制等级、角度、首领距离和血量作同屏审查，截图来自游戏实际绘制。两者都属于自动化。

| 舰种 | Lv1 | Lv10 | Lv20 |
|---|---|---|---|
| AEGIS | ![AEGIS Lv1](frames/fighter1-combat667.jpg) [开火](frames/fighter1-combat932.jpg) · [星港](frames/fighter1-dock932.jpg) · [小屏](frames/fighter1-dock667.jpg) | ![AEGIS Lv10](frames/fighter10-combat667.jpg) [开火](frames/fighter10-combat932.jpg) · [星港](frames/fighter10-dock932.jpg) · [小屏](frames/fighter10-dock667.jpg) | ![AEGIS Lv20](frames/fighter20-combat667.jpg) [开火](frames/fighter20-combat932.jpg) · [星港](frames/fighter20-dock932.jpg) · [小屏](frames/fighter20-dock667.jpg) |
| RAPTOR | ![RAPTOR Lv1](frames/bomber1-combat667.jpg) [开火](frames/bomber1-combat932.jpg) · [星港](frames/bomber1-dock932.jpg) · [小屏](frames/bomber1-dock667.jpg) | ![RAPTOR Lv10](frames/bomber10-combat667.jpg) [开火](frames/bomber10-combat932.jpg) · [星港](frames/bomber10-dock932.jpg) · [小屏](frames/bomber10-dock667.jpg) | ![RAPTOR Lv20](frames/bomber20-combat667.jpg) [开火](frames/bomber20-combat932.jpg) · [星港](frames/bomber20-dock932.jpg) · [小屏](frames/bomber20-dock667.jpg) |
| VANGUARD | ![VANGUARD Lv1](frames/cruiser1-combat667.jpg) [开火](frames/cruiser1-combat932.jpg) · [星港](frames/cruiser1-dock932.jpg) · [小屏](frames/cruiser1-dock667.jpg) | ![VANGUARD Lv10](frames/cruiser10-combat667.jpg) [开火](frames/cruiser10-combat932.jpg) · [星港](frames/cruiser10-dock932.jpg) · [小屏](frames/cruiser10-dock667.jpg) | ![VANGUARD Lv20](frames/cruiser20-combat667.jpg) [开火](frames/cruiser20-combat932.jpg) · [星港](frames/cruiser20-dock932.jpg) · [小屏](frames/cruiser20-dock667.jpg) |

[混装进化](frames/refit667.jpg) · [装备](frames/gear10-667.jpg) · [转向](frames/combatDPR3.jpg) · [低画质下的高清层](frames/detail3.jpg) · [地图边界](frames/edge667.jpg) · [进化目标](frames/forms667.jpg)

## 战术、事件与目标

- AEGIS 速度 285 → 300，加快转向和起步，保留轻舰近身绕行优势。RAPTOR 导弹射程 485，间隔 0.96 秒，三档溅射半径 132/156/182，周边目标承受 85% 伤害。VANGUARD 依靠激光、导弹、双炮和更快回盾持久作战。导弹范围回到 93/110/130，主炮间隔从 0.20 调为 0.27 秒，减少单炮独大。各舰基础伤害、独立成功率和首领血量不变。
- 冲刺满槽 5 秒，速度仍为 1.8 倍，按实际使用扣除，松开每秒回 0.5 秒。部分消耗可立即再用。耗尽锁 3 秒，之后充 2 秒达到 1 秒储量才可重新按下，持续按住不自动触发。完全耗尽到满共 13 秒，含锁定。分别检查[部分消耗](frames/partial667.jpg)、[耗尽](frames/spent667.jpg)、[恢复](frames/refill667.jpg)、暂停、后台和多指触控。
- [事件实现](../orbital-lab-v671/operations.js)按正式存档的出击序号独立生成计划。每局至多一个，约 40% 补给、40% 伏击、20% 空窗。计划在 32–81 秒，因首领或提示可延至 86 秒，之后跳过。避开出生保护区域、边界、首领和撤离，最晚在追猎预警之前结束。暂停与后台不重抽。收集即进入本局货舱，结算沿用撤离全额、阵亡减半向下取整。
- [补给舱](frames/pod667.jpg)接近即领 24 金币，修复 14% 最大舰体，向上取整且不超过上限。修正 100 点舰体多回 1 点的舍入问题。[精英伏击](frames/warning667.jpg)预警 3 秒，[三舰编队](frames/raiders667.jpg)全灭后[一次性给 56 金币](frames/clearedRaid667.jpg)，不重复掉落。离开战区、超时、撤离或[首领接近](frames/priority667.jpg)均可中断。不发星核。
- 四首领共用分段破裂、碎片、资源飞散、延迟冲击波和音效。最终首领多一层低频塌缩与和弦。最多同时保留四组，低画质收减碎片，不改变逻辑速度。资源飞散只是表现，每只首领只生成一份实际掉落。[Razor](frames/fracture1.jpg) · [Barrage](frames/fracture2.jpg) · [Bastion](frames/fracture3.jpg) · [Ironwing](frames/fracture4.jpg)为受控击杀截图，另有[正常血量环绕击杀](frames/victory932.jpg)。
- 新档键 `starship.evolution.v671`，备份、Lv10 和 Lv20 模拟档分别独立。只读导入 V6.7 或更早的同源旧档，不清空旧资源、重锁或补扣。记录每只首领首次击杀并在同局撤离的结果。[旧档迁移示例](frames/records667.jpg)只从旧解锁凭证补录可证明的撤离，保留征服标记。仅有击杀或已拥有舰船不能证明曾撤离。[战绩](frames/complete932.jpg)无额外货币奖励。存档依赖当前浏览器的本地存储。

## 成长与实战

正式试玩无广告。RAPTOR 要求 AEGIS 舰体与任一主炮 Lv10、使用 AEGIS 击破 Barrage 并在同次出击撤离，另付 8,200 金币、24 星核。VANGUARD 对应 RAPTOR、Bastion、23,500 金币及 55 星核。升级与战果可分次完成，无额外等级门槛。不同舰共享钱包，已有舰不重新锁定。沿用 V6.7 价格、成功率和每次失败增加 5 个百分点的独立补偿。Lv10 前含 Lv10 保证升级，Lv11–20 基础成功率依次为 80/70/60/50/40/35/30/25/20/15%。金币和星核沿用统一的金色六边币和青蓝晶体。

[未解锁](frames/goals667.jpg) · [达成条件](frames/cleared667.jpg) · [升级](frames/hull667.jpg) · [场景掉落](frames/salvage-field932.jpg) · [撤离](frames/result667.jpg) · [阵亡结算](frames/salvage667.jpg) · [模拟奖励](frames/test-rate667.jpg)

[模型](model.cjs)对照 V6.7 与 V6.7.1，读取实际价格、失败补偿、奖励和事件种子。每版六种策略各 10,000 条路径，总计 120,000 条，固定初始种子 67005。[完整表](ECONOMY.md)分别给出阶段时长、每分钟金币与星核、事件收益、失败分布及各等级尝试次数。标准无广告路线如下，各列分别取分位数。

| 目标 | 旧版累计中位分钟 | 新版累计分钟 中位 / P95 | 阶段中位分钟 | 入账金币 / 星核每分钟中位数 | 其中事件金币每分钟 | 付费失败次数 中位 / P95 |
|---|---:|---:|---:|---:|---:|---:|
| 解锁 RAPTOR | 40.3 | 39.8 / 42.8 | 39.8 | 272.1 / 1.5 | 4.0 | 0 / 0 |
| 解锁 VANGUARD | 121.3 | 119.9 / 125.6 | 80.0 | 351.1 / 4.3 | 3.5 | 0 / 0 |
| AEGIS 全槽满 | 251.4 | 248.7 / 275.5 | 128.6 | 423.6 / 8.8 | 4.0 | 55 / 72 |
| RAPTOR 全槽满 | 490.3 | 485.7 / 536.7 | 236.1 | 468.3 / 11.2 | 4.4 | 69 / 87 |
| VANGUARD 全槽满 | 893.1 | 884.2 / 966.3 | 398.5 | 469.4 / 11.3 | 4.1 | 82 / 102 |

按舰体和一炮先升 10、其余到 6、先开两舰再按舰序全满。普通出击 62–92 秒，阵亡取 74% 战斗时间并加 3 秒，撤离加 5 秒，强化每次 2.4 秒。学习、标准、熟练路线分别假设每分钟 17/25/32 次击杀、70/85/95% 拾取率、31/17/5.5% 阵亡率、58/79/94% 首领击杀率和 18/12/7 秒菜单。速刷按首领取 16/23/31/39 秒，不参与事件。模拟低频和高频奖励按 25% 或 75% 接受率、播放 24 秒、冷却 90 秒计。事件窗口预留 6 秒收集或 13 秒处理伏击，70% 无冲突机会，完成率另乘拾取率的 70% 或战斗成功率的 55%。未模拟维修对存活率的反馈。以原版本用同模型重算作为对照，随机流与上版报告略有差别。

事件奖励占标准新手初期金币约 1.5%，无法代替星核和前舰成就。第三舰全满中位约 14 小时 44 分，略短于参考 15 小时，没有额外增加消耗。低效率路线若一直停留在初始水平，第三舰解锁可能要 229.5 分钟。熟练路线约 80.8 分钟。单局满配 VANGUARD 直飞最终首领样本约 17.33 秒带回 448 金币与 20 星核，持续速刷的上限可能高于模型。模型无法代替真人成长、留存和付费数据。

### 回归与优化证据

- [五次连续巡逻](patrol.txt)使用 Lv10 RAPTOR、真实敌群和掉落，正常出击并撤离，经历两次补给、一次空窗、两次伏击。事件相关局均未获得星核。[独立测试](events.txt)另外覆盖 500 个计划、边缘位置、后台暂停、防重复、跳过、阵亡、撤离、首领同屏、追猎及迁移。
- [十次起步环绕](pilot.txt)均拾取首只首领星核并成功撤离。[72 组直飞](routes.txt)分别保留和移除随行敌人。[126 组构建](builds.txt)按 60 Hz、每局上限 90 秒，倒飞控距或绕圈，比较各单槽 20 其余 1、解锁组合、补强非主炮和全 10。发现[调整前](pre-tuning.txt)单主炮 VANGUARD 可在 19 秒绕杀 Ironwing，校正射速后单槽组合均未在这些路线击杀最终首领。全 10 绕圈击杀时间依舰序约 56.4、24.5、18.2 秒，均成功撤离。不排除其他高手路线。
- [基础验证](check.txt)包括备份、损坏恢复、写入失败回滚、奖励失败及重复回调、阵亡复活、离线、音量、多指和转屏。[解锁与冲刺](validate.txt)、[HUD](retina.txt)、[挂点](hardpoints.txt)通过。覆盖 87,480 次挂点及同数伤害检查、1,944 次实际 Canvas 变换与 108 个碰撞内外阈值。另做 [324 次 RAPTOR 高清层配准](detail.txt)，包含非零相机位置、抖动、转向、变焦、后坐和三级画质，计算出的炮口与弹道起点最大相差约 0.00031 CSS 像素。此值只衡量变换误差。
- [10 分钟逻辑](soak.txt)共 36,000 次模拟步进，每 120 步绘制一次，366 次击杀，覆盖追猎、征服及地图边界。未测十分钟连续满帧和设备发热。
- [早期样本](perf.txt)、[优化前](before-perf.txt)、[最终复测](final-perf.txt)取自云端 Linux Chromium 156 无头触控模拟，30 帧预热后采 240 个 RAF 间隔。普通为 AEGIS 开局转向，压力为 Lv20 VANGUARD、持续补足 90 枚弹、每 6 帧一次爆炸。优化合并了两次敌弹遍历，过载时缓存远处普通曳光尾迹，限制近场绘制像素，保留近身弹和首领弹精度。

| 视口 / DPR | 普通 FPS | 压力优化前 → 复测 FPS | 普通 / 压力 P95 帧间隔 ms |
|---|---:|---:|---:|
| 932×430 / 1 | 59.75 | 55.82 → 56.69 | 16.7 / 33.3 |
| 667×375 / 2 | 57.83 | 53.14 → 50.71 | 16.8 / 33.3 |
| 932×430 / 3 | 52.56 | 46.60 → 51.25 | 33.3 / 33.4 |

短采样会受主机负载影响，667 压力样本下降，高 DPR 普通样本也有掉帧。未达到所有场景稳定 60 FPS。未在实体 iPhone Safari 上确认握持遮挡、刘海、安全区、连续高温、扬声器和真实手感。CrazyGames、Y8、GamePix 只用模拟适配器测试，未投放商业广告。

## 发布与复现

开发分支 evolution/v671 的 [运行包](../orbital-lab-v671/) 提交 c68ce03。main 的 [3af7af7](https://github.com/kheng1007/starship-play/commit/3af7af7dd0cb6b3861244825e250619bd1fb936e) 只新增 play-v671 下 33 个文件，目录树均为 `b6741b6be1ff236664cbf5736837e2f4ab38dbcb`。保留旧版和所有 PR。参见[三个入口与逐文件响应比对](pages.txt)、[旧入口与加载记录](publish.txt)。

复现需要 Node、Python Playwright、/usr/bin/chromium 和 FFmpeg。先在开发分支仓库根目录运行以下命令。

```sh
node review-v671/model.cjs > /tmp/economy671.md
cmp /tmp/economy671.md review-v671/ECONOMY.md
python -m http.server 4175 --bind 127.0.0.1
```

另开终端在同一根目录运行。浏览器使用临时上下文。截图和录像会覆盖同名证据，性能测试应避免并发其他负载。

```sh
set -e
cd review-v671
for t in smoke check validate events hardpoints retina detail capture builds pilot routes victory soak patrol live perf
do
  python -B "$t.py"
done
export GAME_SERVER=https://kheng1007.github.io/starship-play/ GAME_PATH=play-v671/
python -B smoke.py
python -B publish.py
```

本次新 RAPTOR 图集由 OpenAI 图像生成工具生成、编码为透明 WebP，炮座、武器、事件与反馈由项目代码绘制，其他美术复用 V6.7。没有引入外部游戏或品牌资产。须核对原仓库素材来源、相似性、适用的[生成服务条款](https://openai.com/policies/terms-of-use/)和目标平台许可。尚未确认全部素材的商用权、独占性、平台审核或商业表现。

发布期间曾收到 404，首轮浏览器导航也曾在读取 ready 时失败，未确定单一根因。随后在同一发布提交上重新访问，三个入口均成功出击、暂停和恢复，未记录网络或页面错误。正式地址的 33 个运行文件逐个核对 SHA-256 一致。三次新浏览器上下文测得导航至就绪 1.26、1.48、1.09 秒，受网络和缓存影响。首页、V6.5 美术版、V6.6、V6.7 入口均为 200 且内容不变。历史帧与本版场景图用于视觉比较，性能以单独的 RAF 样本为准。
