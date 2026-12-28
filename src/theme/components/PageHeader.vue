<script setup lang="ts">
/**
 * The bar over the page: the button of the menu, where the page is, the search and the choice of
 * language, which on a small screen is in the menu.
 */
import { Languages, Menu, PanelLeft } from '@lucide/vue';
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

const { page } = useData();
const { languages, trail } = useNavigation();
const messages = useMessages();

const currentLanguage = computed(() => languages.value.find(({ isCurrent }) => isCurrent)?.label);
</script>

<template>
  <header
    class="sticky top-[var(--layout-top-height,0px)] z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background/88 px-4 backdrop-blur-md"
  >
    <SidebarTrigger :label="messages.toggleNavigation">
      <PanelLeft aria-hidden="true" class="max-md:hidden" />
      <Menu aria-hidden="true" class="md:hidden" />
    </SidebarTrigger>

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

    <DropdownMenu v-if="languages.length > 1">
      <DropdownMenuTrigger as-child>
        <Button
          variant="ghost"
          size="sm"
          class="max-md:hidden"
          :aria-label="`${messages.language}: ${currentLanguage}`"
        >
          <Languages aria-hidden="true" />
          {{ currentLanguage }}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem v-for="{ key, label, lang, link, isCurrent } in languages" :key="key" as-child>
          <a
            :href="link"
            :lang="lang"
            :hreflang="lang"
            :aria-current="isCurrent ? 'true' : undefined"
          >
            {{ label }}
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </header>
</template>
