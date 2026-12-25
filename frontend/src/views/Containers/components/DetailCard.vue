<!--
Copyright (c) 2026 Sidero Labs, Inc.

Use of this software is governed by the Business Source License
included in the LICENSE file.
-->
<script setup lang="ts">
import Card from '@/components/Card/Card.vue'
import { t } from '@/i18n'

defineProps<{ title: string }>()
</script>

<template>
  <!-- A heading over label/value rows -->
  <Card>
    <h3 class="border-b border-border-default px-compact py-snug text-xs text-content-default">
      {{ t(title) }}
    </h3>

    <dl class="flex flex-col py-micro">
      <slot></slot>
    </dl>
  </Card>
</template>
