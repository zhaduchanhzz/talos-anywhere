// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import userEvent from '@testing-library/user-event'
import { render, screen } from '@testing-library/vue'
import { beforeEach, expect, test, vi } from 'vitest'

import { getPlatform } from '@/methods'

import DownloadOmnictlModal from './DownloadOmnictlModal.vue'

vi.mock('@/methods', () => ({
  getDocsLink: vi.fn(() => 'https://docs.example.com'),
  getPlatform: vi.fn(),
}))

const mockGetPlatform = vi.mocked(getPlatform)

beforeEach(() => {
  vi.clearAllMocks()
})

test('sets default value based on platform', async () => {
  mockGetPlatform.mockResolvedValue(['linux', 'amd64'])

  render(DownloadOmnictlModal, {
    props: { open: true },
  })

  expect(await screen.findByLabelText('tlsctl')).toHaveTextContent('tlsctl-linux-amd64')
})

test('allows selecting other options', async () => {
  const user = userEvent.setup()
  mockGetPlatform.mockResolvedValue(['linux', 'amd64'])

  render(DownloadOmnictlModal, {
    props: { open: true },
  })

  const trigger = await screen.findByLabelText('tlsctl')

  // Open dropdown
  await user.click(trigger)

  const option = screen.getByRole('option', { name: 'tlsctl-darwin-arm64' })

  // Select option
  await user.click(option)

  expect(trigger).toHaveTextContent('tlsctl-darwin-arm64')
})
