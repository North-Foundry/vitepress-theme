---
title: Installation
section:
  title: Guide
  order: 1
---

# Installation

```bash
yarn add -D @north-foundry/vitepress-theme @north-foundry/web-ui vitepress@2.0.0-alpha.20 vue
```

## Configuration

Extend the configuration of the theme and choose the look of the product.

```ts
// .vitepress/config.ts
import { documentationTheme } from '@north-foundry/vitepress-theme/config';
import { sandpostTheme } from '@north-foundry/web-ui/themes';
import { defineConfig } from 'vitepress';

export default defineConfig({
  extends: documentationTheme({ theme: sandpostTheme }),
  title: 'Sandpost',
});
```

## Theme

Export the theme, with the logo of the product if it has one.

```ts
// .vitepress/theme/index.ts
import { createTheme } from '@north-foundry/vitepress-theme';

export default createTheme();
```

## Search

Every site has a search in the bar over the page, with nothing to set up. <kbd>⌘</kbd><kbd>K</kbd>, <kbd>Ctrl</kbd><kbd>K</kbd> or <kbd>/</kbd> reach it. Each language has its own index, which the browser downloads at the first search: no text leaves the reader's computer. Put `search: false` in the front matter of a page to leave it out.

## Links beside the pages

`links` puts links of the site at the foot of the menu. With `smallScreens` a link is only in the menu of a phone, for one that a bar of the site already shows on a wider screen: `start` puts it at the top, in place of the title, and `end` at the foot.

```ts
themeConfig: {
  links: [
    { title: 'Support', link: 'https://example.com/support' },
    { title: 'Docs', link: '/docs/', smallScreens: 'start' },
    { title: 'GitHub', link: 'https://github.com/example', smallScreens: 'end' },
  ],
},
```

## Something around the page

As in VitePress's own theme, a site extends the layout through its slots, which the theme leaves empty. `layout-top` stands across the window, over the menu and the page. `layout-bottom` ends the page, beside the menu, for a footer.

```ts
import { createTheme } from '@north-foundry/vitepress-theme';
import { h } from 'vue';
import SiteNavbar from './SiteNavbar.vue';

const documentation = createTheme({ brand: false });

export default {
  ...documentation,
  Layout: () => h(documentation.Layout!, null, { 'layout-top': () => h(SiteNavbar) }),
};
```

`brand: false` leaves the logo out of the menu, for a bar that has it already. If the bar stays in view while the page scrolls, give its height to the theme, which starts the menu and the outline below it. Both the page and a menu without a logo scroll under the bar, so it can let them show through:

```css
@media (min-width: 48rem) {
  :root {
    --layout-top-height: 4rem;
  }
}
```
