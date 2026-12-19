import { Component, computed, effect, inject, signal, ElementRef, HostListener, ViewChild, AfterViewChecked, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiAssistantService } from '../core/services/ai-assistant.service';
import { ChatMessage, AiBookingSuggestion, AiCopilotPatient, DoctorSuggestion } from '../core/models/ai.models';
import { AppointmentService } from '../core/services/appointment.service';
import { AuthService } from '../core/services/auth.service';
import { PaymentPopupComponent, PaymentDetails } from './payment-popup.component';
import { ToastService } from '../core/services/toast.service';
import { ConfirmService } from '../core/services/confirm.service';
import { DatePickerComponent } from './date-picker.component';
import { VisionScannerComponent } from './vision-scanner.component';
import { ClinicalDictationComponent } from './clinical-dictation.component';
import { ClinicalDictationResponse } from '../core/models/ai.models';
import { escapeHtml } from './utils/escape-html';

export interface SavedChatSession {
  id: string;
  title: string;
  time: string;
  timestamp: number;
  messages: ChatMessage[];
  /** Server conversation (chat memory) this chat belongs to */
  conversationId?: string | null;
}

/** One suggestion tile in the chat */
interface ChatSuggestion {
  label: string;
  hint: string;
  icon: string;
  /** Icon colours (light and dark) */
  tone: string;
  prompt?: string;
  action?: 'BOOK' | 'PICK_PATIENT';
}

const TONE = {
  emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  blue: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  amber: 'bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400',
  purple: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  indigo: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  rose: 'bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-400',
  cyan: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  slate: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
};

const PATIENT_SUGGESTIONS: ChatSuggestion[] = [
  { label: 'Find a doctor', hint: 'Book by specialization', icon: 'fa-user-doctor', tone: TONE.indigo, action: 'BOOK' },
  { label: 'My appointments', hint: 'See what is coming up', icon: 'fa-calendar-check', tone: TONE.blue, prompt: 'Show my upcoming appointments' },
  { label: 'Move or cancel', hint: 'Reschedule a visit', icon: 'fa-calendar-xmark', tone: TONE.amber, prompt: 'I want to reschedule or cancel an appointment' },
  { label: 'Saved doctors', hint: 'Your favourites', icon: 'fa-heart', tone: TONE.rose, prompt: 'Show my saved doctors' },
  { label: 'Symptoms', hint: 'Which doctor to see', icon: 'fa-stethoscope', tone: TONE.emerald, prompt: 'I have some symptoms. Which kind of doctor should I see?' },
  { label: 'Lab tests', hint: 'Tests and prices', icon: 'fa-flask', tone: TONE.purple, prompt: 'Which lab tests can I book and what do they cost?' },
  { label: 'Medicines', hint: 'Usage & side effects', icon: 'fa-pills', tone: TONE.cyan, prompt: 'Can you explain how to take medicines safely and what side effects to watch for?' },
  { label: 'Healthy living', hint: 'Everyday tips', icon: 'fa-heart-pulse', tone: TONE.slate, prompt: 'Give me general tips for healthy living and wellness.' }
];

const DOCTOR_SUGGESTIONS: ChatSuggestion[] = [
  { label: 'Next patient', hint: 'Brief before the visit', icon: 'fa-user-clock', tone: TONE.indigo, prompt: 'Brief me on my next patient' },
  { label: "Today's schedule", hint: 'Who is coming today', icon: 'fa-calendar-day', tone: TONE.blue, prompt: 'What is my schedule today?' },
  { label: "Tomorrow's schedule", hint: 'Plan ahead', icon: 'fa-calendar-plus', tone: TONE.cyan, prompt: 'What is my schedule tomorrow?' },
  { label: 'My patients', hint: 'Recent patients', icon: 'fa-users', tone: TONE.emerald, prompt: 'List my recent patients' },
  { label: 'Patient summary', hint: 'Pick a patient with @', icon: 'fa-file-medical', tone: TONE.purple, action: 'PICK_PATIENT', prompt: "Summarize this patient's history, recent vitals and medicines" },
  { label: 'Drug interactions', hint: 'Check a combination', icon: 'fa-pills', tone: TONE.amber, prompt: 'Help me check a drug interaction. Which medicines should I compare?' },
  { label: 'Differential', hint: 'Build a differential', icon: 'fa-diagram-project', tone: TONE.rose, prompt: 'Help me build a differential diagnosis. I will describe the case.' },
  { label: 'Guidelines', hint: 'Evidence-based answers', icon: 'fa-book-medical', tone: TONE.slate, prompt: 'What are the current first-line treatment recommendations for hypertension?' }
];

@Component({
  selector: 'app-ai-assistant-widget',
  standalone: true,
  imports: [CommonModule, FormsModule, PaymentPopupComponent, DatePickerComponent, VisionScannerComponent, ClinicalDictationComponent],
  template: `
    <!-- Floating Trigger Button: desktop only. Below xl the bottom tab bar has an "Ask AI" tab instead,
         so the button never covers sticky action bars (cart, pager, visit actions) on phones and tablets. -->
    <button
      *ngIf="!isOpen()"
      id="ai-widget-trigger"
      type="button"
      aria-label="Open the AI assistant"
      (click)="toggleChat()"
      class="ai-theme hidden xl:flex fixed bottom-20 right-4 xl:bottom-8 xl:right-8 w-12 h-12 xl:w-14 xl:h-14 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-full shadow-2xl items-center justify-center hover:scale-110 active:scale-95 transition z-[60] group"
    >
      <i class="fas fa-robot text-xl md:text-2xl group-hover:rotate-12 transition-transform" aria-hidden="true"></i>
      <span class="absolute -top-1 -right-1 flex h-3 w-3" *ngIf="messages().length === 0">
        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
      </span>
    </button>

    <!-- FLOATING CHAT WINDOW (Compact Mode) -->
    <div
      *ngIf="isOpen() && !isExpanded()"
      class="ai-theme fixed bottom-20 right-3 sm:right-6 md:bottom-6 md:right-8 w-[min(calc(100vw-1.5rem),440px)] max-h-[calc(100dvh-5.5rem)] h-[min(calc(100dvh-6rem),620px)] bg-[var(--bg)] dark:bg-gray-900 rounded-2xl shadow-2xl border border-[var(--border)] flex flex-col overflow-hidden z-[60] animate-in slide-in-from-bottom-5 duration-300 text-[var(--text)]"
    >
      <!-- Header -->
      <div class="p-3.5 sm:p-4 bg-[var(--panel)] text-[var(--text)] border-b border-[var(--border)] flex items-center justify-between shrink-0 shadow-md">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-[var(--primary-soft)] text-[var(--ai-accent)] flex items-center justify-center">
            <i class="fas fa-robot text-xl" aria-hidden="true"></i>
          </div>
          <div>
            <h3 class="font-bold text-sm tracking-wide">{{ isDoctor() ? 'Clinical AI Assistant' : 'Nadiva AI Assistant' }}</h3>
            <div class="flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span class="text-[10px] text-[var(--muted)] font-semibold">Online</span>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-1.5">
           <button (click)="expandChat()" class="text-[var(--text)]/80 hover:text-[var(--text)] p-1.5 rounded-lg hover:bg-white/10 transition" title="Expand Assistant (Fullscreen)" aria-label="Expand Assistant (Fullscreen)">
             <i class="fas fa-expand text-xs sm:text-sm" aria-hidden="true"></i>
           </button>
           <button (click)="isVisionScannerOpen.set(true)" class="text-[var(--text)]/80 hover:text-[var(--text)] p-1.5 rounded-lg hover:bg-white/10 transition" title="Scan Prescription / Lab Report (Vision AI)" aria-label="Scan Prescription / Lab Report (Vision AI)">
             <i class="fas fa-camera text-sm" aria-hidden="true"></i>
           </button>
           <button (click)="clearChat()" class="text-[var(--text)]/80 hover:text-[var(--text)] p-1.5 rounded-lg hover:bg-white/10 transition" title="Clear Chat" aria-label="Clear Chat">
             <i class="fas fa-trash-alt text-sm" aria-hidden="true"></i>
           </button>
           <button (click)="toggleChat()" class="text-[var(--text)]/80 hover:text-[var(--text)] p-1.5 rounded-lg hover:bg-white/10 transition" title="Close Assistant" aria-label="Close Assistant">
             <i class="fas fa-times text-base" aria-hidden="true"></i>
           </button>
        </div>
      </div>

      <!-- Messages Area -->
      <div #messageContainer (scroll)="onChatScroll($event)" class="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--bg)] no-scrollbar">
        <!-- Messages Content Template -->
        <ng-container *ngTemplateOutlet="chatMessagesContent"></ng-container>
      </div>

      <!-- Input Area -->
      <div class="p-3.5 bg-[var(--panel)] border-t border-[var(--border)] shrink-0">
        <ng-container *ngTemplateOutlet="copilotPatientBar"></ng-container>
        <form (submit)="sendMessage(); $event.preventDefault()" class="relative flex items-center">
          <input
            type="text"
            [(ngModel)]="userInput"
            (ngModelChange)="onUserInputChange($event)"
            name="compactUserInput"
            [attr.maxlength]="maxMessageLength"
            [disabled]="isLoading() || isListening()"
            [placeholder]="isListening() ? 'Listening...' : (isDoctor() ? 'Ask about a patient (type @ to pick one) or your schedule...' : 'Ask anything, e.g. book a skin doctor tomorrow after 5pm')"
            class="w-full bg-[var(--bg)] border border-[var(--border)] rounded-xl py-3 pl-4 pr-[7.5rem] text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--ai-accent)] focus:ring-1 focus:ring-[var(--ai-accent)] disabled:opacity-50 transition"
          />
          <div class="absolute right-2.5 flex items-center gap-1">
            <button
              type="button"
              (click)="isVisionScannerOpen.set(true)"
              [disabled]="isLoading()"
              class="w-8 h-8 flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/10 rounded-lg transition"
              title="Scan Prescription / Lab Report (Vision AI)" aria-label="Scan Prescription / Lab Report (Vision AI)">
              <i class="fas fa-camera text-sm" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              (click)="toggleVoiceInput()"
              [disabled]="isLoading()"
              [class.text-red-400]="isListening()"
              [class.animate-pulse]="isListening()"
              class="w-8 h-8 flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/10 rounded-lg transition"
              title="Voice Input" aria-label="Voice Input">
              <i class="fas" [class.fa-microphone]="!isListening()" [class.fa-microphone-slash]="isListening()" aria-hidden="true"></i>
            </button>
            <button *ngIf="streaming()" type="button" (click)="stopStreaming()" title="Stop" aria-label="Stop the answer"
              class="w-8 h-8 flex items-center justify-center bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition shadow-md">
              <i class="fas fa-stop text-xs" aria-hidden="true"></i>
            </button>
            <button
              *ngIf="!streaming()"
              type="submit"
              [disabled]="!userInput.trim() || isLoading() || isListening()"
              class="w-8 h-8 flex items-center justify-center bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:bg-[var(--border)] text-white disabled:text-[var(--muted)] rounded-xl transition shadow-md shadow-[var(--primary)]/20"
            >
              <i class="fas fa-paper-plane text-xs" aria-hidden="true"></i>
            </button>
          </div>
        </form>
      </div>
    </div>


    <!-- EXPANDED MODAL OVERLAY (Fullscreen Mode - 85-90% Viewport) -->
    <div
      *ngIf="isOpen() && isExpanded()"
      class="ai-theme fixed inset-x-0 bottom-0 top-[4.25rem] bg-black/75 backdrop-blur-md z-[70] flex items-center justify-center px-2 pb-3 sm:px-4 sm:pb-4 md:px-6 md:pb-6 animate-in fade-in duration-300"
    >
      <div
        class="w-full max-w-6xl h-[min(88dvh,calc(100dvh-5.25rem))] max-h-[860px] bg-[var(--bg)] rounded-3xl shadow-2xl border border-[var(--border)] flex flex-col overflow-hidden text-[var(--text)] relative"
      >
        <!-- Expanded Modal Header -->
        <div class="p-3.5 sm:p-4 bg-[var(--panel)] text-[var(--text)] border-b border-[var(--border)] flex items-center justify-between shrink-0 shadow-md">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-[var(--primary-soft)] text-[var(--ai-accent)] flex items-center justify-center">
              <i class="fas fa-robot text-xl" aria-hidden="true"></i>
            </div>
            <div>
              <h3 class="font-bold text-sm sm:text-base tracking-wide">{{ isDoctor() ? 'Clinical AI Assistant' : 'Nadiva AI Assistant' }}</h3>
              <div class="flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span class="text-[10px] text-[var(--muted)] font-semibold">Online</span>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2">
             <button (click)="isVisionScannerOpen.set(true)" class="text-[var(--text)]/80 hover:text-[var(--text)] p-2 rounded-lg hover:bg-white/10 transition flex items-center gap-1.5 text-xs font-semibold" title="Scan Prescription / Lab Report (Vision AI)" aria-label="Scan Prescription / Lab Report (Vision AI)">
               <i class="fas fa-camera text-sm" aria-hidden="true"></i>
               <span class="hidden sm:inline">Scan Vision</span>
             </button>
             <button (click)="clearChat()" class="text-[var(--text)]/80 hover:text-[var(--text)] p-2 rounded-lg hover:bg-white/10 transition" title="Clear Chat" aria-label="Clear Chat">
               <i class="fas fa-trash-alt text-sm" aria-hidden="true"></i>
             </button>
             <button (click)="minimizeChat()" class="text-[var(--text)]/80 hover:text-[var(--text)] p-2 rounded-lg hover:bg-white/10 transition" title="Minimize Window" aria-label="Minimize Window">
               <i class="fas fa-compress text-sm" aria-hidden="true"></i>
             </button>
             <button (click)="toggleChat()" class="text-[var(--text)]/80 hover:text-[var(--text)] p-2 rounded-lg hover:bg-white/10 transition" title="Close Assistant" aria-label="Close Assistant">
               <i class="fas fa-times text-base" aria-hidden="true"></i>
             </button>
          </div>
        </div>

        <!-- Expanded 2-Column Body -->
        <div class="flex-1 flex overflow-hidden min-h-0">
          
          <!-- Left Sidebar: Recent Chats & Tips -->
          <div class="hidden md:flex w-72 flex-col bg-[var(--panel)] border-r border-[var(--border)] p-4 shrink-0 justify-between">
            <div class="space-y-4">
              <!-- New Chat Button -->
              <button 
                (click)="clearChat()"
                class="btn-size-lg w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] active:scale-95 text-white font-bold text-sm px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-lg shadow-[var(--primary)]/25"
              >
                <i class="fas fa-plus text-xs" aria-hidden="true"></i>
                <span>New Chat</span>
              </button>

              <!-- Recent Chats Header -->
              <div class="flex items-center justify-between px-1 mb-1">
                <span class="text-[11px] font-bold text-[var(--muted)]">Recent Chats</span>
                <div class="flex items-center gap-1.5">
                  <span class="text-[9px] bg-[var(--bg)] border border-[var(--border)] text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded-md font-semibold flex items-center gap-1" title="Your chats are saved securely and available on every device">
                    <i class="fa-solid fa-cloud text-[9px]" aria-hidden="true"></i> Synced
                  </span>
                  <button *ngIf="recentChats().length > 0" type="button" (click)="deleteAllChats()"
                          class="text-[9px] font-semibold text-[var(--muted)] hover:text-red-500 px-1" title="Delete all chats" aria-label="Delete all chats">
                    Delete all
                  </button>
                </div>
              </div>

              <!-- Recent Chats List -->
              <div class="space-y-1.5 overflow-y-auto max-h-[calc(88vh-260px)] no-scrollbar pr-1">
                <div *ngIf="recentChats().length === 0" class="p-3 text-center bg-[var(--bg)]/50 border border-dashed border-[var(--border)] rounded-xl">
                  <i class="fa-regular fa-comments text-lg text-[var(--muted)] mb-1" aria-hidden="true"></i>
                  <p class="text-[11px] text-[var(--muted)]">No saved chats yet.</p>
                  <span class="text-[9px] text-gray-500">Your chats are saved here automatically, on every device.</span>
                </div>

                <div 
                  *ngFor="let chat of recentChats()"
                  (click)="selectRecentChat(chat)"
                  class="p-3 rounded-xl border transition cursor-pointer flex items-center justify-between group"
                  [ngClass]="activeSessionId === chat.id ? 'bg-[var(--bg)] border-[var(--ai-accent)]/60 shadow-md' : 'bg-transparent border-transparent hover:bg-[var(--bg)]/60 hover:border-[var(--border)]'"
                >
                  <div class="flex items-center gap-3 min-w-0">
                    <i class="fa-regular fa-comments text-xs" [ngClass]="activeSessionId === chat.id ? 'text-[var(--ai-accent)]' : 'text-[var(--muted)]'" aria-hidden="true"></i>
                    <div class="min-w-0">
                      <input *ngIf="renamingId === chat.id" type="text" [(ngModel)]="renameDraft" maxlength="80"
                             (click)="$event.stopPropagation()" (keydown.enter)="saveRename(chat)" (keydown.escape)="cancelRename()"
                             (blur)="saveRename(chat)" aria-label="Chat name"
                             class="w-full text-xs font-bold bg-[var(--bg)] border border-[var(--ai-accent)] rounded px-1.5 py-0.5 text-[var(--text)] focus:outline-none" />
                      <h5 *ngIf="renamingId !== chat.id" class="text-xs font-bold truncate" [ngClass]="activeSessionId === chat.id ? 'text-[var(--text)]' : 'text-[var(--muted)] group-hover:text-[var(--text)]'">{{ chat.title }}</h5>
                      <span class="text-[10px] text-[var(--muted)] opacity-80 truncate block">{{ chat.time }}</span>
                    </div>
                  </div>
                  <button *ngIf="renamingId !== chat.id"
                    (click)="startRename(chat, $event)"
                    class="text-[var(--muted)] hover:text-[var(--ai-accent)] p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Rename chat" aria-label="Rename chat">
                    <i class="fa-solid fa-pen text-[10px]" aria-hidden="true"></i>
                  </button>
                  <button 
                    (click)="deleteRecentChat(chat.id, $event)" 
                    class="text-[var(--muted)] hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity" 
                    title="Delete Chat Session" aria-label="Delete Chat Session">
                    <i class="fa-solid fa-trash-can text-xs" aria-hidden="true"></i>
                  </button>
                </div>
              </div>
            </div>

            <!-- Tip Card at Bottom of Sidebar -->
            <div class="p-3.5 bg-[var(--bg)] border border-[var(--border)] rounded-2xl">
              <div class="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-bold text-xs mb-1">
                <i class="fa-regular fa-lightbulb" aria-hidden="true"></i>
                <span>Tip</span>
              </div>
              <p class="text-[11px] text-[var(--muted)] leading-relaxed">
                {{ isDoctor()
                  ? 'Type @ to pick one of your patients, then ask about their history, vitals, medicines or lab reports. Every fact comes with its date.'
                  : 'Just type what you need, e.g. "book a skin doctor tomorrow after 5pm". You confirm every booking or change.' }}
              </p>
            </div>
          </div>

          <!-- Right Column: Main Chat & Guidance Cards -->
          <div class="flex-1 flex flex-col min-w-0 bg-[var(--bg)] relative">
            <!-- Messages Container -->
            <div #expandedMessageContainer (scroll)="onChatScroll($event)" class="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar">
              
              <!-- Suggestions for the user's role (shown until the chat starts) -->
              <div *ngIf="messages().length === 0" class="mb-4">
                <div class="text-xs font-semibold text-[var(--muted)] mb-2.5 px-1">You can also ask me about:</div>
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  <button *ngFor="let s of suggestions()" type="button" (click)="useSuggestion(s)" [disabled]="isLoading()"
                          class="p-2.5 bg-[var(--panel)] hover:bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--ai-accent)]/50 rounded-xl text-left transition flex items-center gap-2.5 group disabled:opacity-60 min-w-0"
                          [title]="s.prompt || s.hint">
                    <span class="w-7 h-7 rounded-lg border flex items-center justify-center text-xs shrink-0 group-hover:scale-110 transition-transform"
                          [ngClass]="s.tone">
                      <i class="fa-solid" [ngClass]="s.icon" aria-hidden="true"></i>
                    </span>
                    <span class="min-w-0">
                      <span class="block text-[11px] font-bold text-[var(--text)] group-hover:text-[var(--ai-accent)] transition-colors truncate">{{ s.label }}</span>
                      <span class="block text-[10px] text-[var(--muted)] truncate">{{ s.hint }}</span>
                    </span>
                  </button>
                </div>
              </div>

              <!-- Shared Chat Messages Template outlet -->
              <ng-container *ngTemplateOutlet="chatMessagesContent"></ng-container>

            </div>

            <!-- Fixed Bottom Input Bar -->
            <div class="p-4 bg-[var(--panel)] border-t border-[var(--border)] shrink-0">
              <ng-container *ngTemplateOutlet="copilotPatientBar"></ng-container>
              <form (submit)="sendMessage(); $event.preventDefault()" class="relative flex items-center">
                <input
                  type="text"
                  [(ngModel)]="userInput"
                  (ngModelChange)="onUserInputChange($event)"
                  name="expandedUserInput"
                  [attr.maxlength]="maxMessageLength"
                  [disabled]="isLoading() || isListening()"
                  [placeholder]="isListening() ? 'Listening...' : (isDoctor() ? 'Ask about a patient (type @ to pick one) or your schedule...' : 'Ask anything, e.g. book a skin doctor tomorrow after 5pm')"
                  class="w-full bg-[var(--bg)] border border-[var(--border)] rounded-2xl py-3.5 pl-5 pr-[8rem] text-sm text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--ai-accent)] focus:ring-1 focus:ring-[var(--ai-accent)] disabled:opacity-50 transition"
                />
                <div class="absolute right-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    (click)="isVisionScannerOpen.set(true)"
                    [disabled]="isLoading()"
                    class="w-9 h-9 flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/10 rounded-xl transition"
                    title="Scan Prescription / Lab Report (Vision AI)" aria-label="Scan Prescription / Lab Report (Vision AI)">
                    <i class="fas fa-camera text-sm" aria-hidden="true"></i>
                  </button>
                  <button
                    type="button"
                    (click)="toggleVoiceInput()"
                    [disabled]="isLoading()"
                    [class.text-red-400]="isListening()"
                    [class.animate-pulse]="isListening()"
                    class="w-9 h-9 flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-white/10 rounded-xl transition"
                    title="Voice Input" aria-label="Voice Input">
                    <i class="fas" [class.fa-microphone]="!isListening()" [class.fa-microphone-slash]="isListening()" aria-hidden="true"></i>
                  </button>
                  <button *ngIf="streaming()" type="button" (click)="stopStreaming()" title="Stop" aria-label="Stop the answer"
                    class="w-9 h-9 flex items-center justify-center bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition shadow-md">
                    <i class="fas fa-stop text-xs" aria-hidden="true"></i>
                  </button>
                  <button
                    *ngIf="!streaming()"
                    type="submit"
                    [disabled]="!userInput.trim() || isLoading() || isListening()"
                    class="w-9 h-9 flex items-center justify-center bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:bg-[var(--border)] text-white disabled:text-[var(--muted)] rounded-xl transition shadow-md shadow-[var(--primary)]/20"
                  >
                    <i class="fas fa-paper-plane text-xs" aria-hidden="true"></i>
                  </button>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>


    <!-- REUSABLE CHAT MESSAGES CONTENT TEMPLATE -->
    <!-- Doctor co-pilot: the patient picked with @patient, and the picker itself -->
    <ng-template #copilotPatientBar>
      <div *ngIf="isDoctor()" class="relative mb-2">
        <div class="flex items-center gap-2 flex-wrap">
          <span *ngIf="copilotPatient() as picked"
                class="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-[var(--primary)]/10 text-[var(--ai-accent)] border border-[var(--ai-accent)]/30 rounded-full pl-2.5 pr-1 py-0.5">
            <i class="fas fa-user-injured text-[10px]" aria-hidden="true"></i>
            About: {{ picked.name }}
            <button type="button" (click)="clearCopilotPatient()" [disabled]="isLoading()"
                    class="w-4 h-4 flex items-center justify-center rounded-full hover:bg-[var(--primary)]/20"
                    title="Stop asking about this patient" aria-label="Stop asking about this patient">
              <i class="fas fa-times text-[9px]" aria-hidden="true"></i>
            </button>
          </span>
          <button *ngIf="!copilotPatient()" type="button" (click)="openPatientPicker()" [disabled]="isLoading()"
                  class="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--ai-accent)] border border-[var(--border)] rounded-full px-2.5 py-0.5 transition-colors"
                  title="Pick one of your patients (or type @ in the message)">
            <i class="fas fa-at text-[10px]" aria-hidden="true"></i> Patient
          </button>
        </div>

        <div *ngIf="patientPickerOpen()"
             class="absolute bottom-full left-0 mb-2 w-full max-w-sm bg-[var(--panel)] border border-[var(--border)] rounded-xl shadow-xl z-20 overflow-hidden"
             role="listbox" aria-label="Your patients">
          <div class="p-2 border-b border-[var(--border)]">
            <input type="text" [ngModel]="patientQuery()" (ngModelChange)="patientQuery.set($event)" name="copilotPatientQuery"
                   (keydown.escape)="closePatientPicker()" (keydown.enter)="pickFirstPatient($event)"
                   placeholder="Search your patients..." aria-label="Search your patients"
                   class="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--ai-accent)]" />
          </div>
          <div class="max-h-52 overflow-y-auto">
            <p *ngIf="copilotPatientsLoading()" class="px-3 py-2 text-xs text-[var(--muted)]">Loading your patients...</p>
            <p *ngIf="!copilotPatientsLoading() && filteredCopilotPatients().length === 0" class="px-3 py-2 text-xs text-[var(--muted)]">
              {{ copilotPatients().length === 0 ? 'You have no patients yet.' : 'No patient matches.' }}
            </p>
            <button *ngFor="let p of filteredCopilotPatients()" type="button" (click)="selectCopilotPatient(p)" role="option"
                    class="w-full text-left px-3 py-2 hover:bg-[var(--bg)] flex items-center justify-between gap-2 transition-colors">
              <span class="text-xs font-semibold text-[var(--text)] truncate">{{ p.name }}</span>
              <span *ngIf="p.lastAppointment" class="text-[10px] text-[var(--muted)] shrink-0">Last: {{ p.lastAppointment | date:'d MMM y' }}</span>
            </button>
          </div>
          <div class="px-3 py-1.5 border-t border-[var(--border)] text-[10px] text-[var(--muted)]">
            Only your own patients. Contact details are never sent to the AI.
          </div>
        </div>
      </div>
    </ng-template>

    <ng-template #chatMessagesContent>
      <!-- Welcome Message -->
      <div class="flex gap-2.5 max-w-[92%]">
        <div class="w-9 h-9 rounded-full bg-[var(--primary)]/20 border border-[var(--ai-accent)]/40 flex items-center justify-center shrink-0">
          <i class="fas fa-robot text-xs text-[var(--ai-accent)]" aria-hidden="true"></i>
        </div>
        <div class="bg-[var(--panel)] p-3.5 rounded-2xl rounded-tl-none shadow-md border border-[var(--border)] text-[var(--text)]">
          <p class="text-sm" *ngIf="!isDoctor()">Hello! I'm your Nadiva Assistant. Tell me what you need in your own words: I can find doctors, check open slots, book, move or cancel appointments (you confirm every change), and explain health topics.</p>
          <p class="text-sm" *ngIf="isDoctor()">Hello Doctor. I'm your clinical co-pilot. Pick a patient with &#64; and ask about their history, vitals, medicines or lab reports, or ask about your schedule. I cite the record and date for every fact, and I only see your own patients.</p>
          <p class="text-[10px] text-[var(--muted)] mt-2 italic font-medium">{{ isDoctor() ? 'This AI assistant is for clinical guidance and does not replace medical evidence.' : 'Nadiva AI can provide health guidance but is not a substitute for professional medical advice.' }}</p>
          
          <div class="flex flex-wrap gap-2 mt-3">
            <button 
              *ngIf="!isDoctor()"
              (click)="startBooking()"
              class="btn-size-lg flex items-center gap-2 px-3.5 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-xl text-xs font-bold transition transform active:scale-95 shadow-md shadow-[var(--primary)]/20"
            >
              <i class="fas fa-calendar-plus" aria-hidden="true"></i>
              Book Appointment
            </button>

            <button 
              (click)="isVisionScannerOpen.set(true)"
              class="btn-size-lg flex items-center gap-2 px-3.5 bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--ai-accent)] text-[var(--text)] rounded-xl text-xs font-bold transition transform active:scale-95"
            >
              <i class="fas fa-camera" aria-hidden="true"></i>
              Scan Prescription
            </button>

            <button *ngIf="isDoctor()" type="button" (click)="askTopic('Brief me on my next patient')" [disabled]="isLoading()"
              class="btn-size-lg flex items-center gap-2 px-3.5 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-xl text-xs font-bold transition transform active:scale-95 shadow-md shadow-[var(--primary)]/20">
              <i class="fas fa-user-clock" aria-hidden="true"></i>
              Brief my next patient
            </button>

            <button *ngIf="isDoctor()" type="button" (click)="askTopic('What is my schedule today?')" [disabled]="isLoading()"
              class="btn-size-lg flex items-center gap-2 px-3.5 bg-transparent border border-[var(--border)] hover:border-[var(--ai-accent)] text-[var(--text)] rounded-xl text-xs font-bold transition transform active:scale-95">
              <i class="fas fa-calendar-day" aria-hidden="true"></i>
              Today's schedule
            </button>

            <button 
              *ngIf="isDoctor()"
              (click)="isClinicalDictationOpen.set(true)"
              class="btn-size-lg flex items-center gap-2 px-3.5 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-xl text-xs font-bold transition transform active:scale-95 shadow-md shadow-[var(--primary)]/20"
            >
              <i class="fas fa-microphone-alt" aria-hidden="true"></i>
              Voice Dictation (SOAP)
            </button>
          </div>
        </div>
      </div>

      <!-- Dynamic Messages -->
      <div *ngFor="let msg of messages()" class="flex flex-col gap-2" [ngClass]="msg.isAi ? 'max-w-[95%]' : 'max-w-[85%] ml-auto'">
        <div class="flex gap-2.5" [ngClass]="msg.isAi ? '' : 'flex-row-reverse text-right'">
          <div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-md" 
               [ngClass]="msg.isAi ? 'bg-[var(--primary)]/20 border border-[var(--ai-accent)]/40' : 'bg-[var(--primary)]'">
            <i class="fas" [ngClass]="msg.isAi ? 'fa-robot text-xs text-[var(--ai-accent)]' : 'fa-user text-xs text-[var(--text)]'" aria-hidden="true"></i>
          </div>
          <div class="p-3.5 rounded-2xl shadow-md border" 
               [ngClass]="msg.isAi ? 'bg-[var(--panel)] text-[var(--text)] rounded-tl-none border-[var(--border)]' : 'bg-[var(--primary)] text-white rounded-tr-none border-[var(--ai-accent)]'">
            <div *ngIf="msg.isAi && msg.status && !msg.text" class="flex items-center gap-2 text-xs text-[var(--muted)]">
              <i class="fas fa-circle-notch fa-spin text-[var(--ai-accent)]" aria-hidden="true"></i> {{ msg.status }}
            </div>
            <div *ngIf="msg.isAi" [innerHTML]="formatAiMessage(msg.text)" class="text-sm" [attr.aria-busy]="msg.streaming || null"></div>
            <span *ngIf="msg.streaming && msg.text" class="inline-block w-1.5 h-3.5 align-middle bg-[var(--primary)] animate-pulse rounded-sm" aria-hidden="true"></span>
            <p *ngIf="!msg.isAi" class="text-sm whitespace-pre-wrap">{{ msg.text }}</p>
            <span class="text-[9px] mt-1 block opacity-60 text-right">{{ msg.timestamp | date:'shortTime' }}</span>
          </div>
        </div>

        <!-- Emergency / urgent-care notice (from the server's red-flag rules or the AI's triage) -->
        <div *ngIf="msg.emergency as em" role="alert" class="ml-10 rounded-xl border p-3.5 space-y-2.5 shadow-md"
             [ngClass]="em.level === 'EMERGENCY'
               ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-950/60 dark:border-rose-500/60 dark:text-rose-100'
               : 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/50 dark:border-amber-500/50 dark:text-amber-100'">
          <div class="flex items-start gap-2">
            <i class="fas mt-0.5" [ngClass]="em.category === 'MENTAL_HEALTH' ? 'fa-hand-holding-heart' : (em.level === 'EMERGENCY' ? 'fa-triangle-exclamation' : 'fa-clock')" aria-hidden="true"></i>
            <div class="min-w-0">
              <div class="text-sm font-bold">{{ em.title }}</div>
              <p class="text-xs mt-0.5 leading-relaxed">{{ em.message }}</p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <a *ngFor="let c of em.contacts; let first = first" [href]="'tel:' + c.number"
               class="h-9 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
               [ngClass]="first && em.level === 'EMERGENCY'
                 ? 'bg-rose-600 hover:bg-rose-700 text-white'
                 : 'bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/20 hover:bg-white dark:hover:bg-white/20'">
              <i class="fas fa-phone" aria-hidden="true"></i> {{ c.label }}: {{ c.number }}
            </a>
            <button *ngIf="em.emergencyBooking && !isDoctor()" type="button" (click)="openEmergencyBooking()"
                    class="h-9 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/20 hover:bg-white dark:hover:bg-white/20 transition-colors">
              <i class="fas fa-bolt" aria-hidden="true"></i> Emergency booking
            </button>
          </div>
          <p *ngIf="em.reasons?.length" class="text-[10px] opacity-80">Flagged for: {{ em.reasons!.join(', ') }}</p>
        </div>

        <!-- Suggestion Cards based on type -->
        <div *ngIf="msg.suggestion" class="ml-10 space-y-2 animate-in zoom-in-95 duration-200">
           
           <!-- SPECIALIZATIONS -->
           <div *ngIf="msg.suggestion.type === 'SPECIALIZATIONS'" class="flex flex-wrap gap-2 py-1">
              <button *ngFor="let spec of msg.suggestion.specializations" 
                      (click)="selectSpecialization(spec, msg.suggestion.reason)"
                      class="btn-size-sm px-3 bg-[var(--panel)] border border-[var(--border)] text-[var(--text)] rounded-lg text-[11px] font-semibold hover:border-[var(--ai-accent)] hover:text-[var(--ai-accent)] transition shadow-sm inline-flex items-center justify-center">
                 {{ spec }}
              </button>
           </div>

           <!-- DOCTOR LIST -->
           <div *ngIf="msg.suggestion.type === 'DOCTORS'" class="space-y-3">
             <div class="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
                <div *ngFor="let doc of msg.suggestion.doctors" 
                     (click)="chooseDoctorSuggestion(doc, msg.suggestion.reason)"
                     class="min-w-[200px] bg-[var(--panel)] border border-[var(--border)] p-4 rounded-xl shadow-md hover:border-[var(--ai-accent)] border-2 cursor-pointer transition hover:shadow-lg">
                   <div class="flex items-start gap-3 mb-3">
                      <div class="w-12 h-12 rounded-full bg-[var(--bg)] flex items-center justify-center overflow-hidden shrink-0 border border-[var(--border)]">
                         <img *ngIf="doc.profileImageUrl" [src]="doc.profileImageUrl" class="w-full h-full object-cover">
                         <i *ngIf="!doc.profileImageUrl" class="fas fa-user-md text-xl text-[var(--ai-accent)]" aria-hidden="true"></i>
                      </div>
                       <div class="overflow-hidden">
                          <div class="text-[12px] font-bold truncate flex items-center gap-1.5 text-[var(--text)]">
                             {{ doc.name }}
                             <i *ngIf="doc.isVerified" class="fa-solid fa-circle-check text-[var(--ai-accent)] text-[10px]" title="Verified" aria-hidden="true"></i>
                             <span *ngIf="doc['isOnLeave']" class="px-1.5 py-0.5 bg-red-900/40 text-red-700 dark:text-red-400 text-[8px] font-black uppercase rounded-md border border-red-800 shrink-0">Away</span>
                          </div>
                          <div class="text-[10px] text-[var(--ai-accent)] font-medium truncate">{{ doc.specialization }}</div>
                       </div>
                   </div>
                   
                   <div class="space-y-1.5 mb-3">
                      <div class="flex items-center gap-1.5 text-[10px] text-[var(--muted)]">
                         <i class="fas fa-star text-amber-700 dark:text-amber-400" aria-hidden="true"></i>
                         <span>{{ doc.experience }} Years Experience</span>
                      </div>
                      <div class="flex items-center gap-1.5 text-[10px] text-[var(--muted)]">
                         <i class="fas fa-language text-[var(--ai-accent)]" aria-hidden="true"></i>
                         <span class="truncate">{{ doctorLanguages(doc.languages) }}</span>
                      </div>
                   </div>

                   <div class="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                      <span class="text-[10px] text-[var(--muted)]">Consultation Fee</span>
                      <span class="text-[12px] font-bold text-emerald-700 dark:text-emerald-400">₹{{ doc.consultationFee }}</span>
                   </div>
                   <div *ngIf="doc.recommendedDate && doc.recommendedSlot"
                        class="mt-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2 text-[10px] text-emerald-700 dark:text-emerald-300">
                      <i class="fa-solid fa-calendar-check mr-1" aria-hidden="true"></i>
                      Earliest: {{ doc.recommendedDate | date:'mediumDate' }} at {{ doc.recommendedSlot }}
                   </div>
                </div>
             </div>
             
             <button (click)="startBooking()" class="text-xs text-[var(--ai-accent)] hover:text-[var(--text)] hover:underline flex items-center gap-1 pl-1">
                <i class="fas fa-arrow-left" aria-hidden="true"></i> Change Specialization
             </button>
           </div>

           <!-- DATE SELECTION -->
           <div *ngIf="msg.suggestion.type === 'DATES'" class="bg-[var(--panel)] border border-[var(--border)] p-4 rounded-xl shadow-md">
              <div class="text-[10px] font-bold text-[var(--muted)] mb-3">Select Appointment Date</div>
              <div class="flex flex-wrap gap-2 mb-3">
                  <button (click)="selectRelativeDate(msg.suggestion.doctorId!, 0, msg.suggestion.reason)" class="btn-size-md px-4 bg-[var(--bg)] border border-[var(--border)] text-[var(--ai-accent)] rounded-lg text-xs font-bold hover:bg-[var(--primary)] hover:text-white transition inline-flex items-center justify-center">Today</button>
                 <button (click)="selectRelativeDate(msg.suggestion.doctorId!, 1, msg.suggestion.reason)" class="btn-size-md px-4 bg-[var(--bg)] border border-[var(--border)] text-[var(--ai-accent)] rounded-lg text-xs font-bold hover:bg-[var(--primary)] hover:text-white transition inline-flex items-center justify-center">Tomorrow</button>
                 
                 <div class="mt-2 text-[var(--text)]">
                    <app-date-picker
                      #customDP
                      label="Custom Date"
                      [minDate]="minDate"
                      placeholder="DD-MM-YYYY"
                      (dateChange)="onDateSelected(msg.suggestion.doctorId!, $event, msg.suggestion.reason)">
                    </app-date-picker>
                 </div>
              </div>
              <button (click)="changeDoctor(msg.suggestion)" class="text-xs text-[var(--ai-accent)] hover:text-[var(--text)] hover:underline flex items-center gap-1 pl-1">
                <i class="fas fa-arrow-left" aria-hidden="true"></i> Change Doctor
             </button>
           </div>

           <!-- SLOT GRID -->
           <div *ngIf="msg.suggestion.type === 'SLOTS'" class="bg-[var(--panel)] border border-[var(--border)] p-4 rounded-xl shadow-md">
              <div class="flex justify-between items-center mb-3">
                 <div class="text-[10px] font-bold text-[var(--muted)]">Available Slots</div>
                 <div class="text-[10px] font-bold text-[var(--ai-accent)]">{{ msg.suggestion.date | date:'mediumDate' }}</div>
              </div>
              <div class="grid grid-cols-3 gap-2 mb-3">
                 <button *ngFor="let slot of msg.suggestion.slots" 
                         (click)="selectFinalSlot(msg.suggestion.doctorId!, msg.suggestion.date!, slot, msg.suggestion.reason)"
                         class="btn-size-sm px-2 bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] rounded-lg text-[10px] font-bold hover:bg-[var(--primary)] hover:text-white hover:border-[var(--ai-accent)] transition inline-flex items-center justify-center">
                    {{ slot }}
                 </button>
              </div>
              <button (click)="selectDoctor(msg.suggestion.doctorId!, msg.suggestion.reason)" class="text-xs text-[var(--ai-accent)] hover:text-[var(--text)] hover:underline flex items-center gap-1 pl-1">
                <i class="fas fa-arrow-left" aria-hidden="true"></i> Change Date
             </button>
           </div>

            <!-- CONFIRMATION & PAYMENT -->
           <div *ngIf="msg.suggestion.type === 'CONFIRM'" class="bg-[var(--primary)] text-white p-5 rounded-xl shadow-lg relative overflow-hidden">
              <div class="relative z-10">
                 <div class="text-[10px] opacity-80 mb-1">
                    {{ msg.suggestion.reason?.startsWith('RESCHEDULE') ? 'Rescheduling Overview' : 'Appointment Overview' }}
                 </div>
                 <div class="font-bold text-base mb-1">{{ msg.suggestion.doctorName }}</div>
                 <div class="text-[11px] opacity-90 mb-4">{{ msg.suggestion.specialization }}</div>
                 
                 <div class="space-y-2 mb-6">
                    <div *ngIf="msg.suggestion.reason?.startsWith('RESCHEDULE')" class="p-2 bg-white/10 rounded-lg mb-3 border border-white/20">
                       <div class="text-[9px] uppercase tracking-tighter opacity-70 mb-1">Rescheduling from</div>
                       <div class="text-[11px] font-medium flex items-center gap-2">
                         <i class="fas fa-history opacity-50" aria-hidden="true"></i>
                         {{ msg.suggestion.originalDate | date:'mediumDate' }} at {{ msg.suggestion.originalSlot }}
                       </div>
                    </div>

                    <div class="flex items-center gap-3 text-xs">
                       <i class="fas fa-calendar-day opacity-70" aria-hidden="true"></i>
                       <span>{{ msg.suggestion.date | date:'fullDate' }}</span>
                    </div>
                    <div class="flex items-center gap-3 text-xs">
                       <i class="fas fa-clock opacity-70" aria-hidden="true"></i>
                       <span>{{ msg.suggestion.slot }}</span>
                    </div>
                    <div *ngIf="!msg.suggestion.reason?.startsWith('RESCHEDULE')" class="flex items-center gap-3 text-xs">
                       <i class="fas fa-wallet opacity-70" aria-hidden="true"></i>
                       <span class="font-bold">₹{{ msg.suggestion.consultationFee }}</span>
                    </div>
                    
                    <div class="mt-4 p-2 bg-white/10 rounded-lg border border-white/20">
                       <div class="text-[9px] uppercase tracking-tighter opacity-70 mb-1">Reason for visit</div>
                       <input type="text" [(ngModel)]="editableReason" 
                              [name]="'reason_' + msg.timestamp.getTime()"
                              class="w-full bg-transparent border-none text-[11px] font-medium placeholder-white/50 focus:ring-0 p-0"
                              placeholder="State your reason...">
                    </div>
                 </div>

                 <button
                   (click)="openPaymentPopup(msg.suggestion)"
                   class="w-full py-3 bg-white text-emerald-800 rounded-xl text-xs font-bold shadow-xl hover:bg-emerald-50 transition active:scale-95 flex items-center justify-center gap-2 mb-3"
                 >
                   <i class="fas fa-check-circle" aria-hidden="true"></i>
                   {{ msg.suggestion.reason?.startsWith('RESCHEDULE') ? 'Confirm Reschedule' : 'Confirm & Pay Now' }}
                 </button>
                 
                 <button (click)="onDateSelected(msg.suggestion.doctorId!, msg.suggestion.date!, msg.suggestion.reason)" class="w-full text-xs text-[var(--text)]/70 hover:text-[var(--text)] flex items-center justify-center gap-1">
                    <i class="fas fa-arrow-left" aria-hidden="true"></i> Change Slot
                 </button>
              </div>
              <i class="fas fa-calendar-check absolute -bottom-4 -right-4 text-8xl opacity-10 rotate-12" aria-hidden="true"></i>
           </div>

           <!-- MY APPOINTMENTS -->
           <div *ngIf="msg.suggestion.type === 'MY_APPOINTMENTS'" class="space-y-3">
              <div *ngFor="let appt of msg.suggestion.appointments" 
                   class="bg-[var(--panel)] border border-[var(--border)] p-4 rounded-xl shadow-sm">
                 <div class="flex items-center justify-between mb-3">
                    <div>
                       <div class="text-[12px] font-bold text-[var(--text)]">{{ appt.doctorName }}</div>
                       <div class="text-[10px] text-[var(--muted)]">{{ appt.appointmentDateTime | date:'medium' }}</div>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[8px] font-bold uppercase"
                          [ngClass]="{
                             'bg-emerald-900/40 text-emerald-700 dark:text-emerald-400': appt.status === 'CONFIRMED',
                             'bg-yellow-900/40 text-yellow-700 dark:text-yellow-400': appt.status === 'PENDING',
                             'bg-red-900/40 text-red-700 dark:text-red-400': appt.status === 'CANCELLED'
                          }">
                       {{ appt.status }}
                    </span>
                 </div>
                 <div class="flex gap-2">
                    <button (click)="cancelAppointment(appt.id)" 
                            class="flex-1 py-2 bg-red-900/30 text-red-700 dark:text-red-400 border border-red-800 rounded-lg text-[10px] font-bold hover:bg-red-600 hover:text-[var(--text)] transition">
                       Cancel
                    </button>
                    <button (click)="rescheduleAppointment(appt.id)" 
                            class="flex-1 py-2 bg-[var(--bg)] border border-[var(--border)] text-[var(--ai-accent)] rounded-lg text-[10px] font-bold hover:bg-[var(--primary)] hover:text-white transition">
                       Reschedule
                    </button>
                 </div>
              </div>
           </div>

        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading() && !streaming()" class="flex gap-2 max-w-[85%]">
        <div class="w-8 h-8 rounded-full bg-[var(--primary)]/20 border border-[var(--ai-accent)]/40 flex items-center justify-center shrink-0">
          <i class="fas fa-robot text-xs text-[var(--ai-accent)]" aria-hidden="true"></i>
        </div>
        <div class="bg-[var(--panel)] p-3 rounded-2xl rounded-tl-none shadow-sm border border-[var(--border)] flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-bounce"></span>
          <span class="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-bounce [animation-delay:0.2s]"></span>
          <span class="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-bounce [animation-delay:0.4s]"></span>
        </div>
      </div>
    </ng-template>

    <!-- Vision AI Prescription & Report Scanner Modal -->
    <app-vision-scanner
      *ngIf="isVisionScannerOpen()"
      (closeModal)="isVisionScannerOpen.set(false)"
      (scanComplete)="onVisionScanComplete($event)"
    ></app-vision-scanner>

    <!-- AI Doctor Voice Dictation Modal -->
    <app-clinical-dictation
      *ngIf="isClinicalDictationOpen()"
      (closeModal)="isClinicalDictationOpen.set(false)"
      (dictationComplete)="onDictationComplete($event)"
    ></app-clinical-dictation>

    <!-- Payment Popup Integration -->
    <app-payment-popup
      [isVisible]="isPaymentPopupVisible"
      [amount]="currentSuggestion?.consultationFee || 0"
      [title]="'Appointment Booking via AI'"
      [patientId]="patientId()"
      [appointmentBookingDetails]="getAppointmentBookingDetails()"
      [paymentType]="'APPOINTMENT'"
      [additionalInfo]="getPaymentInfo()"
      (paymentSuccess)="onPaymentSuccess($event)"
      (paymentCancel)="isPaymentPopupVisible = false"
      (paymentError)="onPaymentError($event)"
    ></app-payment-popup>
  `,
  styles: [`
    :host { display: block; }
    .ai-theme {
      --primary: #047857;
      --primary-hover: #065f46;
      --primary-soft: rgba(4, 120, 87, 0.12);
      --ai-accent: #047857;
    }
    :host-context(.dark) .ai-theme {
      --primary: #047857;
      --primary-hover: #059669;
      --primary-soft: rgba(52, 211, 153, 0.14);
      --ai-accent: #34d399;
    }
    .animate-in { animation: slideUp 0.3s ease-out; }
    @keyframes slideUp {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  `]
})
export class AiAssistantWidgetComponent implements AfterViewChecked, OnInit {
  @ViewChild('messageContainer') private messageContainer!: ElementRef;
  @ViewChild('expandedMessageContainer') private expandedMessageContainer!: ElementRef;

  private aiService = inject(AiAssistantService);
  private appointmentService = inject(AppointmentService);
  private authService = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private confirm = inject(ConfirmService);

  /** Emergency banner shortcut: Find & Book with the emergency booking form open */
  openEmergencyBooking() {
    if (this.isOpen()) {
      this.toggleChat();
    }
    this.router.navigate(['/patient/book-appointment'], { queryParams: { emergency: 1 } });
  }

  isOpen = signal(false);
  /** Tells the mobile "Ask AI" tab whether the assistant is open, so it can show as active */
  private readonly announceOpenState = effect(() => {
    const open = this.isOpen();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('nadiva-assistant-state', { detail: open }));
    }
  });
  isExpanded = signal(false);
  isDoctor = signal(false);
  isLoading = signal(false);
  isVisionScannerOpen = signal(false);
  isClinicalDictationOpen = signal(false);
  messages = signal<ChatMessage[]>([]);
  userInput = '';
  editableReason = '';

  recentChats = signal<SavedChatSession[]>([]);
  activeSessionId: string | null = null;

  // Date constraints
  private getLocalDateString(date: Date = new Date()): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  minDate = this.getLocalDateString();

  // Payment State
  isPaymentPopupVisible = false;
  // Voice Recognition State
  isListening = signal(false);
  private recognition: any;

  // ---- Doctor co-pilot: the patient picked with @patient (own patients only; checked again on the server)
  copilotPatient = signal<AiCopilotPatient | null>(null);
  copilotPatients = signal<AiCopilotPatient[]>([]);
  copilotPatientsLoading = signal(false);
  patientPickerOpen = signal(false);
  patientQuery = signal('');
  private copilotPatientsLoaded = false;

  filteredCopilotPatients = computed(() => {
    const query = this.patientQuery().trim().toLowerCase();
    const list = this.copilotPatients();
    return (query ? list.filter(p => p.name.toLowerCase().includes(query)) : list).slice(0, 30);
  });

  openPatientPicker(query = '') {
    if (!this.isDoctor()) return;
    this.patientQuery.set(query);
    this.patientPickerOpen.set(true);
    if (this.copilotPatientsLoaded || this.copilotPatientsLoading()) return;
    this.copilotPatientsLoading.set(true);
    this.aiService.listCopilotPatients().subscribe({
      next: list => {
        this.copilotPatients.set(list);
        this.copilotPatientsLoaded = true;
        this.copilotPatientsLoading.set(false);
      },
      error: () => {
        this.copilotPatientsLoading.set(false);
        this.toast.showError('Could not load your patients.');
      }
    });
  }

  closePatientPicker() {
    this.patientPickerOpen.set(false);
  }

  /** "@" plus letters at the end of the message opens the picker with those letters as the search */
  onUserInputChange(value: string) {
    if (!this.isDoctor()) return;
    const mention = /(^|\s)@([\p{L} .'-]{0,40})$/u.exec(value ?? '');
    if (mention) {
      this.openPatientPicker(mention[2]);
    } else if (this.patientPickerOpen() && !(value ?? '').includes('@')) {
      this.closePatientPicker();
    }
  }

  selectCopilotPatient(patient: AiCopilotPatient) {
    this.copilotPatient.set(patient);
    // Drop the typed "@name" from the message: the chip shows who the question is about
    this.userInput = this.userInput.replace(/(^|\s)@[\p{L} .'-]{0,40}$/u, '$1').trimStart();
    this.closePatientPicker();
  }

  pickFirstPatient(event: Event) {
    event.preventDefault();
    const first = this.filteredCopilotPatients()[0];
    if (first) this.selectCopilotPatient(first);
  }

  clearCopilotPatient() {
    this.copilotPatient.set(null);
    this.closePatientPicker();
  }

  /** The picked patient's id for a typed doctor message (never for button actions) */
  private copilotPatientId(text: string): number | undefined {
    if (!this.isDoctor() || text.startsWith('ACTION_')) return undefined;
    return this.copilotPatient()?.id ?? undefined;
  }

  currentSuggestion: AiBookingSuggestion | null = null;
  patientId = () => this.authService.user()?.id || 0;

  constructor() { }

  ngOnInit() {
    this.isDoctor.set(this.authService.user()?.role === 'DOCTOR');
    this.initVoiceRecognition();
    this.clearOldLocalChats();
    this.loadRecentChats();
  }

  private initVoiceRecognition() {
    if (typeof window === 'undefined') return;
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.warn('Speech recognition not supported in this browser.');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-US';

    this.recognition.onstart = () => this.isListening.set(true);
    this.recognition.onend = () => this.isListening.set(false);
    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      this.isListening.set(false);
      if (event.error === 'not-allowed') {
        this.toast.showError('Microphone permission denied.');
      }
    };

    this.recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      this.userInput = transcript;
      this.sendMessage();
    };
  }

  // ---- Saved chats: kept on the server (encrypted) so they follow the user to every device

  renamingId: string | null = null;
  renameDraft = '';
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  /** Chats used to be kept in this browser; those copies (with health details) are removed */
  private clearOldLocalChats() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.removeItem('caresync_ai_sessions');
      const id = this.authService.user()?.id ?? this.authService.userId();
      if (id != null) localStorage.removeItem(`caresync_ai_sessions_${id}`);
    } catch (e) { }
  }

  loadRecentChats() {
    if (!this.authService.isAuthenticated()) return;
    this.aiService.listConversations().subscribe({
      next: list => this.recentChats.set(list.map(c => ({
        id: c.id,
        title: c.title || 'New chat',
        time: this.chatTime(c.updatedAt),
        timestamp: new Date(c.updatedAt).getTime(),
        messages: [],
        conversationId: c.id
      }))),
      error: () => { }
    });
  }

  private chatTime(iso: string): string {
    const date = new Date(iso);
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return date.toDateString() === new Date().toDateString()
      ? `Today, ${time}`
      : `${date.toLocaleDateString([], { day: 'numeric', month: 'short' })}, ${time}`;
  }

  /** After an answer: the server has saved it already, so just refresh the list (once per burst) */
  saveCurrentSession() {
    this.activeSessionId = this.aiService.currentConversationId();
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => this.loadRecentChats(), 400);
  }

  selectRecentChat(session: SavedChatSession) {
    if (this.streaming() || this.isLoading()) return;
    this.aiService.getConversation(session.id).subscribe({
      next: conv => {
        this.followLatest = true;
        this.activeSessionId = conv.id;
        // Continue that chat's own conversation, so contexts never mix
        this.aiService.useConversation(conv.id);
        this.messages.set(conv.messages.map(m => ({
          text: m.text,
          isAi: m.role === 'assistant',
          timestamp: new Date(m.createdAt),
          suggestion: m.suggestion ?? undefined,
          emergency: m.emergency ?? undefined
        })));
      },
      error: () => {
        this.toast.showError('Could not open this chat.');
        this.loadRecentChats();
      }
    });
  }

  deleteRecentChat(sessionId: string, event: Event) {
    event.stopPropagation();
    this.aiService.deleteConversation(sessionId).subscribe({
      next: () => {
        this.recentChats.update(chats => chats.filter(c => c.id !== sessionId));
        if (this.activeSessionId === sessionId) {
          this.activeSessionId = null;
          this.messages.set([]);
          this.aiService.resetConversation();
        }
      },
      error: () => this.toast.showError('Could not delete this chat.')
    });
  }

  async deleteAllChats() {
    const ok = await this.confirm.ask({
      title: 'Delete all chats',
      message: 'Delete all your saved AI chats on every device? This cannot be undone.',
      confirmLabel: 'Delete all',
      cancelLabel: 'Keep them',
      danger: true
    });
    if (!ok) return;
    this.aiService.deleteAllConversations().subscribe({
      next: () => {
        this.recentChats.set([]);
        this.activeSessionId = null;
        this.messages.set([]);
        this.aiService.resetConversation();
        this.toast.showSuccess('All chats deleted.');
      },
      error: () => this.toast.showError('Could not delete your chats.')
    });
  }

  startRename(chat: SavedChatSession, event: Event) {
    event.stopPropagation();
    this.renamingId = chat.id;
    this.renameDraft = chat.title;
  }

  cancelRename() {
    this.renamingId = null;
  }

  saveRename(chat: SavedChatSession) {
    if (this.renamingId !== chat.id) return;
    const title = this.renameDraft.trim().slice(0, 80);
    this.renamingId = null;
    if (!title || title === chat.title) return;
    this.aiService.renameConversation(chat.id, title).subscribe({
      next: saved => this.recentChats.update(chats => chats.map(c => (c.id === chat.id ? { ...c, title: saved.title } : c))),
      error: () => this.toast.showError('Could not rename this chat.')
    });
  }

  toggleVoiceInput() {
    if (!this.recognition) {
      this.toast.showError('Voice recognition is not supported in your browser.');
      return;
    }

    if (this.isListening()) {
      this.recognition.stop();
    } else {
      this.recognition.start();
    }
  }

  /** The "Ask AI" tab in the mobile bottom bar (app-shell) opens and closes the assistant through this event. */
  @HostListener('window:nadiva-toggle-assistant')
  onToggleRequest() {
    this.toggleChat();
  }

  toggleChat() {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.isExpanded.set(false);
    } else {
      this.isOpen.set(true);
    }
  }

  expandChat() {
    this.isOpen.set(true);
    this.isExpanded.set(true);
  }

  minimizeChat() {
    this.isExpanded.set(false);
  }

  /** Suggestion tiles: a prompt to send, or an action (start booking, pick a patient) */
  readonly suggestions = computed<ChatSuggestion[]>(() => (this.isDoctor() ? DOCTOR_SUGGESTIONS : PATIENT_SUGGESTIONS));

  useSuggestion(s: ChatSuggestion) {
    if (this.isLoading()) return;
    if (s.action === 'BOOK') {
      this.startBooking();
    } else if (s.action === 'PICK_PATIENT') {
      this.userInput = s.prompt ?? '';
      this.openPatientPicker();
    } else if (s.prompt) {
      this.askTopic(s.prompt);
    }
  }

  askTopic(topicPrompt: string) {
    this.sendMessage(topicPrompt);
  }

  clearChat() {
    if (this.messages().length > 0) {
      this.saveCurrentSession();
    }
    this.aiService.resetConversation();
    this.activeSessionId = null;
    this.messages.set([]);
    this.userInput = '';
    this.clearCopilotPatient();
    this.followLatest = true;
  }

  startBooking() {
    this.sendMessage(`ACTION_GET_SPECIALIZATIONS`);
  }

  selectSpecialization(spec: string, reason?: string) {
    this.sendMessage(`ACTION_SELECT_SPECIALIZATION_${spec}${reason ? '_' + reason : ''}`);
  }

  doctorLanguages(value: unknown): string {
    const items = Array.isArray(value) ? value : String(value ?? '').split(',');
    const text = items.map(item => String(item).trim()).filter(Boolean).join(', ');
    return text || 'Not provided';
  }

  selectDoctor(doctorId: number, reason?: string) {
    this.sendMessage(`ACTION_SELECT_DOCTOR_${doctorId}${reason ? '_' + reason : ''}`);
  }

  chooseDoctorSuggestion(doctor: DoctorSuggestion, reason?: string) {
    if (doctor.recommendedDate && doctor.recommendedSlot) {
      this.selectFinalSlot(doctor.id, doctor.recommendedDate, doctor.recommendedSlot, reason);
      return;
    }
    this.selectDoctor(doctor.id, reason);
  }

  selectRelativeDate(doctorId: number, daysToAdd: number, reason?: string) {
    const date = new Date();
    date.setDate(date.getDate() + daysToAdd);
    const dateStr = this.getLocalDateString(date);
    this.sendMessage(`ACTION_SELECT_DATE_${doctorId}_${dateStr}${reason ? '_' + reason : ''}`);
  }

  onDateSelected(doctorId: number, dateStr: string, reason?: string) {
    if (!dateStr) return;
    this.sendMessage(`ACTION_SELECT_DATE_${doctorId}_${dateStr}${reason ? '_' + reason : ''}`);
  }

  selectFinalSlot(doctorId: number, date: string, slot: string, reason?: string) {
    this.sendMessage(`ACTION_SELECT_SLOT_${doctorId}_${date}_${slot}${reason ? '_' + reason : ''}`);
  }

  async cancelAppointment(apptId: number) {
    const ok = await this.confirm.ask({
      title: 'Cancel appointment',
      message: 'Cancel this appointment? This cannot be undone.',
      confirmLabel: 'Cancel appointment',
      cancelLabel: 'Keep it',
      danger: true
    });
    if (!ok) return;
    this.sendingInternalAction = true;
    this.sendMessage(`ACTION_CANCEL_APPOINTMENT_${apptId}`);
  }

  /** "Change Doctor" on the date card: back to the doctor list (or the specializations when none is known) */
  changeDoctor(suggestion: AiBookingSuggestion) {
    if (suggestion.specialization) {
      this.selectSpecialization(suggestion.specialization, suggestion.reason);
    } else {
      this.startBooking();
    }
  }

  rescheduleAppointment(apptId: number) {
    this.sendingInternalAction = true;
    this.sendMessage(`ACTION_START_RESCHEDULE_${apptId}`);
  }

  private sendingInternalAction = false;

  /** Same limit as the server (AiChatRequest.MAX_MESSAGE_LENGTH) */
  readonly maxMessageLength = 2000;

  sendMessage(text: string = this.userInput.trim()) {
    if (!text || this.isLoading()) return;
    // Typed text is capped by maxlength; voice input fills the box in code, so check here too
    if (text.length > this.maxMessageLength) {
      this.toast.showError(`Your message is too long. Please keep it under ${this.maxMessageLength} characters.`);
      return;
    }
    this.followLatest = true;

    // Add user message to UI (unless it's a hidden action)
    const isAction = text.startsWith('ACTION_');
    if (!isAction) {
      this.messages.update(msgs => [...msgs, {
        text,
        isAi: false,
        timestamp: new Date()
      }]);
      this.userInput = '';
    }

    this.isLoading.set(true);

    if (!isAction && typeof fetch === 'function' && typeof AbortController !== 'undefined') {
      this.streamAnswer(text);
      return;
    }
    this.requestAnswer(text);
  }

  /** Whether an answer is streaming in right now (the Send button becomes Stop) */
  readonly streaming = signal(false);
  private streamAbort: AbortController | null = null;

  stopStreaming() {
    this.streamAbort?.abort();
  }

  /** Typed message: the answer appears as it is written; cards and emergency notice arrive at the end */
  private async streamAnswer(text: string) {
    const abort = new AbortController();
    this.streamAbort = abort;
    this.streaming.set(true);
    const placeholder: ChatMessage = { text: '', isAi: true, timestamp: new Date(), streaming: true, status: 'Thinking...' };
    this.messages.update(msgs => [...msgs, placeholder]);
    let received = false;
    let fellBack = false;
    const updateLast = (change: (m: ChatMessage) => ChatMessage) =>
      this.messages.update(msgs => msgs.map((m, i) => (i === msgs.length - 1 ? change(m) : m)));

    try {
      const res = await this.aiService.streamChat(text, {
        onDelta: piece => {
          received = true;
          updateLast(m => ({ ...m, text: m.text + piece, status: undefined }));
        },
        onStatus: status => updateLast(m => ({ ...m, status }))
      }, abort.signal, this.copilotPatientId(text));

      if (res.success && res.response) {
        updateLast(m => ({ ...m, text: res.response!, suggestion: res.suggestion, emergency: res.emergency, streaming: false, status: undefined }));
      } else {
        updateLast(m => ({ ...m, text: res.error || res.response || 'Sorry, I encountered an error. Please try again later.', streaming: false, status: undefined }));
      }
      this.saveCurrentSession();
    } catch (err) {
      if (abort.signal.aborted) {
        updateLast(m => ({ ...m, text: (m.text ? m.text + '\n\n' : '') + '(Stopped)', streaming: false, status: undefined }));
        this.saveCurrentSession();
      } else if (!received) {
        // Streaming not possible (e.g. login needs a refresh): ask again the normal way
        this.messages.update(msgs => msgs.filter(m => m !== msgs[msgs.length - 1] || !m.streaming));
        fellBack = true;
        this.requestAnswer(text);
      } else {
        updateLast(m => ({ ...m, text: m.text + '\n\n(Connection lost. Please try again.)', streaming: false, status: undefined }));
      }
    } finally {
      if (this.streamAbort === abort) {
        this.streamAbort = null;
      }
      this.streaming.set(false);
      if (!fellBack) {
        this.isLoading.set(false); // the fallback request clears it when it finishes
      }
    }
  }

  /** Button actions (and the fallback): one request, the whole answer at once */
  private requestAnswer(text: string) {
    this.isLoading.set(true);
    this.aiService.sendMessage(text, undefined, this.copilotPatientId(text)).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.sendingInternalAction = false;
        if (res.success && res.response) {
          this.messages.update(msgs => [...msgs, {
            text: res.response!,
            isAi: true,
            timestamp: new Date(),
            suggestion: res.suggestion,
            emergency: res.emergency
          }]);
          this.saveCurrentSession();
        } else {
          this.addBotMessage(res.error || 'Sorry, I encountered an error. Please try again later.');
        }
      },
      error: () => {
        this.isLoading.set(false);
        this.addBotMessage('Connection error. Please check your internet and try again.');
      }
    });
  }

  openPaymentPopup(suggestion: AiBookingSuggestion) {
    if (!this.authService.isAuthenticated()) {
      this.addBotMessage('Please login to book an appointment.');
      return;
    }
    this.currentSuggestion = suggestion;
    this.editableReason = suggestion.reason || 'AI Assisted Booking';

    if (suggestion.reason?.startsWith('RESCHEDULE')) {
      this.executeAppointmentAction(suggestion);
      return;
    }
    this.isPaymentPopupVisible = true;
  }

  getAppointmentBookingDetails(): {
    doctorId: number;
    appointmentDateTime: string;
    reason?: string;
    bookingSource: 'AI_ASSISTED';
  } | undefined {
    if (!this.currentSuggestion || !this.currentSuggestion.doctorId || !this.currentSuggestion.date || !this.currentSuggestion.slot) {
      return undefined;
    }
    const [year, month, day] = this.currentSuggestion.date.split('-').map(Number);
    const [hours, minutes] = this.currentSuggestion.slot.split(':').map(Number);
    const pad = (n: number) => n.toString().padStart(2, '0');
    const localIsoString = `${year}-${pad(month)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:00`;

    return {
      doctorId: this.currentSuggestion.doctorId,
      appointmentDateTime: localIsoString,
      reason: this.editableReason || 'AI Assisted Booking',
      bookingSource: 'AI_ASSISTED'
    };
  }

  getPaymentInfo() {
    if (!this.currentSuggestion) return '';
    return `Booking with ${this.currentSuggestion.doctorName} on ${this.currentSuggestion.date} at ${this.currentSuggestion.slot}`;
  }

  onPaymentSuccess(details: PaymentDetails) {
    if (this.currentSuggestion) {
      const sug = this.currentSuggestion;
      this.addBotMessage(`Success! Your appointment with ${sug.doctorName} for ${sug.date} at ${sug.slot} has been confirmed and paid. Receipt generated!`);
      this.currentSuggestion = null;
    }
  }

  private executeAppointmentAction(sug: AiBookingSuggestion) {
    if (!sug || !sug.date || !sug.slot) return;

    const [year, month, day] = sug.date.split('-').map(Number);
    const [hours, minutes] = sug.slot.split(':').map(Number);
    const pad = (n: number) => n.toString().padStart(2, '0');
    const localIsoString = `${year}-${pad(month)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:00`;

    this.isLoading.set(true);

    if (sug.reason?.startsWith('RESCHEDULE:')) {
      const apptId = parseInt(sug.reason.split(':')[1]);
      this.appointmentService.rescheduleMyAppointment(apptId, localIsoString).subscribe({
        next: () => {
          this.isLoading.set(false);
          this.addBotMessage(`Success! Your appointment has been rescheduled to ${sug.date} at ${sug.slot}.`);
          this.currentSuggestion = null;
        },
        error: (err: any) => {
          this.isLoading.set(false);
          this.addBotMessage('Rescheduling failed: ' + (err.error?.message || 'Internal error.'));
        }
      });
    } else {
      const payload = {
        doctorId: sug.doctorId!,
        appointmentDateTime: localIsoString,
        reason: this.editableReason || 'AI Assisted Booking',
        bookingSource: 'AI_ASSISTED' as const
      };

      this.appointmentService.bookAppointment(payload).subscribe({
        next: () => {
          this.isLoading.set(false);
          this.addBotMessage(`Success! Your appointment with ${sug.doctorName} for ${sug.date} at ${sug.slot} has been confirmed. See you then!`);
          this.currentSuggestion = null;
        },
        error: (err: any) => {
          this.isLoading.set(false);
          this.addBotMessage('Booking failed: ' + (err.error?.message || 'Please contact support.'));
        }
      });
    }
  }

  onPaymentError(err: string) {
    this.isPaymentPopupVisible = false;
    this.addBotMessage('Payment failed: ' + err);
  }

  onVisionScanComplete(res: any) {
    if (!res || !res.success) return;
    let summaryText = `📷 **Vision AI Scan Results (${res.documentType || 'Document'}):**\n\n`;
    if (res.rawSummary) {
      summaryText += `${res.rawSummary}\n\n`;
    }
    if (res.medications && res.medications.length > 0) {
      summaryText += `**Extracted Medications (${res.medications.length}):**\n`;
      res.medications.forEach((m: any) => {
        summaryText += `- **${m.name}**: ${m.dosage || ''} ${m.frequency || ''} (${m.duration || ''})\n`;
      });
      summaryText += '\n';
    }
    if (res.labResults && res.labResults.length > 0) {
      summaryText += `**Extracted Lab Metrics (${res.labResults.length}):**\n`;
      res.labResults.forEach((l: any) => {
        summaryText += `- **${l.testName}**: ${l.resultValue || ''} [Status: ${l.status || 'NORMAL'}]\n`;
      });
    }
    this.addBotMessage(summaryText);
  }

  private addBotMessage(text: string) {
    this.messages.update(msgs => [...msgs, {
      text,
      isAi: true,
      timestamp: new Date()
    }]);
  }

  /**
   * Follow new messages only while the user is at the bottom. Any scroll up stops the following at once;
   * scrolling back down near the end (or sending a message) starts it again.
   */
  private followLatest = true;
  private static readonly BOTTOM_SLACK_PX = 80;
  private readonly lastScrollTop = new WeakMap<HTMLElement, number>();
  private readonly lastContentHeight = new WeakMap<HTMLElement, number>();

  onChatScroll(event: Event) {
    const el = event.target as HTMLElement;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const movedUp = el.scrollTop < (this.lastScrollTop.get(el) ?? el.scrollTop) - 1;
    this.lastScrollTop.set(el, el.scrollTop);
    if (distanceFromBottom <= 4) {
      this.followLatest = true; // at the very end (also after the content got shorter)
    } else if (movedUp) {
      this.followLatest = false; // reading older messages: even a small scroll up counts
    } else if (distanceFromBottom < AiAssistantWidgetComponent.BOTTOM_SLACK_PX) {
      this.followLatest = true; // scrolled back down to the end
    }
  }

  /**
   * Jump to the latest message only when the content changed (new message, streamed text, a card), never just
   * because the screen was checked: scroll events trigger checks too, and jumping then undid the user's scrolling.
   */
  ngAfterViewChecked() {
    for (const ref of [this.messageContainer, this.expandedMessageContainer]) {
      const el = ref?.nativeElement as HTMLElement | undefined;
      if (!el) continue;
      const height = el.scrollHeight;
      if (height === this.lastContentHeight.get(el)) continue;
      this.lastContentHeight.set(el, height);
      if (this.followLatest) {
        el.scrollTop = height;
        this.lastScrollTop.set(el, el.scrollTop);
      }
    }
  }

  formatAiMessage(text: string): string {
    if (!text) return '';
    // Escape first: only the tags added below may appear in the message
    let formatted = escapeHtml(text);

    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[var(--text)]">$1</strong>');
    formatted = formatted.replace(/^### (.*$)/gim, '<h3 class="text-xs font-bold text-[var(--ai-accent)] mt-2 mb-1 flex items-center gap-1.5"><i class="fas fa-notes-medical"></i> $1</h3>');
    formatted = formatted.replace(/^## (.*$)/gim, '<h2 class="text-sm font-bold text-[var(--ai-accent)] mt-3 mb-1 border-b border-[var(--border)] pb-1 flex items-center gap-1.5"><i class="fas fa-file-medical-alt"></i> $1</h2>');
    formatted = formatted.replace(/^[ \t]*[\*\-] (.*$)/gim, '<li class="ml-2 mb-1 flex items-start gap-1.5"><span class="text-[var(--ai-accent)] font-bold mt-0.5">•</span><span>$1</span></li>');
    formatted = formatted.replace(/(<li[\s\S]*?<\/li>)+/g, '<ul class="my-2 space-y-1 bg-[var(--bg)] p-2.5 rounded-xl border border-[var(--border)]">$&</ul>');
    formatted = formatted.replace(/\n{2,}/g, '<div class="my-1.5"></div>');

    return formatted;
  }

  onDictationComplete(res: ClinicalDictationResponse) {
    if (!res || !res.success) return;
    const soapMsg: ChatMessage = {
      text: `### 🎙️ AI Voice Dictation S.O.A.P Note\n\n**Diagnosis:** ${res.diagnosis || 'Not provided'}\n**Chief Complaint:** ${res.chiefComplaint || 'Not provided'}\n\n**[S] Subjective:** ${res.soapNote?.subjective || 'Not provided'}\n**[O] Objective:** ${res.soapNote?.objective || 'Not provided'}\n**[A] Assessment:** ${res.soapNote?.assessment || 'Not provided'}\n**[P] Plan:** ${res.soapNote?.plan || 'Not provided'}\n\n**Prescriptions:** ${res.prescriptions?.length ? res.prescriptions.map(p => `${p.name}${p.dosage ? ' (' + p.dosage + ')' : ''}`).join(', ') : 'None'}`,
      isAi: true,
      timestamp: new Date()
    };
    this.messages.update(m => [...m, soapMsg]);
    this.toast.showSuccess('Structured SOAP dictation added to consultation');
  }
}
