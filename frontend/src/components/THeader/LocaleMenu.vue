<!--
Copyright (c) 2026 Sidero Labs, Inc.

Use of this software is governed by the Business Source License
included in the LICENSE file.
-->
<script setup lang="ts">
import { DropdownMenuItemIndicator, DropdownMenuRadioGroup, DropdownMenuRadioItem } from 'reka-ui'

import TActionsBox from '@/components/ActionsBox/TActionsBox.vue'
import TButton from '@/components/Button/TButton.vue'
import TIcon from '@/components/Icon/TIcon.vue'
import { locale, locales } from '@/i18n'
</script>

<template>
  <TActionsBox>
    <template #trigger>
      <TButton
        variant="subtle"
        class="text-content-secondary uppercase"
        :aria-label="`Language: ${locales.find(({ value }) => value === locale)?.label}`"
      >
        {{ locale }}
      </TButton>
    </template>

    <DropdownMenuRadioGroup v-model="locale">
      <DropdownMenuRadioItem
        v-for="option in locales"
        :key="option.value"
        :value="option.value"
        :lang="option.value"
        class="flex w-full cursor-pointer items-center gap-tight px-snug py-tight text-xs text-content-secondary transition-colors hover:text-content-default data-[state=checked]:text-content-emphasis"
      >
        <span class="grow">{{ option.label }}</span>
        <DropdownMenuItemIndicator>
          <TIcon class="size-4" icon="check" />
        </DropdownMenuItemIndicator>
      </DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  </TActionsBox>
</template>
