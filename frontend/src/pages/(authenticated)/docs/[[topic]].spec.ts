// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import { render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, expect, test } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import { docsTopicIds } from '@/docs'
import en from '@/docs/en'
import viDocs from '@/docs/vi'
import { locale } from '@/i18n'

import Docs from './[[topic]].vue'

afterEach(() => {
  locale.value = 'en'
})

async function renderDocs(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/docs/:topic?', name: 'Docs', component: Docs },
      { path: '/:path(.*)*', component: { template: '<div />' } },
    ],
  })

  await router.push(path)

  render(Docs, { global: { plugins: [router] } })

  return router
}

test('lists every topic', async () => {
  await renderDocs('/docs')

  await screen.findByRole('heading', { name: 'Documentation' })

  expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
    docsTopicIds.map((id) => `/docs/${id}`),
  )
})

test.each(docsTopicIds)('renders %s', async (id) => {
  await renderDocs(`/docs/${id}`)

  const article = within(await screen.findByRole('article'))

  expect(await article.findByRole('heading', { name: en[id].title })).toBeInTheDocument()

  for (const { heading } of en[id].sections) {
    expect(article.getByRole('heading', { name: heading })).toBeInTheDocument()
  }
})

test('scrolls to the linked section', async () => {
  const scrolledTo: string[] = []

  // jsdom does not have it
  Element.prototype.scrollIntoView = function () {
    scrolledTo.push(this.id)
  }

  await renderDocs('/docs/etcd-backups#restore')

  await waitFor(() => expect(scrolledTo).toEqual(['restore']))
})

test('follows the language of the UI', async () => {
  await renderDocs('/docs/limits')

  await screen.findByRole('heading', { name: en.limits.title })

  locale.value = 'vi'

  expect(await screen.findByRole('heading', { name: viDocs.limits.title })).toBeInTheDocument()
})

test('tells when a topic does not exist', async () => {
  await renderDocs('/docs/unknown')

  expect(await screen.findByText('This page does not exist')).toBeInTheDocument()
})
