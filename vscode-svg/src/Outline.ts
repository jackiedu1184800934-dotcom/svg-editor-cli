import { DOMParser, type Element } from '@xmldom/xmldom';

export interface Entry {
  name: string;
  start: number;
  end: number;
  length: number;
  children: Entry[];
}

interface TagRange {
  start: number;
  end: number;
}

const sections = [['<!--', '-->'], ['<![CDATA[', ']]>'], ['<?', '?>']] as const;

/** Read only element boundaries. Keep offsets in the original UTF-16 text. */
function scanTags(source: string): TagRange[] {
  const tags: TagRange[] = [];
  // Sticky match at the current '<'. A quoted '>' does not close a tag.
  const element = /<(?:[^"'<>]|"[^"<]*"|'[^'<]*')+>/y;
  let cursor = 0;
  while (cursor < source.length) {
    const start = source.indexOf('<', cursor);
    if (start < 0) break;

    // Skip whole regions so examples inside them cannot act as tags or declarations.
    const section = sections.find(([prefix]) => source.startsWith(prefix, start));
    if (section) {
      const [prefix, terminator] = section;
      const end = source.indexOf(terminator, start + prefix.length);
      if (end < 0) throw Error('unterminated XML section');
      cursor = end + terminator.length;
      continue;
    }

    // Remaining markup declarations (including DTDs and entities) never reach the DOM.
    if (source.startsWith('<!', start)) throw Error('unsupported declaration');
    element.lastIndex = start;
    if (!element.test(source)) throw Error('incomplete tag');
    cursor = element.lastIndex;
    tags.push({ start, end: cursor });
  }
  return tags;
}

export class Outline {
  parse(source: string): Entry[] {
    try {
      const tags = scanTags(source);
      const xml = new DOMParser({onError: (_level, message) => { throw Error(message); }})
        .parseFromString(source.replace(/^\uFEFF/, ''), 'image/svg+xml');
      if (xml.documentElement?.localName !== 'svg') return [];

      // The DOM owns hierarchy and IDs, but normalizes newlines and lacks end offsets.
      let index = 0;
      const nextTag = (prefix: string): TagRange => {
        const tag = tags[index++];
        if (!tag || !source.startsWith(prefix, tag.start)) throw Error('tag mismatch');
        return tag;
      };
      const visit = (node: Element): Entry => {
        const tag = node.tagName;
        const open = nextTag('<' + tag);
        const children = Array.from(node.childNodes).filter((x): x is Element => x.nodeType === 1).map(visit);
        const last = source[open.end - 2] === '/' ? open : nextTag('</' + tag);
        const id = node.getAttribute('id');
        return { name: id ? tag + '#' + id : tag, start: open.start, end: last.end, length: tag.length, children };
      };
      const root = visit(xml.documentElement);
      return index === tags.length ? [root] : [];
    } catch { return []; } // A subsequent edit triggers a fresh parse.
  }
}
