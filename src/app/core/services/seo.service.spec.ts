import { canonicalPath } from './seo.service';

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
