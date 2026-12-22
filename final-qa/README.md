# Starship Evolution · V7.4 Final Quality Pass

[候选版](https://kheng1007.github.io/starship-play/play-v74-rc/) · [好友候选版](https://kheng1007.github.io/starship-play/public-beta-v74-rc/) · [实机浏览器录屏 MP4，3 分 37 秒，无声](https://raw.githubusercontent.com/kheng1007/starship-play/evolution/v74-final/final-qa/loop.mp4)

**建议进入小范围发布候选测试，暂缓正式商用。** 基于 b4cb1a6，原版与 c6ab1d6 的 play-v74 内容相同。首轮集中修正完成，未启动第二轮游戏修改。RC 在首次没有有效档案时读取对应模式旧档，此后只写 rc74. 前缀的进度和备份，不同步回原版。音量和音效偏好沿用原设置。网站只添加 a7d22aa 的两个新目录。

## 决策记录

| 项目 | 初审与处理 | 验收证据 |
|---|---|---|
| 连续消费 | P0 已修。旧版同一时刻两次点击使机枪从 L1 到 L3，80 → 10。忙碌锁、过期按钮检查和 360 ms 防连击后只到 L2，80 → 50 | [新旧实测](public.txt) |
| 船体、装备升级及成长反馈 | P1 已修。船体升级与广告取消强制关窗。取消自动关闭，保留槽位、焦点及滚动。补充可用余额、护甲对比、两种资源缺口和窗口内提示，满级仍可查看 | [测试](upgrade.txt) · [滚动与写入失败](regression.txt) |
| 存档与重置 | P1 已隔离。V7.4 与 V7.3 共用进度，原重置提示会误导。新目录单独写入。读取原版升级后的实际档，RC 再升级并刷新后，旧档逐字不变 | 原有版本的共享风险仍存在 |
| 广告与奖励 | PASS 仅限模拟。成功、取消、失败保级、复活一次、双倍结算防重入。好友包无模拟入口 | [复活](edges.txt) · [双倍奖励](regression.txt) |
| 美术、纵深、舰体比例与材质 | PASS。近景舰体、远景行星及中景结构层次可辨，复用全部星域、战舰及原光照 | [原版取景集](../review-v74/README.md) · 下方同位对照 |
| 武器、爆炸、敌我区分 | PASS。机枪短弹、实体导弹和激光可区分。密集场景 29 敌，录屏跑出 129 次连锁触发 | [战斗状态](movie.txt) |
| Boss 预警、Boost、虫洞 | PASS。3 分钟追击提示、攻击预警、加速尾焰与跃迁保留 | [追击](frames/pursuit.jpg) · [加速](frames/boost.jpg) · [跃迁](frames/jump.jpg) |
| 主菜单、机库、解锁与结算 | PASS。机库作为主菜单，已有锁定条件、进化预览和结算分项。未遍历所有购买组合 | [机库](frames/start.jpg) · [结算](frames/settlement.jpg) |
| 新玩家开局与撤离理解 | P1 待真人验证。好友版有操作教学；普通版依靠短提示和雷达。静止新手档 12.22 秒阵亡，另一档持续走位 30 秒时 100 HP、9 击杀、133 局内金币。没有改动平衡 | [两条输入轨迹](regression.txt) · [教学](frames/guide.jpg) |
| 手机适配 | PASS 限 Chromium 模拟。两机型旋转、双触、取消、暂停和恢复；另用 CDP 设置左右各 47、底部 21 px 安全区，检测六个 HUD 组件无交叠 | [操作](touch.txt) · [安全区](edges.txt) |
| 音乐、音效、同步 | P1 验证缺口。Web Audio 为 running，警报输出有非零信号。未独立确认音乐、真机延迟与混音，不改音频 | [信号](edges.txt) |
| 性能与稳定性 | PASS 限下列样本。未发现可复现的新增战斗回归。需要真机长时间热稳定测试 | [压力数据](perf.txt) |
| 其他装饰 | P2 不做。保留既有视觉层次，不加新粒子、资产和转场 | 同位战斗状态一致 |

建议对首次游玩的真人记录首死时间、首次理解撤离方式及首局回港率。若卡在撤离认知，优先验证首次虫洞可用时的引导。当前两条轨迹不足以支持降低难度或调整价格。既有重置流程把余额设为 0，新档为 80，本轮不调整经济规则。

## 屏幕对照

| 场景 | 原版 | RC |
|---|---|---|
| 船体 L10 | ![](frames/before.jpg) | ![](frames/quote667.jpg) |
| 提交后，原版返回机库，RC 保留窗口（不同战舰） | ![](frames/returned.jpg) | ![](frames/after.jpg) |
| 机枪 | ![](frames/old-gun.jpg) | ![](frames/rc-gun.jpg) |
| 高密度战斗 | ![](frames/old-dense.jpg) | ![](frames/rc-dense.jpg) |
| Atlas 导弹 | ![](frames/old-missile.jpg) | ![](frames/rc-missile.jpg) |
| Boss 爆炸 | ![](frames/old-boss.jpg) | ![](frames/rc-boss.jpg) |

| 更多实拍 | |
|---|---|
| ![失败](frames/held667.jpg) | ![双缺口](frames/missing667.jpg) |
| ![进化](frames/evolved667.jpg) | ![满级](frames/maximum667.jpg) |
| ![机枪](frames/slot1667.jpg) | ![导弹](frames/slot2667.jpg) |
| ![激光](frames/slot3667.jpg) | ![护盾](frames/slot4667.jpg) |
| ![横屏](frames/safe667.jpg) | ![安全区](frames/safe932.jpg) |
| ![近战](frames/boss.jpg) | ![虫洞](frames/rift.jpg) |
| ![结算](frames/settlement.jpg) | ![再次出战](frames/relaunch.jpg) |

## 完整循环和性能

[实录日志](movie.txt) 使用真实 RAF、鼠标拖动摇杆与 Space，加速只用游戏内 Boost。Lv.10 演示档选 Vega，不改血量、坐标、时钟、敌人或战斗规则。第 30 秒 97 击杀，180 秒后追击，193 秒完成战斗，732 击杀、1,879 金币、32 晶石。回港通过模拟激励将船体升级到 L11，再次出战。录像含菜单和载入，Playwright 只录画面。10,074 个 RAF 样本平均 49.67 FPS，P95 33.4 ms，峰值 36 个敌方对象、155 个特效对象。编码及其他自动化任务同时运行，不能作为单独性能基准。

独立压力对照使用 Linux 云端 Chromium 156，第二星域、六批舰队、固定爆炸注入，预热 30 帧后每组采样 240 帧。按相同宽度和 DPR 顺序运行两版。无新增战斗渲染，不把小幅差异解释为提速。

| CSS 宽度 / DPR | V7.4 FPS | RC FPS | RC P95 ms | RC 峰值敌舰 / 特效 / 子弹 |
|---|---:|---:|---:|---:|
| 667 / 2 | 54.75 | 57.83 | 16.8 | 47 / 80 / 13 |
| 932 / 1 | 60 | 60 | 16.7 | 47 / 79 / 14 |
| 1366 / 1 | 47.84 | 48.32 | 33.4 | 48 / 65 / 14 |

[运行数据](perf.txt) · [公网验证](pages.txt) · [无广告版和快速连点](public.txt)。同位截图和长战斗之外的边界测试使用固定步长、测试库存、指定随机结果、满级前置状态和存储异常注入。不是从新档自然升满。没有验证支付、真实广告 SDK、实体 iOS、Android、WebKit、长时发热和真人听感。

## 参考与复现

对照 Steam 官方商店实拍的视觉特点。[Nova Drift](https://store.steampowered.com/app/858210/) 的弹道轮廓、[Star Valor](https://store.steampowered.com/app/833360/) 的舰体留白、[EVERSPACE 2](https://store.steampowered.com/app/1128920/) 的主次光色。没有试玩或验证其操作与具体菜单。CrazyGames 的 Hyperspace 页面返回 403，未能直接对标。没有复制任何参考作品内容。通过项目 router 选择 game-loop、game-ui-ux、web-game-playtest。

修改范围为 progression.js、game.js、index.html、meridian.css 和好友版打包脚本。沿用 Rules.quote、itemDef、refreshHangar、原有保存、升级、动画、广告与结算接口。战斗模块与素材不变。

仓库根目录使用 `python -m http.server 4180 --bind 127.0.0.1`。将 b4cb1a6 的 orbital-lab-v74 导出到忽略目录 final-qa/original。进入 final-qa，使用 Python Playwright 与系统 Chromium。先运行 build.py，再分别运行 upgrade.py、public.py、regression.py、touch.py、edges.py、perf.py。movie.py 需要 Playwright 可找到 FFmpeg，输出 /tmp/loop74.webm，提交视频用 FFmpeg 转为 H.264。线上检查使用 `GAME_SERVER=https://kheng1007.github.io/starship-play/ python online.py`。所有用例使用新浏览器上下文，不访问真人存档。
