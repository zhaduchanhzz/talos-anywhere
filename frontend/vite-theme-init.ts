// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { build, type Plugin } from 'vite'

const srcDir = fileURLToPath(new URL('./src', import.meta.url))

const themeCss = readFileSync(`${srcDir}/theme.css`, 'utf8')

function themeColour(token: string) {
  const value = themeCss.match(new RegExp(`--talos-${token}: (#[0-9a-f]{6});`))?.[1]

  if (!value) throw new Error(`theme-init: --talos-${token} is not a hex colour in src/theme.css`)

  return value
}

const scales = { light: 'cream', dark: 'ink', dim: 'dusk' } as const

// Only what the pre-paint script needs, not the whole theme.
const define = {
  __THEME_COLORS__: JSON.stringify(
    Object.fromEntries(
      (['light', 'dark', 'dim'] as const).map((theme) => [
        theme,
        {
          page: themeColour(`${scales[theme]}-0`),
          chrome: themeColour(`${scales[theme]}-1`),
        },
      ]),
    ),
  ),
}

/**
 * Inlines src/theme-init.ts as a classic script in <head>, so the theme is set
 * before first paint. Also defines `__THEME_COLORS__`.
 */
export function themeInit(): Plugin {
  return {
    name: 'theme-init',
    config: () => ({ define }),
    async transformIndexHtml() {
      const result = await build({
        configFile: false,
        logLevel: 'silent',
        define,
        resolve: { alias: { '@': srcDir } },
        build: {
          write: false,
          copyPublicDir: false,
          rolldownOptions: {
            input: `${srcDir}/theme-init.ts`,
            output: { format: 'iife' },
          },
        },
      })

      const [output] = Array.isArray(result) ? result : [result]

      if (!('output' in output)) throw new Error('theme-init: unexpected build result')

      return [
        {
          tag: 'script',
          attrs: { nonce: '{{.Nonce}}' },
          children: output.output[0].code,
          injectTo: 'head',
        },
      ]
    },
  }
}
