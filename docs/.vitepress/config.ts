import { documentationTheme, english, italian, type ThemeConfig } from '@north-foundry/vitepress-theme/config';
import { sandpostTheme } from '@north-foundry/web-ui/themes';
import { defineConfig } from 'vitepress';

export default defineConfig<ThemeConfig>({
  extends: documentationTheme({ theme: sandpostTheme, scheme: 'light' }),
  title: 'VitePress theme',
  description: "A VitePress theme drawn entirely with North Foundry's web-ui components.",
  themeConfig: {
    links: [{ title: 'web-ui on GitHub', link: 'https://github.com/North-Foundry/web-ui' }],
  },
  locales: {
    root: { label: 'English', lang: 'en', themeConfig: { messages: english } },
    it: { label: 'Italiano', lang: 'it', themeConfig: { messages: italian } },
  },
});
