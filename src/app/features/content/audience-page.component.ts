import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DemoLoginComponent } from '../../shared/demo-login.component';
import { SiteFooterComponent } from '../../shared/site-footer.component';

export interface AudienceFeature { icon: string; title: string; body: string; guide?: string }
export interface AudienceStep { title: string; body: string }
export interface AudienceFaq { q: string; a: string }

/** Everything one audience page (/for-patients, /for-doctors) says; the layout is shared */
export interface AudienceContent {
  eyebrow: string;
  heading: string;
  intro: string;
  signUpLabel: string;
  featuresTitle: string;
  features: AudienceFeature[];
  stepsTitle: string;
  steps: AudienceStep[];
  /** A short highlighted block: safety, fees, privacy */
  noteTitle: string;
  notePoints: string[];
  noteLink: { label: string; path: string };
  faqs: AudienceFaq[];
  ctaTitle: string;
  ctaBody: string;
  /** Help category to point to at the end */
  helpLabel: string;
}

@Component({
  selector: 'app-audience-page',
  standalone: true,
  imports: [RouterLink, DemoLoginComponent, SiteFooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let c = content();
    <div class="bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <!-- Hero -->
      <header class="bg-gradient-to-b from-emerald-50 to-white dark:from-emerald-950/40 dark:to-gray-950 border-b border-gray-200 dark:border-gray-800">
        <div class="container mx-auto px-4 sm:px-6 py-12 sm:py-16 max-w-4xl">
          <p class="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">{{ c.eyebrow }}</p>
          <h1 class="mt-3 text-3xl sm:text-5xl font-bold leading-tight text-gray-900 dark:text-white">{{ c.heading }}</h1>
          <p class="mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-300">{{ c.intro }}</p>
          <div class="mt-8 flex flex-wrap items-center gap-3">
            <a routerLink="/register"
              class="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold shadow-sm">
              {{ c.signUpLabel }} <i class="fa-solid fa-arrow-right text-sm" aria-hidden="true"></i>
            </a>
            <app-demo-login [inline]="true" />
          </div>
        </div>
      </header>

      <!-- Features -->
      <section class="container mx-auto px-4 sm:px-6 py-14 max-w-6xl" aria-labelledby="aud-features">
        <h2 id="aud-features" class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{{ c.featuresTitle }}</h2>
        <ul class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          @for (f of c.features; track f.title) {
            <li class="flex flex-col rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
              <span aria-hidden="true" class="grid place-items-center w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                <i [class]="f.icon"></i>
              </span>
              <h3 class="mt-4 text-lg font-semibold text-gray-900 dark:text-white">{{ f.title }}</h3>
              <p class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{{ f.body }}</p>
              @if (f.guide) {
                <a [routerLink]="['/help', f.guide]" class="mt-auto pt-4 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
                  How it works <span class="sr-only">: {{ f.title }}</span> <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
                </a>
              }
            </li>
          }
        </ul>
      </section>

      <!-- Steps -->
      <section class="bg-gray-50 dark:bg-gray-900/50 border-y border-gray-200 dark:border-gray-800" aria-labelledby="aud-steps">
        <div class="container mx-auto px-4 sm:px-6 py-14 max-w-6xl">
          <h2 id="aud-steps" class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{{ c.stepsTitle }}</h2>
          <ol class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            @for (s of c.steps; track s.title; let i = $index) {
              <li class="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6">
                <span class="grid place-items-center w-9 h-9 rounded-full bg-emerald-700 text-white text-sm font-bold" aria-hidden="true">{{ i + 1 }}</span>
                <h3 class="mt-4 font-semibold text-gray-900 dark:text-white">{{ s.title }}</h3>
                <p class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{{ s.body }}</p>
              </li>
            }
          </ol>
        </div>
      </section>

      <!-- Note -->
      <section class="container mx-auto px-4 sm:px-6 py-14 max-w-4xl" aria-labelledby="aud-note">
        <div class="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border border-emerald-100 dark:border-emerald-900 p-6 sm:p-8">
          <h2 id="aud-note" class="text-2xl font-bold text-emerald-950 dark:text-white">{{ c.noteTitle }}</h2>
          <ul class="mt-5 space-y-3">
            @for (point of c.notePoints; track point) {
              <li class="flex gap-3 text-gray-800 dark:text-emerald-50">
                <i class="fa-solid fa-circle-check mt-1 text-emerald-700 dark:text-emerald-300" aria-hidden="true"></i>
                <span>{{ point }}</span>
              </li>
            }
          </ul>
          <a [routerLink]="c.noteLink.path" class="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200 hover:underline">
            {{ c.noteLink.label }} <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
          </a>
        </div>
      </section>

      <!-- FAQ -->
      <section class="bg-gray-50 dark:bg-gray-900/50 border-y border-gray-200 dark:border-gray-800" aria-labelledby="aud-faq">
        <div class="container mx-auto px-4 sm:px-6 py-14 max-w-3xl">
          <h2 id="aud-faq" class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Questions people ask</h2>
          <div class="mt-6 divide-y divide-gray-200 dark:divide-gray-800 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            @for (f of c.faqs; track f.q) {
              <details class="group p-5">
                <summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-gray-900 dark:text-white">
                  {{ f.q }}
                  <i class="fa-solid fa-chevron-down text-xs text-gray-500 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true"></i>
                </summary>
                <p class="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{{ f.a }}</p>
              </details>
            }
          </div>
          <p class="mt-6 text-sm text-gray-600 dark:text-gray-400">
            More answers in the <a routerLink="/help" class="font-semibold text-emerald-700 dark:text-emerald-400 underline underline-offset-2">help centre</a>
            ({{ c.helpLabel }}).
          </p>
        </div>
      </section>

      <!-- CTA -->
      <section class="container mx-auto px-4 sm:px-6 py-14 max-w-4xl text-center" aria-labelledby="aud-cta">
        <h2 id="aud-cta" class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{{ c.ctaTitle }}</h2>
        <p class="mt-3 text-gray-600 dark:text-gray-400">{{ c.ctaBody }}</p>
        <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a routerLink="/register" class="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">
            {{ c.signUpLabel }} <i class="fa-solid fa-arrow-right text-sm" aria-hidden="true"></i>
          </a>
          <app-demo-login [inline]="true" />
        </div>
        <p class="mt-8 text-xs text-gray-500 dark:text-gray-400">Not for emergencies: call 112 (ambulance 108).</p>
      </section>

      <app-site-footer />
    </div>
  `,
})
export class AudiencePageComponent {
  content = input.required<AudienceContent>();

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) window.scrollTo({ top: 0 });
  }
}
