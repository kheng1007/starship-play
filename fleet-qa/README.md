# V7.4 Fleet Audio · 试听候选

[标准](https://kheng1007.github.io/starship-play/play-v74-fleet/) · [好友](https://kheng1007.github.io/starship-play/public-beta-v74-fleet/) · [战斗主输出 MP3](https://kheng1007.github.io/starship-play/fleet-recording/battle.mp3) · [音效来源、修改与署名](https://kheng1007.github.io/starship-play/play-v74-fleet/sfx/index.html)

基于 evolution/final-audio 的 a8c12bc。运行时代码 6b345a8，Pages 5a5a0ee 只新增独立目录。两种模式各自沿用原存档键，正常游玩会保存对应进度。原有三个 BGM 文件和选定的 13 个 MP3 均逐字节核对。未调整游戏数值或引入新依赖。

- A3 按键，B2 机炮，C2 导弹，D2 非致命机炮装甲命中，E3 普通爆炸，F3 追击 Boss 摧毁。其他精英、连锁、护盾保留原有事件。普通爆炸最短间隔改为 145 ms，最终 Boss 使用 F3 一次，避免重复叠响。
- G3 船体普通升级成功，H3 强化失败，I2 船体或装备跨 10 / 20 级，J3 购舰，K1 金币，L1 晶石，M2 普通装备强化成功。槽位固定，无额外安装点击。保存失败、重复选船不触发解锁音。
- 同一个 AudioContext、原总线及压缩器、16 声部优先级。音效仅预取一次，用户手势解码。详情见 [本地记录](log)、[回归](regression)、[线上文件核验](pages.txt)、[线上音频核验](sound.txt)。
- Chromium 横屏触摸模拟，实际点击设置、强化与出战。测试夹具设置余额、等级和随机结果，推进至追击并调用伤害函数击毁 Boss。金币与晶石另有直接触发检查。记录到所有 13 个采样启动，F3 仅一次。约 15 秒录音取自真实浏览器主输出，无后配乐，FFmpeg EBU R128 检测 −17.6 LUFS、−4.3 dBFS 真峰值。浏览器模拟广告跳过静音恢复、静音继承、音量保存、声部抢占释放通过。
- 未验证实体手机、蓝牙、真实广告 SDK、长时负载和真人主观听感。本次使用项目 Router、audio-design、game-feel、web-game-playtest。未重新生成音乐。
