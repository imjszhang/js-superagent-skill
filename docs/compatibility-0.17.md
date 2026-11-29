# Skill 0.10.0 / SDK 0.17 compatibility verification

## Current status

Skill [v0.10.0](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.10.0), js-superagent [0.17.0-alpha.0](https://github.com/imjszhang/js-superagent/releases/tag/v0.17.0-alpha.0) and js-longrun [0.2.0-alpha.7](https://github.com/imjszhang/js-longrun/releases/tag/v0.2.0-alpha.7) were published and verified on 2026-11-30 (Asia/Shanghai). The runtime packages remain alpha releases. Exact registry packages, source commits, signed npm provenance, release assets and the skill's main/tag CI passed the checks recorded below. Deployment and real channel acceptance remain project-specific checks.

## Compatibility boundary

- Exact knowledge layout matrix includes schema 14/15/16/17 only for 0.17.0-alpha.0; unknown versions and schema 18 remain rejected.
- Explicit-routing fixture configures phased managed jobs through the public API, observes those settings read-only, and synchronizes coordinator knowledge at schema 17. It invokes no external channel.
- Candidate component fixture verifies one exact SDK resolution through both bindings and longrun. Longrun's observer fixture uses schema 17 with all native events dropped and no idle execution writer.
- Normal setup, inspection and knowledge sync must not silently migrate a saved job window. Operation instructions cover explicit revision-fenced migration, preserved history and rollback boundaries.

To reproduce the exact combination, install js-superagent `0.17.0-alpha.0` and js-longrun `0.2.0-alpha.7` together into one clean consumer, then run the skill checkout's `npm run check` with both `JS_SUPERAGENT_CANDIDATE_PACKAGE` and `JS_LONGRUN_CANDIDATE_PACKAGE` pointing to their package directories. These environment variable names also select published packages. The selected longrun must resolve the same SDK as the binding. Run without either variable to check the unchanged development baseline. Unknown versions must not be substituted if an exact package is unavailable.

## Historical candidate checks

On 2026-11-30 (Asia/Shanghai), the working-tree candidate passed 60/60 checks on both Node 24.22.1 and minimum Node 22.13.0 with both candidate packages selected and no skips. The locked older baseline passed 56 checks on each Node version, with only the four explicitly opt-in candidate tests skipped. The fixture used the reviewed SDK worktree and a separate consumer copy of longrun, resolving the same SDK entrypoint. This remains source-candidate evidence, not a clean archive identity. At that stage, final archives, registry proof and live host acceptance were pending; publication and published-package results follow below.

## Published artifacts and exact sources

The release sources below are the reviewed main commits used for publication. Downloaded workflow artifacts, official registry archives and the original locally tested runtime archives have identical bytes. GitHub release tarballs and manifests also match those workflow artifacts.

| Artifact | Publication source | Archive SHA-256 | Verification |
| --- | --- | --- | --- |
| `js-superagent@0.17.0-alpha.0` | `d93cde3bc749fcaecfc8a5031fe8717985fb42b7` | `54b88df1020a50ef7caab4aeda9221af2c679543821870f5639208959761658f` | [Publish run 46288177760](https://github.com/imjszhang/js-superagent/actions/runs/46288177760), [main CI 46288148848](https://github.com/imjszhang/js-superagent/actions/runs/46288148848) |
| `js-longrun@0.2.0-alpha.7` | `f2c4b898cb0e6928d7e5c6402a135df82196749c` | `6fd355c27a9371abcc26f2626c52ef525055f897f711e9e8cd9cb6135c6200cf` | [Publish run 46290039559](https://github.com/imjszhang/js-longrun/actions/runs/46290039559), [main CI 46290000789](https://github.com/imjszhang/js-longrun/actions/runs/46290000789) |
| Skill `v0.10.0` | `ae183f1f32c40a1526740b019a7c8aa24d926845` | `aad0eb012ff00e3217feae1edc9570201f3a3b0f9ce449ec4386f60b89ebc37e` | [PR #25](https://github.com/imjszhang/js-superagent-skill/pull/25), [release archive and SHA256SUMS](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.10.0) |

Both runtime publications completed successfully. Registry integrity and `npm audit signatures --include-attestations` passed; each cryptographically verified provenance statement names the exact package digest, source commit and publishing workflow run above. The `alpha` tags point to these versions; the existing `latest` tags remain js-superagent `0.14.0-alpha.0` and js-longrun `0.1.0-alpha.2` at verification time. Preparation manifests retain `published: false` because they describe package preparation, while the registry and workflow evidence establish the subsequent publication.

The isolated registry consumer passed public API and CLI checks with longrun's peer resolving the same exact SDK `0.17.0-alpha.0`. Missing state was rejected without creating runtime state. These checks exercised public capabilities; they did not start a live project or contact a real channel.

The skill's annotated tag resolves to the source commit above. Its downloaded `js-superagent-skill-0.10.0.tar.gz` and `SHA256SUMS` were checked together. The archive contains exactly the 24 installable files under `js-superagent-skill/`; paths, file contents, modes and Git blobs match `skills/js-superagent-skill/` at that commit. Repository tests, development dependencies and deployment records are excluded. The skill is distributed as a GitHub release, not an npm package; npm signature/provenance claims above apply to the two runtime packages.

## Published-package CI and limits

The skill's [main CI 46290722061](https://github.com/imjszhang/js-superagent-skill/actions/runs/46290722061) and [tag CI 46290775082](https://github.com/imjszhang/js-superagent-skill/actions/runs/46290775082) both completed successfully on the exact skill release commit with Node 22.13.0. Each passed the official registry combination **60/60 with no skips** and the unchanged development baseline **56 passed, four opt-in integration skips**. Tag CI also verified the `v0.10.0` version contract. The published registry combination additionally passed local `npm run check` **60/60 with no skips** on Node 24.22.1.

SDK publication preparation passed **1973/1973 Node tests**, plus **154 core** and **154 SQLite** tests; the same-source main CI succeeded, including its **160-test minimum-Node** job. Longrun's same-source main CI passed **213/213 tests with no skips** in each Ubuntu/macOS and Node 22.13.0/24 combination; its publication preparation also passed 213/213.

This later repository-documentation update leaves the installable skill tree and release tags unchanged. Skill installation alone does not upgrade deployed runtime packages, migrate a state store, replay requests or change a project's business schedule. Execution deadlines and process cleanup remain SDK responsibilities; the skill provides compatibility checks and maintenance guidance. Real collection, stored results and channel delivery must still be verified in the authorized target project.
