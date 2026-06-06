import {Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked} from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { DietitianService, ClientDto, DietitianChatMessage } from '../../../core/services/dietitian.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-dietitian-chat',
  template: `
    <div class="dietitian-chat-shell flex flex-col md:flex-row h-full md:h-[calc(100vh-64px)] bg-[#0d0d0f] md:rounded-tl-2xl overflow-hidden shadow-2xl relative">

      <!-- Clients Sidebar -->
      <div class="w-full md:w-80 max-h-[42vh] md:max-h-none bg-[#13131a] border-b md:border-b-0 md:border-r border-white/5 flex flex-col shrink-0 relative z-10">
        <div class="px-4 md:px-6 py-4 md:py-5 border-b border-white/5 flex items-center justify-between">
          <div>
            <h2 class="font-bold text-white text-lg">My Clients</h2>
            <p class="text-xs text-white/40 mt-0.5">Active subscriptions</p>
          </div>
          <div class="bg-violet-500/20 text-violet-400 text-xs px-2.5 py-1 rounded-full font-semibold border border-violet-500/20">
            {{ clients.length }} Active
          </div>
        </div>

        <!-- Loading clients -->
        <div *ngIf="isLoadingClients" class="flex justify-center py-10">
          <div class="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
        </div>

        <!-- Empty state -->
        <div *ngIf="!isLoadingClients && clients.length === 0"
             class="flex flex-col items-center justify-center flex-1 p-6 text-center">
          <p class="text-white/30 text-sm">No active clients yet.</p>
          <p class="text-white/20 text-xs mt-1">Clients will appear here once they subscribe to you.</p>
        </div>

        <!-- Client list -->
        <div class="flex-1 overflow-x-auto md:overflow-x-hidden md:overflow-y-auto flex md:block custom-scrollbar">
          <button *ngFor="let client of clients"
                  (click)="selectClient(client)"
                  class="min-w-[238px] md:min-w-0 md:w-full flex items-center gap-3 md:gap-4 px-4 md:px-6 py-4 border-r md:border-r-0 md:border-b border-white/5 hover:bg-white/5 transition-all text-left group"
                  [ngClass]="{'bg-gradient-to-r from-violet-600/20 to-transparent border-l-2 border-l-violet-500 pl-5': selectedClient?.userId === client.userId}">

            <div class="relative shrink-0">
              <div class="w-12 h-12 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 font-bold text-lg border border-violet-500/20">
                {{ getInitials(client.fullName) }}
              </div>
              <span class="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[#13131a] transition-all duration-300"
                    [ngClass]="onlineUsers.has(client.userId.toLowerCase() || '') ? 'bg-emerald-500 scale-110 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-gray-500'">
              </span>
            </div>

            <div class="min-w-0 flex-1">
              <p class="font-semibold text-[15px] text-white truncate"
                 [class.text-violet-400]="selectedClient?.userId === client.userId">
                {{ client.fullName }}
              </p>
              <p class="text-xs text-white/40 truncate">{{ client.email }}</p>
              <p class="text-xs text-emerald-400/70 mt-0.5">
                Expires {{ client.membershipExpiresAt | date:'mediumDate' }}
              </p>
            </div>
          </button>
        </div>
      </div>

      <!-- Chat Area -->
      <div class="flex-1 flex flex-col relative bg-[#0a0a0c] overflow-hidden min-h-0">

        <div class="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div class="absolute bottom-[-20%] left-[-10%] w-[400px] h-[400px] bg-emerald-600/5 rounded-full blur-[100px] pointer-events-none"></div>

        <!-- No client selected -->
        <div *ngIf="!selectedClient" class="flex-1 flex flex-col items-center justify-center relative z-10 min-h-[340px] md:min-h-0 px-6">
          <div class="w-24 h-24 mb-6 rounded-full bg-violet-500/10 flex items-center justify-center border border-violet-500/20">
            <div class="absolute w-24 h-24 bg-violet-400/20 rounded-full animate-ping opacity-20"></div>
            <svg class="w-10 h-10 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
            </svg>
          </div>
          <h3 class="text-xl font-bold text-white mb-2">Your Messages</h3>
          <p class="text-white/40 text-sm max-w-xs text-center leading-relaxed">
            Select a client above to view and respond to messages.
          </p>
        </div>

        <ng-container *ngIf="selectedClient">

          <!-- Chat Header -->
          <div class="h-16 md:h-20 border-b border-white/5 bg-[#1a1a22]/60 backdrop-blur-xl flex items-center justify-between px-4 md:px-8 shrink-0 relative z-20">
            <div class="flex items-center">
              <div class="w-10 h-10 md:w-12 md:h-12 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 font-bold text-base md:text-lg border border-violet-500/20 shrink-0">
                {{ getInitials(selectedClient.fullName) }}
              </div>
              <div class="ml-3 md:ml-4 min-w-0">
                <div class="font-bold text-white text-base md:text-lg truncate">{{ selectedClient.fullName }}</div>
                <div class="text-xs text-white/40 truncate">{{ selectedClient.email }}</div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0 ml-3">
              <span class="w-2 h-2 rounded-full"
                    [ngClass]="selectedClientOnline ? 'bg-emerald-400' : 'bg-red-400'"></span>
              <span class="text-xs text-white/40">{{ selectedClientOnline ? 'Online' : 'Offline' }}</span>
            </div>
          </div>

          <!-- Loading messages -->
          <div *ngIf="isLoadingMessages" class="flex-1 flex items-center justify-center relative z-10">
            <div class="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
          </div>

          <!-- Messages -->
          <div *ngIf="!isLoadingMessages"
               #scrollContainer
               class="flex-1 overflow-y-auto p-3 pb-24 md:p-8 md:pb-8 space-y-4 relative z-10 min-h-[320px] md:min-h-0">

            <div *ngIf="messages.length === 0" class="flex justify-center py-10">
              <p class="text-white/30 text-sm">No messages yet. Say hello!</p>
            </div>

            <div *ngFor="let msg of messages"
                 class="flex w-full msg-animate"
                 [class.justify-end]="isMyMessage(msg)"
                 [class.msg-sent]="isMyMessage(msg)"
                 [class.msg-received]="!isMyMessage(msg)">

              <!-- Avatar for received -->
              <div *ngIf="!isMyMessage(msg)"
                   class="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 text-xs font-bold mr-3 mt-auto mb-1 flex-shrink-0">
                {{ getInitials(msg.senderName) }}
              </div>

              <div class="flex flex-col" [class.items-end]="isMyMessage(msg)">
                <div class="max-w-[88%] sm:max-w-[78%] md:max-w-md">
                  <div class="px-3.5 md:px-5 py-2.5 md:py-3.5 text-[14px] md:text-[15px] leading-relaxed shadow-lg break-words"
                       [ngClass]="isMyMessage(msg)
                         ? 'bg-violet-600/90 text-white rounded-2xl rounded-br-sm border border-violet-500/20'
                         : 'bg-white/10 text-white/95 rounded-2xl rounded-bl-sm border border-white/10'">
                    {{ msg.message }}
                  </div>
                </div>
                <div class="flex items-center gap-2 mt-1.5 px-1"
                     [class.flex-row-reverse]="isMyMessage(msg)">
                  <span class="text-[10px] text-white/30">{{ msg.sentAt | date:'shortTime' }}</span>
                  <span class="text-[10px] text-white/30">{{ msg.senderName }}</span>
                </div>
              </div>
            </div>

            <div #scrollBottom></div>
          </div>

          <!-- Input -->
          <div class="p-3 pb-[calc(env(safe-area-inset-bottom)+5.5rem)] md:p-6 md:pb-6 bg-[#1a1a22]/80 backdrop-blur-xl border-t border-white/5 shrink-0 relative z-20">
            <div class="flex items-end space-x-2 md:space-x-3 max-w-5xl mx-auto">
              <div class="flex-1">
                <textarea
                  [(ngModel)]="newMessage"
                  (keydown.enter)="handleEnter($event)"
                  rows="1"
                  placeholder="Type your advice or message..."
                  class="w-full bg-[#0d0d0f]/80 text-white rounded-xl pl-4 md:pl-5 pr-4 py-3 md:py-3.5 focus:outline-none focus:ring-1 focus:ring-violet-500/50 border border-white/10 resize-none placeholder:text-white/20 text-sm md:text-base"
                  style="min-height:52px;max-height:120px;"></textarea>
              </div>
              <button (click)="sendMessage()"
                      [disabled]="!newMessage.trim() || isSending"
                      class="h-[48px] w-[48px] md:h-[52px] md:w-[52px] rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 flex items-center justify-center text-white transition-all shrink-0">
                <div *ngIf="isSending" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <svg *ngIf="!isSending" class="w-5 h-5 transform rotate-45 -mt-0.5 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                </svg>
              </button>
            </div>
          </div>

        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius:10px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.1); }

    @keyframes slideInLeft {
      from { opacity: 0; transform: translateX(-18px) translateY(6px); }
      to   { opacity: 1; transform: translateX(0) translateY(0); }
    }
    @keyframes slideInRight {
      from { opacity: 0; transform: translateX(18px) translateY(6px); }
      to   { opacity: 1; transform: translateX(0) translateY(0); }
    }
    .msg-animate { animation-duration: 0.28s; animation-timing-function: cubic-bezier(0.22,1,0.36,1); animation-fill-mode: both; }
    .msg-received { animation-name: slideInLeft; }
    .msg-sent     { animation-name: slideInRight; }

    @media (max-width: 767px) {
      .dietitian-chat-shell {
        height: calc(100dvh - 5rem);
        max-height: calc(100dvh - 5rem);
      }

      textarea {
        min-height: 48px !important;
      }
    }
  `]
})
export class DietitianChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  @ViewChild('scrollBottom') private scrollBottom!: ElementRef;

  clients: ClientDto[] = [];
  selectedClient: ClientDto | null = null;
  messages: DietitianChatMessage[] = [];
  newMessage = '';
  isLoadingClients = true;
  isLoadingMessages = false;
  isSending = false;
  hubConnected = false;
  selectedClientOnline = false;
  onlineUsers = new Set<string>();
  private hub!: signalR.HubConnection;
  private myId = '';
  private shouldScroll = false;

  constructor(
    private dietitianService: DietitianService,
    private authService: AuthService,
    private toastr: ToastrService
  ) {}

ngOnInit(): void {
  this.authService.getProfile().subscribe({
    next: (p: any) => { 
      this.myId = p.id; 
      console.log('My dietitian ID:', this.myId); 
    },
    error: () => {}
  });
  this.loadClients();
  this.initHub();
}

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  ngOnDestroy(): void {
    if (this.hub) this.hub.stop();
  }

  getInitials(name: string): string {
    return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  }

isMyMessage(msg: any): boolean {
  return (msg.senderId || '').toString().toLowerCase() ===
         (this.myId || '').toString().toLowerCase();
}

  loadClients(): void {
    this.isLoadingClients = true;
    this.dietitianService.getMyClients().subscribe({
      next: (data) => { 
        this.clients = data; 
        this.isLoadingClients = false;
        this.fetchOnlineStatuses();
      },
      error: () => { this.toastr.error('Failed to load clients.', 'Error'); this.isLoadingClients = false; }
    });
  }

  fetchOnlineStatuses(): void {
    if (!this.hubConnected || this.clients.length === 0) return;
    const userIds = this.clients.map(c => c.userId);
    this.hub.invoke('GetOnlineUsers', userIds).then((onlineList: string[]) => {
      onlineList.forEach(id => this.onlineUsers.add(id.toLowerCase()));
      this.onlineUsers = new Set(this.onlineUsers);
      if (this.selectedClient) {
        this.selectedClientOnline = this.onlineUsers.has((this.selectedClient.userId || '').toLowerCase());
      }
    }).catch(err => console.error('Failed to fetch online users', err));
  }

  selectClient(client: ClientDto): void {
    this.selectedClient = client;
    this.selectedClientOnline = this.onlineUsers.has((client.userId || '').toLowerCase());
    this.messages = [];
    this.isLoadingMessages = true;
    this.dietitianService.getChatHistory(client.userId).subscribe({
      next: (data) => {
        this.messages = data;
        this.isLoadingMessages = false;
        this.shouldScroll = true;
      },
      error: () => {
        this.toastr.error('Failed to load messages.', 'Error');
        this.isLoadingMessages = false;
      }
    });
  }

initHub(): void {
  const hubUrl = environment.apiUrl.replace('/api', '') + '/hubs/chat';

  this.hub = new signalR.HubConnectionBuilder()
    .withUrl(hubUrl, {
      accessTokenFactory: () => {
        const match = document.cookie.match(new RegExp('(^| )access_token=([^;]+)'));
        return match ? decodeURIComponent(match[2]) : '';
      }
    })
    .withAutomaticReconnect([0, 2000, 5000, 10000])
    .build();

    this.hub.on('ReceiveMessage', (payload: any) => {
      // Only add if this conversation is currently open
      if (
        this.selectedClient &&
        ((payload.senderId || '').toLowerCase() === (this.selectedClient.userId || '').toLowerCase() ||
         (payload.senderId || '').toLowerCase() === (this.myId || '').toLowerCase())
      ) {
        // Avoid duplicates
        if (!this.messages.find(m => m.id === payload.id)) {
          this.messages.push({
            id: payload.id,
            senderId: payload.senderId,
            senderName: payload.senderName,
            message: payload.message,
            isRead: payload.isRead,
            sentAt: payload.sentAt
          });
          this.shouldScroll = true;
        }
      }
      this.isSending = false;
    });

    this.hub.on('UserOnline', (payload: any) => {
      const id = (payload?.userId || '').toString().toLowerCase();
      if (!id) return;
      this.onlineUsers.add(id);
      this.onlineUsers = new Set(this.onlineUsers);
      if (this.selectedClient?.userId?.toLowerCase() === id) {
        this.selectedClientOnline = true;
      }
    });

    this.hub.on('UserOffline', (payload: any) => {
      const id = (payload?.userId || '').toString().toLowerCase();
      if (!id) return;
      this.onlineUsers.delete(id);
      this.onlineUsers = new Set(this.onlineUsers);
      if (this.selectedClient?.userId?.toLowerCase() === id) {
        this.selectedClientOnline = false;
      }
    });

    this.hub.onreconnected(() => { 
      this.hubConnected = true; 
      this.fetchOnlineStatuses();
    });
    this.hub.onclose(() => { this.hubConnected = false; });

    this.hub.start()
      .then(() => { 
        this.hubConnected = true; 
        this.fetchOnlineStatuses();
      })
      .catch(() => { this.toastr.warning('Chat connection failed. Messages may not update in real-time.', 'Warning'); });
  }

  sendMessage(): void {
    if (!this.newMessage.trim() || !this.selectedClient) return;
    if (!this.hubConnected) {
      this.toastr.error('Not connected to chat. Please refresh.', 'Error');
      return;
    }

    this.isSending = true;
    const text = this.newMessage.trim();
    this.newMessage = '';

    this.hub.invoke('SendMessage', this.selectedClient.userId, text)
      .catch((err) => {
        this.isSending = false;
        this.toastr.error(err?.message || 'Failed to send message.', 'Error');
      });
  }

  handleEnter(event: any): void {
    if (!event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop =
        this.scrollContainer.nativeElement.scrollHeight;
    } catch {}
  }
}
