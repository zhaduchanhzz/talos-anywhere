// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import { describe, expect, test } from 'vitest'

import { type DocsBlock, type DocsContent, docsTopicIds, isDocsTopicId, parseDocsText } from '.'
import en from './en'
import vi from './vi'

const texts = (block: DocsBlock) => {
  if (typeof block === 'string') return [block]
  if ('list' in block) return block.list
  if ('steps' in block) return block.steps
  if ('note' in block) return [block.note]

  return []
}

/** What has to be the same in every language: everything but the wording. */
const shape = (content: DocsContent) =>
  docsTopicIds.map((id) => ({
    id,
    sections: content[id].sections.map(({ id, body }) => ({
      id,
      body: body.map((block) => {
        if (typeof block === 'object' && 'code' in block) return block

        return texts(block).map((text) =>
          parseDocsText(text)
            .flatMap((part) => (part.type === 'link' ? part.target : []))
            .sort(),
        )
      }),
    })),
  }))

test('the languages have the same sections, code samples and links', () => {
  expect(shape(vi)).toEqual(shape(en))
})

describe.each([
  ['en', en],
  ['vi', vi],
])('%s', (_, content) => {
  const all = docsTopicIds.flatMap((id) =>
    content[id].sections.flatMap(({ body }) => body.flatMap(texts)),
  )

  test('links lead to a topic, a section which exists, or a page of the UI', () => {
    const broken = all
      .flatMap(parseDocsText)
      .flatMap((part) => (part.type === 'link' && !part.target.startsWith('/') ? part.target : []))
      .filter((target) => {
        const [topic, section] = target.split('#')

        if (!isDocsTopicId(topic)) return true

        return !!section && !content[topic].sections.some(({ id }) => id === section)
      })

    expect(broken).toEqual([])
  })

  test('no markup is left over', () => {
    const leftovers = all
      .flatMap(parseDocsText)
      .filter((part) => part.type !== 'code' && /\*\*|`|\]\(/.test(part.text))

    expect(leftovers).toEqual([])
  })
})

test('splits a text into its parts', () => {
  expect(parseDocsText('Run `a b`, see **this** and [the topic](limits#x).')).toEqual([
    { type: 'text', text: 'Run ' },
    { type: 'code', text: 'a b' },
    { type: 'text', text: ', see ' },
    { type: 'bold', text: 'this' },
    { type: 'text', text: ' and ' },
    { type: 'link', text: 'the topic', target: 'limits#x' },
    { type: 'text', text: '.' },
  ])
})
