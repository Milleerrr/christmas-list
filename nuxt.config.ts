// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui'
  ],

  ssr: false,

  devtools: {
    enabled: true
  },

  app: {
    head: {
      // Google profile pictures refuse requests that carry a Referer from another site.
      meta: [{ name: 'referrer', content: 'no-referrer' }]
    }
  },

  css: ['~/assets/css/main.css'],

  ui: {
    eslint: {
      rules: {
        'no-unknown-classes': 'error',
        'no-conflicting-classes': 'error',
        'no-palette-colors': 'error'
      }
    }
  },

  compatibilityDate: '2026-06-30',

  typescript: {
    // Paths are relative to `.nuxt/tsconfig.node.json`. Puts root scripts and
    // configs in a project so type-aware lint rules can check them.
    nodeTsConfig: {
      include: ['../drizzle.config.ts', '../vitest.config.ts', '../scripts/**/*.ts']
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      },
      typescript: {
        // Recommended type-checked rules, matching ai-pc-chatbot. Strict is a larger set.
        strict: false,
        tsconfigPath: './tsconfig.json'
      }
    }
  }
})
