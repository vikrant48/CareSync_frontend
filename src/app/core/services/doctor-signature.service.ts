import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface SavedSignature {
  /** PNG data URL, or null when the doctor has not saved one. */
  image: string | null;
  updatedAt?: string;
}

/** The signed-in doctor's saved handwritten signature, reused on the e-sign step. */
@Injectable({ providedIn: 'root' })
export class DoctorSignatureService {
  private http = inject(HttpClient);
  private url = `${environment.apiBaseUrl}/api/doctors/me/signature`;

  get(): Observable<SavedSignature> {
    return this.http.get<SavedSignature>(this.url);
  }

  save(image: string): Observable<SavedSignature> {
    return this.http.put<SavedSignature>(this.url, { image });
  }

  remove(): Observable<void> {
    return this.http.delete<void>(this.url);
  }
}
