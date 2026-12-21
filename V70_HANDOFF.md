# Issue #8 · V7.0 分阶段交接

分支 evolution/v70，未发布。基线 main 5e79bcfcbf679e17c2a1c259c92595fbdf2ab814。对照 PR #7 fd8881e，运行目录仅多 game.js 的确认重置补丁。保留首页、play-v671 和旧 PR。

1. orbital-lab-v70 从含补丁版复制。game.js、progression.js、index.html 独立版本标识、音量、v70 主档、备份与模拟档。首次按顺序只读导入 v671（含零进度重置）、v67 和更早档。沿用确认重置，先写备份再写主档，失败尝试还原备份。review-v70/baseline.py 对照线上旧包。

本地在仓库根运行 `python -m http.server 4176 --bind 127.0.0.1`，打开 /orbital-lab-v70/。回归用系统 Chromium 与 Python Playwright。线上旧包核验用 `GAME_SERVER=https://kheng1007.github.io/starship-play/ GAME_PATH=play-v671/ python -B review-v70/baseline.py`。

续接时重读 Issue #8 和评论。顺序为操作、第一星域远程反挂机样机、数据驱动双星域、第四和第五舰、八首领、跨图经济与完整验收。遵守 PR #7 的 SHIP_ART_STANDARD.md。未验收前不要发布或合并。

2. controls.py 两种尺寸通过，基座与帽及触区放大 10%，4 秒冲刺 10 秒恢复 3 秒锁定。game.js 补全全局中断与重新接管，deck.css 隔离 HUD。旧线上 33 文件与 main 一致。实体 iPhone 待测。
3. artillery.js 实装锁线、穿越、撤出。pass.py 第一舰 375 射程，对岸 495，实际护盾 65→17，反击扣敌舰63。完整矩阵待测。
4. 双星域、五舰、八首领与星图 / 日志已集成。drydock.js / rules.js / craft.js / game.js 等。hardpoints.py 155520 挂点，routes.py 240 种直飞样本，idle.py 覆盖 1/3/10/20min；原地零入账，绕圈可能持续积货。经济和公测验收继续。

5. 发布状态覆盖开头的阶段记录。main 的 fe3e9bd15e7c46bedf9d6d0d2cd935b89a0737f8 只新增 play-v70 与 public-beta。正常版从旧进度只读迁移，测试版与公测版分开存储。review-v70/build.py 从 orbital-lab-v70 及 beta 模板可重复构建后者，输出到 review-v70/out/public-beta。对外版本不加载任何广告提供商。最终运行包与开发目录、生成结果分别逐文件比对。详见 review-v70/README.md。未自动合并。下轮先核对 Issue 评论与两个发布目录的版本，再复查实体 iPhone 浮窗、Android WebView 以及高压掉帧，勿覆盖旧版。
