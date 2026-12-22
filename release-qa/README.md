# V7.4 RC3 · Final Release Patch

[正常版](https://kheng1007.github.io/starship-play/play-v74-rc3/) · [好友版](https://kheng1007.github.io/starship-play/public-beta-v74-rc3/) · [Lv.10](https://kheng1007.github.io/starship-play/play-v74-rc3/?ads=test&demo=10) · [Lv.20](https://kheng1007.github.io/starship-play/play-v74-rc3/?ads=test&demo=20)

基于 d99b6a1，开发 d4112fc，Pages 04c3735 仅增加两个新目录。使用 RC2 对应模式原有进度键，同浏览器同模式游玩会更新原候选档。未更改存档结构、音效、美术、难度、升级价格、广告接口或掉落表。

## 战斗

实测五艘战舰共 16 个攻击炮位，使用初始 AEGIS 和 Lv.20 的其余四艘。按各炮位实际发射的弹丸和光束计数，不按帧数或伤害计数。混合目标下，每炮位每 10 次射击有 6 次指向追击 Boss 或 Mini Boss，另 4 次指向最近的普通目标。两种 Boss 同时在射程内时优先追击型。只有一类时 10/10，死亡和移出射程解除锁定。转向、遮挡、弹道及武器差异使实际命中伤害占比可能不同。

| 舰体 | 普通金币吸附距离 | 晶石 |
|---|---:|---:|
| AEGIS | 195 | 390 |
| RAPTOR | 226.57 | 390 |
| VANGUARD | 253.5 | 390 |
| VEGA | 235.86 | 390 |
| ATLAS | 253.5 | 390 |

每一档均测试阈值内外 0.01 及边界点，仍须严格小于吸附距离才移动。[记录](targets.txt)

## 结算

| 情景 | 已拾取金币 / 晶石 | 基础保留 | 损失金币 | 最终到账 |
|---|---:|---:|---:|---:|
| 追击 Boss 后阵亡 | 941 / 25 | 470 / 25 | 471 | 470 / 25 |
| Mini Boss 后撤离，双倍完成 | 211 / 5 | 211 / 5 | 0 | 422 / 10 |
| 复活后再次阵亡，双倍完成 | 941 / 25 | 470 / 25 | 471 | 940 / 50 |
| 跳过复活和双倍 | 211 / 5 | 105 / 5 | 106 | 105 / 5 |

以上为 Chromium 隔离档受控场景。直接调用实际伤害、掉落拾取、阵亡和虫洞流程，使用测试广告按钮。未拾取的 5,000 金币及 501 晶石均未入账。XP 原额一次。复活时未结算，广告等待中和完成后重复触发未多发。追击 Boss 死亡即开第二星域，玩家阵亡重载后仍开放。Mini Boss 记录和 RAPTOR 资格须成功撤离。RC2 实际升级档在 RC3 读取后完整匹配。[结算与旧档](settle.txt) · [浏览器实时时钟首局](live.txt) · [本地](local.txt) · [公网](pages.txt)

| 初始 AEGIS | Lv.20 ATLAS |
|---|---|
| ![](frames/fighter.jpg) | ![](frames/siege.jpg) |
| ![](frames/death.jpg) | ![](frames/double.jpg) |
| ![](frames/extract.jpg) | ![](frames/live.jpg) |

受控截图为快速触发，时间可能显示 00:00。另以好友版新档正常等待阵亡、回港升级和再次发射。未验证实体手机、Safari 和真实商业广告 SDK。本次按 router 选用 game-ai、web-game-playtest，未做音频调整。

复现时在仓库根执行 `python -B final-qa/build.py`，用 127.0.0.1:4180 提供静态文件，将 d99b6a1 的 orbital-lab-v74 导出至 release-qa/baseline。进入 release-qa 后依次运行 `python -B check.py`、`python -B check.py settle`、`python -B live.py` 和 `python -B online.py`。线上验收设置 GAME_SERVER 为 https://kheng1007.github.io/starship-play/ 。
