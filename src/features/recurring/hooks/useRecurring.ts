'use client';

import { useCallback } from 'react';
import { useStore } from '@/store/useStore';
import {
  createRecurring as apiCreate,
  updateRecurring as apiUpdate,
  deleteRecurring as apiDelete,
  RecurringPayload,
} from '../services/recurringService';

export function useRecurring() {
  const {
    recurringTransactions,
    categories,
    wallets,
    addRecurringTransaction,
    updateRecurringTransaction,
    deleteRecurringTransaction,
  } = useStore();

  const createRecurring = useCallback(async (payload: RecurringPayload) => {
    const res = await apiCreate(payload);
    if (res.success && res.data) {
      addRecurringTransaction(res.data);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [addRecurringTransaction]);

  const editRecurring = useCallback(async (id: string, payload: Partial<RecurringPayload>) => {
    const res = await apiUpdate(id, payload);
    if (res.success && res.data) {
      updateRecurringTransaction(id, res.data);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [updateRecurringTransaction]);

  const removeRecurring = useCallback(async (id: string) => {
    const res = await apiDelete(id);
    if (res.success) {
      deleteRecurringTransaction(id);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [deleteRecurringTransaction]);

  return { recurringTransactions, categories, wallets, createRecurring, editRecurring, removeRecurring };
}
