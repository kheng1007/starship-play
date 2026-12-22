# Starship Evolution · 写实战斗音效盲选

仅供试听，未接入游戏。compare.mp3 顺序为 A1 A2 B1 B2 C1 C2 D1 D2 E1 E2 F1 F2。按钮各重复三次，机炮先单发再七连发。burst.mp3 单独对比两种连发。12 个独立 WAV 为 48 kHz、16 bit、立体声。无背景音乐。

|编号|1|2|
|---|---|---|
|A 按钮|短行程轻触|压下后卡扣回弹|
|B 机炮|紧凑干脆，快速复进|低沉重型，枪机后坐|
|C 导弹|快速点火、掠过|发射架解锁、重推力长尾|
|D 装甲|硬质弹开、碎屑|穿入、板材变形与破裂|
|E 爆炸|近场炸裂|低沉闷爆|
|F 主舰|连续二次殉爆|结构开裂、蓄压，约 0.75 秒主爆|

## 权利与来源

全部选用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 标注的录音，允许剪辑、叠加、商用及随游戏发布，无强制署名。下列名单保留作者和原始页面。没有提取商业游戏资源，没有调用付费 API。CC0 是上游音源的权利声明，不保证第三方权利，也不代表整个游戏采用 CC0。

- [Kenney Vleugels · 51 UI sound effects](https://opengameart.org/content/51-ui-sound-effects-buttons-switches-and-clicks) · UI_SFX_Set.zip，click、switch，包内 readme 另明确允许商业使用。
- [rubberduck · 100 CC0 metal and wood SFX](https://opengameart.org/content/100-cc0-metal-and-wood-sfx) · 100-CC0-wood-metal-SFX.zip，hammer、metal、wood。木裂声用于结构断裂层。
- [BlookySpinners · Gopro Rifle Shooting Sound (814012)](https://freesound.org/people/BlookySpinners/sounds/814012/) · [CC0 标注所在检索页](https://freesound.org/search/?q=rifle) · [HQ MP3](https://cdn.freesound.org/previews/814/814012_14111014-hq.mp3)
- [SamsterBirdies · Machine gun reload (363168)](https://freesound.org/people/SamsterBirdies/sounds/363168/) · [CC0 标注所在检索页](https://freesound.org/search/?q=gun+reload) · [HQ MP3](https://cdn.freesound.org/previews/363/363168_5487341-hq.mp3)
- [231189 · paintball gun reload recorded sound Kevin Williams (708619)](https://freesound.org/people/231189/sounds/708619/) · [CC0 标注所在检索页](https://freesound.org/search/?q=gun+reload) · [HQ MP3](https://cdn.freesound.org/previews/708/708619_14732121-hq.mp3)
- [reg7783 · hobby rocket blastoff (730041)](https://freesound.org/people/reg7783/sounds/730041/) · [CC0 标注所在检索页](https://freesound.org/search/?q=rocket+launch) · [HQ MP3](https://cdn.freesound.org/previews/730/730041_2394357-hq.mp3)
- [unfa · Firecracker Explosion (609588)](https://freesound.org/people/unfa/sounds/609588/) · [CC0 标注所在检索页](https://freesound.org/search/?q=explosion) · [HQ MP3](https://cdn.freesound.org/previews/609/609588_1038806-hq.mp3)
- [Rudmer_Rotteveel · Sharp Explosion 4 (of 5) (336011)](https://freesound.org/people/Rudmer_Rotteveel/sounds/336011/) · [CC0 标注所在检索页](https://freesound.org/search/?q=explosion) · [HQ MP3](https://cdn.freesound.org/previews/336/336011_4921277-hq.mp3)

Freesound 许可按检索页每条声音的作者、ID、Creative Commons 0 标签核验，使用其公开 HQ 预览，不是上传者的无损原档。详情页访问受限，未独立核验每位上传者的权属。爆炸主体使用城市爆竹与烟火实录，喷流来自模型火箭。通过重采样、速度曲线、分频、冲击瞬态叠加、立体声短反射和软压缩制作，没有振荡器主音色。

## 每个版本的原料及检测记录

数字对应 Freesound ID，名称对应上述两个素材包中的文件。100/400 ms 为 K 加权双通道最大短窗能量估算，供同组音量匹配，不是整段 LUFS。dBTP 为四倍重采样峰值估计，mono 为折叠至单声道后的 RMS 比。仅做信号检测，实际听感待试听。

```text
A1 click1 switch12 switch9
A2 363168 click2 switch15 switch7
B1 336011 363168 609588 708619 814012 metal_slam_01
B2 336011 363168 609588 814012 metal_close_01 metal_hit_01 metal_slam_01
C1 336011 609588 730041 metal_close_01
C2 336011 363168 609588 730041 metal_slam_01
D1 hammer_04 metal_falling_02 metal_hit_01 metal_hit_04 metal_sheet_05 metal_slam_01
D2 metal_falling_01 metal_hit_03 metal_hit_04 metal_sheet_02 metal_slam_01 wood_breaking_01 wood_breaking_02
E1 336011 609588 730041 metal_falling_01 metal_sheet_01 metal_slam_01 wood_breaking_02
E2 336011 609588 730041 metal_falling_02 metal_slam_01 wood_breaking_01
F1 336011 609588 730041 metal_falling_01 metal_falling_02 metal_sheet_04 metal_slam_01 wood_breaking_01 wood_breaking_02
F2 336011 609588 730041 metal_falling_01 metal_falling_02 metal_sheet_04 metal_sheet_06 metal_slam_01 wood_breaking_01 wood_breaking_02
A1 100/400ms [-15. -21.] dBTP -2.48 tail dB -105 mono 1.0
A2 100/400ms [-15. -21.] dBTP -4.52 tail dB -107 mono 0.99
B1 100/400ms [-15.1 -20.9] dBTP -8.15 tail dB -89 mono 0.97
B2 100/400ms [-15.5 -20.5] dBTP -9.06 tail dB -95 mono 0.96
C1 100/400ms [-16.2 -19.8] dBTP -9.11 tail dB -121 mono 0.98
C2 100/400ms [-16.3 -19.7] dBTP -10.16 tail dB -128 mono 0.96
D1 100/400ms [-15.6 -20.4] dBTP -9.91 tail dB -104 mono 0.98
D2 100/400ms [-15.9 -20.1] dBTP -10.89 tail dB -107 mono 0.97
E1 100/400ms [-15.8 -20.2] dBTP -9.53 tail dB -116 mono 0.97
E2 100/400ms [-16.1 -19.9] dBTP -10.96 tail dB -117 mono 0.96
F1 100/400ms [-16.9 -19.1] dBTP -11.18 tail dB -136 mono 0.94
F2 100/400ms [-17. -19.] dBTP -11.83 tail dB -145 mono 0.94

原始下载 SHA-256
66026b9e39859b85964dbb3ee7a2d1fc46a6a406bb3e97c8b0defee0e25fb369 ui.zip
be6eba63b03409ac0c77787a956b1503a7c186403d04aef9725c52644a4b7878 metal.zip
3036129dc274f381d4b4aac79344dc5aa783986b35d83329ad7383e132af3c08 814012.mp3
5911cde584b0a77ac520a4a00a7f2f9292b7187b3c7f51a2b43beae7a62339e5 363168.mp3
df30d9738ff336153ff86a038d4f0aa494bf0670389a60c7bab6651a872825aa 708619.mp3
2e40cb5648b21f62ce81a8e742a4600fdfecb053eebaa2e2b2ff5c74accbbb06 730041.mp3
871155f41b4ae9da9e0136dbc420cbb03062cfaceb7f49286c23bad6510a5a85 609588.mp3
27178a5d0b8e87b8b4ba9b64230282a415ef9649ad04abb477be9148c8d3c6f4 336011.mp3

```
