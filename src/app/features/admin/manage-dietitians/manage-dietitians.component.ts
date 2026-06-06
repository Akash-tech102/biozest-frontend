import { Component, OnInit } from '@angular/core';
import { AdminService, AdminDietitian } from '../../../core/services/admin.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-admin-manage-dietitians',
  templateUrl: './manage-dietitians.component.html'
})
export class AdminManageDietitiansComponent implements OnInit {
  dietitians: AdminDietitian[] = [];
  isLoading = false;
  blockingId: string | null = null;
  blockReasonInput: Record<string, string> = {};

  constructor(private adminService: AdminService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading = true;
    this.adminService.getAllDietitians().subscribe({
      next: data => { this.dietitians = data; this.isLoading = false; },
      error: () => { this.toastr.error('Failed to load dietitians.', 'Error'); this.isLoading = false; }
    });
  }

  block(d: AdminDietitian): void {
    const reason = this.blockReasonInput[d.id] || 'Blocked by Admin';
    this.adminService.blockUser(d.id, reason).subscribe({
      next: () => {
        d.isBlocked = true;
        d.blockReason = reason;
        this.blockingId = null;
        this.toastr.success(`${d.fullName} has been blocked.`, 'Blocked');
      },
      error: () => this.toastr.error('Failed to block dietitian.', 'Error')
    });
  }

  unblock(d: AdminDietitian): void {
    this.adminService.unblockUser(d.id).subscribe({
      next: () => {
        d.isBlocked = false;
        d.blockReason = null;
        this.toastr.success(`${d.fullName} has been unblocked.`, 'Unblocked');
      },
      error: () => this.toastr.error('Failed to unblock dietitian.', 'Error')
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