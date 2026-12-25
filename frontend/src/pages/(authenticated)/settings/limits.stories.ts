// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import type { Meta, StoryObj } from '@storybook/vue3-vite'

import { limitsHandlers } from './limits.mocks'
import Limits from './limits.vue'

const meta: Meta<typeof Limits> = {
  component: Limits,
  parameters: { layout: 'fullscreen' },
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  beforeEach({ msw }) {
    msw.use(
      ...limitsHandlers({
        limits: { max_registered_machines: 50, max_users: 20, max_service_accounts: 0 },
      }),
    )
  },
}

export const FromConfig: Story = {
  beforeEach({ msw }) {
    msw.use(...limitsHandlers({ configLimits: { max_registered_machines: 100 } }))
  },
}

export const BelowUsage: Story = {
  beforeEach({ msw }) {
    msw.use(...limitsHandlers({ limits: { max_registered_machines: 10, max_users: 20 } }))
  },
}

export const ReadOnly: Story = {
  beforeEach({ msw }) {
    msw.use(...limitsHandlers({ limits: { max_registered_machines: 50 }, canManageUsers: false }))
  },
}
