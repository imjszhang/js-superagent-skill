# Skill 0.11 / SDK 0.18 compatibility and publication

## 0.11.7 — Node.js same-major backward compatibility & drifted-Node teardown

Skill `v0.11.7` adds same-major Node.js backward/forward compatibility and drifted-Node controlled teardown to `skills/js-superagent-skill/scripts/components.mjs`, keeping `js-superagent@0.18.x` (schemas 14–18) and `js-longrun@0.2.0-alpha.9` compatibility unchanged:

- `verifyBinding()` and `inspectComponents()` now accept patch/minor Node.js differences within the same major version (for instance across Homebrew `node@24` upgrades that remove old Cellar directories) whenever every bound component's `engines.node` constraint is satisfied by the active Node runtime, returning `process.execPath`'s realpath plus `nodeDrifted: true`, `boundNodeExecutable`, and `boundNodeVersion` diagnostics instead of failing with `Bound Node changed` or `ENOENT`.
- `allowDriftedTeardown: true` (`service stop` / `service uninstall`) now safely skips `engines.node` checks and falls back to the live `process.execPath` even on cross-major Node drift or missing bound Node executables, preventing teardown/rebind deadlocks while keeping normal execution (`run`, `serve`, `watch`, `tick`, `service install/start/restart`, `knowledge sync`) strictly fail-closed on incompatible Node drift.
- Managed-pipeline and setup/operations docs recommend stable Node symlinks (such as `/opt/homebrew/opt/node@24/bin/node`) over ephemeral versioned Cellar paths in `jobs:settings`.

## 0.11.6 / 0.18.0-alpha.7 + js-longrun 0.2.0-alpha.9 publication

Skill [v0.11.6](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.6) aligns with published `js-superagent@0.18.0-alpha.7` (npm `alpha` tag; `latest` remains `0.18.0-alpha.5`) and `js-longrun@0.2.0-alpha.9` (npm `alpha` tag; `latest` remains `0.2.0-alpha.8`), adding explicit `0.18.0-alpha.6` and `0.18.0-alpha.7` entries to `compatibility.mjs` alongside `0.18.x` forward compatibility (schemas 14–18).

- `js-superagent@0.18.0-alpha.7` initializes brand-new SQLite databases directly at schema 18 (`PRAGMA user_version = 18`, `runtime:minimum-version = 0.18.0-alpha.0`, bound `instance:identity`) on fresh `init` and `project reinitialize`, so `openProjectObserver` and `setup check` succeed immediately without running `upgrade`. Pre-18 databases (schemas 2–17) remain fail-closed and still require explicit `upgrade`.
- `js-longrun@0.2.0-alpha.9` fixes macOS symlinked ancestor canonicalization for `--runtime-home`, `resolveRuntimeLayout`, and `launchAgentsDir` (`/var`, `/tmp`, `/etc`) while preserving strict rejection of symlinked leaves/escapes, exposes `entryArgs` in `service status`, deduplicates minimal launchd `PATH`, and adds optional defaults to `runCli`.
- Adds `skills/js-superagent-skill/scripts/longrun-service.mjs` as the managed generic `js-longrun` wrapper executing bound `js-longrun/cli` `runCli(...)` in-process (same PID as launchd) with pinned `--entrypoint`, `--entry-args`, and `--node`.
- Adds tightly scoped fail-closed drifted-teardown (`{ allowDriftedTeardown: true }` for `service stop` and `service uninstall` only when canonical `packageRoot`, package name, manifest, and entrypoint remain valid) to break the in-place global upgrade deadlock without relaxing `service install/start/restart`, `run`, `serve`, `watch`, `tick`, or `knowledge sync`.
- Fixes the `existing-service-local` false positive in `components.mjs` when an unbound project has a global/non-local `js-longrun` service registration and no project-local `node_modules/js-*` packages, while keeping legacy local-package deployments protected.
- `package.json` `devDependencies` and `.github/workflows/check.yml` pin published `js-superagent@0.18.0-alpha.7` and `js-longrun@0.2.0-alpha.9`.
- Local verification on Node 24.22.1 passed **63/63** baseline tests (4 opt-in candidate skips), **67/67** candidate-enabled checkout tests (0 skips), and **67/67** clean-consumer full-suite tests (0 skips) against published `js-superagent@0.18.0-alpha.7`, `js-longrun@0.2.0-alpha.9`, and `@larksuiteoapi/node-sdk@1.77.0`, plus an isolated real-package E2E smoke test covering fresh schema-18 `init` (no `upgrade` needed), `openProjectObserver`, `knowledge sync/check`, `setup check`, `longrun-service.mjs service install` with a macOS symlinked ancestor `--runtime-home`, drifted `watch` rejection, drifted `service stop`/`uninstall`, and `components.mjs bind --source global --replace`. Stopped-project deployment and live channel acceptance remain separate stages.

## 0.11.5 / 0.18.0-alpha.5 publication

Skill [v0.11.5](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.5) generalizes `0.18.x` compatibility (`>= 0.18.0-alpha.0` within `0.18.*`, schemas 14–18) via `isSupportedRuntimeVersion` and SemVer checks in `compatibility.mjs` and `components.mjs`, pairing with unchanged `js-longrun@0.2.0-alpha.8` and schema 18. Minor/patch `0.19.x`, pre-`0.18.0-alpha.0`, malformed SemVer strings, and schema `19` remain rejected.

- `js-superagent@0.18.0-alpha.5` is published to npm on 2026-12-12 Asia/Shanghai with both `alpha` and `latest` pointing to `0.18.0-alpha.5` (`js-longrun@0.2.0-alpha.8`, schema 18 unchanged). The SDK release source commit is [`80dca4a6362001ccafb8a60f69ac6e389bf42051`](https://github.com/imjszhang/js-superagent/commit/80dca4a6362001ccafb8a60f69ac6e389bf42051) (plus OIDC dist-tag promotion workflow commit [`d7f6aa371213aa5e7d644ee453c076ee3b1b31a9`](https://github.com/imjszhang/js-superagent/commit/d7f6aa371213aa5e7d644ee453c076ee3b1b31a9)), published via OIDC [Publish npm #48948745219](https://github.com/imjszhang/js-superagent/actions/runs/48948745219) and promoted to `latest` via OIDC [Publish npm #48950276167](https://github.com/imjszhang/js-superagent/actions/runs/48950276167).
- `js-superagent@0.18.0-alpha.5` replaces exact native CLI version locks with forward-compatible minimum-version floors + fail-closed protocol checks across Codex history (`>= 0.166.0-alpha.5.1`), Cursor CLI (`>= 2026.11.05-86047df`), and DSH (`>= 0.2.1-rc.5`, retaining immutable per-session `cordis.patch.yml` profile version bindings).
- `package.json` `devDependencies` and `.github/workflows/check.yml` now pin published `js-superagent@0.18.0-alpha.5` and `js-longrun@0.2.0-alpha.8`.

## 0.11.4 / 0.18.0-alpha.4 publication

Skill [v0.11.4](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.4) targets exact `js-superagent@0.18.0-alpha.4` (published to npm `alpha` on 2026-12-08 Asia/Shanghai while `latest` remained `0.18.0-alpha.3`), retaining schema 18 and pairing with unchanged `js-longrun@0.2.0-alpha.8`. The SDK release source is [`cf1f70761ed1ba072bf4364fef6478d3a08b1cdb`](https://github.com/imjszhang/js-superagent/commit/cf1f70761ed1ba072bf4364fef6478d3a08b1cdb) (`v0.18.0-alpha.4`), verified via [Verify release candidate #47993493078](https://github.com/imjszhang/js-superagent/actions/runs/47993493078) and published via OIDC [Publish npm #47993494784](https://github.com/imjszhang/js-superagent/actions/runs/47993494784).

- The SDK adds optional `holdSlot?: boolean` on `kind: 'command'` profiles so `wait()` retains the parent scheduling slot while waiting on an exclusive command (strictly serializing isolated `worktree`/`copy` runs when `maxWorkers` is `1`, without acting as a cross-worker mutex when `maxWorkers > 1`). Omitting `holdSlot` preserves `profileDigest` and existing yield/reacquire behavior.
- The Skill recognizes `0.18.0-alpha.4` across schemas 14–18 in `compatibility.mjs` and documents managed host pipeline integration (`references/managed-pipelines.md`) and `holdSlot: true` boundaries using strictly fictional examples.
- Local exact-component verification against installed `js-superagent@0.18.0-alpha.4` and `js-longrun@0.2.0-alpha.8` passed **60/60 tests with 0 skips** on Node 24.22.1; GitHub Actions `Validate skill` verifies both `main` and `v0.11.4`. Stopped-project deployment and live business acceptance remain separate stages.

## 0.11.3 / 0.18.0-alpha.3 publication

Skill [v0.11.3](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.3) was published as a stable skill release on 2026-12-06 (Asia/Shanghai). It recognizes exact `js-superagent@0.18.0-alpha.3`, retains schema 18 and pairs with unchanged `js-longrun@0.2.0-alpha.8`. The SDK owns the Codex isolation preflight fix; the Skill updates its accurate compatibility, pinned development dependencies and upgrade guidance without changing a consumer's tasks, routing or business cadence.

The release source is [`7ecd15994c73a0a7e684a2cdfa2f298d52ce99eb`](https://github.com/imjszhang/js-superagent-skill/commit/7ecd15994c73a0a7e684a2cdfa2f298d52ce99eb), merged through [PR #33](https://github.com/imjszhang/js-superagent-skill/pull/33). [Main CI](https://github.com/imjszhang/js-superagent-skill/actions/runs/47557394271) and separate [tag CI](https://github.com/imjszhang/js-superagent-skill/actions/runs/47557405216) both passed on that exact commit. The annotated tag `v0.11.3` points to it; this later documentation commit does not move the tag or replace its assets.

| Original release asset | SHA-256 |
| --- | --- |
| [Installable archive](https://github.com/imjszhang/js-superagent-skill/releases/download/v0.11.3/js-superagent-skill-0.11.3.tar.gz) | `3bb45ff349463242f9bff32fafaf1442f9eb74ac90f2011c588a447807523b0e` |
| [SHA256SUMS](https://github.com/imjszhang/js-superagent-skill/releases/download/v0.11.3/SHA256SUMS) | `12fb0c11774dee619cf9612bd23d1eec5216c9186584fe72d76de6f3ed643efe` |

Independent download verification matched the uploaded assets and all **24 installable files** against the release source, including exact bytes and file modes. The accurate published SDK/scheduler pair passed the full Skill suite **60/60 on Node 24.22.1 and 60/60 on minimum Node 22.13.0**, without skips; the CI also passed on main and the annotated tag. Optional `@larksuiteoapi/node-sdk@1.77.0` resolved and imported in the isolated consumer. These checks establish package compatibility and Skill publication, not deployment in a particular project, a live bot connection or message delivery. Installation does not replay historical requests, reset deadlines, change business cadence or migrate existing schema 18 projects.

## 0.11.3 / 0.18.0-alpha.3 candidate verification (historical)

At candidate verification, npm's `js-superagent` `alpha` tag pointed to `0.18.0-alpha.3` and `latest` still pointed to `0.18.0-alpha.2`. Later on 2026-12-06 (Asia/Shanghai), `latest` was moved to [0.18.0-alpha.3](https://www.npmjs.com/package/js-superagent/v/0.18.0-alpha.3), so both tags now point to that version. The [SDK GitHub release](https://github.com/imjszhang/js-superagent/releases/tag/v0.18.0-alpha.3) identifies source `5e66c6b51990c7d675645f25b527cbc8227c45f9` and a fix to Codex isolation preflight for the ChatGPT bundled CLI `0.174.0-alpha.17`. Probes use ordinary stdio startup and identify themselves in `initialize`. Its release reports real preflight checks against bundled `0.174.0-alpha.17` and standalone `0.173.0`, clean registry loading, artifact integrity, npm signature and provenance verification, and passing GitHub checks. The Skill does not implement a driver workaround.

At the candidate stage, Skill `0.11.3` recognized exact SDK alpha.3 with unchanged schema 18 and the unchanged [js-longrun@0.2.0-alpha.8](https://www.npmjs.com/package/js-longrun/v/0.2.0-alpha.8). The optional [js-agent-runtime@0.3.2](https://www.npmjs.com/package/js-agent-runtime/v/0.3.2) was unchanged. The npm `latest` for optional [@larksuiteoapi/node-sdk](https://www.npmjs.com/package/%40larksuiteoapi/node-sdk) was `1.77.0`, whereas the previous Skill combination verified `1.76.0`; use the actual selected installation to verify SDK resolution and channel behavior. [@larksuite/cli](https://www.npmjs.com/package/%40larksuite/cli) remained `1.0.100` and is for access checks, not the production callback path.

The repository's development dependencies are now pinned to SDK alpha.3 and longrun alpha.8. Local `npm run check` passed 56 tests with four opt-in component tests skipped. An isolated npm installation of exact SDK alpha.3, longrun alpha.8 and Feishu SDK 1.77.0 passed all 60 Skill tests with no skips on both Node 24.22.1 and the minimum Node 22.13.0. The selected SDK resolved and imported Feishu SDK 1.77.0. These checks do not exercise a real bot connection or message delivery.

At this candidate stage, Skill publication and this machine's upgrades were still pending. The publication outcome is recorded above; stopped-project deployment and real channel acceptance remain separate stages. Installing a new Skill or SDK does not replay historical failures, reset deadlines, change business cadence or migrate an existing schema 18 project.

## Component releases on 2026-12-05

On 2026-12-05, the npm `latest` and `alpha` tags both resolved to the versions tested together for skill v0.11.2: [js-superagent@0.18.0-alpha.2](https://www.npmjs.com/package/js-superagent/v/0.18.0-alpha.2) and [js-longrun@0.2.0-alpha.8](https://www.npmjs.com/package/js-longrun/v/0.2.0-alpha.8).

The optional execution adapter's [GitHub release v0.3.2](https://github.com/imjszhang/js-agent-runtime/releases/tag/v0.3.2) matches [js-agent-runtime@0.3.2 on npm](https://www.npmjs.com/package/js-agent-runtime/v/0.3.2). Its tag points to publishing commit `576bfde35607de11a4d2b92c97066f79add4fc77`. The attached archive matches the npm tarball (SHA-1 `1adc295c3914e4a8d0c1da54723c521756769101`). Projects using the adapter should verify their configured CLI with the [setup guide](../skills/js-superagent-skill/references/setup.md).

## 0.11.2 / 0.18.0-alpha.2 publication

Skill [v0.11.2](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.2) was published as a stable skill release on 2026-11-30 (Asia/Shanghai). It recognizes exact SDK `0.18.0-alpha.2`, retains schema 18 and pairs with unchanged `js-longrun@0.2.0-alpha.8`. The SDK owns route-field validation, authorized correction and trusted call counters. Skill installation/binding, scheduler ownership and consumer business queues remain separate.

The release source is [`1eb54f98115243ccaa7e9d9ba31435fb487f7ad9`](https://github.com/imjszhang/js-superagent-skill/commit/1eb54f98115243ccaa7e9d9ba31435fb487f7ad9), merged through [PR #31](https://github.com/imjszhang/js-superagent-skill/pull/31). Its complete tree equals validated candidate `ca6cd5c79f35618db76fe63491991fe1cfaa0852`. [Main CI](https://github.com/imjszhang/js-superagent-skill/actions/runs/46381825892) and separate [tag CI](https://github.com/imjszhang/js-superagent-skill/actions/runs/46382034016) passed on that exact source. Annotated tag object `dd70817a085132da41e206b4680af1346d3b79ad` points to it; later documentation updates do not move the tag or replace its assets.

| Original release asset | SHA-256 |
| --- | --- |
| [Installable archive](https://github.com/imjszhang/js-superagent-skill/releases/download/v0.11.2/js-superagent-skill-0.11.2.tar.gz) | `0095ca9197293673b786460521639e3e41b59289ee5f8c2b254e8101eeda99f8` |
| [SHA256SUMS](https://github.com/imjszhang/js-superagent-skill/releases/download/v0.11.2/SHA256SUMS) | `addcd57f4ae5c1c67702921531e3f3f5ae917aeded162ad5a67258e2432c883a` |

Independent remote downloads matched the prepared source archive, GitHub asset sizes/digests, exact Git blob content and full permission bits. The archive contains all **24 installable files** and the complete directory set. Its maintenance tree digest is `8efe090b8c588d1a2229b00f5ff7414b0ecd0044bffc087cf8b17655cca3d7ad`; the sorted file-content inventory digest is `9c411d2ea60ee7ec31bc44de84960a1ffeb175a37505399393fec7bbe129915a`. Only the two listed assets were published. A preliminary local candidate archive was not uploaded; the formal archive was rebuilt from the exact merged source using the complete directory/file/mode verifier and is retained unchanged.

After the SDK's successful trusted publication, a new consumer installed exact registry `js-superagent@0.18.0-alpha.2` and `js-longrun@0.2.0-alpha.8` with lifecycle scripts disabled. All **343 SDK files** matched the tested archive, and standard binding verified the scheduler resolves the same SDK peer. The full skill suite in this consumer passed **60/60 on Node 24.22.1 and 60/60 on minimum Node 22.13.0**, with no skips. Main and tag CI each independently passed the locked baseline (**56 tests, four explicit opt-in skips**), the candidate-enabled tests and the full clean-consumer **60/60** tests against that exact registry pair.

This record establishes skill publication and package compatibility. It does not claim live model behavior, channel delivery or that an existing deployment has been upgraded. Installation does not replay failed requests, reset deadlines or change a consumer's business cadence. The installation tree, original annotated tag and release assets remain unchanged by this documentation update.

## 0.11.2 / 0.18.0-alpha.2 candidate

The candidate recognizes exact SDK `0.18.0-alpha.2`, retains schemas 14–18 and pairs with unchanged `js-longrun@0.2.0-alpha.8`. Unknown `0.18.0-alpha.3` is rejected. The SDK owns route validation, correction prompts and host-owned invocation diagnostics; the skill adds no router, queue, timer or error suppression. Existing request identities, permission boundaries, retries, deadlines and consumer cadence retain their meaning.

Candidate checks, registry publication, skill tag/archive verification, stopped-project deployment and live channel acceptance are separate stages. Installation does not replay historical requests or turn a failed route into accepted work. The local candidate uses SDK source `7a48261bb0cbad7b2295d23ef6f0750fc9e7ae40`, with `sourceDirty: false` in its preparation manifest. Its archive SHA-256 is `3552305897680d2b52b9c15348aaa4542381210c27533818e72aaff7891d78f1`; all 343 installed SDK files match that archive. The scheduler is the unchanged registry `0.2.0-alpha.8` package, integrity `sha512-8T+j4FLfnozD2jxHr0/hmWOc/dMSee9K2N0UyTLQPLDWBLskweJbDENQqTeC1UGJWlioAtSlwALKhk9gazyw3w==`.

The locked development baseline passed **56 tests**, with four explicitly opt-in tests skipped. The complete skill suite copied into one fresh package consumer passed **60/60 on Node 24.22.1 and 60/60 on minimum Node 22.13.0**, without skips. Standard binding verifies that the scheduler resolves the same SDK peer, and tests cover knowledge/schema, material configuration, host facts, reconciliation and explicit routing capability. The candidate's CI selects exact alpha.2 and repeats both baseline and clean-consumer checks. Registry SDK verification, skill publication and deployment are still pending at this candidate stage; isolated checks do not establish real model behavior or channel delivery.

## 0.11.1 / 0.18.0-alpha.1 publication

Skill [v0.11.1](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.1) was published and its original release assets verified on 2026-11-30 (Asia/Shanghai). It recognizes exact SDK `0.18.0-alpha.1` with unchanged state schema 18 and `js-longrun@0.2.0-alpha.8`. It documents the SDK distinction between a committed work result and the original execution's retained cleanup ownership. Ordinary runtime observations, bounded explicit context reads, permissions and consumer scheduling retain their existing meaning. The existing published scheduler archive was reused without repacking or a new scheduler release.

The release source is [`b0e6e051556264c528178b6277f10b5e47ebccb3`](https://github.com/imjszhang/js-superagent-skill/commit/b0e6e051556264c528178b6277f10b5e47ebccb3), merged through [PR #29](https://github.com/imjszhang/js-superagent-skill/pull/29). Its complete tree equals the validated `b867b5ac27313c4fd91cb425d7619c8888431408` candidate. [Main CI](https://github.com/imjszhang/js-superagent-skill/actions/runs/46359785424) and the separate [tag CI](https://github.com/imjszhang/js-superagent-skill/actions/runs/46359972134) passed at that exact source. Annotated tag object `ce5a7b97f222ce5e567347a0aa6dc5a5d89042ef` points to that commit; later documentation commits do not move it.

The [original installation archive](https://github.com/imjszhang/js-superagent-skill/releases/download/v0.11.1/js-superagent-skill-0.11.1.tar.gz) has SHA-256 `4ea879b92e7c2c409f58a54d4f7e9b4ce834b2540e503a476c055392dafff3e6`. The [SHA256SUMS asset](https://github.com/imjszhang/js-superagent-skill/releases/download/v0.11.1/SHA256SUMS) has SHA-256 `f90701d458d6f2c97c2e038fe3b91aff942fdf9cefa9346dadaa877e450c5d17`. The published stable release contains exactly those two uploaded assets. Independent download verification matched all 24 installable files, the complete directory set, Git blob contents and permissions, and both tree digests; the maintenance tree digest is `6b62d2567c3e5ca04104b2c301ad6b4cd452d4c415a88484ec5a9f3c20ea0dd1`. The original archive is retained rather than rebuilt from a later documentation commit.

The locked development baseline passes 56 tests with four explicit optional skips. A separate clean consumer installed the exact SDK candidate archive, the verified published longrun archive and one shared SDK peer, with lifecycle scripts disabled. Its full matrix passed:

| Consumer check | Node 24.22.1 | Node 22.13.0 |
| --- | ---: | ---: |
| Full skill suite using the installed component pair | 60/60 | 60/60 |
| Longrun package check and full suite | 213/213 | 213/213 |
| Independent host unit/integration suite | 172/172 | Not run |
| Synthetic managed-command intake and notifications | 1/1 | Not run |

These six final runs had no failures, cancellations or skips. Counts describe executions across projects and Node versions, not unique tests. After validation, all 343 SDK and 31 longrun archived files still matched their original bytes and full permissions. The skill's 39 source/test files, the scheduler's 21 verification-only files and the host's installed 24-file skill tree also matched their fixed Git sources. One initial host run overlapped the four component suites and exhausted an existing 30 ms crash-fixture lease before its first claim; that failed observation is retained. The unchanged standard host suite passed when rerun alone, without changing a timeout, source file or assertion.

Publication is verified. Installing the skill does not upgrade a running project, replay historical notifications or change its schedule. Synthetic tests do not establish real model behavior, business collection or external delivery; deployment and live acceptance require their own evidence.

## 0.11.0 / 0.18.0-alpha.0 publication

Skill [v0.11.0](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.0) was published and its release assets verified on 2026-11-30 (Asia/Shanghai). It recognizes the exact `js-superagent@0.18.0-alpha.0` package with state schemas 14–18; the verified current combination uses `js-longrun@0.2.0-alpha.8`. The runtime packages remain alpha releases. Package-layout recognition does not establish a running assessor's `workEventContextVersion: 1` capability or migrate a project. Deployment and real channel acceptance remain separate checks.

The SDK owns event-scoped result input, per-attempt sessions, dependency validation, diagnostic history and schema 18. The skill owns installation/binding and maintenance instructions. Longrun retains its scheduling, report reconciliation and settlement behavior. Consumer business logic and cadence are not part of this compatibility layer.

Upgrade a stopped project through the SDK's public upgrade entry after consistent backup and process-exit checks. Pending events retain identities, attempts and deadlines; failed events do not resume automatically; completed events and existing Outbox receipts are not recreated. Schema 18 and material capability schema 15 are different contracts. Ordinary skill inspect/knowledge operations never perform the runtime upgrade.

## Historical candidate stages

- Baseline skill check: 56 passed, four explicitly opt-in candidate tests skipped.
- Source-worktree candidate check initially rejected the scheduler's different development SDK peer. This was a correct binding rejection, not a bypass opportunity; the release matrix must use a clean consumer with one resolved SDK.
- A clean consumer installed the SDK and scheduler diagnostic archives together and passed **60/60** tests on Node 24.22.1 and minimum Node 22.13.0, without skips. This confirms one resolved SDK peer for that snapshot; later SDK fixes require rebuilding the final archive before release acceptance.
- At this stage, final clean-source archives, publication, deployed upgrade and real channel acceptance were still pending. The completed package and skill-publication checks follow below; they do not establish a deployment or real delivery.

Reproduce the full exact-package matrix by installing both selected packages into a temporary consumer, then copying this checkout's `skills/`, `scripts/` and `test/` directories there. Run from that consumer so both the explicit candidate checks and ordinary imports resolve the installed pair:

```sh
JS_SUPERAGENT_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-superagent \
JS_LONGRUN_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-longrun \
  node --test test/*.test.mjs
```

All fixtures use synthetic projects and isolated state. They do not start a user's scheduled work, send real messages or retry historical failures.

## Final clean-package consumer

The final SDK source `522a46fc74f237f70dec971dae17ee4eb5624cfa` and scheduler source `10dd675` were clean when their diagnostic archives were built. The SDK archive SHA-256 is `2607187f6bd1da7969825c9a65ae47a1f19c66a0ed2ebdc762955fb2fa8af376`; scheduler archive SHA-256 is `b1907ea874fde805a0307066f9e53f203493f5ef849c30c0d495fc87cb092281`. A fresh consumer resolved one SDK peer and matched all 343 SDK and 31 scheduler archive files.

The complete skill suite was copied into that consumer so ordinary imports also used the exact new scheduler; it passed **60/60** on Node 24.22.1 and Node 22.13.0 with no skips. CI now repeats this full consumer check in addition to the locked development baseline and opt-in component matrix.

This stronger check exposed an outdated trial fixture that asserted the older scheduler's project-local directory. The fixture now passes an isolated runtime home and verifies the newer scheduler's public runtime layout, including its `project` leaf. It retains the exact old layout assertion when the locked legacy peer does not export that public API; other import errors still fail. Source-task control, artifacts and settlement assertions were retained. Two outer-runner mistakes (a macOS `/tmp` symlink and overriding a fixture's saved runtime home) were corrected in the runner without changing component code or assertions. Earlier failed observations are not counted as passes.

These are isolated package checks. Skill publication is established separately below; no real account, channel delivery or business collection was exercised.

## Published installation archive

The skill was released from main commit [`f2c546cd08c6b2631436e42bf5dfb60479d02a9e`](https://github.com/imjszhang/js-superagent-skill/commit/f2c546cd08c6b2631436e42bf5dfb60479d02a9e), merged by [PR #27](https://github.com/imjszhang/js-superagent-skill/pull/27). Annotated tag `v0.11.0`, object `2e9a8ef291821983c1601803ec8e085eee4b5ec2`, resolves to that exact commit. The [published release](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.11.0) is neither a draft nor a prerelease.

| Released asset | SHA-256 |
| --- | --- |
| [js-superagent-skill-0.11.0.tar.gz](https://github.com/imjszhang/js-superagent-skill/releases/download/v0.11.0/js-superagent-skill-0.11.0.tar.gz) | `82bc4055c3567ae4c76a292504b54bb4ffa395ed441f956c2e46938b06bcfdcf` |
| [SHA256SUMS](https://github.com/imjszhang/js-superagent-skill/releases/download/v0.11.0/SHA256SUMS) | `1fbf8fa335262f634314ac5842dfcaa9ba6924f9f84f374991271f3b33bea78a` |

The downloaded archive and checksum asset matched the prepared source archive and GitHub asset digests. Its **24 installable files** under `js-superagent-skill/` were checked against `skills/js-superagent-skill/` at the release commit, including relative paths, bytes, modes and Git blobs. The file-content inventory digest is `93936c26efd74ad334aebca2bf1cb9e1e2431c2e9d3a2dfa07e8e3e2d3832581`, computed as SHA-256 of sorted UTF-8 `relativePath + TAB + fileSha256 + LF` records. Repository tests, development dependencies and deployment state are excluded. The skill is distributed through GitHub Releases; runtime npm signatures and provenance are separate evidence and are not claims about this skill archive.

## Released-source CI and deployment boundary

[Main CI 46341284443](https://github.com/imjszhang/js-superagent-skill/actions/runs/46341284443) and [tag CI 46341401248](https://github.com/imjszhang/js-superagent-skill/actions/runs/46341401248) both passed on the exact release source using Node **22.13.0**. Each retained three distinct checks:

- The locked development dependencies passed **56 tests**, with **four explicitly opt-in candidate tests skipped**.
- The candidate-enabled checkout run passed **60/60** against the selected published package directories. Ordinary imports in that checkout still use its locked development dependencies.
- The full suite copied into the clean consumer passed **60/60 with no skips**, so ordinary imports and candidate checks both used the exact installed SDK/scheduler pair. Tag CI additionally verified the `v0.11.0` version contract.

The final local clean-package matrix independently passed the full skill suite **60/60** on Node **24.22.1** and **22.13.0**. These are separate executions, not additive unique-test counts. The SDK archive from that matrix also matches its [verified npm publication](https://github.com/imjszhang/js-superagent/releases/tag/v0.18.0-alpha.0); the successful main/tag consumer steps install the exact published `js-superagent@0.18.0-alpha.0` and `js-longrun@0.2.0-alpha.8` versions together.

This later repository-documentation update leaves the installable skill tree, annotated release tag and assets unchanged. Installing the skill does not replace a running SDK, migrate state, replay historical requests, enable tasks or change business cadence. Schema 18 upgrades require the documented stopped-project workflow. Real execution, saved business results and external delivery still require acceptance in the authorized project.
