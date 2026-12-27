<script setup lang="ts">
/**
 * A note beside the text, which Markdown writes as `::: warning`.
 */
import { CircleAlert, Info, Lightbulb, TriangleAlert } from '@lucide/vue';
import { Alert, AlertDescription, AlertTitle } from '@north-foundry/web-ui/alert';
import { Typeset } from '@north-foundry/web-ui/typeset';

import type { CalloutType } from '../../messages.ts';
import { useMessages } from '../useMessages.ts';

defineProps<{ type: CalloutType }>();

const messages = useMessages();

const looks = {
  info: { variant: 'default', icon: Info },
  tip: { variant: 'success', icon: Lightbulb },
  warning: { variant: 'warning', icon: TriangleAlert },
  danger: { variant: 'destructive', icon: CircleAlert },
} as const;
</script>

<template>
  <!-- A part of the page from the start, so not announced as the alerts of an application are. -->
  <Alert :variant="looks[type].variant" role="note">
    <component :is="looks[type].icon" aria-hidden="true" />
    <div>
      <AlertTitle><slot name="title">{{ messages.callouts[type] }}</slot></AlertTitle>
      <AlertDescription><Typeset size="compact"><slot /></Typeset></AlertDescription>
    </div>
  </Alert>
</template>
