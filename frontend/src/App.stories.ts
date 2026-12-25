// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import { createResourceGetHandler, createWatchStreamHandler } from '@mocks/helpers'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useRouter } from 'vue-router'

import type { CurrentUserSpec, PermissionsSpec } from '@/api/omni/specs/virtual.pb'
import {
  CurrentUserID,
  CurrentUserType,
  PermissionsID,
  PermissionsType,
  RoleAdmin,
  VirtualNamespace,
} from '@/api/resources'
import { Default as SideBar } from '@/components/SideBar/TSideBar.stories'
import { useIdentity } from '@/methods/identity'
import { Data as Clusters } from '@/pages/(authenticated)/clusters/index.stories'
import { Default as AuditLogs } from '@/pages/(authenticated)/settings/audit-logs.stories'
import { Default as Limits } from '@/pages/(authenticated)/settings/limits.stories'
import { Default as Users } from '@/pages/(authenticated)/settings/users.stories'
import { handlers as clustersChartHandlers } from '@/views/Home/HomeClustersChart.mocks'
import { Default as Home } from '@/views/Home/HomeContent.stories'

import App from './App.vue'

const meta: Meta<typeof App> = {
  component: App,
  parameters: { layout: 'fullscreen' },
  decorators: [
    // Storybook does not serve the paths of the UI, so links which open them in a new tab stay here
    () => ({
      setup() {
        const router = useRouter()

        return {
          openHere(event: MouseEvent) {
            const link = (event.target as Element).closest('a[target="_blank"][href^="/"]')

            if (!link) return

            event.preventDefault()
            router.push(link.getAttribute('href')!)
          },
        }
      },
      template: '<div @click.capture="openHere"><story /></div>',
    }),
  ],
}

export default meta
type Story = StoryObj<typeof meta>

const email = 'admin@example.com'

/** The whole UI on sample data, to click through without a server. Changes are not saved. */
export const Default: Story = {
  async beforeEach(context) {
    // Pages without sample data show up empty
    context.msw.use(createWatchStreamHandler().handler)

    // Of the handlers for the same request, the ones added last win
    for (const { beforeEach } of [SideBar, AuditLogs, Users, Limits, Home, Clusters]) {
      for (const setUp of [beforeEach ?? []].flat()) await setUp(context as never)
    }

    context.msw.use(
      ...clustersChartHandlers,
      createResourceGetHandler<CurrentUserSpec>({
        expectedOptions: { type: CurrentUserType },
        resources: [
          {
            metadata: { namespace: VirtualNamespace, type: CurrentUserType, id: CurrentUserID },
            spec: { identity: email, role: RoleAdmin },
          },
        ],
      }),
      createResourceGetHandler<PermissionsSpec>({
        expectedOptions: { type: PermissionsType },
        resources: [
          {
            metadata: { namespace: VirtualNamespace, type: PermissionsType, id: PermissionsID },
            spec: {
              can_access_maintenance_nodes: true,
              can_create_clusters: true,
              can_manage_backup_store: true,
              can_manage_installation_media: true,
              can_manage_join_tokens: true,
              can_manage_machine_config_patches: true,
              can_manage_users: true,
              can_read_audit_log: true,
              can_read_clusters: true,
              can_read_installation_media: true,
              can_read_join_tokens: true,
              can_read_machine_config_patches: true,
              can_read_machine_logs: true,
              can_read_machines: true,
              can_remove_machines: true,
            },
          },
        ],
      }),
    )

    const { identity, clear } = useIdentity()

    identity.value = email

    return clear
  },
}
