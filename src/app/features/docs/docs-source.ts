import { InjectionToken, makeStateKey } from '@angular/core';

/**
 * Reads public/docs/caresync.md from disk. Provided only in the server config: when /docs is pre-rendered at build
 * time there is no web server to fetch /docs/caresync.md from.
 */
export const DOCS_MARKDOWN_READER = new InjectionToken<() => string>('DOCS_MARKDOWN_READER');

/** The rendered docs HTML, handed from the pre-rendered page to the browser so it is not fetched and parsed again */
export const DOCS_HTML_KEY = makeStateKey<string>('docs-html');
