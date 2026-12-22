# THE STAR FLEET · 音频来源与商用记录

本项目为 Starship Evolution 新编 D 小调主题、旋律、和声、配器和节奏。三个录音由 [score.py](score.py) 离线渲染。没有使用参考游戏录音、旋律、付费模型、外购曲库或人声。AI 辅助创作，成品未另行声明为 CC0，版权保护范围及独占性取决于发行地法律。

唯一引入的音源库为 Versilian Studios [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e)，Sam Gossner、Simon Dalzell 等录制，Elan Hickler / Soundemote 等参与采样处理。按该版本 [LICENSE](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE) 的 CC0 1.0 Universal 使用，允许商业使用、编辑、混音和发行，无强制署名。附 [许可原文](VSCO-CC0.txt)、[31 个采样的路径](samples.txt) 和 [SHA-256](hashes.txt)。涵盖圆号、次中音长号、大提琴、震音小提琴、定音鼓、军鼓、低音鼓、中音鼓、锣与镲。只随游戏提供混合成品。

以 Python、NumPy、SciPy 实现简单采样乐器、分层鼓组、弦乐声部、铜管应答、合成铺底与脉冲。按节拍循环写入立体声缓冲，回卷混响尾音、滤除低频直流、软限幅。FFmpeg / libmp3lame 编码 32 kHz、112 kbps 立体声 MP3。无外部 SoundFont、商业虚拟乐器或在线生成 API。未新增安装工具，游戏不分发离线工具。

从 audio-qa 运行 python fetch.py → sha256sum -c hashes.txt → python score.py。需要现有 Python 数值库、FFmpeg 和可写 /tmp。仅当校验通过再渲染，渲染将重建候选目录的三首音乐。

## 实时音效

原 RC3 和本次新增声音均由项目 JavaScript 的 Web Audio 振荡器、确定性噪声、滤波与包络实时合成。未引入外部音效文件。沿用原项目授权范围。以下依次对应 [试听合集](effects.mp3) 的事件组，播放测试直接调用 playSfx，关掉音乐，经游戏主输出录制。

- gun / missile / laser，机枪、导弹和激光。ATLAS 发射另叠低频，VEGA 连射采用短音，实战片段可听 VEGA。
- plink / hit / shield / break，金属命中、船体受损、护盾受击和破裂。
- boom / elite / chain，普通、精英、连锁爆炸。
- contact / lock / acquire / alarm / hullLow，接敌、敌方瞄准、玩家锁定、警报和低血量。
- drive / fault / charge，Boost、升级失败及补给。
- pickup / rare / forge / evolve，金币、晶石、升级成功及进化。
- bossBoom / rupture / collapse / cascade，重爆、破裂、坍塌及尾声。
- warp / extracted / lost / ui，跃迁、撤离成功、死亡和按钮。另有战局距离驱动的虫洞和追击低音，见 director.js。

试听使用 Chromium MediaRecorder Opus 转 MP3，录像使用 Playwright 画面和同场主输出，经 FFmpeg 同步转 H.264/AAC，无后配音乐。
