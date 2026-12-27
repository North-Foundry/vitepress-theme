<script setup lang="ts">
/**
 * The links to the pages before and after this one in the order of the menu.
 */
import { ArrowLeft, ArrowRight } from '@lucide/vue';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@north-foundry/web-ui/item';

import { useNavigation } from '../../navigation/useNavigation.ts';
import { useMessages } from '../useMessages.ts';

const { linkTo, nextPage, previousPage } = useNavigation();
const messages = useMessages();
</script>

<template>
  <nav v-if="previousPage || nextPage" :aria-label="messages.pageTurn" class="mt-16 grid gap-4 sm:grid-cols-2">
    <Item v-if="previousPage" as="a" variant="outline" :href="linkTo(previousPage.path)">
      <ItemMedia><ArrowLeft aria-hidden="true" /></ItemMedia>
      <ItemContent>
        <ItemDescription>{{ messages.previousPage }}</ItemDescription>
        <ItemTitle>{{ previousPage.title }}</ItemTitle>
      </ItemContent>
    </Item>
    <Item v-if="nextPage" as="a" variant="outline" class="sm:col-start-2" :href="linkTo(nextPage.path)">
      <ItemContent>
        <ItemDescription>{{ messages.nextPage }}</ItemDescription>
        <ItemTitle>{{ nextPage.title }}</ItemTitle>
      </ItemContent>
      <ItemMedia><ArrowRight aria-hidden="true" /></ItemMedia>
    </Item>
  </nav>
</template>
