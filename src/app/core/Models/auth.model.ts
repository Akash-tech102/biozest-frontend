import { UserRole } from './user.model';

export interface SignupRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface DietitianSignupRequest {
  fullName: string;
  email: string;
  password: string;
  specialization: string;
  certificate: File;
  idProof: File;
  license: File;
  realtimePhoto: File;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otpCode: string;
}

// Fixed — your component sends { email, otp, newPassword }
// but backend expects { email, otpCode, newPassword }
export interface ResetPasswordRequest {
  email: string;
  otpCode: string;
  newPassword: string;
}

export interface AuthResponse {
  email: string;
  fullName: string;
  role: string;
  message: string;
}

export interface ProfileResponse {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
  hasPassword: boolean;
  createdAt: string;
}

export interface MessageResponse {
  message: string;
}