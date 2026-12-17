import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteFooterComponent } from '../../shared/site-footer.component';
import { HELP_CATEGORIES, HELP_GUIDES, HelpGuide } from './help-guides';

/** /help: every guide by category, with a search box that filters them as you type */
@Component({
  selector: 'app-help-index',
  standalone: true,
  imports: [RouterLink, NgTemplateOutlet, SiteFooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-[calc(100dvh-3.5rem)] bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <header class="bg-gradient-to-b from-emerald-50 to-white dark:from-emerald-950/40 dark:to-gray-950 border-b border-gray-200 dark:border-gray-800">
        <div class="container mx-auto px-4 sm:px-6 py-10 sm:py-14 max-w-3xl text-center">
          <p class="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">Help centre</p>
          <h1 class="mt-2 text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">How can we help?</h1>
          <p class="mt-3 text-gray-600 dark:text-gray-400">Step-by-step guides for patients and doctors, written for the app as it works today.</p>
          <div class="relative mt-6 max-w-xl mx-auto">
            <label for="help-search" class="sr-only">Search the guides</label>
            <i class="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true"></i>
            <input id="help-search" type="search" autocomplete="off" [value]="query()"
              (input)="query.set($any($event.target).value)"
              placeholder="Search, e.g. refund, video call, verification"
              class="w-full h-12 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 pl-11 pr-4 text-base text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
        </div>
      </header>

      <main class="container mx-auto px-4 sm:px-6 py-10 max-w-5xl">
        @if (query().trim()) {
          <p class="text-sm text-gray-600 dark:text-gray-400" aria-live="polite">
            {{ results().length }} {{ results().length === 1 ? 'guide matches' : 'guides match' }} "{{ query().trim() }}"
          </p>
          <ul class="mt-4 grid gap-3 sm:grid-cols-2">
            @for (guide of results(); track guide.slug) {
              <li><ng-container *ngTemplateOutlet="card; context: { $implicit: guide }" /></li>
            }
          </ul>
          @if (!results().length) {
            <p class="mt-4 text-gray-700 dark:text-gray-300">
              No guide matches. Try a shorter word, or <a routerLink="/contact" class="font-semibold text-emerald-700 dark:text-emerald-400 underline">contact us</a>.
            </p>
          }
        } @else {
          @for (category of categories; track category.id) {
            <section class="mt-2 mb-10" [attr.aria-labelledby]="'help-' + category.id">
              <div class="flex items-center gap-3">
                <span aria-hidden="true" class="grid place-items-center w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                  <i [class]="category.icon + ' text-sm'"></i>
                </span>
                <div>
                  <h2 [id]="'help-' + category.id" class="text-xl font-bold text-gray-900 dark:text-white">{{ category.label }}</h2>
                  <p class="text-sm text-gray-600 dark:text-gray-400">{{ category.intro }}</p>
                </div>
              </div>
              <ul class="mt-4 grid gap-3 sm:grid-cols-2">
                @for (guide of byCategory(category.id); track guide.slug) {
                  <li><ng-container *ngTemplateOutlet="card; context: { $implicit: guide }" /></li>
                }
              </ul>
            </section>
          }
        }

        <aside class="mt-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 p-6 sm:flex sm:items-center sm:justify-between gap-6">
          <div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">Still need help?</h2>
            <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">Tell us what you tried and what happened. In an emergency, call 112 instead.</p>
          </div>
          <a routerLink="/contact" class="mt-4 sm:mt-0 inline-flex shrink-0 items-center gap-2 h-11 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold">
            Contact us <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
          </a>
        </aside>
      </main>
      <app-site-footer />
    </div>

    <ng-template #card let-guide>
      <a [routerLink]="['/help', guide.slug]"
        class="block h-full rounded-xl border border-gray-200 dark:border-gray-800 p-4 hover:border-emerald-500 hover:bg-emerald-50/40 dark:hover:bg-emerald-900/10 transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600">
        <span class="block font-semibold text-gray-900 dark:text-white">{{ guide.title }}</span>
        <span class="mt-1 block text-sm leading-relaxed text-gray-600 dark:text-gray-400">{{ guide.summary }}</span>
      </a>
    </ng-template>
  `,
})
export class HelpIndexComponent {
  readonly categories = HELP_CATEGORIES;
  readonly query = signal('');

  /** Every word of the query must appear somewhere in the guide (title first, then summary, keywords, body) */
  readonly results = computed<HelpGuide[]>(() => {
    const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return HELP_GUIDES
      .map((guide) => {
        const head = `${guide.title} ${guide.summary} ${guide.keywords}`.toLowerCase();
        const body = guide.body.toLowerCase();
        if (!words.every((w) => head.includes(w) || body.includes(w))) return null;
        const score = words.reduce((s, w) => s + (guide.title.toLowerCase().includes(w) ? 3 : head.includes(w) ? 2 : 1), 0);
        return { guide, score };
      })
      .filter((r): r is { guide: HelpGuide; score: number } => r !== null)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.guide);
  });

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) window.scrollTo({ top: 0 });
  }

  byCategory(id: string): HelpGuide[] {
    return HELP_GUIDES.filter((guide) => guide.category === id);
  }
}
