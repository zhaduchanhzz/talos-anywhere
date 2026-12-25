<!--
Copyright (c) 2026 Sidero Labs, Inc.

Use of this software is governed by the Business Source License
included in the LICENSE file.
-->
<script setup lang="ts">
import { computed } from 'vue'

import { isDocsTopicId, parseDocsText } from '@/docs'

const { text } = defineProps<{ text: string }>()

const parts = computed(() =>
  parseDocsText(text).map((part) => {
    if (part.type !== 'link') return part

    const [topic] = part.target.split('#')

    return {
      ...part,
      to: isDocsTopicId(topic) ? `/docs/${part.target}` : part.target,
      external: part.target.startsWith('https://'),
    }
  }),
)
</script>

<template>
  <template v-for="(part, index) in parts" :key="index">
    <code
      v-if="part.type === 'code'"
      class="rounded-xs bg-surface-hover px-micro text-xs wrap-break-word text-content-emphasis"
    >
      {{ part.text }}
    </code>
    <strong v-else-if="part.type === 'bold'" class="font-semibold text-content-emphasis">
      {{ part.text }}
    </strong>
    <a
      v-else-if="part.type === 'link' && part.external"
      class="link-primary"
      :href="part.to"
      target="_blank"
      rel="noopener noreferrer"
    >
      {{ part.text }}
    </a>
    <RouterLink v-else-if="part.type === 'link'" class="link-primary" :to="part.to">
      {{ part.text }}
    </RouterLink>
    <template v-else>{{ part.text }}</template>
  </template>
</template>
