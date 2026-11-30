import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { bindComponents, importComponent } from '../skills/js-superagent-skill/scripts/components.mjs';
import { syncKnowledge } from '../skills/js-superagent-skill/scripts/knowledge.mjs';

const candidate = process.env.JS_SUPERAGENT_CANDIDATE_PACKAGE;
test('explicit routing uses public binding, preserves knowledge at the current runtime schema and refuses unsupported assessors', { skip: !candidate }, async t => {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'skill-route-consumer-')));
  const root = path.join(base, 'project'); fs.mkdirSync(path.join(root, 'node_modules'), { recursive: true });
  fs.symlinkSync(fs.realpathSync(candidate), path.join(root, 'node_modules/js-superagent'));
  const previous = {};
  for (const [key, value] of Object.entries({ JS_SUPERAGENT_HOME: path.join(base, 'state'),
    JS_SUPERAGENT_MACHINE_DIRECTORY: path.join(base, 'machine'), JS_SUPERAGENT_SKILL_HOME: path.join(base, 'bindings'),
    JS_SUPERAGENT_COMPONENT_SOURCE: 'local' })) {
    previous[key] = process.env[key]; process.env[key] = value;
  }
  let agent;
  t.after(async () => {
    if (agent) { await agent.stop(); agent.close(); }
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
    fs.rmSync(base, { recursive: true, force: true });
  });
  bindComponents(root, { source: 'local', globalRoots: [] });
  const sdk = await importComponent(root, 'js-superagent');
  let routes = 0, assessments = 0;
  const registry = sdk.createHarnessRegistry({ adapters: [{ id: 'garden-fixture', version: '1',
    roles: ['worker', 'coordinator'], validate: value => value,
    createDriver: () => ({ reportVersion: 2, async run() { return { version: 2, state: 'ready', summary: 'Synthetic task finished.' }; } }),
    createAssessor: () => ({ explicitRoutingVersion: 1, workEventContextVersion: 1,
      async routeExplicit(input) { routes++; return { kind: 'accept', triggerId: input.intent.triggerIds[0],
        ticketId: null, title: 'Record the requested garden observation', reason: 'The original operator explicitly requested work.', read: null }; },
      async assess() { assessments++; assert.fail('The explicit request must not be assessed again'); },
      async handleEvent() { return { summary: 'No additional work.', actions: [] }; },
    }),
  }, { id: 'legacy-garden', version: '1', roles: ['coordinator'], validate: value => value,
    createAssessor: () => ({ async assess() { return { kind: 'ignore', reason: 'Legacy fixture', rules: [] }; } }),
  }] });
  agent = sdk.createProjectAgent({ projectRoot: root, harnessRegistry: registry }).init();
  agent.configureExecutor({ driver: 'garden-fixture', timeoutMs: 30000 }, { expectedRevision: 0 });
  assert.throws(() => agent.configureCoordinator({ assessor: { driver: 'legacy-garden' }, routingMode: 'explicit' }, { expectedRevision: 0 }));
  assert.equal(agent.coordinatorStatus().settings.revision, 0);
  agent.configureCoordinator({ assessor: { driver: 'garden-fixture' }, routingMode: 'explicit', workflowMode: 'continuous' }, { expectedRevision: 0 });
  assert.equal(agent.coordinatorStatus().settings.routingMode, 'explicit');
  const phaseSettings = agent.configureJobs({ paths: ['garden-note.json'], profiles: {
    'garden-command': { kind: 'command', version: '1', command: process.execPath,
      args: ['-e', 'process.exit(0)'], environment: 'host', allowHostExecution: true, timeoutMs: 30000 },
  }, limits: { backgroundTimeoutMs: 1800000, maxPreviewTtlMs: 60000 } }, { expectedRevision: 0 });
  assert.equal(phaseSettings.settings.limits.maxPreviewTtlMs, 60000);
  assert.equal(Object.hasOwn(phaseSettings.settings.limits, 'maxDurationMs'), false);
  await agent.prepareExecution(); // Explicit setup establishes the observer identity before read-only access.
  const observer = sdk.openProjectObserver({ projectRoot: root });
  try { assert.deepEqual(observer.readJobsSettings(), phaseSettings); } finally { observer.close(); }
  const knowledge = path.join(sdk.projectStateDirectory(root), 'knowledge'); fs.mkdirSync(knowledge, { recursive: true });
  fs.writeFileSync(path.join(knowledge, 'project.md'), '# Garden log\nOnly record explicitly requested observations.\n');
  const result = await syncKnowledge(root, { apply: true }); assert.equal(result.changed, true);
  assert.equal((await syncKnowledge(root, { apply: true })).changed, false);
  agent.coordinate({ id: 'garden-note', text: 'Record the new garden observation.' });
  for (let n = 0; n < 4 && agent.list().length === 0; n++) await agent.runNext();
  assert.equal(agent.list().length, 1); assert.equal(routes, 1); assert.equal(assessments, 0);
  agent.coordinate({ id: 'garden-note', text: 'Record the new garden observation.' }); await agent.runNext();
  assert.equal(agent.list().length, 1); assert.equal(routes, 1);
  const revision = agent.coordinatorStatus().settings.revision;
  agent.configureCoordinator({ routingMode: 'legacy' }, { expectedRevision: revision });
  assert.equal(agent.coordinatorStatus().settings.routingMode, 'legacy');
  assert.equal((await syncKnowledge(root, { apply: false })).changed, false, 'Changing routing mode does not downgrade or discard knowledge');
});
