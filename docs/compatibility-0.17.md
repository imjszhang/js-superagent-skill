# 0.17 phased-budget candidate compatibility

Candidate identities: skill 0.10.0, js-superagent 0.17.0-alpha.0 and js-longrun 0.2.0-alpha.7. This record is a candidate checklist, not publication or deployment evidence.

- Exact knowledge layout matrix includes schema 14/15/16/17 only for 0.17.0-alpha.0; unknown versions and schema 18 remain rejected.
- Explicit-routing fixture configures phased managed jobs through the public API, observes those settings read-only, and synchronizes coordinator knowledge at schema 17. It invokes no external channel.
- Candidate component fixture verifies one exact SDK resolution through both bindings and longrun. Longrun's observer fixture uses schema 17 with all native events dropped and no idle execution writer.
- Normal setup, inspection and knowledge sync must not silently migrate a saved job window. Operation instructions cover explicit revision-fenced migration, preserved history and rollback boundaries.

Before release run `npm run check` with both `JS_SUPERAGENT_CANDIDATE_PACKAGE` and `JS_LONGRUN_CANDIDATE_PACKAGE` pointing to the same reviewed package consumer. Run on supported Node versions and record package hashes/source commits after all implementation changes settle. No skips are acceptable for the candidate matrix. Published-package CI must run after the exact SDK and longrun packages exist.

On 2026-11-30 (Asia/Shanghai), the working-tree candidate passed 60/60 checks on both Node 24.22.1 and minimum Node 22.13.0 with both candidate packages selected and no skips. The locked older baseline passed 56 checks on each Node version, with only the four explicitly opt-in candidate tests skipped. The fixture uses the reviewed SDK worktree and a separate consumer copy of longrun, resolving the same SDK entrypoint. This is source-candidate evidence, not a clean archive identity. Final clean archives, registry proof and live host acceptance remain pending.
