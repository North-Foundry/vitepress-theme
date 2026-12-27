declare module 'virtual:vitepress-theme/product';
declare module '*.css';

/** The search index of each language, which VitePress writes. */
declare module '@localSearchIndex' {
  const indexes: Record<string, (() => Promise<{ default: string }>) | undefined>;
  export default indexes;
}
