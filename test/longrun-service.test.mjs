import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bindComponents, resolveComponent } from '../skills/js-superagent-skill/scripts/components.mjs';
import { main as longrunServiceMain, prepareInstallArgs } from '../skills/js-superagent-skill/scripts/longrun-service.mjs';

const wrapperPath = fs.realpathSync(fileURLToPath(new URL('../skills/js-superagent-skill/scripts/longrun-service.mjs', import.meta.url)));
const superagentPkg = fs.realpathSync(process.env.JS_SUPERAGENT_CANDIDATE_PACKAGE ?? fileURLToPath(new URL('../node_modules/js-superagent', import.meta.url)));
const longrunPkg = fs.realpathSync(process.env.JS_LONGRUN_CANDIDATE_PACKAGE ?? fileURLToPath(new URL('../node_modules/js-longrun', import.meta.url)));

function makeSyntheticGlobal(t) {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'skill-longrun-wrapper-')));
  const project = path.join(base, 'project');
  const globalRoot = path.join(base, 'prefix/lib/node_modules');
  const home = path.join(base, 'home');
  fs.mkdirSync(project, { recursive: true });
  fs.mkdirSync(globalRoot, { recursive: true });
  fs.mkdirSync(home, { recursive: true });
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  return { base, project, globalRoot, home };
}

test('longrun-service.mjs executes bound js-longrun/cli runCli strictly in-process (same PID, no child process)', t => {
  const { base, project, globalRoot } = makeSyntheticGlobal(t);
  const bindingHome = path.join(base, 'bindings');
  const saDir = path.join(globalRoot, 'js-superagent');
  const lrDir = path.join(globalRoot, 'js-longrun');
  fs.mkdirSync(saDir, { recursive: true });
  fs.mkdirSync(lrDir, { recursive: true });
  fs.writeFileSync(path.join(saDir, 'package.json'), JSON.stringify({
    name: 'js-superagent', version: '0.18.0-alpha.7', type: 'module', exports: { '.': './index.mjs' },
  }));
  fs.writeFileSync(path.join(saDir, 'index.mjs'), 'export const ok = true;\n');
  fs.writeFileSync(path.join(lrDir, 'package.json'), JSON.stringify({
    name: 'js-longrun', version: '0.2.0-alpha.9', type: 'module',
    peerDependencies: { 'js-superagent': '^0.18.0-alpha.0' },
    exports: { '.': './index.mjs', './cli': './cli.mjs' },
  }));
  fs.writeFileSync(path.join(lrDir, 'index.mjs'), 'export const ok = true;\n');
  fs.writeFileSync(path.join(lrDir, 'cli.mjs'), `
    export async function runCli(argv) {
      process.stdout.write(JSON.stringify({ pid: process.pid, ppid: process.ppid, argv }) + '\\n');
    }
  `);

  bindComponents(project, { globalRoots: [globalRoot], bindingHome, source: 'global' });

  const env = { ...process.env, JS_SUPERAGENT_SKILL_HOME: bindingHome };
  const child = spawnSync(process.execPath, [wrapperPath, '--project', project, 'watch'], {
    encoding: 'utf8', env, shell: false,
  });
  assert.equal(child.status, 0, child.stderr);
  const output = JSON.parse(child.stdout.trim());
  assert.equal(output.pid, child.pid, 'runCli must execute in the exact same process PID as launchd');
  assert.deepEqual(output.argv, ['--project', project, 'watch']);
});

test('longrun-service.mjs rejects non-default binding home and unsafe service install overrides', async t => {
  const { base, project, globalRoot } = makeSyntheticGlobal(t);
  const customHome = path.join(base, 'custom-bindings');
  const otherProject = path.join(base, 'other-project');
  const otherScript = path.join(base, 'other.mjs');
  const otherNode = path.join(base, 'other-node');
  fs.mkdirSync(otherProject);
  fs.writeFileSync(otherScript, 'export {};\n');
  fs.writeFileSync(otherNode, '#!/bin/sh\n');

  const old = process.env.JS_SUPERAGENT_SKILL_HOME;
  process.env.JS_SUPERAGENT_SKILL_HOME = customHome;
  t.after(() => { if (old === undefined) delete process.env.JS_SUPERAGENT_SKILL_HOME; else process.env.JS_SUPERAGENT_SKILL_HOME = old; });

  await assert.rejects(
    longrunServiceMain(['--project', project, 'service', 'install'], { componentOptions: { globalRoots: [globalRoot] } }),
    /default.*binding home/,
  );

  const boundNode = fs.realpathSync(process.execPath);
  assert.throws(() => prepareInstallArgs(['service', 'install', '--entrypoint', otherScript], { project, wrapper: wrapperPath, nodeExecutable: boundNode }), /use this wrapper/);
  assert.throws(() => prepareInstallArgs(['service', 'install', '--entry-args', '[]'], { project, wrapper: wrapperPath, nodeExecutable: boundNode }), /entry-args/);
  assert.throws(() => prepareInstallArgs(['service', 'install', '--entry-args', JSON.stringify(['--project', otherProject])], { project, wrapper: wrapperPath, nodeExecutable: boundNode }), /entry-args/);
  assert.throws(() => prepareInstallArgs(['service', 'install', '--entry-args', JSON.stringify(['--project', '.'])], { project, wrapper: wrapperPath, nodeExecutable: boundNode }), /entry-args/);
  assert.throws(() => prepareInstallArgs(['service', 'install', '--node', otherNode], { project, wrapper: wrapperPath, nodeExecutable: boundNode }), /bound Node/);

  const defaults = prepareInstallArgs(['service', 'install', '--interval-seconds', '300', '--open-rounds', 'true'], {
    project, wrapper: wrapperPath, nodeExecutable: boundNode,
  });
  assert.deepEqual(defaults, [
    'service', 'install', '--interval-seconds', '300', '--open-rounds', 'true',
    '--entrypoint', wrapperPath,
    '--entry-args', JSON.stringify(['--project', project]),
    '--node', boundNode,
  ]);
});

test('longrun-service.mjs pins service.json/plists, blocks drifted watch/tick/start, and allows controlled drifted stop/uninstall + rebind', async t => {
  const { base, project, globalRoot, home } = makeSyntheticGlobal(t);
  const runtimeHome = path.join(base, 'longrun-runtime');
  const launchAgentsDir = path.join(home, 'Library/LaunchAgents');
  fs.mkdirSync(launchAgentsDir, { recursive: true });

  // Copy real published js-superagent and js-longrun into isolated globalRoot so we can safely mutate manifests in-place.
  const saDir = path.join(globalRoot, 'js-superagent');
  const lrDir = path.join(globalRoot, 'js-longrun');
  fs.cpSync(superagentPkg, saDir, { recursive: true });
  fs.cpSync(longrunPkg, lrDir, { recursive: true });

  const oldEnv = {};
  for (const [k, v] of Object.entries({
    HOME: home,
    JS_SUPERAGENT_SKILL_HOME: undefined,
    JS_LONGRUN_HOME: runtimeHome,
    JS_SUPERAGENT_HOME: path.join(base, 'superagent-state'),
    JS_SUPERAGENT_MACHINE_DIRECTORY: path.join(base, 'machine'),
  })) {
    oldEnv[k] = process.env[k];
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
  t.after(() => {
    for (const [k, v] of Object.entries(oldEnv)) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  });

  bindComponents(project, { globalRoots: [globalRoot], source: 'global' });

  const { createLongrunServiceManager } = await import(new URL(`file://${path.join(lrDir, 'src/service.mjs')}`).href);
  const runLaunchctl = args => {
    if (args[0] === 'print') return { status: 113, stdout: '', stderr: 'Could not find service' };
    return { status: 0, stdout: '', stderr: '' };
  };
  const captured = [];
  const cliDefaults = {
    print: value => captured.push(value),
    dependencies: {
      createLongrunServiceManager: opts => createLongrunServiceManager(
        { ...opts, launchAgentsDir },
        { platform: 'darwin', uid: 501, runLaunchctl },
      ),
    },
  };

  // Install through longrun-service.mjs with default entrypoint/entry-args/node.
  await longrunServiceMain(
    ['--project', project, 'service', 'install', '--interval-seconds', '300', '--open-rounds', 'false', '--runtime-home', runtimeHome],
    { componentOptions: { globalRoots: [globalRoot] }, cliDefaults },
  );
  const installed = captured.at(-1);
  assert.equal(installed.installed, true);
  assert.equal(installed.entrypoint, wrapperPath);
  assert.deepEqual(installed.entryArgs, ['--project', project]);
  assert.equal(installed.intervalSeconds, 300);

  // Verify service.json and generated plists obey the exact js-longrun@0.2.0-alpha.9 contract.
  const serviceJsonPath = path.join(installed.runtimeDir, 'service.json');
  const manifest = JSON.parse(fs.readFileSync(serviceJsonPath, 'utf8'));
  assert.equal(manifest.entrypoint, wrapperPath);
  assert.deepEqual(manifest.entryArgs, ['--project', project]);
  assert.equal(manifest.nodePath, fs.realpathSync(process.execPath));
  assert.ok(manifest.entryDigest && manifest.entryDigest.length === 64);
  const watchPlist = fs.readFileSync(installed.plistPaths.watch, 'utf8');
  const tickPlist = fs.readFileSync(installed.plistPaths.tick, 'utf8');
  assert.match(watchPlist, new RegExp(`<string>${wrapperPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</string><string>--project</string><string>${project.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</string><string>watch</string>`));
  assert.match(tickPlist, new RegExp(`<string>${wrapperPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</string><string>--project</string><string>${project.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</string><string>tick</string>`));
  assert.doesNotMatch(watchPlist, /--runtime-home/);
  assert.doesNotMatch(tickPlist, /--runtime-home/);
  assert.match(watchPlist, /<key>JS_LONGRUN_HOME<\/key>/);
  assert.match(watchPlist, /<key>JS_LONGRUN_SERVICE_ID<\/key>/);
  assert.match(watchPlist, /<key>LONGRUN_OPEN_ROUNDS<\/key><string>0<\/string>/);

  // Simulate in-place global package drift on js-longrun.
  const lrManifestPath = path.join(lrDir, 'package.json');
  fs.appendFileSync(lrManifestPath, '\n');

  // Normal/background commands and bind --replace must fail closed on drift.
  for (const cmd of [['watch'], ['tick'], ['service', 'start'], ['service', 'restart'], ['service', 'install'], ['list']]) {
    await assert.rejects(
      longrunServiceMain(['--project', project, ...cmd], { componentOptions: { globalRoots: [globalRoot] }, cliDefaults }),
      /Bound component changed/,
    );
  }
  assert.throws(() => bindComponents(project, { globalRoots: [globalRoot], source: 'global', replace: true }), /Stop and uninstall/);

  // Controlled drifted teardown succeeds for service stop and service uninstall.
  await longrunServiceMain(
    ['--project', project, 'service', 'stop', '--runtime-home', runtimeHome],
    { componentOptions: { globalRoots: [globalRoot] }, cliDefaults },
  );
  assert.equal(captured.at(-1).intent, 'stopped');

  await longrunServiceMain(
    ['--project', project, 'service', 'uninstall', '--runtime-home', runtimeHome],
    { componentOptions: { globalRoots: [globalRoot] }, cliDefaults },
  );
  assert.equal(captured.at(-1).installed, false);
  assert.equal(fs.existsSync(serviceJsonPath), false);

  // Now rebinding succeeds against the mutated global package!
  const rebound = bindComponents(project, { globalRoots: [globalRoot], source: 'global', replace: true });
  assert.equal(rebound.components['js-longrun'].packageRoot, lrDir);
  assert.equal(resolveComponent(project, 'js-longrun', { globalRoots: [globalRoot] }).packageRoot, lrDir);
});

test('longrun-service.mjs service start refuses an existing service that bypasses this wrapper', async t => {
  const { base, project, globalRoot, home } = makeSyntheticGlobal(t);
  const runtimeHome = path.join(base, 'longrun-runtime');
  const launchAgentsDir = path.join(home, 'Library/LaunchAgents');
  fs.mkdirSync(launchAgentsDir, { recursive: true });
  fs.symlinkSync(superagentPkg, path.join(globalRoot, 'js-superagent'));
  fs.symlinkSync(longrunPkg, path.join(globalRoot, 'js-longrun'));

  const oldEnv = {};
  for (const [k, v] of Object.entries({ HOME: home, JS_SUPERAGENT_SKILL_HOME: undefined, JS_LONGRUN_HOME: runtimeHome })) {
    oldEnv[k] = process.env[k];
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
  t.after(() => {
    for (const [k, v] of Object.entries(oldEnv)) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  });

  bindComponents(project, { globalRoots: [globalRoot], source: 'global' });
  const { createLongrunServiceManager } = await import(new URL(`file://${path.join(longrunPkg, 'src/service.mjs')}`).href);
  const runLaunchctl = args => (args[0] === 'print' ? { status: 113, stdout: '', stderr: 'Could not find service' } : { status: 0, stdout: '', stderr: '' });
  const manager = createLongrunServiceManager(
    { projectRoot: project, runtimeHome, launchAgentsDir },
    { platform: 'darwin', uid: 501, runLaunchctl },
  );
  await manager.install(); // Installs raw bin/js-longrun.mjs instead of longrun-service.mjs.

  await assert.rejects(
    longrunServiceMain(
      ['--project', project, 'service', 'start', '--runtime-home', runtimeHome],
      {
        componentOptions: { globalRoots: [globalRoot] },
        cliDefaults: {
          dependencies: {
            createLongrunServiceManager: opts => createLongrunServiceManager(
              { ...opts, launchAgentsDir },
              { platform: 'darwin', uid: 501, runLaunchctl },
            ),
          },
        },
      },
    ),
    /bypasses this wrapper/,
  );
});
