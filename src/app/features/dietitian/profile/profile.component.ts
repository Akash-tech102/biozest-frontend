import { Component, OnInit } from '@angular/core';
import { DietitianService, DietitianProfile } from '../../../core/services/dietitian.service';
import { ProfileService } from '../../../core/services/profile.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-dietitian-profile',
  template: `
    <div class="p-6 max-w-3xl mx-auto space-y-6">
      <h2 class="text-3xl font-bold text-white tracking-tight">My Profile</h2>
      <p class="text-white/60">Update your professional information and set your weekly consultation fee.</p>

      <!-- Loading -->
      <div *ngIf="isLoading" class="flex justify-center py-20">
        <div class="w-10 h-10 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
      </div>

      <ng-container *ngIf="!isLoading && profile">

        <!-- Profile header -->
        <div class="bg-[#1a1a22] rounded-2xl p-6 border border-white/5 flex flex-col md:flex-row items-center gap-5">
          <div class="relative group">
            <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" class="hidden">
            <img *ngIf="profile.realtimePhotoUrl"
                 [src]="profile.realtimePhotoUrl"
                 class="w-24 h-24 rounded-full object-cover border-2 border-violet-500/30" alt="photo">
            <div *ngIf="!profile.realtimePhotoUrl"
                 class="w-24 h-24 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center font-bold text-3xl text-white flex-shrink-0 border-2 border-violet-500/30">
              {{ initials }}
            </div>
            <!-- Upload Overlay -->
            <div (click)="fileInput.click()" class="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity backdrop-blur-sm">
              <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            </div>
          </div>
          <div class="flex-1 text-center md:text-left">
            <h3 class="text-2xl font-bold text-white">{{ profile.fullName }}</h3>
            <p class="text-white/50 text-sm mt-1">{{ profile.email }}</p>
            <div class="mt-3 flex items-center justify-center md:justify-start gap-3">
              <span class="inline-block px-3 py-1 rounded-full text-xs font-semibold"
                    [ngClass]="profile.status === 'Approved'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'">
                {{ profile.status }}
              </span>
              <button *ngIf="profile.realtimePhotoUrl" (click)="deletePhoto()" class="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-full text-xs font-semibold transition-colors flex items-center gap-1">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                Delete Photo
              </button>
            </div>
          </div>
        </div>

        <!-- Edit form -->
        <div class="bg-[#1a1a22] rounded-2xl p-6 border border-white/5 space-y-6">
          <h3 class="text-lg font-semibold text-white">Professional Details</h3>

          <!-- Specialization -->
          <div class="space-y-2">
            <label class="block text-sm font-medium text-white/50">Specialization</label>
            <input [(ngModel)]="specialization"
                   type="text"
                   placeholder="e.g. Sports Nutrition, Weight Loss"
                   class="w-full bg-[#0d0d0f] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-500 transition-colors"/>
          </div>

          <!-- Bio -->
          <div class="space-y-2">
            <label class="block text-sm font-medium text-white/50">Bio</label>
            <textarea [(ngModel)]="bio"
                      rows="4"
                      placeholder="Tell users about your experience and approach..."
                      class="w-full bg-[#0d0d0f] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-500 transition-colors resize-none"></textarea>
            <p class="text-white/30 text-xs">Shown on your public profile card when users browse dietitians.</p>
          </div>

          <!-- Weekly Fee -->
          <div class="space-y-2">
            <label class="block text-sm font-medium text-white/50">Weekly Consultation Fee (₹)</label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 font-bold">₹</span>
              <input [(ngModel)]="weeklyPrice"
                     type="number"
                     min="0"
                     step="50"
                     placeholder="500"
                     class="w-full bg-[#0d0d0f] border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white text-sm outline-none focus:border-violet-500 transition-colors"/>
            </div>
            <p class="text-white/30 text-xs">Set to 0 and users cannot subscribe to you.</p>
          </div>

          <!-- Fee preview -->
          <div class="bg-violet-500/5 border border-violet-500/20 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p class="text-white/40 text-xs font-medium uppercase tracking-wider mb-1">Preview on user cards</p>
              <p class="text-white font-bold text-lg">
                ₹{{ weeklyPrice || 0 }}<span class="text-white/40 font-normal text-sm">/week</span>
              </p>
            </div>
            <div class="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
          </div>

          <!-- Save -->
          <button (click)="save()"
                  [disabled]="isSaving"
                  class="w-full py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
            <div *ngIf="isSaving" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            <span>{{ isSaving ? 'Saving...' : 'Save Changes' }}</span>
          </button>
        </div>

      </ng-container>
    </div>
  `
})
export class DietitianProfileComponent implements OnInit {
  profile: DietitianProfile | null = null;
  isLoading = true;
  isSaving = false;
  initials = '';
  bio = '';
  specialization = '';
  weeklyPrice: number = 0;
  upiId = '';

  constructor(
    private dietitianService: DietitianService,
    private profileService: ProfileService,
    private authService: AuthService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.dietitianService.getProfile().subscribe({
      next: (data: DietitianProfile) => {
        this.profile = data;
        this.bio = data.bio;
        this.specialization = data.specialization;
        this.weeklyPrice = data.weeklyPrice;
        this.upiId = data.upiId || '';
        this.initials = data.fullName
          .split(' ')
          .map((w: string) => w[0])
          .join('')
          .substring(0, 2)
          .toUpperCase();
        this.isLoading = false;
      },
      error: () => {
        this.toastr.error('Failed to load profile.', 'Error');
        this.isLoading = false;
      }
    });
  }

  save(): void {
    if (this.weeklyPrice < 0) {
      this.toastr.warning('Weekly price cannot be negative.', 'Invalid');
      return;
    }
    if (!this.specialization.trim()) {
      this.toastr.warning('Specialization is required.', 'Required');
      return;
    }
    if (!this.upiId?.trim()) {
      this.toastr.warning('UPI ID is required to receive payments.', 'Required');
      return;
    }
    this.isSaving = true;
    this.dietitianService.updateProfile({
      bio: this.bio,
      specialization: this.specialization,
      weeklyPrice: Number(this.weeklyPrice),
      upiId: this.upiId
    }).subscribe({
      next: () => {
        this.isSaving = false;
        if (this.profile) {
          this.profile.bio = this.bio;
          this.profile.specialization = this.specialization;
          this.profile.weeklyPrice = Number(this.weeklyPrice);
          this.profile.upiId = this.upiId;
        }
        this.toastr.success('Profile updated successfully!', 'Saved');
      },
      error: (err: any) => {
        this.isSaving = false;
        this.toastr.error(err?.error?.message || 'Failed to update profile.', 'Error');
      }
    });
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        this.toastr.warning('File size must be less than 5MB.', 'Invalid');
        return;
      }
      this.isLoading = true;
      this.profileService.uploadProfilePhoto(file).subscribe({
        next: (res) => {
          const newPhotoUrl = res.profilePhotoUrl || res.photoUrl;
          if (this.profile && newPhotoUrl) {
            this.profile.realtimePhotoUrl = newPhotoUrl;
            this.authService.updateProfilePhotoUrl(newPhotoUrl);
          } else {
            // refresh profile to get new photo if response doesn't contain it directly
            this.ngOnInit();
            return; // ngOnInit sets isLoading to false
          }
          this.isLoading = false;
          this.toastr.success('Profile photo updated.', 'Success');
        },
        error: (err: any) => {
          this.isLoading = false;
          this.toastr.error(err?.error?.message || 'Failed to upload photo.', 'Error');
        }
      });
    }
  }

  deletePhoto(): void {
    if (confirm('Are you sure you want to delete your profile photo?')) {
      this.isLoading = true;
      this.profileService.deleteProfilePhoto().subscribe({
        next: () => {
          if (this.profile) {
            this.profile.realtimePhotoUrl = '';
            this.authService.updateProfilePhotoUrl('');
          }
          this.isLoading = false;
          this.toastr.success('Profile photo deleted.', 'Success');
        },
        error: (err: any) => {
          this.isLoading = false;
          this.toastr.error(err?.error?.message || 'Failed to delete photo.', 'Error');
        }
      });
    }
  }
}