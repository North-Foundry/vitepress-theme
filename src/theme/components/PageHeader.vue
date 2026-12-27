<script setup lang="ts">
/**
 * The bar over the page: the button of the menu, where the page is, the search and the choice of language.
 */
import { Languages } from '@lucide/vue';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@north-foundry/web-ui/breadcrumb';
import { Button } from '@north-foundry/web-ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@north-foundry/web-ui/dropdown-menu';
import { SidebarTrigger } from '@north-foundry/web-ui/sidebar';
import { useData } from 'vitepress';
import { computed } from 'vue';

import { useNavigation } from '../../navigation/useNavigation.ts';
import { useMessages } from '../useMessages.ts';
import DocsSearch from './DocsSearch.vue';

const { localeIndex, page, site } = useData();
const { linkToLocale, trail } = useNavigation();
const messages = useMessages();

const locales = computed(() => {
  return Object.entries(site.value.locales).map(([key, { label, lang }]) => ({ key, label, lang }));
});
</script>

<template>
  <header
    class="sticky top-[var(--layout-top-height,0px)] z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background/88 px-4 backdrop-blur-md"
  >
    <SidebarTrigger :label="messages.toggleNavigation" />

    <Breadcrumb v-if="!page.isNotFound" :aria-label="messages.breadcrumb" class="min-w-0 flex-1">
      <BreadcrumbList>
        <template v-for="section in trail" :key="section.folder">
          <BreadcrumbItem>{{ section.title }}</BreadcrumbItem>
          <BreadcrumbSeparator />
        </template>
        <BreadcrumbItem><BreadcrumbPage>{{ page.title }}</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>

    <DocsSearch />

    <DropdownMenu v-if="locales.length > 1">
      <DropdownMenuTrigger as-child>
        <Button
          variant="ghost"
          size="sm"
          :aria-label="`${messages.language}: ${site.locales[localeIndex]?.label}`"
        >
          <Languages aria-hidden="true" />
          {{ site.locales[localeIndex]?.label }}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem v-for="{ key, label, lang } in locales" :key="key" as-child>
          <a
            :href="linkToLocale(key)"
            :lang="lang"
            :hreflang="lang"
            :aria-current="key === localeIndex ? 'true' : undefined"
          >
            {{ label }}
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </header>
</template>
