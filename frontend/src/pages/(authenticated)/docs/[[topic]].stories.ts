// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import { vueRouter } from '@mocks/vueRouter'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

import Docs from './[[topic]].vue'

const routes = [
  { path: '/docs/:topic?', name: 'Docs', component: Docs },
  // The articles also link to the pages of the UI
  { path: '/:path(.*)*', component: Docs },
]

const meta: Meta<typeof Docs> = {
  component: Docs,
  parameters: { layout: 'fullscreen' },
}

export default meta
type Story = StoryObj<typeof meta>

export const Topics: Story = {
  decorators: [vueRouter(routes, { initialRoute: '/docs' })],
}

export const Topic: Story = {
  decorators: [vueRouter(routes, { initialRoute: '/docs/limits' })],
}

export const UnknownTopic: Story = {
  decorators: [vueRouter(routes, { initialRoute: '/docs/unknown' })],
}
