# Skill 0.8.4 / Superagent alpha.20 candidate verification

Verified on 2026-11-29 with the full skill suite on Node.js 24.22.1 and focused checks on the declared minimum Node.js 22.13.0. The runtime was packed from clean commit [`308bd47fbdf4770f7f99bfc1614f9c138ea6e071`](https://github.com/imjszhang/js-superagent/commit/308bd47fbdf4770f7f99bfc1614f9c138ea6e071). This is candidate-package evidence; registry publication, published-package CI and target deployment remain separate checks.

| Artifact | Identity |
| --- | --- |
| Runtime | `js-superagent@0.15.0-alpha.20` |
| Companion | `js-longrun@0.2.0-alpha.4` |
| Optional Feishu SDK | `@larksuiteoapi/node-sdk@1.76.0` |
| Tarball SHA256 | `919b445911c50e448668997b7e7139bfcfd668bd46ce9ea1a107b20fb8f1cf60` |
| Package manifest SHA256 | `9a8ff432c67d11081fc599c1ec4d6216d7e0fdcf29c749a3a2475f2488aa855f` |
| Tarball integrity | `sha512-boxy2Ko1+eTUs6CzPfYdZqX+5pv75Q7m2IZh9bIO0UhW/MJD0YLcUiL3GzvuIOYfQJmOGEx04NzrvMNRx7/Esw==` |

The runtime and companion packages were installed into a new temporary consumer. The skill used its normal `bindComponents`, `inspectComponents`, `resolveComponent` and `importComponent` entries; no compatibility override or hand-written binding was used. The selected runtime entry and the ESM import resolved from the actual longrun package both ended at the same consumer's `node_modules/js-superagent/src/index.mjs`.

## Results

- The full skill suite passed **59/59**, with no skips, using the candidate environment variables and `--test-concurrency=1`.
- The new generic consumer test covers exact root/version/manifest identity, peer resolution, standard binding replacement, native service-client host references and host facts, synthetic host tick/watch collection, and a custom Harness checkpoint/reopen/resume cycle.
- On Node.js 22.13.0, the final candidate generic component test passed **1/1**, including public imports, standard binding, actual peer resolution and custom Harness execution/resume. The runtime storage/query/afterCommit/Effects group passed **29/29** on both Node 22.13.0 and 24.22.1 after preserving returned-key prefix semantics for embedded NUL characters. The runtime now runs this minimum-Node storage group in CI; these focused local checks are not a claim that its full suite ran on Node 22.
- Knowledge and material tests exercised the candidate's public APIs and schema 15. The exact compatibility matrix still rejects unknown versions and unsupported schemas. Historical development dependencies remain in place for the existing regression baseline.
- An isolated alpha.19 → alpha.20 → alpha.19 → alpha.20 rehearsal used standard binding replacement and preserved project identity, queued-ticket read/write behavior, material settings and coordinator-only knowledge. No real model or channel was started.
- `RELEASE_TAG=v0.8.4 npm run check:version`, the skill metadata validator and `git diff --check` passed.

Reproduce the candidate suite after installing the two exact packages in a clean location:

```sh
JS_SUPERAGENT_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-superagent \
JS_LONGRUN_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-longrun \
node --test --test-concurrency=1 test/*.test.mjs
```

Tests create isolated state, machine and binding directories. Generic component tests use fictional host tasks and do not import a consumer project's business code.

## Release and rollback boundaries

Keep this release pending until the exact runtime is published. CI deliberately installs alpha.20 from the registry and must pass after publication; an unavailable package is not permission to relax version checks. Updating this skill alone does not replace a deployed runtime or change task cadence.

The state rehearsal covers ordinary existing configuration and queued work. It does not establish older-runtime support for the new `startupTimeoutMs` setting, active native-session downgrade compatibility, or permission to restore a backup over newer business results. Stop affected writers and review post-upgrade state before a rollback.

The existing `components ... exec js-longrun --help` path is not a supported help invocation in longrun alpha.4 because the wrapper adds `--project`. Verification used its supported read-only `types` command through the same bound entry. This pre-existing help limitation was not changed by the compatibility release.
