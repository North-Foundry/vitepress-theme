/**
 * The part of the theme that VitePress's configuration uses, which runs in Node.js.
 *
 * @packageDocumentation
 */
import tailwindcss from '@tailwindcss/vite';
import type { DefaultTheme, UserConfig } from 'vitepress';

import type { Messages } from '../messages.ts';
import type { MenuGroup } from '../navigation/tree.ts';
import { codeTheme } from './codeTheme.ts';
import { renderWithComponents } from './markdown.ts';
import { markDocument, type ProductLook, productPlugin } from './product.ts';
import { localSearch } from './search.ts';

export { english, italian, type Messages } from '../messages.ts';
export type { MenuGroup } from '../navigation/tree.ts';
export type { ProductLook } from './product.ts';
export { untranslatedPages } from './translations.ts';

/**
 * A link of the site beside those of its pages.
 */
export interface SiteLink {
  title: string;
  link: string;
  /**
   * Leaves the link only in the menu of small screens, at its start or its end, for one that a bar of
   * the site has room for on the others.
   */
  smallScreens?: 'start' | 'end';
}

/**
 * What the theme reads from `themeConfig`, which each locale can change.
 */
export interface ThemeConfig {
  /**
   * The words of the theme; English when left out.
   */
  messages?: Messages;
  /**
   * Links at the foot of the menu, such as the repository.
   */
  links?: SiteLink[];
  /**
   * The menu written by hand, for a site whose folders do not say its order. It replaces the one made
   * from the folders, and only its pages have a place and neighbours.
   */
  menu?: MenuGroup[];
  /**
   * The index of the search, which the theme sets up.
   */
  search?: DefaultTheme.Config['search'];
}

/**
 * The configuration a site extends: `extends: documentationTheme({ theme: sandpostTheme })`.
 */
export function documentationTheme(look: ProductLook): UserConfig<ThemeConfig> {
  return {
    cleanUrls: true,
    themeConfig: { search: localSearch },
    markdown: {
      theme: codeTheme,
      headers: { level: [2, 3] },
      preWrapper: false,
      anchor: { permalink: undefined },
      config: renderWithComponents,
    },
    vite: {
      plugins: [tailwindcss(), productPlugin(look)],
      // These hold stylesheets and Vue files, which Node.js cannot load while the pages are rendered.
      ssr: { noExternal: [/^@north-foundry\//, 'reka-ui', 'vue-sonner'] },
    },
    transformHtml: (html) => markDocument(html, look),
    /**
     * Keeps the copies of untranslated pages out of search engines.
     */
    transformPageData(page) {
      if (page.params?.untranslated) {
        page.frontmatter.head = [
          ...(page.frontmatter.head ?? []),
          ['meta', { name: 'robots', content: 'noindex' }],
        ];
      }
    },
  };
}
