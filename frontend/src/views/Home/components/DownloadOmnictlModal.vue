<!--
Copyright (c) 2026 Sidero Labs, Inc.

Use of this software is governed by the Business Source License
included in the LICENSE file.
-->
<script setup lang="ts">
import { computedAsync } from '@vueuse/core'
import { computed, ref } from 'vue'

import Modal from '@/components/Modals/Modal.vue'
import TSelectList from '@/components/SelectList/TSelectList.vue'
import { getDocsLink, getPlatform } from '@/methods'

const open = defineModel<boolean>('open', { default: false })

const options = [
  'tlsctl-darwin-amd64',
  'tlsctl-darwin-arm64',
  'tlsctl-linux-amd64',
  'tlsctl-linux-arm64',
  'tlsctl-windows-amd64.exe',
]

const platform = computedAsync(getPlatform)

const defaultValue = computed(() => {
  if (!platform.value) return options[2]

  const [os, arch] = platform.value

  return options.find((o) => o === `tlsctl-${os}-${arch}`) ?? options[2]
})

const selectedOption = ref<string>()
</script>

<template>
  <Modal
    v-model:open="open"
    title="Download tlsctl"
    action-label="Download"
    :action-disabled="!selectedOption"
    action-disabled-reason="Select a platform and architecture."
    :action-href="`/api/tlsctl/${encodeURI(selectedOption!)}`"
    @confirm="open = false"
  >
    <p class="mb-base text-xs">
      <code>tlsctl</code>
      can be used to access Talos Anywhere resources. Read the
      <a
        class="link-primary"
        target="_blank"
        rel="noopener noreferrer"
        :href="getDocsLink('platform', 'tlsctl')"
      >
        docs
      </a>
      for more information.
    </p>

    <div v-if="platform" class="flex flex-wrap gap-compact">
      <TSelectList
        v-model="selectedOption"
        title="tlsctl"
        :default-value="defaultValue"
        :values="options"
        searcheable
      />
    </div>
  </Modal>
</template>
