import { AfterViewInit, Component, DestroyRef, ElementRef, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/services/auth.service';
import { SpecializationService } from '../../core/services/specialization.service';
import {
  PlatformStats,
  PlatformStatsService,
  PublicHome,
  SpecialtyCount,
  Testimonial,
} from '../../core/services/platform-stats.service';
import { SelectDropdownComponent } from '../../shared/select-dropdown.component';
import { FeatureCarouselComponent } from './feature-carousel.component';
import { PublicAssistantComponent } from './public-assistant.component';
import { DemoLoginComponent } from '../../shared/demo-login.component';
import { SiteFooterComponent } from '../../shared/site-footer.component';
import { doctorDisplayName } from '../../shared/utils/doctor-name.util';

type Need = 'consult' | 'lab' | 'records';

interface NeedOption {
  value: Need;
  label: string;
  icon: string;
}

interface Service {
  icon: string;
  /** Card picture, from public/assets/features */
  image: string;
  title: string;
  body: string;
}

/** A "Why Nadiva" tile. value null = still loading. */
interface StatTile {
  value: string | null;
  /** Full number, when `value` is shortened (e.g. "1.2L"); read by screen readers */
  exact?: string;
  label: string;
  hint: string;
  icon: string;
}

interface Faq {
  q: string;
  a: string;
}

/**
 * Public start page: what Nadiva offers, live specialties, and a quick start that remembers what the visitor
 * wanted (e.g. "cardiology consult") so sign-up or login lands them on that page instead of the dashboard.
 */
@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    SelectDropdownComponent,
    FeatureCarouselComponent,
    PublicAssistantComponent,
    DemoLoginComponent,
    SiteFooterComponent,
  ],
  templateUrl: './landing.component.html',
})
export class LandingComponent implements AfterViewInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  @ViewChild('hero') private hero?: ElementRef<HTMLElement>;
  @ViewChild('quickStart') private quickStart?: ElementRef<HTMLElement>;


  specializations: string[] = [];
  /** Quick-start dropdown options: the master list plus any specialty a verified doctor practises (same as the chips) */
  specialtyOptions: string[] = [];
  /** Specialty chips shown before "Show all" */
  readonly chipLimit = 14;
  showAllSpecialties = false;

  need: Need = 'consult';
  specialty = '';

  /** The mobile bar appears once the hero (with its own buttons) has scrolled away */
  showStickyBar = false;

  readonly needs: NeedOption[] = [
    { value: 'consult', label: 'Consult a doctor', icon: 'fa-solid fa-user-doctor' },
    { value: 'lab', label: 'Book a lab test', icon: 'fa-solid fa-flask-vial' },
    { value: 'records', label: 'Keep my reports', icon: 'fa-solid fa-folder-open' },
  ];

  readonly services: Service[] = [
    {
      icon: 'fa-solid fa-calendar-check',
      title: 'Book a specialist',
      image: '/assets/features/ai-booking-192.webp',
      body: 'Filter doctors by specialty, gender and location. Fees and open slots are shown before you confirm.',
    },
    {
      icon: 'fa-solid fa-video',
      title: 'Video consultations',
      image: '/assets/features/video-consulting-192.webp',
      body: 'Join from your browser, nothing to install. Your doctor sees your pre-visit answers before the call.',
    },
    {
      icon: 'fa-solid fa-flask-vial',
      title: 'Lab tests',
      image: '/assets/features/ai-ready-192.webp',
      body: 'Book tests, track the booking, and find the report in your account when it is ready.',
    },
    {
      icon: 'fa-solid fa-file-medical',
      title: 'Reports and prescriptions',
      image: '/assets/features/vision-scanner-192.webp',
      body: 'Scan a prescription or lab report with the assistant. Medicines, doses and test values are read out for you.',
    },
    {
      icon: 'fa-solid fa-comments',
      title: 'Chat with your doctor',
      image: '/assets/features/realtime-chat-192.webp',
      body: 'Ask a follow-up question about an appointment without booking a new one.',
    },
    {
      icon: 'fa-solid fa-heart-pulse',
      title: 'Vitals over time',
      image: '/assets/features/ai-summary-192.webp',
      body: 'Log blood pressure, sugar and weight, and see how they change between visits.',
    },
  ];

  /** The patient journey strip: only what the app really does (no delivery or home collection) */
  readonly journey = [
    { title: 'Find a doctor', body: 'By specialty, or describe how you feel.' },
    { title: 'Book and pay', body: 'Pick a free slot. The fee shows before you confirm.' },
    { title: 'Pre-visit form', body: 'Tell your doctor what is wrong before you meet.' },
    { title: 'Video visit', body: 'In your browser, on a phone or computer. No app.' },
    { title: 'Prescription', body: 'Signed by your doctor, ready to download as a PDF.' },
    { title: 'Lab tests', body: 'Book tests and get reports explained in plain words.' },
    { title: 'Follow-up', body: 'Chat with your doctor. Your history stays for next time.' },
  ];

  /** Doctor workspace card: the real order of a visit in the doctor portal */
  readonly doctorWorkspace = [
    { icon: 'fa-solid fa-calendar-check', title: "Today's appointments", body: 'Open each visit with the patient\'s history at hand.', action: 'Open' },
    { icon: 'fa-solid fa-clipboard-list', title: 'Pre-visit brief', body: "An AI summary of the patient's own answers, before you start.", action: 'Read' },
    { icon: 'fa-solid fa-microphone', title: 'Notes by voice', body: 'Dictate, and the AI drafts SOAP notes for you to check.', action: 'Dictate' },
    { icon: 'fa-solid fa-file-signature', title: 'Sign and close', body: 'Preview the record and e-sign it. The visit is then locked.', action: 'Sign' },
  ];

  readonly doctorHighlights = [
    'A clinical co-pilot that answers about your own patients, with sources',
    'Weekly schedule, leave days and appointment requests',
    'Earnings after refunds, in one view',
  ];

  /** "Why trust Nadiva": each point is a safeguard the backend really has (docs section 5) */
  readonly trustPoints = [
    {
      title: 'Every doctor is checked by a person',
      body: 'An admin reviews each doctor\'s certificates before marking them verified. The AI can help read a certificate, but it never decides.',
    },
    {
      title: 'Your records open only for the right people',
      body: 'Every request for a record is checked against who is asking, and every request is logged, including the ones that are refused.',
    },
    {
      title: 'Encrypted, and signed records stay as signed',
      body: 'Sensitive details and AI chats are stored encrypted. Once a doctor e-signs a visit record, it is locked and cannot be edited.',
    },
    {
      title: 'You stay in control of your account',
      body: 'See every device signed in to your account and sign it out. Download all your data at any time, including a FHIR copy for other providers.',
    },
  ];

  readonly patientPoints = [
    'Appointments, payments and refunds in one list',
    'Reschedule or cancel from My appointments',
    'Your full medical history, exportable',
    'See and sign out the devices that use your account',
  ];

  readonly doctorPoints = [
    'Weekly schedule, leave days and appointment requests',
    'Dictate notes; they are organised into SOAP sections',
    'Patient history and pre-visit answers before each visit',
    'Earnings and practice reports',
  ];

  readonly faqs: Faq[] = [
    {
      q: 'Does it cost anything to create an account?',
      a: 'No. Signing up is free. You pay a consultation or test fee only when you book, and the amount is shown before you confirm.',
    },
    {
      q: 'What do I need to sign up?',
      a: 'Your first and last name, email, mobile number, a username and a password. Date of birth, gender and medical details can be added from your profile whenever you like.',
    },
    {
      q: 'Can I see a doctor online?',
      a: 'Yes. Video consultations run in the browser on your phone or computer, so there is no app to install.',
    },
    {
      q: 'How is my health information protected?',
      a: 'Sensitive fields such as your name, mobile number and medical notes are encrypted in the database (AES-256-GCM). Only you and the doctors treating you can open your records, and you can sign out other devices from Settings.',
    },
    {
      q: 'Can I cancel or reschedule an appointment?',
      a: 'Yes, from My appointments. If you paid online, the refund and its status appear under Payments.',
    },
    {
      q: 'I am a doctor. How do I join?',
      a: 'Choose “Doctor” while signing up and verify your email. Then add your specialty, fees, schedule and qualifications from your profile.',
    },
  ];

  /** Live platform totals; null while loading. statsFailed switches the cards to product facts. */
  stats: PlatformStats | null = null;
  statsFailed = false;

  /** Reviews, specialty counts and the overall rating from the database; null while loading or if it failed */
  home: PublicHome | null = null;
  readonly stars = [1, 2, 3, 4, 5];

  constructor() {
    // Live data is loaded in the browser only: the pre-rendered page must not wait on the API at build time or
    // carry build-day numbers (the sections that need it show their fallbacks until it arrives)
    if (!this.isBrowser) return;

    inject(SpecializationService)
      .getAllSpecializations()
      .pipe(takeUntilDestroyed())
      .subscribe((specs) => {
        this.specializations = specs || [];
        this.updateSpecialtyOptions();
      });

    inject(PlatformStatsService)
      .getStats()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (stats) => (this.stats = stats),
        error: () => (this.statsFailed = true),
      });

    inject(PlatformStatsService)
      .getHome()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (home) => {
          this.home = home;
          this.updateSpecialtyOptions();
        },
        error: () => {}, // the sections that need it stay hidden
      });
  }

  /** Kept in a field, not a getter, so the dropdown gets a stable array */
  private updateSpecialtyOptions() {
    const names = new Map<string, string>();
    for (const name of [...this.specializations, ...(this.home?.specialties.map((s) => s.name) ?? [])]) {
      const key = name.trim().toLowerCase();
      if (key && !names.has(key)) names.set(key, name.trim());
    }
    this.specialtyOptions = [...names.values()].sort((a, b) => a.localeCompare(b));
  }

  /** True once at least one specialty has a verified doctor, so the chips show counts */
  get hasSpecialtyCounts(): boolean {
    return !!this.home?.specialties.some((s) => s.doctors > 0);
  }

  ngAfterViewInit() {
    if (!this.isBrowser || !this.hero || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => (this.showStickyBar = !entry.isIntersecting), {
      threshold: 0,
    });
    observer.observe(this.hero.nativeElement);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  /** "Why Nadiva" cards: live totals from the database, never invented figures */
  get whyStats(): StatTile[] {
    if (this.statsFailed) return this.productFacts;
    const s = this.stats;
    const practised = this.home?.specialties.filter((sp) => sp.doctors > 0).length ?? 0;
    return [
      {
        ...this.formatCount(s?.doctors),
        label: 'Doctors on Nadiva',
        hint: practised ? `Across ${practised} ${practised === 1 ? 'specialty' : 'specialties'}` : 'Registered on Nadiva',
        icon: 'fa-solid fa-user-doctor',
      },
      { ...this.formatCount(s?.verifiedDoctors), label: 'Verified doctors', hint: 'Profiles checked by our team', icon: 'fa-solid fa-user-check' },
      { ...this.formatCount(s?.patients), label: 'Patients registered', hint: 'With an account on Nadiva', icon: 'fa-solid fa-users' },
      { ...this.formatCount(s?.appointments), label: 'Appointments booked', hint: 'Booked since launch', icon: 'fa-solid fa-calendar-check' },
      { ...this.formatCount(s?.feedbacks), label: 'Reviews from patients', hint: 'Ratings and comments on doctors', icon: 'fa-solid fa-star' },
    ];
  }

  private static readonly COMPACT = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });

  /**
   * "99,999" is the longest number that fits a tile at every width; from 1 lakh up it is shortened
   * ("1.2L", "1.2Cr") and the exact figure is kept for screen readers.
   */
  private formatCount(value: number | undefined): Pick<StatTile, 'value' | 'exact'> {
    if (value === undefined) return { value: null };
    const exact = value.toLocaleString('en-IN');
    return value >= 100000 ? { value: LandingComponent.COMPACT.format(value), exact } : { value: exact };
  }

  /** Shown instead when the totals cannot be loaded, so the section is never empty */
  private get productFacts(): StatTile[] {
    const specialties = this.specializations.length;
    const first: StatTile = specialties
      ? { value: String(specialties), label: 'Medical specialties', hint: 'To book a doctor from', icon: 'fa-solid fa-stethoscope' }
      : { value: '24/7', label: 'Online booking', hint: 'Whenever it suits you', icon: 'fa-solid fa-calendar-check' };
    return [
      first,
      { value: 'AES-256', label: 'Encrypted records', hint: 'On your health information', icon: 'fa-solid fa-shield-halved' },
      { value: '6', label: 'Fields to sign up', hint: 'The rest can wait', icon: 'fa-solid fa-user-plus' },
      { value: '0', label: 'Apps to install', hint: 'Video visits run in the browser', icon: 'fa-solid fa-video' },
    ];
  }

  /** Specialty chips with live doctor counts; just the names when the counts are not available */
  get specialtyChips(): SpecialtyCount[] {
    const counted = this.home?.specialties;
    return counted?.length ? counted : this.specializations.map((name) => ({ name, doctors: 0 }));
  }

  get visibleSpecialties(): SpecialtyCount[] {
    const chips = this.specialtyChips;
    return this.showAllSpecialties ? chips : chips.slice(0, this.chipLimit);
  }

  doctorName(t: Testimonial): string {
    return doctorDisplayName({ name: t.doctorName }) || 'Nadiva doctor';
  }


  /** The page the visitor asked for, opened after sign-up or login */
  private targetUrl(): string {
    switch (this.need) {
      case 'lab':
        return '/lab-tests';
      case 'records':
        return '/patient/reports';
      default:
        return this.specialty
          ? `/patient/book-appointment?specialization=${encodeURIComponent(this.specialty)}`
          : '/patient/book-appointment';
    }
  }

  start(destination: '/register' | '/login' = '/register') {
    this.auth.rememberReturnUrl(this.targetUrl());
    this.router.navigateByUrl(destination);
  }

  /** A specialty chip fills in the quick start and brings it into view */
  chooseSpecialty(name: string) {
    this.need = 'consult';
    this.specialty = name;
    const card = this.quickStart?.nativeElement;
    if (!card) return;
    const reduceMotion = this.isBrowser && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    card.querySelector<HTMLButtonElement>('[data-continue]')?.focus({ preventScroll: true });
  }
}
