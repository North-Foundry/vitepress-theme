<script setup lang="ts">
/**
 * Content most readers can skip, which Markdown writes as `::: details`. It stays in the page while
 * closed, so the browser and search engines find it.
 */
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@north-foundry/web-ui/collapsible';
import { Typeset } from '@north-foundry/web-ui/typeset';

import { useMessages } from '../useMessages.ts';

const messages = useMessages();
</script>

<template>
  <Collapsible :unmount-on-hide="false">
    <CollapsibleTrigger><slot name="title">{{ messages.details }}</slot></CollapsibleTrigger>
    <CollapsibleContent><Typeset><slot /></Typeset></CollapsibleContent>
  </Collapsible>
</template>
