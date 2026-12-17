# Unreleased — 2026-12-17

- 适配 dsh-fish-soul 0.19.60（锚点与 0.19.55 兼容）；矩阵通过，备份 ID 20261217145845

- 适配 dsh-fish-soul 0.19.55（ChannelPane 归档分页结构更新，连续对话面板锚点适配）；矩阵通过，备份 ID 20261215044635

- 适配 dsh-fish-soul 0.19.50（锚点与 0.19.43 兼容）；矩阵通过，备份 ID 20261212111749

- 适配 dsh-fish-soul 0.19.43（设置页/会话面板结构更新，X 话题与连续对话面板锚点适配）；矩阵通过，备份 ID 20261208144857

- 适配 dsh-fish-soul 0.19.33（Web 设置页新增桌宠令牌行，X 话题面板锚点更新）；矩阵通过，备份 ID 20261204163230

- 适配 dsh-fish-soul 0.19.25（prompts.js 承接 LIVED 提示词、Web 设置页改为 Fragment）；矩阵通过，备份 ID 20261202142819

- 0.19.2+ 收尾标记变体剥离：〔收尾〕、[收尾]、（收尾）、带空格等不再发到 QQ，并正确识别为 closing

- 接话/追问 prompt 覆盖上游「说完就停 / 一次只接一点 / 别句句反问」习惯，避免自动接话被去 AI 味规则劝成 [不回]

- 适配 dsh-fish-soul 0.19.14；连续性定时器保持引用修复已包含；矩阵通过，备份 ID 20261130041807

- 连续性定时器去掉 unref：DSH 插件运行时下 followup/auto-continue 定时器到点不触发，保持引用后恢复

- 适配 dsh-fish-soul 0.19.13（锚点与 0.19.10 兼容；连续性移植继续生效）；矩阵通过，备份 ID 20261129162607

- 0.19.2+ 重新移植「没回音追问 / 二次追问 / 自动接话」：方法进 behavior mixin，sendReply 挂钩，用户发言撤销定时器

- 适配 dsh-fish-soul 0.19.10（postHistory 锚点兼容新条件）；矩阵通过，备份 ID 20261128165840

- 适配 dsh-fish-soul 0.19.6（与 0.19.4 锚点兼容）；矩阵通过，备份 ID 20261128082324

- 0.19.2+ 出站兜底：sendReply 抛错或返回失败时，直接用已生成正文走 QQ 通道发，避免回复静默丢失

- 适配 dsh-fish-soul 0.19.4（锚点与 0.19.2 兼容）；矩阵通过，备份 ID 20261126172159

- 适配 dsh-fish-soul 0.19.2（gateway 拆成 gateway/gateway-session/gateway-dispatch，search 工具拆到 index-tools）；矩阵通过，备份 ID 20261126154602
- 0.19.2 上游移除了「没回音追问 / 自动接话 / 思考兜底 / 收尾标记」代码路径，对应旧补丁在 0.19.2 上自动跳过，不再报预检失败

- 适配 dsh-fish-soul 0.19.0（上游已内置 meta.prompt；路由 deps/UI 锚点更新）；矩阵通过，备份 ID 20261126050824

- 新增搜索结果两模式：links（默认，只给标题/链接，省 token）与 summary（临时沙箱摘要，失败自动降级 links）
- 设置页 Model → Web Search 增加开关；摘要使用独立 search 模型功能
- Content Exists Risk 自动换新会话：标记旧会话、下一条新建、直接给用户提示（0.18.22+）
- 出站剥离 fish 自己注入的 `【接话】`/`【主动开口】`/`[系统提醒]`，以及 `[不回]` 段落，防止系统提示被复述回 QQ
- 多步 turn 的最后一步 `[不回]` 不再覆盖前面已生成的正经回复（0.18.22+）

- 适配 dsh-fish-soul 0.18.22（dispatch 增加 opts，锚点兼容）；矩阵通过，备份 ID 20261122162807

- 适配 dsh-fish-soul 0.18.14；矩阵通过，补丁备份 ID 20261120055804

- fish_search 网络失败（fetch failed / 5xx）自动重试一次；4xx 和外部取消不重试

# v0.2.1 — 2026-11-18

支持 dsh-fish-soul 0.18.9；CI（0.16.6 / 0.18.2 / 0.18.9）全绿：
https://github.com/FaTionWu/dsh-fish-soul-patches/actions/runs/44328898298

- 适配 dsh-fish-soul 0.18.7：gateway-util import 改为正则匹配（上游新增 normalizeRelayId）
- 0.18.7 矩阵通过（原始/已打补丁/漂移/回滚）
- 0.18.9 矩阵通过；补丁备份 ID 20261118143749

- 出站剥离 system-reminder / DSML / 工具调用标签，防止内部内容发到 QQ
- 新增 internal-markup 补丁与回归测试

# v0.2.0 — 2026-11-17

首个带安全加固与 CI 的版本。CI（Windows，0.16.6 / 0.18.2 / 0.18.4）全绿：
https://github.com/FaTionWu/dsh-fish-soul-patches/actions/runs/43928682660

## 2026-11-17 — crash recovery + security tests + CI

- Fixed false-positive in security source regex (198.18/15 vs 198.51.100)
- Added reverse fixtures for security source rules
- Added pending-transaction recovery: validate backup, restore, verify hashes, manual instructions
- Added SIGKILL mid-apply recovery test and missing-backup test
- Added real localhost HTTP + injected DNS/redirect/size security behavior tests
- Added GitHub Actions matrix for 0.16.6 / 0.18.2 / 0.18.4
## 2026-11-17 — safety/test hardening

- Orchestrator: sandbox preflight, backup, apply, verify, automatic rollback
- `--check / --verify / --health / --rollback / --list` commands
- Patch metadata with dependencies, conflicts, applicable versions, rollback
- Test matrix: original / patched / anchor-drift, plus rollback and idempotence
- Security audit: downloader URL/redirect/fake-IP invariants and boundary tests
- Runtime health: module load, DB table, config, optional `/patches` HTTP probe
- Tested on 0.16.6, 0.18.2, 0.18.4
# Changelog

## 2026-11-17 — initial public draft

- Continuity prompt patches (finish thoughts in the same turn, topic-aware follow-ups)
- First-reply delay
- No-reply follow-up chain (3–9 min random, 30 % second follow-up after 4 min)
- Auto-continue for flat replies (3–8 s, probability + cooldown)
- Reasoning fallback and closing-marker handling
- QQ text rules
- safeDownload fake-IP allowance (198.18.0.0/15)
- Daily X topics (authoritative X accounts + authoritative news, budgeted search)
- Settings UI groups and `/patches` routes
- Patch kit documentation, manifest, example config
