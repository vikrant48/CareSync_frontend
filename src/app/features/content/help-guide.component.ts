import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, effect, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { SiteFooterComponent } from '../../shared/site-footer.component';
import { PROSE_CLASSES, RouterLinksDirective, formatDate, renderMarkdown } from './content-kit';
import { HELP_CATEGORIES, HELP_GUIDES, findHelpGuide } from './help-guides';

/** /help/:slug: one guide, rendered from Markdown at build time, with the other guides of its category */
@Component({
  selector: 'app-help-guide',
  standalone: true,
  imports: [RouterLink, RouterLinksDirective, SiteFooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-[calc(100dvh-3.5rem)] bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <div class="container mx-auto px-4 sm:px-6 py-8 sm:py-12 max-w-5xl">
        @if (guide(); as g) {
          <nav aria-label="Breadcrumb" class="text-sm text-gray-600 dark:text-gray-400">
            <ol class="flex flex-wrap items-center gap-1.5">
              <li><a routerLink="/help" class="hover:text-emerald-700 dark:hover:text-emerald-400 underline-offset-2 hover:underline">Help centre</a></li>
              <li aria-hidden="true"><i class="fa-solid fa-chevron-right text-[10px]"></i></li>
              <li>{{ categoryLabel() }}</li>
            </ol>
          </nav>

          <div class="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <article aria-labelledby="guide-title">
              <header class="border-b border-gray-200 dark:border-gray-800 pb-6">
                <h1 id="guide-title" class="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">{{ g.title }}</h1>
                <p class="mt-3 text-lg text-gray-600 dark:text-gray-400">{{ g.summary }}</p>
                <p class="mt-3 text-sm text-gray-500 dark:text-gray-400">Updated {{ updated() }}</p>
              </header>
              <div appRouterLinks class="mt-6" [class]="prose" [innerHTML]="html()"></div>

              <div class="mt-10 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 p-5 text-sm text-gray-700 dark:text-gray-300">
                Something here does not match what you see, or you are still stuck?
                <a routerLink="/contact" class="font-semibold text-emerald-700 dark:text-emerald-400 underline underline-offset-2">Tell us</a>.
              </div>
            </article>

            <aside aria-labelledby="related-title" class="lg:sticky lg:top-20 self-start">
              <h2 id="related-title" class="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">More in {{ categoryLabel() }}</h2>
              <ul class="mt-3 space-y-1">
                @for (other of related(); track other.slug) {
                  <li>
                    <a [routerLink]="['/help', other.slug]"
                      class="block rounded-lg px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-emerald-700 dark:hover:text-emerald-400">{{ other.title }}</a>
                  </li>
                }
              </ul>
              <a routerLink="/help" class="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
                <i class="fa-solid fa-arrow-left text-xs" aria-hidden="true"></i> All guides
              </a>
            </aside>
          </div>
        } @else {
          <div class="max-w-xl mx-auto text-center py-16">
            <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Guide not found</h1>
            <p class="mt-3 text-gray-600 dark:text-gray-400">This guide may have moved. Every guide is listed in the help centre.</p>
            <a routerLink="/help" class="mt-6 inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold">Go to the help centre</a>
          </div>
        }
      </div>
      <app-site-footer />
    </div>
  `,
})
export class HelpGuideComponent {
  private readonly slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('slug'))));

  readonly prose = PROSE_CLASSES;
  readonly guide = computed(() => findHelpGuide(this.slug()));
  readonly html = computed(() => renderMarkdown(this.guide()?.body ?? ''));
  readonly updated = computed(() => formatDate(this.guide()?.updated ?? '2026-01-01'));
  readonly categoryLabel = computed(() => HELP_CATEGORIES.find((c) => c.id === this.guide()?.category)?.label ?? '');
  readonly related = computed(() =>
    HELP_GUIDES.filter((g) => g.category === this.guide()?.category && g.slug !== this.guide()?.slug));

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    // Opening another guide keeps this component, so start each one at the top
    effect(() => {
      this.slug();
      if (browser) window.scrollTo({ top: 0 });
    });
  }
}
