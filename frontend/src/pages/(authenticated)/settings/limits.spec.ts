// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import { server } from '@mocks/server'
import userEvent from '@testing-library/user-event'
import { render, screen, waitFor } from '@testing-library/vue'
import { http, HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import type { CreateRequest, DeleteRequest, UpdateRequest } from '@/api/omni/resources/resources.pb'
import { AccountLimitsID, AccountLimitsType, DefaultNamespace } from '@/api/resources'

import { limitsHandlers } from './limits.mocks'
import Limits from './limits.vue'

const metadata = { id: AccountLimitsID, type: AccountLimitsType, namespace: DefaultNamespace }

function renderLimits(options?: Parameters<typeof limitsHandlers>[0]) {
  const requests: { method: string; body: CreateRequest & UpdateRequest & DeleteRequest }[] = []

  server.use(
    ...limitsHandlers(options),
    ...['Create', 'Update', 'Delete'].map((method) =>
      http.post(`/omni.resources.ResourceService/${method}`, async ({ request }) => {
        requests.push({ method, body: (await request.json()) as CreateRequest })

        return HttpResponse.json({})
      }),
    ),
  )

  render(Limits)

  return requests
}

const input = (name: string) => screen.findByRole('spinbutton', { name })

async function type(name: string, value: string) {
  const user = userEvent.setup()
  const element = await input(name)

  // Until the permissions are loaded
  await waitFor(() => expect(element).toBeEnabled())

  await user.clear(element)
  if (value) await user.type(element, value)
}

const save = () => screen.getByRole('button', { name: 'Save' })

test('shows the limits of the config until some are set, and creates them on save', async () => {
  const requests = renderLimits({ configLimits: { max_registered_machines: 100 } })

  expect(await input('Registered machines')).toHaveValue(100)
  expect(await input('Users')).toHaveValue(0)
  expect(await screen.findByText(/12 \/ 100/)).toBeInTheDocument()
  expect(await screen.findByText(/5 \/ unlimited/)).toBeInTheDocument()
  expect(await screen.findByText(/3 \/ unlimited/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Use Config Limits' })).not.toBeInTheDocument()
  expect(save()).toBeDisabled()

  await type('Users', '20')
  await waitFor(() => expect(save()).toBeEnabled())
  await userEvent.click(save())

  await waitFor(() => expect(requests).toHaveLength(1))
  expect(requests[0].method).toBe('Create')
  expect(requests[0].body.resource?.metadata).toMatchObject(metadata)
  expect(JSON.parse(requests[0].body.resource!.spec!)).toEqual({
    max_registered_machines: 100,
    max_users: 20,
    max_service_accounts: 0,
  })
})

test('updates the limits which are set, based on the version shown', async () => {
  const requests = renderLimits({
    limits: { max_registered_machines: 50 },
    configLimits: { max_registered_machines: 100 },
  })

  expect(await input('Registered machines')).toHaveValue(50)

  await type('Registered machines', '0')
  await waitFor(() => expect(save()).toBeEnabled())
  await userEvent.click(save())

  await waitFor(() => expect(requests).toHaveLength(1))
  expect(requests[0].method).toBe('Update')
  expect(requests[0].body.currentVersion).toBe('3')
  expect(JSON.parse(requests[0].body.resource!.spec!).max_registered_machines).toBe(0)
})

test('goes back to the limits of the config', async () => {
  const requests = renderLimits({ limits: { max_users: 10 } })

  await userEvent.click(await screen.findByRole('button', { name: 'Use Config Limits' }))

  await waitFor(() => expect(requests).toHaveLength(1))
  expect(requests[0]).toMatchObject({ method: 'Delete', body: metadata })
})

test('warns about a limit below the usage, but accepts it', async () => {
  renderLimits()

  await screen.findByText(/12 \/ unlimited/)
  await type('Registered machines', '5')

  expect(await screen.findByText(/This is below the current usage/)).toBeInTheDocument()
  expect(save()).toBeEnabled()
})

test('does not accept an empty limit', async () => {
  renderLimits()

  await type('Users', '')

  expect(await screen.findByText(/Enter a whole number/)).toBeInTheDocument()
  expect(save()).toBeDisabled()
})

test('is read-only without the permission to manage users', async () => {
  renderLimits({ limits: { max_users: 10 }, canManageUsers: false })

  expect(await input('Users')).toBeDisabled()
  expect(save()).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Use Config Limits' })).toBeDisabled()
})
