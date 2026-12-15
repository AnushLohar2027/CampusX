export type Role = 'STUDENT' | 'TEACHER' | 'HOD' | 'ADMIN';

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  institutionId: string;
  membershipId: string;
  roles: Role[];
  mustChangePassword: boolean;
}

export interface AuthResponse {
  accessToken: string;
  user: PublicUser;
}

export interface MessageResponse {
  message: string;
}

export interface HealthResponse {
  status: string;
}
