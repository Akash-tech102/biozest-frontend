import {
  Component, OnInit, OnDestroy,
  ViewChild, ElementRef, AfterViewChecked
} from '@angular/core';
import { Router } from '@angular/router';
import { ChatService, IncomingMessage } from '../../../core/services/chat.service';
import { UserService, MyDietitian, ChatMessage } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-user-chat',
  template: `
    <div class="chat-shell flex flex-col md:flex-row h-full min-h-[calc(100vh-160px)] md:min-h-0 bg-white">

      <!-- Dietitian sidebar -->
      <div class="w-full md:w-72 max-h-[42vh] md:max-h-none bg-white border-b md:border-b-0 md:border-r border-violet-100 flex flex-col shrink-0">
        <div class="px-4 md:px-5 py-3 md:py-4 border-b border-violet-100 bg-white">
          <h2 class="font-bold text-[#1e1b4b] text-base">My Dietitians</h2>
          <p class="text-[11px] text-gray-500 mt-0.5">Choose an expert to continue your chat</p>
        </div>

        <div *ngIf="isLoadingList" class="flex justify-center py-8">
          <app-loader></app-loader>
        </div>

        <div *ngIf="!isLoadingList && dietitians.length === 0"
             class="flex-1 flex flex-col items-center justify-center p-6 text-center min-h-[240px]">
          <div class="bg-violet-50 p-3 rounded-full mb-3 text-violet-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
          </div>
          <p class="text-sm font-semibold text-[#1e1b4b]">No active memberships</p>
          <p class="text-xs text-gray-500 mt-1 max-w-[200px]">You need an active subscription to chat with a dietitian</p>
          <a routerLink="/user/dietitians"
             class="mt-4 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all duration-200 hover:scale-[1.02] block text-center">
            Browse Dietitians
          </a>
        </div>

        <div class="flex-1 overflow-x-auto md:overflow-x-hidden md:overflow-y-auto p-3 flex md:block gap-3 md:space-y-1 custom-scrollbar">
          <button *ngFor="let d of dietitians"
                  (click)="selectDietitian(d)"
                  [disabled]="isExpired(d)"
                  class="min-w-[220px] md:min-w-0 md:w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left border border-transparent"
                  [class.bg-violet-600]="selectedDietitian?.dietitianId === d.dietitianId"
                  [class.text-white]="selectedDietitian?.dietitianId === d.dietitianId"
                  [class.shadow-md]="selectedDietitian?.dietitianId === d.dietitianId"
                  [class.border-violet-100]="selectedDietitian?.dietitianId !== d.dietitianId"
                  [class.hover:bg-violet-50]="selectedDietitian?.dietitianId !== d.dietitianId && !isExpired(d)"
                  [class.opacity-60]="isExpired(d)"
                  [class.cursor-not-allowed]="isExpired(d)">

            <div class="relative shrink-0">
              <img [src]="d.photoUrl || 'https://i.pravatar.cc/150?u=' + d.dietitianId"
                   class="w-10 h-10 rounded-full object-cover border border-violet-100 shadow-sm"
                   [alt]="d.fullName"/>
              <span class="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white transition-all duration-300"
                    [ngClass]="onlineUsers.has(d.dietitianId.toLowerCase() || '') ? 'bg-emerald-500 scale-110 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-gray-300'">
              </span>
            </div>

            <div class="min-w-0 flex-1">
              <p class="font-semibold text-sm truncate"
                 [ngClass]="selectedDietitian?.dietitianId === d.dietitianId ? 'text-white' : 'text-[#1e1b4b]'">{{ d.fullName }}</p>
              <p class="text-xs truncate mt-0.5"
                 [ngClass]="selectedDietitian?.dietitianId === d.dietitianId ? 'text-violet-200' : 'text-violet-600 font-medium'">{{ d.specialization }}</p>
              <p class="text-[10px] mt-1 flex items-center gap-1"
                 [ngClass]="selectedDietitian?.dietitianId === d.dietitianId ? 'text-violet-200/80' : 'text-gray-400'">
                <svg class="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
                {{ isExpired(d) ? 'Expired' : 'Expires' }} {{ d.expiresAt | date:'shortDate' }}
              </p>
            </div>
          </button>
        </div>
      </div>

      <!-- Chat area -->
      <div class="flex-1 flex flex-col bg-gray-50 min-h-0">

        <!-- No selection -->
        <div *ngIf="!selectedDietitian" class="flex-1 flex items-center justify-center min-h-[340px] md:min-h-0">
          <div class="text-center max-w-sm px-6">
            <div class="w-20 h-20 bg-violet-50 rounded-full flex items-center justify-center mx-auto mb-5 text-violet-600 animate-pulse">
              <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
            </div>
            <h3 class="text-lg font-bold text-[#1e1b4b] mb-1">Your Inbox</h3>
            <p class="text-gray-500 text-sm">Select an active dietitian above to view your messages and start chatting.</p>
          </div>
        </div>

        <ng-container *ngIf="selectedDietitian">

          <!-- Chat header -->
          <div class="h-16 border-b border-violet-100 bg-white flex items-center px-4 md:px-6 shrink-0 shadow-sm">
            <img [src]="selectedDietitian.photoUrl || 'https://i.pravatar.cc/150?u=' + selectedDietitian.dietitianId"
                 class="w-10 h-10 rounded-full object-cover border-2 border-violet-100 shadow-sm"/>
            <div class="ml-3 md:ml-4 min-w-0">
              <div class="font-semibold text-[#1e1b4b] leading-tight truncate">{{ selectedDietitian.fullName }}</div>
              <div class="text-[11px] flex items-center mt-0.5 relative"
                   [ngClass]="isSelectedExpired() ? 'text-rose-600' : 'text-emerald-600'">
                <span class="relative flex h-2 w-2 mr-1.5">
                  <span *ngIf="!isSelectedExpired()" class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-2 w-2"
                        [ngClass]="isSelectedExpired() ? 'bg-rose-500' : 'bg-emerald-500'"></span>
                </span>
                <span class="font-semibold">{{ isSelectedExpired() ? 'Membership expired' : (isDietitianOnline ? 'Online' : 'Offline') }}</span>
              </div>
            </div>
          </div>

          <!-- Messages -->
          <div #scrollMe class="flex-1 overflow-y-auto p-3 pb-24 md:p-6 md:pb-6 space-y-4 md:space-y-6 min-h-[320px] md:min-h-0">
            <div *ngIf="isLoadingMessages" class="flex justify-center py-8">
              <app-loader></app-loader>
            </div>

            <div *ngFor="let msg of messages"
                 class="flex flex-col w-full msg-animate"
                 [class.items-end]="isOwnMessage(msg)"
                 [class.items-start]="!isOwnMessage(msg)"
                 [class.msg-sent]="isOwnMessage(msg)"
                 [class.msg-received]="!isOwnMessage(msg)">

              <div class="max-w-[88%] sm:max-w-[78%] md:max-w-[70%]">
                <div class="px-3.5 md:px-4 py-2.5 md:py-3 rounded-2xl text-[14px] md:text-[15px] leading-relaxed shadow-sm transition-all duration-200 hover:shadow break-words"
                     [ngClass]="isOwnMessage(msg)
                       ? 'bg-violet-600 text-white rounded-br-none'
                       : 'bg-white text-gray-800 border border-violet-100 rounded-bl-none'">
                  {{ msg.message }}
                </div>
                <div class="flex items-center mt-1.5 space-x-1.5 text-[11px] text-gray-400"
                     [class.justify-end]="isOwnMessage(msg)">
                  <span class="font-medium" [class.text-violet-600]="isOwnMessage(msg)">{{ msg.senderName }}</span>
                  <span>&bull;</span>
                  <span>{{ msg.sentAt | date:'shortTime' }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Input -->
          <div class="p-3 pb-[calc(env(safe-area-inset-bottom)+5.5rem)] md:p-4 md:pb-4 bg-white border-t border-violet-100 shrink-0">
            <div *ngIf="isSelectedExpired()"
                 class="mb-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              This membership has expired. Renew it to continue chatting with this dietitian.
            </div>
            <form (submit)="sendMessage($event)" class="flex items-end space-x-2 md:space-x-3 max-w-5xl mx-auto w-full">
              <div class="flex-1 relative">
                <textarea
                  [(ngModel)]="newMessage"
                  name="message"
                  rows="1"
                  [placeholder]="isSelectedExpired() ? 'Renew membership to chat...' : 'Type a message...'"
                  [disabled]="isSelectedExpired()"
                  class="w-full bg-gray-50 text-[#1e1b4b] rounded-xl pl-4 pr-4 py-3 md:py-3.5 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-600 border border-violet-100 resize-none transition-all duration-200 placeholder-gray-400 text-sm md:text-base"
                  (keydown.enter)="handleEnter($event)"
                  style="min-height: 52px; max-height: 120px;"></textarea>
              </div>
              <button type="submit"
                      [disabled]="!newMessage.trim() || isSending || isSelectedExpired()"
                      class="h-[48px] w-[48px] md:h-[52px] md:w-[52px] rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40 flex items-center justify-center text-white transition-all duration-200 hover:scale-[1.03] active:scale-95 disabled:hover:scale-100 shrink-0 shadow-sm hover:shadow">
                <app-loader *ngIf="isSending"></app-loader>
                <svg *ngIf="!isSending" class="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                </svg>
              </button>
            </form>
          </div>

        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(124, 58, 237, 0.1); border-radius: 10px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(124, 58, 237, 0.2); }

    @keyframes slideInLeft {
      from { opacity: 0; transform: translateX(-18px) translateY(6px); }
      to   { opacity: 1; transform: translateX(0) translateY(0); }
    }
    @keyframes slideInRight {
      from { opacity: 0; transform: translateX(18px) translateY(6px); }
      to   { opacity: 1; transform: translateX(0) translateY(0); }
    }
    .msg-animate { animation-duration: 0.28s; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); animation-fill-mode: both; }
    .msg-received { animation-name: slideInLeft; }
    .msg-sent     { animation-name: slideInRight; }

    @media (max-width: 767px) {
      .chat-shell {
        height: calc(100dvh - 5rem);
        max-height: calc(100dvh - 5rem);
        overflow: hidden;
      }

      textarea {
        min-height: 48px !important;
      }
    }
  `]
})
export class UserChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('scrollMe') private scrollContainer!: ElementRef;

  dietitians: MyDietitian[] = [];
  selectedDietitian: MyDietitian | null = null;
  messages: ChatMessage[] = [];
  newMessage = '';
  onlineUsers = new Set<string>();

  isLoadingList = false;
  isLoadingMessages = false;
  isSending = false;
  isHubConnected = false;
  isDietitianOnline = false;
  currentDietitianGuid = '';
  currentUserGuid = ''; // ← real GUID from backend profile
  private shouldScroll = false;
  private msgSub!: Subscription;
  private presenceSub?: Subscription;

  constructor(
    private chatService: ChatService,
    private userService: UserService,
    private authService: AuthService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Get real GUID from profile endpoint
    this.authService.getProfile().subscribe({
      next: (p: any) => { this.currentUserGuid = p.id; },
      error: () => {}
    });

    this.loadDietitians();
    this.connectHub();

    const state = history.state as { dietitian?: MyDietitian };
    if (state?.dietitian) {
      setTimeout(() => this.selectDietitian(state.dietitian!), 500);
    }
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  ngOnDestroy(): void {
    this.msgSub?.unsubscribe();
    this.presenceSub?.unsubscribe();
    // Do NOT stop connection on destroy — singleton service keeps it alive
    // so navigating away and back doesn't reconnect
  }

  loadDietitians(): void {
    this.isLoadingList = true;
    this.userService.getMyDietitians().subscribe({
      next: data => {
        this.dietitians = data;
        this.isLoadingList = false;
        this.fetchOnlineStatuses();
      },
      error: () => {
        this.toastr.error('Failed to load your dietitians.', 'Error');
        this.isLoadingList = false;
      }
    });
  }

  fetchOnlineStatuses(): void {
    if (!this.isHubConnected || this.dietitians.length === 0) return;
    const userIds = this.dietitians.map(d => d.dietitianId);
    this.chatService.getOnlineUsers(userIds).then((onlineList: string[]) => {
      onlineList.forEach(id => this.onlineUsers.add(id.toLowerCase()));
      this.onlineUsers = new Set(this.onlineUsers);
      if (this.selectedDietitian) {
        this.isDietitianOnline = this.onlineUsers.has(this.selectedDietitian.dietitianId?.toLowerCase() || '');
      }
    }).catch(err => console.error('Failed to fetch online statuses', err));
  }

  connectHub(): void {
    this.chatService.startConnection()
      .then(() => {
        this.isHubConnected = true;
        this.fetchOnlineStatuses(); // fetch online users immediately
        this.msgSub = this.chatService.messages$.subscribe(msg => {
          if (!msg || !this.selectedDietitian) return;

          // Only show messages belonging to current conversation
          const isCurrentConversation =
            msg.senderId?.toLowerCase() === this.selectedDietitian.dietitianId?.toLowerCase() ||
            msg.senderId?.toLowerCase() === this.currentUserGuid?.toLowerCase();

          if (isCurrentConversation) {
            // Prevent duplicates
            const exists = this.messages.some(m => m.id === msg.id);
            if (!exists) {
              this.messages.push({
                id: msg.id,
                senderId: msg.senderId,
                senderName: msg.senderName,
                message: msg.message,
                isRead: msg.isRead,
                sentAt: msg.sentAt
              });
              this.shouldScroll = true;
            }
          }
        });
        this.presenceSub = this.chatService.userPresence$.subscribe(({ userId, isOnline }) => {
          if (!userId) return;
          const lowerId = userId.toLowerCase();
          if (isOnline) {
            this.onlineUsers.add(lowerId);
          } else {
            this.onlineUsers.delete(lowerId);
          }
          this.onlineUsers = new Set(this.onlineUsers);

          if (this.selectedDietitian && this.selectedDietitian.dietitianId?.toLowerCase() === lowerId) {
            this.isDietitianOnline = isOnline;
          }
        });
      })
      .catch(() => {
        this.toastr.warning('Chat connecting... refresh if issues persist.', 'Connection');
      });
  }

  selectDietitian(d: MyDietitian): void {
    if (this.isExpired(d)) {
      this.toastr.warning('Renew this membership to chat with this dietitian.', 'Membership expired');
      return;
    }
    this.selectedDietitian = d;
    this.isDietitianOnline = this.onlineUsers.has(d.dietitianId?.toLowerCase() || '');
    this.messages = [];
    this.isLoadingMessages = true;

    this.userService.getChatHistory(d.dietitianId).subscribe({
      next: data => {
        this.messages = data;
        this.isLoadingMessages = false;
        this.shouldScroll = true;
      },
      error: () => {
        this.toastr.error('Failed to load chat history.', 'Error');
        this.isLoadingMessages = false;
      }
    });
  }

  sendMessage(event: Event): void {
    event.preventDefault();
    if (!this.newMessage.trim() || !this.selectedDietitian || this.isSending || this.isSelectedExpired()) return;

    const msg = this.newMessage.trim();
    this.newMessage = '';
    this.isSending = true;

    this.chatService.sendMessage(this.selectedDietitian.dietitianId, msg)
      .then(() => { this.isSending = false; })
      .catch(() => {
        this.toastr.error('Failed to send message.', 'Error');
        this.isSending = false;
      });
  }

  handleEnter(event: Event): void {
    event.preventDefault();
    this.sendMessage(event);
  }

  // ← Fixed: compare with real GUID not dietitian ID negation
  isOwnMessage(msg: ChatMessage): boolean {
    return (msg.senderId || '').toString().toLowerCase() === (this.currentUserGuid || '').toString().toLowerCase();
  }

  isSelectedExpired(): boolean {
    return !!this.selectedDietitian && this.isExpired(this.selectedDietitian);
  }

  isExpired(d: MyDietitian): boolean {
    const expiresAt = new Date(d.expiresAt).getTime();
    return Number.isFinite(expiresAt) && expiresAt <= Date.now();
  }

  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop =
        this.scrollContainer.nativeElement.scrollHeight;
    } catch {}
  }
}
