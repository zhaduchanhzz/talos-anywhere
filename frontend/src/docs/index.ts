// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import type { Locale } from '@/i18n'

/** The topics in reading order, by the group they are listed under. */
export const docsGroups = [
  { title: 'Start', topics: ['getting-started', 'machines', 'create-cluster'] },
  { title: 'Command line', topics: ['tlsctl', 'talosctl', 'kubectl'] },
  {
    title: 'Manage clusters',
    topics: ['cluster-templates', 'etcd-backups', 'manifests', 'config-contract'],
  },
  {
    title: 'Administration',
    topics: ['access', 'limits', 'infra-providers', 'platform-backup'],
  },
] as const

export type DocsTopicId = (typeof docsGroups)[number]['topics'][number]

export const docsTopicIds: readonly DocsTopicId[] = docsGroups.flatMap(({ topics }) => topics)

export const isDocsTopicId = (id: unknown): id is DocsTopicId =>
  docsTopicIds.some((topic) => topic === id)

/**
 * A paragraph, or something else to show between paragraphs.
 *
 * Text may hold `code`, **bold** and [links](target). A target is a topic, the path of a page in the UI, or a URL.
 */
export type DocsBlock =
  | string
  | { list: string[] }
  | { steps: string[] }
  | { code: string; lang?: 'yaml' }
  | { note: string }

export interface DocsSection {
  heading: string
  /** For links to the section, as in etcd-backups#s3. */
  id?: string
  body: DocsBlock[]
}

export interface DocsTopic {
  title: string
  summary: string
  sections: DocsSection[]
}

export type DocsContent = Record<DocsTopicId, DocsTopic>

const loaders: Record<Locale, () => Promise<{ default: DocsContent }>> = {
  en: () => import('./en'),
  vi: () => import('./vi'),
}

export const loadDocs = async (locale: Locale) => (await loaders[locale]()).default

export type DocsInline =
  { type: 'text' | 'code' | 'bold'; text: string } | { type: 'link'; text: string; target: string }

const INLINE = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g

/** Splits a text of the docs into plain text, code, bold text and links. */
export function parseDocsText(text: string): DocsInline[] {
  const parts: DocsInline[] = []
  let end = 0

  for (const match of text.matchAll(INLINE)) {
    const [raw, code, bold, label, target] = match

    if (match.index > end) parts.push({ type: 'text', text: text.slice(end, match.index) })

    if (code) parts.push({ type: 'code', text: code })
    else if (bold) parts.push({ type: 'bold', text: bold })
    else parts.push({ type: 'link', text: label, target })

    end = match.index + raw.length
  }

  if (end < text.length) parts.push({ type: 'text', text: text.slice(end) })

  return parts
}
