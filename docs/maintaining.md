# 维护与发布

[返回 README](../README.md)

## 版本管理

技能使用独立 SemVer，不跟随 js-superagent 或 js-longrun 的包版本。VERSION、package.json、package-lock.json 和 SKILL.md 的 metadata.version 必须一致，CHANGELOG.md 记录每次变化。

- PATCH：修正文档、诊断或兼容性，不改变使用合同。
- MINOR：新增操作流程或工具能力。
- MAJOR：不兼容的入口、安装格式或行为变化。0.x 阶段的不兼容变化提升 MINOR 并说明迁移要求。

更新时同步版本字段及 changelog，运行 `npm run check`，提交后创建带注释的 `v<版本>` 标签并同步。标签不移动；有修正就发布新版本。`RELEASE_TAG=v0.5.0 npm run check:version` 可校验标签对应关系。GitHub CI 检查每次提交和标签。此技能不是 npm 包，版本标记不执行 npm publish。

宿主安装记录单独放在宿主管理目录（例如 `skills/installations/js-superagent-skill.json`），不放入技能内容目录；记录包含 version、sourceTag、sourceCommit 和文件 SHA-256。升级前验证旧清单，遇到本地修改先合并，不能覆盖；随后按指定标签复制资源并重新生成原生入口。使用尚未发布的工作树候选时明确记录 candidate 状态、基线提交、改动摘要与文件哈希，sourceTag 留空，不声称来自不存在的标签。回退使用旧标签重新安装技能文件，不回滚业务状态库或运行包。安装技能的新版本不自动升级其管理的依赖。

## 仓库分层

```text
skills/js-superagent-skill/   可安装技能：SKILL.md、agents、references、scripts/、assets、LICENSE
docs/                       架构与维护说明（不安装）
scripts/                    仓库开发与版本校验工具
test/                       仓库测试（不安装）
.github/                    CI（不安装）
README.md                    项目说明（不安装）
VERSION / CHANGELOG.md       版本及历史（不安装）
package.json / LICENSE       项目元数据与许可
```

安装只复制技能目录；版本随 SKILL.md 的 metadata.version 分发。仓库校验工具、测试、项目说明、变更历史和宿主安装清单都不属于技能运行内容。0.1.x 的仓库根技能目录迁到上述路径，旧安装副本中的 VERSION、CHANGELOG.md、INSTALLATION.json 应在验证未被修改后迁出或清理；安装清单保留在宿主管理目录。

README 和 docs 是仓库说明，不随技能安装。仅修改这些文件时无需重发技能版本；修改可安装目录时按上述规则更新版本、变更记录和宿主安装清单。

## 长期任务流程验收

0.3.0 增加 Project Agent 的设计、运行交接、定义变更和退役流程。技能内 `assets/task-brief.md` 是可填写的任务约定；两个 `.task.json` 是本地输入类型的起点，需要按项目改 ID、输入、时区和规则。它们不是已授权任务，也不会在安装时运行。

开发环境运行 `npm ci --ignore-scripts && npm run check`。开发依赖固定到公开 js-longrun/js-superagent 版本，用隔离目录检验示例创建、只读计划、状态控制、冻结定义和多任务隔离；这些依赖和测试不随技能安装。独立 Agent 场景评审见 [行为验证](behavioral-validation.md)。离线验证不能代替真实模型、飞书或后台验收。

宿主事实的维护合同在可安装的 [运行事实指引](../skills/js-superagent-skill/references/context-facts.md)。安装检查始终只读清单，`hostFacts` 报告缺失组件与尚未观察的能力/同步；不导入依赖或初始化 SDK。`hostFactsCompatibility` 只分类已取得的公开协议观察，不放宽 knowledge 的准确版本/schema 矩阵。测试覆盖缺失依赖、伪造导出和未来版本不误报支持、有效/未知 capability 区分，以及安装后相对文档链接。对候选运行包的发布、目标项目接入和真实消息验收分别留证。

0.4.0 新增首次使用与部署交接，维护源为技能内 `references/onboarding.md`，入口、安装、任务与运行维护流程引用同一份规则。安装指令要求显式加载该指引；复制技能文件本身不会自动触发引导。升级已有项目时沿用任务和进度，不重新初始化，也不升级运行组件。

0.5.0 增加协调者专属知识目录与启动包装入口。兼容工具固定验证 js-superagent 0.14.0-alpha.1：只读预演依赖该版本内部 PromptRegistry/SQLite，写入使用公开接口，服务通过公开 cliPath 安装。改变支持版本时重跑知识隔离、文件增删、冲突和启动回执测试。真实宿主知识与凭据不进入技能仓库。

0.6.0 增加材料部署与恢复指引。版本/schema 矩阵统一维护在可安装的 `scripts/compatibility.mjs`；安装检查只提示兼容布局，运行能力从公开 SDK 读取。开发依赖继续覆盖旧 alpha.1。使用 `JS_SUPERAGENT_CANDIDATE_PACKAGE=/绝对路径/候选包 npm test` 对新精确构建重复知识及材料配置测试；候选测试从该目录的 package.json 导出定位，不依赖技能仓库旁的源码。新包支持知识 schema 14/15，旧包只允许14；不在 wrapper 内迁移。

0.6.1 将准确兼容矩阵扩展到 js-superagent 0.15.0-alpha.1 / schema 14、15，保留 0.15.0-alpha.0 与 0.14.0-alpha.1–alpha.4。候选材料测试仅接受这两个 0.15 准确版本，未知补丁版本仍拒绝；分别对旧开发依赖及选定候选目录运行检查，兼容性结果不替代 npm 发布确认或项目授权。

0.6.2 增加 js-superagent 0.15.0-alpha.2 / schema 14、15 的准确兼容项，保留之前的矩阵。候选检查仍从指定包目录读取实际版本；发布前需对选定构建运行该检查。材料指引补充过期历史报告只作元数据定位、当前调查重新读取的边界，不以技能版本代替运行包实现或实际通道验收。

0.6.3 增加 js-superagent 0.15.0-alpha.3 / schema 14、15 的准确兼容项，保留全部旧版本映射。该运行包修复 Worker 启动时误撤回固定建单回执的问题；技能仅补充兼容与验收指引，不新增运行时字段或绕过材料检查。候选检查和干净消费者验收继续使用实际构建，真实通道另核对建单回执与最终材料报告。

0.6.4 增加 js-superagent 0.15.0-alpha.4 / schema 14、15，旧包布局继续支持，未知 alpha.5 拒绝。运行包从该版本开始拒绝默认材料绑定失败后的普通执行，技能不增加开关；候选消费者分别验证旧版默认材料可选与新版拒绝降级的实际行为。群接入验收同时核对来源准入、材料读取/输出授权、未提交内容及原群回复。升级材料设置前核对在途绑定；旧工单历史保留，不能通过重试悄悄采纳新设置。

0.6.5 增加 js-superagent 0.15.0-alpha.5 / schema 14、15，未知 alpha.6 继续拒绝，候选消费者保留 alpha.4/alpha.5 的材料拒绝合同。飞书维护以现有 lark-cli 的 bot scope、群和话题历史读取做实际 probe，不新增诊断状态库、调度器或权限配置。部署、升级与恢复都检查游标积压和原订阅；真实验收覆盖在线 @、断线补收、话题非 @ 跟进、原群回复及去重。旧版健康读取的写入行为明确标注，不能让诊断清除生产失败。上述实网验收需在目标部署按已有授权执行，离线版本测试不能替代。

0.7.0 将长期任务布局、独立机器运行目录、watch/tick 服务维护和安全切换汇总到可安装的 `references/longrun-service.md`。安装检查只读取配置与包声明，不执行依赖代码，不把导出存在推断成 API 兼容或健康。js-superagent 兼容矩阵增加准确的 0.15.0-alpha.10 / alpha.11 与 schema 14、15；不引入新观察 API，不更改已有 runtime 依赖。测试用候选包路径核验新组合，默认旧基线仍保留；真实飞书提交与系统定时器另在获授权部署验收。


0.7.2 增加 js-superagent 0.15.0-alpha.13 / schema 14、15 的准确兼容项，未知后续版本继续拒绝；开发依赖保留旧基线。新候选构建通过知识同步、独立包装入口和材料配置测试后才记录验证结果。运维说明区分未完整消费输入与预算拒绝、固定宿主故障 notice 与业务结果、原工单人工恢复与候选重评。不得扩大读取、消息接收或恢复权限；隔离故障注入不代表真实飞书已出现并送达故障通知。

0.7.3 仅增加 js-superagent 0.15.0-alpha.14 / schema 14、15 的准确包布局兼容，未知 alpha.15 继续拒绝。按准确候选安装包重复知识同步、独立包装入口与材料合同检查；保留旧开发依赖、knowledge、运行规则和配置，不因兼容清单更新改变已有项目。

0.7.3 旧开发依赖的完整检查为 30 项通过、2 项候选专用测试跳过；0.15.0-alpha.14 候选安装包的完整检查为 32 项全部通过。候选 tarball SHA-256 为 `f7cdfe544413b52976335f830d14f723c05402802688577e46a977efddac8f91`；这证明所测候选布局兼容，不代表 npm 已发布或目标项目已升级。

0.7.6 补齐运行事实接入与故障恢复边界，兼容矩阵精确增加 js-superagent `0.15.0-alpha.16` / schema 14、15，未知 alpha.17 仍拒绝。配套运行事实接入组合为 js-longrun `0.2.0-alpha.1`；先更新技能与知识包装入口再恢复新版本服务，避免准确版本检查阻断重启。公开 capability 与同步结果单独核对，不靠版本清单推断；协调失败回执只保证原请求和已保存记录保留，不宣称失败前未执行任何协调动作。

开发依赖继续固定 js-superagent `0.14.0-alpha.1` 与 js-longrun `0.1.0-alpha.2`，先运行默认 `npm run check`，再对已打包并解包的 alpha.16 使用 `JS_SUPERAGENT_CANDIDATE_PACKAGE=/绝对路径/候选包 npm run check`。该环境变量替换知识与材料测试使用的 superagent，长期任务样例仍验证旧 js-longrun 基线；新 longrun 组合需由包自身及隔离宿主接入检查另留证。候选检查通过不代表 npm 已发布、已有部署已升级或真实飞书卡片已送达。

0.7.6 验收（2026-11-27）：默认旧基线完整检查 32 项通过、2 项候选专用测试跳过；实际打包并解包的 js-superagent `0.15.0-alpha.16` 完整检查 34 项全部通过，包括知识隔离、启动包装、材料配置和拒绝合同。候选源码为 `9904a5512814e65747d3533cfa55ca74d9da4fe0`，构建状态干净，tarball SHA-256 为 `abf0b8dcb54e97b3baaa506ac55d7dc7f22a4cfa85fa454c63218a727ab5b4d8`。这份记录证明技能与该构建的兼容，不宣称 npm 已发布或真实飞书已验收。


## 0.8.0 共享安装与回归

0.8.0 将组件发现、SDK 导入与本机项目绑定集中到可安装的 `scripts/components.mjs`。新部署默认复用全局组件，显式 local 绑定与已有服务沿用原路径；普通目标项目不需要 package.json。技能仓库本身的开发依赖仍使用准确本地版本，测试隔离其 Node/npm 环境，不能因开发者机器的全局包改变基线。

`inspect` 只读清单；绑定是明确的部署写入，保存 Node 路径/版本、组件根/版本与清单摘要。非默认 `JS_SUPERAGENT_SKILL_HOME` 仅供前台 CLI/隔离测试；受管服务安装拒绝该模式，避免启动子进程丢失绑定位置。`knowledge.mjs` 和 `project-agent.mjs` 使用同一个组件解析器；宿主 SDK 使用 `importComponent(projectRoot, specifier)`，公开子路径遵循 exports。长期任务 CLI 可通过 `components.mjs --project <root> exec js-longrun ...` 调用；已有宿主业务 wrapper 继续保留。

发布前覆盖：无 package.json 的全局安装、显式本地模式、两处冲突、绑定漂移、缺失/分裂 peer 与可选 SDK、Node/prefix 切换、后台无交互 PATH、多项目共享且状态隔离，以及原知识同步/启动回执。安装检查不得导入依赖或初始化状态。记录实际通过的测试与未覆盖平台，不把清单兼容当作真实模型/飞书验收。

共享目录内更新包之前，必须盘点全部使用者并停止受影响服务；包路径绑定不能保护正在运行的进程免受文件被覆盖。版本化的独立用户安装位置可以保留并行版本，但本版不提供自动全局升级编排或多版本包管理。正式服务切换、任务状态保留和业务回退边界见可安装的 setup/operations 指引。宿主发布验收记录留在宿主，公开回归只使用独立虚构夹具。

## 0.8.5 只读观察与可靠核对

准确组合为 js-superagent `0.15.0-alpha.21`、js-longrun `0.2.0-alpha.5`。兼容矩阵仅新增已经验证的 SDK 版本；运行时另检查公开 observer / reconciliation / partial 能力，清单检查保持 `not-observed`，不通过初始化执行器探测健康。

同时设置 `JS_SUPERAGENT_CANDIDATE_PACKAGE` 和 `JS_LONGRUN_CANDIDATE_PACKAGE`，指向同一干净安装中的实际包目录。合成消费者经过标准绑定检查 longrun 的真实 peer 与所选 SDK 一致，显式初始化隔离夹具后关闭执行器，再屏蔽所有文件提示并验证独立周期可读到提交的变化；空闲核对和未变化的事实不得打开写 runtime。fixture 不运行模型、真实渠道或任何宿主业务。

默认旧开发依赖检查与新候选组合分别记录。候选通过不代表发布或部署已完成；发布后重新核验 registry 包、绑定及受管服务。派生事实同步、完整核对时间和进程心跳分开验收。普通写接口仍需自己的最终校验，不把只读 session 的身份检查解释为写接口原子打开保证。

## 0.8.6 Codex 压缩事件兼容

准确矩阵增加 js-superagent `0.15.0-alpha.22`，配套 js-longrun 仍为 `0.2.0-alpha.5`。上下文压缩事件的分类、thread/turn 校验和工具拒绝由运行包负责，技能只声明经验证的包布局；不能在消费者或技能脚本中吞掉原生驱动错误。

先通过干净候选的知识、材料、标准绑定及公开 observer/reconcile 消费者检查，再由 CI 安装正式 registry 版本复验；未发布的候选不能冒充已采用版本。目标部署继续保留业务周期，升级后分别核对服务健康、原工单状态和通知平台回执。已有通知因分类错误失败时，按授权范围用公开恢复入口处理原通知事件并保留失败历史，不重跑宿主业务，也不因工单已完成推断消息已送达。

## 0.8.7 压缩项协议候选

准确矩阵增加 js-superagent `0.15.0-alpha.23`，保留全部旧映射，未知 `0.15.0-alpha.24` 仍拒绝；js-longrun 保持 `0.2.0-alpha.5`。实际压缩项的可扩展 object 不能由技能或宿主另加封闭元数据白名单。方法、项类型、无 RPC 请求 ID、当前 thread/turn 归属及必要核心字段由 SDK 负责校验；未消费的合法元数据与工具调用、审批请求分开处理。

当前候选已完成旧开发依赖及干净 alpha.23 包的准确组合验收，下一步由 CI 安装正式 registry 包。该版本记录不宣称包已发布或原通知已实网恢复；原请求恢复保留既有授权边界、失败历史及每次平台回执，不重跑宿主业务。

候选旧基线检查（2026-11-29）：Node 22.13 下 `npm run check` 共 59 项，56 通过、3 项候选专用测试跳过、0 失败；技能结构校验通过。干净 alpha.23 / longrun alpha.5 的 skill Node 22.13 组合 **59/59**、独立 downstream host consumer Node 24 组合 **164/164**，均无跳过，标准绑定与实际 SDK peer 一致。来源、归档哈希及验证边界见 [alpha.23 候选记录](compatibility-alpha23.md)；正式 registry 与目标部署仍待验收。


## 0.9.0 明确请求路由

准确组合为 js-superagent `0.16.0-alpha.0` 与 js-longrun `0.2.0-alpha.6`。矩阵增加 schema 16 的知识同步兼容；初始化旧模式仍保持 schema 15，只有通过公开配置启用 explicit routing 才升级到 16。切回 legacy 不降低 schema，不能将旧 SDK 指向已采用新合同的状态库。新操作指引在可安装的 `references/routing.md`；技能没有自己的路由器、执行预算或消息循环。

验收分别运行默认旧依赖与两个准确新包的完整检查。新增合成消费者通过标准绑定验证不支持的 assessor 被拒、明确请求只路由一次、不再进行第二次候选评估、消息重放不重复建单、schema 16 的知识同步以及回到 legacy 后保留材料。执行与进程清理由 SDK 的公共合同验证；任何项目业务规则及真实验收记录仍归各消费者。准确归档、双 Node 检查、正式组件发布及 main/tag CI 记录见 [0.16 组合验收](compatibility-0.16.md)。v0.9.0 已发布；目标部署与真实通道仍须单独核对，后续文档记录不移动发布标签。
