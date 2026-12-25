<!--
Copyright (c) 2026 Sidero Labs, Inc.

Use of this software is governed by the Business Source License
included in the LICENSE file.
-->
<script setup lang="ts">
import { Runtime } from '@/api/common/omni.pb'
import type { SupportSpec } from '@/api/omni/specs/virtual.pb'
import { SupportID, SupportType, VirtualNamespace } from '@/api/resources'
import TIcon from '@/components/Icon/TIcon.vue'
import Modal from '@/components/Modals/Modal.vue'
import { getDocsLink } from '@/methods'
import { useResourceGet } from '@/methods/useResourceGet'

const { data: support } = useResourceGet<SupportSpec>(() => ({
  runtime: Runtime.Omni,
  resource: {
    namespace: VirtualNamespace,
    type: SupportType,
    id: SupportID,
  },
}))

const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <Modal v-model:open="open" cancel-label="Close" title="Get support">
    <template #description>Various ways to get help with Talos Anywhere and Talos Linux</template>

    <div class="flex flex-col gap-snug">
      <a
        v-if="support?.spec.support_enabled"
        href="https://support.siderolabs.com/"
        target="_blank"
        rel="noopener noreferrer"
        class="group flex items-center gap-compact rounded-sm border border-border-default bg-surface-card p-compact transition-colors hover:bg-surface-hover"
      >
        <div
          class="flex size-9 shrink-0 items-center justify-center rounded-sm bg-accent-subtle text-accent-text"
        >
          <TIcon class="size-5" icon="lifebuoy" />
        </div>
        <div class="flex min-w-0 flex-1 flex-col gap-micro">
          <span
            class="text-sm font-medium text-content-default transition-colors group-hover:text-content-emphasis"
          >
            Support Portal
          </span>
          <span class="text-xs text-content-muted">
            File a ticket and get help from the Sidero Labs team
          </span>
        </div>
        <TIcon
          class="size-4 shrink-0 text-content-muted transition-colors group-hover:text-content-muted"
          icon="external-link"
        />
      </a>

      <a
        :href="getDocsLink('platform')"
        target="_blank"
        rel="noopener noreferrer"
        class="group flex items-center gap-compact rounded-sm border border-border-default bg-surface-card p-compact transition-colors hover:bg-surface-hover"
      >
        <div
          class="flex size-9 shrink-0 items-center justify-center rounded-sm bg-surface-inert text-content-secondary"
        >
          <TIcon class="size-5" icon="documentation" />
        </div>
        <div class="flex min-w-0 flex-1 flex-col gap-micro">
          <span
            class="text-sm font-medium text-content-default transition-colors group-hover:text-content-emphasis"
          >
            Documentation
          </span>
          <span class="text-xs text-content-muted">Guides, API references, and tutorials</span>
        </div>
        <TIcon
          class="size-4 shrink-0 text-content-muted transition-colors group-hover:text-content-muted"
          icon="external-link"
        />
      </a>

      <div
        class="flex items-start gap-compact rounded-sm border border-border-default bg-surface-card p-compact"
      >
        <div
          class="flex size-9 shrink-0 items-center justify-center rounded-sm bg-surface-inert text-content-secondary"
        >
          <TIcon class="size-5" icon="code-bracket" />
        </div>
        <div class="flex flex-col gap-micro">
          <span class="text-sm font-medium text-content-default">Talos Linux issues</span>
          <span class="text-xs text-content-muted">Report a bug in Talos Linux on GitHub</span>
          <a
            href="https://github.com/siderolabs/talos/issues"
            target="_blank"
            rel="noopener noreferrer"
            class="link-primary mt-micro self-start text-xs"
          >
            siderolabs/talos
          </a>
        </div>
      </div>
    </div>
  </Modal>
</template>
