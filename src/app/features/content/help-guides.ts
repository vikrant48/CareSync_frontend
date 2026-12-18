import { ContentEntry } from './content-kit';

export type HelpCategory = 'start' | 'patients' | 'doctors' | 'account';

export interface HelpGuide extends ContentEntry {
  category: HelpCategory;
  /** Extra words people might search for that the title does not contain */
  keywords: string;
}

export const HELP_CATEGORIES: { id: HelpCategory; label: string; icon: string; intro: string }[] = [
  { id: 'start', label: 'Getting started', icon: 'fa-solid fa-flag-checkered', intro: 'Create an account, sign in, or look around first.' },
  { id: 'patients', label: 'For patients', icon: 'fa-solid fa-user', intro: 'Booking, payments, video visits, records and lab tests.' },
  { id: 'doctors', label: 'For doctors', icon: 'fa-solid fa-user-doctor', intro: 'Verification, availability, consultations and earnings.' },
  { id: 'account', label: 'Account, privacy and safety', icon: 'fa-solid fa-shield-halved', intro: 'Your devices, your data and emergencies.' },
];

/** Date the guides were last checked against the app */
const CHECKED = '2026-12-18';

/**
 * The help centre. Each guide describes the app as it works today, using the exact button and page names.
 * When a screen changes, update its guide and its `updated` date (and the date in sitemap.xml).
 */
export const HELP_GUIDES: HelpGuide[] = [
  // ---------- Getting started ----------
  {
    slug: 'create-an-account',
    category: 'start',
    title: 'Create a free account',
    summary: 'Sign up as a patient or a doctor with your email or Google, and verify your email address.',
    keywords: 'sign up register join new account email code otp google',
    updated: CHECKED,
    body: `
Nadiva is free to join. Patients pay only for the visits and lab tests they book.

## Sign up with email
1. Open [Create account](/register) and choose **Patient** or **Doctor**.
2. Fill in your details and choose a password.
3. Read the consent text and tick the box to accept it. Nadiva records when you accepted and which version you saw.
4. We email you a six-digit code. Enter it to verify your email address. Check your spam folder if it does not arrive within a few minutes.

## Sign up with Google
On the first two steps you can use the **Google** button instead. Your email is then already verified, so there is no code to enter.

## What happens next
- **Patients** land on their dashboard and can [book a doctor](/help/find-and-book-a-doctor) straight away.
- **Doctors** complete their profile and wait for the Nadiva team to verify them. See [Join as a doctor and get verified](/help/join-as-a-doctor).

> Just looking? You can [try the demo accounts](/help/try-the-demo-accounts) without signing up.
`,
  },
  {
    slug: 'sign-in-and-reset-password',
    category: 'start',
    title: 'Sign in and reset your password',
    summary: 'Log in with your username and password or with Google, and reset a forgotten password yourself.',
    keywords: 'login log in forgot password reset locked out google',
    updated: CHECKED,
    body: `
## Sign in
Open [Log in](/login) and enter your username and password, or use the **Google** button if you signed up with Google.

After several wrong attempts, sign-in is paused for a while to protect your account. Wait a few minutes and try again.

## Forgot your password
1. Open [Forgot password](/reset-password).
2. Enter the email address on your account. We send you a 6-digit code.
3. Enter the code and choose a new password.

Changing your password signs you out on every other device, so anyone using an old session is logged out.

## How long you stay signed in
For your safety, Nadiva signs you out after **1 hour without activity**, and after **24 hours** in any case. You can see and sign out your other devices in **Settings → Signed-in devices**. See [Keep your account secure](/help/keep-your-account-secure).
`,
  },
  {
    slug: 'try-the-demo-accounts',
    category: 'start',
    title: 'Try Nadiva with the demo accounts',
    summary: 'Look around as a patient or a doctor without signing up, using the shared demo accounts on the home page.',
    keywords: 'demo trial test try without account sample patientdemo doctordemo',
    updated: CHECKED,
    body: `
The [home page](/home) has two buttons: **Try as a patient** and **Try as a doctor**. Each signs you in to a shared demo account in one click.

## What you can do
Almost everything a normal account can: search doctors, chat with the AI assistant, open the dashboards and walk through a booking up to the payment step.

## What is switched off
Because everyone uses the same demo accounts:
- the password, profile, photo and contact details cannot be changed;
- the list of signed-in devices is always empty (it would show other visitors);
- data download is turned off.

> Other visitors use the same accounts, so never enter real health information in them. When you are ready, [create your own free account](/help/create-an-account).
`,
  },

  // ---------- Patients ----------
  {
    slug: 'find-and-book-a-doctor',
    category: 'patients',
    title: 'Find and book a doctor',
    summary: 'Search by problem or specialty, pick a time slot, pay online and confirm your booking.',
    keywords: 'book appointment search doctor specialist slot schedule consultation find',
    updated: CHECKED,
    body: `
## Find a doctor
Open **Book Appointment** in the menu. You can:
- **Describe your problem** in your own words, for example "itchy rash on my arm for a week", and press **Find doctors with AI**. Nadiva suggests the right specialty and shows matching doctors.
- **Filter** by specialization, doctor name, gender, location and verification.
- Open **Saved** to see doctors you marked with the heart.

Each card shows the doctor's specialty, fee, experience and city.

## Book a slot
1. Press **View & Book Appointment** on a doctor's card.
2. Choose a date and a free time slot. Slots are 30 minutes long, between 9:00 and 13:00 and between 14:00 and 18:00.
3. Add a short reason for the visit.
4. Pay online (see [Pay for a visit](/help/payments-cancellations-and-refunds)).
5. Open the appointment and press **Confirm Booking**.

While you are paying, the slot is held for you for a few minutes so nobody else can take it.

## Limits that keep slots fair
You can have one upcoming visit with each doctor and five upcoming visits in total, and you can book up to 90 days ahead.

## Urgent but not an emergency?
Press **Emergency Booking** to see doctors who can see you soonest. In a real emergency, call **112** instead. See [Emergencies](/help/emergencies).
`,
  },
  {
    slug: 'book-with-the-ai-assistant',
    category: 'patients',
    title: 'Book with the AI assistant',
    summary: 'Ask in plain words, pick a doctor from the cards, and confirm. The assistant never books or pays on its own.',
    keywords: 'ai chat assistant chatbot nadiva ai book by chat reschedule cancel saved chats',
    updated: CHECKED,
    body: `
The round robot button at the bottom right of every page opens the **Nadiva AI Assistant**.

## Book by chatting
1. Type what you need, for example "I need a skin doctor for an itchy rash" or "a cardiologist next Monday morning".
2. The assistant shows doctor cards with each doctor's earliest free slot.
3. Tap a card. A confirmation card appears with the doctor, date, time and fee.
4. Add a reason and press **Confirm & Pay Now**, or **Change Slot** to pick another time.

Nothing is booked until you press **Confirm & Pay Now** and the payment succeeds. The assistant can also show your appointments and prepare a reschedule or cancellation, which you confirm the same way.

## Your saved chats
Chats are saved under **Recent Chats** so you can continue them on any device. You can rename or delete a chat, or delete them all. Chats you do not open for 90 days are deleted automatically.

> The assistant gives general information, not a diagnosis. If you describe signs of an emergency, it shows emergency numbers straight away. See [Emergencies](/help/emergencies).
`,
  },
  {
    slug: 'payments-cancellations-and-refunds',
    category: 'patients',
    title: 'Payments, cancellations and refunds',
    summary: 'How you pay, when you can cancel, how much is refunded and how long refunds take.',
    keywords: 'pay payment upi card netbanking razorpay receipt cancel refund money back fee',
    updated: CHECKED,
    body: `
## Paying
Payments go through **Razorpay**: UPI, cards and netbanking. You type your card or UPI details in Razorpay's window, so they never reach Nadiva's servers. The price always comes from Nadiva, so it cannot change during checkout.

If you close the payment window, the booking is cancelled and the slot is freed. Every payment and its receipt are listed under **Payments**.

## Cancelling
Open the appointment and press **Cancel Appointment**. You can cancel until the doctor accepts the visit. Before you confirm, Nadiva shows exactly how much will be refunded.

## How much is refunded

| Situation | Refund |
|---|---|
| The doctor or clinic cancels | 100% |
| You cancel 24 hours or more before the visit | 100% |
| You cancel less than 24 hours before the visit | 50% |
| You miss the visit (no-show), or the visit is completed | No refund |

Refunds are processed automatically and reach your account in **5 to 7 working days**. The **Payments** page shows the refunded amount and the reason.

If a payment arrives after the booking was already released, it is refunded in full.
`,
  },
  {
    slug: 'your-video-visit',
    category: 'patients',
    title: 'Before and during your video visit',
    summary: 'Fill in the pre-visit form, check your camera, and join the video call when the doctor starts the visit.',
    keywords: 'video call consultation join waiting room camera microphone intake pre-visit form chat',
    updated: CHECKED,
    body: `
## 1. The doctor accepts
After you confirm your booking, the doctor accepts the visit. You see this on the appointment page.

## 2. Fill in the pre-visit form
Press **Fill Pre-Intake Form Now**. Describe your problem in your own words; the AI turns it into a draft form that you check, correct and submit. You can also choose **Fill Intake with Doctor** to do it together during the visit.

## 3. Get ready
- Press **Check Camera & Mic** to test your devices.
- Press **Join Waiting Room** a few minutes early.
- **Chat with Doctor** lets you send a message before and during the visit.

## 4. Join the call
When the doctor starts the visit, press **Join Video Consultation**. The video room opens from 10 minutes before the start time until 45 minutes after it. Only you and your doctor can join, and **nothing is recorded**.

## Tips
- Use Chrome, Edge or Safari, and allow the camera and microphone when asked.
- A quiet room with good light helps the doctor see and hear you.
- If the call drops, press **Join Video Consultation** again.

The consultation chat is deleted when the visit is completed. Your medical record stays. See [Prescriptions and visit records](/help/prescriptions-and-visit-records).
`,
  },
  {
    slug: 'prescriptions-and-visit-records',
    category: 'patients',
    title: 'Prescriptions and visit records',
    summary: 'Where to find your prescription, the doctor\'s signed record and the plain-words visit summary.',
    keywords: 'prescription medical record report summary after visit soap download pdf history',
    updated: CHECKED,
    body: `
After the visit, the doctor writes your medical record and **e-signs** it. Once signed, the record is final and cannot be changed.

## Where to find it
Open **My Appointments** and then the visit. There you can see:
- the doctor's record and prescription, which you can download as a PDF. It shows the doctor's signature, name, and the date and time they signed;
- a **visit summary** in plain words, written by Nadiva AI from the signed record. It explains what was found and what to do next, but the doctor's record is what counts.

You only ever see the signed record, never a draft.

## Your history in one place
- **Dashboard → AI health brief** shows your next appointment, what to do and any new lab reports.
- **Reports** shows your visits, spending and appointment history over time.

## Leave feedback
After a completed visit, use **Feedback** to rate the doctor. Ratings appear on doctors' cards.
`,
  },
  {
    slug: 'lab-tests-and-reports',
    category: 'patients',
    title: 'Book lab tests and understand your report',
    summary: 'Book tests online, get the report in your account and have the AI explain it in plain words.',
    keywords: 'lab test blood test booking report explain results reference range diagnostics',
    updated: CHECKED,
    body: `
## Book a test
1. Open **Lab Tests** and choose one or more tests. Prices are shown before you pay.
2. Pay online. Your booking appears under **My Lab Bookings**, with a receipt.

## Get your report
When the report is ready, it is attached to the booking in **My Lab Bookings**. Files are stored privately and open through short-lived secure links.

## Understand it
Press **Explain** on a booking with a report. Nadiva AI reads the report and explains each result in plain words: what was measured, whether it is inside the usual range, and what to ask your doctor.

You can also try this without an account: the **Ask Nadiva** assistant on the [home page](/home) explains one lab report and keeps nothing afterwards.

> The explanation is general information, not a diagnosis. Show your report to a doctor, especially if anything is outside the usual range. Our blog post [How to read your lab report](/blog/how-to-read-your-lab-report) explains reference ranges.
`,
  },
  {
    slug: 'track-your-vitals',
    category: 'patients',
    title: 'Track your vitals',
    summary: 'Log blood pressure, sugar, weight and temperature, and see the trend over time.',
    keywords: 'vitals blood pressure bp sugar glucose weight temperature trend chart log',
    updated: CHECKED,
    body: `
Open **Health Vitals** and press **Log New Vitals** to record:
- blood pressure,
- blood sugar,
- weight,
- body temperature.

Each reading is dated. The charts show your trend over the last days or weeks, so you and your doctor can spot changes.

## Who sees your vitals
Only you, and a doctor while they are treating you. A doctor sees recent vitals when preparing for your visit, and the doctor's AI co-pilot cites the date of each reading it mentions.

> A single high or low reading can have many causes. If a reading worries you, book a doctor. If you feel very unwell, see [Emergencies](/help/emergencies).
`,
  },

  // ---------- Doctors ----------
  {
    slug: 'join-as-a-doctor',
    category: 'doctors',
    title: 'Join as a doctor and get verified',
    summary: 'Sign up, complete your profile and upload certificates. The Nadiva team checks them and marks you Verified.',
    keywords: 'doctor register verification verified badge certificate registration profile fees qualifications',
    updated: CHECKED,
    body: `
## 1. Sign up
[Create an account](/register) as a **Doctor** and verify your email with the six-digit code.

## 2. Complete your profile
Open **Profile** and add:
- your specialization, consultation fee and languages;
- **Education & Qualifications** and **Professional Experience**;
- **Medical Certificates**: press **Upload Certificate** for your degree and registration certificates.

A complete profile with a photo helps patients choose you.

## 3. Verification
The Nadiva team reviews your details and certificates. An AI check helps read the certificate, but a person makes the decision. Once approved, your profile shows the **Verified** badge, and patients can filter for verified doctors.

Questions about the review? Use the [Contact](/contact) page.
`,
  },
  {
    slug: 'availability-and-leave',
    category: 'doctors',
    title: 'Your availability, schedule and leave',
    summary: 'How booking slots work, where to see your day, and how to block dates when you are away.',
    keywords: 'schedule slots availability hours leave holiday time off calendar',
    updated: CHECKED,
    body: `
## Booking slots
Patients book 30-minute slots between **9:00 and 13:00** and between **14:00 and 18:00**. A slot that is already taken, or is too close to another visit, is not offered.

## Your day
- **Dashboard** shows today's appointments, your patients, pending reports and a calendar.
- **My Schedule** lists the day's visits with their status; you can search by patient name, phone or appointment ID.
- **Appointments** lists every visit, with filters for status and date.

## Taking time off
Open **Leave Management**, choose the dates and leave type, add a reason and press **Apply Leave**. Patients cannot book you on those dates, and the booking pages show when you are back. You can cancel an upcoming leave at any time.

> Have visits already booked on those dates? Cancel or reschedule them first. Patients get a full refund when the doctor cancels.
`,
  },
  {
    slug: 'run-a-consultation',
    category: 'doctors',
    title: 'Run a consultation from booking to e-signature',
    summary: 'Accept the visit, review the pre-visit form, consult by video, write the record with the AI scribe and e-sign it.',
    keywords: 'consultation workflow accept start video soap scribe dictation medical record e-sign signature draw saved complete intake',
    updated: CHECKED,
    body: `
Open the appointment from **Appointments**. The buttons change with each stage.

## 1. Accept or reject
Press **Accept Appointment** (or **Reject Appointment**). At any time, **Brief my next patient** in the AI assistant gives a one-screen summary of your next patient, labelled "Verify in chart".

## 2. Pre-visit form
The patient fills in the pre-visit form. Press **View Pre-Intake Summary** to read it and the AI summary of it.

## 3. Start the visit
When the patient is in the waiting room, press **Start Consultation**, then **Join Video**. Use **Chat with Patient** for messages. The video room is open from 10 minutes before the start time to 45 minutes after it, and nothing is recorded.

## 4. Write the record
Press **Proceed to Medical Record Stage**. Then either:
- **Add / Edit Medical Record** to write it yourself, or
- **Ambient AI Scribe Assistant**: dictate or paste your notes, and the AI drafts the SOAP sections. Speech is turned into text in your browser; no audio is sent.

Every AI-written field is marked for you to check. Empty fields stay empty rather than being invented.

## 5. Sign and complete
Press **Move to Complete & Review**, then **Preview & E-Sign Visit**. Check the full record, then sign: choose **Saved** to use your saved signature, or **Draw** to sign with your mouse, finger or stylus. Tick **Save this signature for future visits** to reuse it next time. The visit is completed and the record is locked; the patient then sees it with a plain-words summary, and their prescription PDF shows your signature, name, and the date and time you signed.
`,
  },
  {
    slug: 'clinical-co-pilot',
    category: 'doctors',
    title: 'Use the clinical co-pilot',
    summary: 'Ask about one of your own patients and get answers that cite the record and date of each fact.',
    keywords: 'copilot co-pilot ai assistant patient summary history vitals @ mention clinical',
    updated: CHECKED,
    body: `
Open the AI assistant (the robot button) while signed in as a doctor. It becomes the **Clinical AI Assistant**.

## Ask about a patient
1. Press **@ Patient** or type **@** in the message box, and pick a patient. Only your own patients are listed.
2. Ask, for example, "Summarise this patient's history and vitals" or "Any blood-pressure trend?".
3. Each fact in the answer carries its source and date, so you can check it. Missing data is reported as missing.

You can also ask about **Today's schedule** or press **Brief my next patient**.

## What the co-pilot can and cannot see
- It reads only patients you are treating; every lookup is checked and recorded in an audit log.
- It never receives the patient's phone number, email, address or date of birth.
- It cannot change anything: it reads and drafts, and you decide.

> The co-pilot supports your judgement; it does not replace the chart or your examination.
`,
  },
  {
    slug: 'earnings-and-refunds-for-doctors',
    category: 'doctors',
    title: 'Earnings and refunds',
    summary: 'What the Earnings page shows, and how cancellations affect what a visit earned.',
    keywords: 'earnings income revenue payout money fee refund doctor',
    updated: CHECKED,
    body: `
Open **Earnings** to see:
- this month's and all-time earnings, net of refunds;
- the number of paid visits and the amount refunded;
- a monthly chart for the last 12 months;
- a list of recent paid visits.

## Refunds
If a visit is cancelled, the refund rules apply automatically (see [Payments, cancellations and refunds](/help/payments-cancellations-and-refunds)), and Earnings shows the visit after the refund. If you cancel a visit, the patient gets a full refund.

## Payouts
Earnings are shown for your information. Patients pay Nadiva, and payouts to doctors are handled by Nadiva outside the app.
`,
  },

  // ---------- Account, privacy and safety ----------
  {
    slug: 'keep-your-account-secure',
    category: 'account',
    title: 'Keep your account secure',
    summary: 'See your signed-in devices, sign out the ones you do not know, and what new-device alerts mean.',
    keywords: 'security devices sessions sign out logout alert new device password hacked',
    updated: CHECKED,
    body: `
## Signed-in devices
Open **Settings → Signed-in devices**. You see every browser where you are signed in. Press **Sign out** next to one, or sign out all other devices at once. The device is signed out immediately, including any open chat or video page.

## New-device alerts
When someone signs in to your account from a new device, we email you. If it was not you:
1. Sign out that device in **Settings → Signed-in devices**.
2. Change your password (**Change Password** in the menu). This also signs out every other device.
3. Tell us through the [Contact](/contact) page.

## Good habits
- Use a password you do not use anywhere else.
- Never share a one-time code. Nadiva will never ask for your password or a code.
- Sign out on shared computers.
`,
  },
  {
    slug: 'download-or-delete-your-data',
    category: 'account',
    title: 'Download or delete your data',
    summary: 'Get a copy of everything Nadiva holds about you, manage your saved chats, or ask for your account to be deleted.',
    keywords: 'download my data export fhir privacy delete account remove data gdpr dpdp',
    updated: CHECKED,
    body: `
## Download your data
Patients: open **Profile** and press **Download My Data**. You get a copy of your data, including a health record in the standard **FHIR** format that other health apps can read, and your saved AI chats.

## Control your AI chats
In the AI assistant, rename or delete any saved chat, or press **Delete all**. Chats unused for 90 days are deleted automatically.

## Delete your account
Ask through the [Contact](/contact) page, writing from your account's email address. Some records, such as signed medical records and payments, may need to be kept; we tell you what can and cannot be deleted.

The [Privacy Policy](/privacy) explains what we keep, why, and who processes it.
`,
  },
  {
    slug: 'emergencies',
    category: 'account',
    title: 'Emergencies: what to do and what Nadiva does',
    summary: 'Nadiva is not an emergency service. Call 112. Here is how the app responds to emergency symptoms.',
    keywords: 'emergency urgent chest pain ambulance 112 108 tele-manas 14416 suicide crisis mental health',
    updated: CHECKED,
    body: `
> **In a medical emergency, call 112 (ambulance 108) or go to the nearest emergency room. Do not wait for an online appointment.** For mental-health support, call Tele-MANAS on **14416**, free, at any time.

## What Nadiva does
If you describe signs of an emergency in the AI assistant, the symptom search or the pre-visit form, such as chest pain spreading to the arm or trouble breathing, Nadiva:
- shows an emergency notice with **112** and **108** call buttons;
- offers **Emergency booking** and doctors who can see you soonest;
- for signs of a mental-health crisis, shows crisis lines first.

These checks run before any AI and work even if the AI is unavailable. They are a safety net, not a diagnosis: if you feel you are in danger, call 112 even if the app shows nothing.

Read more: [When to go to the emergency room instead of booking online](/blog/when-to-go-to-the-emergency-room).
`,
  },
];

export function findHelpGuide(slug: string | null | undefined): HelpGuide | undefined {
  return HELP_GUIDES.find((guide) => guide.slug === slug);
}
