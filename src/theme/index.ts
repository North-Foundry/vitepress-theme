/**
 * The part of the theme that runs in the pages.
 *
 * @packageDocumentation
 */
/// <reference path="./virtual.d.ts" />
import './style.css';
import 'virtual:vitepress-theme/product';

import { Badge } from '@north-foundry/web-ui/badge';
import { Kbd } from '@north-foundry/web-ui/kbd';
import { Separator } from '@north-foundry/web-ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@north-foundry/web-ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@north-foundry/web-ui/tabs';
import { Typeset } from '@north-foundry/web-ui/typeset';
import { provideSSRWidth } from '@vueuse/core';
import type { Theme } from 'vitepress';
import type { Component } from 'vue';

import { brandKey } from './brand.ts';
import DocsCallout from './components/DocsCallout.vue';
import DocsDetails from './components/DocsDetails.vue';
import DocsLayout from './components/DocsLayout.vue';

/**
 * What a product adds to the theme.
 */
export interface ThemeOptions {
  /**
   * The logo at the top of the menu, in place of the title of the site; `false` leaves both out.
   */
  brand?: Component | false;
  /**
   * More components for the Markdown pages, by the name of their tag.
   */
  components?: Record<string, Component>;
}

/**
 * The components every page can use: those Markdown renders to, and small ones to write by hand.
 */
const markdownComponents: Record<string, Component> = {
  Badge,
  DocsCallout,
  DocsDetails,
  Kbd,
  Separator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Typeset,
};

/** The width of the window that the pages are written for, wide enough to have the menu beside them. */
const RENDERED_WIDTH = 1280;

/**
 * Makes the VitePress theme of a product, to export from `.vitepress/theme/index.ts`.
 */
export function createTheme({ brand, components = {} }: ThemeOptions = {}): Theme {
  return {
    Layout: DocsLayout,
    enhanceApp({ app }) {
      app.provide(brandKey, brand);
      // Until it is mounted a page takes this width, so a phone starts from the same HTML.
      provideSSRWidth(RENDERED_WIDTH, app);
      for (const [name, component] of Object.entries({ ...markdownComponents, ...components })) {
        app.component(name, component);
      }
    },
  };
}
