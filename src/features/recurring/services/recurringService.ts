import api from '@/lib/api';
import { RecurringTransaction } from '@/types';

export interface RecurringPayload {
  type: 'income' | 'expense';
  amount: number;
  categoryId: string;
  walletId: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date | string;
  endDate?: Date | string | null;
  nextDueDate: Date | string;
  isActive?: boolean;
}

export interface RecurringResponse {
  success: boolean;
  data?: RecurringTransaction;
  message?: string;
}

export async function fetchRecurring(): Promise<RecurringTransaction[]> {
  const res = await api.get<{ success: boolean; data: RecurringTransaction[] }>('/recurring');
  return res.data ?? [];
}

export async function createRecurring(payload: RecurringPayload): Promise<RecurringResponse> {
  const body = {
    ...payload,
    startDate: new Date(payload.startDate).toISOString(),
    nextDueDate: new Date(payload.nextDueDate).toISOString(),
    endDate: payload.endDate ? new Date(payload.endDate).toISOString() : undefined,
  };
  const res = await api.post<{ success: boolean; data: RecurringTransaction; message?: string }>('/recurring', body);
  return { success: res.success, data: res.data, message: res.message };
}

export async function updateRecurring(id: string, payload: Partial<RecurringPayload>): Promise<RecurringResponse> {
  const body = {
    ...payload,
    ...(payload.startDate ? { startDate: new Date(payload.startDate).toISOString() } : {}),
    ...(payload.nextDueDate ? { nextDueDate: new Date(payload.nextDueDate).toISOString() } : {}),
    ...(payload.endDate !== undefined ? { endDate: payload.endDate ? new Date(payload.endDate).toISOString() : null } : {}),
  };
  const res = await api.put<{ success: boolean; data: RecurringTransaction; message?: string }>(`/recurring/${id}`, body);
  return { success: res.success, data: res.data, message: res.message };
}

export async function deleteRecurring(id: string): Promise<RecurringResponse> {
  const res = await api.delete<{ success: boolean; message: string }>(`/recurring/${id}`);
  return { success: res.success, message: res.message };
}
