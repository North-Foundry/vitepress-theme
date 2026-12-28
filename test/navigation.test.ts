import { describe, expect, it } from 'vitest';

import { type PageEntry, pathFromFile, readPageMetadata } from '../src/navigation/pageMetadata.ts';
import { isAbove, navigationFor, navigationFromMenu, pagesInOrder, sectionsAbove, splitLocale } from '../src/navigation/tree.ts';

const locales = ['root', 'it'];
const pages: PageEntry[] = [
  { path: 'guide/pages', title: 'Pages', order: 2 },
  { path: 'guide/content', title: 'Content', order: 1 },
  { path: 'guide/zebra', title: 'Zebra' },
  { path: 'guide/', title: 'Installation', section: { title: 'Guide', order: 2 } },
  { path: 'guide/deep-topics/one', title: 'One' },
  { path: 'start/', title: 'Start', section: { title: 'Start here', order: 1 } },
  { path: '', title: 'Home' },
  { path: 'it/guide/', title: 'Installazione', section: { title: 'Guida', order: 9 } },
  { path: 'it/guide/pages', title: 'Pagine', order: 0 },
];

describe('navigationFor', () => {
  it('orders pages and folders by place, with the index first and the rest by title', () => {
    expect(pagesInOrder(navigationFor(pages, locales, 'root')).map(({ path }) => path)).toEqual([
      '', 'start/', 'guide/', 'guide/content', 'guide/pages', 'guide/deep-topics/one', 'guide/zebra',
    ]);
  });

  it('keeps the order of the originals in a translation and fills what is missing', () => {
    const translated = navigationFor(pages, locales, 'it');
    const originals = pagesInOrder(navigationFor(pages, locales, 'root'));
    expect(pagesInOrder(translated).map(({ path }) => path)).toEqual(originals.map(({ path }) => `it/${path}`));
    expect(pagesInOrder(translated).map(({ title }) => title)).toContain('Pagine');
    expect(pagesInOrder(translated).map(({ title }) => title)).toContain('Content');
  });

  it('names a folder by its index page, or by itself', () => {
    const titles = sectionsAbove(navigationFor(pages, locales, 'it'), 'it/guide/deep-topics/one');
    expect(titles.map(({ title }) => title)).toEqual(['Guida', 'Deep topics']);
  });
});

describe('navigationFromMenu', () => {
  it('keeps the groups and the order written by hand', () => {
    const entries = navigationFromMenu([
      { title: 'Start', pages: [{ title: 'Introduction', link: '/docs/' }] },
      { title: 'Use', pages: [{ title: 'Search', link: '/docs/search' }, { title: 'Folders', link: '/docs/folders' }] },
    ]);
    expect(pagesInOrder(entries).map(({ path }) => path)).toEqual(['docs/', 'docs/search', 'docs/folders']);
    expect(sectionsAbove(entries, 'docs/folders').map(({ title }) => title)).toEqual(['Use']);
  });
});

describe('paths', () => {
  it('finds the locale only when it is a whole folder', () => {
    expect(splitLocale('it/guide/', locales)).toEqual({ locale: 'it', path: 'guide/' });
    expect(splitLocale('items/one', locales)).toEqual({ locale: 'root', path: 'items/one' });
  });

  it('drops the name of index files', () => {
    expect(['index.md', 'guide/index.md', 'guide/my-index.md'].map(pathFromFile)).toEqual(['', 'guide/', 'guide/my-index']);
  });
});

describe('isAbove', () => {
  it('knows the part of the site a page is in', () => {
    expect(['/docs/', '/', '/#features', '/other/', 'https://example.com/'].map((link) => isAbove(link, 'docs/guide/a')))
      .toEqual([true, false, false, false, false]);
  });
});

describe('readPageMetadata', () => {
  it('stops on front matter the menu cannot use', () => {
    expect(() => readPageMetadata('guide/a', {})).toThrow('/guide/a: the front matter needs a `title`');
    expect(() => readPageMetadata('guide/a', { title: 'A', order: '1' })).toThrow('`order` has to be a number');
    expect(() => readPageMetadata('guide/a', { title: 'A', section: { title: 'B' } })).toThrow('only the index page');
    expect(() => readPageMetadata('guide/', { title: 'A', section: 'B' })).toThrow('`section` needs a `title`');
  });

  it('leaves out a page that asks for it', () => {
    expect(readPageMetadata('guide/a', { navigation: false })).toBeUndefined();
  });
});
