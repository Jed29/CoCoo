'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '@/store/useStore';
import { FilterOptions } from '@/types';
import {
  fetchTransactions,
  createTransaction as apiCreate,
  updateTransaction as apiUpdate,
  deleteTransaction as apiDelete,
  exportToCSV,
  TransactionPayload,
} from '../services/transactionService';
import { Transaction } from '@/types';

export function useTransactions() {
  const {
    categories,
    wallets,
    currentUser,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getWalletById,
  } = useStore();

  const [filters, setFilters] = useState<FilterOptions>({});
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalCount, setTotalCount] = useState(0);

  // Debounce untuk searchQuery agar tidak fetch tiap ketik
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestFiltersRef = useRef<FilterOptions>(filters);
  latestFiltersRef.current = filters;

  const loadTransactions = useCallback(async (f: FilterOptions) => {
    setIsLoading(true);
    try {
      // Untuk endDate, gunakan akhir hari agar transaksi di hari itu ikut masuk
      const adjustedFilters: FilterOptions = { ...f };
      if (f.endDate) {
        const end = new Date(f.endDate);
        end.setHours(23, 59, 59, 999);
        adjustedFilters.endDate = end;
      }

      const res = await fetchTransactions(adjustedFilters, 1, 200);
      setTransactions(res.data ?? []);
      setTotalCount(res.meta?.total ?? res.data?.length ?? 0);
    } catch {
      // Biarkan data lama tampil jika gagal
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch ulang setiap filter berubah, dengan debounce pada searchQuery
  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

    if (filters.searchQuery !== undefined && filters.searchQuery !== '') {
      // Debounce 400ms untuk search
      searchDebounceRef.current = setTimeout(() => {
        loadTransactions(latestFiltersRef.current);
      }, 400);
    } else {
      loadTransactions(filters);
    }

    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [filters, loadTransactions]);

  const createTransaction = useCallback(
    async (data: TransactionPayload) => {
      setIsLoading(true);
      try {
        const res = await apiCreate(data);
        if (res.success && res.data) {
          addTransaction(res.data);
          // Update wallet balance di store
          const store = useStore.getState();
          const wallet = store.getWalletById(data.walletId);
          if (wallet) {
            const delta = data.type === 'income' ? data.amount : -data.amount;
            store.updateWallet(wallet.id, { balance: wallet.balance + delta });
          }
          // Refresh list
          await loadTransactions(latestFiltersRef.current);
          return { success: true };
        }
        return { success: false, message: res.message };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal menambah transaksi';
        return { success: false, message };
      } finally {
        setIsLoading(false);
      }
    },
    [addTransaction, loadTransactions]
  );

  const editTransaction = useCallback(
    async (id: string, data: Partial<TransactionPayload>) => {
      setIsLoading(true);
      try {
        const res = await apiUpdate(id, data);
        if (res.success && res.data) {
          updateTransaction(id, res.data);
          await loadTransactions(latestFiltersRef.current);
          return { success: true };
        }
        return { success: false, message: res.message };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal mengubah transaksi';
        return { success: false, message };
      } finally {
        setIsLoading(false);
      }
    },
    [updateTransaction, loadTransactions]
  );

  const removeTransaction = useCallback(
    async (id: string) => {
      setIsLoading(true);
      try {
        const res = await apiDelete(id);
        if (res.success) {
          const store = useStore.getState();
          const tx = store.transactions.find((t) => t.id === id);
          if (tx) {
            const wallet = store.getWalletById(tx.walletId);
            if (wallet) {
              const delta = tx.type === 'income' ? -tx.amount : tx.amount;
              store.updateWallet(wallet.id, { balance: wallet.balance + delta });
            }
          }
          deleteTransaction(id);
          await loadTransactions(latestFiltersRef.current);
          return { success: true };
        }
        return { success: false, message: res.message };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal menghapus transaksi';
        return { success: false, message };
      } finally {
        setIsLoading(false);
      }
    },
    [deleteTransaction, loadTransactions]
  );

  const clearFilters = useCallback(() => setFilters({}), []);

  return {
    transactions,
    totalCount,
    categories,
    wallets,
    currentUser,
    filters,
    setFilters,
    clearFilters,
    isLoading,
    createTransaction,
    editTransaction,
    removeTransaction,
    getWalletById,
  };
}
