import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router, TitleStrategy } from '@angular/router';
import { filter } from 'rxjs';

/** The public address of the site. Change it here (and in index.html, robots.txt, sitemap.xml, llms.txt) if the site gets its own domain. */
export const SITE_URL = 'https://nadiva.vercel.app';

/** Used on any page whose route sets no `data.description`; the same text as index.html */
export const DEFAULT_DESCRIPTION =
  'Nadiva is a telehealth web app: find verified doctors, book and pay online, consult by video, and keep ' +
  'prescriptions and lab reports in one place, with AI that explains your lab report in plain words.';

/**
 * After every navigation, sets the page's meta description (from the deepest route's `data.description`) and a
 * canonical link to the page's own address, so "/" and "/home?x=1" count as "/home" in search results.
 * A route with `data.noindex` (the "not found" page) gets a robots noindex tag and no canonical link instead.
 * The canonical link is set only here, never in index.html: a different one in the raw HTML would contradict it.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private router = inject(Router);
  private meta = inject(Meta);
  private document = inject(DOCUMENT);
  private titleStrategy = inject(TitleStrategy);

  init(): void {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.update(event.urlAfterRedirects));
  }

  private update(url: string): void {
    const description = this.routeData('description') ?? DEFAULT_DESCRIPTION;
    this.meta.updateTag({ name: 'description', content: description });

    // Link previews (WhatsApp, LinkedIn, X) read these straight from the pre-rendered HTML, so each page gets its
    // own title, text and address instead of the home page's ones from index.html
    const title = this.titleStrategy.buildTitle(this.router.routerState.snapshot);
    if (title) {
      this.meta.updateTag({ property: 'og:title', content: title });
      this.meta.updateTag({ name: 'twitter:title', content: title });
    }
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: SITE_URL + canonicalPath(url) });

    if (this.routeData('noindex')) {
      // A wrong address still loads the app with status 200 (every path is sent to it), so Google would index the
      // "not found" page as a real page ("soft 404"). noindex tells it not to; a canonical would say the opposite.
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
      this.document.head.querySelector('link[rel="canonical"]')?.remove();
    } else {
      this.meta.removeTag('name="robots"');
      this.setCanonical(SITE_URL + canonicalPath(url));
    }
  }

  /** The value set by the deepest route that has it, so a child page can override its parent */
  private routeData(key: string): any {
    let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    let value: any;
    while (route) {
      value = route.data[key] ?? value;
      route = route.firstChild;
    }
    return value;
  }

  private setCanonical(href: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }
}

/** The path alone: no query or #section, no trailing slash, and "/" as "/home" */
export function canonicalPath(url: string): string {
  const path = url.split(/[?#]/)[0].replace(/\/+$/, '');
  return path === '' ? '/home' : path;
}
