import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LegalPageComponent } from './legal-page.component';

/**
 * Public Privacy Policy. Every statement follows public/docs/caresync.md (sections 5 and 6), the retention
 * settings (app.retention.*) and the public assistant's behaviour; change them together.
 */
@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [LegalPageComponent, RouterLink],
  template: `
    <app-legal-page heading="Privacy Policy">
      <div class="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
        <p>This policy describes how Nadiva handles data today. It has not yet been reviewed by a lawyer.</p>
      </div>

      <p>
        This page explains what Nadiva collects about you, why, who receives it, how long it is kept and what you
        can do about it. It is written with India's Digital Personal Data Protection Act, 2023 in mind. Nadiva does
        not claim compliance with that Act or with any other law, standard or certification.
      </p>

      <section aria-labelledby="pp-who">
        <h2 id="pp-who">Who runs Nadiva</h2>
        <p>
          Nadiva is a telehealth web app for patients and doctors in India. It is built and maintained by
          Vikrant Chauhan, an individual developer, not a hospital or a clinic. In this policy, "we" means the person
          who runs Nadiva.
        </p>
      </section>

      <section aria-labelledby="pp-short">
        <h2 id="pp-short">In short</h2>
        <ul>
          <li>We collect what is needed to run your account, your appointments, your records and your payments.</li>
          <li>Names, mobile numbers, medical notes and chats are encrypted in our database (AES-256).</li>
          <li>Your records can be opened by you, by doctors you have booked a visit with, and by Nadiva administrators. Every access is logged.</li>
          <li>Outside services receive only what their job needs. Payment and email services never receive health data.</li>
          <li>AI on Nadiva reads and prepares; a person always confirms. The AI never diagnoses or prescribes.</li>
          <li>Video visits are not recorded.</li>
          <li>Patients can download their data at any time.</li>
        </ul>
      </section>

      <section aria-labelledby="pp-collect">
        <h2 id="pp-collect">What we collect</h2>

        <h3>Account details</h3>
        <p>
          When you sign up: first name, last name, email, mobile number, username and password, whether you are a
          patient or a doctor, and a record of when you accepted the consent to process your data and which version of
          the consent text you saw. Later you can add details such as date of birth, gender and a profile picture. If
          you sign in with Google, Google confirms your identity to us.
        </p>
        <p>
          Doctors also add their specialty, qualifications, fees and schedule, and upload certificates so that the
          Nadiva team can review them.
        </p>

        <h3>Health information</h3>
        <p>
          Appointments and their status, your answers to the pre-visit form, notes, prescriptions and medical records
          written by your doctor, lab test bookings and reports, files you upload (such as lab reports, prescriptions or
          an insurance document) and the vitals you record (blood pressure, blood sugar, weight, temperature, heart
          rate and breathing rate).
        </p>

        <h3>Payments</h3>
        <p>
          The amount, status and payment references of each booking, and refunds. Nadiva never stores full card
          numbers or CVV: you type card and UPI details into Razorpay's own payment window. Your UPI ID and the last four
          digits of your card are kept to show your payment history.
        </p>

        <h3>Messages and AI</h3>
        <p>
          Chat messages between you and your doctor about an appointment, your messages to the Nadiva AI assistant,
          saved AI chats, and files you ask the AI to explain. For each AI request we log the model used, its size in
          tokens and how long it took, together with the text of the request and answer (the text is cleared after 30
          days; see "How long we keep data").
        </p>

        <h3>Security and technical records</h3>
        <p>
          Sign-in attempts, your active sessions (device and IP address), a record of the security emails we sent, and
          an audit trail of every request to patient data: which page or record was requested, by which user, from
          which IP address, and whether it was allowed. The audit trail never contains what you typed or uploaded.
        </p>

        <h3>In your browser</h3>
        <p>
          The app keeps your sign-in, your settings (such as light or dark theme), unfinished pre-visit form drafts and
          the home-page assistant conversation in your browser's storage. Nadiva does not use advertising trackers or
          cookies. Only if you accept on the cookie banner, it counts visits to its public pages (home, the patient
          and doctor pages, help centre, blog, docs, legal pages, login and sign-up) with Vercel Web Analytics, which
          sets no cookies and records only the page address, not who you are. Pages inside your account are never
          counted. The <a routerLink="/cookies">Cookie Policy</a> lists everything stored and lets you change your
          choice. On a shared device, log out when you finish.
        </p>
      </section>

      <section aria-labelledby="pp-why">
        <h2 id="pp-why">Why we use it</h2>
        <ul>
          <li>To run your account, book appointments, hold video visits and keep your medical history in one place.</li>
          <li>To take payments and pay refunds.</li>
          <li>To protect accounts: one-time codes, new-device alerts, sign-in limits and blocking abuse.</li>
          <li>To provide the AI features you choose to use.</li>
          <li>To review doctors before they are marked Verified.</li>
          <li>To find and fix problems.</li>
        </ul>
        <p>
          We use your data on the basis of the consent you give when you create an account. We do not sell your data
          and we do not use it for advertising.
        </p>
      </section>

      <section aria-labelledby="pp-access">
        <h2 id="pp-access">Who can see your records</h2>
        <ul>
          <li><strong>You.</strong> A patient sees only their own records.</li>
          <li><strong>Your doctors.</strong> A doctor can open a patient's records only while treating them, which means the patient has an appointment with that doctor that was not rejected or cancelled. A record the doctor has not yet signed is visible only to the doctor who is writing it.</li>
          <li><strong>Nadiva administrators,</strong> the people who run Nadiva, for support, doctor verification and keeping the service safe.</li>
        </ul>
        <p>
          Every request to patient data is recorded in the audit trail, including refused ones. For doctors, the
          details on your profile (such as name, specialty, qualifications and fees) are shown to patients so that they
          can choose and book you.
        </p>
      </section>

      <section aria-labelledby="pp-services">
        <h2 id="pp-services">Outside services we use</h2>
        <p>Nadiva relies on a few outside services. Each one receives only what its job needs.</p>
        <ul>
          <li><strong>Neon (database):</strong> stores all records. Health fields are encrypted with AES-256-GCM before they leave the Nadiva server, and Neon never receives the encryption key.</li>
          <li><strong>Redis (cache):</strong> short-term data such as slot holds, usage limits and AI chat memory. Values are encrypted, and AI chat memory expires after 24 hours.</li>
          <li><strong>Supabase Storage (files):</strong> the files you upload, such as medical files, certificates and profile pictures, in a private store. Files open only through links that expire within minutes, or through a download that checks your access again.</li>
          <li><strong>Groq (text AI):</strong> the messages you type to the AI and the minimum facts it needs to answer (for example name, age, gender and vitals; for a doctor, finalised visit notes of their own patient). It never receives your phone number, email, address, date of birth or anything about other patients.</li>
          <li><strong>Google Gemini (reading PDFs and images):</strong> only the file you asked it to explain or scan. For administrators, doctors' certificates already stored in Nadiva.</li>
          <li><strong>Razorpay (payments and refunds):</strong> the amount, currency, an internal receipt number and a general description such as "Appointment Booking Payment". It never receives the reason for your visit or any health data.</li>
          <li><strong>LiveKit (video):</strong> live audio and video during the visit, a room name made of the appointment number and a random id, and each participant's id and display name. Visits are not recorded.</li>
          <li><strong>Resend (email):</strong> your email address, name, one-time codes and new-device alerts. We send only account-security emails; appointment updates stay inside the app.</li>
          <li><strong>Google sign-in:</strong> only if you choose it, to check the sign-in token Google gives us. Google receives no health data from Nadiva.</li>
          <li><strong>Render and Vercel (hosting):</strong> Render runs the Nadiva server, which processes requests in memory; its logs never contain what you typed or uploaded. Vercel serves the web app's files and counts visits to the public pages (see "In your browser"); it receives no patient data.</li>
        </ul>
        <p>
          For the technical detail, see
          <a href="/docs#6-where-patient-data-goes-privacy-by-design">where patient data goes</a>
          in the technical overview.
        </p>
      </section>

      <section aria-labelledby="pp-ai">
        <h2 id="pp-ai">AI features</h2>
        <p>
          AI on Nadiva reads and prepares; a person always confirms, pays or signs. The AI never diagnoses or
          prescribes, and its answers are labelled. Before every AI step that reads your data, Nadiva checks that you
          are allowed to see that data. AI features have usage limits per user, and every AI call is logged.
        </p>

        <h3>The assistant on the home page</h3>
        <p>
          Visitors can ask the "Ask Nadiva" assistant questions about Nadiva, or have one lab report explained,
          without an account. The conversation stays in your browser, and the call is logged without its text. A
          report you upload there is used for that answer only and is not stored. Your IP address is used to apply an
          hourly limit per visitor. Please do not type your name, phone number or other personal details into it.
        </p>
      </section>

      <section aria-labelledby="pp-retention">
        <h2 id="pp-retention">How long we keep data</h2>
        <div class="mt-4 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table class="w-full text-left text-sm">
            <caption class="sr-only">How long each kind of data is kept</caption>
            <thead class="bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
              <tr>
                <th scope="col" class="px-4 py-3 font-semibold">Data</th>
                <th scope="col" class="px-4 py-3 font-semibold">Kept for</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 dark:divide-gray-800">
              @for (row of retention; track row.data) {
                <tr>
                  <th scope="row" class="px-4 py-3 align-top font-medium text-gray-900 dark:text-gray-100">{{ row.data }}</th>
                  <td class="px-4 py-3 align-top">{{ row.kept }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <p>
          The automatic clean-up runs every night. It never deletes medical records, appointments, payments or the
          audit trail, and a signed medical record cannot be changed.
        </p>
      </section>

      <section aria-labelledby="pp-security">
        <h2 id="pp-security">How we protect it</h2>
        <ul>
          <li>Names, mobile numbers, medical notes and chats are encrypted in the database (AES-256). Cached data and AI texts are encrypted too.</li>
          <li>All traffic uses HTTPS. Video visits are encrypted in transit, and only the doctor and patient of the visit can join.</li>
          <li>Files are kept in a private store and open only through links that expire within minutes.</li>
          <li>Sessions end after 1 hour without activity or 24 hours in total. A sign-in from a new device sends an email alert, and you can see and sign out your other devices.</li>
          <li>Sign-ins are rate-limited, and administrators need a second one-time code to sign in.</li>
        </ul>
        <p>
          No online service is perfectly secure. If you think your account or data has been misused, tell us through the
          <a routerLink="/contact">Contact page</a>.
        </p>
      </section>

      <section aria-labelledby="pp-rights">
        <h2 id="pp-rights">Your choices and rights</h2>
        <ul>
          <li><strong>Get a copy:</strong> patients can download their data from their profile ("Download My Data"), including a health record in FHIR format and their saved AI chats.</li>
          <li><strong>Correct it:</strong> you can update your profile details yourself. A signed medical record cannot be changed; if you think one is wrong, tell us through the <a routerLink="/contact">Contact page</a>.</li>
          <li><strong>Control AI chats and payment methods:</strong> saved AI chats can be renamed, deleted one by one or all at once, and saved payment methods can be forgotten.</li>
          <li><strong>Withdraw consent or delete your account:</strong> ask through the <a routerLink="/contact">Contact page</a>. Some records, such as signed medical records and payments, may need to be kept; we will tell you what can and cannot be deleted.</li>
        </ul>
      </section>

      <section aria-labelledby="pp-demo">
        <h2 id="pp-demo">Demo accounts</h2>
        <p>
          The "Try the demo" patient and doctor accounts are shared accounts filled with sample data. Anyone can use
          them, and everyone using them sees the same data. Do not enter real personal or health information into a demo account.
        </p>
      </section>

      <section aria-labelledby="pp-adults">
        <h2 id="pp-adults">Children</h2>
        <p>Nadiva is meant for adults (18 and over). Please do not create an account for a child.</p>
      </section>

      <section aria-labelledby="pp-changes">
        <h2 id="pp-changes">Changes to this policy</h2>
        <p>
          When this policy changes, we will update this page and the date at the top. When the consent text shown at
          sign-up changes, new accounts are asked to accept the new version.
        </p>
      </section>

      <section aria-labelledby="pp-contact">
        <h2 id="pp-contact">Questions and requests</h2>
        <p>
          For questions about this policy or a request about your data, use the
          <a routerLink="/contact">Contact page</a>. See also the <a routerLink="/terms">Terms of Use</a>.
        </p>
      </section>
    </app-legal-page>
  `,
})
export class PrivacyPolicyComponent {
  readonly retention = [
    { data: 'AI chat memory (what the assistant remembers during a conversation)', kept: '24 hours' },
    { data: 'Saved AI chats', kept: 'Deleted after 90 days without use. You can delete them earlier.' },
    { data: 'Text of AI requests and answers in the AI log', kept: '30 days. Usage numbers (model, size, time taken) are kept.' },
    { data: 'Chat between doctor and patient', kept: 'Deleted when the doctor completes the visit' },
    { data: 'One-time codes and password reset links', kept: '1 day after they are used or expire' },
    { data: 'Sign-in attempts', kept: '90 days' },
    { data: 'Record of security emails sent', kept: '30 days' },
    { data: 'Links that open your files', kept: 'Expire within minutes' },
    { data: 'Report uploaded to the home-page assistant', kept: 'Not stored; used for that answer only' },
    { data: 'Account, appointments, medical records, payments and the audit trail', kept: 'Kept. The automatic clean-up does not delete them.' },
  ];
}
