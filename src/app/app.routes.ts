import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { guestGuard } from './core/guards/guest.guard';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';
import { CONTENT_ROUTES } from './features/content/content-routes';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', canActivate: [guestGuard], title: 'Nadiva · Doctors, lab tests and health records', data: { description: 'Find verified doctors, book and pay online, consult by video, and keep prescriptions and lab reports in one place. Free to sign up; ask the Nadiva assistant or try the lab report explainer without an account.' }, loadComponent: () => import('./features/landing/landing.component').then((m) => m.LandingComponent) },
  { path: 'login', canActivate: [guestGuard], title: 'Log in · Nadiva', data: { description: 'Log in to Nadiva with your email and password or with Google to manage appointments, video visits and health records.' }, loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent) },
  { path: 'reset-password', loadComponent: () => import('./features/auth/reset-password.component').then((m) => m.ResetPasswordComponent) },
  { path: 'register', canActivate: [guestGuard], title: 'Create a free account · Nadiva', data: { description: 'Create a free Nadiva account as a patient or a doctor. Book doctors online, consult by video and keep your health records in one place.' }, loadComponent: () => import('./features/auth/register.component').then((m) => m.RegisterComponent) },
  { path: 'auth/token-refresh', loadComponent: () => import('./features/auth/token-refresh.component').then((m) => m.TokenRefreshComponent) },
  { path: 'auth/session-expired', loadComponent: () => import('./features/auth/session-expired.component').then((m) => m.SessionExpiredComponent) },

  // ---- Admin ----
  {
    path: 'admin',
    pathMatch: 'full',
    loadComponent: () => import('./features/admin/admin-dashboard.component').then((m) => m.AdminDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },
  {
    path: 'admin/finance',
    loadComponent: () => import('./features/admin/admin-finance.component').then((m) => m.AdminFinanceComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },
  {
    path: 'admin/appointment-analytics',
    loadComponent: () => import('./features/admin/appointment-analytics-dashboard.component').then((m) => m.AppointmentAnalyticsDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },

  // ---- Full-screen pages (no layout): declared before the role trees so they match first ----
  {
    path: 'doctor/consultation/:id',
    loadComponent: () => import('./shared/video-consultation.component').then((m) => m.VideoConsultationComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['DOCTOR'] }
  },
  {
    path: 'patient/consultation/:id',
    loadComponent: () => import('./shared/video-consultation.component').then((m) => m.VideoConsultationComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PATIENT'] }
  },
  {
    path: 'patient/intake/:id',
    loadComponent: () => import('./features/patient/pre-visit-intake.component').then((m) => m.PreVisitIntakeComponent),
    canActivate: [authGuard, roleGuard],
    canDeactivate: [unsavedChangesGuard],
    data: { roles: ['PATIENT'] }
  },

  // ---- Doctor (routed layout) ----
  {
    path: 'doctor',
    loadComponent: () => import('./shared/doctor-layout.component').then((m) => m.DoctorLayoutComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['DOCTOR'] },
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./features/doctor/doctor-dashboard.component').then((m) => m.DoctorDashboardComponent) },
      { path: 'appointments', loadComponent: () => import('./features/doctor/doctor-appointments.component').then((m) => m.DoctorAppointmentsComponent) },
      { path: 'appointments/:id', loadComponent: () => import('./shared/components/appointment-details/appointment-details-page.component').then((m) => m.AppointmentDetailsPageComponent) },
      { path: 'profile', loadComponent: () => import('./features/doctor/doctor-profile.component').then((m) => m.DoctorProfileComponent), canDeactivate: [unsavedChangesGuard] },
      { path: 'change-password', loadComponent: () => import('./features/doctor/doctor-change-password.component').then((m) => m.DoctorChangePasswordComponent) },
      { path: 'reports', loadComponent: () => import('./features/doctor/doctor-reports.component').then((m) => m.DoctorReportsComponent) },
      { path: 'earnings', loadComponent: () => import('./features/doctor/doctor-earnings.component').then((m) => m.DoctorEarningsComponent) },
      { path: 'documents', loadComponent: () => import('./features/doctor/doctor-document.component').then((m) => m.DoctorDocumentsComponent) },
      { path: 'lab-test-management', loadComponent: () => import('./features/doctor/lab-test-management.component').then((m) => m.LabTestManagementComponent) },
      { path: 'leaves', loadComponent: () => import('./features/doctor/doctor-leave-management.component').then((m) => m.DoctorLeaveManagementComponent) },
      { path: 'schedule', loadComponent: () => import('./features/doctor/doctor-schedule.component').then((m) => m.DoctorScheduleComponent) },
    ]
  },

  // ---- Patient (routed layout) ----
  {
    path: 'patient',
    loadComponent: () => import('./shared/patient-layout.component').then((m) => m.PatientLayoutComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PATIENT'] },
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./features/patient/patient-dashboard.component').then((m) => m.PatientDashboardComponent) },
      { path: 'profile', loadComponent: () => import('./features/patient/patient-profile.component').then((m) => m.PatientProfileComponent) },
      { path: 'profile/edit', loadComponent: () => import('./shared/patient-edit-page.component').then((m) => m.PatientEditPageComponent), canDeactivate: [unsavedChangesGuard] },
      { path: 'change-password', loadComponent: () => import('./features/patient/patient-change-password.component').then((m) => m.PatientChangePasswordComponent) },
      { path: 'book-appointment', loadComponent: () => import('./features/patient/patient-book-appointment.component').then((m) => m.PatientBookAppointmentComponent) },
      { path: 'appointments', loadComponent: () => import('./features/patient/my-appointments.component').then((m) => m.MyAppointmentsComponent) },
      { path: 'appointments/:id', loadComponent: () => import('./shared/components/appointment-details/appointment-details-page.component').then((m) => m.AppointmentDetailsPageComponent) },
      { path: 'reports', loadComponent: () => import('./features/patient/patient-reports.component').then((m) => m.PatientReportsComponent) },
      { path: 'lab-bookings', loadComponent: () => import('./features/patient/patient-lab-bookings.component').then((m) => m.PatientLabBookingsComponent) },
      { path: 'payments', loadComponent: () => import('./features/patient/patient-payments.component').then((m) => m.PatientPaymentsComponent) },
      { path: 'feedback', loadComponent: () => import('./features/patient/patient-feedback.component').then((m) => m.PatientFeedbackComponent) },
      { path: 'doctor/:username', loadComponent: () => import('./features/patient/doctor-public-profile.component').then((m) => m.DoctorPublicProfileComponent) },
      { path: 'vitals', loadComponent: () => import('./features/patient/patient-vitals.component').then((m) => m.VitalsTrackingComponent) },
    ]
  },

  // ---- Pages shared by both roles: layout chosen by the user's role ----
  {
    path: '',
    loadComponent: () => import('./shared/role-layout.component').then((m) => m.RoleLayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: 'settings', loadComponent: () => import('./features/settings/settings.component').then((m) => m.SettingsComponent) },
      {
        path: 'lab-tests',
        loadComponent: () => import('./features/lab-tests/lab-tests.component').then((m) => m.LabTestsComponent),
        canActivate: [roleGuard],
        data: { roles: ['DOCTOR', 'PATIENT'] }
      },
    ]
  },

  ...CONTENT_ROUTES,
  { path: 'docs', title: 'Nadiva · Technical overview', data: { description: 'How Nadiva is built: Spring Boot and Angular, the AI booking agent and lab report explainer, system design, security and privacy.' }, loadComponent: () => import('./features/docs/docs.component').then((m) => m.DocsComponent) },
  { path: 'privacy', title: 'Privacy Policy · Nadiva', data: { description: 'How Nadiva collects, uses, shares and protects personal and health data, how long it is kept, and how to get a copy or ask for deletion.' }, loadComponent: () => import('./features/legal/privacy-policy.component').then((m) => m.PrivacyPolicyComponent) },
  { path: 'terms', title: 'Terms of Use · Nadiva', data: { description: 'The rules for using Nadiva: not an emergency service, AI never diagnoses or prescribes, doctor verification, bookings, fees and refunds, and acceptable use.' }, loadComponent: () => import('./features/legal/terms-of-use.component').then((m) => m.TermsOfUseComponent) },
  { path: 'cookies', title: 'Cookie Policy · Nadiva', data: { description: 'What Nadiva keeps in your browser and why: no advertising or tracking cookies, essential storage only, and optional cookie-free visitor counts you can accept or reject.' }, loadComponent: () => import('./features/legal/cookie-policy.component').then((m) => m.CookiePolicyComponent) },
  { path: 'contact', title: 'Contact · Nadiva', data: { description: 'How to reach Nadiva about privacy and data requests, account help, joining as a doctor or reporting a bug.' }, loadComponent: () => import('./features/legal/contact.component').then((m) => m.ContactComponent) },
  { path: '**', title: 'Page not found · Nadiva', data: { noindex: true }, loadComponent: () => import('./shared/not-found.component').then((m) => m.NotFoundComponent) }
];
