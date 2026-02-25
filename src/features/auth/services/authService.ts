import api from '@/lib/api';
import { User } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  message?: string;
  token?: string;
}

interface ApiAuthResponse {
  success: boolean;
  data?: { user: User; token: string };
  message?: string;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const res = await api.post<ApiAuthResponse>('/auth/login', payload);
  if (res.success && res.data) {
    return { success: true, user: res.data.user, token: res.data.token };
  }
  return { success: false, message: res.message };
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const res = await api.post<ApiAuthResponse>('/auth/register', payload);
  if (res.success && res.data) {
    return { success: true, user: res.data.user, token: res.data.token };
  }
  return { success: false, message: res.message };
}

export async function logout(): Promise<void> {
  localStorage.removeItem('auth-token');
}

export async function checkAuth(): Promise<AuthResponse> {
  const token = localStorage.getItem('auth-token');
  if (!token) return { success: false };

  const res = await api.get<{ success: boolean; data: User }>('/auth/me');
  if (res.success && res.data) {
    return { success: true, user: res.data };
  }
  return { success: false };
}
