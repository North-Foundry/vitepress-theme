<script setup lang="ts">
/**
 * The page of the documentation: the menu, the text and the outline of its sections. The slot
 * `layout-top` stands over all of it, for a site that puts something of its own there; what stays in
 * view as the page scrolls gives its height in `--layout-top-height`. `layout-bottom` ends the
 * page, beside the menu. With `layout: page` in its front matter a page has no outline and no links to
 * its neighbours.
 */
import { Alert, AlertDescription, AlertTitle } from '@north-foundry/web-ui/alert';
import { Button } from '@north-foundry/web-ui/button';
import { SidebarInset, SidebarProvider, isSidebarOpen } from '@north-foundry/web-ui/sidebar';
import { Typeset } from '@north-foundry/web-ui/typeset';
import { Content, useData } from 'vitepress';
import { computed, onMounted, ref } from 'vue';

import { useMessages } from '../useMessages.ts';
import NavigationSidebar from './NavigationSidebar.vue';
import NotFound from './NotFound.vue';
import PageHeader from './PageHeader.vue';
import PageOutline from './PageOutline.vue';
import PageTurn from './PageTurn.vue';

const { frontmatter, page, params, site } = useData();
const messages = useMessages();

const isDocument = computed(() => frontmatter.value.layout !== 'page');
const isUntranslated = computed(() => params.value?.untranslated === 'true');
const contentLanguage = computed(() => {
  return isUntranslated.value ? (site.value.locales.root?.lang ?? site.value.lang) : undefined;
});

/*
 * The pages are written with the menu open, so the choice kept in the cookie waits for the page to
 * be mounted: read before, it would not match the HTML.
 */
const isMenuOpen = ref(true);
onMounted(() => {
  isMenuOpen.value = isSidebarOpen(document.cookie);
});
</script>

<template>
  <div class="fixed top-2 left-2 z-50 not-focus-within:sr-only">
    <Button as="a" href="#content" variant="secondary">{{ messages.skipToContent }}</Button>
  </div>

  <slot name="layout-top" />

  <SidebarProvider v-model:open="isMenuOpen" class="min-h-[calc(100svh-var(--layout-top-height,0px))]">
    <NavigationSidebar />

    <SidebarInset class="min-w-0">
      <PageHeader />
      <NotFound v-if="page.isNotFound" />
      <div v-else class="flex w-full justify-center gap-10 px-6 py-10">
        <div id="content" tabindex="-1" class="w-full max-w-190 min-w-0 outline-none">
          <Alert v-if="isUntranslated" role="note" class="mb-8">
            <div>
              <AlertTitle>{{ messages.untranslatedTitle }}</AlertTitle>
              <AlertDescription>{{ messages.untranslatedDescription }}</AlertDescription>
            </div>
          </Alert>
          <Typeset as-child class="[--typeset-h3:var(--type-heading)] [--typeset-scroll-margin:calc(var(--layout-top-height,0px)+5rem)]">
            <Content as="article" :lang="contentLanguage" />
          </Typeset>
          <PageTurn v-if="isDocument" />
        </div>
        <PageOutline v-if="isDocument && page.headers.length > 0" />
      </div>
      <div v-if="$slots['layout-bottom']" class="mt-auto"><slot name="layout-bottom" /></div>
    </SidebarInset>
  </SidebarProvider>
</template>
