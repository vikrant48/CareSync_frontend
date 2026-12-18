import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  output,
  signal,
  viewChild,
} from '@angular/core';

/**
 * A pad to draw a handwritten signature with a mouse, finger or stylus.
 * Emits the drawing as a transparent PNG data URL, cropped to the ink, after each stroke (null once cleared),
 * so it sits cleanly above the doctor's name on the prescription PDF.
 */
@Component({
  selector: 'app-signature-pad',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative rounded-xl border-2 border-dashed border-[var(--border)] bg-white overflow-hidden">
      <canvas #canvas class="block w-full h-40 touch-none cursor-crosshair"
        role="img" aria-label="Signature pad: draw your signature with a mouse, finger or stylus"
        (pointerdown)="start($event)" (pointermove)="move($event)"
        (pointerup)="end($event)" (pointercancel)="end($event)" (pointerleave)="end($event)"></canvas>
      <div class="pointer-events-none absolute left-6 right-6 bottom-9 border-b border-slate-300"></div>
      @if (empty()) {
        <span class="pointer-events-none absolute inset-x-0 bottom-3 text-center text-[11px] text-slate-400">
          Sign above the line
        </span>
      }
    </div>
  `,
})
export class SignaturePadComponent implements AfterViewInit, OnDestroy {
  /** PNG data URL of the drawing, or null when the pad is empty. */
  readonly changed = output<string | null>();

  readonly empty = signal(true);

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private ctx: CanvasRenderingContext2D | null = null;
  private drawing = false;
  private lastX = 0;
  private lastY = 0;
  private resizeObserver?: ResizeObserver;

  ngAfterViewInit(): void {
    this.setupCanvas();
    if (typeof ResizeObserver !== 'undefined') {
      // Resizing clears a canvas; only an empty pad is resized so a drawn signature is never lost
      this.resizeObserver = new ResizeObserver(() => {
        if (this.empty()) this.setupCanvas();
      });
      this.resizeObserver.observe(this.canvasRef().nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  clear(): void {
    const canvas = this.canvasRef().nativeElement;
    this.ctx?.clearRect(0, 0, canvas.width, canvas.height);
    this.empty.set(true);
    this.changed.emit(null);
  }

  start(event: PointerEvent): void {
    if (!this.ctx || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault();
    this.canvasRef().nativeElement.setPointerCapture?.(event.pointerId);
    this.drawing = true;
    [this.lastX, this.lastY] = this.point(event);
    // A tap leaves a dot
    this.ctx.beginPath();
    this.ctx.arc(this.lastX, this.lastY, this.ctx.lineWidth / 2, 0, Math.PI * 2);
    this.ctx.fill();
  }

  move(event: PointerEvent): void {
    if (!this.drawing || !this.ctx) return;
    event.preventDefault();
    const [x, y] = this.point(event);
    this.ctx.beginPath();
    this.ctx.moveTo(this.lastX, this.lastY);
    this.ctx.lineTo(x, y);
    this.ctx.stroke();
    this.lastX = x;
    this.lastY = y;
  }

  end(event: PointerEvent): void {
    if (!this.drawing) return;
    this.drawing = false;
    this.canvasRef().nativeElement.releasePointerCapture?.(event.pointerId);
    this.empty.set(false);
    this.changed.emit(this.toDataUrl());
  }

  private setupCanvas(): void {
    const canvas = this.canvasRef().nativeElement;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.fillStyle = '#0f172a';
    this.ctx = ctx;
  }

  private point(event: PointerEvent): [number, number] {
    const rect = this.canvasRef().nativeElement.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  }

  /** The ink cropped to its bounds (plus a small margin), at most 600px wide, as a transparent PNG. */
  private toDataUrl(): string | null {
    const canvas = this.canvasRef().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const { width, height } = canvas;
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let top = height, left = width, right = -1, bottom = -1;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (pixels[(y * width + x) * 4 + 3] > 0) {
          if (x < left) left = x;
          if (x > right) right = x;
          if (y < top) top = y;
          if (y > bottom) bottom = y;
        }
      }
    }
    if (right < 0) return null;

    const margin = Math.round(8 * (window.devicePixelRatio || 1));
    left = Math.max(0, left - margin);
    top = Math.max(0, top - margin);
    right = Math.min(width - 1, right + margin);
    bottom = Math.min(height - 1, bottom + margin);
    const cropW = right - left + 1;
    const cropH = bottom - top + 1;
    const scale = Math.min(1, 600 / cropW);

    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(cropW * scale));
    out.height = Math.max(1, Math.round(cropH * scale));
    out.getContext('2d')?.drawImage(canvas, left, top, cropW, cropH, 0, 0, out.width, out.height);
    return out.toDataURL('image/png');
  }
}
