import type { Plugin, PluginContext, Points, Options } from '../application/Extensions.js';
import { ShapeFactory } from '../domain/ShapeFactory.js';
import { CommandRegistry } from '../cli/CommandRegistry.js';

export type Manifest = {name: string; contributes?: Partial<Record<keyof Points, string[]>>};
type Tables = { [K in keyof Points]: Map<string, Points[K]> };
const categories = ['shapes','commands','decorators','attributes'] as const;
const tables = (): Tables => ({shapes:new Map(),commands:new Map(),decorators:new Map(),attributes:new Map()});
const required = {shapes:['create','read'], commands:['create'], attributes:['handles','apply'], decorators:['suffix']};

/** A plugin only sees a one-use staging facade. Nothing is visible before validation. */
export class Registry {
  readonly #active = tables();
  async install(manifest: Manifest, plugin: Plugin, options: Options = {}): Promise<void> {
    const pending = tables();
    let closed = false;
    let invalid = '';
    const context: PluginContext = {
      register: <K extends keyof Points>(category: K, key: string, value: Points[K]) => {
        if (closed) throw Error('registration closed');
        if (!categories.includes(category) || typeof key !== 'string' || !/^\S+$/.test(key))
          invalid = 'invalid registration';
        else if (pending[category].has(key) || this.#active[category].has(key))
          invalid = `duplicate registration: ${category}/${key}`;
        else if (!value || required[category].some(k => typeof Reflect.get(value,k) !== 'function')
            || (category==='decorators' && !['undefined','function'].includes(typeof Reflect.get(value,'prepare')))
            || ((category==='commands'||category==='shapes') && typeof Reflect.get(value,'usage') !== 'string'))
          invalid = `invalid extension: ${category}/${key}`;
        if (invalid) throw Error(invalid);
        pending[category].set(key, value);
      }
    };
    try {
      await plugin.activate(context,options);
      if (invalid) throw Error(invalid);
    } catch (e) {
      if (invalid.startsWith('duplicate registration:')) throw Error(invalid);
      throw Error(`plugin failed to activate: ${manifest.name} (${e instanceof Error ? e.message : e})`);
    } finally { closed = true; }
    const declared: string[] = [], actual: string[] = [];
    const claim = manifest.contributes ?? {};
    let malformed = manifest.contributes === null || Array.isArray(claim) || typeof claim!=='object'
      || Object.keys(claim).some(k => !(categories as readonly string[]).includes(k));
    for (const group of categories) {
      const names = claim[group] === undefined ? [] : claim[group];
      if (!Array.isArray(names) || names.some(k => typeof k !== 'string') || new Set(names).size !== names.length)
        malformed = true;
      else declared.push(...names.map(k => group+'/'+k));
      for (const key of pending[group].keys()) actual.push(group+'/'+key);
    }
    declared.sort(); actual.sort();
    if (malformed || JSON.stringify(declared) !== JSON.stringify(actual))
      throw Error(`plugin manifest mismatch: ${manifest.name} (declared: ${malformed ? 'invalid' : declared.join(', ')}, registered: ${actual.join(', ')})`);
    const commit = <K extends keyof Points>(group: K) => {
      for (const [key,value] of pending[group]) this.#active[group].set(key,value);
    };
    categories.forEach(commit);
  }
  get shapes(): ShapeFactory { return new ShapeFactory(this.#active.shapes); }
  get commands(): CommandRegistry {
    const {commands,attributes,decorators} = this.#active;
    return new CommandRegistry(commands, {
      shapes:this.shapes, handlers:[...attributes.values()], decorators:[...decorators.values()],
      usages:()=>Array.from(commands.values(), command=>command.usage)
    });
  }
}
