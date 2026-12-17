import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AudienceContent, AudiencePageComponent } from './audience-page.component';

/** /for-patients */
@Component({
  selector: 'app-for-patients',
  standalone: true,
  imports: [AudiencePageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-audience-page [content]="content" />`,
})
export class ForPatientsComponent {
  readonly content: AudienceContent = {
    eyebrow: 'Nadiva for patients',
    heading: 'See a verified doctor from home, and keep your health in one place.',
    intro: 'Find the right specialist by describing your problem, book and pay online, consult by video, and keep prescriptions, lab reports and vitals together. Free to join.',
    signUpLabel: 'Create a free account',
    featuresTitle: 'What you can do',
    features: [
      { icon: 'fa-solid fa-magnifying-glass', title: 'Find the right doctor', body: 'Describe what is wrong in your own words and Nadiva suggests the specialty and doctors. Or filter by specialization, city, gender and verification.', guide: 'find-and-book-a-doctor' },
      { icon: 'fa-solid fa-robot', title: 'Book by chatting', body: 'Tell the assistant "a skin doctor tomorrow evening". It prepares the booking; you check it and confirm. It never books or pays on its own.', guide: 'book-with-the-ai-assistant' },
      { icon: 'fa-solid fa-video', title: 'Video visits', body: 'Join from your phone or laptop. Only you and your doctor can enter the room, and nothing is recorded.', guide: 'your-video-visit' },
      { icon: 'fa-solid fa-file-prescription', title: 'Records and prescriptions', body: 'Every visit ends with a record the doctor e-signs, a prescription you can download, and a summary in plain words.', guide: 'prescriptions-and-visit-records' },
      { icon: 'fa-solid fa-flask', title: 'Lab tests, explained', body: 'Book tests online, get the report in your account, and press Explain to have the AI walk you through each result.', guide: 'lab-tests-and-reports' },
      { icon: 'fa-solid fa-heart-pulse', title: 'Track your vitals', body: 'Log blood pressure, sugar, weight and temperature, and see the trend your doctor can review with you.', guide: 'track-your-vitals' },
    ],
    stepsTitle: 'How a visit works',
    steps: [
      { title: 'Find and book', body: 'Pick a doctor and a 30-minute slot, add a reason, and pay by UPI, card or netbanking.' },
      { title: 'Tell the doctor before', body: 'Describe your problem in your own words; the AI fills the pre-visit form for you to check and send.' },
      { title: 'Consult by video', body: 'Join when the doctor starts the visit. Chat during the visit if you want to share something in writing.' },
      { title: 'Get your record', body: 'Read the signed record, download the prescription and leave feedback for the doctor.' },
    ],
    noteTitle: 'Your data stays yours',
    notePoints: [
      'Only you, and a doctor while treating you, can open your records. Every access is logged.',
      'Health details are encrypted before they are stored. Video visits are never recorded.',
      'Card and UPI details go to Razorpay, never to Nadiva\'s servers.',
      'Download all your data at any time, including a health record in the standard FHIR format.',
    ],
    noteLink: { label: 'How Nadiva protects your health data', path: '/blog/how-nadiva-protects-your-health-data' },
    faqs: [
      { q: 'Does Nadiva cost anything?', a: 'Joining is free. You pay the doctor\'s consultation fee, shown before you book, and the price of any lab tests you book.' },
      { q: 'What if I need to cancel?', a: 'You can cancel until the doctor accepts the visit. Cancelling 24 hours or more ahead refunds 100%; later, 50%. If the doctor cancels, you get 100% back. Refunds take 5 to 7 working days.' },
      { q: 'Are the doctors real and checked?', a: 'Doctors upload their degree and registration certificates, and the Nadiva team reviews them before showing the Verified badge. You can filter to see verified doctors only.' },
      { q: 'Does the AI diagnose me?', a: 'No. The AI helps you find a doctor, fills forms from your words and explains reports in plain language. Diagnosis and prescriptions come only from your doctor.' },
      { q: 'Can I use it in an emergency?', a: 'No. Call 112 or 108. If you describe emergency signs in the app, it shows these numbers straight away, but it is not an emergency service.' },
    ],
    ctaTitle: 'Ready when you are',
    ctaBody: 'Create a free account, or look around first with the shared demo patient account.',
    helpLabel: 'see "For patients"',
  };
}
