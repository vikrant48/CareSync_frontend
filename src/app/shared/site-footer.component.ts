import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CookieConsentService } from '../core/services/cookie-consent.service';

/** Footer of the public pages (home, audience pages, help centre, blog): every public page in one place */
@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
      <div class="container mx-auto px-4 sm:px-6 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <p class="font-display text-lg font-bold text-gray-900 dark:text-white">Nadiva</p>
          <p class="mt-2 max-w-sm text-sm text-gray-600 dark:text-gray-400">Appointments, consultations, lab tests and health records for patients and doctors.</p>
        </div>
        @for (column of columns; track column.label) {
          <nav [attr.aria-label]="column.label">
            <p class="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{{ column.label }}</p>
            <ul class="mt-3 space-y-2 text-sm">
              @for (link of column.links; track link.label) {
                <li>
                  <a [routerLink]="link.path"
                    class="text-gray-700 dark:text-gray-300 hover:text-emerald-700 dark:hover:text-emerald-400">{{ link.label }}</a>
                </li>
              }
            </ul>
          </nav>
        }
      </div>
      <div class="container mx-auto px-4 sm:px-6 pb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-gray-500 dark:text-gray-400">
        <p>© {{ year }} Nadiva. Not for emergencies: call 112.</p>
        <button type="button" (click)="consent.openSettings()" class="font-medium hover:text-emerald-700 dark:hover:text-emerald-400 underline underline-offset-2">
          Cookie settings
        </button>
      </div>
    </footer>
  `,
})
export class SiteFooterComponent {
  readonly consent = inject(CookieConsentService);
  readonly year = new Date().getFullYear();
  readonly columns: { label: string; links: { label: string; path: string }[] }[] = [
    {
      label: 'Product',
      links: [
        { label: 'For patients', path: '/for-patients' },
        { label: 'For doctors', path: '/for-doctors' },
        { label: 'Help centre', path: '/help' },
        { label: 'Blog', path: '/blog' },
      ],
    },
    {
      label: 'Account',
      links: [
        { label: 'Create account', path: '/register' },
        { label: 'Log in', path: '/login' },
        { label: 'Forgot password', path: '/reset-password' },
      ],
    },
    {
      label: 'About',
      links: [
        { label: 'Technical overview', path: '/docs' },
        { label: 'Privacy Policy', path: '/privacy' },
        { label: 'Terms of Use', path: '/terms' },
        { label: 'Cookie Policy', path: '/cookies' },
        { label: 'Contact', path: '/contact' },
      ],
    },
  ];
}
