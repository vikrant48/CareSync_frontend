import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LEGAL_LAST_UPDATED } from './legal-info';

/**
 * Shared frame for the public legal pages (Privacy Policy, Terms of Use, Contact): one h1, an optional
 * "Last updated" line, the page's own sections (projected, styled here so each page stays plain HTML) and links
 * between the three pages.
 */
@Component({
  selector: 'app-legal-page',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-[calc(100dvh-3.5rem)] bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <article class="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14" aria-labelledby="legal-title">
        <header class="border-b border-gray-200 pb-6 dark:border-gray-800">
          <p class="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">Nadiva</p>
          <h1 id="legal-title" class="mt-2 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">{{ heading() }}</h1>
          @if (dated()) {
            <p class="mt-3 text-sm text-gray-600 dark:text-gray-400">Last updated: {{ lastUpdated }}</p>
          }
        </header>

        <div class="mt-6 text-base leading-relaxed text-gray-700 dark:text-gray-300
                    [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-900 sm:[&_h2]:text-2xl dark:[&_h2]:text-white
                    [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-gray-900 dark:[&_h3]:text-gray-100
                    [&_p]:mt-3 [&_p:first-child]:mt-0
                    [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
                    [&_strong]:font-semibold [&_strong]:text-gray-900 dark:[&_strong]:text-gray-100
                    [&_a]:font-medium [&_a]:text-emerald-700 [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-emerald-800
                    dark:[&_a]:text-emerald-400 dark:[&_a:hover]:text-emerald-300">
          <ng-content />
        </div>

        <nav aria-label="Legal pages" class="mt-12 border-t border-gray-200 pt-6 dark:border-gray-800">
          <ul class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            @for (link of links; track link.path) {
              <li>
                <a [routerLink]="link.path" routerLinkActive="font-semibold text-gray-900 dark:text-white"
                   ariaCurrentWhenActive="page"
                   class="text-gray-700 hover:text-emerald-700 dark:text-gray-300 dark:hover:text-emerald-400">{{ link.label }}</a>
              </li>
            }
          </ul>
        </nav>
      </article>
    </div>
  `,
})
export class LegalPageComponent {
  /** The page's h1 */
  heading = input.required<string>();
  /** Show "Last updated" under the heading (the policies); the Contact page leaves it out */
  dated = input(true);

  readonly lastUpdated = LEGAL_LAST_UPDATED;
  readonly links = [
    { path: '/privacy', label: 'Privacy Policy' },
    { path: '/terms', label: 'Terms of Use' },
    { path: '/cookies', label: 'Cookie Policy' },
    { path: '/contact', label: 'Contact' },
    { path: '/help', label: 'Help centre' },
    { path: '/docs', label: 'Technical overview' },
    { path: '/home', label: 'Home' },
  ];
}
