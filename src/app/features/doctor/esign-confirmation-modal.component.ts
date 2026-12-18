import { Component, Input, Output, EventEmitter, inject, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalShellComponent } from '../../shared/ui/modal-shell.component';
import { SignaturePadComponent } from '../../shared/ui/signature-pad.component';
import { AppointmentService } from '../../core/services/appointment.service';
import { DoctorSignatureService } from '../../core/services/doctor-signature.service';
import { ToastService } from '../../core/services/toast.service';
import { ESignCompletionResponse } from '../../core/models/appointment.models';

type SignatureMode = 'saved' | 'draw';

@Component({
    selector: 'app-esign-confirmation-modal',
    standalone: true,
    imports: [CommonModule, FormsModule, ModalShellComponent, SignaturePadComponent],
    template: `
    <app-modal-shell [open]="isOpen" title="Doctor Electronic Signature" subtitle="Sign and complete this visit"
      titleId="esign-modal-title" icon="fa-solid fa-file-signature"
      iconWrapClass="bg-blue-500/15 text-blue-700 dark:text-blue-300" maxWidthClass="max-w-lg"
      bodyClass="p-4 sm:p-6 space-y-4" footerClass="p-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2"
      [hasFooter]="true" (close)="closeModal()">

      <div class="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-500/30 rounded-xl p-3.5 flex items-start gap-3 text-xs text-blue-900 dark:text-blue-100">
        <i class="fa-solid fa-shield-halved text-blue-600 dark:text-blue-300 text-base mt-0.5 shrink-0" aria-hidden="true"></i>
        <div>
          <div class="font-bold">Cryptographic Signing Audit</div>
          <div class="text-[11px] mt-0.5">
            Signing computes a SHA-256 digest of the clinical record, locks it from changes, and notifies the patient.
            Your signature, name, and the date and time appear on the patient's prescription.
          </div>
        </div>
      </div>

      <div class="space-y-4 text-xs">
        <div class="space-y-1.5">
          <label class="form-label" for="esign-name">Typed Full Signature Name *</label>
          <input id="esign-name" type="text" [(ngModel)]="doctorNameTyped" placeholder="e.g. Dr. Jane Doe" class="form-input font-semibold" />
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="form-label mb-0" id="esign-signature-label">Signature *</span>
            <div class="inline-flex rounded-lg border border-[var(--border)] p-0.5 bg-[var(--bg)]" role="group" aria-labelledby="esign-signature-label">
              <button type="button" (click)="setMode('saved')" [attr.aria-pressed]="mode === 'saved'"
                class="px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors"
                [ngClass]="mode === 'saved' ? 'bg-[var(--panel)] text-[var(--text)] shadow-sm' : 'text-[var(--muted)] hover:text-[var(--text)]'">
                <i class="fa-solid fa-bookmark mr-1" aria-hidden="true"></i>Saved
              </button>
              <button type="button" (click)="setMode('draw')" [attr.aria-pressed]="mode === 'draw'"
                class="px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors"
                [ngClass]="mode === 'draw' ? 'bg-[var(--panel)] text-[var(--text)] shadow-sm' : 'text-[var(--muted)] hover:text-[var(--text)]'">
                <i class="fa-solid fa-pen-nib mr-1" aria-hidden="true"></i>Draw
              </button>
            </div>
          </div>

          <div *ngIf="mode === 'saved'">
            <div *ngIf="loadingSaved" class="rounded-xl border border-[var(--border)] h-40 flex items-center justify-center text-[var(--muted)]">
              <i class="fa-solid fa-spinner fa-spin mr-2" aria-hidden="true"></i> Loading your saved signature…
            </div>
            <ng-container *ngIf="!loadingSaved">
              <div *ngIf="savedImage; else noSaved" class="space-y-2">
                <div class="rounded-xl border border-[var(--border)] bg-white h-40 flex items-center justify-center p-3">
                  <img [src]="savedImage" alt="Your saved signature" class="max-h-full max-w-full object-contain" />
                </div>
                <div class="flex items-center justify-between text-[11px] text-[var(--muted)]">
                  <span>This signature will be used for this visit.</span>
                  <button type="button" (click)="removeSaved()" [disabled]="removing"
                    class="text-red-600 dark:text-red-400 font-semibold hover:underline disabled:opacity-50">
                    Remove saved signature
                  </button>
                </div>
              </div>
              <ng-template #noSaved>
                <div class="rounded-xl border border-dashed border-[var(--border)] h-40 flex flex-col items-center justify-center gap-2 text-center px-4 text-[var(--muted)]">
                  <i class="fa-solid fa-signature text-2xl" aria-hidden="true"></i>
                  <span>You have no saved signature yet.</span>
                  <button type="button" (click)="setMode('draw')" class="btn-secondary h-8 px-3 text-[11px]">Draw one now</button>
                </div>
              </ng-template>
            </ng-container>
          </div>

          <!-- Kept in the page while hidden, so switching tabs never loses a drawn signature -->
          <div [class.hidden]="mode !== 'draw'" class="space-y-2">
            <app-signature-pad #pad (changed)="drawnImage = $event" />
            <div class="flex items-center justify-between gap-2">
              <label class="flex items-center gap-2 cursor-pointer text-[11px] text-[var(--text)]">
                <input type="checkbox" [(ngModel)]="saveDrawn" class="h-4 w-4" />
                Save this signature for future visits
              </label>
              <button type="button" (click)="clearPad()" [disabled]="!drawnImage"
                class="text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--text)] disabled:opacity-40">
                <i class="fa-solid fa-eraser mr-1" aria-hidden="true"></i>Clear
              </button>
            </div>
          </div>
        </div>

        <div class="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-3.5">
          <label class="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" [(ngModel)]="declarationAccepted" class="mt-1 h-4 w-4 shrink-0" />
            <span class="text-[11px] text-[var(--text)] leading-relaxed">
              I certify that I am the attending physician for this appointment, and that all medical entries, diagnosis, and treatment plans in this record are accurate and true to the best of my knowledge.
            </span>
          </label>
        </div>
      </div>

      <button modalFooter type="button" (click)="closeModal()" class="btn-secondary">Cancel</button>
      <button modalFooter type="button" (click)="submitESign()" [disabled]="submitting || !declarationAccepted || !doctorNameTyped.trim() || !signatureImage" class="btn-primary">
        <i *ngIf="submitting" class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
        <i *ngIf="!submitting" class="fa-solid fa-signature" aria-hidden="true"></i>
        <span>Confirm & Electronically Sign</span>
      </button>
    </app-modal-shell>
  `
})
export class EsignConfirmationModalComponent implements OnChanges {
    private appointmentService = inject(AppointmentService);
    private signatureService = inject(DoctorSignatureService);
    private toast = inject(ToastService);

    @Input() isOpen: boolean = false;
    @Input() appointmentId: number = 0;
    @Input() doctorName: string = '';

    @Output() close = new EventEmitter<void>();
    @Output() signedSuccess = new EventEmitter<ESignCompletionResponse>();

    @ViewChild('pad') pad?: SignaturePadComponent;

    doctorNameTyped: string = '';
    declarationAccepted: boolean = false;
    submitting: boolean = false;

    mode: SignatureMode = 'draw';
    savedImage: string | null = null;
    loadingSaved = false;
    removing = false;
    drawnImage: string | null = null;
    saveDrawn = true;

    /** The signature this visit will be signed with. */
    get signatureImage(): string | null {
        return this.mode === 'saved' ? this.savedImage : this.drawnImage;
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['isOpen'] && this.isOpen) {
            if (this.doctorName && !this.doctorNameTyped) {
                const name = this.doctorName.trim().replace(/\s+/g, ' ');
                this.doctorNameTyped = /^dr\.?\s/i.test(name) ? name : `Dr. ${name}`;
            }
            this.declarationAccepted = false;
            this.submitting = false;
            this.drawnImage = null;
            this.loadSaved();
        }
    }

    setMode(mode: SignatureMode): void {
        this.mode = mode;
    }

    clearPad(): void {
        this.pad?.clear();
        this.drawnImage = null;
    }

    closeModal(): void {
        this.close.emit();
    }

    removeSaved(): void {
        this.removing = true;
        this.signatureService.remove().subscribe({
            next: () => {
                this.removing = false;
                this.savedImage = null;
                this.mode = 'draw';
                this.toast.showInfo('Saved signature removed.');
            },
            error: (err: any) => {
                this.removing = false;
                this.toast.showError(err?.error?.error || 'Could not remove the saved signature.');
            }
        });
    }

    submitESign(): void {
        const image = this.signatureImage;
        if (!this.doctorNameTyped.trim()) {
            this.toast.show('Please type your full name to e-sign.', 'warning');
            return;
        }
        if (!image) {
            this.toast.show('Please draw your signature or use your saved signature.', 'warning');
            return;
        }
        if (!this.declarationAccepted) {
            this.toast.show('You must accept the legal declaration to complete signature.', 'warning');
            return;
        }

        const saveForLater = this.mode === 'draw' && this.saveDrawn;
        this.submitting = true;
        this.appointmentService.eSignAndComplete(this.appointmentId, {
            appointmentId: this.appointmentId,
            doctorNameTyped: this.doctorNameTyped.trim(),
            declarationAccepted: this.declarationAccepted,
            signatureImage: image
        }).subscribe({
            next: (res: ESignCompletionResponse) => {
                this.submitting = false;
                this.toast.showSuccess('Appointment successfully signed and completed!');
                if (saveForLater) {
                    this.saveSignature(image);
                }
                this.signedSuccess.emit(res);
                this.closeModal();
            },
            error: (err: any) => {
                this.submitting = false;
                this.toast.showError(err?.error?.error || 'Failed to complete electronic signature. Please try again.');
            }
        });
    }

    private loadSaved(): void {
        this.loadingSaved = true;
        this.mode = 'saved';
        this.signatureService.get().subscribe({
            next: (saved) => {
                this.loadingSaved = false;
                this.savedImage = saved?.image || null;
                this.mode = this.savedImage ? 'saved' : 'draw';
            },
            error: () => {
                this.loadingSaved = false;
                this.savedImage = null;
                this.mode = 'draw';
            }
        });
    }

    /** Saving is a convenience: the visit is already signed, so a failure here only shows a notice. */
    private saveSignature(image: string): void {
        this.signatureService.save(image).subscribe({
            error: (err: any) => {
                // 403 comes from the shared demo account guard
                this.toast.showWarning(err?.status === 403
                    ? 'The visit is signed. Saving a signature is turned off for the shared demo account.'
                    : 'The visit is signed, but your signature could not be saved for next time.');
            }
        });
    }
}
