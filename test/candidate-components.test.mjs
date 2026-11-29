import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bindComponents, inspectComponents, importComponent, resolveComponent } from '../skills/js-superagent-skill/scripts/components.mjs';

const configured = process.env.JS_SUPERAGENT_CANDIDATE_PACKAGE && process.env.JS_LONGRUN_CANDIDATE_PACKAGE;
test('exact candidate binds through the public skill entry and longrun uses that same runtime', { skip: !configured }, async t => {
  const candidate = fs.realpathSync(process.env.JS_SUPERAGENT_CANDIDATE_PACKAGE);
  const longrun = fs.realpathSync(process.env.JS_LONGRUN_CANDIDATE_PACKAGE);
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'skill-candidate-consumer-')));
  const root = path.join(base, 'project');
  fs.mkdirSync(path.join(root, 'node_modules'), { recursive: true });
  fs.symlinkSync(candidate, path.join(root, 'node_modules/js-superagent'));
  fs.symlinkSync(longrun, path.join(root, 'node_modules/js-longrun'));
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  const original = {};
  for (const [key, value] of Object.entries({ JS_SUPERAGENT_HOME: path.join(base, 'state'), JS_SUPERAGENT_MACHINE_DIRECTORY: path.join(base, 'machine'), JS_SUPERAGENT_SKILL_HOME: path.join(base, 'bindings'), JS_LONGRUN_HOME: path.join(base, 'longrun'), JS_SUPERAGENT_COMPONENT_SOURCE: 'local' })) {
    original[key] = process.env[key]; process.env[key] = value;
  }
  t.after(() => {
    for (const [key, value] of Object.entries(original)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
    fs.rmSync(base, { recursive: true, force: true });
  });
  const before = inspectComponents(root, { source: 'local', globalRoots: [] });
  assert.deepEqual(before.issues, []);
  const binding = bindComponents(root, { source: 'local', globalRoots: [] });
  const selected = resolveComponent(root, 'js-superagent');
  const manifestText = fs.readFileSync(path.join(candidate, 'package.json'), 'utf8');
  assert.equal(selected.bound, true);
  assert.equal(selected.packageRoot, candidate);
  assert.equal(selected.version, JSON.parse(manifestText).version);
  assert.equal(selected.manifestSha256, createHash('sha256').update(manifestText).digest('hex'));
  assert.equal(binding.components['js-longrun'].packageRoot, longrun);
  const peerEntry = execFileSync(process.execPath, ['--input-type=module', '-e', "process.stdout.write(import.meta.resolve('js-superagent'))"], { cwd: longrun, encoding: 'utf8' });
  assert.equal(fs.realpathSync(fileURLToPath(peerEntry)), selected.entry);
  assert.throws(() => bindComponents(root, { source: 'local' }), /already bound/);
  const replaced = bindComponents(root, { source: 'local', replace: true });
  assert.deepEqual(replaced.components, binding.components);

  const [sdk, { serviceClient, watchServiceClient }, context, { tickProject, startProjectWatcher, projectWatcherCapabilities }] = await Promise.all([
    importComponent(root, 'js-superagent'), importComponent(root, 'js-longrun/superagent'),
    importComponent(root, 'js-longrun/context'), importComponent(root, 'js-longrun/project'),
  ]);
  // Use the native default opener: a fake client must not hide wrong peer resolution.
  const client = serviceClient({ projectRoot: root });
  const reference = { producer: 'fixture-host', taskId: 'garden-report', runId: 'round-one', kind: 'report' };
  const id = await client.submit('Synthetic report; never execute a model.', { hostReference: reference, operatorNotifications: false, managedJobs: false });
  const snapshot = await client.snapshot(id);
  assert.equal(snapshot.status, 'queued');
  assert.deepEqual(snapshot.hostReference, reference);
  assert.ok(snapshot.hostReferenceDomainId);
  assert.ok(snapshot.hostReferenceAssignmentId);
  const state = { control: 'enabled', status: 'scheduled', running: null, round: 0, nextDueAt: null, updatedAt: new Date().toISOString() };
  const fact = context.makeTaskFact({ taskId: reference.taskId, type: 'fixture-report@1', state });
  assert.equal((await client.publishHostFacts(fact)).status, 'stored');
  let opens = 0, collections = 0;
  const routes = {
    list: () => [{ id: reference.taskId, type: 'fixture-report@1' }],
    registryDirectories: () => ['fixture-tasks'], instanceDirectory: () => 'fixture-tasks',
    load: () => state, facts: () => [fact],
    tick: async ({ open }) => { if (open) opens++; return { action: open ? 'fixture-opened' : 'idle' }; },
    collect: async () => { collections++; state.running = null; return { action: 'fixture-collected' }; },
  };
  const result = await tickProject({ root, client, routes, open: true });
  assert.equal(result[0].action, 'fixture-opened');
  assert.equal(result[0].contextSync.status, 'synced');
  const watcherClient = { ...client, watchChanges: () => () => {} };
  const watcher = startProjectWatcher({ root, client: watcherClient, routes, watchDirectory: () => () => {} });
  try { await watcher.ready; } finally { await watcher.close(); }
  assert.equal(opens, 1, 'The watcher never opens a second round');
  assert.equal(collections, 0, 'An idle route is not collected');
  state.running = { ticketId: id, runId: reference.runId };
  const collecting = startProjectWatcher({ root, client: { ...watcherClient, observe: async () => ({ status: 'completed' }) }, routes, watchDirectory: () => () => {} });
  try { await collecting.ready; } finally { await collecting.close(); }
  assert.equal(collections, 1, 'A completed observation is collected exactly once through the host route');
  assert.equal(opens, 1);
  const facts = await client.listHostFacts({ scope: 'project', producer: 'js-longrun' });
  assert.equal(facts.filter(row => row.key === fact.key).length, 1);
  assert.equal(facts.filter(row => row.key === 'inventory').length, 1);
  const runtime = sdk.createProjectAgent({ projectRoot: root }).init();
  try {
    // Explicit setup establishes the database/instance binding. The later
    // observer must never create or repair that identity implicitly.
    await runtime.prepareExecution();
    assert.equal(runtime.get(id).status, 'queued'); runtime.cancel(id);
  }
  finally { await runtime.stop(); runtime.close(); }

  // This second, independent contract uses the actual read-only observer. All
  // native invalidations are deliberately dropped: only the safety pass can see
  // the later committed change. The fictional route owns its own projection.
  assert.equal(sdk.projectObserverCapabilities().version, 1);
  assert.equal(projectWatcherCapabilities().reconciliationVersion, 1);
  assert.equal(projectWatcherCapabilities().partialResultsVersion, 1);
  const probeId = await client.submit('Observer-only fixture; no worker is started.', {
    hostReference: { ...reference, runId: 'observer-round' }, operatorNotifications: false, managedJobs: false,
  });
  let settled = 0, writes = 0, checks = 0;
  const observed = watchServiceClient({ projectRoot: root, open: () => { writes++; throw new Error('An unchanged observation must not open a writer'); } });
  const reliable = startProjectWatcher({ root,
    client: { ...observed, watchChanges: () => () => {} },
    routes: { ...routes, reconcile: async ({ client }) => {
      checks++;
      const view = await client.snapshot(probeId);
      assert.deepEqual(view.hostReference, { ...reference, runId: 'observer-round' });
      if (view.status === 'cancelled' && !settled) { settled++; return { action: 'collected', complete: true }; }
      return { action: 'unchanged', complete: true };
    } },
    reconcileIntervalMs: 25, debounceMs: 1, watchDirectory: () => () => {},
  });
  try {
    await reliable.ready;
    assert.equal(settled, 0);
    await client.cancel(probeId);
    const deadline = Date.now() + 3000;
    while (!settled && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(settled, 1, 'Periodic reconciliation observes committed state despite total event loss');
    const repeatedDeadline = Date.now() + 3000;
    while (checks < 3 && Date.now() < repeatedDeadline) await new Promise(resolve => setTimeout(resolve, 10));
    assert.ok(checks >= 3);
    assert.equal(settled, 1, 'Repeated observations never recollect settled results');
    assert.equal(opens, 1, 'Reconciliation never opens a business round');
    assert.equal(writes, 0, 'Read operations and unchanged facts never initialize a writer');
  } finally { await reliable.close(); await observed.close(); }

  const seen = [];
  const registry = sdk.createHarnessRegistry({ adapters: [{
    id: 'fixture', version: '1', roles: ['worker', 'child'], capabilities: { sessionResume: true },
    validate: options => options,
    createDriver: () => ({ reportVersion: 2, capabilities: { reportVersion: 2, sessionResume: true }, async run(input) {
      seen.push(input.session ?? null);
      input.checkpoint({ driver: 'fixture', id: 'candidate-offline-session' });
      return { version: 2, state: 'waiting', summary: 'Offline fixture waiting for feedback.', attention: { question: 'Continue?' } };
    } }),
  }] });
  let custom = sdk.createProjectAgent({ projectRoot: root, harnessRegistry: registry }).init();
  try {
    custom.configureExecutor({ driver: 'fixture' }, { expectedRevision: 0 });
    const ticket = custom.submit({ text: 'Offline custom Harness compatibility.', operatorNotifications: false, managedJobs: false });
    await custom.runNext();
    assert.equal(custom.sessionStatus(ticket.id).harnessBinding.adapter.version, '1');
    await custom.stop(); custom.close();
    custom = sdk.createProjectAgent({ projectRoot: root, harnessRegistry: registry }).init();
    custom.reply(ticket.id, 'Continue the same fixture.'); await custom.runNext();
    assert.deepEqual(seen, [null, { driver: 'fixture', id: 'candidate-offline-session' }]);
    custom.cancel(ticket.id);
  } finally { await custom.stop(); custom.close(); }
});
