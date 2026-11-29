# Skill 0.8.6 / Superagent alpha.22 candidate verification

Verified on 2026-11-29 using the minimum supported Node.js 22.13.0. The runtime archive was packed from clean source commit `d5a735209c41c5dd9678a1e0bc5bf45db94b500d`. This record establishes candidate compatibility; registry publication and a deployed project's notification recovery require separate evidence.

| Artifact | Identity |
| --- | --- |
| Runtime | `js-superagent@0.15.0-alpha.22` |
| Companion | `js-longrun@0.2.0-alpha.5` |
| Runtime archive SHA-256 | `4078e73d75c542376d5f0379e5a84e2cc54ab6df330b27705151ab01c92b7a80` |
| Runtime archive integrity | `sha512-iCEuDP5gBYKKgTPhnOV0PDUBcimpNi9ABZDtewsZ0oA5398yQSybK8DHYzDEk7z4bPX1+H5ZtYg24q5PdpaKKg==` |

The two archives were installed with lifecycle scripts disabled into a fresh consumer. Installed lock integrity matched both archives. The skill used its standard binding and public imports, and the actual ESM resolution from longrun selected that same SDK instance.

The full candidate suite passed **59/59**, with no skips, on Node 22.13.0. It covers the exact package/schema matrix, coordinator-only knowledge, material access, standard binding replacement, host references/facts, and observer/reconciliation behavior with all file hints suppressed. Idle reads do not initialize a writer. The historical development dependency baseline separately passed **56/59**, with its three candidate-only tests skipped as expected.

Reproduce the candidate checks with both package directories supplied:

```sh
JS_SUPERAGENT_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-superagent \
JS_LONGRUN_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-longrun \
node --test --test-concurrency=1 test/*.test.mjs
```

The Codex compaction fix and its driver/runtime regressions belong to the SDK. This skill adds an exact layout entry and does not intercept native events or weaken capability checks. The existing observer/reconciliation contract and consumer-owned business intervals remain unchanged. All generic fixtures are synthetic and independent of any consumer's business code, accounts or messages.

CI installs the exact published runtime and companion versions and repeats the candidate suite. An unavailable registry version is a release prerequisite still outstanding, not a reason to loosen the matrix. Updating this skill does not install a runtime, migrate state, retry failed work or prove a notification was delivered. A target deployment must preserve its original identity and task cadence, then inspect the original event and actual channel receipt separately.
