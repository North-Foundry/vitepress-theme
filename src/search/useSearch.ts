import MiniSearch, { type SearchOptions } from 'minisearch';
import { useData, withBase } from 'vitepress';
import { computed, type Ref, ref, shallowRef, watch } from 'vue';

import { excerptAround, markWords, type TextPiece } from './excerpt.ts';
import { type IndexedSection, searchFields } from './index.ts';

/**
 * A section that matches the search.
 */
export interface SearchResult {
  link: string;
  title: TextPiece[];
  /**
   * The titles above it, that of the page first.
   */
  above: string[];
  excerpt: TextPiece[];
}

const MAXIMUM_RESULTS = 12;

/** From this length a word can have a wrong letter. */
const FORGIVING_LENGTH = 5;

const searchOptions: SearchOptions = {
  prefix: true,
  fuzzy: (word) => (word.length >= FORGIVING_LENGTH ? 0.2 : false),
  boost: { title: 4, titles: 2 },
};

/**
 * Searches the pages in the language on screen. Their index is downloaded the first time it is needed
 * and stays in the browser: what the reader types goes nowhere.
 */
export function useSearch(query: Readonly<Ref<string>>) {
  const { localeIndex } = useData();
  const index = shallowRef<MiniSearch<IndexedSection>>();
  const status = ref<'idle' | 'loading' | 'ready' | 'failed'>('idle');

  /**
   * Downloads the index, unless it is here or on its way. After a failure it tries again.
   */
  async function load(): Promise<void> {
    if (status.value === 'loading' || status.value === 'ready') {
      return;
    }
    const locale = localeIndex.value ?? 'root';
    status.value = 'loading';
    try {
      const { default: indexes } = await import('@localSearchIndex');
      const written = await indexes[locale]?.();
      const read = written ? MiniSearch.loadJSON<IndexedSection>(written.default, searchFields) : undefined;
      if (locale === (localeIndex.value ?? 'root')) {
        index.value = read;
        status.value = 'ready';
      }
    } catch {
      if (locale === (localeIndex.value ?? 'root')) {
        status.value = 'failed';
      }
    }
  }

  watch(localeIndex, () => {
    index.value = undefined;
    status.value = 'idle';
  });

  const results = computed((): SearchResult[] => {
    const text = query.value.trim();
    if (!index.value || !text) {
      return [];
    }
    // Sections with every word; when no section has them all, those with some.
    const all = index.value.search(text, { ...searchOptions, combineWith: 'AND' });
    const found = all.length > 0 ? all : index.value.search(text, searchOptions);
    return found.slice(0, MAXIMUM_RESULTS).map((result) => {
      const { id, title, titles, text: content } = result as unknown as IndexedSection;
      return {
        link: withBase(id),
        title: markWords(title, result.terms),
        above: titles,
        excerpt: markWords(excerptAround(content, result.terms), result.terms),
      };
    });
  });

  return { load, results, status };
}
