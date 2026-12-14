import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LegalPageComponent } from './legal-page.component';
import { CONTACT_EMAIL } from './legal-info';

/** Public Contact page. The email line appears only once CONTACT_EMAIL (legal-info.ts) is filled in. */
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [LegalPageComponent, RouterLink],
  template: `
    <app-legal-page heading="Contact" [dated]="false">
      <div role="note" aria-label="Not for emergencies"
           class="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100">
        <p>
          <strong class="!text-red-900 dark:!text-red-100">In a medical emergency, do not write to us.</strong>
          Call <a href="tel:112" class="!text-red-900 dark:!text-red-100">112</a>
          (ambulance <a href="tel:108" class="!text-red-900 dark:!text-red-100">108</a>; Tele-MANAS
          <a href="tel:14416" class="!text-red-900 dark:!text-red-100">14416</a> for mental health).
        </p>
      </div>

      <p>
        CareSync is built and run by one person, so messages are read by the developer of CareSync. We usually reply
        within a few days.
      </p>

      @if (contactEmail) {
        <p>
          Email: <a [href]="'mailto:' + contactEmail">{{ contactEmail }}</a>
        </p>
      }

      <section aria-labelledby="ct-about">
        <h2 id="ct-about">What you can contact us about</h2>

        <h3>Privacy and data requests</h3>
        <p>
          Asking what data CareSync holds about you, correcting it, withdrawing your consent or deleting your account.
          Patients can also download their own data at any time from their profile ("Download My Data"). The
          <a routerLink="/privacy">Privacy Policy</a> explains what we keep and why.
        </p>

        <h3>Account help</h3>
        <p>
          Problems signing in, a new-device alert you do not recognise, or anything else about your account. If you
          forgot your password, you can <a routerLink="/reset-password">reset it yourself</a>.
        </p>

        <h3>Doctors who want to join</h3>
        <p>
          <a routerLink="/register">Sign up as a Doctor</a>, verify your email, then add your specialty, fees, schedule
          and qualifications. The CareSync team reviews your details and marks you as Verified once they are checked.
          Contact us if you have questions about the review.
        </p>

        <h3>Bug reports</h3>
        <p>
          Tell us what you did, what you expected and what happened instead, and which browser and device you used. A
          screenshot helps, as long as it shows no health information.
        </p>
      </section>

      <section aria-labelledby="ct-safe">
        <h2 id="ct-safe">Keep your message safe</h2>
        <ul>
          <li>Never send your password or a one-time code. CareSync will never ask for them.</li>
          <li>Do not send medical reports or other health details by email. Your records are already in your account.</li>
          <li>We cannot answer medical questions. For those, book a doctor on CareSync.</li>
        </ul>
      </section>

      <p>
        See also the <a routerLink="/privacy">Privacy Policy</a> and the <a routerLink="/terms">Terms of Use</a>.
      </p>
    </app-legal-page>
  `,
})
export class ContactComponent {
  // Widened to string: the constant is the empty literal until the owner supplies an address
  readonly contactEmail: string = CONTACT_EMAIL;
}
