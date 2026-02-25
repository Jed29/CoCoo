import api from '@/lib/api';
import { Wallet } from '@/types';

export interface WalletPayload {
  name: string;
  type: 'cash' | 'bank' | 'e-wallet' | 'credit-card';
  balance?: number;
  icon: string;
  color: string;
  isDefault?: boolean;
}

export interface WalletResponse {
  success: boolean;
  data?: Wallet;
  message?: string;
}

export async function fetchWallets(): Promise<Wallet[]> {
  const res = await api.get<{ success: boolean; data: Wallet[] }>('/wallets');
  return res.data ?? [];
}

export async function createWallet(payload: WalletPayload): Promise<WalletResponse> {
  // BE pakai e_wallet, FE pakai e-wallet — konversi
  const body = { ...payload, type: payload.type.replace('-', '_') };
  const res = await api.post<{ success: boolean; data: Wallet; message?: string }>('/wallets', body);
  return { success: res.success, data: res.data, message: res.message };
}

export async function updateWallet(id: string, payload: Partial<WalletPayload>): Promise<WalletResponse> {
  const body = { ...payload, ...(payload.type ? { type: payload.type.replace('-', '_') } : {}) };
  const res = await api.put<{ success: boolean; data: Wallet; message?: string }>(`/wallets/${id}`, body);
  return { success: res.success, data: res.data, message: res.message };
}

export async function deleteWallet(id: string): Promise<WalletResponse> {
  const res = await api.delete<{ success: boolean; message: string }>(`/wallets/${id}`);
  return { success: res.success, message: res.message };
}
