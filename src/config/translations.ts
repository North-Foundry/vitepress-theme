import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

import type { RouteModule } from 'vitepress';

/** The file that generates the missing pages of a language, which also marks its folder as one. */
const GENERATOR_FILE = '[page].paths.ts';

/**
 * Generates the pages a language has not translated yet, with the text of the originals. Call it in
 * `[page].paths.ts` in the language's folder, beside a `[page].md` that holds `<!-- @content -->`.
 */
export function untranslatedPages(localeDirectory: string): RouteModule {
  const sourceDirectory = dirname(localeDirectory);
  return {
    watch: [join(sourceDirectory, '**/*.md')],
    paths: () =>
      findUntranslatedPages(localeDirectory).map((page) => ({
        params: { page: page.replace(/\.md$/, ''), untranslated: 'true' },
        content: readFileSync(join(sourceDirectory, page), 'utf8'),
      })),
  };
}

/**
 * Lists the original pages without a translation in a language's folder.
 */
export function findUntranslatedPages(localeDirectory: string): string[] {
  const sourceDirectory = dirname(localeDirectory);
  return markdownFiles(sourceDirectory).filter((page) => !existsSync(join(localeDirectory, page)));
}

/**
 * Lists the original pages under a folder, leaving out hidden folders, packages and languages.
 */
function markdownFiles(directory: string, parent = ''): string[] {
  return readdirSync(join(directory, parent), { withFileTypes: true }).flatMap((entry) => {
    const path = parent + entry.name;
    if (entry.isDirectory()) {
      const skipped =
        entry.name.startsWith('.') ||
        entry.name === 'node_modules' ||
        existsSync(join(directory, path, GENERATOR_FILE));
      return skipped ? [] : markdownFiles(directory, `${path}/`);
    }
    return entry.name.endsWith('.md') ? [path] : [];
  });
}
