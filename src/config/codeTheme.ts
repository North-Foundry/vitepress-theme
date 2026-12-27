import type { ThemeRegistrationRaw } from 'shiki';

/**
 * Colours code with the tokens of web-ui, so it follows the product's theme like everything else.
 */
export const codeTheme: ThemeRegistrationRaw = {
  name: 'web-ui',
  type: 'dark',
  colors: {
    'editor.background': 'var(--code-background)',
    'editor.foreground': 'var(--code-foreground)',
  },
  settings: [
    { settings: { background: 'var(--code-background)', foreground: 'var(--code-foreground)' } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: 'var(--code-comment)' } },
    { scope: ['punctuation', 'keyword.operator'], settings: { foreground: 'var(--code-punctuation)' } },
    { scope: ['keyword', 'storage', 'entity.name.tag'], settings: { foreground: 'var(--code-keyword)' } },
    { scope: ['string', 'punctuation.definition.string'], settings: { foreground: 'var(--code-string)' } },
    { scope: ['constant', 'support.constant'], settings: { foreground: 'var(--code-constant)' } },
    { scope: ['entity.name', 'support.function'], settings: { foreground: 'var(--code-function)' } },
    { scope: ['variable.parameter', 'entity.other.attribute-name'], settings: { foreground: 'var(--code-parameter)' } },
  ],
};
