<!--
Copyright (c) 2026 Sidero Labs, Inc.

Use of this software is governed by the Business Source License
included in the LICENSE file.
-->
<script setup lang="ts">
import { t } from '@/i18n'
// A tab's label, with its count in a small neutral badge that isn't clickable on its own
defineProps<{ label: string; count?: number }>()
</script>

<template>
  {{ t(label) }}
  <span
    v-if="count !== undefined"
    class="rounded bg-surface-hover px-micro text-xs font-semibold text-content-default tabular-nums"
  >
    {{ count }}
  </span>
</template>
