---
title: Languages
order: 3
---

# Languages

The pages outside the folders of the languages are the originals. A translation has the same path in the folder of its language, such as `it/guide/pages.md`.

## Add a language

Declare it in `locales`, with the words of the theme:

```ts
locales: {
  root: { label: 'English', lang: 'en' },
  it: { label: 'Italiano', lang: 'it', themeConfig: { messages: italian } },
},
```

Then add two files to its folder, which generate the pages not translated yet.

::: code-group

```ts [it/[page].paths.ts]
import { untranslatedPages } from '@north-foundry/vitepress-theme/config';

export default untranslatedPages(import.meta.dirname);
```

```md [it/[page].md]
<!-- @content -->
```

:::

## Menu

The originals decide the order, so the menu is the same in every language. Translations only change its words.
