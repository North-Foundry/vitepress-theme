import { useEventListener } from '@vueuse/core';
import { onContentUpdated } from 'vitepress';
import { onMounted, type Ref, ref } from 'vue';

/**
 * How far below the place where a link to it stops a heading already counts as reached. It leaves room for
 * a bar over the page that narrows once the link has moved it.
 */
const READING_MARGIN = 40;

/**
 * Follows the heading being read: the last one that reached the place where a link to it stops, or the
 * last of the page once the page can scroll no further. It is empty before the first one.
 */
export function useCurrentHeading(slugs: () => string[]): Ref<string> {
  const current = ref('');

  /**
   * Looks for the heading at the present scroll position.
   */
  function update(): void {
    const reached = slugs().filter((slug) => {
      const heading = document.getElementById(slug);
      if (!heading) {
        return false;
      }
      const stop = Number.parseFloat(getComputedStyle(heading).scrollMarginTop) || 0;
      return heading.getBoundingClientRect().top <= stop + READING_MARGIN;
    });
    const root = document.documentElement;
    const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 1;
    current.value = (atEnd ? slugs().at(-1) : reached.at(-1)) ?? '';
  }

  useEventListener('scroll', update, { passive: true });
  useEventListener('resize', update, { passive: true });
  onMounted(update);
  onContentUpdated(update);
  return current;
}
