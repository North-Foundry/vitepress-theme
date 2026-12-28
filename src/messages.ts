/**
 * The kinds of callout that a page can hold, named as VitePress names its containers.
 */
export type CalloutType = 'info' | 'tip' | 'warning' | 'danger';

/**
 * Every word the theme itself writes. The pages and the menu bring their own.
 */
export interface Messages {
  skipToContent: string;
  navigation: string;
  navigationDescription: string;
  toggleNavigation: string;
  closeNavigation: string;
  breadcrumb: string;
  outline: string;
  previousPage: string;
  nextPage: string;
  pageTurn: string;
  language: string;
  search: string;
  searchClear: string;
  searchClose: string;
  searchResults: string;
  searchLoading: string;
  searchEmpty: string;
  searchFailed: string;
  /**
   * How many results there are, read to screen readers, with `{count}` for the number.
   */
  searchCount: string;
  untranslatedTitle: string;
  untranslatedDescription: string;
  notFoundTitle: string;
  notFoundDescription: string;
  backToStart: string;
  details: string;
  callouts: Record<CalloutType, string>;
}

export const english: Messages = {
  skipToContent: 'Skip to content',
  navigation: 'Documentation',
  navigationDescription: 'The pages of this documentation.',
  toggleNavigation: 'Toggle navigation',
  closeNavigation: 'Close the menu',
  breadcrumb: 'Breadcrumb',
  outline: 'On this page',
  previousPage: 'Previous',
  nextPage: 'Next',
  pageTurn: 'Previous and next page',
  language: 'Language',
  search: 'Search',
  searchClear: 'Clear the search',
  searchClose: 'Close the search',
  searchResults: 'Pages found',
  searchLoading: 'Searching…',
  searchEmpty: 'Nothing found',
  searchFailed: 'The search is not available. Try again.',
  searchCount: 'Results: {count}',
  untranslatedTitle: 'Not translated yet',
  untranslatedDescription: 'This page is shown in its original language.',
  notFoundTitle: 'Page not found',
  notFoundDescription: 'The address is wrong, or the page has moved.',
  backToStart: 'Back to the start',
  details: 'Details',
  callouts: { info: 'Note', tip: 'Tip', warning: 'Warning', danger: 'Danger' },
};

export const italian: Messages = {
  skipToContent: 'Vai al contenuto',
  navigation: 'Documentazione',
  navigationDescription: 'Le pagine di questa documentazione.',
  toggleNavigation: 'Mostra o nascondi il menu',
  closeNavigation: 'Chiudi il menu',
  breadcrumb: 'Percorso',
  outline: 'In questa pagina',
  previousPage: 'Precedente',
  nextPage: 'Successiva',
  pageTurn: 'Pagina precedente e successiva',
  language: 'Lingua',
  search: 'Cerca',
  searchClear: 'Cancella la ricerca',
  searchClose: 'Chiudi la ricerca',
  searchResults: 'Pagine trovate',
  searchLoading: 'Ricerca in corso…',
  searchEmpty: 'Nessun risultato',
  searchFailed: 'La ricerca non è disponibile. Riprova.',
  searchCount: 'Risultati: {count}',
  untranslatedTitle: 'Non ancora tradotta',
  untranslatedDescription: 'Questa pagina è mostrata nella lingua originale.',
  notFoundTitle: 'Pagina non trovata',
  notFoundDescription: 'L’indirizzo è sbagliato, oppure la pagina è stata spostata.',
  backToStart: 'Torna all’inizio',
  details: 'Dettagli',
  callouts: { info: 'Nota', tip: 'Suggerimento', warning: 'Attenzione', danger: 'Pericolo' },
};
