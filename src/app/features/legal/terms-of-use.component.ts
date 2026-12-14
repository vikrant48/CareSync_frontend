import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LegalPageComponent } from './legal-page.component';

/**
 * Public Terms of Use. Refund numbers follow app.payment.refund.* (full-refund-hours, late-cancel-percent) and
 * the emergency numbers follow app.emergency.*; change this page when those settings change.
 */
@Component({
  selector: 'app-terms-of-use',
  standalone: true,
  imports: [LegalPageComponent, RouterLink],
  template: `
    <app-legal-page heading="Terms of Use">
      <div role="note" aria-label="Not for emergencies"
           class="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100">
        <p>
          <strong class="!text-red-900 dark:!text-red-100">CareSync is not an emergency service.</strong>
          In a medical emergency in India, call <a href="tel:112" class="!text-red-900 dark:!text-red-100">112</a>
          (ambulance <a href="tel:108" class="!text-red-900 dark:!text-red-100">108</a>; Tele-MANAS
          <a href="tel:14416" class="!text-red-900 dark:!text-red-100">14416</a> for mental health). Do not wait for an
          online answer.
        </p>
      </div>

      <p>
        These terms are the rules for using CareSync. By creating an account or using CareSync you agree to them. Please
        also read the <a routerLink="/privacy">Privacy Policy</a>, which explains how your data is handled.
      </p>

      <section aria-labelledby="tu-what">
        <h2 id="tu-what">What CareSync is</h2>
        <p>
          CareSync is a telehealth web app that connects patients with doctors in India: find a doctor, book and pay
          online, have a video consultation, chat with your doctor, and keep medical records, lab tests and vitals in
          one place. It is built and run by Vikrant Chauhan, an individual developer ("we" in these terms).
        </p>
        <p>
          CareSync is not a hospital or a clinic and does not itself give medical care. The doctors on CareSync give
          the medical advice. CareSync does not offer a mobile app, insurance claims, medicine delivery, home sample
          collection, or SMS or WhatsApp reminders.
        </p>
      </section>

      <section aria-labelledby="tu-accounts">
        <h2 id="tu-accounts">Your account</h2>
        <ul>
          <li>CareSync is meant for adults (18 and over).</li>
          <li>Give true and current details, and use your own account only. Do not create an account for someone else without their permission.</li>
          <li>Keep your password and one-time codes to yourself. You are responsible for what happens in your account, so log out on shared devices.</li>
          <li>Creating an account requires your consent to the processing of your personal and health data, as described in the <a routerLink="/privacy">Privacy Policy</a>.</li>
          <li>The "Try the demo" patient and doctor accounts are shared, contain sample data, and everything entered in them is visible to other visitors. Do not enter real personal or health information into them.</li>
        </ul>
      </section>

      <section aria-labelledby="tu-doctors">
        <h2 id="tu-doctors">Doctors</h2>
        <ul>
          <li>Doctors must give accurate details about their qualifications and practice. The CareSync team reviews doctors and marks the ones it has checked as Verified. Verified means our team has checked the documents provided; it is not a guarantee of the care a doctor gives.</li>
          <li>Each doctor is responsible for their own medical advice, prescriptions and records, and for following the rules that apply to their medical practice.</li>
          <li>Doctors e-sign the medical record after a visit. A signed record cannot be changed.</li>
          <li>Earnings reports for doctors are for information only. CareSync does not pay money out to doctors.</li>
        </ul>
      </section>

      <section aria-labelledby="tu-ai">
        <h2 id="tu-ai">AI features</h2>
        <p>
          AI on CareSync reads and prepares; a person always confirms, pays or signs. The AI never diagnoses or
          prescribes. For example, the AI can suggest a doctor and a time, but nothing is booked until you press
          Confirm and pay; it can draft visit notes, but the doctor reviews and signs them.
        </p>
        <p>
          AI can be wrong. Lab report explanations and health tips are general information, not a diagnosis. Check
          anything important with a doctor, and do not change or stop a treatment because of an AI answer.
        </p>
      </section>

      <section aria-labelledby="tu-bookings">
        <h2 id="tu-bookings">Bookings and fees</h2>
        <ul>
          <li>Signing up is free. You pay only when you book. The fee is shown in rupees before you confirm.</li>
          <li>You can book up to 90 days ahead, with one upcoming visit per doctor and up to five upcoming visits in total. A slot is held for 5 minutes while you pay.</li>
          <li>Payments go through Razorpay (UPI, card or netbanking). When CareSync runs in demo mode, checkout works but no real money is charged; demo payments are labelled in the app.</li>
        </ul>
      </section>

      <section aria-labelledby="tu-refunds">
        <h2 id="tu-refunds">Cancellations and refunds</h2>
        <ul>
          <li>If the doctor cancels: full refund.</li>
          <li>If you cancel 24 hours or more before the visit: full refund.</li>
          <li>If you cancel less than 24 hours before the visit: 50% refund.</li>
          <li>A missed or completed visit: no refund.</li>
        </ul>
        <p>
          The cancel window shows the exact refund before you confirm, and that is the amount refunded. Refunds go back
          through Razorpay to the way you paid; how long they take to reach you depends on your bank or payment app.
        </p>
      </section>

      <section aria-labelledby="tu-video">
        <h2 id="tu-video">Video consultations</h2>
        <p>
          Only the doctor and the patient of a visit can join, from 10 minutes before the start. CareSync does not
          record visits. Please join from a private place, and do not record a consultation without the other
          person's permission.
        </p>
      </section>

      <section aria-labelledby="tu-use">
        <h2 id="tu-use">Acceptable use</h2>
        <p>Do not:</p>
        <ul>
          <li>pretend to be someone else, or claim qualifications you do not have;</li>
          <li>try to open other people's accounts or records, or test, probe or attack CareSync's security;</li>
          <li>overload the service, scrape it, or get around its limits, including the AI usage limits;</li>
          <li>upload harmful files, or files and information you have no right to share;</li>
          <li>post abusive, threatening or unlawful content, or harass doctors, patients or our team;</li>
          <li>try to make the AI ignore its rules or act on someone else's data.</li>
        </ul>
        <p>We may suspend or close an account that breaks these rules, and may block access that puts other users at risk.</p>
      </section>

      <section aria-labelledby="tu-content">
        <h2 id="tu-content">Your information</h2>
        <p>
          What you upload and write stays yours. You allow CareSync to store and process it to provide the service, as
          described in the <a routerLink="/privacy">Privacy Policy</a>.
        </p>
      </section>

      <section aria-labelledby="tu-availability">
        <h2 id="tu-availability">Availability and changes to the service</h2>
        <p>
          CareSync runs on free-tier hosting, so the first request after a quiet period can be slow, and the service
          may sometimes be unavailable. We may change, add or remove features.
        </p>
      </section>

      <section aria-labelledby="tu-liability">
        <h2 id="tu-liability">Limits of our responsibility</h2>
        <p>
          CareSync is provided as it is, without promises that it will always work or be free of errors. As far as the
          law allows, we are not responsible for:
        </p>
        <ul>
          <li>the medical advice, prescriptions or care given by doctors;</li>
          <li>decisions you make based on an AI answer without checking with a doctor;</li>
          <li>delays or losses caused by the service being slow or unavailable, or by outside services such as payment, video or email providers;</li>
          <li>indirect losses, such as lost time or lost income.</li>
        </ul>
        <p>Nothing in these terms limits any right you have that the law does not allow to be limited.</p>
      </section>

      <section aria-labelledby="tu-closing">
        <h2 id="tu-closing">Closing your account</h2>
        <p>
          You can ask to close your account through the <a routerLink="/contact">Contact page</a>. Some records, such
          as signed medical records and payments, may need to be kept, as explained in the
          <a routerLink="/privacy">Privacy Policy</a>.
        </p>
      </section>

      <section aria-labelledby="tu-law">
        <h2 id="tu-law">Governing law</h2>
        <p>These terms are governed by the laws of India.</p>
      </section>

      <section aria-labelledby="tu-changes">
        <h2 id="tu-changes">Changes to these terms</h2>
        <p>
          When these terms change, we will update this page and the date at the top. If you keep using CareSync after a
          change, the new terms apply.
        </p>
      </section>

      <section aria-labelledby="tu-contact">
        <h2 id="tu-contact">Questions</h2>
        <p>For questions about these terms, use the <a routerLink="/contact">Contact page</a>.</p>
      </section>
    </app-legal-page>
  `,
})
export class TermsOfUseComponent {}
