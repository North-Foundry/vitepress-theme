import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { DefaultTheme, MarkdownEnv, MarkdownRenderer } from 'vitepress';

import { searchFields } from '../search/index.ts';

/**
 * A section of a page: the titles that lead to it, its own last, and its text.
 */
export interface PageSection {
  anchor: string;
  titles: string[];
  text: string;
}

/**
 * The deepest heading with a result of its own. The text under deeper ones belongs to the section above.
 */
const DEEPEST_HEADING = 3;

/**
 * Makes VitePress write an index of each language, which `DocsSearch` reads.
 */
export const localSearch: DefaultTheme.Config['search'] = {
  provider: 'local',
  options: {
    _render: renderForSearch,
    miniSearch: {
      // VitePress passes every option of MiniSearch on, though its types name only a few.
      options: searchFields as object,
      _splitIntoSections: (_file, html) => splitIntoSections(html),
    },
  },
};

/**
 * Renders a page to index. A page not translated yet has no file of its own, so its language gets the
 * text of the original, as the page does. `search: false` in the front matter leaves a page out.
 */
async function renderForSearch(source: string, environment: MarkdownEnv, markdown: MarkdownRenderer): Promise<string> {
  const text = source || readOriginal(environment);
  const html = await markdown.renderAsync(text, environment);
  return environment.frontmatter?.search === false ? '' : html;
}

/**
 * Reads the page that a missing translation stands for, or nothing when there is none.
 */
function readOriginal({ path, relativePath, localeIndex }: MarkdownEnv): string {
  if (!localeIndex || localeIndex === 'root' || !relativePath.startsWith(`${localeIndex}/`)) {
    return '';
  }
  const original = join(path.slice(0, -relativePath.length), relativePath.slice(localeIndex.length + 1));
  return existsSync(original) ? readFileSync(original, 'utf8') : '';
}

/**
 * Splits the HTML of a page at its headings. VitePress's own way needs a link inside each heading,
 * which this theme does not write.
 */
export function splitIntoSections(html: string): PageSection[] {
  const headings = [...html.matchAll(/<h([1-6])\b([^>]*)>(.*?)<\/h\1>/gs)].filter(
    ([, level]) => Number(level) <= DEEPEST_HEADING,
  );
  const above: string[] = [];

  return headings.map((heading, index) => {
    const [whole, level, attributes, content] = heading;
    above.length = Math.min(above.length, Number(level) - 1);
    above[Number(level) - 1] = readableText(content!);
    const end = headings[index + 1]?.index ?? html.length;
    return {
      // The first heading is the page itself, whose address needs no anchor.
      anchor: level === '1' ? '' : (/\bid="([^"]*)"/.exec(attributes!)?.[1] ?? ''),
      titles: above.filter(Boolean),
      text: readableText(html.slice(heading.index + whole.length, end)),
    };
  });
}

/** The elements inside a line, which do not part the words around them. */
const INLINE_TAG = /<\/?(?:a|b|code|em|i|kbd|mark|s|span|strong|sub|sup)\b[^>]*>/gi;

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };

/**
 * Reduces HTML to the text a reader sees.
 */
function readableText(html: string): string {
  return html
    .replace(INLINE_TAG, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (entity, decimal, hexadecimal, name) => {
      if (name) {
        return entities[name] ?? entity;
      }
      return String.fromCodePoint(decimal ? Number(decimal) : Number.parseInt(hexadecimal, 16));
    })
    .replace(/[\s\u200B]+/g, ' ')
    .trim();
}
