<script setup lang="ts">
/**
 * The sections of the page, with the one being read marked. It is a group of web-ui's sidebar, on
 * the ground of the page, shown where the window has room for it beside the text.
 */
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@north-foundry/web-ui/sidebar';
import { useData } from 'vitepress';

import { useCurrentHeading } from '../useCurrentHeading.ts';
import { useMessages } from '../useMessages.ts';

const { page } = useData();
const messages = useMessages();
const current = useCurrentHeading(() => {
  return page.value.headers.flatMap(({ slug, children }) => [slug, ...children.map((child) => child.slug)]);
});
</script>

<template>
  <nav
    :aria-label="messages.outline"
    class="sticky top-[calc(var(--layout-top-height,0px)+6rem)] hidden max-h-[calc(100svh-var(--layout-top-height,0px)-7rem)] w-56 shrink-0 self-start overflow-y-auto xl:block"
  >
    <SidebarGroup>
      <SidebarGroupLabel>{{ messages.outline }}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem v-for="header in page.headers" :key="header.slug">
            <SidebarMenuButton
              as="a"
              size="sm"
              :href="header.link"
              :is-active="header.slug === current"
              :aria-current="header.slug === current ? 'location' : undefined"
            >
              <span>{{ header.title }}</span>
            </SidebarMenuButton>
            <SidebarMenuSub v-if="header.children.length > 0">
              <SidebarMenuSubItem v-for="child in header.children" :key="child.slug">
                <SidebarMenuSubButton
                  size="sm"
                  :href="child.link"
                  :is-active="child.slug === current"
                  :aria-current="child.slug === current ? 'location' : undefined"
                >
                  <span>{{ child.title }}</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  </nav>
</template>
