'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import * as authService from '../services/authService';
import { fetchCategories } from '@/features/categories/services/categoryService';
import { fetchWallets } from '@/features/wallets/services/walletService';
import { fetchTransactions } from '@/features/transactions/services/transactionService';
import { fetchBudgets } from '@/features/budget/services/budgetService';
import { fetchRecurring } from '@/features/recurring/services/recurringService';

export function useAuth() {
  const router = useRouter();
  const {
    currentUser,
    isAuthenticated,
    setCurrentUser,
    logout: storeLogout,
    setCategories,
    setWallets,
    setTransactions,
    setBudgets,
    setRecurringTransactions,
  } = useStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load semua data setelah login berhasil
  const loadInitialData = async () => {
    const [categories, wallets, transactions, budgets, recurring] = await Promise.allSettled([
      fetchCategories(),
      fetchWallets(),
      fetchTransactions(undefined, 1, 100),
      fetchBudgets(),
      fetchRecurring(),
    ]);

    if (categories.status === 'fulfilled') setCategories(categories.value);
    if (wallets.status === 'fulfilled') setWallets(wallets.value);
    if (transactions.status === 'fulfilled') setTransactions(transactions.value.data);
    if (budgets.status === 'fulfilled') setBudgets(budgets.value);
    if (recurring.status === 'fulfilled') setRecurringTransactions(recurring.value);
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.login({ email, password });

      if (response.success && response.user && response.token) {
        localStorage.setItem('auth-token', response.token);
        setCurrentUser(response.user);
        await loadInitialData();
        router.push('/dashboard');
        return { success: true };
      } else {
        setError(response.message || 'Login gagal');
        return { success: false, message: response.message };
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan, coba lagi';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.register({ name, email, password });

      if (response.success && response.user && response.token) {
        localStorage.setItem('auth-token', response.token);
        setCurrentUser(response.user);
        await loadInitialData();
        router.push('/dashboard');
        return { success: true };
      } else {
        setError(response.message || 'Registrasi gagal');
        return { success: false, message: response.message };
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan, coba lagi';
      setError(message);
      return { success: false, message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      storeLogout();
      router.push('/login');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    user: currentUser,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    loadInitialData,
    clearError: () => setError(null),
  };
}
