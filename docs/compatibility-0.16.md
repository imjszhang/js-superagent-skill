# Skill 0.9.0 / SDK 0.16 compatibility verification

Verified on 2026-11-29 using clean package archives installed together in one temporary consumer. These checks establish offline compatibility. Registry publication and published-package CI are recorded separately below. Deployed upgrades and real channel delivery remain separate acceptance stages.

## Exact artifacts

| Artifact | Tested identity |
| --- | --- |
| Skill | `0.9.0` |
| SDK | `js-superagent@0.16.0-alpha.0` |
| SDK archive source | `b68bcaec0f5f4d4d5fd3e265c4818845353a8f07` |
| SDK archive SHA-256 | `95fbd5bf9373e460ae05b494dbd6022bdd4170e213c470f3bf3286c8cb680641` |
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
| longrun `npm run check`, explicit context and observer SDK entrypoints | 24.22.1 | 213/213, no skips |

The new skill fixture rejects an assessor without the public routing capability, routes an explicit request once without a second candidate assessment, prevents replay from creating a second ticket, synchronizes knowledge at schema 16, and preserves knowledge after returning to legacy mode. Existing material, package discovery, binding and reconciliation checks also pass.

The longrun observer fixture configures explicit routing through the public API, verifies schema 16, drops every file event, and still observes another process's committed change through periodic reconciliation. Idle observation neither initializes a writing runtime nor calls a model. This verifies compatibility with the SDK; longrun gains no request router or business-specific queue.

The unchanged longrun archive was prepared from clean source with a passing clean-package smoke. After the SDK's preview-registration cleanup fix, the complete longrun integration and both skill Node checks were rerun against the exact SDK archive above.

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


## Published artifacts and CI

Published on 2026-11-29 after the offline checks above. Candidate source commits remain recorded above because those were the sources of the locally tested archives; the release sources below identify the reviewed main commits used by publication. Archive bytes match the respective candidates.

| Released artifact | Publication source | Verification |
| --- | --- | --- |
| `js-superagent@0.16.0-alpha.0` | `3b7a42a8260cd5a95b4609ac73ac8834d6f785a4` | [OIDC run 46268054821](https://github.com/imjszhang/js-superagent/actions/runs/46268054821), exact archive SHA-256 `95fbd5bf9373e460ae05b494dbd6022bdd4170e213c470f3bf3286c8cb680641` |
| `js-longrun@0.2.0-alpha.6` | `bd90cd51d5cf3de5f3b81b4a4d261140137e6b8d` | [OIDC run 46270382968](https://github.com/imjszhang/js-longrun/actions/runs/46270382968), exact archive SHA-256 `5f478be5e1bd7bbc4cf46bc13e961c9b2238815a1d396baaacc5415b447b6f8e` |
| Skill `v0.9.0` | `8a455f05eca8b89382d7376b45427d5ddda0951f` | [Annotated tag and release](https://github.com/imjszhang/js-superagent-skill/releases/tag/v0.9.0), skills-only archive SHA-256 `4e64ea47503be7b7f199e6ae3c4187252e7cbbd7f1be4a0a52d0ec813396ee72` |

Both runtime package publications passed workflow-artifact versus registry byte comparison, integrity, npm signatures and signed provenance checks against their exact main source and workflow run. A clean registry consumer installed the exact two-package combination with one SDK peer and passed public API/CLI checks. Longrun's [four-job PR CI](https://github.com/imjszhang/js-longrun/actions/runs/46270102589) and OIDC preparation each passed **213/213 tests, no skips** for the tested environments.

The skill's [PR CI](https://github.com/imjszhang/js-superagent-skill/actions/runs/46271082079), [main CI](https://github.com/imjszhang/js-superagent-skill/actions/runs/46271164977) and [tag CI](https://github.com/imjszhang/js-superagent-skill/actions/runs/46271217778) each passed the exact registry combination **60/60 on Node 22.13.0 with no skips**. Each also retained the legacy baseline **56 passed, four optional integration skips**. Tag CI verified the `v0.9.0` version contract. These counts are taken from the individual workflow logs, separately from the local Node 24 evidence above.

The GitHub skill archive contains only the 24 installable files, verified against `skills/js-superagent-skill/` at the tag, with no repository tests, development dependencies or deployment records. The release includes `SHA256SUMS`; the annotated tag remains at the release source. This evidence update is a later documentation commit and does not move the tag or republish the skill. No release step changes a consumer's configured business interval or proves a real notification was delivered.
