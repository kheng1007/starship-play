# Starship Evolution V6.7 · Iron Tide

[正式试玩](https://kheng1007.github.io/starship-play/play-v67/) · [Lv10 测试](https://kheng1007.github.io/starship-play/play-v67/?ads=test&demo=10) · [Lv20 测试](https://kheng1007.github.io/starship-play/play-v67/?ads=test&demo=20) · [连续战斗 MP4](combat.mp4) · [经济明细](ECONOMY.md) · [需求与补充](https://github.com/kheng1007/starship-play/issues/5)

横屏进入星港，点 **EVOLUTION** 可先看本舰三档舰体。点 **LAUNCH** 出击，拖动左摇杆或 WASD 驾驶，武器自动瞄准。按住右下角或空格冲刺。点雷达切换导航。先绕开 RAZOR 的正面火力，接近掉落物回收，再点 **EXTRACT**，撑过 5 秒带回全部收益。返回星港分别升级舰体和装备。测试入口首次创建对应等级的全舰存档，可切舰，模拟奖励和进度与正式版隔离。

![浏览器中的 RAPTOR 环绕击杀 Ironwing，浏览器截图](frames/victory932.jpg)

## 发布和基线

先核对 [V6.6](https://kheng1007.github.io/starship-play/play-v66/) 的 33 个线上文件，以及 main 的 d446270 下 play-v66 和 [PR #4](https://github.com/kheng1007/starship-play/pull/4) 的 orbital-lab-v66。两目录树均为 `d6c8bcab8d7bf452e955e92dfb27de53c0b5a1b9`。复跑旧存档、战斗、挂点、[路线](baseline-routes.txt) 并取[同尺寸基准图](before/)。保留星港、行星、敌舰、首领和原地图边界。只做现有三舰。

开发分支 evolution/v67 的 [运行源码](../orbital-lab-v67/) 在 6b1bfce。main 的 [85b2675](https://github.com/kheng1007/starship-play/commit/85b267587c64f7571c0a0bdc14e5110f6036b884) 只新增 play-v67 的 31 件运行文件。两份树均为 `521dbcfdef1bbbae7e6d1beff63090ddf683d5f3`。测试和报告只进开发分支。未合并 PR。

- [线上验证](pages.txt)逐件比对正式版 HTTP 响应和本地文件的 SHA-256。新档点选强化、出击、暂停、恢复均通过。两个等级入口各自选择 VANGUARD 并出击，未发现请求或脚本错误。
- [复核记录](publish.txt)中首页、V6.5 美术版、V6.6 入口均返回 200 且内容未变。云端 Chromium 三次新上下文访问 V6.7，导航开始至 ready 检查完成分别 1.26、1.97、1.60 秒。网络、CDN 缓存和设备均会影响此数值。

## 同屏审查

参考成熟横屏太空动作游戏常用的视觉层级，首屏集中展示当前舰、下一档和出击入口。战场先读弹道与危险区，再辨认舰艏、火力与掉落，远景只提供方向、速度与尺度。对照时固定视口、舰种、等级和对手，优先排查轮廓混淆、武器悬浮、高亮遮弹和遮挡触控。本次未做竞品用户研究或借用其他游戏资产。

| 视图 | V6.6 | V6.7 |
|---|---|---|
| 667 × 375 · RAPTOR Lv10 | ![旧版](before/bomber10-combat667.jpg) | ![新版](frames/bomber10-combat667.jpg) |
| 932 × 430 · 开场 | ![旧版](before/flight932.jpg) | ![新版](frames/flight932.jpg) |
| 932 × 430 · 初始星港 | ![旧版](before/dock932.jpg) | ![新版](frames/dock932.jpg) |
| 667 × 375 · VANGUARD Lv20 | ![旧版](before/cruiser20-dock667.jpg) | ![新版](frames/cruiser20-dock667.jpg) |

**舰体与空间。** 旧版金舰的大片白色高光削弱了装甲分区。新图集分别采用银色三角翼、暗金双舷装甲和蓝钢纵列舰艏，进化改变翼缘、引擎、甲板与挂点布局。舰体和炮座分开渲染，星港与战斗共用舰体贴图、凹座和武器。舰体亮度梯度近似表面起伏，在本地坐标混合四张方向光图。侧倾改变舰身投影和挂点位置，炮口沿独立瞄准方向延伸。空间站外环投影分前后弧，陨石按角度缓存明暗，远近景有不同视差和尺度，冲刺拉开视野并增加尾流。边界用发光网格和方向警告。

局部 WebGL 能改善真实几何遮挡与镜面反射，但现有素材缺网格、UV 与物理材质，混合管线还要处理上下文丢失、纹理传输及与原 HUD 同步。固定俯视、手机小画面下，采用预渲染风格图集、Canvas 2.5D 和局部空间投影，复用碰撞和瞄准坐标。未做 WebGL 并行版本或速度对比。斜视厚度和高光仍是近似，战斗缩小时炮塔细节比星港弱。

**反馈与审查修正。** 主炮短闪和曳光、导弹推进轨迹、激光束与着点火花、护盾定向受击、分层爆炸与冲击波配合不同合成音。避免长时间震屏。左上状态区缩窄，装备图标配等级，目标方向放在雷达下方。重新校对炮座、舰体裁边、按钮图标与刘海边距，移除重复且盖住舰名的进化横幅，保留单条动效与声音。高负载复测前缓存空间站外环。仍需在实体小屏检查压力下的弹幕对比度、音量与手指遮挡。

| 舰体 | Lv1 | Lv10 | Lv20 |
|---|---|---|---|
| AEGIS | ![AEGIS Lv1](frames/fighter1-combat667.jpg) [大图](frames/fighter1-combat932.jpg) · [星港](frames/fighter1-dock932.jpg) · [小屏星港](frames/fighter1-dock667.jpg) | ![AEGIS Lv10](frames/fighter10-combat667.jpg) [大图](frames/fighter10-combat932.jpg) · [星港](frames/fighter10-dock932.jpg) · [小屏星港](frames/fighter10-dock667.jpg) | ![AEGIS Lv20](frames/fighter20-combat667.jpg) [大图](frames/fighter20-combat932.jpg) · [星港](frames/fighter20-dock932.jpg) · [小屏星港](frames/fighter20-dock667.jpg) |
| RAPTOR | ![RAPTOR Lv1](frames/bomber1-combat667.jpg) [大图](frames/bomber1-combat932.jpg) · [星港](frames/bomber1-dock932.jpg) · [小屏星港](frames/bomber1-dock667.jpg) | ![RAPTOR Lv10](frames/bomber10-combat667.jpg) [大图](frames/bomber10-combat932.jpg) · [星港](frames/bomber10-dock932.jpg) · [小屏星港](frames/bomber10-dock667.jpg) | ![RAPTOR Lv20](frames/bomber20-combat667.jpg) [大图](frames/bomber20-combat932.jpg) · [星港](frames/bomber20-dock932.jpg) · [小屏星港](frames/bomber20-dock667.jpg) |
| VANGUARD | ![VANGUARD Lv1](frames/cruiser1-combat667.jpg) [大图](frames/cruiser1-combat932.jpg) · [星港](frames/cruiser1-dock932.jpg) · [小屏星港](frames/cruiser1-dock667.jpg) | ![VANGUARD Lv10](frames/cruiser10-combat667.jpg) [大图](frames/cruiser10-combat932.jpg) · [星港](frames/cruiser10-dock932.jpg) · [小屏星港](frames/cruiser10-dock667.jpg) | ![VANGUARD Lv20](frames/cruiser20-combat667.jpg) [大图](frames/cruiser20-combat932.jpg) · [星港](frames/cruiser20-dock932.jpg) · [小屏星港](frames/cruiser20-dock667.jpg) |

- [三档预览](frames/forms667.jpg) · [舰体报价](frames/hull667.jpg) · [武器升级](frames/gear10-932.jpg) · [独立进化](frames/refit667.jpg) · [解锁条件](frames/goals932.jpg) · [满足条件](frames/cleared667.jpg)
- [冲刺](frames/partial667.jpg) · [耗尽](frames/spent667.jpg) · [恢复](frames/refill667.jpg) · [边界](frames/edge667.jpg) · [DPR 3 战斗](frames/combatDPR3.jpg) · [首领击杀](frames/victory667.jpg)
- [金色六边币与蓝晶掉落](frames/salvage-field932.jpg) · [撤离](frames/result932.jpg) · [战损及模拟翻倍](frames/salvage667.jpg) · [模拟概率](frames/test-rate667.jpg) · [测试确认](frames/test-dialog667.jpg)

全部为 Chromium 页面截图。[场景脚本](capture.py)固定档位、角度、敌舰位置和血量以比较真实绘制结果。[9 秒无声录像](combat.mp4)按 24 FPS 采样，每段 3 秒，依次为 AEGIS、RAPTOR、VANGUARD。使用固定步长和脚本驾驶，调整了部分目标的位置与血量，不用于估算帧率或击杀时间。另用 [victory.py](victory.py) 跑原始血量的 RAPTOR Lv10 自动开火环绕，约 29 秒击杀 Ironwing 后截取爆炸。以上均为自动化，未做真人试玩。

## 玩法、存档与经济

- 冲刺仍为 1.8 倍。满槽 10 秒，每秒消耗或恢复 1 秒。短按不锁定，用光后锁定 3 秒，之后回到 1 秒并重新按下才可冲刺。暂停与后台不计时，避免持续按住自动循环。
- RAPTOR 需 AEGIS 舰体及任一门主炮各到 Lv10，用 AEGIS 击败 Barrage 并在该次出击成功撤离，再付 8,200 金币与 24 星核。VANGUARD 需 RAPTOR 同样等级、击败 Bastion 并撤离，付 23,500 与 55。战果与升级顺序自由，撤离记录跨局保留。没有额外驾驶员等级门槛，规则由 [rules.js](../orbital-lab-v67/rules.js) 提供。
- 正式档 `starship.evolution.v67` 与备份独立。无有效新档时只读同源 V6.6，继续兼容早期存档。保留已有舰、资源、等级和失败补偿，已有舰不追缴或重锁。旧档未记录的新舰击杀撤离条件需新取得。不同浏览器或清除本地存储后无法同步。测试入口使用 .sim10 和 .sim20 后缀，等级是初始值。调整后的战斗属性也用于迁入的舰船，Lv10 后每级增长由 14% 调到 8.2%，等级本身保留。
- 目标等级 2–5、6–9、10–14、15–17、18–19、20 的基础价格依次乘 1.5、2、3、4.7、5.8、6.4，再乘舰系 1、1.64、2.24，舰体另乘 1.25，向上取 5 的倍数。目标 10、13、16、19、20 另付 1、2、4、7、7 星核乘舰序。钱包共享，各槽独立。1 至 10 保证成功，11 至 20 基础成功率依次为 80/70/60/50/40/35/30/25/20/15%。失败扣本次费用、保级、本槽增加 5 个百分点，成功清零。可选奖励将本次概率翻倍，封顶 100%。
- 四首领血量保持 590、1660、3900、9300，金币由 60、165、380、880 调为 60、138、255、438，星核仍为 1、3、8、20。阵亡金币和星核各减半向下取整，避免拿到一枚星核后靠阵亡全额回收。低阶首领始终能产出星核。正式 Pages 不加载广告 SDK。CrazyGames、Y8、GamePix 仅用模拟接口验证，未验证商业广告。

### 无广告标准路径

| 累计目标 | V6.6 中位分钟 | V6.7 中位 / P95 分钟 | 本阶段中位分钟 | 每分钟入账金币 / 星核中位数 | 本阶段付费失败中位 / P95 次 |
|---|---:|---:|---:|---:|---:|
| 解锁 RAPTOR | 4.3 | 40.3 / 43.4 | 40.3 | 268.1 / 1.5 | 0 / 0 |
| 解锁 VANGUARD | 12.9 | 121.3 / 127.2 | 80.9 | 347.5 / 4.3 | 0 / 0 |
| AEGIS 全满 | 41.5 | 251.3 / 278.7 | 130.0 | 419.0 / 8.8 | 55 / 71 |
| RAPTOR 全满 | 79.1 | 490.6 / 542.3 | 238.7 | 464.2 / 11.3 | 69 / 87 |
| VANGUARD 全满 | 136.6 | 892.9 / 976.6 | 401.8 | 465.4 / 11.3 | 82 / 102 |

[全表](ECONOMY.md)含每种路线分阶段入账、失败和时间的中位数与 P95，以及逐等级舰体 / 单槽价格（金币+星核）和成功所需尝试数。各列独立取分位数。满级指舰体与所有槽。例如升至 Lv20 的常规尝试中位数 3 次、P95 为 8 次，连续失败可能造成明显挫败。高效路线后期星核有余，金币主导耗时。按首阶段每分钟 268 金币估算，第二舰若收 15,000 比现价多约 25 分钟，超出目标。全舰完成中位数约 14 小时 53 分，比 15 小时参考值略短，保留这个差距。

[模型](model.cjs)使用两个版本实际报价与成功率，固定种子 67005，每版每种策略 10,000 条独立起步路径，共 120,000 条。先开两舰，再按舰序全满。V6.7 先升前舰舰体和一炮至 10，其余至 6。首领目标随升级阶段提高，普通局还可能顺带挑战前一只。每次强化计 2.4 秒，常规战斗 62–92 秒，阵亡按 74% 时间并加 3 秒，生还加 5 秒撤离，另计菜单。速刷战斗按首领档位用 16/23/31/39 秒。模拟奖励按 24 秒、90 秒冷却、优先遇到的结算或概率机会计算，不计复活。以上是假设，未用玩家数据拟合。

| 情境 | 每分钟小怪 | 拾取率 | 阵亡率 | 首领击杀概率 | 菜单秒 | 采用奖励概率 | 解锁二舰 / 三舰 / 全满中位分钟 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 学习中 | 17 | 70% | 31% | 58% | 18 | 0 | 77.7 / 233.0 / 1686.8 |
| 标准 | 25 | 85% | 17% | 79% | 12 | 0 | 40.3 / 121.3 / 892.9 |
| 熟练 | 32 | 95% | 5.5% | 94% | 7 | 0 | 27.0 / 81.6 / 615.1 |
| 标准低频 | 25 | 85% | 17% | 79% | 12 | 25% | 35.2 / 105.1 / 737.3 |
| 标准高频 | 25 | 85% | 17% | 79% | 12 | 75% | 29.5 / 87.9 / 625.8 |
| 速刷 | 29 | 96% | 6% | 96% | 6 | 0 | 25.1 / 74.4 / 564.2 |

这些路径抽样经济事件，未逐帧模拟操作或学习曲线。尤其是低效率玩家若长期保持初始水平，可能花近 4 小时才解锁第三舰。满级 VANGUARD 在直飞样本中 17.17 秒带回 448 金币和 20 星核，若每次菜单只用 6 秒且从不失败，等效约 1160 金币/分钟，超过模型速刷值。这是满装单局外推，不能当作新档平均收益。后续真机回访应优先关注新手撤离率和高阶失败连串。

## 战斗回归和限制

先调经济，再按路线检查难度。RAZOR 允许走位击败，Barrage 宽窄扇区交替，Bastion 交替留缝并发出环弹。Ironwing 增加有预告的双侧预判射线和侧翼援兵，低于 48% 血量缩短预警，鼓励变向。保持原地图范围与碰撞半径。

- [新手路线](pilot.txt)中，Lv1 AEGIS 十次脚本环绕均拾到 1 星核并撤离。带敌群直飞样本击杀后阵亡，带回 0 星核。
- [V6.6](baseline-routes.txt) 与 [V6.7](routes.txt) 每版 72 组直飞，分别保留或移除其他敌人，接近至 196 后停船，击杀后接近掉落并撤离。带敌群的全 Lv10 RAPTOR 旧版 22.18 秒击杀 Ironwing，新版 19.5 秒阵亡。两版均可正常击败 Bastion。
- [72 组构建](builds.txt)覆盖倒飞控距与绕圈。solo 只升一炮到 20，gate 舰体和一炮 10、其余 6，escort 再升非主炮槽至 10，all 全 10。早期构建单炮 RAPTOR 直退仍能击破 Ironwing，调整交叉火力后两种单炮路线均阵亡，全 10 则都能击杀并撤离。VANGUARD 单炮绕圈仍能赢，AEGIS 均衡构建也能靠走位取胜。脚本成功不代表真人胜率。
- [自动回归](checks.txt)覆盖旧档导入、坏档备份、写入失败回滚、升级、保底、解锁与撤离归属、星核、阵亡、复活、重复回调、离线、防重复发奖、暂停、模拟后台、转屏、多点触控和键盘。360 个方向、三档侧倾、舰体与武器交叉档位共 87,480 次挂点与同数伤害检查，1,944 次实际 Canvas 变换比对，108 个碰撞阈值断言。最大绝对误差约 0.00000189。[附加检查](retina.txt)覆盖混合等级和 HUD 边界。
- [长时逻辑](soak.txt)按 60 Hz 步进 36,000 次，每 120 步绘制一次。600 秒模拟内 363 次击杀，预警、追击、征服、边界均通过。未进行十分钟连续满帧或发热测试。

### 浏览器性能

Linux 云端 2 CPU 配额，Chromium 156.0.8078.79 headless，触控模拟，启用 SwiftShader。每组 30 帧预热、240 个 RAF 间隔。普通场景为 AEGIS 开局转向，压力场景为满配 VANGUARD、持续补足 90 颗弹、每 6 帧一次爆炸。按像素预算自适应绘制，CSS 视口和物理画布不同。

| 视口 / DPR | 普通 FPS | 压力 FPS | 普通 / 压力 P95 毫秒 | 压力画布 |
|---|---:|---:|---:|---|
| 932×430 / 1 | 60.00 | 52.37 | 16.7 / 33.3 | 820×378 |
| 667×375 / 2 | 58.54 | 55.82 | 16.8 / 33.3 | 743×417 |
| 932×430 / 3 | 56.03 | 54.34 | 33.3 / 33.3 | 820×378 |

[初测](first-perf.txt)和[复测](performance.txt)有波动。667 压力由 49.66 到 55.82，932 DPR 1 压力由 53.14 到 52.37。压力下有掉帧，未达到稳定 60 FPS。桌面浏览器无法验证 iPhone Safari 的触控延迟、真实安全区、温度和声音体验。

## 复现

在开发分支 evolution/v67 仓库根目录运行。需要 Node、Python Playwright、系统 Chromium（脚本默认 /usr/bin/chromium）及 FFmpeg。浏览器脚本创建临时上下文，不使用个人存档。截图脚本会覆盖同名证据。

```sh
node review-v67/model.cjs > /tmp/economy67.md
cmp /tmp/economy67.md review-v67/ECONOMY.md
python -m http.server 4174 --bind 127.0.0.1
```

另开终端，在仓库根目录运行，性能测试时避免其他负载。

```sh
set -e
cd review-v67
for test in smoke check validate hardpoints retina pilot routes builds soak capture victory film perf
do
  python -B "$test.py"
done
GAME_PATH=play-v66/ python -B routes.py
export GAME_SERVER=https://kheng1007.github.io/starship-play/ GAME_PATH=play-v67/
python -B smoke.py
python -B publish.py
```

**素材与发布范围。** 新舰体图集由 OpenAI 图像生成工具制作并转为透明 WebP，炮塔、特效、合成音与两种货币图标由代码绘制或生成。其余美术沿用仓库 V6.6。未新增外部素材服务。发布者仍需核对既有素材来源、适用账户的[生成服务条款](https://openai.com/policies/terms-of-use/)、相似性和目标平台政策。未核准全部素材的独占性或商用权，未验证平台审核、广告收入或留存。
