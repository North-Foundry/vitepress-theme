# @north-foundry/vitepress-theme

A [VitePress](https://vitepress.dev) theme drawn entirely with the components of [web-ui](https://github.com/North-Foundry/web-ui). VitePress keeps reading the Markdown, routing and building static files; nothing of its default theme is left.

- The menu on the left comes from the folders of the pages.
- The outline on the right follows the section being read.
- Every language has the same menu, and shows the original where a translation is missing.
- Each product chooses one of web-ui's themes for its site.
- Front matter is checked: a mistake stops the build.

What waits for a component web-ui does not have, search included, is in [`todo`](./todo/README.md).

## Use

The package is not published: it is used from its sources, beside the project.

```ts
// .vitepress/config.ts
import { documentationTheme } from '@north-foundry/vitepress-theme/config';
import { sandpostTheme } from '@north-foundry/web-ui/themes';
import { defineConfig } from 'vitepress';

export default defineConfig({
  extends: documentationTheme({ theme: sandpostTheme, scheme: 'light' }),
  title: 'Sandpost',
});
```

```ts
// .vitepress/theme/index.ts
import { createTheme } from '@north-foundry/vitepress-theme';
import SandpostLogo from './SandpostLogo.vue';

export default createTheme({ brand: SandpostLogo });
```

The pages in [`docs`](./docs) explain the rest, and are themselves a site made with the theme.

A site that sets `transformHtml` or `transformPageData` replaces the theme's own: the first writes the product's theme on the page, the second keeps untranslated copies out of search engines.

## Structure

| Folder | Content |
| --- | --- |
| `src/config` | What VitePress's configuration uses: Markdown, the look of the product, translations |
| `src/navigation` | The menu, from the front matter of the pages |
| `src/theme` | The layout and its components |
| `docs` | The documentation, and the site to try the theme on |
| `todo` | The components missing from web-ui |

## Development

```bash
yarn install
yarn dev
yarn check-types
yarn test
yarn build
```
