import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Bootstrap} from '../dist/host/Bootstrap.js';
import {Registry} from '../dist/host/Registry.js';
import {PluginLoader} from '../dist/host/PluginLoader.js';

test('empty host, missing optional providers and wrong extension results',async()=>{
  const empty=Bootstrap.interpreter(new Registry());
  assert.deepEqual(empty.execute('init'),['error: unknown command: init']);
  const base=await Bootstrap.base();
  const cli=Bootstrap.interpreter(base);
  assert.doesNotMatch(cli.execute('help').join('\n'),/^(dir|stats)$/m);
  assert.deepEqual(cli.execute('stats'),['error: unknown command: stats']);
  assert.deepEqual(cli.execute('dir'),['error: unknown command: dir']);
  const invalid={shapes:['wrong'],commands:['strange'],decorators:['bad-label']};
  await base.install({name:'invalid',contributes:invalid},{activate(ctx){
    ctx.register('shapes','wrong',{usage:'wrong',create(){return {}},read(){return {}}});
    ctx.register('commands','strange',{usage:'strange',create:()=>({execute:()=>1})});
    ctx.register('decorators','bad-label',{suffix:()=>'\n'});
  }});
  const app=Bootstrap.interpreter(base);app.execute('init');
  assert.deepEqual(app.execute('create wrong x'),['error: invalid shape result: wrong']);
  assert.deepEqual(app.execute('strange'),['error: invalid command output: strange']);
  assert.deepEqual(app.execute('tree'),['error: invalid tree label']);
});
test('cross-category staging, bad contract and identical registration name in separate slots',async()=>{
  const base=await Bootstrap.base(),errors=[];
  const loader=new PluginLoader(base,s=>errors.push(s));
  const manifest={name:'group',contributes:{decorators:['dual'],commands:['dual']}};
  const activate=ctx=>{
    ctx.register('decorators','dual',{suffix:()=>'+1'});
    ctx.register('commands','dual',{usage:'dual',create:()=>({execute:()=>['ok']})});
  };
  await loader.load({manifest,load:async()=>({default:{activate(ctx){activate(ctx);throw Error('cancel')}}})});
  await loader.load({manifest,load:async()=>({default:{activate(ctx){ctx.register('commands','dual',{})}}})});
  assert.equal(errors.length,2);assert.match(errors[1],/invalid extension/);
  const before=Bootstrap.interpreter(base);before.execute('init');
  assert.deepEqual(before.execute('tree'),['svg (800x600)']);
  await base.install(manifest,{activate});
  const cli=Bootstrap.interpreter(base);cli.execute('init');
  assert.deepEqual(cli.execute('dual'),['ok']);assert.deepEqual(cli.execute('tree'),['svg (800x600) +1']);
});
test('single handler touches both parts then fails, preserving current content and both history branches',async()=>{
  const registry=await Bootstrap.compose([]);
  await registry.install({name:'fail',contributes:{attributes:['fail']}},{activate(ctx){
    ctx.register('attributes','fail',{handles:(s,k)=>k==='fail',apply(s){
      s.children[0].set('fill','red');s.children[1].set('text','changed');throw Error('rolled back');
    }});
  }});
  const cli=Bootstrap.interpreter(registry),r=cmd=>cli.execute(cmd).join('\n');
  r('init');r('create box n 10 10 100 80 A');r('set n label B');r('undo');
  const a=r('tree');assert.equal(r('set n fail x'),'error: rolled back');assert.equal(r('tree'),a);
  r('redo');assert.match(r('tree'),/"B"/);r('undo');assert.equal(r('tree'),a);
  r('undo');assert.doesNotMatch(r('tree'),/g#n/);
});

for (const prepare of [42, 'invalid', null, false]) {
  test(`invalid decorator prepare (${JSON.stringify(prepare)}) rolls back the whole plugin`, async () => {
    const registry = await Bootstrap.base(), errors = [];
    const loader = new PluginLoader(registry, message => errors.push(message));
    const loadTag = (name, tag) => loader.load({
      manifest: {name, contributes: {decorators: [name]}},
      load: async () => ({default: {activate(ctx) {
        ctx.register('decorators', name, tag);
      }}})
    });

    await loadTag('before', {suffix: () => 'before'});
    await loader.load({
      manifest: {name: 'bad', contributes: {commands: ['ghost'], decorators: ['bad-label']}},
      load: async () => ({default: {activate(ctx) {
        ctx.register('commands', 'ghost', {usage: 'ghost', create: () => ({execute: () => ['ok']})});
        ctx.register('decorators', 'bad-label', {prepare, suffix: () => ''});
      }}})
    });
    assert.deepEqual(errors, ['error: plugin failed to activate: bad (invalid extension: decorators/bad-label)']);

    let prepared = false;
    await loadTag('after', {
      prepare() { prepared = true; },
      suffix: () => prepared ? 'ready' : 'unprepared'
    });
    await loadTag('optional', {prepare: undefined, suffix: () => 'optional'});
    assert.equal(errors.length, 1);
    const cli = Bootstrap.interpreter(registry);
    cli.execute('init');
    assert.deepEqual(cli.execute('ghost'), ['error: unknown command: ghost']);
    assert.deepEqual(cli.execute('tree'), ['svg (800x600) before ready optional']);
  });
}
