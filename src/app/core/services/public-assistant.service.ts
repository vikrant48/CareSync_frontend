import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AiEmergencyInfo } from '../models/ai.models';

/** One earlier message of the visitor's conversation, sent back with the next question */
export interface PublicAssistantTurn {
  role: 'user' | 'assistant';
  text: string;
}

/**
 * Answer of the home page assistant. When `success` is false, `error` says why. `emergency` replaces the answer
 * when the question describes an emergency. `note` must be shown with a report explanation. `remaining` is how
 * many questions (or reports) the visitor has left this hour, when the server knows it.
 */
export interface PublicAssistantReply {
  success: boolean;
  response?: string;
  error?: string;
  emergency?: AiEmergencyInfo;
  note?: string;
  remaining?: number;
}

/** Mirrors the server's limits, so a bad request is caught before it is sent */
export const PUBLIC_ASSISTANT_LIMITS = {
  maxMessageLength: 500,
  maxHistory: 6,
  maxFileBytes: 5_000_000,
  fileExtensions: ['pdf', 'jpg', 'jpeg', 'png'],
} as const;

/** Why this file can't be explained, or null when it can be sent (the server checks the content again) */
export function reportFileProblem(file: File | null | undefined): string | null {
  if (!file) return 'Choose a PDF or photo of your lab report.';
  const extension = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
  if (!(PUBLIC_ASSISTANT_LIMITS.fileExtensions as readonly string[]).includes(extension)) {
    return 'Only PDF, JPG or PNG files can be explained.';
  }
  if (file.size === 0) return 'This file is empty.';
  if (file.size > PUBLIC_ASSISTANT_LIMITS.maxFileBytes) return 'The file is too large. Please choose one under 5 MB.';
  return null;
}

/**
 * The assistant on the public home page (no login): questions about CareSync, and a one-off plain-language
 * explanation of a lab report. The conversation is kept only in the page, never stored.
 */
@Injectable({ providedIn: 'root' })
export class PublicAssistantService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiBaseUrl || 'http://localhost:8080'}/api/ai/public`;

  ask(message: string, history: PublicAssistantTurn[]): Observable<PublicAssistantReply> {
    return this.http.post<PublicAssistantReply>(`${this.baseUrl}/ask`, {
      message,
      history: history.slice(-PUBLIC_ASSISTANT_LIMITS.maxHistory),
    });
  }

  explainReport(file: File): Observable<PublicAssistantReply> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<PublicAssistantReply>(`${this.baseUrl}/explain-report`, form);
  }
}
