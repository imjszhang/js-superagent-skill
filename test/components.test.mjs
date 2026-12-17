import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {inspectComponents,resolveComponent,importComponent,bindComponents,componentBindingPath,isServiceTeardownArgs,main as componentsMain} from '../skills/js-superagent-skill/scripts/components.mjs';
function fixture(t) {
  const base=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'skill components ')));
  const project=path.join(base,'project'),global=path.join(base,'prefix/lib/node_modules');
  fs.mkdirSync(project);fs.mkdirSync(global,{recursive:true});
  const options={globalRoots:[global],bindingHome:path.join(base,'bindings'),source:'auto'};
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));return {base,project,global,options};
}
function pkg(directory,name,version='0.15.0-alpha.17',options={}) {
  const root=path.join(directory,name);fs.mkdirSync(root,{recursive:true});
  fs.writeFileSync(path.join(root,'package.json'),JSON.stringify({name,version,type:'module',exports:{'.':{import:'./index.mjs'},'./public/*':'./*.mjs'},bin:{[name]:'./cli.mjs'},...options}));
  fs.writeFileSync(path.join(root,'index.mjs'),`export const location=${JSON.stringify(root)};`);
  fs.writeFileSync(path.join(root,'feature.mjs'),'export const feature=true;');
  fs.writeFileSync(path.join(root,'cli.mjs'),'console.log("fixture");');return root;
}
test('npm-run local PATH bins are not global components ahead of the project fallback',t=>{
  const f=fixture(t), local=pkg(path.join(f.project,'node_modules'),'js-superagent','0.15.0-alpha.18');
  const foreignModules=path.join(f.base,'another-project/node_modules');
  const foreign=pkg(foreignModules,'js-superagent','0.14.0-alpha.1');
  const localBin=path.join(foreignModules,'.bin'),npmBin=path.join(f.base,'npm-bin');
  fs.mkdirSync(localBin);fs.mkdirSync(npmBin);
  fs.symlinkSync(path.join(foreign,'cli.mjs'),path.join(localBin,'js-superagent'));
  fs.writeFileSync(path.join(npmBin,'npm'),`#!${process.execPath}\nprocess.stdout.write(${JSON.stringify(f.global)});\n`,{mode:0o700});
  const alias=path.join(f.base,'local-bin-alias');fs.symlinkSync(localBin,alias,'dir');
  const previous=process.env.PATH;process.env.PATH=[npmBin,localBin+'/../.bin',alias].join(path.delimiter);
  try {
    const selected=resolveComponent(f.project,'js-superagent',{source:'auto',bindingHome:f.options.bindingHome});
    assert.equal(selected.source,'local');assert.equal(selected.packageRoot,local);assert.equal(selected.version,'0.15.0-alpha.18');
    assert.throws(()=>resolveComponent(f.project,'js-superagent',{source:'global',bindingHome:f.options.bindingHome}),/Component not installed/);
    const global=pkg(path.join(f.base,'other-prefix/lib/node_modules'),'js-superagent');
    const globalBin=path.join(f.base,'other-prefix/bin');fs.mkdirSync(globalBin);
    fs.symlinkSync(path.join(global,'cli.mjs'),path.join(globalBin,'js-superagent'));
    process.env.PATH+=path.delimiter+globalBin;
    const discovered=resolveComponent(f.project,'js-superagent',{source:'auto',bindingHome:f.options.bindingHome});
    assert.equal(discovered.source,'global');assert.equal(discovered.packageRoot,global);
  } finally {if(previous===undefined)delete process.env.PATH;else process.env.PATH=previous;}
});
test('global-only project without package.json resolves imports and wildcard public exports without project writes',async t=>{
  const f=fixture(t);const root=pkg(f.global,'js-superagent');
  assert.equal(inspectComponents(f.project,f.options).components['js-superagent'].source,'global');
  assert.equal((await importComponent(f.project,'js-superagent',f.options)).location,root);
  assert.equal((await importComponent(f.project,'js-superagent/public/feature',f.options)).feature,true);
  assert.throws(()=>resolveComponent(f.project,'js-superagent/private',f.options),/public export/);
  assert.deepEqual(fs.readdirSync(f.project),[]);
});
test('global is default; explicit local remains available and inventory does not evaluate code',t=>{
  const f=fixture(t);pkg(f.global,'js-superagent');const local=pkg(path.join(f.project,'node_modules'),'js-superagent','0.15.0-alpha.15');
  fs.writeFileSync(path.join(local,'index.mjs'),'throw Error("do not import");');
  assert.equal(resolveComponent(f.project,'js-superagent',f.options).source,'global');
  assert.equal(resolveComponent(f.project,'js-superagent',{...f.options,source:'local'}).packageRoot,local);
  assert.equal(inspectComponents(f.project,{...f.options,source:'local'}).components['js-superagent'].version,'0.15.0-alpha.15');
});
test('bound packages work without npm/PATH, remain independent per project and reject manifest/Node drift',t=>{
  const f=fixture(t);const root=pkg(f.global,'js-superagent');bindComponents(f.project,{...f.options,source:'global'});
  const other=path.join(f.base,'other');fs.mkdirSync(other);assert.notEqual(componentBindingPath(other,f.options),componentBindingPath(f.project,f.options));
  const old=process.env.PATH;process.env.PATH='';try{assert.equal(resolveComponent(f.project,'js-superagent',f.options).packageRoot,root);}finally{process.env.PATH=old;}
  const manifest=path.join(root,'package.json'),original=fs.readFileSync(manifest);fs.writeFileSync(manifest,original+'\n');
  assert.throws(()=>resolveComponent(f.project,'js-superagent',f.options),/Bound component changed/);fs.writeFileSync(manifest,original);
  const file=componentBindingPath(f.project,f.options),binding=JSON.parse(fs.readFileSync(file));binding.nodeVersion='0.0.0';fs.writeFileSync(file,JSON.stringify(binding));
  assert.throws(()=>resolveComponent(f.project,'js-superagent',f.options),/Bound Node changed/);
});
test('binding does not silently change selection and explicit stopped replacement can recover drift',t=>{
  const f=fixture(t);const global=pkg(f.global,'js-superagent');bindComponents(f.project,{...f.options,source:'global'});
  pkg(path.join(f.project,'node_modules'),'js-superagent','0.15.0-alpha.15');
  assert.equal(resolveComponent(f.project,'js-superagent',{...f.options,source:'local'}).packageRoot,global);
  assert.throws(()=>bindComponents(f.project,{...f.options,source:'local'}),/already bound/);
  const manifest=path.join(global,'package.json');fs.appendFileSync(manifest,'\n');
  bindComponents(f.project,{...f.options,source:'local',replace:true});assert.equal(resolveComponent(f.project,'js-superagent',f.options).version,'0.15.0-alpha.15');
});
test('unknown global runtime is rejected instead of falling back to compatible local',t=>{
  const f=fixture(t);pkg(f.global,'js-superagent','99.0.0');pkg(path.join(f.project,'node_modules'),'js-superagent');
  assert.match(inspectComponents(f.project,f.options).issues[0],/Unsupported/);
  assert.throws(()=>resolveComponent(f.project,'js-superagent',f.options),/Unsupported/);
});
test('actual longrun peer and runtime SDK must resolve to selected packages, including nested duplicates',t=>{
  const f=fixture(t);const runtime=pkg(f.global,'js-superagent');const longrun=pkg(f.global,'js-longrun','0.2.0-alpha.1',{peerDependencies:{'js-superagent':'^0.15.0-alpha.0'}});
  pkg(f.global,'@larksuiteoapi/node-sdk','1.76.0');assert.equal(inspectComponents(f.project,f.options).issues.length,0);
  pkg(path.join(longrun,'node_modules'),'js-superagent');assert.throws(()=>resolveComponent(f.project,'js-longrun',f.options),/different js-superagent/);
  fs.rmSync(path.join(longrun,'node_modules'),{recursive:true});pkg(path.join(runtime,'node_modules'),'@larksuiteoapi/node-sdk','1.76.0');
  assert.throws(()=>resolveComponent(f.project,'js-superagent',f.options),/different @larksuiteoapi/);
});
test('existing service keeps local selection and blocks rebinding until registration is removed',t=>{
  const f=fixture(t);pkg(f.global,'js-superagent');const local=pkg(path.join(f.project,'node_modules'),'js-superagent','0.15.0-alpha.15');
  const old=process.env.JS_SUPERAGENT_HOME;process.env.JS_SUPERAGENT_HOME=path.join(f.base,'state');
  const directory=path.join(process.env.JS_SUPERAGENT_HOME,'projects','synthetic','service');fs.mkdirSync(directory,{recursive:true});fs.writeFileSync(path.join(directory,'manifest.json'),JSON.stringify({projectRoot:f.project}));
  try {assert.equal(resolveComponent(f.project,'js-superagent',f.options).packageRoot,local);assert.throws(()=>bindComponents(f.project,{...f.options,source:'global'}),/uninstall/);}
  finally {if(old===undefined)delete process.env.JS_SUPERAGENT_HOME;else process.env.JS_SUPERAGENT_HOME=old;}
});
test('longrun custom runtime binding retains local components and prevents global rebinding',t=>{
  const f=fixture(t);pkg(f.global,'js-superagent');const local=pkg(path.join(f.project,'node_modules'),'js-superagent','0.15.0-alpha.15');
  const runtimeHome=path.join(f.base,'custom-runtime'),runtimeDir=path.join(runtimeHome,'projects','synthetic');fs.mkdirSync(runtimeDir,{recursive:true});
  fs.writeFileSync(path.join(runtimeDir,'service.json'),JSON.stringify({projectRoot:f.project,intent:'running'}));
  fs.mkdirSync(path.join(f.project,'working/longrun'),{recursive:true});fs.writeFileSync(path.join(f.project,'working/longrun/runtime-binding.json'),JSON.stringify({schemaVersion:1,projectRoot:f.project,runtimeHome,runtimeDir}));
  assert.equal(resolveComponent(f.project,'js-superagent',f.options).packageRoot,local);
  assert.throws(()=>bindComponents(f.project,{...f.options,source:'global'}),/uninstall/);
});
test('binding real package roots works across npm links and package directory renames',t=>{
  const f=fixture(t),directory=path.join(f.base,'unpacked');pkg(f.base,'unpacked','0.2.4',{name:'js-agent-runtime'});
  fs.symlinkSync(directory,path.join(f.global,'js-agent-runtime'));
  bindComponents(f.project,{...f.options,source:'global'});
  assert.equal(resolveComponent(f.project,'js-agent-runtime',f.options).packageRoot,directory);
});
test('nested optional SDK is discovered and bound; engines and peer mismatches are rejected',t=>{
  const f=fixture(t),runtime=pkg(f.global,'js-superagent');
  const sdk=pkg(path.join(runtime,'node_modules'),'@larksuiteoapi/node-sdk','1.76.0');
  bindComponents(f.project,{...f.options,source:'global'});fs.appendFileSync(path.join(sdk,'package.json'),'\n');
  assert.throws(()=>resolveComponent(f.project,'js-superagent',f.options),/Bound component changed/);
  fs.rmSync(componentBindingPath(f.project,f.options));
  const longrun=pkg(f.global,'js-longrun','0.2.0-alpha.1',{peerDependencies:{'js-superagent':'^9.0.0'}});
  assert.throws(()=>resolveComponent(f.project,'js-longrun',f.options),/peer range/);
  fs.rmSync(longrun,{recursive:true});pkg(f.global,'js-agent-runtime','0.2.4',{engines:{node:'>=99.0.0'}});
  assert.throws(()=>resolveComponent(f.project,'js-agent-runtime',f.options),/requires Node/);
});
test('unknown public export preserves the native Node error code',t=>{
  const f=fixture(t);pkg(f.global,'js-superagent');assert.throws(()=>resolveComponent(f.project,'js-superagent/missing',f.options),{code:'ERR_PACKAGE_PATH_NOT_EXPORTED'});
});
test('managed installation rejects custom binding homes and exec cannot override project identity',async t=>{
  const f=fixture(t);const old=process.env.JS_SUPERAGENT_SKILL_HOME;process.env.JS_SUPERAGENT_SKILL_HOME=f.options.bindingHome;
  try {
    const {main}=await import('../skills/js-superagent-skill/scripts/project-agent.mjs');
    await assert.rejects(main(['--project',f.project,'service','install']),/default.*binding home/);
    const {main:componentsMain}=await import('../skills/js-superagent-skill/scripts/components.mjs');
    await assert.rejects(componentsMain(['--project',f.project,'exec','js-longrun','service','install']),/default.*binding home/);
    await assert.rejects(componentsMain(['--project',f.project,'exec','js-longrun','--project',f.base,'status']),/cannot override/);
  }finally{if(old===undefined)delete process.env.JS_SUPERAGENT_SKILL_HOME;else process.env.JS_SUPERAGENT_SKILL_HOME=old;}
});
test('concurrent binding operation refuses to overwrite an existing lock or binding',t=>{
  const f=fixture(t);pkg(f.global,'js-superagent');const file=componentBindingPath(f.project,f.options);
  fs.mkdirSync(file+'.lock',{recursive:true});assert.throws(()=>bindComponents(f.project,f.options),/in progress/);assert.equal(fs.existsSync(file),false);
  fs.rmdirSync(file+'.lock');bindComponents(f.project,f.options);const before=fs.readFileSync(file);
  assert.throws(()=>bindComponents(f.project,f.options),/already bound/);assert.deepEqual(fs.readFileSync(file),before);
});

test('component discovery and persisted binding are independent of hostname changes or lookup failure', async t => {
  const f=fixture(t);pkg(f.global,'js-superagent');
  const original=os.hostname;
  try {
    os.hostname=()=> 'initial-host';
    bindComponents(f.project,f.options);
    const before=fs.readFileSync(componentBindingPath(f.project,f.options));
    for(const host of [()=> 'renamed-host',()=> {throw Error('hostname unavailable');}]) {
      os.hostname=host;
      assert.equal(inspectComponents(f.project,f.options).bound,true);
      assert.equal(resolveComponent(f.project,'js-superagent',f.options).source,'global');
      assert.ok(await importComponent(f.project,'js-superagent',f.options));
      assert.deepEqual(fs.readFileSync(componentBindingPath(f.project,f.options)),before);
    }
  } finally {os.hostname=original;}
});

test('isServiceTeardownArgs allows only explicit service stop/uninstall commands', () => {
  assert.equal(isServiceTeardownArgs('js-superagent', ['service', 'stop']), true);
  assert.equal(isServiceTeardownArgs('js-superagent', ['service', 'uninstall']), true);
  assert.equal(isServiceTeardownArgs('js-longrun', ['service', 'stop']), true);
  assert.equal(isServiceTeardownArgs('js-longrun', ['service', 'uninstall']), true);
  assert.equal(isServiceTeardownArgs('js-longrun', ['service', 'stop', '--runtime-home', '/tmp/rt']), true);
  assert.equal(isServiceTeardownArgs('js-longrun', ['--runtime-home', '/tmp/rt', 'service', 'uninstall']), true);
  for (const [name, args] of [
    ['js-superagent', ['service', 'start']],
    ['js-superagent', ['service', 'install']],
    ['js-superagent', ['service', 'restart']],
    ['js-superagent', ['run']],
    ['js-superagent', ['serve']],
    ['js-superagent', ['knowledge', 'sync']],
    ['js-superagent', ['service', 'stop', '--extra']],
    ['js-longrun', ['service', 'start']],
    ['js-longrun', ['service', 'install']],
    ['js-longrun', ['service', 'restart']],
    ['js-longrun', ['watch']],
    ['js-longrun', ['tick']],
    ['js-longrun', ['service', 'stop', '--entrypoint', '/tmp/x']],
    ['js-longrun', ['service', 'stop', '--runtime-home']],
    ['js-longrun', ['service', 'stop', 'extra']],
    ['js-agent-runtime', ['service', 'stop']],
  ]) {
    assert.equal(isServiceTeardownArgs(name, args), false, `Expected false for ${name} ${JSON.stringify(args)}`);
  }
});

test('drifted global package allows controlled service stop/uninstall while keeping normal operations and rebind fail-closed', async t => {
  const f = fixture(t);
  const logFile = path.join(f.base, 'invocations.jsonl');
  const superagentHome = path.join(f.base, 'superagent-home');
  const longrunHome = path.join(f.base, 'longrun-home');
  const saServiceFile = path.join(superagentHome, 'projects', 'syn', 'service', 'manifest.json');
  const lrServiceFile = path.join(longrunHome, 'projects', 'syn', 'service.json');
  const makeCli = (componentName, manifestFile) => `
    import fs from 'node:fs';
    const args = process.argv.slice(2);
    fs.appendFileSync(${JSON.stringify(logFile)}, JSON.stringify({ component: ${JSON.stringify(componentName)}, args }) + '\\n');
    if (args.includes('uninstall') && fs.existsSync(${JSON.stringify(manifestFile)})) fs.unlinkSync(${JSON.stringify(manifestFile)});
  `;
  const saRoot = pkg(f.global, 'js-superagent', '0.18.0-alpha.5');
  fs.writeFileSync(path.join(saRoot, 'index.mjs'), `
    export const projectStateDirectory = () => ${JSON.stringify(path.join(superagentHome, 'projects', 'syn'))};
    export const createProjectAgent = () => ({});
  `);
  fs.writeFileSync(path.join(saRoot, 'cli.mjs'), makeCli('js-superagent', saServiceFile));
  const lrRoot = pkg(f.global, 'js-longrun', '0.2.0-alpha.8', { peerDependencies: { 'js-superagent': '^0.18.0-alpha.0' } });
  fs.writeFileSync(path.join(lrRoot, 'cli.mjs'), makeCli('js-longrun', lrServiceFile));

  const oldEnv = {};
  for (const [k, v] of Object.entries({
    JS_SUPERAGENT_SKILL_HOME: f.options.bindingHome,
    JS_SUPERAGENT_HOME: superagentHome,
    JS_LONGRUN_HOME: longrunHome,
  })) { oldEnv[k] = process.env[k]; process.env[k] = v; }
  t.after(() => {
    for (const [k, v] of Object.entries(oldEnv)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  });

  bindComponents(f.project, { ...f.options, source: 'global' });
  fs.mkdirSync(path.dirname(saServiceFile), { recursive: true });
  fs.writeFileSync(saServiceFile, JSON.stringify({ projectRoot: f.project, cliPath: path.join(saRoot, 'cli.mjs') }));
  fs.mkdirSync(path.dirname(lrServiceFile), { recursive: true });
  fs.writeFileSync(lrServiceFile, JSON.stringify({ projectRoot: f.project, entrypoint: path.join(lrRoot, 'cli.mjs') }));

  // Simulate in-place global upgrade drift on both packages.
  for (const [root, ver] of [[saRoot, '0.18.0-alpha.7'], [lrRoot, '0.2.0-alpha.9']]) {
    const file = path.join(root, 'package.json');
    const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
    manifest.version = ver;
    fs.writeFileSync(file, JSON.stringify(manifest));
  }

  // Default resolution, non-teardown exec, and bind --replace must all remain strictly fail-closed.
  assert.throws(() => resolveComponent(f.project, 'js-superagent', f.options), /Bound component changed/);
  await assert.rejects(importComponent(f.project, 'js-longrun', f.options), /Bound component changed/);
  assert.throws(() => bindComponents(f.project, { ...f.options, source: 'global', replace: true }), /Stop and uninstall/);
  for (const bad of [
    ['exec', 'js-superagent', 'service', 'start'],
    ['exec', 'js-superagent', 'service', 'restart'],
    ['exec', 'js-superagent', 'run'],
    ['exec', 'js-longrun', 'service', 'start'],
    ['exec', 'js-longrun', 'service', 'restart'],
    ['exec', 'js-longrun', 'watch'],
    ['exec', 'js-longrun', 'tick'],
  ]) {
    await assert.rejects(componentsMain(['--project', f.project, ...bad]), /Bound component changed/);
  }
  const { main: projectAgentMain } = await import('../skills/js-superagent-skill/scripts/project-agent.mjs');
  for (const bad of [['service', 'start'], ['service', 'restart'], ['run'], ['knowledge', 'sync']]) {
    await assert.rejects(projectAgentMain(['--project', f.project, ...bad]), /Bound component changed/);
  }

  // Arbitrary path substitution (packageRoot moved/symlinked) must STILL fail closed even with allowDriftedTeardown.
  const swappedDir = path.join(f.base, 'swapped-sa');
  fs.renameSync(saRoot, swappedDir);
  fs.symlinkSync(swappedDir, saRoot);
  assert.throws(() => resolveComponent(f.project, 'js-superagent', { ...f.options, allowDriftedTeardown: true }), /Bound component changed/);
  fs.unlinkSync(saRoot);
  fs.renameSync(swappedDir, saRoot);

  // Controlled teardown succeeds for service stop and service uninstall via both project-agent.mjs and components.mjs exec.
  const projectAgentPath = fileURLToPath(new URL('../skills/js-superagent-skill/scripts/project-agent.mjs', import.meta.url));
  for (const action of ['stop', 'uninstall']) {
    const res = spawnSync(process.execPath, [projectAgentPath, '--project', f.project, 'service', action], {
      encoding: 'utf8', env: { ...process.env }, shell: false,
    });
    assert.equal(res.status, 0, res.stderr);
  }
  assert.equal(fs.existsSync(saServiceFile), false);
  fs.writeFileSync(saServiceFile, JSON.stringify({ projectRoot: f.project, cliPath: path.join(saRoot, 'cli.mjs') }));
  await componentsMain(['--project', f.project, 'exec', 'js-superagent', 'service', 'stop']);
  await componentsMain(['--project', f.project, 'exec', 'js-superagent', 'service', 'uninstall']);
  await componentsMain(['--project', f.project, 'exec', 'js-longrun', 'service', 'stop']);
  await componentsMain(['--project', f.project, 'exec', 'js-longrun', 'service', 'uninstall']);
  const invocations = fs.readFileSync(logFile, 'utf8').trim().split('\n').map(line => JSON.parse(line));
  assert.equal(invocations.length, 6);
  assert.equal(fs.existsSync(saServiceFile), false);
  assert.equal(fs.existsSync(lrServiceFile), false);

  // After uninstalling services, bind --replace succeeds with the upgraded global packages.
  const rebound = bindComponents(f.project, { ...f.options, source: 'global', replace: true });
  assert.equal(rebound.components['js-superagent'].version, '0.18.0-alpha.7');
  assert.equal(rebound.components['js-longrun'].version, '0.2.0-alpha.9');
  assert.equal(resolveComponent(f.project, 'js-superagent', f.options).version, '0.18.0-alpha.7');
});

test('global or non-local longrun service registration without project-local js-* packages is not misclassified as existing-service-local', t => {
  const f = fixture(t);
  const saGlobal = pkg(f.global, 'js-superagent', '0.18.0-alpha.7');
  const lrGlobal = pkg(f.global, 'js-longrun', '0.2.0-alpha.9', { peerDependencies: { 'js-superagent': '^0.18.0-alpha.0' } });
  const longrunHome = path.join(f.base, 'longrun-home');
  const serviceFile = path.join(longrunHome, 'projects', 'syn', 'service.json');
  fs.mkdirSync(path.dirname(serviceFile), { recursive: true });
  fs.writeFileSync(serviceFile, JSON.stringify({
    projectRoot: f.project,
    entrypoint: path.join(lrGlobal, 'cli.mjs'),
    intent: 'running',
  }));
  const old = process.env.JS_LONGRUN_HOME;
  process.env.JS_LONGRUN_HOME = longrunHome;
  t.after(() => { if (old === undefined) delete process.env.JS_LONGRUN_HOME; else process.env.JS_LONGRUN_HOME = old; });

  // No node_modules/js-* in project -> must NOT be classified as existing-service-local.
  const inspectedAuto = inspectComponents(f.project, { ...f.options, source: 'auto' });
  assert.equal(inspectedAuto.selection, 'auto');
  assert.equal(inspectedAuto.components['js-superagent'].packageRoot, saGlobal);
  assert.equal(inspectedAuto.components['js-longrun'].packageRoot, lrGlobal);
  const inspectedGlobal = inspectComponents(f.project, { ...f.options, source: 'global' });
  assert.equal(inspectedGlobal.selection, 'global');
  assert.equal(inspectedGlobal.components['js-longrun'].packageRoot, lrGlobal);
  // Binding still requires uninstalling existing service registration first.
  assert.throws(() => bindComponents(f.project, { ...f.options, source: 'global' }), /uninstall/);

  // Even when project-local node_modules/js-superagent exists, an explicitly global-entrypoint service is not local-only.
  const localSa = pkg(path.join(f.project, 'node_modules'), 'js-superagent', '0.18.0-alpha.5');
  assert.equal(inspectComponents(f.project, { ...f.options, source: 'auto' }).selection, 'auto');
  assert.equal(inspectComponents(f.project, { ...f.options, source: 'auto' }).components['js-superagent'].packageRoot, saGlobal);

  // Genuine legacy local service (non-global entrypoint + project-local js-* package) remains protected as existing-service-local.
  fs.writeFileSync(serviceFile, JSON.stringify({
    projectRoot: f.project,
    entrypoint: path.join(f.project, 'adapters/longrun.mjs'),
    intent: 'running',
  }));
  const legacy = inspectComponents(f.project, { ...f.options, source: 'auto' });
  assert.equal(legacy.selection, 'existing-service-local');
  assert.equal(legacy.components['js-superagent'].packageRoot, localSa);
  assert.throws(() => inspectComponents(f.project, { ...f.options, source: 'global' }), /uninstall/);
});

test('same-major Node drift and deleted Cellar binary remain backward compatible, while engine mismatch and cross-major drift require rebind or controlled teardown', async t => {
  const f = fixture(t);
  const currentMajor = Number(process.versions.node.split('.')[0]);
  const liveNode = fs.realpathSync(process.execPath);
  const saRoot = pkg(f.global, 'js-superagent', '0.18.0-alpha.7', { engines: { node: `>=${currentMajor}.0.0` } });
  pkg(f.global, 'js-longrun', '0.2.0-alpha.9', { peerDependencies: { 'js-superagent': '^0.18.0-alpha.0' }, engines: { node: `>=${currentMajor}.0.0` } });
  bindComponents(f.project, { ...f.options, source: 'global' });

  const file = componentBindingPath(f.project, f.options);
  const missingOldNode = path.join(f.base, `Cellar/node@${currentMajor}/${currentMajor}.0.0/bin/node`);
  const driftedSameMajor = JSON.parse(fs.readFileSync(file, 'utf8'));
  driftedSameMajor.nodeExecutable = missingOldNode;
  driftedSameMajor.nodeVersion = `${currentMajor}.0.0`;
  fs.writeFileSync(file, JSON.stringify(driftedSameMajor));

  // 1. Same-major compatible drift (including deleted Cellar path) succeeds transparently using live Node.
  const inspected = inspectComponents(f.project, f.options);
  assert.equal(inspected.nodeExecutable, liveNode);
  assert.equal(inspected.nodeVersion, process.versions.node);
  assert.equal(inspected.nodeDrifted, true);
  assert.equal(inspected.boundNodeExecutable, missingOldNode);
  assert.equal(inspected.boundNodeVersion, `${currentMajor}.0.0`);
  const resolved = resolveComponent(f.project, 'js-superagent', f.options);
  assert.equal(resolved.nodeExecutable, liveNode);
  assert.equal(resolved.nodeVersion, process.versions.node);
  assert.equal((await importComponent(f.project, 'js-superagent', f.options)).location, saRoot);

  // 2. Same-major runtime that fails a bound component's engines.node rejects normal resolution, but allows controlled teardown.
  const impossibleEngine = JSON.parse(fs.readFileSync(file, 'utf8'));
  impossibleEngine.components['js-superagent'].engines = { node: '>=99.0.0' };
  fs.writeFileSync(file, JSON.stringify(impossibleEngine));
  assert.throws(() => resolveComponent(f.project, 'js-superagent', f.options), /Bound Node changed/);
  const teardownSameMajor = resolveComponent(f.project, 'js-superagent', { ...f.options, allowDriftedTeardown: true });
  assert.equal(teardownSameMajor.nodeExecutable, liveNode);

  // 3. Cross-major drift with deleted bound binary rejects normal resolution, while controlled teardown falls back to live Node.
  const crossMajor = JSON.parse(fs.readFileSync(file, 'utf8'));
  crossMajor.components['js-superagent'].engines = { node: `>=${currentMajor}.0.0` };
  crossMajor.nodeVersion = '0.0.0';
  crossMajor.nodeExecutable = path.join(f.base, 'deleted-major-node');
  fs.writeFileSync(file, JSON.stringify(crossMajor));
  assert.throws(() => resolveComponent(f.project, 'js-superagent', f.options), /Bound Node changed/);
  const teardownCrossMajor = resolveComponent(f.project, 'js-superagent', { ...f.options, allowDriftedTeardown: true });
  assert.equal(teardownCrossMajor.nodeExecutable, liveNode);
  assert.equal(teardownCrossMajor.nodeVersion, process.versions.node);
});
