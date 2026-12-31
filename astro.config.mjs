import { defineConfig } from 'astro/config';

// 見本は https://chiero.jp/works/dev/ranch/ に置く。自分のドメインの直下に置く時は base を消す。
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://chiero.jp',
  base: process.env.SITE_BASE ?? '/works/dev/ranch',
  trailingSlash: 'always',
  build: { assets: 'assets', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
