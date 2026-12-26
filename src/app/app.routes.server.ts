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
  { path: 'cookies', renderMode: RenderMode.Prerender },
  { path: 'contact', renderMode: RenderMode.Prerender },
  { path: 'for-patients', renderMode: RenderMode.Prerender },
  { path: 'for-doctors', renderMode: RenderMode.Prerender },
  { path: 'help', renderMode: RenderMode.Prerender },
  {
    path: 'help/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => (await import('./features/content/help-guides')).HELP_GUIDES.map((g) => ({ slug: g.slug })),
  },
  { path: 'blog', renderMode: RenderMode.Prerender },
  {
    path: 'blog/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => (await import('./features/content/blog-posts')).BLOG_POSTS.map((p) => ({ slug: p.slug })),
  },
  { path: '**', renderMode: RenderMode.Client },
];
