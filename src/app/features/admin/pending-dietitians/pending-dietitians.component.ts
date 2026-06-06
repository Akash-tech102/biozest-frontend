import { Component, OnInit } from '@angular/core';
import { AdminService, PendingDietitian } from '../../../core/services/admin.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-admin-pending-dietitians',
  templateUrl: './pending-dietitians.component.html'
})
export class AdminPendingDietitiansComponent implements OnInit {
  dietitians: PendingDietitian[] = [];
  isLoading = false;
  remarks: Record<string, string> = {};
  rejectingId: string | null = null;

  constructor(
    private adminService: AdminService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading = true;
    this.adminService.getPendingDietitians().subscribe({
      next: data => {
        this.dietitians = data;
        this.isLoading = false;
      },
      error: () => {
        this.toastr.error('Failed to load pending dietitians.', 'Error');
        this.isLoading = false;
      }
    });
  }

  approve(userId: string): void {
    this.adminService.reviewDietitian({
      dietitianUserId: userId,
      decision: 2,
      remarks: this.remarks[userId] ?? ''
    }).subscribe({
      next: () => {
        this.toastr.success('Dietitian approved successfully.', 'Approved');
        this.load();
      },
      error: () => this.toastr.error('Failed to approve.', 'Error')
    });
  }

  reject(userId: string): void {
    this.adminService.reviewDietitian({
      dietitianUserId: userId,
      decision: 3,
      remarks: this.remarks[userId] ?? ''
    }).subscribe({
      next: () => {
        this.toastr.warning('Dietitian rejected.', 'Rejected');
        this.rejectingId = null;
        this.load();
      },
      error: () => this.toastr.error('Failed to reject.', 'Error')
    });
  }
}