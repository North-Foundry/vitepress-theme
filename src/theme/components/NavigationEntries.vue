<script setup lang="ts">
/**
 * The rows of one group of the menu: a link for each page and, for each folder, its name over a
 * nested list. Folders can nest further.
 */
import {
  SidebarGroupLabel,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@north-foundry/web-ui/sidebar';

import type { NavigationEntry } from '../../navigation/tree.ts';
import { useNavigation } from '../../navigation/useNavigation.ts';

defineProps<{
  entries: NavigationEntry[];
  /**
   * Whether the rows belong to a folder inside a group.
   */
  nested?: boolean;
  /**
   * `lg` makes the rows tall enough for a finger.
   */
  size?: 'default' | 'lg';
}>();

const { currentPath, linkTo } = useNavigation();
</script>

<template>
  <component
    :is="nested ? SidebarMenuSubItem : SidebarMenuItem"
    v-for="entry in entries"
    :key="entry.kind === 'page' ? entry.path : entry.folder"
  >
    <component
      :is="nested ? SidebarMenuSubButton : SidebarMenuButton"
      v-if="entry.kind === 'page'"
      as="a"
      :href="linkTo(entry.path)"
      :size="nested ? undefined : size"
      :class="nested && size === 'lg' && 'h-12'"
      :is-active="entry.path === currentPath"
      :aria-current="entry.path === currentPath ? 'page' : undefined"
    >
      <span>{{ entry.title }}</span>
    </component>
    <template v-else>
      <SidebarGroupLabel>{{ entry.title }}</SidebarGroupLabel>
      <SidebarMenuSub><NavigationEntries :entries="entry.entries" :size="size" nested /></SidebarMenuSub>
    </template>
  </component>
</template>
