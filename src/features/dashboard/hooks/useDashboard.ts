'use client';

import { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { calculateDashboardData } from '../services/dashboardService';

export function useDashboard() {
  const { transactions, categories, budgets, wallets } = useStore();

  const dashboardData = useMemo(() => {
    return calculateDashboardData(transactions, categories, budgets, wallets);
  }, [transactions, categories, budgets, wallets]);

  return {
    ...dashboardData,
    isLoading: false,
    error: null,
  };
}
