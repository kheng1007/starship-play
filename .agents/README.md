# Starship 项目技能

上游 [awesome-gamedev-agent-skills 3.1.0](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be)，版本固定为 `2edd54a2af7234030770e862b155057df79988be`。保留 Apache-2.0 LICENSE 和 NOTICE。按上游手工复制方式安装，不需要运行安装器。未向全局目录写入技能或修改用户配置。

## 使用

在含本目录和 AGENTS.md 的分支上，从仓库根启动 Codex 新会话，使用 `/skills` 查看。自然语言任务按 AGENTS.md 路由，也可以直接点名，例如 `$router 只判断触控取消问题需要哪个技能，暂不改代码`。专项任务不默认启动 Game Loop。只在需要时读对应参考资料。不要从仓库父目录、旧工作树或未带配置的分支推断技能可见性。

## 本地适配及审查边界

- router 入口只列 15 个已安装技能。完整上游路由表仅供按需查询。未安装引擎包、发布工具、插件或 MCP。移除 Godot 帧统计脚本、3D 素材流程和无限迭代参考，改用 Web 测量说明。
- game-loop 指引、检查点说明和脚本的全部预设均默认两轮。仅按用户明确要求使用不同的 `--passes N`。保留和舍弃都计数。可选日志会在当前工作目录写入 .game-loop 指针，日志及快照使用专属私有目录，禁止打入运行包。
- web-game-playtest 的 Node 脚本仅在默认 Playwright 浏览器缺失时回退至 /usr/bin/chromium。此环境禁止 file URL，使用受信任的回环 HTTP 服务，限定服务目录和资源来源。入口 URL 检查不会隔离网页的外部资源。测试计划不放秘密，不使用个人浏览器资料。
- 五个辅助脚本做过静态检查。game-docs 读取指定文档及其引用，create-game-assets 读取图片，预览脚本能够写入或覆盖指定文件。仅用可信输入、新建输出位置，避免链接和超大文件。脚本不随技能发现自动执行。更新前比较固定版本和本地适配，重新审查脚本、指令、依赖和许可证。使用 `sha256sum -c .agents/SHA256SUMS` 从项目根检查技能文件完整性。校验和只检测变更，不证明新来源可信。

## 安装验证

- Codex CLI 0.172.0-alpha.2，使用独立临时 CODEX_HOME 启动 app-server，通过 skills/list 强制刷新。首次安装时项目根及开发目录 orbital-lab-v71 下均由 0 变为 15 个启用的 repo 技能，无解析错误。该开发目录仅在开发工作树中。未跑模型自动选技评测。
- Python 3.12.14，Pillow 13.0.0 满足 >=10,<14。文档检查通过，截图尺寸检查及预览表生成通过。合成日志测试从 2 到 1 再到 0，第三次改进被拒绝，恢复及 finish 通过。
- Node 24.22.3，Playwright 1.62.1，系统 Chromium 156。沙箱限制浏览器进程，获准启动后通过本机临时按钮页验证 667×375 触控、932×430 鼠标、文本断言与截图。缺少 Playwright 专用 Chromium 和 FFmpeg 缓存。常规截图无需补装，独立 --video 功能未验证。
- 不启动游戏，不使用游戏存档。测试范围为技能发现和辅助工具，不能作为游戏或真机测试报告。
