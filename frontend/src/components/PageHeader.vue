<!--
Copyright (c) 2026 Sidero Labs, Inc.

Use of this software is governed by the Business Source License
included in the LICENSE file.
-->
<script setup lang="ts">
import type { ClassValue } from 'vue'

import { t } from '@/i18n'
import { cn } from '@/methods/utils'

defineProps<{
  title: string
  subtitle?: string
  notes?: string
  class?: ClassValue
}>()
</script>

<template>
  <div
    class="flex flex-col gap-micro"
    :class="cn({ 'mb-base': !subtitle, 'mb-tight': subtitle }, $props.class)"
  >
    <div class="flex items-center gap-base">
      <h3 class="text-xl font-medium text-content-emphasis">{{ t(title) }}</h3>
      <div class="flex items-center gap-base max-md:hidden">
        <slot />
      </div>
    </div>
    <div v-if="subtitle" class="text-sm text-content-default">{{ t(subtitle) }}</div>
    <div v-if="notes" class="text-sm text-content-muted">{{ t(notes) }}</div>
  </div>
</template>
