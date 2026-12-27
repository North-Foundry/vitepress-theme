<script setup lang="ts">
/**
 * The search of the documentation: a field in the bar over the page, with the sections found below it.
 * Command or Control and K, or `/`, reach it from anywhere; the arrows go through the results and Enter
 * opens one. On a phone it is a button, and the field takes the place of the bar while it is in use.
 */
import { Search, X } from '@lucide/vue';
import { Button } from '@north-foundry/web-ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@north-foundry/web-ui/input-group';
import { Kbd } from '@north-foundry/web-ui/kbd';
import { Spinner } from '@north-foundry/web-ui/spinner';
import { useEventListener } from '@vueuse/core';
import { useRouter } from 'vitepress';
import { computed, nextTick, onMounted, ref, useId, useTemplateRef, watch } from 'vue';

import { useSearch } from '../../search/useSearch.ts';
import { useMessages } from '../useMessages.ts';

const messages = useMessages();
const router = useRouter();
const identifier = useId();

const query = ref('');
const { load, results, status } = useSearch(query);

const container = useTemplateRef<HTMLElement>('container');
const trigger = useTemplateRef<InstanceType<typeof Button>>('trigger');
const field = useTemplateRef<InstanceType<typeof InputGroupInput>>('field');
const input = computed(() => field.value?.$el as HTMLInputElement | undefined);

const isOpen = ref(false);
/** The result Enter opens: the best one, until the reader moves. */
const active = ref(0);
const shortcut = ref('Ctrl K');
onMounted(() => {
  if (/Mac|iPhone|iPad/.test(navigator.platform)) {
    shortcut.value = '⌘K';
  }
});

const isPanelOpen = computed(() => isOpen.value && query.value.trim() !== '');
const announcement = computed(() => {
  if (!isPanelOpen.value || status.value !== 'ready') {
    return '';
  }
  return results.value.length > 0
    ? messages.value.searchCount.replace('{count}', String(results.value.length))
    : messages.value.searchEmpty;
});

watch(query, () => {
  active.value = 0;
});

/**
 * Opens the search with the last words selected, ready to be typed over.
 */
async function open(): Promise<void> {
  isOpen.value = true;
  void load();
  await nextTick();
  input.value?.focus();
  input.value?.select();
}

/**
 * Closes the search and leaves the field. On a phone the field goes away, so its button takes the focus.
 */
function close(): void {
  isOpen.value = false;
  input.value?.blur();
  // A hidden button, as on a wide window, does not take it.
  (trigger.value?.$el as HTMLElement | undefined)?.focus({ preventScroll: true });
}

/**
 * Empties the field, which keeps the focus. On a phone, an empty field closes instead.
 */
function clear(): void {
  if (!query.value) {
    close();
    return;
  }
  query.value = '';
  input.value?.focus();
}

/**
 * Moves through the results, opens one or leaves, while the focus stays in the field.
 */
async function onKeydown(event: KeyboardEvent): Promise<void> {
  if (event.isComposing) {
    return;
  }
  const count = isPanelOpen.value ? results.value.length : 0;
  if (event.key === 'Escape') {
    event.preventDefault();
    close();
  } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && count > 0) {
    event.preventDefault();
    active.value = (active.value + (event.key === 'ArrowDown' ? 1 : -1) + count) % count;
    await nextTick();
    container.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  } else if (event.key === 'Enter' && count > 0) {
    event.preventDefault();
    const { link } = results.value[active.value]!;
    close();
    await router.go(link);
  }
}

useEventListener('keydown', (event: KeyboardEvent) => {
  const target = event.target as HTMLElement | null;
  const isTyping = target?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '');
  const isCommand = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
  const isSlash = event.key === '/' && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey;
  if (isCommand || isSlash) {
    event.preventDefault();
    void open();
  }
});

/* A click or a focus outside closes it. */
for (const name of ['pointerdown', 'focusin'] as const) {
  useEventListener(name, (event: Event) => {
    if (event.target instanceof Node && !container.value?.contains(event.target)) {
      isOpen.value = false;
    }
  });
}
</script>

<template>
  <div ref="container" role="search" class="ml-auto shrink-0">
    <Button ref="trigger" variant="ghost" size="icon-sm" class="md:hidden" :aria-label="messages.search" @click="open">
      <Search />
    </Button>

    <div
      class="max-md:absolute max-md:inset-0 max-md:flex max-md:items-center max-md:bg-background max-md:px-4 md:w-56 lg:w-80"
      :class="!isOpen && 'max-md:hidden'"
    >
      <InputGroup>
        <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
        <InputGroupInput
          ref="field"
          v-model="query"
          class="[&::-webkit-search-cancel-button]:hidden"
          type="search"
          role="combobox"
          maxlength="200"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="go"
          aria-autocomplete="list"
          :aria-label="messages.search"
          :aria-controls="`${identifier}-results`"
          :aria-expanded="isPanelOpen"
          :aria-activedescendant="isPanelOpen && results.length > 0 ? `${identifier}-${active}` : undefined"
          :placeholder="messages.search"
          @focus="isOpen = true; load()"
          @input="isOpen = true"
          @click="isOpen = true"
          @keydown="onKeydown"
        />
        <InputGroupAddon align="inline-end">
          <Spinner v-if="isPanelOpen && status === 'loading'" aria-hidden="true" />
          <Kbd v-if="!query" class="max-md:hidden">{{ shortcut }}</Kbd>
          <InputGroupButton
            size="icon-xs"
            :class="!query && 'md:hidden'"
            :aria-label="query ? messages.searchClear : messages.searchClose"
            @click="clear"
          >
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>

    <p role="status" class="sr-only">{{ announcement }}</p>

    <div
      v-show="isPanelOpen"
      class="absolute inset-x-2 top-full mt-1 max-h-[min(35rem,calc(100dvh-var(--layout-top-height,0px)-5rem))] overflow-y-auto rounded bg-popover p-1 text-control text-popover-foreground shadow-float ring-1 ring-foreground/10 md:left-auto md:w-[min(36rem,calc(100%-1rem))]"
    >
      <p v-if="status === 'failed'" role="alert" class="px-3 py-4 text-center text-destructive">
        {{ messages.searchFailed }}
      </p>
      <p v-else-if="status === 'loading'" class="px-3 py-4 text-center text-muted-foreground">
        {{ messages.searchLoading }}
      </p>
      <p v-else-if="results.length === 0" class="px-3 py-4 text-center text-muted-foreground">
        {{ messages.searchEmpty }}
      </p>
      <div :id="`${identifier}-results`" role="listbox" :aria-label="messages.searchResults">
        <a
          v-for="({ link, title, above, excerpt }, index) in results"
          :id="`${identifier}-${index}`"
          :key="link"
          :href="link"
          role="option"
          tabindex="-1"
          :aria-selected="index === active"
          class="grid gap-0.5 rounded px-3 py-2 outline-none"
          :class="index === active && 'bg-accent on-accent'"
          @mousedown.prevent
          @pointermove="active = index"
          @click="close"
        >
          <span class="flex min-w-0 items-baseline gap-2">
            <span class="truncate font-medium">
              <component :is="piece.found ? 'mark' : 'span'" v-for="(piece, place) in title" :key="place" class="bg-transparent text-inherit" :class="piece.found && 'underline'">{{ piece.text }}</component>
            </span>
            <span v-if="above.length > 0" class="ml-auto max-w-1/2 shrink-0 truncate text-caption text-muted-foreground">
              {{ above.join(' › ') }}
            </span>
          </span>
          <span v-if="excerpt.length > 0" class="line-clamp-2 text-caption text-muted-foreground">
            <component :is="piece.found ? 'mark' : 'span'" v-for="(piece, place) in excerpt" :key="place" class="bg-transparent text-inherit" :class="piece.found && 'font-semibold text-foreground'">{{ piece.text }}</component>
          </span>
        </a>
      </div>
    </div>
  </div>
</template>
