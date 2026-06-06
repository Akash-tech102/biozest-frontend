import { Component, OnInit } from '@angular/core';
import { AdminService, AdminUser } from '../../../core/services/admin.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-admin-manage-users',
  templateUrl: './manage-users.component.html'
})
export class AdminManageUsersComponent implements OnInit {
  users: AdminUser[] = [];
  isLoading = false;
  blockingId: string | null = null;
  blockReasonInput: Record<string, string> = {};

  constructor(private adminService: AdminService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading = true;
    this.adminService.getAllUsers().subscribe({
      next: data => { this.users = data; this.isLoading = false; },
      error: () => { this.toastr.error('Failed to load users.', 'Error'); this.isLoading = false; }
    });
  }

  block(user: AdminUser): void {
    const reason = this.blockReasonInput[user.id] || 'Blocked by Admin';
    this.adminService.blockUser(user.id, reason).subscribe({
      next: () => {
        user.isBlocked = true;
        user.blockReason = reason;
        this.blockingId = null;
        this.toastr.success(`${user.fullName} has been blocked.`, 'Blocked');
      },
      error: () => this.toastr.error('Failed to block user.', 'Error')
    });
  }

  unblock(user: AdminUser): void {
    this.adminService.unblockUser(user.id).subscribe({
      next: () => {
        user.isBlocked = false;
        user.blockReason = null;
        this.toastr.success(`${user.fullName} has been unblocked.`, 'Unblocked');
      },
      error: () => this.toastr.error('Failed to unblock user.', 'Error')
    });
  }

  startBlock(id: string): void {
    this.blockingId = id;
    this.blockReasonInput[id] = '';
  }

  cancelBlock(): void {
    this.blockingId = null;
  }
}