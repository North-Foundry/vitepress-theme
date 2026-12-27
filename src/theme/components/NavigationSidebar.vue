<script setup lang="ts">
/**
 * The menu of the documentation, built from the folders of its pages: each folder is a group, and
 * the folders inside it are nested lists. On a small screen it is a drawer.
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
import { computed, inject, watch } from 'vue';

import type { ThemeConfig } from '../../config/index.ts';
import type { NavigationPage, NavigationSection } from '../../navigation/tree.ts';
import { useNavigation } from '../../navigation/useNavigation.ts';
import { brandKey } from '../brand.ts';
import { useMessages } from '../useMessages.ts';
import NavigationEntries from './NavigationEntries.vue';

const { site, theme } = useData<ThemeConfig>();
const { entries, startLink } = useNavigation();
const messages = useMessages();
const brand = inject(brandKey, undefined);
const route = useRoute();
const { setOpenMobile } = useSidebar();

const pages = computed(() => entries.value.filter((entry): entry is NavigationPage => entry.kind === 'page'));
const sections = computed(() => {
  return entries.value.filter((entry): entry is NavigationSection => entry.kind === 'section');
});

/* The drawer covers the page, so it leaves once a page is chosen. */
watch(() => route.path, () => setOpenMobile(false));
</script>

<template>
  <Sidebar
    :label="messages.navigation"
    :description="messages.navigationDescription"
    class="top-[var(--layout-top-height,0px)] h-[calc(100svh-var(--layout-top-height,0px))]"
  >
    <SidebarHeader v-if="brand !== false">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton as="a" :href="startLink" size="lg">
            <component :is="brand" v-if="brand" />
            <span v-else>{{ site.title }}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>

    <SidebarContent>
      <nav :aria-label="messages.navigation">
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

    <SidebarFooter v-if="theme.links?.length">
      <SidebarMenu>
        <SidebarMenuItem v-for="{ title, link } in theme.links" :key="link">
          <SidebarMenuButton as="a" :href="link"><span>{{ title }}</span></SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  </Sidebar>
</template>
