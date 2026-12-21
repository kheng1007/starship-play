# Starship Evolution V7.1 · 银河导航与界面验收

[正常游戏](https://kheng1007.github.io/starship-play/play-v71/) · [Lv.10](https://kheng1007.github.io/starship-play/play-v71/?ads=test&demo=10) · [Lv.20](https://kheng1007.github.io/starship-play/play-v71/?ads=test&demo=20) · [好友公测](https://kheng1007.github.io/starship-play/public-beta-v71/)

从星港左下角 **GALAXY MAP** 进入。点星球预览，选择 **SET COURSE** 会切换星域并回到星港，**LAUNCH** 才起飞。左上角返回或 Esc 放弃预览。键盘可用方向键浏览，Tab 切换控件，Enter 操作。普通档需要拥有 RAPTOR 并击败 BASTION 后成功撤离，等级测试入口可以直接切到第二星域。好友版没有模拟广告、测试入口或商业广告。

[运行录像 MP4](https://raw.githubusercontent.com/kheng1007/starship-play/evolution/v71/review-v71/live.mp4) · [录制脚本](live.py) · [原始记录](live.txt)

## 导航与视觉决策

保留旧星港的机库透视、舰身展示、主操作位置和货币图标。旧版两个文本面板同时抢占窄屏。新版将航线和星球放在左侧，只展开一个目的地的情报。暖金定位环标出预览，CURRENT 标出当前航线，皇冠、勾、锁和暗色轮廓表示不同进度。图三至图五没有虚构的关卡或奖励。结算页的舰影离开奖励数字，进化前后对照、强化概率和失败成本可同时查看。

![Faraday Yard 正在预览，Kepler 为当前航线](frames/yard-932.jpg)

| 状态 | 667 × 375 | 932 × 430 |
|---|---|---|
| 当前 · Kepler | [查看](frames/kepler-667.jpg) | [查看](frames/kepler-932.jpg) |
| 锁定 · 两项前置 | [查看](frames/lock-667.jpg) | [查看](frames/lock-932.jpg) |
| 未来 · 不可确认 | [查看](frames/future-667.jpg) | [查看](frames/future-932.jpg) |
| 开放 · 部分战绩 | [查看](frames/yard-667.jpg) | [查看](frames/yard-932.jpg) |
| 征服 · Faraday | [查看](frames/won-667.jpg) | [查看](frames/won-932.jpg) |

## 同尺寸前后对照

### 667 × 375

| 界面 | V7.0 | V7.1 |
|---|---|---|
| 地图 | ![old](frames/old-map-667.jpg) | ![new](frames/new-map-667.jpg) |
| 星港与舰队 | ![old](frames/old-port-667.jpg) | ![new](frames/new-port-667.jpg) |
| 装备 | ![old](frames/old-gear-667.jpg) | ![new](frames/new-gear-667.jpg) |
| 解锁 | ![old](frames/old-permit-667.jpg) | ![new](frames/new-permit-667.jpg) |
| 战绩 | ![old](frames/old-record-667.jpg) | ![new](frames/new-record-667.jpg) |
| 结算 | ![old](frames/old-report-667.jpg) | ![new](frames/new-report-667.jpg) |
| 设置 | ![old](frames/old-settings-667.jpg) | ![new](frames/new-settings-667.jpg) |
| 公测教学 | ![old](frames/old-guide-667.jpg) | ![new](frames/new-guide-667.jpg) |
| 飞行 | ![old](frames/old-hud-667.jpg) | ![new](frames/new-hud-667.jpg) |
| 暂停 | ![old](frames/old-pause-667.jpg) | ![new](frames/new-pause-667.jpg) |

### 932 × 430

| 界面 | V7.0 | V7.1 |
|---|---|---|
| 地图 | ![old](frames/old-map-932.jpg) | ![new](frames/new-map-932.jpg) |
| 星港与舰队 | ![old](frames/old-port-932.jpg) | ![new](frames/new-port-932.jpg) |
| 装备 | ![old](frames/old-gear-932.jpg) | ![new](frames/new-gear-932.jpg) |
| 解锁 | ![old](frames/old-permit-932.jpg) | ![new](frames/new-permit-932.jpg) |
| 战绩 | ![old](frames/old-record-932.jpg) | ![new](frames/new-record-932.jpg) |
| 结算 | ![old](frames/old-report-932.jpg) | ![new](frames/new-report-932.jpg) |
| 设置 | ![old](frames/old-settings-932.jpg) | ![new](frames/new-settings-932.jpg) |
| 公测教学 | ![old](frames/old-guide-932.jpg) | ![new](frames/new-guide-932.jpg) |
| 飞行 | ![old](frames/old-hud-932.jpg) | ![new](frames/new-hud-932.jpg) |
| 暂停 | ![old](frames/old-pause-932.jpg) | ![new](frames/new-pause-932.jpg) |

[五槽装备](frames/gear10-667.jpg) · [进化展示](frames/forms-667.jpg) · [舰体升级](frames/upgrade-667.jpg) · [长标题结算](frames/end-667.jpg) · [好友设置](frames/beta-settings.jpg) · [模拟安全区](frames/safe-nav-932.jpg)

截图来自 Chromium 游戏页面。[对照用例](compare.py) 固定画面步进，在对照结算页注入同样的奖励值。[导航用例](map.py) 构造已解锁、部分战绩和全胜档。录制时正常运行游戏循环，按真实时间采集浏览器合成帧与现有游戏声音。测试档在屏幕下方有标识。

## 回归与审查

- [导航](navqa.txt) 覆盖两种尺寸各 DPR 1、2、3。检查五节点、双条件、只满足一条、已征服、返回不落盘、写入失败回滚、重载、键盘和雷达。修正了星图受旧弹窗居中样式挤压、装饰环拦截触控、快速连点可能误发射的问题。点确认后同位置的第二次点击会被过滤，换舰操作会解除过滤。
- DPR 2 模拟左右各 44px、底部 21px 安全区，修正锁定面板纵向多出的 7px。DPR 3 检查减少动态效果。低性能模式自动关闭星图动画，关闭弹窗后无星图动画运行。[高等级界面](detail.txt) 记录溢出元素，空数组表示所查区域没有超过 2px 的溢出。
- [存档](migration.txt) 保持 v70 数据结构。首次读取优先使用 V7.1 主档和备份，然后尝试同一模式的 V7.0 主档和备份。新旧版本从此分别保存，不双向同步。原版旧档、已损坏主档、模拟档、声音开关、音量、教学、重置隔离均有测试。好友版只读取 beta71 和 beta70，开发档不会导入。存档限同域同一浏览器，隐私模式和内嵌浏览器可能有独立存储。
- [操作](controls.txt) 对照 V6.7.1 测摇杆直径及触控范围增加 10%，双指、移出、取消、失焦、切换方向、暂停、耗尽后重新按下、4 秒续航、3 秒锁定、10 秒充满。没有修改平衡表、战斗与基础声音。本轮未新增 BGM、专用音效或广告。
- [资源来源](../orbital-lab-v71/art/) 两颗行星与星空为本轮生成的原创静态美术，运行时叠加真实战舰、Boss、SVG 航线及动态情报。字体为 [Chakra Petch Bold](https://github.com/google/fonts/tree/main/ofl/chakrapetch) 拉丁子集，本地提供 [OFL 授权](../orbital-lab-v71/art/OFL.txt)。

## 公开部署验证

Pages 从 main 提交 3b9e8af 发布，仅新增 play-v71 和 public-beta-v71。开发分支独立，未合并。首次探测遇到部署期间的 404，等待 Pages 完成后重新访问。线上 Chromium 新上下文从请求到 ready 的单次时间如下，包含网络延迟。所有入口都实际发射、移动、暂停和恢复，未检测到请求或脚本错误。[访问与文件校验](pages.txt) 覆盖两个包的 51 和 52 个文件，逐文件 SHA-256 与本地一致。未自动请求的文件使用同源 fetch 校验。

| 入口 | 就绪 | 飞行截图 |
|---|---:|---|
| 正常 | 2.78 s | [AEGIS · Kepler](frames/pages-normal.jpg) |
| Lv.10 | 2.71 s | [VEGA · Faraday](frames/pages-10.jpg) |
| Lv.20 | 2.39 s | [ATLAS · Faraday](frames/pages-20.jpg) |
| 好友 | 2.61 s | [AEGIS · Kepler](frames/pages-public.jpg) |

[手机模拟记录](mobile.txt) 在公开好友版使用 Chromium 和两种移动设备描述，iPhone 14 Pro Max 视口 740×430、Pixel 7 视口 839×412。测试竖屏提示、横屏教学、导航返回、发射、双指移动冲刺、取消、暂停恢复。独立横屏回归用例另测 932×430 和 667×375。

## 帧时间与限制

[星图](mapperf.txt) 在 20 帧预热后测 180 个间隔，每 36 帧切换预览。667×375 DPR 1 为 58.7 FPS，932×430 DPR 3 为 57.8 FPS，P95 分别为 16.7 和 16.8 ms。低性能模式与关图后检查活动动画数量为零。

[战斗](perf.txt) 采用 Chromium 156 无头环境、本地服务器、真实 RAF。每组预热 30 帧，再统计 240 个间隔。压力组为 Faraday 的 Lv.20 ATLAS，补至 90 发弹并额外生成爆炸。保留原有动态渲染分辨率，实际画布尺寸见记录。

| 横屏 | DPR | 常规 FPS | 压力 FPS | 压力 P95 ms |
|---|---:|---:|---:|---:|
| 667×375 | 1 | 59.76 | 60.00 | 16.8 |
| 667×375 | 2 | 59.51 | 52.18 | 33.4 |
| 667×375 | 3 | 59.75 | 54.14 | 33.3 |
| 932×430 | 1 | 59.75 | 59.51 | 16.8 |
| 932×430 | 2 | 56.70 | 54.14 | 33.3 |
| 932×430 | 3 | 56.92 | 55.17 | 33.3 |

高像素密度下重负载仍有掉帧。模拟器无法验证实体 iPhone Safari 和 Android 的系统边缘手势、发热、长时负载、WhatsApp 内置浏览器的存储共享或音频策略。未做独立商业品质认证。后续应在真机上重点检查旋转前后按住摇杆、地址栏伸缩和多次双指中断。音乐及音效设计按要求留待后续。

## 复现

在仓库根执行 `python -B review-v71/build.py`，再用 `python -m http.server 4177 --bind 127.0.0.1` 启动。测试使用 Python Playwright、/usr/bin/chromium，录像另需 ffmpeg。另开终端进入 review-v71，按需运行下列命令。测试使用单独的临时浏览器上下文。

```sh
python -B compare.py
python -B map.py
python -B detail.py
python -B navqa.py
python -B migration.py
python -B controls.py
python -B smoke.py
python -B mapperf.py
python -B perf.py
python -B live.py
GAME_SERVER=https://kheng1007.github.io/starship-play/ python -B smoke.py
python -B mobile.py
```
