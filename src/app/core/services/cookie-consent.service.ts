import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** Stored choice. Essential storage is always on, so only the optional parts are recorded. */
export interface CookieConsent {
  analytics: boolean;
  /** ISO time of the choice */
  at: string;
  version: number;
}

/** Read by public/boot.js too: keep the key and the "analytics" field in step with it. */
export const COOKIE_CONSENT_KEY = 'caresync_cookie_consent';
const CONSENT_VERSION = 1;

declare global {
  interface Window {
    /** Defined in public/boot.js: starts visitor counts once analytics is allowed (does nothing otherwise). */
    nadivaAnalytics?: () => void;
  }
}

/**
 * The visitor's cookie and storage choice: whether the optional, cookie-free visitor counts (Vercel Web
 * Analytics) may run. Nothing optional runs until the visitor accepts.
 */
@Injectable({ providedIn: 'root' })
export class CookieConsentService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** null until the visitor chooses */
  readonly consent = signal<CookieConsent | null>(this.read());
  /** The settings dialog, opened from the banner or the footer's "Cookie settings" link */
  readonly settingsOpen = signal(false);

  acceptAll() {
    this.save(true);
  }

  rejectAll() {
    this.save(false);
  }

  save(analytics: boolean) {
    const choice: CookieConsent = { analytics, at: new Date().toISOString(), version: CONSENT_VERSION };
    this.consent.set(choice);
    this.settingsOpen.set(false);
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(choice));
    } catch {
      // Storage blocked: the choice still holds for this visit
    }
    // Starting is immediate; stopping takes effect at once too, since boot.js checks the choice before each count
    window.nadivaAnalytics?.();
  }

  openSettings() {
    this.settingsOpen.set(true);
  }

  closeSettings() {
    this.settingsOpen.set(false);
  }

  private read(): CookieConsent | null {
    if (!this.isBrowser) return null;
    try {
      const value = JSON.parse(localStorage.getItem(COOKIE_CONSENT_KEY) || 'null');
      return value && typeof value.analytics === 'boolean' && value.version === CONSENT_VERSION ? value : null;
    } catch {
      return null;
    }
  }
}
