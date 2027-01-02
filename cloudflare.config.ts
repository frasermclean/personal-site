import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { bindings, defineConfig } from 'cf/config';

const envFile = new URL('.env', import.meta.url);

export default defineConfig(({ mode }) => {
  // The adapter gives the values below priority over `.env`, so local overrides have to be applied here.
  // Limited to development mode so that a local `.env` can never end up in a production deployment.
  const localEnv = mode === 'development' && existsSync(envFile) ? parseEnv(readFileSync(envFile, 'utf8')) : {};
  const text = (name: string, value: string) => bindings.text(localEnv[name] ?? value);

  return {
    worker: {
      name: 'personal-site',
      entrypoint: '@astrojs/cloudflare/entrypoints/server',
      compatibilityDate: '2026-05-01',
      compatibilityFlags: ['nodejs_compat', 'global_fetch_strictly_public'],
      workersDev: true,
      domains: ['frasermclean.com', 'www.frasermclean.com'],
      observability: { enabled: true },
      assets: {
        htmlHandling: 'drop-trailing-slash',
        notFoundHandling: 'none'
      },
      env: {
        ANALYTICS_DOMAIN: text('ANALYTICS_DOMAIN', 'frasermclean.com'),
        ANALYTICS_BASE_URL: text('ANALYTICS_BASE_URL', 'https://analytics.frasermclean.com'),
        ANALYTICS_WEBSITE_ID: text('ANALYTICS_WEBSITE_ID', 'a366d3c3-624c-4f34-9071-7d155090ac6a'),
        TURNSTILE_SITE_KEY: text('TURNSTILE_SITE_KEY', '0x4AAAAAAAhX2PdPqj0Cojk1'),
        GITHUB_CLIENT_ID: text('GITHUB_CLIENT_ID', 'f93d1abe0a16cca1040d'),
        CONTACT_EMAIL: bindings.secret(),
        RESEND_API_KEY: bindings.secret(),
        TURNSTILE_SECRET_KEY: bindings.secret(),
        GITHUB_CLIENT_SECRET: bindings.secret(),
        OWNER_GITHUB_ID: bindings.secret(),
        ASSETS: bindings.assets(),
        DB: bindings.d1({ name: 'personal-site', id: '66c9ef15-467e-4c24-aa29-23fb1ff921f1' }),
        SESSION: bindings.kv({ id: 'a839b04fba2a4abc81addab7cc996649' })
      }
    }
  };
});
