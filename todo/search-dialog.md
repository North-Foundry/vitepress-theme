# Search dialog

**Missing:** the component that opens over the page with a search field and a list of results to go through with the keyboard, known in shadcn-vue as `Command`.

`Combobox` is close, but it is a field that picks a value: its results are not links to pages.

## What it has to do

- Open from a button and with Command or Control and K.
- Take results from outside while the reader types, grouped by page.
- Render each result as a link, with a title, the section it is in and an excerpt with the words found.
- Move through the results with the arrows, open one with Enter and close with Escape.
- Say how many results there are to screen readers, and have states for loading and for nothing found.
- Fill the screen on a phone.

## In the theme

There is no search. VitePress can already write an index for each language with `search: { provider: 'local' }`. That index reads the files on disk, so it leaves out the pages not translated yet: the theme has to add them.
