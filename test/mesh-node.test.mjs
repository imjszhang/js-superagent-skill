import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

function fixture(t) {
  const home=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'node policy ')));
  t.after(()=>fs.rmSync(home,{recursive:true,force:true}));
  const root=path.join(home,'my app');
  fs.mkdirSync(root);
  const digest=createHash('sha256').update(root).digest('hex');
  const base=path.join(home,'.local/share/js-mesh');
  const pin=path.join(base,'project-agent/pins',digest+'.json');
  const node=path.join(base,'node-runtime/current/bin/node');
  fs.mkdirSync(path.dirname(pin),{recursive:true});
  fs.mkdirSync(path.dirname(node),{recursive:true});
  fs.copyFileSync(process.execPath,node,fs.constants.COPYFILE_FICLONE);
  fs.chmodSync(node,0o700);
  // Homebrew's executable loads libnode relative to the bin directory.
  const lib=path.resolve(path.dirname(fs.realpathSync(process.execPath)),'../lib');
  if(process.platform==='darwin'&&fs.existsSync(lib))
    fs.symlinkSync(lib,path.resolve(path.dirname(node),'../lib'),'dir');
  fs.writeFileSync(pin,JSON.stringify({schemaVersion:1,project:digest,node:'mesh'}),{mode:0o600});
  const script=fileURLToPath(new URL('../skills/js-superagent-skill/scripts/components.mjs',import.meta.url));
  const env={HOME:home,PATH:path.dirname(process.execPath)+':/usr/bin:/bin'};
  const invoke=(bin,...args)=>spawnSync(bin,[script,'--project',root,...args],{env,encoding:'utf8'});
  const binding=path.join(home,'.js-superagent-skill/projects',digest,'components.json');
  for (const [name,version] of [['js-superagent','0.18.0-alpha.10'],['js-longrun','0.2.0-alpha.9']]) {
    const folder=path.join(root,'node_modules',name);
    fs.mkdirSync(folder,{recursive:true});
    fs.writeFileSync(path.join(folder,'package.json'),JSON.stringify({name,version,type:'module',exports:{'.':'./index.mjs','./cli':'./index.mjs'},peerDependencies:name==='js-longrun'?{'js-superagent':'>=0.18.0-alpha.0'}:{}}));
    fs.writeFileSync(path.join(folder,'index.mjs'),'export function handleGenericCommand(input){return input.flags.get("node")}');
  }
  return {home,root,node,invoke,binding,env,pin};
}
test('managed binding and rebind refuse a compatible terminal interpreter before writing',t=>{
  const {node,invoke,binding,pin}=fixture(t);
  const args=['bind','--source','local'];
  assert.match(invoke(process.execPath,...args).stderr,/JS Mesh manages/);
  assert.ok(!fs.existsSync(binding));
  const result=invoke(node,...args);
  assert.equal(result.status,0,result.stderr);
  const before=fs.readFileSync(binding,'utf8');
  assert.match(invoke(process.execPath,...args,'--replace').stderr,/JS Mesh manages/);
  assert.equal(fs.readFileSync(binding,'utf8'),before);
  assert.equal(JSON.parse(invoke(process.execPath,'inspect').stdout).nodeExecutable,node);
  for(const name of ['js-superagent','js-longrun']){
    assert.match(invoke(process.execPath,'exec',name,'service','install').stderr,/project service wrapper/);
  }
  fs.chmodSync(pin,0o644);
  assert.match(invoke(process.execPath,'inspect').stderr,/Unsafe JS Mesh/);
  fs.chmodSync(pin,0o600);
  fs.unlinkSync(node);
  assert.match(invoke(process.execPath,'inspect').stderr,/runtime unavailable/);
  fs.unlinkSync(pin);
  assert.equal(JSON.parse(invoke(process.execPath,'inspect').stdout).nodeExecutable,fs.realpathSync(process.execPath));
});
test('managed longrun host adapters use the pin, reject overrides and preserve teardown',async t=>{
  const {node,root,invoke,env}=fixture(t);
  const result=invoke(node,'bind','--source','local');assert.equal(result.status,0,result.stderr);
  const moduleUrl=new URL('../skills/js-superagent-skill/scripts/components.mjs',import.meta.url);
  const probe=spawnSync(process.execPath,['--input-type=module','-e',[
    'import {importComponent} from '+JSON.stringify(moduleUrl.href)+';',
    'import assert from "node:assert/strict";',
    'const root=process.argv[1];const api=await importComponent(root,"js-longrun/cli");',
    'const req={command:"service",taskId:"install",root,flags:new Map()};',
    'assert.equal(api.handleGenericCommand(req),process.argv[2]);',
    'req.flags.set("node",process.execPath);assert.throws(()=>api.handleGenericCommand(req),/JS Mesh/);',
    'req.taskId="uninstall";assert.equal(api.handleGenericCommand(req),process.execPath);'
  ].join('\n'),root,node],{env,encoding:'utf8'});
  assert.equal(probe.status,0,probe.stderr);
});
