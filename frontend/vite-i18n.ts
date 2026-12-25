// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import type { Plugin } from 'vite'
import { MagicString, parse } from 'vue/compiler-sfc'

const FN = 'i18nText'

// NodeTypes of @vue/compiler-core, a const enum which can't be imported
const ELEMENT = 1
const TEXT = 2
const INTERPOLATION = 5
const ATTRIBUTE = 6
const DIRECTIVE = 7

const attributes = new Set([
  'action-disabled-reason',
  'action-label',
  'aria-label',
  'cancel-label',
  'confirm-label',
  'description',
  'disabled-reason',
  'empty-message',
  'label',
  'message',
  'placeholder',
  'subtitle',
  'title',
  'tooltip',
])

// These often carry names chosen by users, so when bound they are translated only if they hold literal text
const dataAttributes = new Set(['label', 'title', 'aria-label'])

// Code is not prose
const skippedTags = new Set(['code', 'pre', 'kbd', 'samp', 'svg', 'style', 'CodeBlock'])

const hasWords = (text: string) => /[A-Za-z]{2}/.test(text)
const hasLiteralBranch = (exp: string) => /[?|]\s*['"][^'"]*[A-Za-z]{2}/.test(exp)

function quote(text: string) {
  const escaped = text
    .replace(/[\\']/g, '\\$&')
    .replace(/["<>&{}]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)

  return `${FN}('${escaped}')`
}

/**
 * Wraps the static text of a component's template, and its text attributes, into calls of `t` of `@/i18n`.
 * onText is called with each static text, and is used to collect them.
 */
export function transformI18n(code: string, filename: string, onText?: (text: string) => void) {
  const { descriptor, errors } = parse(code, { filename, sourceMap: false, ignoreEmpty: false })
  const { template, scriptSetup } = descriptor

  if (errors.length || !template?.ast || !scriptSetup) return

  const s = new MagicString(code)
  let changed = false

  const replace = (start: number, end: number, content: string) => {
    s.overwrite(start, end, content)
    changed = true
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const visit = (node: any) => {
    if (node.type === TEXT) {
      const start: number = node.loc.start.offset
      const raw = code.slice(start, node.loc.end.offset)
      const text = node.content.replace(/[ \t\r\n]+/g, ' ').replace(/^ | $/g, '')

      if (!hasWords(text)) return

      const leading = raw.length - raw.trimStart().length
      onText?.(text)
      replace(start + leading, start + raw.trimEnd().length, `{{ ${quote(text)} }}`)

      return
    }

    if (node.type === INTERPOLATION) {
      const { start, end } = node.content.loc
      const exp = code.slice(start.offset, end.offset)

      if (hasLiteralBranch(exp)) replace(start.offset, end.offset, `${FN}(${exp})`)

      return
    }

    if (node.type === ELEMENT) {
      if (skippedTags.has(node.tag)) return

      // The parser drops the directive itself, so it has to be found in the source
      if (/^<[^>]*\sv-pre[\s>]/.test(node.loc.source)) return

      for (const prop of node.props) {
        if (prop.type === ATTRIBUTE && attributes.has(prop.name) && prop.value) {
          const text = prop.value.content.replace(/\s+/g, ' ').trim()
          if (!hasWords(text)) continue

          onText?.(text)
          replace(prop.loc.start.offset, prop.loc.end.offset, `:${prop.name}="${quote(text)}"`)
        } else if (
          prop.type === DIRECTIVE &&
          prop.name === 'bind' &&
          prop.exp &&
          prop.arg?.isStatic &&
          attributes.has(prop.arg.content)
        ) {
          const { start, end } = prop.exp.loc
          const exp = code.slice(start.offset, end.offset)

          // The same-name shorthand has an expression without a source of its own
          if (start.offset <= prop.arg.loc.start.offset) continue
          if (!exp.trim() || start.offset < prop.arg.loc.end.offset) continue
          if (dataAttributes.has(prop.arg.content) && !hasLiteralBranch(exp)) continue

          replace(start.offset, end.offset, `${FN}(${exp})`)
        }
      }
    }

    node.children?.forEach(visit)
  }

  template.ast.children.forEach(visit)

  if (!changed) return

  s.appendLeft(scriptSetup.loc.start.offset, `\nimport { t as ${FN} } from '@/i18n';`)

  return { code: s.toString(), map: s.generateMap({ source: filename, hires: true }) }
}

const isComponent = (id: string) => id.endsWith('.vue') && !id.includes('/node_modules/')

/**
 * Makes the templates translatable without having to mark each text by hand: text is looked up by its English
 * wording in src/i18n, and what has no translation is shown in English.
 */
export function i18n(): Plugin {
  return {
    name: 'i18n-templates',
    enforce: 'pre',
    transform(code, id) {
      if (isComponent(id)) return transformI18n(code, id)
    },
    handleHotUpdate(ctx) {
      if (!isComponent(ctx.file)) return

      // The Vue plugin compares and caches what it reads here, so it has to see the transformed source too
      const read = ctx.read
      ctx.read = async () => {
        const code = await read()

        return transformI18n(code, ctx.file)?.code ?? code
      }
    },
  }
}
