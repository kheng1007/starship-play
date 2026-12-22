# V7.4 Final Audio Mastering · 验收记录

RC3 0dee52f → 音频候选 5c6a5e5。Pages 6df5e8c 只新增两个目录。[试玩](https://kheng1007.github.io/starship-play/play-v74-audio/) · [好友版](https://kheng1007.github.io/starship-play/public-beta-v74-audio/)

玩法、数值、素材、解锁和结算代码未重做。两包分别沿用 RC3 对应模式的进度，试玩会写入该模式的存档。新增音乐偏好单独存储。首次点击设置或出战解锁 Web Audio。技能按项目 Router 加载 audio-design、game-feel、performance-optimization、web-game-playtest。

## 试听

[机库 76 BPM](https://kheng1007.github.io/starship-play/play-v74-audio/music/hangar.mp3) · [战斗 104 BPM](https://kheng1007.github.io/starship-play/play-v74-audio/music/combat.mp3) · [危机 120 BPM](https://kheng1007.github.io/starship-play/play-v74-audio/music/boss.mp3) · [音效集](https://raw.githubusercontent.com/kheng1007/starship-play/1cbd3d3f309510c210d9b5885a402c22a0963242/audio-qa/effects.mp3) · [带声录像](https://raw.githubusercontent.com/kheng1007/starship-play/1cbd3d3f309510c210d9b5885a402c22a0963242/audio-qa/loop.mp4) · [制作和权利清单](SOURCES.md)

三首共约 3.35 MB，首次手势后按需解码。音乐默认 50%，音效 75%。音乐切换交叠 1.65 秒，机库窗口间保持同一个播放源。战斗、暂停、虫洞的音乐基准增益分别为机库的 69%、26%、12%。重要事件短暂将音乐和武器降至原增益的 45%。Weapon / Impact / Alert / Reward / UI 进入原 SFX 压缩器，再与音乐合流限峰。最多 16 个 SFX 音源，警报可抢占低优先级。机枪、导弹、激光最短重触发分别 85、160、140 ms，低血量警报 5 s。

## 验收证据

- [线上回归](pages.txt) Chromium 全新会话分别打开标准、Lv10、Lv20、好友入口，验证移动、暂停、继续，标准版装备升级和好友版初始资源。62 + 63 个文件 SHA-256 全部一致。
- [设置](frames/audio.jpg) 与 [暂停](frames/pause.jpg) 667×375 横屏截图确认滑杆、按钮与百分比可见。[自动化](test.txt) 分别静音、音量持久化、旧版及好友静音兼容、模拟广告跳过恢复、低血量抢占和释放、Boss 消灭后回切战斗。第二轮修正旧版静音继承、零音量让位及 interrupted 恢复入口。
- [切换测试](lifecycle.txt) 直接调用配乐切换 12 次，复用单一上下文，交叉淡化时最多两轨，稳定后仅一轨，缓存至多两首。模拟 visibilitychange 检查挂起与恢复。按 48 kHz 双声道浮点估计，最长两首解码约 67 MB，过渡期临时内存可能更高。
- [混音表](meters.txt) FFmpeg EBU R128。机库、战斗、Boss 分别 101.05、73.85、64 秒，积分响度 −13.4、−13.2、−13.0 LUFS。解码后首尾跳变低于各自相邻采样差的 P99。战斗实录跨越两个自然循环。最终录像 −25.9 LUFS，峰值 −8.7 dBFS，所测输出未见削波。波形与仪表不能代替听感验收。
- [实录数据](movie.txt) 932×430，Lv10 VEGA 自动操控真实摇杆及空格，未跳游戏时间。746 击杀、136 连锁计数、Boss 追击与击杀、跃迁、结算、模拟广告完成、升至 11 级、再次出航。战斗帧均 57.51 FPS，峰值 29 敌、158 特效、16 音效声部，无页面异常。浏览器画面与主输出分别录制后按时间戳对齐，开头等待首次手势约 3 秒。录制于静音兼容修正前。
- [压力对比](perf.txt) Linux 无头 Chromium 156，932×430 DPR 1，240 帧，47 敌，峰值 80 / 81 特效。RC3 60.00 FPS → 候选 59.51 FPS，降幅约 0.82%，P95 帧耗时 16.7 → 16.8 ms。自动画质等级分别为 0 和 1，单次短测不能分离音频成本。
- 未覆盖实体 iOS Safari、Android、蓝牙与外放、正式广告 SDK、系统通话打断、长时内存稳定性。未完成真人听审。建议冻结功能并在商用发布前完成这些验证。

复测从本目录运行 Python 脚本。先在仓库根目录端口 4180 启动静态服务。perf.py 需把 git archive 0dee52f orbital-lab-v74 解包到 base/。movie.py 需要 Playwright 录像支持，mux.sh 的起始偏移与时钟修正针对本次录制。线上复测用 GAME_SERVER=https://kheng1007.github.io/starship-play/ python online.py。
