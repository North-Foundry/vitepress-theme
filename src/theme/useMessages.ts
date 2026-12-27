import { useData } from 'vitepress';
import { computed, type ComputedRef } from 'vue';

import type { ThemeConfig } from '../config/index.ts';
import { english, type Messages } from '../messages.ts';

/**
 * The words of the theme in the language on screen.
 */
export function useMessages(): ComputedRef<Messages> {
  const { theme } = useData<ThemeConfig>();
  return computed(() => theme.value.messages ?? english);
}
