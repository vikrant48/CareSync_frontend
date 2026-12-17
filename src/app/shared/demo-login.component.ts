import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { AuthService } from '../core/services/auth.service';
import { ToastService } from '../core/services/toast.service';

/**
 * Shared demo accounts, so visitors can try Nadiva without signing up.
 * These are ordinary accounts: anyone who clicks a button signs in as the same patient or doctor,
 * so keep no real data in them.
 */
const DEMO_PASSWORD = 'demo@C123';
const DEMO_ACCOUNTS = {
  PATIENT: { username: 'patientdemo', label: 'Try as a patient', icon: 'fa-user' },
  DOCTOR: { username: 'doctordemo', label: 'Try as a doctor', icon: 'fa-user-doctor' },
} as const;

type DemoRole = keyof typeof DEMO_ACCOUNTS;

/** True for the shared demo accounts (the backend limits what they can change or see). */
export function isDemoUsername(username: string | null | undefined): boolean {
  const name = (username || '').toLowerCase();
  return Object.values(DEMO_ACCOUNTS).some((account) => account.username === name);
}

@Component({
  selector: 'app-demo-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.contents]': 'inline()' },
  template: `
    <div [class]="inline() ? 'contents' : compact() ? 'space-y-2' : ''">
      @if (!inline()) {
        <p class="text-xs font-semibold text-gray-600 dark:text-gray-300"
          [class.text-center]="compact()">
          Try a shared demo account
        </p>
      }
      <div [class]="inline() ? 'contents' : 'mt-2 flex flex-wrap gap-2'" [class.justify-center]="compact() && !inline()">
        @for (role of roles; track role) {
          <button type="button" (click)="signIn(role)" [disabled]="busy() !== null"
            [attr.aria-busy]="busy() === role"
            [class]="inline() ? 'h-12 px-5' : 'h-10 px-4'"
            class="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-600/40 dark:border-emerald-400/30 bg-emerald-50 dark:bg-emerald-400/10 text-sm font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-400/20 transition-colors motion-reduce:transition-none disabled:opacity-60 disabled:cursor-not-allowed">
            @if (busy() === role) {
              <i class="fa-solid fa-spinner fa-spin text-xs" aria-hidden="true"></i>
              Signing in…
            } @else {
              <i class="fa-solid {{ accounts[role].icon }} text-xs" aria-hidden="true"></i>
              {{ accounts[role].label }}
            }
          </button>
        }
      </div>
    </div>
  `,
})
export class DemoLoginComponent {
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  /** Centred, smaller layout for the login card */
  compact = input(false);
  /** No label; the buttons join the parent's row (next to a sign-up button) at its 48px height */
  inline = input(false);

  readonly roles: DemoRole[] = ['PATIENT', 'DOCTOR'];
  readonly accounts = DEMO_ACCOUNTS;
  busy = signal<DemoRole | null>(null);

  signIn(role: DemoRole) {
    if (this.busy()) return;
    this.busy.set(role);
    this.auth.login({ username: DEMO_ACCOUNTS[role].username, password: DEMO_PASSWORD }).subscribe({
      next: (resp) => {
        this.auth.storeAuth(resp);
        this.toast.showSuccess('Signed in to the demo account.');
        this.auth.redirectAfterAuth(resp.role);
      },
      error: () => {
        this.toast.showError('The demo account is not available right now. Please try again later.');
        this.busy.set(null);
      },
    });
  }
}
