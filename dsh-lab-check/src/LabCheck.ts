import { lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const pngSignature=Buffer.from('89504e470d0a1a0a','hex');

/** A fixed list of local evidence. Never execute code or follow symlinks in a submission. */
export class LabCheck {
  constructor(private readonly root: string) {}
  private readBytes(file: string): Buffer | undefined {
    try {
      let target=this.root;
      if (lstatSync(target).isSymbolicLink()) return;
      for (const part of file.split('/')) {
        target=join(target,part);
        if (lstatSync(target).isSymbolicLink()) return;
      }
      const stat=lstatSync(target);
      if (!stat.isFile() || !stat.size || stat.size>512*1024) return;
      return readFileSync(target);
    } catch { return; }
  }
  private read(file: string): string {
    return this.readBytes(file)?.toString('utf8').trim() ?? '';
  }
  run(): string {
    const readme=this.read('README.md'), report=this.read('doc/README.md');
    const links=new Set(Array.from(readme.matchAll(/\]\((https:\/\/github\.com\/[^)\s]+)\)/g),m=>m[1]!));
    let configured=false;
    try {
      const plugins=JSON.parse(this.read('plugins.config.json')).plugins;
      configured=Array.isArray(plugins) && plugins.length>0 && plugins.every(p=>
        typeof p?.module==='string' && p.module.trim() &&
        (p.enabled===undefined || typeof p.enabled==='boolean') &&
        (p.options===undefined || (p.options && typeof p.options==='object' && !Array.isArray(p.options))));
    } catch { /* a broken JSON file must produce a finding, not terminate the agent */ }
    const missing=['vscode-svg/sample/example.svg','vscode-svg/host-test.log']
      .filter(file=>!this.read(file));
    for (const file of ['doc/images/explorer.png','doc/images/outline.png']) {
      if (!this.readBytes(file)?.subarray(0,pngSignature.length).equals(pngSignature)) missing.push(file);
    }
    const rules: [boolean,string][]=[
      [!!readme,'README.md 有内容'],
      [['vscode-svg','src','dsh-lab-check'].every(dir=>[...links].some(link=>link.endsWith('/'+dir))),'README 含三部分 GitHub 目录链接'],
      [configured,'plugins.config.json 含有效模块条目'],
      [new Set(report.match(/^### ADR-\d+/gm)).size>=3,'doc/README.md 含至少三条不同编号的 ADR'],
      [['architecture.puml','architecture-p2.puml'].every(f=>/^@startuml\b[\s\S]+@enduml$/m.test(this.read('doc/'+f))),'重构前后两份 PlantUML'],
      [this.read('docs/metrics/README.md').includes('CLI 合计'),'代码指标汇总'],
      [['cli-1','box','extra'].every(n=>['txt','expected'].every(ext=>!!this.read('doc/transcript/'+n+'.'+ext))),'核心会话输入与预期输出'],
      [missing.length===0,'VS Code 样例、宿主记录与两张截图'+
        (missing.length?'（缺失或不合格：'+missing.join('、')+'）':'')]
    ];
    return ['交付检查 '+rules.filter(([ok])=>ok).length+'/'+rules.length,
      ...rules.map(([ok,label])=>(ok?'[已找到] ':'[待补] ')+label),
      'PNG 文件头不能证明截图内容正确。请另行核对组号、成员、链接权限、截图和测试结果。此工具只核查材料，不判分。'].join('\n');
  }
}
