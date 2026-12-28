# Project instructions

- Draw everything with the components of `@north-foundry/web-ui`, used as they are. When one is
  missing, leave the feature out and describe the component in `todo/`; never build it here. The search
  is the one exception: `DocsSearch` puts web-ui's field together with a list of its own, as Sandpost does.
- Write no CSS of our own and no colours: only web-ui's tokens, through Tailwind classes that place
  components on the page.
- Never write a font size, neither by hand nor with Tailwind's own `text-sm` or `text-lg`: text in the
  pages gets it from `Typeset`, anything else from a step of web-ui's scale, such as `text-control`. The rules are in
  `docs/typography.md` of `@north-foundry/web-ui`.
- The product chooses the theme, in the configuration. Readers do not.
- Do not import from VitePress's default theme.
- Write all sources in TypeScript, with the real extension in relative imports: Node.js runs
  `src/config` directly.
- Write everything in English, with complete names and a `/** */` comment on every function.
- Keep accessibility first: keyboard, focus, names, contrast and reduced motion.
- Keep `docs/`, which documents the theme, true to what it does.
- Every version has its notes in `release-notes/v<version>.md`, for the people who use the theme; the tag
  publishes nothing without them.

Run `yarn check-types`, `yarn test` and `yarn build` before finishing.
