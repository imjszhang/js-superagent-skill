# Work-event context compatibility candidate

The 0.11.0 skill candidate recognizes the exact `js-superagent@0.18.0-alpha.0` package with state schemas 14–18. Its intended current combination is `js-longrun@0.2.0-alpha.8`. Package-layout recognition does not establish a running assessor's `workEventContextVersion: 1` capability or migrate a project.

The SDK owns event-scoped result input, per-attempt sessions, dependency validation, diagnostic history and schema 18. The skill owns installation/binding and maintenance instructions. Longrun retains its scheduling, report reconciliation and settlement behavior. Consumer business logic and cadence are not part of this compatibility layer.

Upgrade a stopped project through the SDK's public upgrade entry after consistent backup and process-exit checks. Pending events retain identities, attempts and deadlines; failed events do not resume automatically; completed events and existing Outbox receipts are not recreated. Schema 18 and material capability schema 15 are different contracts. Ordinary skill inspect/knowledge operations never perform the runtime upgrade.

## Verification stages

- Baseline skill check: 56 passed, four explicitly opt-in candidate tests skipped.
- Source-worktree candidate check initially rejected the scheduler's different development SDK peer. This was a correct binding rejection, not a bypass opportunity; the release matrix must use a clean consumer with one resolved SDK.
- A clean consumer installed the SDK and scheduler diagnostic archives together and passed **60/60** tests on Node 24.22.1 and minimum Node 22.13.0, without skips. This confirms one resolved SDK peer for that snapshot; later SDK fixes require rebuilding the final archive before release acceptance.
- Final clean-source archive, registry publication, deployed upgrade and real channel acceptance remain separate stages and will be recorded after verification.

Reproduce the exact-package matrix after installing both candidate archives into a temporary consumer:

```sh
JS_SUPERAGENT_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-superagent \
JS_LONGRUN_CANDIDATE_PACKAGE=/absolute/consumer/node_modules/js-longrun \
  npm test
```

All fixtures use synthetic projects and isolated state. They do not start a user's scheduled work, send real messages or retry historical failures.
