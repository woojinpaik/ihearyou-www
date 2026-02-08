import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://www.ihearyou.live',
  adapter: cloudflare(),
  integrations: [tailwind(), sitemap()],
});
