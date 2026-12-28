<script setup lang="ts">
/**
 * The menu on a small screen: it covers the page, with every group closed but the one being read, so
 * the whole documentation fits in one view. The
 * links that a bar of the site holds on larger screens stand over the pages; the others and the languages
 * follow them.
 */
import { X } from '@lucide/vue';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@north-foundry/web-ui/accordion';
import { Button } from '@north-foundry/web-ui/button';
import { Separator } from '@north-foundry/web-ui/separator';
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@north-foundry/web-ui/sheet';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@north-foundry/web-ui/sidebar';
import { useData, useRoute } from 'vitepress';
import { computed, inject, useTemplateRef, watch } from 'vue';

import { useNavigation } from '../../navigation/useNavigation.ts';
import { brandKey } from '../brand.ts';
import { useMessages } from '../useMessages.ts';
import NavigationEntries from './NavigationEntries.vue';

const { site } = useData();
const { languages, pages, sections, siteLinks, startLink, trail } = useNavigation();
const messages = useMessages();
const brand = inject(brandKey, undefined);
const route = useRoute();
const { openMobile, setOpenMobile } = useSidebar();

const firstLinks = computed(() => siteLinks.value.filter(({ smallScreens }) => smallScreens === 'start'));
const lastLinks = computed(() => siteLinks.value.filter(({ smallScreens }) => smallScreens !== 'start'));

const menu = useTemplateRef<HTMLElement>('menu');

/* The menu is there only while it is open: it starts from the current page. */
watch(menu, (element) => {
  element?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
});

/* The browser's own buttons change the page too. */
watch(() => route.path, () => setOpenMobile(false));

/**
 * Closes the menu once a link is chosen, that of the current page too.
 */
function closeAfterLink(event: MouseEvent): void {
  if (event.target instanceof Element && event.target.closest('a')) {
    setOpenMobile(false);
  }
}
</script>

<template>
  <Sheet :open="openMobile" @update:open="setOpenMobile">
    <SheetContent side="left" :show-close-button="false" @click="closeAfterLink">
      <div class="flex min-h-control items-center justify-between gap-4" :class="firstLinks.length === 0 && 'ps-2'">
        <SheetTitle :class="(brand !== false || firstLinks.length > 0) && 'sr-only'">{{ messages.navigation }}</SheetTitle>
        <SheetDescription class="sr-only">{{ messages.navigationDescription }}</SheetDescription>
        <nav v-if="firstLinks.length > 0" class="flex min-w-0 flex-wrap gap-1" :aria-label="site.title">
          <Button
            v-for="{ title, link, isCurrent } in firstLinks"
            :key="link"
            as="a"
            :href="link"
            :variant="isCurrent ? 'secondary' : 'ghost'"
            :aria-current="isCurrent ? 'true' : undefined"
          >
            {{ title }}
          </Button>
        </nav>
        <a v-else-if="brand !== false" :href="startLink">
          <component :is="brand" v-if="brand" />
          <span v-else class="font-medium">{{ site.title }}</span>
        </a>
        <SheetClose as-child>
          <Button variant="ghost" size="icon" :aria-label="messages.closeNavigation">
            <X aria-hidden="true" />
          </Button>
        </SheetClose>
      </div>

      <SheetBody>
        <nav ref="menu" :aria-label="messages.navigation">
          <SidebarMenu v-if="pages.length > 0"><NavigationEntries :entries="pages" size="lg" /></SidebarMenu>
          <Accordion type="single" collapsible :default-value="trail[0]?.folder">
            <AccordionItem v-for="section in sections" :key="section.folder" :value="section.folder">
              <AccordionTrigger class="px-2">{{ section.title }}</AccordionTrigger>
              <AccordionContent>
                <SidebarMenu><NavigationEntries :entries="section.entries" size="lg" /></SidebarMenu>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </nav>

        <template v-if="lastLinks.length > 0">
          <Separator class="mb-2" />
          <SidebarMenu>
            <SidebarMenuItem v-for="{ title, link } in lastLinks" :key="link">
              <SidebarMenuButton as="a" :href="link" size="lg"><span>{{ title }}</span></SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </template>

        <nav v-if="languages.length > 1" :aria-label="messages.language">
          <Separator class="my-2" />
          <SidebarMenu>
            <SidebarMenuItem v-for="{ key, label, lang, link, isCurrent } in languages" :key="key">
              <SidebarMenuButton
                as="a"
                size="lg"
                :href="link"
                :lang="lang"
                :hreflang="lang"
                :is-active="isCurrent"
                :aria-current="isCurrent ? 'true' : undefined"
              >
                <span>{{ label }}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </nav>
      </SheetBody>
    </SheetContent>
  </Sheet>
</template>
