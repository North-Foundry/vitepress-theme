/**
 * How a site is indexed. The index is written in Node.js and read in the browser, and both have to
 * agree. The text is kept in it, so that a result can show the words found.
 */
export const searchFields = {
  fields: ['title', 'titles', 'text'],
  storeFields: ['title', 'titles', 'text'],
};

/**
 * A section of a page, as the index keeps it.
 */
export interface IndexedSection {
  /**
   * The address, with the anchor of the heading.
   */
  id: string;
  title: string;
  /**
   * The titles above it, that of the page first.
   */
  titles: string[];
  text: string;
}
