# Skill 0.11.0 / SDK 0.18 compatibility and publication

## 0.11.1 / 0.18.0-alpha.1 candidate

The follow-up candidate recognizes exact SDK `0.18.0-alpha.1` with unchanged state schema 18 and `js-longrun@0.2.0-alpha.8`. It documents the SDK distinction between a committed work result and the original execution's retained cleanup ownership. Ordinary runtime observations, bounded explicit context reads, permissions and consumer scheduling retain their existing meaning. A new scheduler publication is not required by this peer-compatible SDK patch; the exact pair still requires a fresh clean-consumer check.

The locked development baseline passes 56 tests with four explicit optional skips. Final candidate archives, the full exact-pair suite, publication and deployment will be recorded after those steps complete. These development checks do not establish live notification delivery or a deployed fix.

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
