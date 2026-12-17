import { ContentEntry } from './content-kit';

export interface BlogPost extends ContentEntry {
  /** First published, YYYY-MM-DD */
  published: string;
  author: string;
  tag: 'Health basics' | 'Using Nadiva' | 'Privacy and safety' | 'Product';
  /** Health posts get a "general information, not medical advice" note */
  medical: boolean;
}

const AUTHOR = 'Vikrant Chauhan';

/**
 * Blog posts, newest first. Health posts give general information only and always point to a doctor and, where
 * relevant, to emergency numbers. Add a post at the top, then add its address to public/sitemap.xml.
 */
export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'when-to-go-to-the-emergency-room',
    title: 'When to go to the emergency room instead of booking online',
    summary: 'Online visits suit many problems, but some symptoms need help within minutes. The warning signs, and the numbers to call in India.',
    published: '2026-12-18',
    updated: '2026-12-18',
    author: AUTHOR,
    tag: 'Health basics',
    medical: true,
    body: `
> **If you think someone's life is in danger, call 112 now** (ambulance 108). For a mental-health crisis, call Tele-MANAS on **14416**, free, at any time.

Video consultations are a good fit for many health problems. They are not a good fit when minutes matter, because a doctor on a screen cannot examine you, give oxygen or start treatment. This post lists the warning signs that mean you should go to an emergency room or call an ambulance instead.

## Warning signs that need emergency care
- **Chest pain or pressure**, especially if it spreads to the arm, jaw, neck or back, or comes with sweating, breathlessness, nausea or light-headedness.
- **Signs of a stroke**: a face that droops on one side, weakness or numbness in an arm or leg, slurred or confused speech, sudden loss of vision or balance. Note the time the signs started; it matters for treatment.
- **Severe difficulty breathing**, lips or face turning blue or grey, or being unable to speak in full sentences.
- **Fainting**, being hard to wake, sudden confusion, or a **seizure**.
- **A sudden, very severe headache**, unlike any before.
- **Severe bleeding** that does not stop with firm pressure, or a serious injury.
- **Swelling of the face, lips or throat**, or trouble swallowing or breathing after a food, medicine or sting.
- **Severe pain in the belly**, especially if it is sudden or comes with vomiting blood or black stools.
- **High fever with a stiff neck**, a rash that does not fade when pressed, or confusion.
- **Poisoning or an overdose**, even if the person seems fine for now.
- **Thoughts of ending your life or harming yourself or others.**

In children, also watch for fast or very hard breathing, unusual drowsiness, a baby who will not feed, and signs of dehydration such as no wet nappies for many hours.

This list is not complete. If something feels seriously wrong, trust that feeling and get help.

## Numbers to call in India
| Number | For |
|---|---|
| **112** | National emergency number: police, fire and medical |
| **108** | Ambulance in most states |
| **14416** | Tele-MANAS, the free national mental-health helpline |

## When an online visit is a good choice
- Skin problems, mild fever, colds, and stomach upsets without warning signs.
- Questions about a lab report or an ongoing condition.
- Follow-up after a visit, and medicine reviews.
- Mental-health support when you are not in immediate danger.

If you are unsure, starting with an online doctor is reasonable, as long as no warning sign above is present. The doctor will tell you if you need to be seen in person.

## How Nadiva handles emergencies
When you describe symptoms in the Nadiva assistant, the symptom search or the pre-visit form, a set of fixed rules checks for warning signs **before** any AI is involved. If one matches, the app shows an emergency notice with 112 and 108 call buttons, and crisis lines for mental-health signals. These rules work even when the AI is down. They are a safety net, not a diagnosis: call 112 whenever you feel you are in danger, whatever the app shows. More in our help guide on [emergencies](/help/emergencies).
`,
  },
  {
    slug: 'how-to-read-your-lab-report',
    title: 'How to read your lab report: reference ranges, flags and units',
    summary: 'What the columns on a lab report mean, why a result just outside the range is often not a problem, and when to talk to a doctor.',
    published: '2026-12-18',
    updated: '2026-12-18',
    author: AUTHOR,
    tag: 'Health basics',
    medical: true,
    body: `
A lab report can look like a wall of numbers. Most reports, though, use the same few columns. Once you know what they mean, you can follow what your doctor tells you and ask better questions.

## The columns
- **Test** (or parameter): what was measured, for example haemoglobin or fasting glucose.
- **Result**: your value.
- **Unit**: how it was measured, for example g/dL or mg/dL. Always read the unit; the same test can be reported in different units by different labs.
- **Reference range** (or "biological reference interval"): the range in which most healthy people's results fall, for that lab's method.
- **Flag**: many labs mark results outside the range with **H** (high) or **L** (low), or print them in bold.

## What a reference range really is
A reference range usually covers the middle **95%** of results from healthy people. That means about 1 in 20 healthy people will have a result just outside the range on any single test, without anything being wrong. On a panel of 20 tests, one value slightly out of range is common.

So a flagged result is a reason to look closer, not a diagnosis. What matters is **how far** outside the range it is, **which** test it is, whether it fits with your symptoms, and whether it is **changing over time**.

## Things that can shift a result
- Not fasting when the test needed it, or the time of day.
- Recent exercise, illness, dehydration or alcohol.
- Medicines and supplements.
- Pregnancy, age and sex: some ranges differ for these, and a good report shows the right range for you.
- Different labs and methods. Compare results from the same lab when you can.

## Trends beat single numbers
One result is a snapshot. Two or three results over months show a direction. Keep your reports together, so a doctor can see whether a value is stable, rising or falling.

## When to talk to a doctor soon
- The lab marks a result as **critical** or calls you about it.
- A result is far outside the range, or several related results are out together.
- You have symptoms, such as feeling very weak, breathless, very thirsty or passing much more urine than usual.

If you feel seriously unwell, do not wait for an appointment: see [when to go to the emergency room](/blog/when-to-go-to-the-emergency-room).

## Using Nadiva's lab report explainer
On Nadiva you can press **Explain** on a lab booking, or upload a report to the **Ask Nadiva** assistant on the [home page](/home) without an account. The AI explains each result in plain words: what it measures, whether it is inside the usual range, and what to ask your doctor. It does not diagnose, and it tells you when a result is worth raising with a doctor. Step-by-step: [Book lab tests and understand your report](/help/lab-tests-and-reports).
`,
  },
  {
    slug: 'get-the-most-from-an-online-doctor-visit',
    title: 'How to get the most from an online doctor visit',
    summary: 'What to prepare, how to set up, and what a video consultation can and cannot do, so a 30-minute visit counts.',
    published: '2026-12-18',
    updated: '2026-12-18',
    author: AUTHOR,
    tag: 'Using Nadiva',
    medical: true,
    body: `
A video visit saves travel and waiting time, but the doctor cannot touch, listen to or examine you directly. What you prepare makes up for much of that.

## Before the visit: write down
- **What is wrong**, in one sentence, and **when it started**.
- **How it has changed**: better, worse, comes and goes. What makes it better or worse.
- **Other symptoms**, even ones that seem unrelated.
- **Medicines** you take, with doses, including supplements and anything bought without a prescription.
- **Allergies** and long-term conditions.
- **Your questions**, most important first.

On Nadiva, the pre-visit form collects most of this. Write it in your own words and the AI turns it into a structured form for you to check and send, so the doctor reads it before the call.

## Have numbers and reports ready
If you can, measure your **temperature**, **blood pressure**, **blood sugar** (if you check it) and **weight** before the visit, and log them under Health Vitals. Keep recent **lab reports** and **prescriptions** at hand; upload them so the doctor can see them.

## Set up for the call
- A quiet, well-lit room. Light in front of you, not behind.
- A charged phone or laptop, and a steady internet connection.
- Test your camera and microphone in advance (on Nadiva: **Check Camera & Mic**).
- If the problem is visible, such as a rash or a swelling, be ready to show it clearly on camera.

## What a video visit can and cannot do
Many problems can be assessed well by video: skin conditions, common infections, follow-ups, test results, long-term conditions and mental health. Some cannot: anything that needs listening to the chest, pressing on the belly, or an urgent test. A good doctor will say so and ask you to see someone in person.

In India, consultations by video follow the national **Telemedicine Practice Guidelines** (2020). Doctors may prescribe many medicines after a teleconsultation, but some, such as narcotic and psychotropic drugs under Schedule X, cannot be prescribed this way.

## After the visit
- Read the prescription and the doctor's notes, and ask in the chat if something is unclear.
- Note any **follow-up** date and any tests to do.
- If you get worse, or a warning sign appears, do not wait for the follow-up.

> Signs of an emergency? An online visit is the wrong place. See [when to go to the emergency room](/blog/when-to-go-to-the-emergency-room).
`,
  },
  {
    slug: 'how-nadiva-protects-your-health-data',
    title: 'How Nadiva protects your health data, in plain words',
    summary: 'Who can see your records, what is encrypted, what the AI sees, and what you can download or delete.',
    published: '2026-12-18',
    updated: '2026-12-18',
    author: AUTHOR,
    tag: 'Privacy and safety',
    medical: false,
    body: `
Health information is some of the most personal data there is. Here is what Nadiva does with yours, without the jargon. The full detail is in the [Privacy Policy](/privacy), and the technical detail in the [technical overview](/docs).

## Who can see your records
- **You**, always.
- **A doctor, only while treating you.** A doctor cannot browse other patients. Every attempt to open a record is checked, and asking for someone else's record gets the same answer as asking for one that does not exist.
- **Draft notes stay with the doctor** until they sign them. You see the signed record.
- **Every access is logged**, including refused ones, so there is a record of who looked at what.

## What is encrypted
Health details are encrypted with **AES-256** before they are stored in the database, and the key is kept separately. A copy of the database alone does not reveal them. Files such as lab reports sit in a private store and open only through links that expire within minutes.

## What the AI sees
- The AI gets **the minimum it needs** for the question: for example your message, or the facts a doctor's question is about.
- It never gets your **phone number, email, address or date of birth**.
- It **cannot change anything**: it can read and prepare, but a person confirms every booking, payment and signature.

## Video visits
Video travels encrypted through our video provider, LiveKit, and only you and your doctor can join the room. **Nothing is recorded.** The chat with your doctor is deleted when the visit is completed.

## Payments
You type card or UPI details into **Razorpay's** window; they never reach Nadiva's servers. Razorpay gets the amount and a receipt number, not the reason for your visit.

## How long things are kept
- Memory the AI uses during a chat: 24 hours.
- Saved AI chats: deleted after 90 days without use, or whenever you delete them.
- Medical records, payments and the access log: kept, because they are your health and financial history.

## Your controls
- **Download My Data** from your profile, including a health record in the standard FHIR format.
- Rename or delete your saved AI chats.
- See and sign out your devices in Settings.
- Ask for your account to be deleted through the [Contact](/contact) page.

Steps for each are in the help centre: [Download or delete your data](/help/download-or-delete-your-data) and [Keep your account secure](/help/keep-your-account-secure).
`,
  },
  {
    slug: 'why-our-ai-never-books-without-you',
    title: 'Why Nadiva\'s AI never books, pays or signs without you',
    summary: 'The AI on Nadiva prepares; a person confirms. Why we built it that way, and what it means when you chat with it.',
    published: '2026-12-18',
    updated: '2026-12-18',
    author: AUTHOR,
    tag: 'Product',
    medical: false,
    body: `
You can ask Nadiva's assistant "I need a skin doctor tomorrow evening" and get a booking ready in a few seconds. But the assistant cannot press **Confirm & Pay Now** for you. That is deliberate.

## Language models make confident mistakes
AI models are good at understanding what you mean. They are also capable of misreading "Tuesday", mixing up two doctors with similar names, or picking the wrong year. In most apps that is a small annoyance. In a health app, a wrong booking costs money and a wrong note can mislead a doctor.

## Prepare, then confirm
So every AI feature on Nadiva follows one rule: **the AI reads and prepares; a person confirms, pays or signs.**
- **Booking:** the assistant searches doctors and free slots, then shows a confirmation card with the doctor, date, time and fee. Nothing is booked until you press Confirm and the payment succeeds.
- **Pre-visit form:** the AI turns your own words into a form. You check it and submit it.
- **Doctor's notes:** the AI scribe drafts the record from the doctor's dictation. The doctor checks every field and e-signs it; until then it is a draft that patients never see.
- **Co-pilot:** the doctor's assistant answers questions about their own patients and cites the source and date of each fact, so the doctor can verify it.

Under the hood, the AI simply has no tool that writes to the database. Its tools can look things up and prepare a card; the action itself always goes through the same buttons and checks as everything else in the app.

## Safety checks that do not depend on AI
Emergency warning signs are caught by fixed rules that run **before** the AI, so the emergency notice appears even if the AI is slow or unavailable. And every AI answer about health carries a reminder that it is general information, not a diagnosis.

## What this means for you
Chat freely, but read the confirmation card before you press the button, the same way you would check a form. If something looks wrong, press **Change Slot** or just tell the assistant. How-to: [Book with the AI assistant](/help/book-with-the-ai-assistant).
`,
  },
];

export function findBlogPost(slug: string | null | undefined): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
