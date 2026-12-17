import { ChangeDetectionStrategy, Component, DestroyRef, PLATFORM_ID, computed, effect, inject } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { SITE_URL } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../shared/site-footer.component';
import { BLOG_POSTS, BlogPost, findBlogPost } from './blog-posts';
import { PROSE_CLASSES, RouterLinksDirective, formatDate, readingMinutes, renderMarkdown } from './content-kit';

const JSON_LD_ID = 'blog-post-jsonld';

/** /blog/:slug: one post, rendered from Markdown at build time, with BlogPosting structured data for search engines */
@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [RouterLink, RouterLinksDirective, SiteFooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-[calc(100dvh-3.5rem)] bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <div class="container mx-auto px-4 sm:px-6 py-8 sm:py-12 max-w-3xl">
        @if (post(); as p) {
          <nav aria-label="Breadcrumb" class="text-sm text-gray-600 dark:text-gray-400">
            <a routerLink="/blog" class="inline-flex items-center gap-2 hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline underline-offset-2">
              <i class="fa-solid fa-arrow-left text-xs" aria-hidden="true"></i> Blog
            </a>
          </nav>

          <article class="mt-4" aria-labelledby="post-title">
            <header class="border-b border-gray-200 dark:border-gray-800 pb-6">
              <p class="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">{{ p.tag }}</p>
              <h1 id="post-title" class="mt-2 text-3xl sm:text-4xl font-bold leading-tight text-gray-900 dark:text-white">{{ p.title }}</h1>
              <p class="mt-3 text-lg text-gray-600 dark:text-gray-400">{{ p.summary }}</p>
              <p class="mt-4 text-sm text-gray-500 dark:text-gray-400">
                By {{ p.author }} · <time [attr.datetime]="p.published">{{ date(p.published) }}</time> · {{ minutes() }} min read
                @if (p.updated !== p.published) {
                  · Updated <time [attr.datetime]="p.updated">{{ date(p.updated) }}</time>
                }
              </p>
            </header>

            @if (p.medical) {
              <p role="note" class="mt-6 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 p-4 text-sm text-gray-700 dark:text-gray-300">
                <strong class="text-gray-900 dark:text-white">General information, not medical advice.</strong>
                It cannot replace a doctor who knows your situation. In an emergency, call 112.
              </p>
            }

            <div appRouterLinks class="mt-6" [class]="prose" [innerHTML]="html()"></div>
          </article>

          <aside aria-labelledby="more-title" class="mt-14 border-t border-gray-200 dark:border-gray-800 pt-8">
            <h2 id="more-title" class="text-xl font-bold text-gray-900 dark:text-white">More from the blog</h2>
            <ul class="mt-4 grid gap-3 sm:grid-cols-2">
              @for (other of more(); track other.slug) {
                <li>
                  <a [routerLink]="['/blog', other.slug]"
                    class="block h-full rounded-xl border border-gray-200 dark:border-gray-800 p-4 hover:border-emerald-500 transition-colors motion-reduce:transition-none">
                    <span class="block text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">{{ other.tag }}</span>
                    <span class="mt-1 block font-semibold text-gray-900 dark:text-white">{{ other.title }}</span>
                  </a>
                </li>
              }
            </ul>
          </aside>
        } @else {
          <div class="text-center py-16">
            <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Post not found</h1>
            <p class="mt-3 text-gray-600 dark:text-gray-400">This post may have moved. Every post is listed on the blog.</p>
            <a routerLink="/blog" class="mt-6 inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold">Go to the blog</a>
          </div>
        }
      </div>
      <app-site-footer />
    </div>
  `,
})
export class BlogPostComponent {
  private readonly document = inject(DOCUMENT);
  private readonly slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('slug'))));

  readonly prose = PROSE_CLASSES;
  readonly date = formatDate;
  readonly post = computed(() => findBlogPost(this.slug()));
  readonly html = computed(() => renderMarkdown(this.post()?.body ?? ''));
  readonly minutes = computed(() => readingMinutes(this.post()?.body ?? ''));
  readonly more = computed(() => BLOG_POSTS.filter((p) => p.slug !== this.post()?.slug).slice(0, 4));

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    effect(() => {
      const post = this.post();
      this.setStructuredData(post);
      if (browser) window.scrollTo({ top: 0 });
    });
    inject(DestroyRef).onDestroy(() => this.document.getElementById(JSON_LD_ID)?.remove());
  }

  /** Article details for search engines; a data block, not a script, so the CSP does not apply */
  private setStructuredData(post: BlogPost | undefined): void {
    this.document.getElementById(JSON_LD_ID)?.remove();
    if (!post) return;
    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.id = JSON_LD_ID;
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.summary,
      datePublished: post.published,
      dateModified: post.updated,
      author: { '@type': 'Person', name: post.author },
      publisher: { '@type': 'Organization', name: 'Nadiva', logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png` } },
      mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
      image: `${SITE_URL}/og-image.png`,
    });
    this.document.head.appendChild(script);
  }
}
