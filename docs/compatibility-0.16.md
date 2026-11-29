# Skill 0.9.0 / SDK 0.16 compatibility verification

Verified on 2026-11-29 using clean package archives installed together in one temporary consumer. These checks establish offline compatibility. Registry publication, published-package CI, deployed upgrades and real channel delivery remain separate acceptance stages.

## Exact artifacts

| Artifact | Tested identity |
| --- | --- |
| Skill | `0.9.0` |
| SDK | `js-superagent@0.16.0-alpha.0` |
| SDK archive source | `edfa74b524effd97898121febcbea923d28bf908` |
| SDK archive SHA-256 | `3deb1b0fe607bec645e00fba905d8c9fd732bb6c371c7d152c0936a2aa81a950` |
| Companion | `js-longrun@0.2.0-alpha.6` |
| longrun archive source | `5aad527a1eb3cb6c24aaae4b17f90d04e77bed47` |
| longrun archive SHA-256 | `5f478be5e1bd7bbc4cf46bc13e961c9b2238815a1d396baaacc5415b447b6f8e` |

Both source manifests recorded `sourceDirty: false` and `published: false`. The consumer installed the actual SDK and longrun tarballs together. `npm ls` verified that longrun's peer resolved to that same SDK installation; the skill used its standard component binding without a compatibility override or handwritten binding.

The matrix adds only SDK `0.16.0-alpha.0` and supported state schemas 14/15/16. Unknown `0.16.0-alpha.1` and schema 17 are rejected. Capability checks remain separate from package layout checks. The locked development dependencies remain SDK `0.14.0-alpha.1` and longrun `0.1.0-alpha.2`.

## Results

| Check | Node.js | Result |
| --- | --- | --- |
| Skill `npm run check`, exact SDK and longrun archives | 24.22.1 | 60/60, no skips |
| Skill `npm run check`, same exact consumer | 22.13.0 | 60/60, no skips |
| Skill legacy development baseline | 22.13.0 | 56 passed, four optional integration skips |
| longrun `release:prepare`, explicit context and observer SDK entrypoints | 24.22.1 | 213/213, no skips; clean-package smoke passed |

The new skill fixture rejects an assessor without the public routing capability, routes an explicit request once without a second candidate assessment, prevents replay from creating a second ticket, synchronizes knowledge at schema 16, and preserves knowledge after returning to legacy mode. Existing material, package discovery, binding and reconciliation checks also pass.

The longrun observer fixture configures explicit routing through the public API, verifies schema 16, drops every file event, and still observes another process's committed change through periodic reconciliation. Idle observation neither initializes a writing runtime nor calls a model. This verifies compatibility with the SDK; longrun gains no request router or business-specific queue.

The skill delegates routing decisions, dependency checks, execution deadlines and process cleanup to the SDK. Its tests do not establish real provider latency or replace the SDK's process and permission tests. All fixtures use temporary state and fictional projects; they do not operate a real channel, service or business ledger. Existing business intervals are not changed by these component updates.

## Reproduce and release

Install both exact archives into the same clean consumer, then run in the skill checkout:

```sh
JS_SUPERAGENT_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-superagent \
JS_LONGRUN_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-longrun \
  npm run check
```

Repeat with Node 22.13 and Node 24. Run without either environment variable to verify the unchanged development baseline.

The SDK and longrun packages must be published and verified before the skill's exact-version registry CI can complete. Do not substitute a different version or relax the matrix if an exact package is unavailable. Publishing this skill does not upgrade already deployed components, replay old requests or change a project's schedule.
