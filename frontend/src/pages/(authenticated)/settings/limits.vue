<!--
Copyright (c) 2026 Sidero Labs, Inc.

Use of this software is governed by the Business Source License
included in the LICENSE file.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { Runtime } from '@/api/common/omni.pb'
import { Code } from '@/api/google/rpc/code.pb'
import { ResourceService } from '@/api/grpc'
import type { IdentityStatusSpec } from '@/api/omni/specs/auth.pb'
import type { AccountLimitsSpec, MachineStatusMetricsSpec } from '@/api/omni/specs/omni.pb'
import { withRuntime } from '@/api/options'
import {
  AccountLimitsID,
  AccountLimitsType,
  DefaultNamespace,
  EphemeralNamespace,
  IdentityStatusType,
  LabelIdentityTypeServiceAccount,
  MachineStatusMetricsID,
  MachineStatusMetricsType,
} from '@/api/resources'
import TButton from '@/components/Button/TButton.vue'
import PageContainer from '@/components/PageContainer/PageContainer.vue'
import PageHeader from '@/components/PageHeader.vue'
import TSpinner from '@/components/Spinner/TSpinner.vue'
import TAlert from '@/components/TAlert.vue'
import TInput from '@/components/TInput/TInput.vue'
import Tooltip from '@/components/Tooltip/Tooltip.vue'
import { t } from '@/i18n'
import { getDocsLink } from '@/methods'
import { usePermissions } from '@/methods/auth'
import { useFeatures } from '@/methods/features'
import { useTitle } from '@/methods/title'
import { useResourceWatch } from '@/methods/useResourceWatch'
import { showError, showSuccess } from '@/notification'

definePage({
  name: 'Limits',
})

useTitle('Limits')

// The API stores the limits as uint32
const MAX_LIMIT = 2 ** 32 - 1

const { canManageUsers } = usePermissions()

const metadata = {
  id: AccountLimitsID,
  type: AccountLimitsType,
  namespace: DefaultNamespace,
}

const {
  data: limits,
  loading: limitsLoading,
  err,
} = useResourceWatch<AccountLimitsSpec>({ resource: metadata, runtime: Runtime.Omni })

const { data: features, loading: featuresLoading } = useFeatures()

const { data: machineMetrics } = useResourceWatch<MachineStatusMetricsSpec>({
  resource: {
    id: MachineStatusMetricsID,
    type: MachineStatusMetricsType,
    namespace: EphemeralNamespace,
  },
  runtime: Runtime.Omni,
})

// Only the totals are needed, so ask for as little as possible
const { total: users } = useResourceWatch<IdentityStatusSpec>({
  resource: { type: IdentityStatusType, namespace: EphemeralNamespace },
  runtime: Runtime.Omni,
  selectors: [`!${LabelIdentityTypeServiceAccount}`],
  limit: 1,
})

const { total: serviceAccounts } = useResourceWatch<IdentityStatusSpec>({
  resource: { type: IdentityStatusType, namespace: EphemeralNamespace },
  runtime: Runtime.Omni,
  selectors: [LabelIdentityTypeServiceAccount],
  limit: 1,
})

const loading = computed(() => limitsLoading.value || featuresLoading.value)

// While no limits are set here, the ones from the config of the instance apply
const current = computed(() => limits.value?.spec ?? features.value?.spec.default_account_limits)

type Field = keyof AccountLimitsSpec

const form = ref<Record<Field, number | string>>({
  max_registered_machines: 0,
  max_users: 0,
  max_service_accounts: 0,
})

const resetForm = () => {
  form.value = {
    max_registered_machines: current.value?.max_registered_machines ?? 0,
    max_users: current.value?.max_users ?? 0,
    max_service_accounts: current.value?.max_service_accounts ?? 0,
  }
}

// By value: an unrelated update of the features config must not discard what is being typed
watch(() => JSON.stringify(current.value), resetForm, { immediate: true })

const fields = computed(() =>
  (
    [
      {
        key: 'max_registered_machines',
        label: 'Registered machines',
        description:
          'Machines connected to the platform, whether they are in a cluster or not. At the limit, new machines are rejected.',
        used: machineMetrics.value?.spec.registered_machines_count ?? 0,
      },
      {
        key: 'max_users',
        label: 'Users',
        description: 'People who can log in. At the limit, no more users can be created.',
        used: users.value,
      },
      {
        key: 'max_service_accounts',
        label: 'Service accounts',
        description:
          'Accounts for automation and the CLI. At the limit, no more service accounts can be created.',
        used: serviceAccounts.value,
      },
    ] as const
  ).map((field) => {
    const value = Number(form.value[field.key])
    const valid =
      form.value[field.key] !== '' && Number.isInteger(value) && value >= 0 && value <= MAX_LIMIT

    return { ...field, value, valid, belowUsage: valid && value > 0 && value < field.used }
  }),
)

const valid = computed(() => fields.value.every((field) => field.valid))
const changed = computed(() =>
  fields.value.some(({ key, value }) => value !== (current.value?.[key] ?? 0)),
)

const saving = ref(false)

const save = async () => {
  if (saving.value || !canManageUsers.value || !valid.value || !changed.value) return

  saving.value = true

  const spec = Object.fromEntries(
    fields.value.map(({ key, value }) => [key, value]),
  ) as AccountLimitsSpec

  try {
    if (limits.value) {
      await ResourceService.Update(
        { ...limits.value, spec },
        limits.value.metadata.version,
        withRuntime(Runtime.Omni),
      )
    } else {
      await ResourceService.Create({ metadata, spec }, withRuntime(Runtime.Omni))
    }

    showSuccess('Limits Updated')
  } catch (e) {
    showError('Failed to Update Limits', e.message)
  } finally {
    saving.value = false
  }
}

const useConfig = async () => {
  saving.value = true

  try {
    await ResourceService.Delete(metadata, withRuntime(Runtime.Omni))

    showSuccess('Limits Reset to the Config')
  } catch (e) {
    if (e.code !== Code.NOT_FOUND) showError('Failed to Update Limits', e.message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <PageContainer class="flex h-full flex-col gap-compact">
    <PageHeader title="Settings" subtitle="Limits" />

    <div class="flex max-w-3xl flex-col gap-base">
      <div class="flex flex-col gap-tight text-sm">
        <p>
          How many machines, users and service accounts this platform accepts. Changes apply right
          away, without a restart.
        </p>
        <p>
          <a
            class="link-primary"
            :href="getDocsLink('platform', 'limits')"
            target="_blank"
            rel="noopener noreferrer"
          >
            Learn more about limits
          </a>
        </p>
      </div>

      <TAlert v-if="err" title="Failed to Fetch Limits" type="error">{{ err }}</TAlert>

      <div v-else-if="loading" class="flex justify-center p-section">
        <TSpinner class="size-6" />
      </div>

      <form v-else class="flex flex-col gap-base" @submit.prevent="save">
        <div
          v-for="field in fields"
          :key="field.key"
          class="flex flex-col gap-tight rounded-md border border-border-default bg-surface-card p-compact"
        >
          <TInput
            v-model="form[field.key]"
            :title="field.label"
            type="number"
            :min="0"
            :max="MAX_LIMIT"
            :disabled="!canManageUsers"
          />

          <div class="flex flex-wrap justify-between gap-x-base gap-y-micro text-xs">
            <p class="max-w-md text-content-secondary">{{ t(field.description) }}</p>
            <p class="text-content-default tabular-nums">
              {{ t('In use') }}: {{ field.used }} /
              {{ field.valid && field.value ? field.value : t('unlimited') }}
            </p>
          </div>

          <p v-if="!field.valid" class="text-xs text-status-danger-text">
            Enter a whole number, or 0 for unlimited.
          </p>
          <p v-else-if="field.belowUsage" class="text-xs text-status-warning-text">
            This is below the current usage. What already exists keeps working, only new ones are
            rejected.
          </p>
        </div>

        <p class="text-xs text-content-muted">0 means unlimited.</p>

        <div class="flex flex-wrap items-center justify-between gap-tight">
          <span class="text-xs text-content-muted">
            <template v-if="limits">Set here. The limits in the config are ignored.</template>
            <template v-else>From the config. Saving here takes over from it.</template>
          </span>

          <Tooltip
            :disabled="canManageUsers"
            description="You do not have permission to change the limits."
          >
            <div class="flex gap-tight">
              <TButton
                v-if="limits"
                variant="secondary"
                :disabled="!canManageUsers || saving"
                @click="useConfig"
              >
                Use Config Limits
              </TButton>
              <TButton
                type="submit"
                variant="highlighted"
                :disabled="!canManageUsers || !valid || !changed || saving"
              >
                Save
              </TButton>
            </div>
          </Tooltip>
        </div>
      </form>
    </div>
  </PageContainer>
</template>
