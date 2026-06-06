import {
  Component, OnInit, AfterViewInit, OnDestroy,
  ViewChild, ElementRef, ChangeDetectorRef
} from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

type Tab = 'login' | 'register' | 'dietitian' | 'forgot';
interface DocField { key: string; label: string; file: File | null; }

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss']
})
export class AuthComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('glCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  activeTab: Tab = 'login';
  loginEmail = ''; loginPassword = ''; showLoginPass = false;
  regName = ''; regEmail = ''; regPassword = ''; regSpecialization = '';
  isLoading = false;

  forgotEmail = ''; otp = ''; newPassword = '';
  forgotStep = 1; resetSuccess = false;

  docFields: DocField[] = [
    { key: 'Certificate', label: 'Certificate', file: null },
    { key: 'IdProof', label: 'ID Proof', file: null },
    { key: 'License', label: 'License', file: null }
  ];

  constructor(
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    const user = this.authService.currentUser;
    if (user && this.authService.isLoggedIn()) {
      this.authService.redirectByRole(user.role);
    }
  }

  ngAfterViewInit(): void { }
  ngOnDestroy(): void { }

  setTab(tab: Tab | 'forgot'): void {
    this.activeTab = tab as Tab;
    this.forgotStep = 1;
    this.resetSuccess = false;
  }

  onFileChange(event: Event, doc: DocField): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) doc.file = input.files[0];
  }

  // ─── Login ────────────────────────────────────────────────────────────────
  onLogin(): void {
  if (!this.loginEmail || !this.loginPassword) {
    this.toastr.warning('Please enter your email and password.', 'Required Fields');
    return;
  }
  this.isLoading = true;
  this.authService.login(this.loginEmail.trim(), this.loginPassword).subscribe({
    next: () => {
      this.isLoading = false;
      this.toastr.success('Welcome back!', 'Success');
    },
    error: (err) => {
      this.isLoading = false;
      this.toastr.error(err?.error?.message || 'Invalid credentials.', 'Login Failed');
    }
  });
}

  // ─── Register ─────────────────────────────────────────────────────────────
  onRegister(): void {
    if (!this.regName || !this.regEmail || !this.regPassword) {
      this.toastr.warning('Please fill in all required fields.', 'Required Fields');
      return;
    }
    this.isLoading = true;

    if (this.activeTab === 'dietitian') {
      if (!this.regSpecialization || this.docFields.some(d => !d.file)) {
        this.toastr.warning('Please fill specialization and upload all documents.', 'Required');
        this.isLoading = false;
        return;
      }
      const fd = new FormData();
      fd.append('FullName', this.regName);
      fd.append('Email', this.regEmail.trim().toLowerCase());
      fd.append('Password', this.regPassword);
      fd.append('Specialization', this.regSpecialization);
      this.docFields.forEach(d => fd.append(d.key, d.file!));

      this.authService.dietitianSignup(fd).subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.toastr.success(res?.message || 'Application submitted!', 'Success');
          this.setTab('login');
        },
        error: (err) => {
          this.isLoading = false;
          this.toastr.error(err?.message || 'Something went wrong.', 'Error');
        }
      });
    } else {
      this.authService.signup(this.regName, this.regEmail.trim().toLowerCase(), this.regPassword).subscribe({
        next: () => {
          this.isLoading = false;
          this.toastr.success('Account created! You can now sign in.', 'Success');
          this.setTab('login');
        },
        error: (err) => {
          this.isLoading = false;
          if (err?.errors) {
            err.errors.forEach((e: any) => this.toastr.error(e.message, 'Validation Error'));
          } else {
            this.toastr.error(err?.message || 'Registration failed.', 'Error');
          }
        }
      });
    }
  }

  // ─── Forgot Password ──────────────────────────────────────────────────────
  onForgotSubmit(): void {
    if (!this.forgotEmail) {
      this.toastr.warning('Please enter your email address.', 'Required');
      return;
    }
    this.isLoading = true;
    this.authService.forgotPassword(this.forgotEmail.trim().toLowerCase()).subscribe({
      next: () => {
        this.isLoading = false;
        this.forgotStep = 2;
        this.toastr.info('OTP has been sent to your email.', 'OTP Sent');
      },
      error: (err) => {
        this.isLoading = false;
        this.toastr.error(err?.message || 'Something went wrong.', 'Error');
      }
    });
  }

  // ─── Reset Password ───────────────────────────────────────────────────────
  onResetSubmit(): void {
    if (!this.otp || !this.newPassword) {
      this.toastr.warning('Please enter OTP and new password.', 'Required');
      return;
    }
    this.isLoading = true;

    this.authService.verifyOtp(this.forgotEmail, this.otp).subscribe({
      next: () => {
        this.authService.resetPassword({
          email: this.forgotEmail,
          otp: this.otp,
          newPassword: this.newPassword
        }).subscribe({
          next: () => {
            this.isLoading = false;
            this.forgotStep = 3;
            this.resetSuccess = true;
            this.toastr.success('Password changed successfully!', 'Success');
            setTimeout(() => this.setTab('login'), 3000);
          },
          error: (err) => {
            this.isLoading = false;
            this.toastr.error(err?.message || 'Reset failed.', 'Error');
          }
        });
      },
      error: (err) => {
        this.isLoading = false;
        this.toastr.error(err?.message || 'Invalid or expired OTP.', 'Invalid OTP');
      }
    });
  }

  // ─── Theme Handlers ───────────────────────────────────────────────────────
  // Replaced WebGL with static theme matching the design.
}