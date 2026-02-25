'use client';

import { useCallback } from 'react';
import { useStore } from '@/store/useStore';
import {
  createBudget as apiCreate,
  updateBudget as apiUpdate,
  deleteBudget as apiDelete,
  BudgetPayload,
} from '../services/budgetService';

export function useBudgets() {
  const { budgets, transactions, categories, addBudget, updateBudget, deleteBudget } = useStore();

  const createBudget = useCallback(async (payload: BudgetPayload) => {
    const res = await apiCreate(payload);
    if (res.success && res.data) {
      addBudget(res.data);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [addBudget]);

  const editBudget = useCallback(async (id: string, payload: Partial<BudgetPayload>) => {
    const res = await apiUpdate(id, payload);
    if (res.success && res.data) {
      updateBudget(id, res.data);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [updateBudget]);

  const removeBudget = useCallback(async (id: string) => {
    const res = await apiDelete(id);
    if (res.success) {
      deleteBudget(id);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [deleteBudget]);

  return { budgets, transactions, categories, createBudget, editBudget, removeBudget };
}
