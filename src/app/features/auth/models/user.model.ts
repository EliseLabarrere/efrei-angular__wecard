export interface User {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  password?: string;
  role?: string;
  secretQuestion?: string;
  secretAnswer?: string;
  accountWeward?: string;
  accountInstagram?: string;
  accountDiscord?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AuthResponse {
  token: string;
  message?: string;
}

export interface RegisterPayload {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  confirmPassword: string;
  secretQuestion: string;
  secretAnswer: string;
  accountWeward?: string;
  accountInstagram?: string;
  accountDiscord?: string;
}
