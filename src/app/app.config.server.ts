import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { provideServerRouting } from '@angular/ssr';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { DOCS_MARKDOWN_READER } from './features/docs/docs-source';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    provideServerRouting(serverRoutes),
    // Pre-rendering runs from the project folder (locally and on Vercel), where the docs source lives
    { provide: DOCS_MARKDOWN_READER, useValue: () => readFileSync(join(process.cwd(), 'public', 'docs', 'caresync.md'), 'utf8') },
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
