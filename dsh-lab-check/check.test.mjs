import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { LabCheck } from './dist/LabCheck.js';
import plugin from './dist/index.js';
test('partial checklist: malformed config and links never followed or reproduced', t=>{
  const root=mkdtempSync(join(tmpdir(),'lab-evidence-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const checker=new LabCheck(root);assert.match(checker.run(),/0\/8/);
  writeFileSync(join(root,'README.md'),'PRIVATE EXAMPLE');
  writeFileSync(join(root,'plugins.config.json'),'{');
  symlinkSync(process.cwd()+'/doc',join(root,'doc'));
  assert.match(checker.run(),/1\/8/);assert.doesNotMatch(checker.run(),/PRIVATE EXAMPLE/);
});
test('tool registration, cancellation, display and read-only dispatch',async()=>{
  let tool;plugin.apply({tools:{register(t){tool=t}}});
  assert.equal(tool.name,'lab_check');
  const value=await tool.execute({}, {signal:new AbortController().signal});
  assert.match(value,/交付检查/);
  assert.equal(tool.output.render({},value)[0].text,value);
  await assert.rejects(tool.execute({}, {signal:AbortSignal.abort()}),/abort/i);
});

test('invalid module options and enabled flags never count as valid configuration', t=>{
  const dir=mkdtempSync(join(tmpdir(),'dsh-config-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const check=entry=>{
    writeFileSync(join(dir,'plugins.config.json'),JSON.stringify({plugins:[entry]}));
    return new LabCheck(dir).run();
  };
  for(const bad of [{enabled:'false'},{options:null},{options:[]},{module:'  '}])
    assert.match(check({module:'./test',...bad}),/交付检查 0\/8/);
  assert.match(check({module:'./test',options:{text:'ok'},enabled:false}),/交付检查 1\/8/);
});

test('demo waits for executor readiness independently of unrelated tools',async()=>{
  const {apply}=await import('./demo.cjs');
  let attempts=0;
  await assert.rejects(apply({tools:{
    get:key=>key==='lab_check',
    execute:async()=>{
      if (++attempts===1)throw Object.assign(Error('starting'),{name:'ToolExecutorUnavailableError'});
      throw Error('real failure');
    }
  }}),/real failure/);
  assert.equal(attempts,2);
});

const explorer='doc/images/explorer.png';
const outline='doc/images/outline.png';
const sample='vscode-svg/sample/example.svg';
const hostLog='vscode-svg/host-test.log';
const marker='PRIVATE_TEST_CONTENT_173';
const limit=512*1024;

function workspace(t) {
  const root=mkdtempSync(join(tmpdir(),'dsh-evidence-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  return root;
}

function copyEvidence(root,files) {
  for (const file of files) {
    const target=join(root,file);
    mkdirSync(dirname(target),{recursive:true});
    copyFileSync(file,target);
  }
}

function vscodeOnly(t) {
  const root=workspace(t);
  copyEvidence(root,[sample,hostLog,explorer,outline]);
  writeFileSync(join(root,hostLog),marker);
  return root;
}

function addSessions(root) {
  const dir=join(root,'doc/transcript');
  mkdirSync(dir,{recursive:true});
  for (const name of ['cli-1','box','extra']) {
    writeFileSync(join(dir,name+'.txt'),'init 800 600\n');
    writeFileSync(join(dir,name+'.expected'),'canvas 800x600 created\n');
  }
}

function complete(t) {
  const root=vscodeOnly(t);
  copyEvidence(root,['README.md','plugins.config.json','doc/README.md',
    'doc/architecture.puml','doc/architecture-p2.puml','docs/metrics/README.md']);
  addSessions(root);
  return root;
}

// Compare all eight statuses so a failure in a different rule cannot go unnoticed.
function report(root,passed) {
  const output=new LabCheck(root).run();
  assert.ok(!output.includes(marker) && !output.includes(basename(root)) &&
    !output.includes(root),'report exposed file contents or a temporary path');
  const [score,...lines]=output.split(/\r?\n/);
  assert.equal(score,'交付检查 '+passed.length+'/8');
  const rows=lines.filter(line=>/^\[(已找到|待补)\]/.test(line));
  assert.equal(rows.length,8);
  rows.forEach((line,i)=>assert.ok(line.startsWith(passed.includes(i+1)?'[已找到]':'[待补]'),line));
  assert.match(rows[6],/核心会话/);
  assert.match(rows[7],/VS Code/);
  return {score,rows};
}

function rejected(root,...missing) {
  const {rows}=report(root,[]);
  for (const path of [explorer,outline,sample,hostLog])
    assert.equal(rows[7].includes(path),missing.includes(path),rows[7]);
}

test('D: only rule 8 passes with all four VS Code files',t=>{
  report(vscodeOnly(t),[8]);
});

for (const path of [explorer,outline,sample,hostLog]) {
  test('D: missing '+path+' invalidates rule 8',t=>{
    const root=vscodeOnly(t);
    rmSync(join(root,path));
    rejected(root,path);
  });
}

for (const path of [explorer,outline]) {
  test('D demo: remove '+path+' from a complete copy',t=>{
    const root=complete(t);
    const before=report(root,[1,2,3,4,5,6,7,8]);
    t.diagnostic(before.score+'  '+before.rows[7]);
    rmSync(join(root,path));
    const after=report(root,[1,2,3,4,5,6,7]);
    assert.deepEqual(after.rows.slice(0,7),before.rows.slice(0,7));
    assert.ok(after.rows[7].includes(path),after.rows[7]);
    assert.ok(!after.rows[7].includes(path===explorer?outline:explorer));
    t.diagnostic(after.score+'  '+after.rows[7]);
  });
}

test('D: both missing screenshots are listed together',t=>{
  const root=vscodeOnly(t);
  for (const path of [explorer,outline]) rmSync(join(root,path));
  rejected(root,explorer,outline);
});

const png=readFileSync(explorer);
const padded=size=>Buffer.concat([png,Buffer.alloc(size-png.length)]);
for (const [name,bytes] of [
  ['fake PNG with a wrong eighth byte',Buffer.concat([png.subarray(0,7),Buffer.from('X'+marker)])],
  ['empty PNG',Buffer.alloc(0)],
  ['PNG one byte over 512 KiB',padded(limit+1)]
]) {
  test('D: reject '+name,t=>{
    const root=vscodeOnly(t);
    writeFileSync(join(root,outline),bytes);
    rejected(root,outline);
  });
}

test('D: accept exactly 512 KiB with a PNG signature',t=>{
  const root=vscodeOnly(t);
  writeFileSync(join(root,explorer),padded(limit));
  report(root,[8]);
});

test('D: a directory named outline.png is not an image',t=>{
  const root=vscodeOnly(t);
  rmSync(join(root,outline));
  mkdirSync(join(root,outline));
  rejected(root,outline);
});

test('D: reject a file symlink even if the target is a real PNG',t=>{
  const root=vscodeOnly(t);
  rmSync(join(root,outline));
  symlinkSync(join(root,explorer),join(root,outline),'file');
  rejected(root,outline);
});

test('D: reject a symlink in the parent directory of both screenshots',t=>{
  const root=vscodeOnly(t);
  const images=join(root,'doc/images'), real=join(root,'real-images');
  renameSync(images,real);
  symlinkSync(real,images,'dir');
  rejected(root,explorer,outline);
});

test('D: removing extra.expected affects only rule 7',t=>{
  const root=complete(t);
  const before=report(root,[1,2,3,4,5,6,7,8]);
  rmSync(join(root,'doc/transcript/extra.expected'));
  const after=report(root,[1,2,3,4,5,6,8]);
  assert.deepEqual(after.rows.slice(0,6),before.rows.slice(0,6));
  assert.equal(after.rows[7],before.rows[7]);
  t.diagnostic(before.score+' -> '+after.score+'  '+after.rows[6]);
});
