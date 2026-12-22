# V7.4 · Cinematic Universe

[正常游戏](https://kheng1007.github.io/starship-play/play-v74/) · [Lv.10](https://kheng1007.github.io/starship-play/play-v74/?ads=test&demo=10) · [Lv.20](https://kheng1007.github.io/starship-play/play-v74/?ads=test&demo=20) · [好友版](https://kheng1007.github.io/starship-play/public-beta-v74/)

**存档**　沿用 V7.3 对应模式的键。正常版、两种演示和好友版彼此分开。同一浏览器同一模式跨 7.3、7.4 共用进度，正常游玩会更新它。希望全新体验时请用独立浏览器配置。

## 同机位实拍

点图看原尺寸。pair.py 在 Chromium 内固定模拟步长，直接设定机位、时间与虫洞解锁状态来构造对照。每对截图采集前核对玩家位置、缩放变量 Z、血盾、击杀、局内记录、档案、敌人位置与 HP、子弹位置与伤害。视觉随机量和页面时钟可能不同。场景覆盖两个星域，密集舰队与星体取景使用同一架低血量战机，武器对照使用测试机库。非完整自然通关。

| 场景 | V7.3 | V7.4 |
|---|---|---|
| deep | ![deep](frames/73-deep.jpg) | ![deep](frames/74-deep.jpg) |
| sun | ![sun](frames/73-sun.jpg) | ![sun](frames/74-sun.jpg) |
| ice | ![ice](frames/73-ice.jpg) | ![ice](frames/74-ice.jpg) |
| wreck | ![wreck](frames/73-wreck.jpg) | ![wreck](frames/74-wreck.jpg) |
| gun | ![gun](frames/73-gun.jpg) | ![gun](frames/74-gun.jpg) |
| missile | ![missile](frames/73-missile.jpg) | ![missile](frames/74-missile.jpg) |
| laser | ![laser](frames/73-laser.jpg) | ![laser](frames/74-laser.jpg) |
| fleet | ![fleet](frames/73-fleet.jpg) | ![fleet](frames/74-fleet.jpg) |
| boss | ![boss](frames/73-boss.jpg) | ![boss](frames/74-boss.jpg) |
| rift | ![rift](frames/73-rift.jpg) | ![rift](frames/74-rift.jpg) |
| pull | ![pull](frames/73-pull.jpg) | ![pull](frames/74-pull.jpg) |
| jump | ![jump](frames/73-jump.jpg) | ![jump](frames/74-jump.jpg) |
| bank | ![bank](frames/73-bank.jpg) | ![bank](frames/74-bank.jpg) |

## 压力对照

同一云端 Linux、无头 Chromium 156、Playwright。按 CSS 宽度和模拟 DPR 分组。第二星域加六组编队，持续触发爆炸，预热 30 帧，统计 240 次真实 requestAnimationFrame 回调。首轮桌面降幅 10.1%，第二轮把暗化烘入背景缓存，按设备像素直接绘制，并修复跃迁开头更换背景的问题。以下为第二轮对照。

| 宽度 / DPR | 7.3 FPS | 7.4 FPS | 变化 | 7.4 P95 ms | 存活敌舰 / 特效对象 / 子弹峰值 |
|---|---:|---:|---:|---:|---|
| 932 / 1 | 60 | 60 | +0.0% | 16.7 | 47/80/14 |
| 932 / 3 | 57.14 | 53.73 | -6.0% | 33.4 | 47/79/14 |
| 667 / 2 | 60 | 55.6 | -7.3% | 33.3 | 47/80/14 |
| 1366 / 1 | 57.83 | 47.53 | -17.8% | 33.4 | 48/66/14 |

四组高负载 FPS 等权平均 58.74 → 54.22（−7.7%）。单次桌面组超出目标，开局也从 48.32 降至 35.82。考虑到环境变化，另做桌面 ABBA 交替复测。原始数据见 [基线](base.txt)、[首轮](initial.txt)、[修正后](new.txt)、[桌面交替](desktop.txt)。自动质量档位与实际特效数量会随帧率变化。短样本不代表持续 60 FPS 或真机性能。

## 变更边界

- 对照 46463c9 的 play-v73，仅 index.html、meridian.js、sector.js、craft.js、game.js、rift.js 不同。复用原图和音频，未更换引擎。地标和远景分层投影，环境色以缓存透明轮廓叠加。拥挤时优先保留玩家、精英与 Boss 光效。
- 炮口、弹道、撞击与残骸沿用武器与命中事件。连续激光命中特效设间隔，未改伤害间隔。跃迁沿用 1.55 秒流程，进入时沿用当前天幕。
- Router 按需使用 game-loop、game-visuals、game-feel、audio-design、performance-optimization、web-game-playtest。
- 复测方式为仓库根目录运行 `python -m http.server 4180`，在 review-v74 下使用 Python Playwright 和系统 Chromium 依次运行 build.py、pair.py、smoke.py、bench.py。基线使用 `GAME_PATH=play-v73/ python bench.py`。mobile.py 直接访问公开好友版。
- 未验证实体手机、Safari WebKit、实际扬声器听感、长期发热和完整战役。广告接口未改，未测试真实广告投放。

## 复测与回归

桌面交替顺序为 7.3 → 7.4 → 7.4 → 7.3。高负载分别为 44.31、44.58、53.14、41.98 FPS，两版各两次均值 43.15 → 48.86。开局 40.55 → 37.58。云端仅有 2 CPU 配额，采样波动大，不能据此宣称提速，也不能保证每组降幅都小于 10%。

[成对场景](pair.txt) 全部 13 组匹配，自动撤离进入非死亡结算。[本地](local.txt) 与 [线上](pages.txt) 检查包括新档装备升级（80 → 50 金币）、星域锁定、两档演示船库、键盘移动及好友版新手入口。线上检查同时逐文件比对 SHA-256。[横屏模拟](mobile.txt) 使用 Chromium 的设备参数。
