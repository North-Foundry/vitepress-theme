# Navigation menu

**Missing:** the horizontal menu whose entries open a panel, known in shadcn-vue as `NavigationMenu`.

`Menubar` is close, but it holds the commands of an application: its entries are not links, and its panels are lists.

## What it has to do

- Mix plain links and entries that open a panel.
- Hold free content in a panel, such as columns of links with a description.
- Open with the pointer, the keyboard and touch, and close with Escape or on the choice of a link.
- Mark the entry of the current page.
- Have a form for small screens, or fold into the drawer of the sidebar.

## In the theme

There is no menu at the top. The links of the site, `links` in `themeConfig`, stand at the foot of the sidebar.
