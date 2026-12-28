import type { MarkdownRenderer } from 'vitepress';

import type { CalloutType } from '../messages.ts';

type RenderRule = NonNullable<MarkdownRenderer['renderer']['rules'][string]>;
type Token = Parameters<RenderRule>[0][number];

/**
 * The callout drawn for each container of VitePress and each alert of GitHub.
 */
const calloutTypes: Record<string, CalloutType> = {
  info: 'info',
  note: 'info',
  important: 'info',
  tip: 'tip',
  warning: 'warning',
  caution: 'danger',
  danger: 'danger',
};

/**
 * The component that takes the place of each table element.
 */
const tableComponents: Record<string, string> = {
  table: 'Table',
  thead: 'TableHeader',
  tbody: 'TableBody',
  tr: 'TableRow',
  th: 'TableHead',
  td: 'TableCell',
};

/**
 * Makes Markdown render as web-ui components. Text stays plain HTML, which `Typeset` sets around the page.
 */
export function renderWithComponents(markdown: MarkdownRenderer): void {
  renderSections(markdown);
  renderTables(markdown);
  renderCallouts(markdown);
  renderCode(markdown);
  renderCodeGroups(markdown);
  markdown.renderer.rules.hr = () => '<Separator />\n';
}

/**
 * Draws a line above each section of a page, which starts at a heading of the second level. A section
 * that follows another heading, or stands inside a container, has none.
 */
function renderSections(markdown: MarkdownRenderer): void {
  const renderHeading = markdown.renderer.rules.heading_open;
  markdown.renderer.rules.heading_open = (tokens, index, options, environment, renderer) => {
    const token = tokens[index]!;
    const heading = renderHeading
      ? renderHeading(tokens, index, options, environment, renderer)
      : renderer.renderToken(tokens, index, options);
    const previous = tokens[index - 1];
    const startsSection = token.tag === 'h2' && token.level === 0 && previous && previous.type !== 'heading_close';
    return startsSection ? `<Separator />\n${heading}` : heading;
  };
}

/**
 * Renders tables with the table components, which keep the attributes of the elements.
 */
function renderTables(markdown: MarkdownRenderer): void {
  for (const [element, component] of Object.entries(tableComponents)) {
    markdown.renderer.rules[`${element}_open`] = (tokens, index, _options, _environment, renderer) => {
      return `<${component}${renderer.renderAttrs(tokens[index]!)}>`;
    };
    markdown.renderer.rules[`${element}_close`] = () => `</${component}>`;
  }
}

/**
 * Renders `::: warning Title` containers and GitHub alerts as callouts, and `::: details` as a line
 * that opens. Without a title the component writes one in the language of the page.
 */
function renderCallouts(markdown: MarkdownRenderer): void {
  const rules = markdown.renderer.rules;

  /**
   * Fills the title slot with what follows the name of the container. The title is rendered in an
   * environment of its own: in the page's, it would replace the headings collected for the outline.
   */
  function titleSlot(token: Token, name: string, { references }: { references?: unknown }): string {
    const title = token.info.trim().slice(name.length).trim();
    return title ? `<template #title>${markdown.renderInline(title, { references })}</template>` : '';
  }

  for (const [name, type] of Object.entries(calloutTypes)) {
    rules[`container_${name}_open`] = (tokens, index, _options, environment) => {
      return `<DocsCallout type="${type}">${titleSlot(tokens[index]!, name, environment)}\n`;
    };
    rules[`container_${name}_close`] = () => '</DocsCallout>\n';
  }
  rules.container_details_open = (tokens, index, _options, environment) => {
    return `<DocsDetails>${titleSlot(tokens[index]!, 'details', environment)}\n`;
  };
  rules.container_details_close = () => '</DocsDetails>\n';

  rules.github_alert_open = (tokens, index) => {
    return `<DocsCallout type="${calloutTypes[tokens[index]!.meta.type] ?? 'info'}">\n`;
  };
  rules.github_alert_close = () => '</DocsCallout>\n';
}

/**
 * Renders a fence as plain highlighted code, which `Typeset` frames. A tab is a component, where the
 * text around it does not reach, so its code has a `Typeset` of its own. The `[Title]` of a fence only
 * names its tab in a group.
 */
function renderCode(markdown: MarkdownRenderer): void {
  const renderFence = markdown.renderer.rules.fence!;
  markdown.renderer.rules.fence = (tokens, index, options, environment, renderer) => {
    const token = tokens[index]!;
    token.info = token.info.replace(/\[.*\]/, '').trim();
    const code = renderFence(tokens, index, options, environment, renderer);
    const tab = token.meta?.codeGroupTab;
    return tab === undefined ? code : `<TabsContent value="${tab}"><Typeset>${code}</Typeset></TabsContent>\n`;
  };
}

/**
 * Renders `::: code-group` as tabs, one for each fence, named by its `[Title]` or its language.
 */
function renderCodeGroups(markdown: MarkdownRenderer): void {
  markdown.renderer.rules['container_code-group_open'] = (tokens, index) => {
    const triggers: string[] = [];
    for (const token of tokens.slice(index + 1)) {
      if (token.type === 'container_code-group_close') {
        break;
      }
      if (token.type === 'fence') {
        const tab = String(triggers.length);
        const title = /\[(.*)\]/.exec(token.info)?.[1] ?? token.info.trim().split(/[\s{:]/)[0] ?? '';
        token.meta = { ...token.meta, codeGroupTab: tab };
        triggers.push(`<TabsTrigger value="${tab}">${markdown.utils.escapeHtml(title)}</TabsTrigger>`);
      }
    }
    return `<Tabs default-value="0"><TabsList>${triggers.join('')}</TabsList>\n`;
  };
  markdown.renderer.rules['container_code-group_close'] = () => '</Tabs>\n';
}
