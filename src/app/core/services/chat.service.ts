import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface IncomingMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  sentAt: string;
  isRead: boolean;
}

export interface IncomingAlert {
  type: 'chat' | 'diet' | 'meal';
  title: string;
  message: string;
  senderId?: string;
  receiverId?: string;
  sentAt: string;
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private hub: signalR.HubConnection | null = null;
  private _messages$ = new Subject<IncomingMessage>();
  private _alerts$ = new Subject<IncomingAlert>();
  private _userPresence$ = new Subject<{ userId: string; isOnline: boolean }>();

  messages$ = this._messages$.asObservable();
  alerts$ = this._alerts$.asObservable();
  userPresence$ = this._userPresence$.asObservable();

  async startConnection(): Promise<void> {
    if (this.hub && this.hub.state === signalR.HubConnectionState.Connected) {
      return;
    }

    if (this.hub && this.hub.state === signalR.HubConnectionState.Connecting) {
      return;
    }

    if (this.hub) {
      await this.hub.stop();
      this.hub = null;
    }

    const hubUrl = `${environment.apiUrl.replace('/api', '')}/hubs/chat`;

    this.hub = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        withCredentials: true,
        accessTokenFactory: () => {
          const match = document.cookie.match(new RegExp('(^| )access_token=([^;]+)'));
          return match ? decodeURIComponent(match[2]) : '';
        }
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    this.hub.on('ReceiveMessage', (msg: IncomingMessage) => {
      // Only forward to messages stream (for in-chat display).
      // Alerts come exclusively from ReceiveNotification to prevent duplicates.
      this._messages$.next(msg);
    });

    this.hub.on('ReceiveNotification', (payload: any) => {
      const inferredType = this.resolveAlertType(
        payload?.type,
        payload?.title,
        payload?.message
      );
      this._alerts$.next({
        type: inferredType,
        title: payload?.title || 'New notification',
        message: payload?.message || 'You have new activity from your dietitian.',
        senderId: payload?.senderId,
        receiverId: payload?.receiverId,
        sentAt: payload?.sentAt || new Date().toISOString()
      });
    });

    this.hub.on('DietPlanCreated', (payload: any) => {
      this._alerts$.next({
        type: 'diet',
        title: 'New diet plan created',
        message: payload?.message || 'Your dietitian has created a new diet plan.',
        senderId: payload?.senderId,
        receiverId: payload?.receiverId,
        sentAt: payload?.sentAt || new Date().toISOString()
      });
    });

    this.hub.on('DietPlanUpdated', (payload: any) => {
      this._alerts$.next({
        type: 'diet',
        title: 'Diet plan updated',
        message: payload?.message || 'Your dietitian has updated your diet plan.',
        senderId: payload?.senderId,
        receiverId: payload?.receiverId,
        sentAt: payload?.sentAt || new Date().toISOString()
      });
    });

    this.hub.on('UserOnline', (payload: any) => {
      if (payload?.userId) {
        this._userPresence$.next({ userId: payload.userId, isOnline: true });
      }
    });

    this.hub.on('UserOffline', (payload: any) => {
      if (payload?.userId) {
        this._userPresence$.next({ userId: payload.userId, isOnline: false });
      }
    });

    await this.hub.start();
  }

  async sendMessage(receiverId: string, message: string): Promise<void> {
    if (!this.hub || this.hub.state !== signalR.HubConnectionState.Connected) {
      throw new Error('Chat not connected.');
    }
    return this.hub.invoke('SendMessage', receiverId, message);
  }

  async getOnlineUsers(userIds: string[]): Promise<string[]> {
    if (!this.hub || this.hub.state !== signalR.HubConnectionState.Connected) {
      return [];
    }
    return this.hub.invoke('GetOnlineUsers', userIds);
  }

  async stopConnection(): Promise<void> {
    if (this.hub) {
      await this.hub.stop();
      this.hub = null;
    }
  }

  isConnected(): boolean {
    return this.hub?.state === signalR.HubConnectionState.Connected;
  }

  private resolveAlertType(
    type: string | undefined,
    title?: string,
    message?: string
  ): 'chat' | 'diet' | 'meal' {
    const normalizedType = (type || '').toString().toLowerCase();
    if (normalizedType === 'diet' || normalizedType === 'meal') {
      return normalizedType;
    }
    const normalizedText = [
      (title || '').toString(),
      (message || '').toString()
    ].join(' ').toLowerCase();

    // Exclude 'dietitian' by replacing it before doing .includes('diet')
    const textWithoutDietitian = normalizedText.replace(/dietitian/g, '');
    if (textWithoutDietitian.includes('diet') || textWithoutDietitian.includes('plan')) {
      return 'diet';
    }
    if (textWithoutDietitian.includes('meal')) {
      return 'meal';
    }
    return 'chat';
  }
}
