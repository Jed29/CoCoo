'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { Sidebar, Header } from '@/shared/components';
import DailyQuest from '@/features/daily-quest/components/DailyQuest';
import { fetchCategories } from '@/features/categories/services/categoryService';
import { fetchWallets } from '@/features/wallets/services/walletService';
import { fetchTransactions } from '@/features/transactions/services/transactionService';
import { fetchBudgets } from '@/features/budget/services/budgetService';
import { fetchRecurring } from '@/features/recurring/services/recurringService';
import styles from './layout.module.css';

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const {
    isAuthenticated,
    categories,
    setCategories,
    setWallets,
    setTransactions,
    setBudgets,
    setRecurringTransactions,
  } = useStore();
  const [hydrated, setHydrated] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const loadingRef = useRef(false);

  // Tunggu Zustand selesai rehydrasi dari localStorage sebelum cek auth
  useEffect(() => {
    if (useStore.persist.hasHydrated()) {
      setHydrated(true);
    } else {
      const unsub = useStore.persist.onFinishHydration(() => setHydrated(true));
      return () => unsub();
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    // Load data dari API jika belum ada (misal setelah page refresh)
    if (!dataLoaded && !loadingRef.current && categories.length === 0) {
      loadingRef.current = true;
      Promise.allSettled([
        fetchCategories(),
        fetchWallets(),
        fetchTransactions(undefined, 1, 100),
        fetchBudgets(),
        fetchRecurring(),
      ]).then(([cats, wallets, txs, budgets, recurring]) => {
        if (cats.status === 'fulfilled') setCategories(cats.value);
        if (wallets.status === 'fulfilled') setWallets(wallets.value);
        if (txs.status === 'fulfilled') setTransactions(txs.value.data);
        if (budgets.status === 'fulfilled') setBudgets(budgets.value);
        if (recurring.status === 'fulfilled') setRecurringTransactions(recurring.value);
        setDataLoaded(true);
        loadingRef.current = false;
      }).catch(() => {
        loadingRef.current = false;
      });
    } else {
      setDataLoaded(true);
    }
  }, [hydrated, isAuthenticated, router, dataLoaded, categories.length, setCategories, setWallets, setTransactions, setBudgets, setRecurringTransactions]);

  if (!hydrated || !isAuthenticated) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Memuat...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Sidebar />
      <div className={styles.main}>
        <Header />
        <main className={styles.content}>
          {children}
        </main>
      </div>
      <DailyQuest />
    </div>
  );
}
