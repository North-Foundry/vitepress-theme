---
title: Pages and menu
order: 1
---

# Pages and menu

The menu follows the folders. A page says its own title and place:

```yaml
title: Pages and menu
order: 1
```

## Sections

A folder is a section of the menu. Its `index.md` gives the section a name and a place:

```yaml
title: Installation
section:
  title: Guide
  order: 1
```

Without them the section takes the name of the folder and goes last.

## A menu written by hand

A site whose folders do not say its order can write the menu in the configuration. It replaces the one made from the folders.

```ts
themeConfig: {
  menu: [{ title: 'Start', pages: [{ title: 'Introduction', link: '/docs/' }] }],
}
```

## Front matter

| Field | Meaning |
| --- | --- |
| `title` | The name of the page. Required: the build stops without it. |
| `order` | The place among its neighbours. Pages without one follow, by title. |
| `section` | The name and the place of the folder, in an `index.md`. |
| `navigation` | `false` leaves the page out of the menu. |
| `layout` | `page` removes the outline and the links to the neighbours. |
