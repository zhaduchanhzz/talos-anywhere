// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import { afterEach, describe, expect, test, vi } from 'vitest'

import { transformI18n } from '../../vite-i18n'
import { locale, t } from '.'

afterEach(() => {
  locale.value = 'en'
})

describe('t', () => {
  test('returns the English text by default', () => {
    expect(t('Cancel')).toBe('Cancel')
  })

  test('translates, and falls back to English for unknown text', async () => {
    locale.value = 'vi'
    await vi.waitFor(() => expect(t('Cancel')).toBe('Hủy'))

    expect(document.documentElement.lang).toBe('vi')
    expect(t('my-cluster')).toBe('my-cluster')
    expect(t(undefined)).toBeUndefined()
    expect(t(3)).toBe(3)
  })

  test('ignores line breaks and translates paragraphs on their own', async () => {
    locale.value = 'vi'
    await vi.waitFor(() => expect(t('Cancel')).toBe('Hủy'))

    expect(t('Cancel\n\nClose')).toBe('Hủy\n\nĐóng')
    expect(t('Get\n  support')).toBe('Nhận hỗ trợ')
  })
})

describe('transformI18n', () => {
  const transform = (template: string) =>
    transformI18n(
      `<script setup lang="ts">\nconst a = 1\n</script>\n<template>${template}</template>`,
      'a.vue',
    )?.code

  test('wraps text and text attributes', () => {
    const code = transform(`<Modal title="It's &quot;on&quot;">Save <b>{{ a }}</b> now</Modal>`)

    expect(code).toContain(`:title="i18nText('It\\'s \\u0022on\\u0022')"`)
    expect(code).toContain(`{{ i18nText('Save') }} <b>{{ a }}</b> {{ i18nText('now') }}`)
    expect(code).toContain(`import { t as i18nText } from '@/i18n'`)
  })

  test('wraps bound text, but not bound data', () => {
    const code = transform(
      `<A :description="reason" :title="name" :label="a ? 'Yes' : 'No'">{{ name }}</A>`,
    )

    expect(code).toContain(`:description="i18nText(reason)"`)
    expect(code).toContain(`:title="name"`)
    expect(code).toContain(`:label="i18nText(a ? 'Yes' : 'No')"`)
    expect(code).toContain('>{{ name }}<')
  })

  test('leaves code alone', () => {
    expect(transform('<code>tlsctl get</code><b v-pre>raw text</b>')).toBeUndefined()
  })
})
