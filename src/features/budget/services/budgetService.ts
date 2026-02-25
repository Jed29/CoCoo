import api from '@/lib/api';
import { Budget } from '@/types';

export interface BudgetPayload {
  categoryId: string;
  amount: number;
  month: number;
  year: number;
}

export interface BudgetResponse {
  success: boolean;
  data?: Budget;
  message?: string;
}

export async function fetchBudgets(month?: number, year?: number): Promise<Budget[]> {
  const params: Record<string, number | undefined> = {};
  if (month) params.month = month;
  if (year) params.year = year;
  const res = await api.get<{ success: boolean; data: Budget[] }>('/budgets', params);
  return res.data ?? [];
}

export async function createBudget(payload: BudgetPayload): Promise<BudgetResponse> {
  const res = await api.post<{ success: boolean; data: Budget; message?: string }>('/budgets', payload);
  return { success: res.success, data: res.data, message: res.message };
}

export async function updateBudget(id: string, payload: Partial<BudgetPayload>): Promise<BudgetResponse> {
  const res = await api.put<{ success: boolean; data: Budget; message?: string }>(`/budgets/${id}`, payload);
  return { success: res.success, data: res.data, message: res.message };
}

export async function deleteBudget(id: string): Promise<BudgetResponse> {
  const res = await api.delete<{ success: boolean; message: string }>(`/budgets/${id}`);
  return { success: res.success, message: res.message };
}
