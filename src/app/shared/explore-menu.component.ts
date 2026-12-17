import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

interface ExploreLink {
  icon: string;
  title: string;
  body: string;
  /** Route to open; with a fragment it is a section of that page */
  path: string;
  fragment?: string;
}

/** Room left above a section for the fixed 3.5rem header */
export const HEADER_SCROLL_OFFSET = 72;

/**
 * "Explore" menu in the public header: a panel of links to the audience pages, help centre, blog, docs and the
 * home page sections (visit journey, trust, FAQ). Closes on Escape, outside click and navigation.
 */
@Component({
  selector: 'app-explore-menu',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button #trigger type="button" (click)="toggle()"
      [attr.aria-expanded]="open()" aria-controls="explore-panel" aria-haspopup="true"
      class="h-[34px] min-h-[34px] py-0 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 rounded-lg text-xs font-semibold text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] aria-expanded:bg-gray-100 dark:aria-expanded:bg-gray-800"
      title="Explore Nadiva">
      <i class="fa-solid fa-compass text-sm sm:hidden" aria-hidden="true"></i>
      <span class="sr-only sm:not-sr-only">Explore</span>
      <i class="hidden sm:inline fa-solid fa-chevron-down text-[10px] transition-transform motion-reduce:transition-none"
        [class.rotate-180]="open()" aria-hidden="true"></i>
    </button>

    @if (open()) {
    <div id="explore-panel"
      class="fixed left-2 right-2 top-[3.75rem] md:absolute md:left-auto md:right-0 md:top-[calc(100%+0.5rem)] md:w-[46rem] max-h-[calc(100dvh-4.5rem)] overflow-y-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-2xl p-2 sm:p-3 grid md:grid-cols-[15rem_minmax(0,1fr)] gap-2 sm:gap-3 text-left">
      <!-- Intro panel -->
      <div class="rounded-xl p-5 sm:p-6 text-emerald-950 dark:text-white bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:via-emerald-900 dark:to-teal-900 border border-emerald-100 dark:border-transparent flex flex-col">
        <p class="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-200">Explore Nadiva</p>
        <p class="mt-2 text-lg font-bold leading-snug">See how it works before you sign up.</p>
        <p class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-emerald-50/85">Each link opens a part of Nadiva that is live today.</p>
        <a routerLink="/register" (click)="close()"
          class="mt-5 md:mt-auto inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-white hover:underline">
          Create a free account <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
        </a>
      </div>

      <!-- Link columns -->
      <div class="grid sm:grid-cols-2 gap-x-2 gap-y-1 py-1">
        @for (group of groups; track group.label) {
        <div>
          <p class="px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">{{ group.label }}</p>
          <ul>
            @for (link of group.links; track link.title) {
            <li>
              <a [routerLink]="link.path" [fragment]="link.fragment" (click)="follow(link)"
                class="flex gap-3 rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--primary)] transition-colors motion-reduce:transition-none">
                <span aria-hidden="true" class="grid place-items-center w-9 h-9 shrink-0 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                  <i [class]="link.icon + ' text-sm'"></i>
                </span>
                <span class="min-w-0">
                  <span class="block text-sm font-semibold text-gray-900 dark:text-white">{{ link.title }}</span>
                  <span class="mt-0.5 block text-xs leading-relaxed text-gray-600 dark:text-gray-400">{{ link.body }}</span>
                </span>
              </a>
            </li>
            }
          </ul>
        </div>
        }
      </div>
    </div>
    }
  `,
  host: { class: 'relative inline-flex' },
})
export class ExploreMenuComponent {
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  readonly open = signal(false);
  /** Section to scroll to once a link has opened its page */
  private pendingFragment: string | null = null;

  readonly groups: { label: string; links: ExploreLink[] }[] = [
    {
      label: 'For patients',
      links: [
        { icon: 'fa-solid fa-user', title: 'Nadiva for patients', body: 'Find a doctor, video visits, records and lab tests.', path: '/for-patients' },
        { icon: 'fa-solid fa-route', title: 'How a visit works', body: 'From finding a doctor to follow-up, in 7 steps.', path: '/home', fragment: 'journey-title' },
        { icon: 'fa-solid fa-life-ring', title: 'Help centre', body: 'Step-by-step guides: booking, refunds, video calls.', path: '/help' },
        { icon: 'fa-solid fa-newspaper', title: 'Blog', body: 'Lab reports, online visits and emergencies, explained.', path: '/blog' },
      ],
    },
    {
      label: 'Doctors and trust',
      links: [
        { icon: 'fa-solid fa-user-doctor', title: 'Nadiva for doctors', body: 'Pre-visit brief, AI scribe, co-pilot and e-signing.', path: '/for-doctors' },
        { icon: 'fa-solid fa-shield-halved', title: 'Why trust Nadiva', body: 'Verified doctors, access checks, encryption.', path: '/home', fragment: 'trust-title' },
        { icon: 'fa-solid fa-circle-question', title: 'Questions people ask', body: 'Fees, refunds, privacy and more.', path: '/home', fragment: 'faq-title' },
        { icon: 'fa-solid fa-book-open', title: 'How it is built', body: 'Architecture, AI and security in detail.', path: '/docs' },
      ],
    },
  ];

  constructor() {
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => {
        this.open.set(false);
        if (this.pendingFragment) this.scrollWhenRendered(this.pendingFragment);
        this.pendingFragment = null;
      });
  }

  toggle(): void {
    this.open.update((v) => !v);
  }

  close(): void {
    this.open.set(false);
  }

  /** Sections scroll here, not through the router: it would jump without an offset for the fixed header */
  follow(link: ExploreLink): void {
    this.close();
    if (!link.fragment) return;
    const here = this.router.url.split(/[?#]/)[0];
    const samePage = here === link.path || (link.path === '/home' && (here === '/' || here === ''));
    if (samePage) this.scrollTo(link.fragment);
    else this.pendingFragment = link.fragment;
  }

  /** The page is lazy-loaded, so wait (up to about 2 s) for the section to appear */
  private scrollWhenRendered(id: string, framesLeft = 120): void {
    if (this.scrollTo(id) || framesLeft <= 0) return;
    requestAnimationFrame(() => this.scrollWhenRendered(id, framesLeft - 1));
  }

  private scrollTo(id: string): boolean {
    const target = document.getElementById(id);
    if (!target) return false;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = target.getBoundingClientRect().top + window.scrollY - HEADER_SCROLL_OFFSET;
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    return true;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.open()) return;
    this.close();
    this.trigger().nativeElement.focus();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) this.close();
  }
}
