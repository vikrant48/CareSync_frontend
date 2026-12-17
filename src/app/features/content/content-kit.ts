import { Directive, HostListener, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Marked } from 'marked';

/** A help guide or blog post: Markdown body plus what the list pages, search and link previews need */
export interface ContentEntry {
  slug: string;
  title: string;
  /** One or two sentences: the list card text and the page's meta description */
  summary: string;
  /** Date the content last really changed, YYYY-MM-DD */
  updated: string;
  body: string;
}

const markdown = new Marked({ gfm: true });

/** Markdown to HTML, synchronously, so the pre-rendered page already contains the text */
export function renderMarkdown(source: string): string {
  return markdown.parse(source.trim(), { async: false }) as string;
}

/** "2026-12-18" as "18 December 2026" (fixed format, so server and browser print the same) */
export function formatDate(iso: string): string {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
    'November', 'December'];
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

/** Rough reading time at 200 words a minute */
export function readingMinutes(source: string): number {
  return Math.max(1, Math.round(source.split(/\s+/).filter(Boolean).length / 200));
}

/** Typography for rendered Markdown and for hand-written article pages */
export const PROSE_CLASSES = `text-base leading-relaxed text-gray-700 dark:text-gray-300
  [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-900 sm:[&_h2]:text-2xl dark:[&_h2]:text-white
  [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-gray-900 dark:[&_h3]:text-gray-100
  [&_p]:mt-3 [&>*:first-child]:mt-0
  [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
  [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
  [&_li>p]:mt-1
  [&_strong]:font-semibold [&_strong]:text-gray-900 dark:[&_strong]:text-gray-100
  [&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.9em] dark:[&_code]:bg-gray-800
  [&_blockquote]:mt-4 [&_blockquote]:rounded-xl [&_blockquote]:border [&_blockquote]:border-amber-200 [&_blockquote]:bg-amber-50 [&_blockquote]:p-4 [&_blockquote]:text-amber-950
  dark:[&_blockquote]:border-amber-900/60 dark:[&_blockquote]:bg-amber-950/30 dark:[&_blockquote]:text-amber-100
  [&_table]:mt-4 [&_table]:w-full [&_table]:text-sm [&_th]:border-b [&_th]:border-gray-200 [&_th]:py-2 [&_th]:pr-4 [&_th]:text-left
  [&_td]:border-b [&_td]:border-gray-100 [&_td]:py-2 [&_td]:pr-4 dark:[&_th]:border-gray-700 dark:[&_td]:border-gray-800
  [&_a]:font-medium [&_a]:text-emerald-700 [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-emerald-800
  dark:[&_a]:text-emerald-400 dark:[&_a:hover]:text-emerald-300`;

/**
 * Links inside rendered Markdown are plain anchors. This sends site-internal ones ("/help/...") through the
 * router, so they open without reloading the app; new-tab clicks and outside links behave as usual.
 */
@Directive({ selector: '[appRouterLinks]', standalone: true })
export class RouterLinksDirective {
  private router = inject(Router);

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as HTMLElement | null)?.closest('a');
    const href = anchor?.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//') || anchor!.target) return;
    event.preventDefault();
    this.router.navigateByUrl(href);
  }
}
