import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AuditLogEntry, AuditLogKind } from '../../core/services/admin.service';
import { PaginatorComponent } from '../../shared/ui/paginator.component';
import { PageLoaderComponent } from '../../shared/ui/page-loader.component';

interface KindOption {
  value: AuditLogKind | null;
  label: string;
}

/** Route prefix -> what the record is, for the "What happened" column. Longest prefixes first. */
const RECORD_NAMES: [string, string][] = [
  ['/api/ai/lab-reports', 'lab report explanation'],
  ['/api/ai/summarize', 'AI patient summary'],
  ['/api/ai/patient/health-brief', 'health brief'],
  ['/api/ai/conversations', 'AI conversation'],
  ['/api/ai/doctor/patients', 'AI patient list'],
  ['/api/ai', 'AI tool'],
  ['/api/patients', 'patient record'],
  ['/api/medical-history', 'medical history'],
  ['/api/appointments', 'appointment'],
  ['/api/files', 'file'],
  ['/api/vitals', 'vitals'],
  ['/api/chat', 'chat messages'],
  ['/api/admin', 'admin setting'],
  ['/api/payments', 'payment'],
  ['/api/bookings', 'booking'],
  ['/api/feedback', 'feedback'],
  ['/api/seed', 'test data'],
];

/**
 * Admin view of the access audit trail, mandatory entries only: refused access, changes to data and anyone
 * opening health records. Routine traffic (notification checks, dashboards) is recorded but not shown here.
 */
@Component({
  selector: 'app-admin-audit-log',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginatorComponent, PageLoaderComponent],
  styleUrls: ['./admin-ui.css'],
  template: `
    <section class="adm-card p-4 sm:p-5 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 class="adm-section-title">Audit log</h2>
          <p class="adm-section-subtitle">
            Mandatory entries only: refused access, changes to data, and anyone opening health records.
            Entries never contain medical details, only who, what, which record and when.
          </p>
        </div>
        <button type="button" class="adm-btn adm-btn--ghost self-start shrink-0" (click)="load()" [disabled]="loading">
          <i class="fa-solid fa-rotate" [class.fa-spin]="loading" aria-hidden="true"></i> Refresh
        </button>
      </div>

      <div class="flex flex-wrap gap-1.5" role="group" aria-label="Type of entry">
        <button *ngFor="let option of kinds" type="button" class="adm-btn adm-btn--sm"
          [ngClass]="kind === option.value ? 'adm-btn--primary' : 'adm-btn--ghost'"
          [attr.aria-pressed]="kind === option.value" (click)="setKind(option.value)">{{ option.label }}</button>
      </div>

      <form class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end" (ngSubmit)="search()">
        <label class="block">
          <span class="adm-label">User</span>
          <input name="username" class="adm-input" [(ngModel)]="username" placeholder="Exact username" autocomplete="off" />
        </label>
        <label class="block">
          <span class="adm-label">Record ID</span>
          <input name="recordId" class="adm-input font-mono" [(ngModel)]="recordId" placeholder="e.g. 42" inputmode="numeric" autocomplete="off" />
        </label>
        <label class="block">
          <span class="adm-label">From</span>
          <input name="from" type="date" class="adm-input" [(ngModel)]="fromDate" [max]="toDate || today" />
        </label>
        <label class="block">
          <span class="adm-label">To</span>
          <input name="to" type="date" class="adm-input" [(ngModel)]="toDate" [min]="fromDate" [max]="today" />
        </label>
        <div class="flex gap-2">
          <button type="submit" class="adm-btn adm-btn--primary flex-1" style="height: 38px" [disabled]="loading">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Search
          </button>
          <button *ngIf="hasFilters" type="button" class="adm-btn adm-btn--ghost" style="height: 38px" (click)="reset()">Clear</button>
        </div>
      </form>
    </section>

    <section class="adm-card p-4 sm:p-5 space-y-4">
      <app-page-loader *ngIf="loading && !entries.length" label="Loading audit log…" [compact]="true"></app-page-loader>

      <div *ngIf="error" class="adm-notice adm-notice--warning">
        <i class="fa-solid fa-triangle-exclamation mt-0.5" aria-hidden="true"></i>
        <span>{{ error }}</span>
      </div>

      <div *ngIf="!loading && !error && !entries.length" class="py-10 text-center text-sm text-[var(--muted)]">
        <i class="fa-solid fa-clipboard-check text-xl mb-2 block" aria-hidden="true"></i>
        No entries match these filters.
      </div>

      <ng-container *ngIf="entries.length">
        <!-- Desktop table -->
        <div class="hidden md:block adm-table-wrap" [class.opacity-60]="loading">
          <table class="adm-table">
            <thead>
              <tr><th>When</th><th>User</th><th>What happened</th><th>Record</th><th>IP address</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let e of entries; trackBy: trackById">
                <td class="text-xs whitespace-nowrap">
                  {{ e.timestamp | date: 'MMM d, y' }}<br />
                  <span class="text-[var(--muted)]">{{ e.timestamp | date: 'h:mm:ss a' }}</span>
                </td>
                <td class="text-xs font-semibold">{{ e.username }}</td>
                <td class="min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="adm-badge" [ngClass]="badgeClass(e)">{{ verb(e) }}</span>
                    <span class="text-xs">{{ recordName(e) }}</span>
                  </div>
                  <div class="text-[11px] font-mono text-[var(--muted)] mt-0.5 break-all">{{ e.entityName }}<span *ngIf="statusOf(e) as s"> · {{ s }}</span></div>
                </td>
                <td class="text-xs font-mono">{{ e.entityId === 'N/A' ? '—' : e.entityId }}</td>
                <td class="text-xs font-mono text-[var(--muted)]">{{ e.ipAddress || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile cards -->
        <ul class="md:hidden space-y-2" [class.opacity-60]="loading">
          <li *ngFor="let e of entries; trackBy: trackById" class="p-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="adm-badge" [ngClass]="badgeClass(e)">{{ verb(e) }}</span>
              <span class="text-[11px] text-[var(--muted)] whitespace-nowrap">{{ e.timestamp | date: 'MMM d, h:mm a' }}</span>
            </div>
            <div class="text-sm"><span class="font-semibold">{{ e.username }}</span> · {{ recordName(e) }}</div>
            <div class="text-[11px] font-mono text-[var(--muted)] break-all">{{ e.entityName }}</div>
            <div class="flex justify-between gap-2 text-[11px] font-mono text-[var(--muted)]">
              <span>{{ e.entityId === 'N/A' ? 'No record ID' : e.entityId }}</span>
              <span>{{ e.ipAddress || '' }}</span>
            </div>
          </li>
        </ul>

        <app-paginator [page]="page" [pageSize]="pageSize" [total]="total" [showSummaryAlways]="true"
          (pageChange)="goTo($event)"></app-paginator>
      </ng-container>
    </section>
  `,
})
export class AdminAuditLogComponent implements OnInit {
  private admin = inject(AdminService);

  readonly kinds: KindOption[] = [
    { value: null, label: 'All' },
    { value: 'DENIED', label: 'Refused access' },
    { value: 'CHANGES', label: 'Changes' },
    { value: 'READS', label: 'Record views' },
  ];
  readonly pageSize = 25;
  readonly today = AdminAuditLogComponent.isoDate(new Date());

  entries: AuditLogEntry[] = [];
  total = 0;
  page = 0;
  loading = false;
  error = '';

  kind: AuditLogKind | null = null;
  username = '';
  recordId = '';
  fromDate = '';
  toDate = '';

  get hasFilters(): boolean {
    return !!(this.username || this.recordId || this.fromDate || this.toDate);
  }

  ngOnInit() {
    this.load();
  }

  setKind(kind: AuditLogKind | null) {
    this.kind = kind;
    this.search();
  }

  search() {
    this.page = 0;
    this.load();
  }

  reset() {
    this.username = '';
    this.recordId = '';
    this.fromDate = '';
    this.toDate = '';
    this.search();
  }

  goTo(page: number) {
    this.page = page;
    this.load();
  }

  load() {
    this.loading = true;
    this.error = '';
    this.admin.getAuditLogs({
      username: this.username,
      recordId: this.recordId,
      from: this.fromDate ? `${this.fromDate}T00:00:00` : undefined,
      // "to" is exclusive on the server: the day after the chosen date
      to: this.toDate ? `${AdminAuditLogComponent.nextDay(this.toDate)}T00:00:00` : undefined,
      kind: this.kind,
      page: this.page,
      size: this.pageSize,
    }).subscribe({
      next: (res) => {
        this.entries = res.content ?? [];
        this.total = res.totalElements ?? 0;
        this.loading = false;
      },
      error: () => {
        this.entries = [];
        this.total = 0;
        this.loading = false;
        this.error = 'Could not load the audit log. Try again in a moment.';
      },
    });
  }

  verb(e: AuditLogEntry): string {
    if (e.action === 'AI_COPILOT_READ') return 'AI co-pilot read';
    if (e.action.endsWith('_DENIED')) return 'Refused';
    switch (e.action.replace(/_FAILED$/, '')) {
      case 'READ': return 'Viewed';
      case 'CREATE': return 'Created';
      case 'UPDATE': return 'Changed';
      case 'DELETE': return 'Deleted';
      default: return e.action;
    }
  }

  badgeClass(e: AuditLogEntry): string {
    if (e.action.endsWith('_DENIED')) return 'adm-badge--danger';
    if (e.action === 'AI_COPILOT_READ') return 'adm-badge--violet';
    if (e.action.startsWith('DELETE')) return 'adm-badge--warning';
    if (e.action.startsWith('CREATE') || e.action.startsWith('UPDATE')) return 'adm-badge--primary';
    return 'adm-badge--neutral';
  }

  recordName(e: AuditLogEntry): string {
    if (e.action === 'AI_COPILOT_READ') return 'patient record';
    const path = e.entityName.split(' ')[1] ?? '';
    const match = RECORD_NAMES.find(([prefix]) => path === prefix || path.startsWith(prefix + '/'));
    return match ? match[1] : 'record';
  }

  /** "status=403" -> "403", only for refused and failed entries */
  statusOf(e: AuditLogEntry): string | null {
    if (!/_DENIED$|_FAILED$/.test(e.action)) return null;
    const m = /status=(\d{3})/.exec(e.details ?? '');
    return m ? `HTTP ${m[1]}` : null;
  }

  trackById(_: number, e: AuditLogEntry) {
    return e.id;
  }

  private static isoDate(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  private static nextDay(date: string): string {
    const [y, m, d] = date.split('-').map(Number);
    return AdminAuditLogComponent.isoDate(new Date(y, m - 1, d + 1));
  }
}
