import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LegalPageComponent } from './legal-page.component';
import { CookieConsentService } from '../../core/services/cookie-consent.service';

/**
 * Public Cookie Policy: every value Nadiva keeps in the browser, the optional visitor counts, and the services
 * that may set their own cookies when used. Keep the storage list in step with the code (localStorage keys in
 * auth.service, theme.service, settings, tour.service, patient-health-brief, public/boot.js).
 */
@Component({
  selector: 'app-cookie-policy',
  standalone: true,
  imports: [LegalPageComponent, RouterLink],
  template: `
    <app-legal-page heading="Cookie Policy">
      <p>
        This page lists what Nadiva keeps in your browser and why. In short: Nadiva sets <strong>no advertising or
        tracking cookies</strong> of its own. It keeps what the site needs in your browser's storage, and, only if you
        allow it, counts visits to its public pages without cookies. See the
        <a routerLink="/privacy">Privacy Policy</a> for everything else about your data.
      </p>

      <section aria-labelledby="cp-choice">
        <h2 id="cp-choice">Your choice</h2>
        <p>
          The first time you visit, a banner asks you to accept or reject the optional visitor counts. Nothing optional
          runs until you accept. You can change your mind at any time:
        </p>
        <p>
          <button type="button" (click)="consent.openSettings()"
            class="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            Open cookie settings
          </button>
        </p>
      </section>

      <section aria-labelledby="cp-essential">
        <h2 id="cp-essential">Essential storage (always on)</h2>
        <p>
          These values are kept in your browser's local storage, not in cookies, and are not shared with anyone. The
          site cannot work without them, so they don't need your consent.
        </p>
        <ul>
          <li><strong>Sign-in:</strong> your sign-in tokens, so you stay signed in between pages and visits. Removed when you log out.</li>
          <li><strong>Your name and photo:</strong> shown in the top bar without waiting for the server.</li>
          <li><strong>Settings:</strong> light or dark theme, language, layout density and notification preferences.</li>
          <li><strong>Unfinished work:</strong> pre-visit form drafts and the home-page assistant conversation, so nothing is lost if you reload.</li>
          <li><strong>Small reminders:</strong> whether you finished the product tour and how you left some panels (open or closed).</li>
          <li><strong>Your cookie choice:</strong> so this banner doesn't ask again.</li>
        </ul>
      </section>

      <section aria-labelledby="cp-analytics">
        <h2 id="cp-analytics">Visitor counts (optional)</h2>
        <p>
          If you accept, Nadiva uses Vercel Web Analytics to count visits to its public pages: home, the patient and
          doctor pages, help centre, blog, technical overview, legal pages, login and sign-up. It sets no cookies and
          stores nothing on your device. Only the page address is sent, without anything after a "?", and never who you
          are. Pages inside your account are never counted. If you reject, the counting script isn't loaded at all.
        </p>
      </section>

      <section aria-labelledby="cp-third">
        <h2 id="cp-third">Services that may set their own cookies</h2>
        <p>These services are used only when you use the feature, and their own policies apply:</p>
        <ul>
          <li><strong>Razorpay</strong>, when you pay for a booking or a lab test: its checkout window may set cookies to process the payment and prevent fraud.</li>
          <li><strong>Google</strong>, if you choose "Sign in with Google": Google's sign-in window may use your Google cookies.</li>
          <li><strong>Google Fonts</strong> and the <strong>jsDelivr</strong> content network deliver fonts and icons. They set no cookies, but like any web request they see your IP address.</li>
        </ul>
      </section>

      <section aria-labelledby="cp-clear">
        <h2 id="cp-clear">Clearing what's stored</h2>
        <p>
          Logging out removes your sign-in. To remove everything, clear this site's data in your browser's settings
          (usually under Privacy, then Cookies and site data). You will be signed out and the banner will ask again.
        </p>
      </section>

      <section aria-labelledby="cp-contact">
        <h2 id="cp-contact">Questions</h2>
        <p>Use the <a routerLink="/contact">Contact</a> page for any question about this policy.</p>
      </section>
    </app-legal-page>
  `,
})
export class CookiePolicyComponent {
  readonly consent = inject(CookieConsentService);
}
