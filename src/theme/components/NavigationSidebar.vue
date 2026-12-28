<script setup lang="ts">
/**
 * The menu of the documentation, built from the folders of its pages: each folder is a group, and
 * the folders inside it are nested lists. On a small screen `NavigationSheet` takes its place. It reaches
 * the top of the window, so its pages scroll under what a site keeps in view there.
 */
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@north-foundry/web-ui/sidebar';
import { useData, useRoute } from 'vitepress';
import { computed, inject, onMounted, useTemplateRef, watch } from 'vue';

import { useNavigation } from '../../navigation/useNavigation.ts';
import { brandKey } from '../brand.ts';
import { useMessages } from '../useMessages.ts';
import NavigationEntries from './NavigationEntries.vue';
import NavigationSheet from './NavigationSheet.vue';

const { site } = useData();
const { pages, sections, siteLinks, startLink } = useNavigation();
const messages = useMessages();
const brand = inject(brandKey, undefined);
const route = useRoute();
const { isMobile } = useSidebar();

const links = computed(() => siteLinks.value.filter(({ smallScreens }) => !smallScreens));

const menu = useTemplateRef<HTMLElement>('menu');

/**
 * Brings the current page into sight in a menu longer than the window.
 */
function showCurrentPage(): void {
  menu.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
}
onMounted(showCurrentPage);
watch(() => route.path, showCurrentPage, { flush: 'post' });
</script>

<template>
  <NavigationSheet v-if="isMobile" />
  <Sidebar v-else>
    <SidebarHeader v-if="brand !== false" class="pt-[calc(var(--layout-top-height,0px)+0.5rem)]">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton as="a" :href="startLink" size="lg">
            <component :is="brand" v-if="brand" />
            <span v-else>{{ site.title }}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>

    <SidebarContent
      :class="brand === false && 'scroll-pt-[var(--layout-top-height,0px)] pt-[var(--layout-top-height,0px)]'"
    >
      <nav ref="menu" :aria-label="messages.navigation">
        <SidebarGroup v-if="pages.length > 0">
          <SidebarGroupContent>
            <SidebarMenu><NavigationEntries :entries="pages" /></SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup v-for="section in sections" :key="section.folder">
          <SidebarGroupLabel>{{ section.title }}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu><NavigationEntries :entries="section.entries" /></SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </nav>
    </SidebarContent>

    <SidebarFooter v-if="links.length > 0">
      <SidebarMenu>
        <SidebarMenuItem v-for="{ title, link } in links" :key="link">
          <SidebarMenuButton as="a" :href="link"><span>{{ title }}</span></SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  </Sidebar>
</template>
