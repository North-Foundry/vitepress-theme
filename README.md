# @north-foundry/vitepress-theme

[![npm version](https://img.shields.io/npm/v/@north-foundry/vitepress-theme)](https://www.npmjs.com/package/@north-foundry/vitepress-theme)
[![CI status](https://github.com/North-Foundry/vitepress-theme/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/North-Foundry/vitepress-theme/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/npm/l/@north-foundry/vitepress-theme)](https://github.com/North-Foundry/vitepress-theme/blob/main/LICENSE)

A [VitePress](https://vitepress.dev) theme drawn entirely with the components of [web-ui](https://github.com/North-Foundry/web-ui). VitePress keeps reading the Markdown, routing and building static files; nothing of its default theme is left.

- The menu on the left comes from the folders of the pages.
- The outline on the right follows the section being read.
- Every language has the same menu, and shows the original where a translation is missing.
- Each product chooses one of web-ui's themes for its site.
- Front matter is checked: a mistake stops the build.

What waits for a component web-ui does not have is in [`todo`](https://github.com/North-Foundry/vitepress-theme/tree/main/todo).

## Use

```bash
yarn add -D @north-foundry/vitepress-theme @north-foundry/web-ui vitepress@2.0.0-alpha.20 vue
```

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

```ts
// .vitepress/theme/index.ts
import { createTheme } from '@north-foundry/vitepress-theme';
import SandpostLogo from './SandpostLogo.vue';

export default createTheme({ brand: SandpostLogo });
```

The pages in [`docs`](https://github.com/North-Foundry/vitepress-theme/tree/main/docs) explain the rest, and are themselves a site made with the theme.

A site that sets `transformHtml` or `transformPageData` replaces the theme's own: the first writes the product's theme on the page, the second keeps untranslated copies out of search engines.

## Structure

| Folder | Content |
| --- | --- |
| `src/config` | What VitePress's configuration uses: Markdown, the look of the product, translations |
| `src/navigation` | The menu, from the front matter of the pages |
| `src/theme` | The layout and its components |
| `docs` | The documentation, and the site to try the theme on |
| `todo` | The components missing from web-ui |
| `release-notes` | What changed in each version, one file each |

## Development

```bash
yarn install
yarn dev
yarn check-types
yarn test
yarn build
```

## Release

1. Raise `version` in `package.json` and write `release-notes/v<version>.md`: what changed for the people who use the theme, in plain English.
2. Commit both and push a tag such as `v0.1.0`.

The tag does the rest. Without the notes, or with a tag that is not the package's version, it stops at once. Otherwise it runs every check, publishes the package to npm and creates the GitHub release with those notes. A version cannot be published twice.
