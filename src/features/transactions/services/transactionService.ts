import api from '@/lib/api';
import { Transaction, FilterOptions } from '@/types';

export interface TransactionPayload {
  type: 'income' | 'expense';
  amount: number;
  categoryId: string;
  walletId: string;
  description: string;
  date: Date | string;
  notes?: string;
  attachmentUrl?: string;
}

export interface TransactionResponse {
  success: boolean;
  data?: Transaction;
  message?: string;
}

export interface TransactionsListResponse {
  success: boolean;
  data: Transaction[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export async function fetchTransactions(filters?: FilterOptions, page = 1, limit = 100): Promise<TransactionsListResponse> {
  const params: Record<string, string | number | boolean | undefined> = { page, limit };
  if (filters?.startDate) params.startDate = new Date(filters.startDate).toISOString();
  if (filters?.endDate) params.endDate = new Date(filters.endDate).toISOString();
  if (filters?.categoryId) params.categoryId = filters.categoryId;
  if (filters?.walletId) params.walletId = filters.walletId;
  if (filters?.type) params.type = filters.type;
  if (filters?.searchQuery) params.search = filters.searchQuery;

  const res = await api.get<{ success: boolean; data: Transaction[]; meta: TransactionsListResponse['meta'] }>('/transactions', params);
  return { success: res.success, data: res.data ?? [], meta: res.meta };
}

export async function createTransaction(payload: TransactionPayload): Promise<TransactionResponse> {
  const body = { ...payload, date: new Date(payload.date).toISOString() };
  const res = await api.post<{ success: boolean; data: Transaction; message?: string }>('/transactions', body);
  return { success: res.success, data: res.data, message: res.message };
}

export async function updateTransaction(id: string, payload: Partial<TransactionPayload>): Promise<TransactionResponse> {
  const body = { ...payload, ...(payload.date ? { date: new Date(payload.date).toISOString() } : {}) };
  const res = await api.put<{ success: boolean; data: Transaction; message?: string }>(`/transactions/${id}`, body);
  return { success: res.success, data: res.data, message: res.message };
}

export async function deleteTransaction(id: string): Promise<TransactionResponse> {
  const res = await api.delete<{ success: boolean; message: string }>(`/transactions/${id}`);
  return { success: res.success, message: res.message };
}

// Filter lokal (masih dipakai di UI untuk filter real-time)
export function filterTransactions(transactions: Transaction[], filters: FilterOptions): Transaction[] {
  let filtered = [...transactions];

  if (filters.startDate) {
    filtered = filtered.filter((t) => new Date(t.date) >= new Date(filters.startDate!));
  }
  if (filters.endDate) {
    filtered = filtered.filter((t) => new Date(t.date) <= new Date(filters.endDate!));
  }
  if (filters.categoryId) {
    filtered = filtered.filter((t) => t.categoryId === filters.categoryId);
  }
  if (filters.walletId) {
    filtered = filtered.filter((t) => t.walletId === filters.walletId);
  }
  if (filters.type) {
    filtered = filtered.filter((t) => t.type === filters.type);
  }
  if (filters.searchQuery) {
    const query = filters.searchQuery.toLowerCase();
    filtered = filtered.filter(
      (t) => t.description.toLowerCase().includes(query) || t.notes?.toLowerCase().includes(query)
    );
  }

  filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return filtered;
}

export function exportToCSV(transactions: Transaction[]): string {
  const headers = ['Tanggal', 'Tipe', 'Kategori', 'Dompet', 'Deskripsi', 'Jumlah', 'Catatan'];
  const rows = transactions.map((t) => [
    new Date(t.date).toLocaleDateString('id-ID'),
    t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
    t.categoryId,
    t.walletId,
    t.description,
    t.amount.toString(),
    t.notes || '',
  ]);
  return [headers, ...rows].map((row) => row.join(',')).join('\n');
}
