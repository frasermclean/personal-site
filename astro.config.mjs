import cloudflare from '@astrojs/cloudflare';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField, fontProviders } from 'astro/config';
import rehypeFigure from 'rehype-figure';
import { NOW_EDIT_PATH, SETTINGS_PATH, SITE_URL } from './src/constants.ts';
import { externalLinks, gitUpdatedDate, readingTime } from './src/lib/remark-plugins.ts';

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  output: 'server',
  trailingSlash: 'never',
  build: {
    assets: '_assets'
  },
  image: {
    layout: 'constrained',
    objectFit: 'cover',
    objectPosition: 'center',
    responsiveStyles: true
  },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Geist',
      cssVariable: '--font-geist',
      weights: ['100 800']
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono'
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Sora',
      cssVariable: '--font-sora',
      weights: ['100 800']
    }
  ],
  adapter: cloudflare({
    imageService: {
      build: 'compile',
      runtime: 'cloudflare-binding'
    }
  }),
  env: {
    schema: {
      ANALYTICS_WEBSITE_ID: envField.string({ context: 'client', access: 'public' }),
      ANALYTICS_BASE_URL: envField.string({ context: 'client', access: 'public' }),
      ANALYTICS_DOMAIN: envField.string({ context: 'client', access: 'public', optional: true }),
      CONTACT_EMAIL: envField.string({ context: 'server', access: 'secret' }),
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret' }),
      TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public' }),
      TURNSTILE_SECRET_KEY: envField.string({ context: 'server', access: 'secret' }),
      WORKERS_CI_BRANCH: envField.string({ context: 'client', access: 'public', optional: true }),
      GITHUB_CLIENT_ID: envField.string({ context: 'server', access: 'public' }),
      GITHUB_CLIENT_SECRET: envField.string({ context: 'server', access: 'secret' }),
      OWNER_GITHUB_ID: envField.string({ context: 'server', access: 'secret', optional: true })
    }
  },
  integrations: [
    mdx(),
    preact({ compat: true }),
    sitemap({
      filter: (page) => !page.includes(SETTINGS_PATH) && !page.includes(NOW_EDIT_PATH),
      customSitemaps: [`${SITE_URL}/sitemap-posts.xml`]
    })
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [readingTime, gitUpdatedDate, externalLinks],
      rehypePlugins: [rehypeFigure]
    }),
    shikiConfig: {
      themes: {
        light: 'light-plus',
        dark: 'dark-plus'
      }
    }
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['preact', 'preact/hooks', 'preact/compat', 'preact/compat/client', '@uiw/react-md-editor']
    },
    ssr: {
      optimizeDeps: {
        // Pre-bundle up front: a dependency discovered mid-request reloads the server and can break that render
        include: [
          '@astrojs/preact/server.js',
          'preact',
          'preact/hooks',
          'preact/compat',
          'preact/compat/client',
          'embla-carousel',
          'preact/devtools',
          'preact/jsx-dev-runtime',
          'resend',
          'tailwind-variants'
        ]
      }
    }
  }
});
