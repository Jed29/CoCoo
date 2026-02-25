'use client';

import { useState, useMemo, useCallback } from 'react';
import { useStore } from '@/store/useStore';
import { FilterOptions } from '@/types';
import {
  filterTransactions,
  createTransaction as apiCreate,
  updateTransaction as apiUpdate,
  deleteTransaction as apiDelete,
  TransactionPayload,
} from '../services/transactionService';

export function useTransactions() {
  const {
    transactions,
    categories,
    wallets,
    currentUser,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getCategoryById,
    getWalletById,
  } = useStore();

  const [filters, setFilters] = useState<FilterOptions>({});
  const [isLoading, setIsLoading] = useState(false);

  const filteredTransactions = useMemo(() => {
    return filterTransactions(transactions, filters);
  }, [transactions, filters]);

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
    [addTransaction]
  );

  const editTransaction = useCallback(
    async (id: string, data: Partial<TransactionPayload>) => {
      setIsLoading(true);
      try {
        const res = await apiUpdate(id, data);
        if (res.success && res.data) {
          updateTransaction(id, res.data);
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
    [updateTransaction]
  );

  const removeTransaction = useCallback(
    async (id: string) => {
      setIsLoading(true);
      try {
        const res = await apiDelete(id);
        if (res.success) {
          // Revert wallet balance di store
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
    [deleteTransaction]
  );

  const clearFilters = useCallback(() => setFilters({}), []);

  return {
    transactions: filteredTransactions,
    allTransactions: transactions,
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
    getCategoryById,
    getWalletById,
  };
}
