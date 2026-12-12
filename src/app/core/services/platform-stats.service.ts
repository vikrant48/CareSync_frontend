import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

/** Platform totals from GET /api/public/stats (public, no login). */
export interface PlatformStats {
  doctors: number;
  /** Doctors an admin has verified; part of `doctors` */
  verifiedDoctors: number;
  patients: number;
  /** Every appointment ever booked, whatever its status now */
  appointments: number;
  feedbacks: number;
}

/**
 * A recent 4 or 5-star review with a comment, from GET /api/public/home. Contact details in the comment are
 * already masked by the server.
 */
export interface Testimonial {
  rating: number;
  comment: string;
  /** First name and last initial ("Asha V."); null for anonymous reviews */
  reviewer: string | null;
  doctorName: string | null;
  doctorSpecialization: string | null;
}

/** A specialty and its active, verified doctors (0 when none yet) */
export interface SpecialtyCount {
  name: string;
  doctors: number;
}

export interface RatingSummary {
  /** One decimal; null when there is no feedback */
  average: number | null;
  count: number;
}

/** Real data for the public home page; lists are most relevant first and may be empty */
export interface PublicHome {
  /** Newest first */
  testimonials: Testimonial[];
  specialties: SpecialtyCount[];
  ratings: RatingSummary;
}

@Injectable({ providedIn: 'root' })
export class PlatformStatsService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiBaseUrl || 'http://localhost:8080';

  getStats(): Observable<PlatformStats> {
    return this.http.get<PlatformStats>(`${this.baseUrl}/api/public/stats`);
  }

  getHome(): Observable<PublicHome> {
    return this.http.get<PublicHome>(`${this.baseUrl}/api/public/home`);
  }
}
