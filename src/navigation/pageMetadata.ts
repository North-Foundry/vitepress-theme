/**
 * What the menu knows about a page.
 */
export interface PageEntry {
  /**
   * The address without its leading slash and extension: `guides/personas`, `guides/` for the index
   * of a folder and nothing for the start page. A translation begins with its locale, as in `it/guides/`.
   */
  path: string;
  title: string;
  /**
   * The place among its neighbours; pages without one follow, by title.
   */
  order?: number;
  /**
   * The name and the place of the folder, declared by its index page.
   */
  section?: { title: string; order?: number };
}

/**
 * Turns the address VitePress gives a page into the path of its entry.
 */
export function pathFromUrl(url: string): string {
  return url.replace(/^\//, '').replace(/\.html$/, '');
}

/**
 * Turns the file of a page into the path of its entry.
 */
export function pathFromFile(file: string): string {
  return file.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1');
}

/**
 * Reads the front matter the menu depends on. It throws on a page without a title or with a value of
 * the wrong type, so a mistake stops the build instead of leaving a hole in the menu. A page with
 * `navigation: false` has no entry.
 */
export function readPageMetadata(path: string, frontmatter: Record<string, unknown>): PageEntry | undefined {
  const { title, order, section, navigation } = frontmatter;
  if (navigation === false) {
    return undefined;
  }

  const page = `/${path}`;
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error(`${page}: the front matter needs a \`title\``);
  }
  return {
    path,
    title,
    order: readOrder(page, 'order', order),
    section: readSection(page, section),
  };
}

/**
 * Reads an optional place, which has to be a number.
 */
function readOrder(page: string, field: string, value: unknown): number | undefined {
  if (value === undefined || (typeof value === 'number' && Number.isFinite(value))) {
    return value;
  }
  throw new Error(`${page}: \`${field}\` has to be a number`);
}

/**
 * Reads the optional name and place of the folder. Only an index page speaks for its folder.
 */
function readSection(page: string, value: unknown): PageEntry['section'] {
  if (value === undefined) {
    return undefined;
  }
  if (!page.endsWith('/')) {
    throw new Error(`${page}: only the index page of a folder can have a \`section\``);
  }
  const { title, order } = (value ?? {}) as Record<string, unknown>;
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error(`${page}: \`section\` needs a \`title\``);
  }
  return { title, order: readOrder(page, 'section.order', order) };
}
