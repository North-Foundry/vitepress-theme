import { useData, withBase } from 'vitepress';
import { computed } from 'vue';

import type { ThemeConfig } from '../config/index.ts';
import { pathFromFile } from './pageMetadata.ts';
import { data as pages } from './pages.data.ts';
import type { NavigationPage, NavigationSection } from './tree.ts';
import { isAbove, localePrefix, navigationFor, navigationFromMenu, pagesInOrder, sectionsAbove, splitLocale } from './tree.ts';

/**
 * The menu in the language on screen and the place of the current page in it.
 */
export function useNavigation() {
  const { page, site, theme, localeIndex } = useData<ThemeConfig>();

  const locales = computed(() => {
    const keys = Object.keys(site.value.locales);
    return keys.length > 0 ? keys : ['root'];
  });
  const locale = computed(() => localeIndex.value ?? 'root');
  const entries = computed(() => {
    const { menu } = theme.value;
    return menu ? navigationFromMenu(menu) : navigationFor(pages, locales.value, locale.value);
  });
  const currentPath = computed(() => pathFromFile(page.value.relativePath));
  const orderedPages = computed(() => pagesInOrder(entries.value));
  const position = computed(() => orderedPages.value.findIndex(({ path }) => path === currentPath.value));

  /**
   * Writes the address of a path as this site publishes it.
   */
  function linkTo(path: string): string {
    const extension = site.value.cleanUrls || path === '' || path.endsWith('/') ? '' : '.html';
    return withBase(`/${path}${extension}`);
  }

  /**
   * Writes the address of the current page in another language, or of its start page when the current
   * one is not a page of the site.
   */
  function linkToLocale(target: string): string {
    const { path } = splitLocale(currentPath.value, locales.value);
    return linkTo(localePrefix(target) + (page.value.isNotFound ? '' : path));
  }

  const siteLinks = computed(() => {
    return (theme.value.links ?? []).map(({ title, link, smallScreens }) => {
      return { title, link: withBase(link), smallScreens, isCurrent: isAbove(link, currentPath.value) };
    });
  });
  const languages = computed(() => {
    return Object.entries(site.value.locales).map(([key, { label, lang }]) => {
      return { key, label, lang, link: linkToLocale(key), isCurrent: key === locale.value };
    });
  });

  return {
    entries,
    pages: computed(() => entries.value.filter((entry): entry is NavigationPage => entry.kind === 'page')),
    sections: computed(() => entries.value.filter((entry): entry is NavigationSection => entry.kind === 'section')),
    siteLinks,
    languages,
    currentPath,
    startLink: computed(() => linkTo(localePrefix(locale.value))),
    trail: computed(() => sectionsAbove(entries.value, currentPath.value)),
    previousPage: computed(() => orderedPages.value[position.value - 1]),
    nextPage: computed(() => (position.value < 0 ? undefined : orderedPages.value[position.value + 1])),
    linkTo,
  };
}
