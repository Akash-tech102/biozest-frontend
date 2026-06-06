export enum UserRole {
  User = 'User',
  Dietitian = 'Dietitian',
  Admin = 'Admin'
}

export enum VerificationStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected'
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt?: Date;
}

export interface DietitianProfile extends User {
  specialization: string;
  verificationStatus: VerificationStatus;
  certificateUrl?: string;
  idProofUrl?: string;
  licenseUrl?: string;
  realtimePhotoUrl?: string;
  remarks?: string;
}

export interface PendingDietitian {
  dietitianUserId: string;
  fullName: string;
  email: string;
  specialization: string;
  certificateUrl: string;
  idProofUrl: string;
  licenseUrl: string;
  realtimePhotoUrl: string;
  submittedAt: Date;
}