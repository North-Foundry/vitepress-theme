import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { newYorkTheme, sandpostTheme } from '@north-foundry/web-ui/themes';
import { createMarkdownRenderer } from 'vitepress';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { documentationTheme } from '../src/config/index.ts';
import { markDocument } from '../src/config/product.ts';
import { findUntranslatedPages } from '../src/config/translations.ts';

const directory = mkdtempSync(join(tmpdir(), 'vitepress-theme-'));
afterAll(() => rmSync(directory, { recursive: true }));

describe('Markdown', () => {
  let render: (source: string, environment?: object) => Promise<string>;
  beforeAll(async () => {
    const markdown = await createMarkdownRenderer(directory, documentationTheme({ theme: sandpostTheme }).markdown);
    render = (source, environment) => markdown.renderAsync(source, environment);
  });

  it('writes callouts with their own title or none', async () => {
    expect(await render('::: warning\nText\n:::')).toContain('<DocsCallout type="warning">\n');
    expect(await render('::: tip My **title**\nText\n:::')).toContain('<template #title>My <strong>title</strong></template>');
    expect(await render('> [!CAUTION]\n> Text')).toContain('<DocsCallout type="danger">');
  });

  it('keeps the headings of the page when a callout has a title', async () => {
    const environment: { headers?: { title: string }[] } = {};
    await render('## Before\n\n::: tip Title\nText\n:::\n\n## After', environment);
    expect(environment.headers?.map(({ title }) => title)).toEqual(['Before', 'After']);
  });

  it('draws a line above each section, but not between two headings or above a subsection', async () => {
    const html = await render('# Page\n\n## First\n\nText\n\n### Part\n\nText\n\n## Second');
    expect(html.match(/<Separator \/>\s*<h\d id="[\w-]+"/g)).toEqual(['<Separator />\n<h2 id="second"']);
  });

  it('writes tables with the table components', async () => {
    const html = await render('| A |\n| :-: |\n| b |');
    expect(html).toContain('<TableHead style="text-align:center">A</TableHead>');
    expect(html).not.toContain('<td');
  });

  it('writes a code group as tabs, each with its panel', async () => {
    const html = await render('::: code-group\n```bash [Yarn]\na\n```\n```ts\nb\n```\n:::');
    expect(html).toContain('<TabsTrigger value="0">Yarn</TabsTrigger><TabsTrigger value="1">ts</TabsTrigger>');
    expect(html.match(/<TabsContent value="\d">/g)).toEqual(['<TabsContent value="0">', '<TabsContent value="1">']);
  });

  it('leaves the frame of code to Typeset', async () => {
    expect(await render('```ts\na\n```')).toMatch(/^<pre class="shiki/);
    expect(await render('::: code-group\n```ts\na\n```\n:::')).toContain('<TabsContent value="0"><Typeset><pre class="shiki');
  });

  it('colours code with the tokens of the theme', async () => {
    expect(await render('```ts\nconst a = 1\n```')).toContain('var(--code-keyword)');
  });
});

describe('markDocument', () => {
  it('writes the look of the product on the document', () => {
    expect(markDocument('<html lang="en">', { theme: sandpostTheme })).toBe(
      '<html data-theme="sandpost" data-accent="default" lang="en">',
    );
    expect(markDocument('<html>', { theme: newYorkTheme, accent: 'zinc' })).toBe(
      '<html data-theme="new-york" data-accent="zinc">',
    );
  });

  it('refuses an accent the theme does not have', () => {
    expect(() => markDocument('<html>', { theme: newYorkTheme, accent: 'gold' })).toThrow('no accent "gold"');
  });
});

describe('findUntranslatedPages', () => {
  it('lists the originals without a translation and leaves the languages out', () => {
    const files = ['index.md', 'guide/a.md', 'guide/b.md', '.vitepress/x.md', 'it/[page].paths.ts', 'it/guide/a.md', 'de/[page].paths.ts', 'de/index.md'];
    for (const file of files) {
      mkdirSync(dirname(join(directory, file)), { recursive: true });
      writeFileSync(join(directory, file), '');
    }
    expect(findUntranslatedPages(join(directory, 'it')).sort()).toEqual(['guide/b.md', 'index.md']);
  });
});
