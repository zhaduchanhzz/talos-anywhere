// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import { usePreferredLanguages, useStorage } from '@vueuse/core'
import { computed, shallowRef, watch } from 'vue'

export type Locale = 'en' | 'vi'

type Messages = Record<string, string>

export const locales: { value: Locale; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'vi', label: 'Tiếng Việt' },
]

const LOCALE_STORAGE_KEY = '_locale'

// English is the source language: its text is the key, so it needs no messages.
const loaders: Partial<Record<Locale, () => Promise<{ default: Messages }>>> = {
  vi: () => import('./vi.json'),
}

const messages = shallowRef<Messages>({})
const stored = useStorage<Locale | ''>(LOCALE_STORAGE_KEY, '')
const languages = usePreferredLanguages()

/** The chosen language, or the browser's preferred one as long as none is chosen. */
export const locale = computed<Locale>({
  get: () => {
    const chosen = locales.find(({ value }) => value === stored.value)
    if (chosen) return chosen.value

    return languages.value[0]?.toLowerCase().split('-')[0] === 'vi' ? 'vi' : 'en'
  },
  set: (value) => (stored.value = value),
})

async function loadMessages() {
  const target = locale.value
  const loaded = (await loaders[target]?.())?.default ?? {}

  // The language may have been switched again while loading
  if (target !== locale.value) return

  messages.value = loaded
  document.documentElement.lang = target
}

/** Resolves once the messages of the initial language are in place. It never rejects: English is the fallback. */
export const localeReady = loadMessages().catch((e) =>
  console.error('failed to load translations', e),
)

watch(locale, () => loadMessages().catch((e) => console.error('failed to load translations', e)))

/**
 * Translates a text by its English wording. Anything without a translation is returned as it is,
 * so it is safe to pass text which is only sometimes translatable.
 *
 * Static text in templates doesn't need it, see vite-i18n.ts.
 */
export function t<T>(text: T): T {
  if (typeof text !== 'string') return text

  const key = text.replace(/\s+/g, ' ').trim()

  if (Object.hasOwn(messages.value, key)) return messages.value[key] as T

  // Tooltips join independent sentences as paragraphs
  return text.includes('\n\n')
    ? (text
        .split('\n\n')
        .map((paragraph) => t(paragraph))
        .join('\n\n') as T)
    : text
}
