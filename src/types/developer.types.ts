export interface IDeveloper {
  id: string;
  name: string;
  email: string;
  password: string; // Will be hashed
  skills: string[];
  joinedAt: Date;
}

export interface CreateDeveloperDTO {
  name: string;
  email: string;
  password: string;
  skills?: string[];
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface DeveloperResponse {
  id: string;
  name: string;
  email: string;
  skills: string[];
  joinedAt: Date;
  // Note: password is NOT included in responses for security
}

export interface AuthResponse {
  success: boolean;
  token: string;
  developer: DeveloperResponse;
}

