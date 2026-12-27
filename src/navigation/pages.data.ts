import { createContentLoader } from 'vitepress';

import { type PageEntry, pathFromUrl, readPageMetadata } from './pageMetadata.ts';

declare const data: PageEntry[];
export { data };

/**
 * Collects the entries of every page while the site is built, and again when a page changes. Files
 * such as `[page].md` are the templates of generated pages and have no entry.
 */
export default createContentLoader('**/*.md', {
  transform(pages): PageEntry[] {
    return pages.flatMap(({ url, frontmatter }) => {
      return url.includes('[') ? [] : (readPageMetadata(pathFromUrl(url), frontmatter) ?? []);
    });
  },
});
