import { ResolveFn, Routes } from '@angular/router';

/*
 * Routes for the audience pages, help centre and blog. A guide's or post's title and description come from its
 * content, through resolvers that load the content lazily (so it stays out of the main bundle). SeoService reads
 * the resolved `description` and `noindex` like any route data.
 */

const helpGuides = () => import('./help-guides');
const blogPosts = () => import('./blog-posts');

const helpTitle: ResolveFn<string> = (route) =>
  helpGuides().then((m) => {
    const guide = m.findHelpGuide(route.paramMap.get('slug'));
    return guide ? `${guide.title} · Nadiva Help` : 'Guide not found · Nadiva';
  });
const helpDescription: ResolveFn<string | undefined> = (route) =>
  helpGuides().then((m) => m.findHelpGuide(route.paramMap.get('slug'))?.summary);
const helpMissing: ResolveFn<boolean> = (route) =>
  helpGuides().then((m) => !m.findHelpGuide(route.paramMap.get('slug')));

const blogTitle: ResolveFn<string> = (route) =>
  blogPosts().then((m) => {
    const post = m.findBlogPost(route.paramMap.get('slug'));
    return post ? `${post.title} · Nadiva Blog` : 'Post not found · Nadiva';
  });
const blogDescription: ResolveFn<string | undefined> = (route) =>
  blogPosts().then((m) => m.findBlogPost(route.paramMap.get('slug'))?.summary);
const blogMissing: ResolveFn<boolean> = (route) =>
  blogPosts().then((m) => !m.findBlogPost(route.paramMap.get('slug')));

export const CONTENT_ROUTES: Routes = [
  {
    path: 'for-patients',
    title: 'Nadiva for patients · Online doctor visits and health records',
    data: { description: 'Find a verified doctor by describing your problem, book and pay online, consult by video, and keep prescriptions, lab reports and vitals in one place. Free to join.' },
    loadComponent: () => import('./for-patients.component').then((m) => m.ForPatientsComponent),
  },
  {
    path: 'for-doctors',
    title: 'Nadiva for doctors · Online consultations with an AI scribe',
    data: { description: 'Consult patients by video with a verified profile, AI pre-visit briefs, voice-to-SOAP notes, a co-pilot that cites every fact, e-signed records and an earnings view.' },
    loadComponent: () => import('./for-doctors.component').then((m) => m.ForDoctorsComponent),
  },
  {
    path: 'help',
    title: 'Help centre · Nadiva',
    data: { description: 'Step-by-step guides for Nadiva: booking and paying, video visits, refunds, lab reports, doctor verification, consultations, account security and your data.' },
    loadComponent: () => import('./help-index.component').then((m) => m.HelpIndexComponent),
  },
  {
    path: 'help/:slug',
    title: helpTitle,
    resolve: { description: helpDescription, noindex: helpMissing },
    loadComponent: () => import('./help-guide.component').then((m) => m.HelpGuideComponent),
  },
  {
    path: 'blog',
    title: 'Blog · Nadiva',
    data: { description: 'Plain-words articles on reading lab reports, online doctor visits, when to go to the emergency room, health data privacy and how Nadiva\'s AI works.' },
    loadComponent: () => import('./blog-index.component').then((m) => m.BlogIndexComponent),
  },
  {
    path: 'blog/:slug',
    title: blogTitle,
    resolve: { description: blogDescription, noindex: blogMissing },
    loadComponent: () => import('./blog-post.component').then((m) => m.BlogPostComponent),
  },
];
