import type { PageEntry } from './pageMetadata.ts';

export interface NavigationPage {
  kind: 'page';
  title: string;
  path: string;
}

export interface NavigationSection {
  kind: 'section';
  /**
   * The folder, which stays the same in every language, or the title of a group written by hand.
   */
  folder: string;
  title: string;
  entries: NavigationEntry[];
}

export type NavigationEntry = NavigationPage | NavigationSection;

/**
 * A group of a menu written by hand, with the address of each page from the root of the site.
 */
export interface MenuGroup {
  title: string;
  pages: { title: string; link: string }[];
}

/**
 * A page next to its original, both with paths that leave the locale out.
 */
interface LocalizedPage extends PageEntry {
  original: PageEntry;
}

/**
 * The path prefix of a locale: none for `root`, whose pages are the originals.
 */
export function localePrefix(locale: string): string {
  return locale === 'root' ? '' : `${locale}/`;
}

/**
 * Separates a path from the prefix of its locale.
 */
export function splitLocale(path: string, locales: readonly string[]): { locale: string; path: string } {
  const locale = locales.find((key) => key !== 'root' && path.startsWith(localePrefix(key))) ?? 'root';
  return { locale, path: path.slice(localePrefix(locale).length) };
}

/**
 * Builds the menu of one language from the folders of its pages. The originals decide which pages
 * there are and their order; a translation only changes the words, so every language has the same
 * menu. A page not translated yet keeps its original title.
 */
export function navigationFor(
  pages: readonly PageEntry[],
  locales: readonly string[],
  locale: string,
): NavigationEntry[] {
  const originals: PageEntry[] = [];
  const translations = new Map<string, PageEntry>();
  for (const page of pages) {
    const { locale: pageLocale, path } = splitLocale(page.path, locales);
    if (pageLocale === 'root') {
      originals.push(page);
    } else if (pageLocale === locale) {
      translations.set(path, page);
    }
  }

  const localized = originals.map((original): LocalizedPage => {
    return { ...(translations.get(original.path) ?? original), path: original.path, original };
  });
  return entriesOf('', localized, localePrefix(locale));
}

/**
 * Builds the menu that a site wrote by hand.
 */
export function navigationFromMenu(menu: readonly MenuGroup[]): NavigationEntry[] {
  return menu.map(({ title, pages }) => ({
    kind: 'section',
    folder: title,
    title,
    entries: pages.map((page) => ({ kind: 'page', title: page.title, path: page.link.replace(/^\//, '') })),
  }));
}

/**
 * Lists the pages in the order of the menu.
 */
export function pagesInOrder(entries: readonly NavigationEntry[]): NavigationPage[] {
  return entries.flatMap((entry) => (entry.kind === 'page' ? [entry] : pagesInOrder(entry.entries)));
}

/**
 * Finds the sections that lead to a page, the outermost first.
 */
export function sectionsAbove(entries: readonly NavigationEntry[], path: string): NavigationSection[] {
  for (const entry of entries) {
    if (entry.kind === 'section' && pagesInOrder(entry.entries).some((page) => page.path === path)) {
      return [entry, ...sectionsAbove(entry.entries, path)];
    }
  }
  return [];
}

/**
 * Whether a link of the site leads to the part of it that holds a page, such as `/docs/` for
 * `docs/guide/`. The start of the site holds everything, so it says nothing.
 */
export function isAbove(link: string, path: string): boolean {
  return link !== '/' && link.endsWith('/') && `/${path}`.startsWith(link);
}

/**
 * Builds the entries of one folder: its index page first, then its pages and folders by place.
 */
function entriesOf(folder: string, pages: readonly LocalizedPage[], prefix: string): NavigationEntry[] {
  const placed: { entry: NavigationEntry; order: number; name: string }[] = [];
  const folders = new Map<string, LocalizedPage[]>();

  for (const page of pages) {
    const [name, ...rest] = page.path.slice(folder.length).split('/');
    if (rest.length > 0) {
      const child = `${folder}${name}/`;
      folders.set(child, [...(folders.get(child) ?? []), page]);
      continue;
    }
    placed.push({
      entry: { kind: 'page', title: page.title, path: prefix + page.path },
      order: page.path === folder ? Number.NEGATIVE_INFINITY : (page.original.order ?? Number.POSITIVE_INFINITY),
      name: page.original.title,
    });
  }

  for (const [child, children] of folders) {
    const index = children.find((page) => page.path === child);
    const originalTitle = index?.original.section?.title ?? titleFromFolder(child);
    placed.push({
      entry: {
        kind: 'section',
        folder: child,
        title: index?.section?.title ?? originalTitle,
        entries: entriesOf(child, children, prefix),
      },
      order: index?.original.section?.order ?? Number.POSITIVE_INFINITY,
      name: originalTitle,
    });
  }

  return placed.sort(byPlace).map(({ entry }) => entry);
}

/**
 * Orders by place, then by the original name, so that the order is the same in every language.
 */
function byPlace(first: { order: number; name: string }, second: { order: number; name: string }): number {
  if (first.order !== second.order) {
    return first.order < second.order ? -1 : 1;
  }
  return first.name.localeCompare(second.name, 'en');
}

/**
 * Makes a title out of a folder that declares none: `getting-started/` is "Getting started".
 */
function titleFromFolder(folder: string): string {
  const words = folder.split('/').at(-2)!.replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
