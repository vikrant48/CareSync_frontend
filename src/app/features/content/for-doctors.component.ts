import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AudienceContent, AudiencePageComponent } from './audience-page.component';

/** /for-doctors */
@Component({
  selector: 'app-for-doctors',
  standalone: true,
  imports: [AudiencePageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-audience-page [content]="content" />`,
})
export class ForDoctorsComponent {
  readonly content: AudienceContent = {
    eyebrow: 'Nadiva for doctors',
    heading: 'Consult online, with less typing and every fact cited.',
    intro: 'Patients find you by specialty or by describing their problem. Nadiva prepares a brief before each visit, drafts your notes from dictation and keeps the paperwork in order. You review, decide and sign.',
    signUpLabel: 'Sign up as a doctor',
    featuresTitle: 'What you get',
    features: [
      { icon: 'fa-solid fa-certificate', title: 'A verified profile', body: 'Your specialty, fee, languages, education and experience, with a Verified badge once the Nadiva team has checked your certificates.', guide: 'join-as-a-doctor' },
      { icon: 'fa-solid fa-clipboard-user', title: 'Know the patient before the call', body: 'Patients fill a pre-visit form in their own words. You get it with an AI summary, plus a one-screen brief of your next patient.', guide: 'run-a-consultation' },
      { icon: 'fa-solid fa-microphone', title: 'Notes from your voice', body: 'Dictate, and the AI scribe drafts the SOAP note. Speech is turned into text in your browser; every AI field is marked for you to check.', guide: 'run-a-consultation' },
      { icon: 'fa-solid fa-user-doctor', title: 'A co-pilot that cites', body: 'Ask about one of your own patients. Each fact in the answer comes with its source and date, so you can verify it.', guide: 'clinical-co-pilot' },
      { icon: 'fa-solid fa-file-signature', title: 'E-signed records', body: 'Preview the full record and sign by drawing or with your saved signature. Signed records are locked, and patients only ever see signed versions.', guide: 'run-a-consultation' },
      { icon: 'fa-solid fa-indian-rupee-sign', title: 'Schedule and earnings', body: 'See today\'s visits and calendar, block dates with Leave Management, and track earnings after refunds.', guide: 'availability-and-leave' },
    ],
    stepsTitle: 'How to join',
    steps: [
      { title: 'Sign up', body: 'Create a doctor account and verify your email with a six-digit code.' },
      { title: 'Complete your profile', body: 'Add your specialty, consultation fee, languages, education and experience.' },
      { title: 'Upload certificates', body: 'Upload your degree and registration certificates under Medical Certificates.' },
      { title: 'Get verified', body: 'The Nadiva team reviews your details and marks you Verified. Then patients can book you.' },
    ],
    noteTitle: 'AI that supports you, never decides for you',
    notePoints: [
      'The AI drafts; you review every field and e-sign. Drafts are never shown to patients.',
      'The co-pilot sees only patients you are treating, and every lookup is logged.',
      'Patients\' phone numbers, emails, addresses and dates of birth are never sent to the AI.',
      'Emergency warning signs are caught by fixed rules before any AI runs.',
    ],
    noteLink: { label: 'Why Nadiva\'s AI never acts without a person', path: '/blog/why-our-ai-never-books-without-you' },
    faqs: [
      { q: 'How do patients find me?', a: 'Through search by specialty, name and city, through the AI symptom search, which suggests a specialty from the patient\'s own words, and through the AI booking assistant.' },
      { q: 'When can patients book me?', a: 'In 30-minute slots between 9:00 and 13:00 and between 14:00 and 18:00. Block the dates you are away in Leave Management, and patients cannot book them.' },
      { q: 'Do I set my own fee?', a: 'Yes. You set your consultation fee in your profile. Patients see it before they book and pay online through Razorpay.' },
      { q: 'What happens when a visit is cancelled?', a: 'Refunds follow fixed rules and run automatically. If you cancel, the patient gets a full refund. Earnings show each visit after refunds.' },
      { q: 'Is the video call recorded?', a: 'No. The room opens for you and your patient only, from 10 minutes before the start time to 45 minutes after it, and nothing is recorded.' },
    ],
    ctaTitle: 'See the doctor workspace for yourself',
    ctaBody: 'Sign up to start verification, or open the shared demo doctor account to look around first.',
    helpLabel: 'see "For doctors"',
  };
}
