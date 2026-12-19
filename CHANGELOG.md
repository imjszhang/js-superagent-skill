# Changelog

## 0.11.8 — 2026-12-19

- Respect the private JS Mesh interpreter pin when binding components and installing managed services. Reject an external Node rebind even on the same major version.
- Route managed Longrun entry points through the bound Node. Preserve safe stop and uninstall when the selected interpreter drifts. Standalone projects retain their existing compatibility rules.

## 0.11.7 — 2026-12-17

- Add same-major Node.js backward/forward compatibility in `skills/js-superagent-skill/scripts/components.mjs`: when the active runtime shares the bound Node major version (for example across Homebrew `node@24` patch/minor upgrades) and satisfies every bound component's `engines.node` range, `verifyBinding()` and `inspectComponents()` transparently run with the live `process.execPath`, handle deleted Cellar `nodeExecutable` paths without raw `ENOENT`, and report `nodeDrifted: true`, `boundNodeExecutable`, and `boundNodeVersion` for diagnostics.
- Extend `{ allowDriftedTeardown: true }` in `components.mjs` (`service stop` / `service uninstall`) to fall back to the live `process.execPath` even on cross-major Node drift, missing bound Node binaries, or `engines.node` mismatches so controlled service teardown and rebinding never deadlock.
- Document same-major Node compatibility, drifted-Node teardown, and preferring stable Node symlink paths over ephemeral versioned Cellar paths in managed `jobs:settings` profiles (`references/setup.md`, `references/operations.md`, and `references/managed-pipelines.md`).

## 0.11.6 — 2026-12-13

- Break the drifted-binding upgrade deadlock cleanly and fail-closed: allow ONLY `service stop` and `service uninstall` (in `components.mjs exec`, `project-agent.mjs`, `longrun-service.mjs`, and opt-in `{ allowDriftedTeardown: true }` for host wrappers) to execute against an in-place drifted bound package when its canonical `packageRoot`, package name, manifest, and entrypoint remain valid; keep `service install/start/restart`, `run`, `serve`, `watch`, `tick`, `knowledge sync`, and `bind --replace` (while services remain registered) strictly fail-closed.
- Add managed generic `js-longrun` wrapper `skills/js-superagent-skill/scripts/longrun-service.mjs` enforcing `components.mjs` bindings, default `~/.js-superagent-skill` binding home, pinned `--entrypoint`/`--entry-args`/`--node`, and **in-process** `js-longrun/cli` `runCli(...)` execution (same PID as launchd, never spawning a child process).
- Fix `existing-service-local` false positive in `components.mjs` so projects with a global/non-local `js-longrun` service registration and no project-local `node_modules/js-*` packages are not misclassified as local-only, while genuine legacy local-package deployments remain strictly protected.
- Explicitly list `js-superagent` `0.18.0-alpha.6` and `0.18.0-alpha.7` in `compatibility.mjs` alongside `0.18.x` forward compatibility; align docs, `devDependencies`, and CI with published `js-superagent@0.18.0-alpha.7` (`alpha` tag; fresh `init` lands directly at schema 18; `latest` remains `0.18.0-alpha.5`) and `js-longrun@0.2.0-alpha.9` (`alpha` tag; macOS symlinked `--runtime-home` fix, `entryArgs` in `service status`, minimal deduplicated launchd `PATH`; `latest` remains `0.2.0-alpha.8`).

## 0.11.5 — 2026-12-12

- Accept the `js-superagent` `0.18.x` line (`>= 0.18.0-alpha.0`, schemas 14–18) via `isSupportedRuntimeVersion` and SemVer matching in `compatibility.mjs` and `components.mjs`, while still rejecting `0.19.x`, pre-`0.18.0-alpha.0` builds, malformed SemVer strings, and schema `19`.
- Document `js-superagent@0.18.0-alpha.5` driver forward compatibility (Codex history `>= 0.166.0-alpha.5.1`, Cursor CalVer `>= 2026.11.05-86047df`, DSH SemVer `>= 0.2.1-rc.5` with immutable per-session `cordis.patch.yml` bindings) in `skills/js-superagent-skill/references/operations.md`, `skills/js-superagent-skill/references/setup.md`, and `docs/compatibility-0.18.md`.
- Pin `devDependencies` and GitHub Actions to published `js-superagent@0.18.0-alpha.5` (`alpha` and `latest` on npm) paired with `js-longrun@0.2.0-alpha.8`.

## 0.11.4 — 2026-12-08

- Add exact `js-superagent@0.18.0-alpha.4` compatibility with unchanged schema 18 and `js-longrun@0.2.0-alpha.8`; the SDK adds optional `holdSlot?: boolean` on `kind: 'command'` profiles to retain the parent slot while waiting without changing `profileDigest` when omitted.
- Document the managed host pipeline pattern in `skills/js-superagent-skill/references/managed-pipelines.md`, including single-machine exclusive `holdSlot: true` usage and `maxWorkers > 1` boundaries using an independent fictional example.
- Keep stopped-project deployment and live channel acceptance separate; installing or upgrading this skill does not modify consumer schedules, replay failed tickets, or migrate runtime state.

## 0.11.3 — 2026-12-06

Published as stable skill [v0.11.3](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.3). The exact source, annotated tag, separate main/tag CI and original installation assets have been verified; see the [publication record](docs/compatibility-0.18.md#0113--0180-alpha3-publication). Project deployment and live delivery remain separate checks.

- Add exact `js-superagent@0.18.0-alpha.3` compatibility with unchanged schema 18 and `js-longrun@0.2.0-alpha.8`; the SDK owns its Codex isolation preflight fix.
- Update the pinned development dependencies and component inventory to distinguish the SDK's npm `alpha` and `latest` tags; verify optional Feishu SDK `1.77.0` package resolution.
- Pass the exact-package Skill suite 60/60 on Node 24.22.1 and 22.13.0. Stopped-project deployment and live channel acceptance remain separate steps; this release does not replay requests or change consumer schedules.

## 0.11.2 — 2026-11-30

Published as stable skill [v0.11.2](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.2). The exact source, annotated tag, separate main/tag CI and original installation assets have been verified; see the [publication record](docs/compatibility-0.18.md#0112--0180-alpha2-publication). Project deployment and live delivery remain separate checks.

- Add exact js-superagent 0.18.0-alpha.2 compatibility with unchanged schema 18 and js-longrun 0.2.0-alpha.8; unknown subsequent versions remain rejected.
- Document shared route-field repair, authorized branch changes and trusted routing-call diagnostics without implementing routing or scheduling in the skill.
- Keep component publication, stopped-project deployment and live channel acceptance separate. No historical request replay or consumer schedule change.

## 0.11.1 — 2026-11-30

Published as stable skill [v0.11.1](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.1). The original source, annotated tag, main/tag CI, installable archive and checksums have been verified; see the [publication record](docs/compatibility-0.18.md#0111--0180-alpha1-publication). Runtime components remain alpha releases, and project deployment is separate.

- Add exact js-superagent 0.18.0-alpha.1 compatibility with unchanged schema 18 and js-longrun 0.2.0-alpha.8.
- Explain the distinction between committed work-result facts and execution cleanup ownership; keep ordinary process observation and explicit context reads unchanged.
- Installation does not migrate schema 18, replay notifications or change a consumer schedule. Candidate checks, publication and deployment remain separate stages.

## 0.11.0 — 2026-11-30

- Add exact js-superagent 0.18.0-alpha.0 / schema 18 knowledge compatibility and js-longrun 0.2.0-alpha.8 integration.
- Document event-scoped result coordination, capability checks, historical diagnostics and stopped-project upgrade without replay or deadline reset.
- Keep business queues, task cadence and periodic reconciliation owned by their existing components. Candidate validation and publication are recorded separately.
- v0.11.0 is published with its original verified installation archive and annotated tag. The exact-package full skill suite passes 60/60; the locked development baseline remains 56 passed and four opt-in skips. See the [publication and compatibility record](docs/compatibility-0.18.md); this documentation update does not change the released installation tree.

## 0.10.0 — 2026-11-30

- 增加 js-superagent `0.17.0-alpha.0` 与 schema 17 的精确兼容；阶段预算由 SDK 统一实现，技能不另建时钟或执行器补丁。
- 说明停服迁移旧作业窗口、保留历史 deadline 和预览上限、禁止旧写者及降级边界；不保留预算旧模式开关。
- 与 js-longrun `0.2.0-alpha.7` 验证同一准确组件绑定、schema 17 知识同步和只读观察。候选测试、发布、本机升级和真实通道验收分别记录。
- v0.10.0 已发布；正式组件归档、签名与来源、技能安装归档及 main/tag CI 的核验结果见 [兼容记录](docs/compatibility-0.17.md)。发布记录更新不改变安装树或移动标签。

## 0.9.0 — 2026-11-29

- 增加明确请求路由的标准配置与维护说明，区分路由接受、宿主业务入队和最终结果；路由、冲突和执行预算继续由 SDK 管理。
- 准确兼容矩阵增加 js-superagent `0.16.0-alpha.0` 的 schema 14/15/16，与 js-longrun `0.2.0-alpha.6` 使用同一标准绑定；未知版本和 schema 17 继续拒绝。
- 补充独立消费者的路由能力拒绝、单次接单、重放去重和 schema 16 知识同步验证。离线兼容验收、组件发布与项目部署分别记录，升级技能不自动替换运行组件或改变业务周期。
- 同一干净两包消费者的 Node 24 与最低 Node 22.13 完整检查均为 60/60、无跳过；归档身份和验证边界见 [兼容记录](docs/compatibility-0.16.md)。

## 0.8.7 — 2026-11-29 (candidate)

- Add exact js-superagent 0.15.0-alpha.23 layout compatibility, preserving all earlier mappings and rejecting unknown alpha.24. Pair it with the unchanged js-longrun 0.2.0-alpha.5.
- Keep Codex protocol handling in the runtime: compaction metadata is extensible, while method/type, request identity, active scope and required consumed fields remain validated by the SDK. The skill adds no driver workaround.
- Pin published-package CI to alpha.23; the candidate, registry publication, target deployment and real notification receipts are separate acceptance stages.

## 0.8.6 — 2026-11-29

- Add exact js-superagent 0.15.0-alpha.22 layout compatibility while preserving the earlier supported layouts and rejecting unknown versions.
- Exercise alpha.22 with js-longrun 0.2.0-alpha.5 through standard binding, public observer/reconciliation and independent consumer contracts. The runtime owns the Codex classification-session compaction fix; the skill does not implement a driver workaround.
- Keep the 30-second reconciliation policy independent of a consumer's business interval. Publication, deployment and original-notification recovery remain separate checks.

## 0.8.5 — 2026-11-29

- Add exact js-superagent 0.15.0-alpha.21 layout compatibility and verify the public observer/reconciliation contract with js-longrun 0.2.0-alpha.5.
- Keep installation inspection read-only and distinguish unobserved reconciliation capability and freshness from package presence.
- Document periodic state reconciliation independently of business cadence, split observation/projection diagnostics, identity-safe recovery, and lost-event acceptance.
- Preserve standard component bindings and consumer-owned business state; release this skill after the exact component packages and clean-consumer checks are verified.

## 0.8.4 — 2026-11-29

- Add exact js-superagent 0.15.0-alpha.20 knowledge/schema and material-layout compatibility; unknown versions remain rejected.
- Validate the candidate through the standard component resolver and binding with js-longrun 0.2.0-alpha.4, preserving the existing scheduling contract and minute intervals.
- Keep state ownership and deployment intent unchanged: component scheduling and Codex startup fixes belong to the runtime; upgrading this skill alone does not install or enable them.
- Point published-candidate CI at alpha.20; release this skill only after that exact runtime is available in the npm registry and candidate compatibility checks pass.
- Record clean-candidate package identity, generic compatibility results and rollback boundaries in [the alpha.20 verification note](docs/compatibility-alpha20.md).

## 0.8.3 — 2026-11-28

- Document js-longrun 0.2.0-alpha.4 minute intervals with a five-minute minimum and exclusive hour/minute fields.
- Add five-minute fixed-interval and half-hour after-settlement examples, preserving existing hour definitions and frozen schedules.
- Explain service check frequency, component capability validation and independent weekly run quotas when deploying minute-based tasks.

## 0.8.2 — 2026-11-28

- Require an independent Lark/Feishu App per project; global component reuse does not share channel identity or event delivery.
- Document read-only App ownership inspection, persistent ownership after service shutdown, and safe transfer without resetting tasks, approvals or history.
- Add a synthetic same-App conflict rehearsal covering stopped projects, separate chats, retained paused reviews and the absence of protection in older runtimes.
- Add exact js-superagent 0.15.0-alpha.19 knowledge/schema and material-layout compatibility, with published-candidate CI coverage and continued rejection of unknown versions.

## 0.8.1 — 2026-11-28

- Use an OS-backed component binding lock so crashed or rebooted writers cannot leave a new binding operation permanently blocked; retain a persistent protocol marker to exclude incompatible legacy writers.
- Verify global component discovery, SDK loading and existing bindings are unaffected by hostname changes or unavailable hostname diagnostics.
- Exclude npm-run project-local PATH bins from global discovery and assert candidate compatibility tests use the exact selected runtime.
- Document stable process identity across all runtime claims and conservative recovery of ambiguous legacy records.
- Add exact js-superagent 0.15.0-alpha.18 layout compatibility, with isolated knowledge, material and wrapper regressions against the published candidate.
- Validate the deployment combination with js-longrun 0.2.0-alpha.3; preserve project identities, knowledge, grants, tasks and service intent.

## 0.8.0 — 2026-11-28

- Default new deployments to compatible globally installed components, while preserving existing services and explicit project-local bindings.
- Share manifest-only discovery and public-export loading across installation inspection, coordinator knowledge and the project startup wrapper.
- Record project-specific machine bindings for Node and component paths, exact versions and manifest digests; reject drift instead of silently changing runtime.
- Verify the selected longrun peer and optional Feishu SDK resolve consistently, and provide a bound CLI entry for generic longrun use.
- Document state-preserving local-to-global migration, host SDK adaptations and coordinated upgrades of shared installations.
- Add isolated regression coverage for global/local selection, binding integrity, dependency closure, project isolation and startup without an interactive PATH.

## 0.7.7 — 2026-11-27

- Add exact js-superagent 0.15.0-alpha.17 knowledge/schema and material-layout compatibility; reject unknown alpha.18.
- Document DSH execution-path auditing, project-owned pinned installs, scoped dependency overrides, and frozen-session upgrade boundaries.
- Keep the older development baseline and validate the new candidate separately before deployment.

## 0.7.6 — 2026-11-27

- Add a maintenance guide for project task overviews, ticket business history and current execution, preserving component ownership, observation times and unknown historical attribution.
- Keep installation inspection manifest-only while reporting missing host-facts components and unobserved capability/synchronization; classify explicitly obtained public capability results separately from the knowledge schema matrix.
- Cover old SDKs, synchronization diagnostics, final-query failure receipts, access revocation and state-preserving upgrade acceptance without adding services or copying live progress into knowledge.
- Add exact js-superagent 0.15.0-alpha.16 compatibility for knowledge schema 14/15 and material package layout, reject unknown alpha.17, and preserve the older development baseline.
- Document the js-longrun 0.2.0-alpha.1 integration combination, upgrade ordering and final-query receipt wording without implying npm publication or live-channel validation.

## 0.7.5 — 2026-11-25

- Explain skill capabilities, deployment stages and goal-based setup choices before guiding first use.

- Improve deployment onboarding with project-specific capabilities, verified task intake and result locations, and everyday follow-up examples.
- Guide the first authorized use through execution and result verification, preserving deployment-only scope and existing task identity.

## 0.7.4 — 2026-11-16

- Add exact js-superagent 0.15.0-alpha.15 knowledge/schema and material-layout compatibility; reject unknown alpha.16.
- Document stable process identity verification after a normal upgraded restart and retain explicit legacy-locality recovery boundaries.
- Preserve knowledge, grants, task state, wrappers and pinned development dependencies.

## 0.7.3 — 2026-11-16

- Add exact js-superagent 0.15.0-alpha.14 package compatibility for knowledge schema 14/15 and public material capabilities; reject unknown alpha.15.
- Preserve existing knowledge, runtime rules, configuration and pinned development dependencies.

## 0.7.2 — 2026-11-16

- Add exact js-superagent 0.15.0-alpha.13 knowledge/schema and material package compatibility, retaining older validated layouts and rejecting unknown versions.
- Explain verified Worker input consumption, host unread-input fault notices and explicit recovery of the original ticket; preserve grants, sessions, budgets and retry limits.
- Distinguish controlled fault-injection checks from real Feishu delivery, and history-first intake from delayed WebSocket delivery during upgrade acceptance.

## 0.7.1 — 2026-11-15

- Validate the exact js-superagent 0.15.0-alpha.12 package layout for coordinator knowledge and material capabilities.
- Preserve existing knowledge, grants, wrappers and recovery boundaries; this compatibility update does not change configuration or retry counts.

## 0.7.0 — 2026-11-15

- Add longrun task-layout and independent runtime-management guidance, preserving existing task roots, frozen runs, host wrappers, operation locks and original service intent.
- Use longrun’s own watcher/timer management and read-only health observations without changing js-superagent, js-agent-runtime or the Feishu callback owner.
- Extend the read-only installation inventory with declared longrun configuration and management exports; never infer service readiness or import runtime code.
- Preserve exact js-superagent 0.15.0-alpha.10 / alpha.11 knowledge and material compatibility, with isolated regression coverage.
- Document explicit old-service cutover, post-write rollback limits, separate timer/card/settlement acceptance and candidate installation provenance.

## 0.6.8 — 2026-11-13

- Add exact js-superagent 0.15.0-alpha.7 compatibility and callback-invalidation recovery guidance. Preserve request identity, existing grants and explicit recovery of earlier failures.

## 0.6.7 — 2026-11-13

- Explain retained pre-ticket Feishu topic supplements without changing mention authority, batching, material grants or historical replay.
- Document bounded assessment-context refresh, original-request recovery and verified wrapper/child shutdown before restart or upgrade.
- Add the exact js-superagent 0.15.0-alpha.6 package layout and retain prior layout checks; keep configuration and dependency choices unchanged.

## 0.6.6 — 2026-11-13

- Correct Feishu grant identity checks to inspect `scope_type`, while recognizing equivalent client `type`/`tokenType` fields; never count user grants as bot permissions.
- Require actual bot API verification alongside grant checks when an identity field is absent; retain the existing runtime compatibility and configuration.

## 0.6.5 — 2026-11-13

- Add the exact js-superagent 0.15.0-alpha.5 layout with schema 14/15 and keep prior layouts; unknown versions remain rejected.
- Require bot application permission checks and actual group/thread history reads during Feishu deployment, upgrades and recovery; user authorization does not prove bot history access.
- Separate read-only diagnosis from recovery: inspect persisted failures, cursor backlog and subscriptions before resuming, without runtime initialization, replay or health-state mutation.
- Verify real mentions, disconnected group-message catch-up, non-mention follow-ups on active/subscribed threads, original-group replies and live/history deduplication through existing runtime paths, without new configuration switches.

## 0.6.4 — 2026-11-13

- Add the exact js-superagent 0.15.0-alpha.4 layout with schema 14/15, retaining older compatibility and rejecting unverified versions.
- Check group intake, sender admission, material readers and the actual output destination together; verify current uncommitted content and the reply in the originating group.
- Document alpha.4 material binding failures without adding configuration options: selected defaults or explicit materials must bind, while tasks without selected materials retain ordinary execution.
- Preserve old ticket history and inspect in-flight bindings before changing material settings; installation and configuration changes do not authorize replay.

## 0.6.3 — 2026-11-11

- Add the exact js-superagent 0.15.0-alpha.3 package layout with schema 14/15, preserving every previously supported package/schema pair.
- Distinguish fixed host ticket receipts from material reports when verifying the runtime fix for receipts incorrectly withdrawn as a Worker starts.
- Keep post-completion explanation corrections in the reply without reopening tickets or rewriting historical reports; ordinary status questions do not trigger recovery.

## 0.6.2 — 2026-11-11

- Add the exact js-superagent 0.15.0-alpha.2 package layout with schema 14/15 to the compatibility matrix, retaining all previously supported versions.
- Clarify that stale material reports provide explicit historical metadata; a current investigation must read authorized material again rather than reuse old report content.

## 0.6.1 — 2026-11-11

- Support the exact js-superagent 0.15.0-alpha.1 package layout with schema 14/15, retaining 0.15.0-alpha.0 and the earlier 0.14.0-alpha.1–alpha.4 compatibility matrix.
- Exercise both supported 0.15 material layouts through the candidate-package tests; unknown package/schema combinations remain rejected.

## 0.6.0 — 2026-11-11

- Add explicit project material deployment, bounded current reads, workspace preparation, local adoption and frozen-task ownership guidance.
- Preserve coordinator-only knowledge and require separate material authorization, source identity and output destination configuration.
- Support the 0.15.0-alpha.0 package layout with schema 14/15 while keeping the earlier alpha.1–alpha.4 schema 14 matrix and refusing unknown combinations.
- Keep installation inventory read-only and require public capability checks before enabling materials.

## 0.5.3 — 2026-11-11

- Support the verified js-superagent 0.14.0-alpha.4 package layout while preserving earlier compatible versions.
- Distinguish candidate recovery from failed-ticket recovery and document bounded final-report continuation with complete conversation acceptance checks.

## 0.5.2 — 2026-11-11

- Support the verified js-superagent 0.14.0-alpha.3 layout for conversation-based candidate recovery while preserving earlier compatible versions.
- Document recovery of original requests through the operator conversation without creating replacements.

## 0.5.1 — 2026-11-10

- Allow the verified js-superagent 0.14.0-alpha.2 package layout for coordinator knowledge synchronization, retaining alpha.1 support and schema checks.
- Preserve existing knowledge, prompts and service startup behavior when deploying the assessment recovery fix.

## 0.5.0 — 2026-11-10

- Add project-local runtime `knowledge/`, with one Markdown document per coordinator-only knowledge entry and a default project overview template.
- Add deterministic, revision-checked synchronization that preserves Worker prompts, shared knowledge and existing coordinator guidance.
- Add a native service CLI wrapper that synchronizes before startup/restart, including login starts; no runtime package modification or hot reload.
- Document existing-service migration, author edits, size limits and business-context acceptance.

## 0.4.0 — 2026-11-10

- Add project-aware first-use guidance after installation and deployment, including a concrete suggested next message.
- Distinguish installation-only, verified empty deployments, existing drafts/tasks, blocked setup and unknown readiness.
- Recommend from project inputs and actual capabilities; continue work already authorized instead of returning to an onboarding menu.
- Include the guidance in the installable skill and explicitly invoke it from the README installation recipe.
- Add reproducible offline onboarding scenarios and independent behavioral validation; preserve existing tasks and runtime dependencies on upgrade.

## 0.3.0 — 2026-11-10

- Center the skill on a Project Agent that maintains ongoing project tasks.
- Add a task brief, version-tested example definitions, and design-to-operation handoff.
- Define cadence changes, in-flight preservation, pause/resume/disable, re-review and retirement workflows.
- Add isolated lifecycle tests and independent scenario reviews; keep private host data out of public artifacts.
- Upgrade only skill files; no runtime package upgrade or production-state migration.

## 0.2.1 — 2026-11-10

- Fix inspector CLI entry detection when installation paths traverse filesystem aliases (for example macOS temporary directories).
- Validate the copied skill independently of repository files. Use this version instead of 0.2.0.

## 0.2.0 — 2026-11-10

- Move the installable payload to skills/js-superagent-skill/; repository tests, release checks and history remain at the root.
- Installation paths change: copy only the payload directory. Keep host provenance outside the installed skill.
- Runtime guidance and inspection behavior are unchanged; no production-state migration.

## 0.1.1 — 2026-11-10

- Add explicit skill version metadata, VERSION, changelog and version consistency validation.
- Define immutable Git tags, SemVer rules and host installation provenance.
- Keep runtime operation guidance unchanged; no dependency or production-state migration.

## 0.1.0 — 2026-11-10

- Initial project operator skill for dependency installation, task design, Feishu reviews and runtime maintenance.
- Read-only installation inspector with import-only package support and regression tests.
