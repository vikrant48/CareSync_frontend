import { ChangeDetectionStrategy, Component, ElementRef, HostListener, PLATFORM_ID, computed, effect, inject, signal, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CookieConsentService } from '../core/services/cookie-consent.service';

/**
 * First-visit privacy banner (Accept all / Reject all / Cookie settings) and the settings dialog, which the
 * footer's "Cookie settings" link opens again later. Only the optional visitor counts depend on the choice.
 */
@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (showBanner()) {
      <section role="region" aria-labelledby="cookie-banner-title"
        class="fixed z-[105] inset-x-3 bottom-[calc(0.75rem+var(--safe-bottom))] sm:inset-x-auto sm:left-6 sm:bottom-6 sm:max-w-md
               rounded-3xl border border-gray-200 bg-white p-5 sm:p-6 text-gray-800 shadow-2xl
               dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
        <h2 id="cookie-banner-title" class="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">We care about your privacy</h2>
        <p class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
          Nadiva uses browser storage that the site needs to work, such as keeping you signed in. With your OK, it
          also counts visits to its public pages, with no cookies and no ads. Read our
          <a routerLink="/cookies" class="font-semibold text-emerald-700 hover:underline dark:text-emerald-400">Cookie policy</a>.
        </p>
        <div class="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" (click)="consent.acceptAll()"
            class="h-10 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600">
            Accept all
          </button>
          <button type="button" (click)="consent.rejectAll()"
            class="h-10 rounded-xl border border-gray-300 bg-white px-5 text-sm font-semibold text-emerald-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-emerald-400 dark:hover:bg-gray-800">
            Reject all
          </button>
          <button type="button" (click)="consent.openSettings()"
            class="h-10 px-2 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
            Cookie settings
          </button>
        </div>
      </section>
    }

    @if (isBrowser && consent.settingsOpen()) {
      <div class="fixed inset-0 z-[115] flex items-end sm:items-center justify-center p-3 sm:p-6">
        <div class="absolute inset-0 bg-black/50" (click)="consent.closeSettings()" aria-hidden="true"></div>
        <div #dialog role="dialog" aria-modal="true" aria-labelledby="cookie-settings-title" tabindex="-1"
          class="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl border border-gray-200 bg-white p-5 sm:p-6 text-gray-800 shadow-2xl outline-none
                 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
          <div class="flex items-start justify-between gap-3">
            <h2 id="cookie-settings-title" class="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Cookie settings</h2>
            <button type="button" (click)="consent.closeSettings()" aria-label="Close"
              class="-mr-1 -mt-1 h-9 w-9 shrink-0 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-800 dark:hover:text-white">
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>
          <p class="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Nadiva sets no advertising or tracking cookies. Choose what else may run. You can change this any time
            from "Cookie settings" at the bottom of every public page.
          </p>

          <ul class="mt-4 space-y-3">
            <li class="rounded-2xl border border-gray-200 p-4 dark:border-gray-800">
              <div class="flex items-center justify-between gap-3">
                <h3 class="text-sm font-bold text-gray-900 dark:text-white">Essential</h3>
                <span class="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">Always on</span>
              </div>
              <p class="mt-1.5 text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                Keeps you signed in, remembers settings such as light or dark theme, saves unfinished forms and
                this choice. Stored in your browser only; the site can't work without it.
              </p>
            </li>
            <li class="rounded-2xl border border-gray-200 p-4 dark:border-gray-800">
              <div class="flex items-center justify-between gap-3">
                <h3 id="cookie-analytics-label" class="text-sm font-bold text-gray-900 dark:text-white">Visitor counts</h3>
                <button type="button" role="switch" [attr.aria-checked]="analytics()" aria-labelledby="cookie-analytics-label"
                  (click)="analytics.set(!analytics())"
                  class="relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                  [class.bg-emerald-600]="analytics()" [class.bg-gray-300]="!analytics()" [class.dark:bg-gray-700]="!analytics()">
                  <span class="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
                    [class.translate-x-5]="analytics()"></span>
                </button>
              </div>
              <p class="mt-1.5 text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                Counts visits to public pages (home, help, blog, legal pages) with Vercel Web Analytics. No cookies,
                no ads, and only the page address is sent, never who you are. Pages inside your account are never counted.
              </p>
            </li>
          </ul>

          <div class="mt-5 flex flex-wrap items-center justify-end gap-2">
            <button type="button" (click)="consent.rejectAll()"
              class="h-10 rounded-xl border border-gray-300 px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800">
              Reject all
            </button>
            <button type="button" (click)="consent.save(analytics())"
              class="h-10 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700">
              Save choices
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class CookieBannerComponent {
  readonly consent = inject(CookieConsentService);
  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** The switch in the dialog, starting from the saved choice */
  readonly analytics = signal(false);
  readonly showBanner = computed(() => this.isBrowser && !this.consent.consent() && !this.consent.settingsOpen());

  private readonly dialog = viewChild<ElementRef<HTMLElement>>('dialog');

  constructor() {
    effect(() => {
      if (this.consent.settingsOpen()) {
        this.analytics.set(this.consent.consent()?.analytics ?? false);
      }
    });
    effect(() => this.dialog()?.nativeElement.focus());
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.consent.settingsOpen()) this.consent.closeSettings();
  }
}
