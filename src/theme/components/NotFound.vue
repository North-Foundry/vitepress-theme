<script setup lang="ts">
/**
 * What stands in place of a page that does not exist.
 */
import { Button } from '@north-foundry/web-ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@north-foundry/web-ui/empty';

import { useNavigation } from '../../navigation/useNavigation.ts';
import { useMessages } from '../useMessages.ts';

const { startLink } = useNavigation();
const messages = useMessages();
</script>

<template>
  <Empty id="content" tabindex="-1">
    <EmptyHeader>
      <EmptyTitle role="heading" aria-level="1">{{ messages.notFoundTitle }}</EmptyTitle>
      <EmptyDescription>{{ messages.notFoundDescription }}</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button as="a" :href="startLink">{{ messages.backToStart }}</Button>
    </EmptyContent>
  </Empty>
</template>
