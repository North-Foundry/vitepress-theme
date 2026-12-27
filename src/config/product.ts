import { fileURLToPath } from 'node:url';

import type { Theme } from '@north-foundry/web-ui/themes';
import type { Plugin } from 'vitepress';

/**
 * How a product looks: one of web-ui's themes, fixed for the whole site. Readers do not choose it.
 */
export interface ProductLook {
  /**
   * The product's theme, imported from `@north-foundry/web-ui/themes`.
   */
  theme: Theme;
  /**
   * The value of one of the theme's accents; its first one when left out.
   */
  accent?: string;
  /**
   * The colour scheme, for a theme that has both.
   */
  scheme?: 'light' | 'dark';
}

/** The module that brings the stylesheet of the product's theme, and no other. */
const PRODUCT_MODULE = 'virtual:vitepress-theme/product';
const RESOLVED_PRODUCT_MODULE = `\0${PRODUCT_MODULE}`;

/**
 * Writes the theme on the `<html>` element, so the page has its colours before any script runs.
 */
export function markDocument(html: string, { theme, accent, scheme = 'dark' }: ProductLook): string {
  const chosenAccent = theme.accents?.find(({ value }) => value === accent) ?? theme.accents?.[0];
  if (accent && chosenAccent?.value !== accent) {
    throw new Error(`The theme "${theme.name}" has no accent "${accent}"`);
  }

  const attributes = [
    `data-theme="${theme.value}"`,
    ...(chosenAccent ? [`data-accent="${chosenAccent.value}"`] : []),
    `class="${scheme === 'light' ? 'paper' : 'dark'}"`,
  ];
  return html.replace('<html', `<html ${attributes.join(' ')}`);
}

/**
 * Brings the product's theme into the site. The build marks its pages through VitePress's
 * `transformHtml`; the development server has only Vite's hook.
 */
export function productPlugin(look: ProductLook): Plugin {
  return {
    name: 'vitepress-theme:product',
    resolveId(id) {
      return id === PRODUCT_MODULE ? RESOLVED_PRODUCT_MODULE : undefined;
    },
    load(id) {
      if (id !== RESOLVED_PRODUCT_MODULE) {
        return undefined;
      }
      // web-ui's own theme is the one without a stylesheet to load: it is part of the base.
      if (!look.theme.load) {
        return 'export {}';
      }
      const stylesheet = import.meta.resolve(`@north-foundry/web-ui/themes/${look.theme.value}.css`);
      return `import ${JSON.stringify(fileURLToPath(stylesheet))}`;
    },
    transformIndexHtml: (html) => markDocument(html, look),
  };
}
