// Runs before the app starts. Kept in a file (not inline in index.html) so the Content-Security-Policy can block
// every inline script.

// Apply the saved theme before the first paint, so the page doesn't flash the wrong colours
(function () {
  try {
    var t = localStorage.getItem('theme') || 'light';
    if (t === 'system') {
      t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    var isDark = t !== 'light';
    var d = document.documentElement;
    if (isDark) {
      d.classList.add('dark', 'theme-dark');
      d.classList.remove('light', 'theme-light');
    } else {
      d.classList.add('light', 'theme-light');
      d.classList.remove('dark', 'theme-dark');
    }
  } catch (e) { }
})();

// On the home page, start loading the hero image now instead of after the app's code has loaded (it is the largest
// thing on the first screen, so this is what PageSpeed's "LCP" waits for). Only here, so other pages don't download
// it. Keep srcset/sizes the same as the <img> in landing.component.html, or the browser fetches the image twice.
(function () {
  try {
    var path = location.pathname.replace(/\/+$/, '');
    if (path !== '' && path !== '/home') return;
    // A logged-in visitor is sent to their dashboard and never sees the hero (same test as guestGuard /
    // AuthService.hasValidSession)
    if (localStorage.getItem('accessToken') && localStorage.getItem('role')) return;
    var link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = '/assets/hero-video-call.webp';
    link.setAttribute('imagesrcset', '/assets/hero-video-call-640.webp 640w, /assets/hero-video-call.webp 840w');
    link.setAttribute('imagesizes', '(min-width: 640px) 420px, 360px');
    link.setAttribute('fetchpriority', 'high');
    document.head.appendChild(link);
  } catch (e) { }
})();

// Visitor counts (Vercel Web Analytics): cookie-free page views, on the live site only, and only after the visitor
// accepts on the cookie banner (CookieConsentService stores the choice under caresync_cookie_consent and calls
// window.nadivaAnalytics() when it changes). Only the public pages are counted, and without the query string, so no
// portal address (record ids) or link token (password reset) ever leaves the browser. The script is served from
// this site (/_vercel/...), which the CSP's 'self' already allows.
(function () {
  try {
    if (location.hostname !== 'nadiva.vercel.app') return;
    var PUBLIC = ['', '/home', '/docs', '/privacy', '/terms', '/cookies', '/contact', '/login', '/register',
      '/for-patients', '/for-doctors', '/help', '/blog'];
    // Every help guide and blog post is public too (one path segment after the prefix, nothing else)
    var PUBLIC_PREFIX = /^\/(help|blog)\/[a-z0-9-]+$/;
    var allowed = function () {
      try {
        var choice = JSON.parse(localStorage.getItem('caresync_cookie_consent') || 'null');
        return !!(choice && choice.analytics === true);
      } catch (e) { return false; }
    };
    var started = false;
    window.nadivaAnalytics = function () {
      if (started || !allowed()) return;
      started = true;
      window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
      window.va('beforeSend', function (event) {
        if (!allowed()) return null; // consent withdrawn after the script loaded
        var url = new URL(event.url);
        var path = url.pathname.replace(/\/+$/, '');
        if (PUBLIC.indexOf(path) === -1 && !PUBLIC_PREFIX.test(path)) return null;
        event.url = url.origin + (path || '/');
        return event;
      });
      var script = document.createElement('script');
      script.defer = true;
      script.src = '/_vercel/insights/script.js';
      document.head.appendChild(script);
    };
    window.nadivaAnalytics();
  } catch (e) { }
})();

// SockJS (live chat) expects Node's "global"
if (typeof global === 'undefined') {
  window.global = window;
}
