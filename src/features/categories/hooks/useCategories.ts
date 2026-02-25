'use client';

import { useCallback } from 'react';
import { useStore } from '@/store/useStore';
import {
  createCategory as apiCreate,
  updateCategory as apiUpdate,
  deleteCategory as apiDelete,
  CategoryPayload,
} from '../services/categoryService';

export function useCategories() {
  const {
    categories,
    currentUser,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useStore();

  const incomeCategories = categories.filter((c) => c.type === 'income');
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const createCategory = useCallback(async (payload: CategoryPayload) => {
    const res = await apiCreate(payload);
    if (res.success && res.data) {
      addCategory(res.data);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [addCategory]);

  const editCategory = useCallback(async (id: string, payload: Partial<CategoryPayload>) => {
    const res = await apiUpdate(id, payload);
    if (res.success && res.data) {
      updateCategory(id, res.data);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [updateCategory]);

  const removeCategory = useCallback(async (id: string) => {
    const res = await apiDelete(id);
    if (res.success) {
      deleteCategory(id);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [deleteCategory]);

  return {
    categories,
    incomeCategories,
    expenseCategories,
    currentUser,
    createCategory,
    editCategory,
    removeCategory,
  };
}
