import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteFooterComponent } from '../../shared/site-footer.component';
import { BLOG_POSTS } from './blog-posts';
import { formatDate, readingMinutes } from './content-kit';

/** /blog: every post, newest first */
@Component({
  selector: 'app-blog-index',
  standalone: true,
  imports: [RouterLink, SiteFooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-[calc(100dvh-3.5rem)] bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <header class="border-b border-gray-200 dark:border-gray-800">
        <div class="container mx-auto px-4 sm:px-6 py-10 sm:py-14 max-w-5xl">
          <p class="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">Nadiva blog</p>
          <h1 class="mt-2 text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">Clear answers about online care</h1>
          <p class="mt-3 max-w-2xl text-gray-600 dark:text-gray-400">
            Plain-words guides to lab reports, online consultations, emergencies and health data, and notes on how Nadiva is built.
            Health posts are general information, not medical advice.
          </p>
        </div>
      </header>

      <main class="container mx-auto px-4 sm:px-6 py-10 max-w-5xl">
        <ul class="grid gap-5 md:grid-cols-2">
          @for (post of posts; track post.slug; let first = $first) {
            <li [class]="first ? 'md:col-span-2' : ''">
              <a [routerLink]="['/blog', post.slug]"
                class="group flex h-full flex-col rounded-2xl border border-gray-200 dark:border-gray-800 p-6 hover:border-emerald-500 hover:shadow-sm transition motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600">
                <span class="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">{{ post.tag }}</span>
                <span class="mt-2 font-bold text-gray-900 dark:text-white group-hover:text-emerald-800 dark:group-hover:text-emerald-300"
                  [class.text-2xl]="first" [class.text-xl]="!first">{{ post.title }}</span>
                <span class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{{ post.summary }}</span>
                <span class="mt-auto pt-4 text-xs text-gray-500 dark:text-gray-400">
                  <time [attr.datetime]="post.published">{{ date(post.published) }}</time> · {{ minutes(post.body) }} min read
                </span>
              </a>
            </li>
          }
        </ul>
      </main>
      <app-site-footer />
    </div>
  `,
})
export class BlogIndexComponent {
  readonly posts = BLOG_POSTS;
  readonly date = formatDate;
  readonly minutes = readingMinutes;

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) window.scrollTo({ top: 0 });
  }
}
