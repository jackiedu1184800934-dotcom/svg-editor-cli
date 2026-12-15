import test from 'node:test';
import assert from 'node:assert/strict';
import { Outline } from './dist/Outline.js';
import { readFileSync } from 'node:fs';
const source = readFileSync('vscode-svg/sample/example.svg','utf8');
const parser = new Outline();
test('native outline data: hierarchy, no synthetic ID, exact offsets and live edits', () => {
  for (const xml of [source, source.replaceAll('\n','\r\n')]) {
    const [root] = parser.parse(xml);
    const [group] = root.children;
    assert.deepEqual([root.name,group.name,...group.children.map(x=>x.name)],['svg','g#flow','rect#start','text','g#next']);
    assert.equal(group.children[2].children[0].name,'circle#end');
    assert.equal(group.children[0].start,xml.indexOf('<rect'));
  }
  assert.equal(parser.parse(source.replace('start','入口'))[0].children[0].children[0].name,'rect#入口');
});
test('incomplete and invalid XML yield no symbols; next valid edit recovers', () => {
  for(const bad of ['<svg><g>', '<svg><g></svg>', '<svg', '', '<html/>']) assert.deepEqual(parser.parse(bad),[]);
  assert.equal(parser.parse(source).length,1);
});

test('source ranges include attributes and closing tags across BOM, CRLF, CDATA and comments',()=>{
  const text='<text id="标题" data-note="a > b">✨<![CDATA[</text>]]></text>';
  const group="<g><!-- <rect/> -->"+text+"<rect width='5' /></g>";
  const src='\uFEFF<?xml version="1.0"?>\r\n<svg>'+group+'</svg>\r\n';
  const [root]=parser.parse(src);
  const [g]=root.children;
  const slice=e=>src.slice(e.start,e.end);
  assert.equal(slice(root),'<svg>'+group+'</svg>');
  assert.equal(slice(g),group);
  assert.equal(slice(g.children[0]),text);
  assert.equal(slice(g.children[1]),"<rect width='5' />");
  assert.equal(g.children[0].name,'text#标题');
});

function outlineNames(entries) {
  return entries.map(({ name, children }) => [name, ...outlineNames(children)]);
}

test('a DOCTYPE example in a comment leaves only the real group under svg', () => {
  const xml = '<svg><!-- <!DOCTYPE svg> --><g id="flow"/></svg>';
  assert.deepEqual(outlineNames(parser.parse(xml)), [['svg', ['g#flow']]]);
});

test('an ENTITY example in CDATA leaves the text element without a synthetic ID', () => {
  const xml = '<svg><text><![CDATA[<!ENTITY demo>]]></text></svg>';
  assert.deepEqual(outlineNames(parser.parse(xml)), [['svg', ['text']]]);
});

test('box elements retain their XML hierarchy and source ranges with Chinese comments and CRLF', () => {
  const rect = '<rect id="n1-rect" width="160" height="60"/>';
  const label = '<text id="n1-label">开始</text>';
  for (const newline of ['\n', '\r\n']) {
    const group = [
      '<g id="n1" data-kind="box">',
      `    ${rect}`,
      `    ${label}`,
      '  </g>'
    ].join(newline);
    const xml = [
      '<svg>',
      '  <!-- 复合图形',
      '       矩形和文字属于同一组 -->',
      `  ${group}`,
      '</svg>'
    ].join(newline);
    const entries = parser.parse(xml);
    assert.deepEqual(outlineNames(entries), [['svg', ['g#n1', ['rect#n1-rect'], ['text#n1-label']]]]);
    const [root] = entries;
    const [g] = root.children;
    const slice = ({ start, end }) => xml.slice(start, end);
    assert.equal(slice(root), xml);
    assert.equal(slice(g), group);
    assert.deepEqual(g.children.map(slice), [rect, label]);
  }
});

test('real declarations and incomplete XML clear the outline until the next valid edit', () => {
  const valid = '<svg><g id="flow"/></svg>';
  for (const xml of [
    '<!DOCTYPE svg><svg/>',
    '<!DOCTYPE svg [<!ENTITY demo "开始">]><svg><text>&demo;</text></svg>',
    '<svg><g id="flow"/>'
  ]) {
    assert.deepEqual(parser.parse(xml), [], xml);
    assert.deepEqual(outlineNames(parser.parse(valid)), [['svg', ['g#flow']]]);
  }
});
