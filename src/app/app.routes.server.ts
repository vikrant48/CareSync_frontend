import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * The public pages are pre-rendered to plain HTML at build time, so search engines and AI tools read their text
 * without running the app (Vercel serves e.g. browser/home/index.html for /home). Everything else, the logged-in
 * portals included, stays rendered in the browser from index.csr.html.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'home', renderMode: RenderMode.Prerender },
  { path: 'docs', renderMode: RenderMode.Prerender },
  { path: 'privacy', renderMode: RenderMode.Prerender },
  { path: 'terms', renderMode: RenderMode.Prerender },
  { path: 'contact', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
