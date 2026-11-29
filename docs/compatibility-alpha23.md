# Skill 0.8.7 / Superagent alpha.23 candidate verification

Verified on 2026-11-29 with the skill suite on Node.js 22.13.0 and a separate downstream host consumer suite on Node.js 24.22.1. The SDK was packed from clean commit [`79301d154f65609d901546469b7920b2a275d019`](https://github.com/imjszhang/js-superagent/commit/79301d154f65609d901546469b7920b2a275d019), submitted in [SDK PR #31](https://github.com/imjszhang/js-superagent/pull/31). These are candidate results; exact registry publication, published-package CI, deployment and real notification recovery remain separate acceptance stages.

## Scope and artifact identity

The previous SDK guard treated a compaction object's fields as a closed whitelist. A real Codex frame contained metadata permitted by its extensible protocol object, so a previously failed notification was rejected again. Alpha.23 keeps method/type, absence of an RPC request ID, active thread/turn ownership and required consumed fields under SDK validation, while avoiding validation of metadata it does not consume. Tool calls, approval requests and unknown execution items remain distinct from compaction control events. This protocol change belongs to the SDK; neither the skill nor a consumer implements a frame-filtering workaround.

| Artifact | Identity |
| --- | --- |
| Skill candidate | `0.8.7`, installable files frozen at `984aa1304534af4eff0f85bbfdc13212e21cd41f` |
| SDK | `js-superagent@0.15.0-alpha.23` |
| Companion | `js-longrun@0.2.0-alpha.5` |
| SDK tarball SHA-256 | `4b5dc748f1dc464262676763b70f32bbc13d40b8b9676d04a32f181d38ccb5c1` |
| SDK manifest SHA-256 | `7de339e20df1a05a8ee0ba69df56e205a7b59cdf4216da318853d35b2e8d22d3` |
| SDK tarball integrity | `sha512-G0KKUpMCUXliB+jV4f3OLHXKplIkTVfQfk20kExGATJNPzCi1M9Q+CZsRr+vn0eboy4QAbgiij2oj45gD4pwGQ==` |
| longrun tarball SHA-256 | `e87cb2f9c2ead6df0c5f581c4506b4619d9fabd865c298aba351fe70e7cc7f7a` |

The exact compatibility matrix adds alpha.23, preserves earlier mappings and rejects unknown alpha.24. longrun and the old development dependencies are unchanged. Runtime capabilities are still checked through public APIs rather than inferred from the layout matrix.

## Results

- Old development baseline on Node.js 22.13.0: **59 tests, 56 passed, 3 candidate-only skips, 0 failed**.
- Clean alpha.23 / longrun alpha.5 consumer on Node.js 22.13.0: skill **59/59**, no skips, failures or cancellations.
- Separate downstream host consumer on Node.js 24.22.1: **164/164**, no skips, failures or cancellations. This is an independent host integration suite, not a skill test or a synthetic fixture within the skill. The generic skill tests do not import that host's business code.
- Standard component binding was used. The SDK selected by the skill and the peer resolved from the actual longrun package were the same SDK installation. No compatibility override or handwritten binding was used.
- The SDK candidate recorded focused checks **30/30**, minimum-Node compaction checks **14/14**, core and SQLite checks **154/154 each**, release/docs checks **5/5**, and a clean-package check. Its full local suite was not repeated for this candidate; official SDK CI is a separate gate.
- Skill structure validation and `git diff --check` passed. The subsequent evidence update changes repository documentation only; the 23 installable files remain frozen.

The consumer verification used isolated state and bindings and performed no production actions. It does not establish successful host business actions or real channel delivery.

Reproduce the skill candidate suite after installing both exact packages into a clean consumer:

```sh
JS_SUPERAGENT_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-superagent \
JS_LONGRUN_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-longrun \
node --test --test-concurrency=1 test/*.test.mjs
```

## Remaining acceptance

Keep publication pending until the exact SDK is released and verified. Skill CI deliberately installs alpha.23 and longrun alpha.5 from the registry; do not replace an unavailable version or relax the matrix to make CI pass. Updating this skill alone does not upgrade a deployed SDK or change a consumer's business interval.

After an authorized standard deployment, check service health and preserved state independently. Any recovery must stay within the existing authorization, retain the original event and attempt history, and verify real channel delivery separately. Do not replay host business actions to test a notification protocol correction.
