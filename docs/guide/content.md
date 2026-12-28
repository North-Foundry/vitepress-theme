---
title: Writing content
order: 2
---

# Writing content

Pages use the syntax of VitePress, and web-ui draws the result.

## Sections

A heading of the second level starts a section, with a line above it. Headings of the third level divide
a section and are much smaller.

## Callouts

::: info
Something worth knowing.
:::

::: tip A title of **your own**
What follows the name of the container is its title.
:::

::: warning
Something to be careful about.
:::

::: danger
Something that cannot be undone.
:::

> [!NOTE]
> The alerts of GitHub work too.

## Details

::: details Why is this closed?
Most readers can skip it.
:::

## Code

Name the tabs of a group in square brackets.

::: code-group

```bash [Yarn]
yarn add vitepress
```

```bash [npm]
npm install vitepress
```

:::

### Highlighted code

```ts
/**
 * Greets someone.
 */
function greet(name: string): string {
  return `Hello ${name}, ${40 + 2} times`;
}
```

## Text

A paragraph with `code`, a [link](./pages.md) and a key, <Kbd>Esc</Kbd>.

1. First
2. Second
   - With a detail

> A quotation.

---

The end.
