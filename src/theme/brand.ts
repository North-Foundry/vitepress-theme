import type { Component, InjectionKey } from 'vue';

/**
 * The product's logo, given to `createTheme`; without one the menu shows the title of the site, and
 * with `false` nothing.
 */
export const brandKey: InjectionKey<Component | false | undefined> = Symbol('brand');
