import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  Input,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { BackendStatusService } from '../../core/services/backend-status.service';
import { AiEmergencyInfo } from '../../core/models/ai.models';
import {
  PUBLIC_ASSISTANT_LIMITS,
  PublicAssistantReply,
  PublicAssistantService,
  PublicAssistantTurn,
  reportFileProblem,
} from '../../core/services/public-assistant.service';
import { AiTextComponent } from '../../shared/ui/ai-text.component';
import { extractApiError } from '../../shared/utils/api-error.util';

type Mode = 'ask' | 'report';

export interface ChatItem {
  role: 'user' | 'assistant';
  text: string;
  emergency?: AiEmergencyInfo;
  /** A failed request: shown, but not sent back as history */
  failed?: boolean;
}

const UNAVAILABLE = 'The assistant is unavailable right now. Please try again in a little while.';

/**
 * Earlier exchanges to send with the next question: a question followed by a normal answer. Questions whose answer
 * failed or was an emergency notice are left out, so emergency details never reach the model.
 */
export function answeredExchanges(messages: ChatItem[]): PublicAssistantTurn[] {
  const turns: PublicAssistantTurn[] = [];
  for (let i = 0; i + 1 < messages.length; i++) {
    const asked = messages[i];
    const answered = messages[i + 1];
    if (asked.role !== 'user' || answered.role !== 'assistant') continue;
    i++;
    if (answered.failed || answered.emergency) continue;
    turns.push({ role: 'user', text: asked.text }, { role: 'assistant', text: answered.text });
  }
  return turns;
}

/**
 * "Ask Nadiva" on the public home page, for visitors who are not logged in. Answers questions about Nadiva
 * and explains one lab report in plain words. Nothing is kept: the conversation lives only in this page and the
 * uploaded file is read once by the server and not saved.
 */
@Component({
  selector: 'app-public-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule, AiTextComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Hidden while expanded: the window then covers the page like a dialog, with its own close button -->
    @if (!backendStatus.isConnecting() && !expanded()) {
    <button #fab type="button" (click)="toggle()"
      [attr.aria-expanded]="isOpen()" aria-controls="public-assistant-panel"
      [attr.aria-label]="isOpen() ? 'Close Ask Nadiva' : 'Ask Nadiva'"
      class="fixed right-4 md:right-6 md:bottom-6 z-[60] inline-flex items-center justify-center gap-2 h-12 w-12 sm:w-auto sm:pl-4 sm:pr-5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-[0_12px_28px_-10px_rgba(5,150,105,0.6)] focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 transition-colors motion-reduce:transition-none"
      [ngClass]="stickyBarVisible ? 'bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))]' : 'bottom-4'">
      <i class="fa-solid" [class.fa-comments]="!isOpen()" [class.fa-xmark]="isOpen()" aria-hidden="true"></i>
      <!-- Phones: icon only, so the button covers less of the page -->
      <span class="max-sm:sr-only">{{ isOpen() ? 'Close' : 'Ask Nadiva' }}</span>
    </button>
    }

    <!-- Hidden (not closed) while the app shows its reconnecting card: the conversation is kept and comes back -->
    @if (isOpen() && !backendStatus.isConnecting()) {
    <!-- Expanded: a dimmed backdrop below the site header with the panel centred in it. Compact: the wrapper has
         no box of its own (display: contents), so the panel keeps its fixed corner position. -->
    <div (mousedown)="pressedOnBackdrop = $event.target === $event.currentTarget" (click)="onBackdropClick($event)"
      [ngClass]="expanded()
        ? 'fixed inset-x-0 bottom-0 top-14 z-[70] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/60 backdrop-blur-sm'
        : 'contents'">
    <section #panel id="public-assistant-panel" role="dialog" [attr.aria-modal]="expanded()" aria-labelledby="public-assistant-title"
      (keydown)="keepFocusInside($event)"
      class="flex flex-col overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-2xl"
      [ngClass]="expanded()
        ? 'relative w-full max-w-4xl h-full max-h-[860px] md:h-[min(88dvh,calc(100dvh-6.5rem))]'
        : 'fixed inset-x-2 top-16 bottom-2 md:inset-auto md:bottom-24 md:right-6 md:w-[400px] md:h-[min(600px,calc(100dvh-10.5rem))] z-[70]'">

      <header class="flex items-start justify-between gap-3 px-4 pt-4 pb-3 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h2 id="public-assistant-title" class="text-base font-bold text-gray-900 dark:text-white">Ask Nadiva</h2>
          <p class="text-xs text-gray-500 dark:text-gray-400">Questions about Nadiva, or a lab report in plain words</p>
        </div>
        <div class="flex shrink-0 items-center gap-1">
          <!-- On phones the panel already fills the screen, so expanding is offered from tablet width up -->
          <button #expandButton type="button" (click)="toggleExpanded()" [attr.aria-pressed]="expanded()"
            [attr.aria-label]="expanded() ? 'Make the assistant smaller' : 'Expand the assistant'"
            [attr.title]="expanded() ? 'Make smaller' : 'Expand'"
            class="hidden md:inline-flex w-9 h-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
            <i class="fa-solid" [ngClass]="expanded() ? 'fa-compress' : 'fa-expand'" aria-hidden="true"></i>
          </button>
          <button type="button" (click)="close()" aria-label="Close the assistant"
            class="w-9 h-9 inline-flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
      </header>

      <div role="group" aria-label="What do you need?" class="grid grid-cols-2 gap-1 p-1 mx-4 mt-3 rounded-xl bg-gray-100 dark:bg-gray-900 text-sm font-semibold">
        <button type="button" [attr.aria-pressed]="mode() === 'ask'" (click)="mode.set('ask')"
          class="h-9 rounded-lg transition-colors motion-reduce:transition-none"
          [ngClass]="mode() === 'ask' ? 'bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-400 shadow-sm' : 'text-gray-600 dark:text-gray-400'">
          Ask a question
        </button>
        <button type="button" [attr.aria-pressed]="mode() === 'report'" (click)="mode.set('report')"
          class="h-9 rounded-lg transition-colors motion-reduce:transition-none"
          [ngClass]="mode() === 'report' ? 'bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-400 shadow-sm' : 'text-gray-600 dark:text-gray-400'">
          Explain a report
        </button>
      </div>

      @if (mode() === 'ask') {
      <div #messageList class="flex-1 overflow-y-auto px-4 py-3 space-y-3" aria-live="polite">
        @if (messages().length === 0) {
        <p class="text-sm text-gray-600 dark:text-gray-400">Hi! I can tell you how Nadiva works: booking, payments, video visits, records and privacy. Try one of these:</p>
        <div class="flex flex-wrap gap-2">
          @for (q of starters; track q) {
          <button type="button" (click)="send(q)" [disabled]="busy()"
            class="text-left text-xs font-medium px-3 py-2 rounded-full border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 disabled:opacity-60">
            {{ q }}
          </button>
          }
        </div>
        }

        @for (m of messages(); track $index) {
          @if (m.role === 'user') {
          <div class="flex justify-end">
            <p class="max-w-[85%] rounded-2xl rounded-br-md bg-emerald-600 text-white px-3 py-2 text-sm whitespace-pre-wrap break-words">{{ m.text }}</p>
          </div>
          } @else {
          <div class="flex justify-start">
            <div class="max-w-[90%] rounded-2xl rounded-bl-md px-3 py-2 text-sm break-words"
              [ngClass]="m.failed ? 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300' : 'bg-gray-100 dark:bg-gray-900'">
              @if (m.emergency; as em) {
              <div role="alert" class="mb-2 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-3">
                <p class="font-bold text-red-800 dark:text-red-300 flex items-center gap-2">
                  <i class="fa-solid" [ngClass]="em.category === 'MENTAL_HEALTH' ? 'fa-hand-holding-heart' : 'fa-triangle-exclamation'" aria-hidden="true"></i>
                  {{ em.title || 'Get help now' }}
                </p>
                @if (em.message) {<p class="mt-1 text-xs text-red-900 dark:text-red-200">{{ em.message }}</p>}
                <div class="mt-2 flex flex-wrap gap-2">
                  @for (c of contactsOf(em); track c.number) {
                  <a [href]="'tel:' + c.number" class="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold">
                    <i class="fa-solid fa-phone" aria-hidden="true"></i>{{ c.label }}: {{ c.number }}
                  </a>
                  }
                </div>
              </div>
              }
              @if (m.failed) {
              <p>{{ m.text }}</p>
              } @else {
              <app-ai-text class="block [&_div]:text-sm" [text]="m.text"></app-ai-text>
              }
            </div>
          </div>
          }
        }

        @if (busy()) {
        <div class="flex justify-start">
          <span class="sr-only">The assistant is typing</span>
          <div class="rounded-2xl rounded-bl-md bg-gray-100 dark:bg-gray-900 px-4 py-3 flex gap-1" aria-hidden="true">
            <span class="w-2 h-2 rounded-full bg-gray-400 animate-bounce motion-reduce:animate-none"></span>
            <span class="w-2 h-2 rounded-full bg-gray-400 animate-bounce motion-reduce:animate-none [animation-delay:150ms]"></span>
            <span class="w-2 h-2 rounded-full bg-gray-400 animate-bounce motion-reduce:animate-none [animation-delay:300ms]"></span>
          </div>
        </div>
        }
      </div>

      <form class="px-4 pt-2 pb-3 border-t border-gray-200 dark:border-gray-800" (ngSubmit)="send(draft)">
        <div class="flex items-end gap-2">
          <label for="public-assistant-input" class="sr-only">Your question about Nadiva</label>
          <textarea #input id="public-assistant-input" name="question" rows="1" [(ngModel)]="draft"
            [attr.maxlength]="limits.maxMessageLength" (keydown.enter)="onEnter($event)"
            placeholder="Ask about Nadiva..."
            class="flex-1 resize-none max-h-28 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
          <button type="submit" [disabled]="busy() || !draft.trim()" aria-label="Send"
            class="shrink-0 w-10 h-10 inline-flex items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50">
            <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
          </button>
        </div>
        <div class="mt-1 flex justify-between text-[11px] text-gray-500 dark:text-gray-400">
          <span>{{ questionsLeft() !== null ? questionsLeft() + ' questions left this hour' : '' }}</span>
          <span>{{ draft.length }}/{{ limits.maxMessageLength }}</span>
        </div>
      </form>
      } @else {
      <div class="flex-1 overflow-y-auto px-4 py-3 space-y-3" aria-live="polite">
        <p class="text-sm text-gray-600 dark:text-gray-400">
          Upload one lab report (PDF, JPG or PNG, up to 5 MB) and get it explained in plain words.
          The file is read once to write the explanation and is not saved. You can cover your name and ID numbers first.
        </p>

        @if (!reportAnswer()) {
        <label for="public-assistant-file"
          class="relative flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center cursor-pointer transition-colors motion-reduce:transition-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-500 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:border-emerald-500"
          [ngClass]="dragging() ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : 'border-gray-300 dark:border-gray-700 hover:border-emerald-400'"
          (dragover)="onDragOver($event)" (dragleave)="dragging.set(false)" (drop)="onDrop($event)">
          <i class="fa-solid fa-file-medical text-2xl text-emerald-600" aria-hidden="true"></i>
          @if (file(); as f) {
          <span class="text-sm font-semibold text-gray-900 dark:text-white break-all">{{ f.name }}</span>
          <span class="text-xs text-gray-500">{{ (f.size / 1024 / 1024) | number: '1.1-1' }} MB · choose another</span>
          } @else {
          <span class="text-sm font-semibold text-gray-900 dark:text-white">Choose a file or drop it here</span>
          <span class="text-xs text-gray-500">PDF, JPG or PNG</span>
          }
          <input #fileInput id="public-assistant-file" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            class="sr-only" (change)="onFileChosen($event)">
        </label>

        @if (fileError()) {
        <p role="alert" class="text-sm text-red-700 dark:text-red-400">{{ fileError() }}</p>
        }

        <button type="button" (click)="explain()" [disabled]="!file() || reportBusy()"
          class="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50">
          @if (reportBusy()) {
          <i class="fa-solid fa-spinner fa-spin motion-reduce:animate-none" aria-hidden="true"></i> Reading your report...
          } @else {
          Explain my report
          }
        </button>
        } @else {
        <div class="rounded-2xl bg-gray-100 dark:bg-gray-900 px-3 py-3">
          <h3 #reportHeading tabindex="-1" class="text-sm font-bold text-gray-900 dark:text-white mb-2 focus:outline-none">Your report in plain words</h3>
          <app-ai-text class="block [&_div]:text-sm" [text]="reportAnswer()!.response"></app-ai-text>
        </div>
        @if (reportAnswer()!.note) {
        <p class="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
          <i class="fa-solid fa-circle-info mr-1" aria-hidden="true"></i>{{ reportAnswer()!.note }}
        </p>
        }
        <div class="flex flex-col gap-2">
          <button type="button" (click)="createAccount()"
            class="h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold">
            Keep your reports in one place: create a free account
          </button>
          <button type="button" (click)="resetReport()"
            class="h-10 rounded-xl border border-gray-300 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-200">
            Explain another report
          </button>
        </div>
        }
        @if (reportsLeft() !== null) {
        <p class="text-[11px] text-gray-500 dark:text-gray-400">{{ reportsLeft() }} report{{ reportsLeft() === 1 ? '' : 's' }} left this hour</p>
        }
      </div>
      }

      <p class="px-4 py-2 text-[11px] leading-snug text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/60 border-t border-gray-200 dark:border-gray-800">
        Not medical advice, and not for emergencies: call 112. Nothing you type or upload here is saved.
      </p>
    </section>
    </div>
    }
  `,
})
export class PublicAssistantComponent {
  /** The mobile sticky sign-up bar is showing: lift the button above it */
  @Input() stickyBarVisible = false;

  @ViewChild('fab') private fab?: ElementRef<HTMLButtonElement>;
  @ViewChild('input') private input?: ElementRef<HTMLTextAreaElement>;
  @ViewChild('messageList') private messageList?: ElementRef<HTMLElement>;
  @ViewChild('fileInput') private fileInput?: ElementRef<HTMLInputElement>;
  @ViewChild('reportHeading') private reportHeading?: ElementRef<HTMLElement>;
  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;
  @ViewChild('expandButton') private expandButton?: ElementRef<HTMLButtonElement>;
  /** The last press started on the dimmed backdrop (not inside the window, e.g. when selecting text) */
  pressedOnBackdrop = false;
  /** What had focus before the panel opened (e.g. the FAQ button), for when the floating button is hidden */
  private opener: HTMLElement | null = null;

  private assistant = inject(PublicAssistantService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  readonly backendStatus = inject(BackendStatusService);

  readonly limits = PUBLIC_ASSISTANT_LIMITS;
  readonly starters = [
    'How does booking work?',
    'What does it cost?',
    'How is my data protected?',
    'How do video visits work?',
    "I'm a doctor. How do I join?",
  ];

  readonly isOpen = signal(false);
  /** Large centred window instead of the corner panel (tablet width and up) */
  readonly expanded = signal(false);
  readonly mode = signal<Mode>('ask');
  readonly messages = signal<ChatItem[]>([]);
  readonly busy = signal(false);
  readonly questionsLeft = signal<number | null>(null);
  draft = '';

  readonly file = signal<File | null>(null);
  readonly fileError = signal<string | null>(null);
  readonly dragging = signal(false);
  readonly reportBusy = signal(false);
  readonly reportAnswer = signal<{ response: string; note?: string } | null>(null);
  readonly reportsLeft = signal<number | null>(null);

  /** Opens the panel, e.g. from a link elsewhere on the page */
  open(mode: Mode = 'ask') {
    // Nothing can be answered while the app is reconnecting to the server
    if (this.backendStatus.isConnecting()) return;
    if (!this.isOpen() && typeof document !== 'undefined') {
      this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    this.mode.set(mode);
    this.isOpen.set(true);
    setTimeout(() => (mode === 'ask' ? this.input?.nativeElement.focus() : this.fileInput?.nativeElement.focus()));
  }

  close() {
    this.isOpen.set(false);
    this.expanded.set(false);
    setTimeout(() => {
      const opener = this.opener?.isConnected ? this.opener : null;
      (this.fab?.nativeElement ?? opener)?.focus();
    });
  }

  toggle() {
    this.isOpen() ? this.close() : this.open(this.mode());
  }

  toggleExpanded() {
    this.expanded.update((value) => !value);
    // The message list changes size: keep the latest message in view
    this.scrollToEnd();
  }

  /**
   * A click on the dimmed area around the expanded window shrinks it back. Only when the press also started there:
   * dragging a text selection out of the window must not shrink it.
   */
  onBackdropClick(event: MouseEvent) {
    const pressedHere = this.pressedOnBackdrop;
    this.pressedOnBackdrop = false;
    if (!this.expanded() || !pressedHere || event.target !== event.currentTarget) return;
    this.toggleExpanded();
    setTimeout(() => this.expandButton?.nativeElement.focus());
  }

  /** Escape shrinks the expanded window first, then closes the panel. Nothing while the panel is hidden. */
  @HostListener('document:keydown.escape')
  onEscape() {
    if (!this.isOpen() || this.backendStatus.isConnecting()) return;
    if (this.expanded()) {
      this.toggleExpanded();
      setTimeout(() => this.expandButton?.nativeElement.focus());
    } else {
      this.close();
    }
  }

  /** Expanded, the window is modal: Tab and Shift+Tab wrap around inside it instead of reaching the page behind */
  keepFocusInside(event: KeyboardEvent) {
    if (event.key !== 'Tab' || !this.expanded()) return;
    const panel = this.panel?.nativeElement;
    if (!panel) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null || el.getClientRects().length > 0 || el.classList.contains('sr-only'));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !panel.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  onEnter(event: Event) {
    const key = event as KeyboardEvent;
    if (key.shiftKey || key.isComposing) return;
    event.preventDefault();
    this.send(this.draft);
  }

  send(text: string) {
    const question = (text ?? '').trim();
    if (!question || this.busy()) return;
    if (question.length > this.limits.maxMessageLength) return;

    const history = answeredExchanges(this.messages());
    // A starter chip is removed once the first question is sent: keep keyboard focus in the panel
    const fromStarter = this.messages().length === 0;

    this.messages.update((list) => [...list, { role: 'user', text: question }]);
    this.draft = '';
    this.busy.set(true);
    this.scrollToEnd();
    if (fromStarter) setTimeout(() => this.input?.nativeElement.focus());

    this.assistant
      .ask(question, history)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (reply) => this.addReply(reply),
        error: (err: HttpErrorResponse) => this.addFailure(this.errorText(err)),
      });
  }

  private addReply(reply: PublicAssistantReply) {
    this.busy.set(false);
    if (typeof reply.remaining === 'number') this.questionsLeft.set(reply.remaining);
    if (!reply.success) {
      this.addFailure(reply.error || UNAVAILABLE);
      return;
    }
    this.messages.update((list) => [
      ...list,
      { role: 'assistant', text: reply.response || '', emergency: reply.emergency },
    ]);
    this.scrollToEnd();
  }

  private addFailure(text: string) {
    this.busy.set(false);
    this.messages.update((list) => [...list, { role: 'assistant', text, failed: true }]);
    this.scrollToEnd();
  }

  contactsOf(em: AiEmergencyInfo) {
    return em.contacts?.length ? em.contacts : [{ label: 'Emergency', number: '112' }];
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(false);
    this.chooseFile(event.dataTransfer?.files?.[0] ?? null);
  }

  onFileChosen(event: Event) {
    const input = event.target as HTMLInputElement;
    this.chooseFile(input.files?.[0] ?? null);
    input.value = '';
  }

  private chooseFile(file: File | null) {
    const problem = reportFileProblem(file);
    this.fileError.set(problem);
    this.file.set(problem ? null : file);
  }

  explain() {
    const file = this.file();
    if (!file || this.reportBusy()) return;
    this.reportBusy.set(true);
    this.fileError.set(null);
    this.assistant
      .explainReport(file)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (reply) => {
          this.reportBusy.set(false);
          if (typeof reply.remaining === 'number') this.reportsLeft.set(reply.remaining);
          if (!reply.success || !reply.response) {
            this.fileError.set(reply.error || UNAVAILABLE);
            return;
          }
          this.file.set(null);
          this.reportAnswer.set({ response: reply.response, note: reply.note });
          // The button that was pressed is gone: move focus to the answer
          setTimeout(() => this.reportHeading?.nativeElement.focus());
        },
        error: (err: HttpErrorResponse) => {
          this.reportBusy.set(false);
          this.fileError.set(this.errorText(err));
        },
      });
  }

  resetReport() {
    this.reportAnswer.set(null);
    this.file.set(null);
    this.fileError.set(null);
    setTimeout(() => this.fileInput?.nativeElement.focus());
  }

  createAccount() {
    this.auth.rememberReturnUrl('/patient/reports');
    this.router.navigateByUrl('/register');
  }

  private errorText(err: HttpErrorResponse): string {
    if (err.status === 429 || err.status === 413 || err.status === 415 || err.status === 422 || err.status === 400) {
      return extractApiError(err, UNAVAILABLE);
    }
    return UNAVAILABLE;
  }

  private scrollToEnd() {
    setTimeout(() => {
      const list = this.messageList?.nativeElement;
      if (list) list.scrollTop = list.scrollHeight;
    });
  }
}
