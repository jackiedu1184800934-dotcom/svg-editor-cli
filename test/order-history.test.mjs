import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';

const input = [
  'init', 'create g g', 'create rect r 0 0 40 20 in g', 'create circle c 30 30 8 in g',
  'save order.svg', 'tree', 'stats',
  'front r', 'tree', 'stats', 'dir',
  'undo', 'tree', 'dir', 'stats',
  'redo', 'tree', ''
].join('\n');

const saved = [
  'svg (800x600)',
  '└── g#g',
  '    ├── rect#r  x=0 y=0 w=40 h=20',
  '    └── circle#c  cx=30 cy=30 r=8'
];
const front = [
  'svg (800x600) *',
  '└── g#g *',
  '    ├── circle#c  cx=30 cy=30 r=8',
  '    └── rect#r  x=0 y=0 w=40 h=20'
];
const savedStats = 'rect: 1  circle: 1  (total 2, containers 1)';
const frontStats = 'circle: 1  rect: 1  (total 2, containers 1)';
const listing = '[FILE]  order.svg';

test('front changes ancestor stars and stats order; stats and dir preserve undo/redo in both assemblies', t => {
  function replay(args) {
    const cwd = mkdtempSync(join(tmpdir(), 'svg-order-'));
    t.after(() => rmSync(cwd, {recursive:true, force:true}));
    const result = spawnSync(process.execPath, [resolve('dist/cli/Main.js'), ...args],
      {cwd, input, encoding:'utf8', timeout:10000});
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.deepEqual(result.stdout.trimEnd().split(/\r?\n/), [
      'canvas 800x600 created', 'g#g created', 'rect#r created in g#g', 'circle#c created in g#g',
      'saved to order.svg (3 elements)', ...saved, savedStats,
      'rect#r brought to front', ...front, frontStats, listing,
      'undone: rect#r brought to front', ...saved, listing, savedStats,
      'redone: rect#r brought to front', ...front
    ], args[0] ?? 'default');
    return result.stdout;
  }
  assert.equal(replay([]), replay(['--config', resolve('plugins.config.json')]));
});
