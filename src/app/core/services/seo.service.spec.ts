import { Component } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DEFAULT_DESCRIPTION, SITE_URL, SeoService, canonicalPath } from './seo.service';

describe('canonicalPath', () => {
  it('treats the site root as the home page', () => {
    expect(canonicalPath('/')).toBe('/home');
    expect(canonicalPath('')).toBe('/home');
  });

  it('drops the query, the #section and a trailing slash', () => {
    expect(canonicalPath('/home?ref=producthunt')).toBe('/home');
    expect(canonicalPath('/home#faq-title')).toBe('/home');
    expect(canonicalPath('/docs/')).toBe('/docs');
  });

  it('keeps other paths as they are', () => {
    expect(canonicalPath('/register')).toBe('/register');
    expect(canonicalPath('/patient/reports')).toBe('/patient/reports');
  });
});

@Component({ standalone: true, template: '' })
class BlankPageComponent {}

describe('SeoService', () => {
  let router: Router;
  let head: HTMLHeadElement;

  const robots = () => head.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null;
  const canonical = () => head.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null;
  const description = () => head.querySelector('meta[name="description"]')?.getAttribute('content') ?? null;
  const social = (attr: string, key: string) =>
    head.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content') ?? null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'home', title: 'Home · Nadiva', component: BlankPageComponent, data: { description: 'The home page' } },
          { path: 'login', component: BlankPageComponent },
          { path: '**', component: BlankPageComponent, data: { noindex: true } },
        ]),
      ],
    });
    head = TestBed.inject(DOCUMENT).head;
    router = TestBed.inject(Router);
    TestBed.inject(SeoService).init();
  });

  afterEach(() => {
    head
      .querySelectorAll('meta[name="robots"], meta[name="description"], link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"]')
      .forEach((el) => el.remove());
  });

  it('gives a real page its description and a canonical link, and no noindex', async () => {
    await router.navigateByUrl('/home?ref=producthunt');

    expect(description()).toBe('The home page');
    expect(canonical()).toBe(SITE_URL + '/home');
    expect(robots()).toBeNull();
  });

  it("gives link previews the page's own title, text and address", async () => {
    await router.navigateByUrl('/home?ref=producthunt');

    expect(social('property', 'og:title')).toBe('Home · Nadiva');
    expect(social('name', 'twitter:title')).toBe('Home · Nadiva');
    expect(social('property', 'og:description')).toBe('The home page');
    expect(social('name', 'twitter:description')).toBe('The home page');
    expect(social('property', 'og:url')).toBe(SITE_URL + '/home');
  });

  it('falls back to the site description on a page without its own', async () => {
    await router.navigateByUrl('/login');

    expect(description()).toBe(DEFAULT_DESCRIPTION);
    expect(canonical()).toBe(SITE_URL + '/login');
  });

  it('marks a wrong address noindex and gives it no canonical link', async () => {
    await router.navigateByUrl('/home');
    await router.navigateByUrl('/no-such-page');

    expect(robots()).toBe('noindex');
    expect(canonical()).toBeNull();
  });

  it('takes the noindex off again when the visitor moves on to a real page', async () => {
    await router.navigateByUrl('/no-such-page');
    await router.navigateByUrl('/home');

    expect(robots()).toBeNull();
    expect(canonical()).toBe(SITE_URL + '/home');
  });
});
